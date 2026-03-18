"""
FastAPI server — Dashboard backend + WebSocket for real-time updates.
Usage: python server.py   (open http://localhost:8420)
"""

import asyncio
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional, Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import uvicorn

from orchestrator import (
    IterationOrchestrator, PROJECT_ROOT, DESIGNS, VIDEOS, SCENARIOS, OUT,
    _design_to_pascal, _find_iterations, TranscriptPool,
)
from scorer import score_file, extract_fingerprint

app = FastAPI(title="Motion Design Auto-Iterate")

# ── State ───────────────────────────────────────────────────────────────
active_orchestrator: Optional[IterationOrchestrator] = None
active_task: Optional[asyncio.Task] = None
ws_clients: Set[WebSocket] = set()


async def broadcast(msg_type: str, data):
    payload = json.dumps({"type": msg_type, "data": data})
    dead = set()
    for ws in ws_clients:
        try:
            await ws.send_text(payload)
        except Exception:
            dead.add(ws)
    ws_clients -= dead


# ── Dashboard ───────────────────────────────────────────────────────────

@app.get("/", response_class=HTMLResponse)
async def dashboard():
    return (Path(__file__).parent / "static" / "index.html").read_text(encoding="utf-8")


# ── Design & Iteration endpoints ────────────────────────────────────────

@app.get("/api/designs")
async def list_designs():
    designs = []
    for f in sorted(DESIGNS.glob("*.md")):
        name = f.stem
        iters = _find_iterations(name)
        designs.append({"name": name, "iterations": len(iters), "latest": max(iters) if iters else 0})
    return designs


@app.get("/api/iterations/{design}")
async def get_iterations(design: str):
    pascal = _design_to_pascal(design)
    iters = _find_iterations(design)
    results = []
    for it in iters:
        tsx = VIDEOS / f"{pascal}Iter{it}.tsx"
        if tsx.exists():
            result = score_file(str(tsx))
            fp = extract_fingerprint(str(tsx))
            results.append({"iteration": it, **result, "fingerprint": fp})
    return results


# ── Start / Stop / Resume ──────────────────────────────────────────────

@app.post("/api/start")
async def start_iteration(body: dict):
    global active_orchestrator, active_task

    if active_orchestrator and active_orchestrator.running:
        return JSONResponse({"error": "Already running"}, 409)

    design = body.get("design", "mono-blob")
    model = body.get("model", "claude-sonnet-4-20250514")
    max_iters = body.get("max_iterations", 50)
    target = body.get("target_score", 90)

    active_orchestrator = IterationOrchestrator(design, broadcast, model)

    # Add user transcripts if provided
    transcripts = body.get("transcripts", [])
    for t in transcripts:
        if t.strip():
            active_orchestrator.transcript_pool.add(t.strip())

    active_task = asyncio.create_task(active_orchestrator.run(max_iters, target))
    return {"status": "started", "design": design, "transcripts_loaded": active_orchestrator.transcript_pool.available_count()}


@app.post("/api/stop")
async def stop_iteration():
    if active_orchestrator:
        active_orchestrator.stop()
        return {"status": "stopping"}
    return {"status": "not_running"}


@app.get("/api/status")
async def get_status():
    if active_orchestrator:
        return active_orchestrator._status("running" if active_orchestrator.running else "idle")
    return {"state": "idle", "design": None, "iteration": 0, "elapsed_s": 0}


@app.get("/api/history")
async def get_history():
    if active_orchestrator:
        return active_orchestrator.history
    return []


# ── Transcript endpoints ────────────────────────────────────────────────

@app.get("/api/transcripts")
async def list_transcripts():
    pool = TranscriptPool()
    return {
        "total": len(pool.transcripts),
        "available": pool.available_count(),
        "sample": pool.transcripts[:5],
    }


@app.post("/api/transcripts")
async def add_transcript(body: dict):
    text = body.get("text", "").strip()
    if not text:
        return JSONResponse({"error": "Empty transcript"}, 400)
    pool = TranscriptPool()
    pool.add(text)
    if active_orchestrator:
        active_orchestrator.transcript_pool.add(text)
    return {"status": "added", "total": len(pool.transcripts)}


# ── Experiment endpoints ────────────────────────────────────────────────

@app.get("/api/experiments/{design}")
async def list_experiments(design: str):
    from meta import MetaOrchestrator
    meta = MetaOrchestrator(design, broadcast, "")
    return meta.get_all_experiments()


# ── Render & Frame endpoints ────────────────────────────────────────────

@app.get("/api/frame/{design}/{iteration}/{frame}")
async def get_frame(design: str, iteration: int, frame: str):
    # Support both numeric frames and "filmstrip"
    if frame == "filmstrip":
        path = OUT / f"{design}-iter{iteration}" / "filmstrip.png"
    else:
        path = OUT / f"{design}-iter{iteration}" / f"frame_{frame}.png"
    if path.exists():
        return FileResponse(str(path), media_type="image/png")
    return JSONResponse({"error": "not found"}, 404)


@app.get("/api/render/{design}/{iteration}")
async def get_render(design: str, iteration: int):
    out_dir = OUT / f"{design}-iter{iteration}"
    if out_dir.exists():
        for f in out_dir.glob("*.mp4"):
            return FileResponse(str(f), media_type="video/mp4")
    return JSONResponse({"error": "not found"}, 404)


# ── System Check ────────────────────────────────────────────────────────

@app.get("/api/system-check")
async def system_check():
    checks = {}

    checks["python"] = {"ok": True, "version": sys.version.split()[0]}

    for name, cmd in [
        ("node", ["node", "--version"]),
        ("npm", ["npm", "--version"]),
        ("typescript", ["npx", "tsc", "--version"]),
        ("remotion", ["npx", "remotion", "--version"]),
    ]:
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=15, cwd=str(PROJECT_ROOT))
            checks[name] = {"ok": r.returncode == 0, "version": r.stdout.strip()[:60]}
        except Exception as e:
            checks[name] = {"ok": False, "error": str(e)[:60]}

    try:
        r = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
                          capture_output=True, text=True, timeout=5)
        checks["gpu"] = {"ok": r.returncode == 0, "info": r.stdout.strip()}
    except Exception as e:
        checks["gpu"] = {"ok": False, "error": str(e)[:60]}

    try:
        r = subprocess.run(["ffmpeg", "-version"], capture_output=True, text=True, timeout=5)
        checks["ffmpeg"] = {"ok": r.returncode == 0, "version": r.stdout.split("\n")[0][:60] if r.stdout else ""}
    except Exception as e:
        checks["ffmpeg"] = {"ok": False, "error": str(e)[:60]}

    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    checks["anthropic_api"] = {"ok": bool(api_key), "note": "set" if api_key else "ANTHROPIC_API_KEY not set"}

    total, used, free = shutil.disk_usage(str(PROJECT_ROOT))
    checks["disk"] = {"ok": free > 5_000_000_000, "free_gb": round(free / 1e9, 1)}

    # Transcript pool
    pool = TranscriptPool()
    checks["transcripts"] = {"ok": len(pool.transcripts) > 0, "count": len(pool.transcripts)}

    all_ok = all(c["ok"] for c in checks.values())
    return {"ok": all_ok, "checks": checks}


# ── WebSocket ───────────────────────────────────────────────────────────

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    ws_clients.add(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_clients.discard(ws)


# ── Entry point ─────────────────────────────────────────────────────────

if __name__ == "__main__":
    # Pre-flight checks
    print("===========================================")
    print("  Motion Design Auto-Iterate Dashboard")
    print("===========================================")

    # Check claude CLI
    try:
        r = subprocess.run(["claude", "--version"], capture_output=True, text=True, timeout=5,
                          env={**os.environ, "CLAUDECODE": ""})
        print(f"  Claude CLI: {r.stdout.strip()}")
    except Exception:
        print("  WARNING: 'claude' CLI not found in PATH!")
        print("  Install: npm install -g @anthropic-ai/claude-code")

    # Check node
    try:
        r = subprocess.run(["node", "--version"], capture_output=True, text=True, timeout=5)
        print(f"  Node.js:    {r.stdout.strip()}")
    except Exception:
        print("  WARNING: node not found")

    print(f"  Dashboard:  http://localhost:8420")
    print("===========================================")
    uvicorn.run(app, host="0.0.0.0", port=8420)
