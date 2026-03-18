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

# Load .env from project root
_env_path = Path(__file__).resolve().parent.parent / ".env"
if _env_path.exists():
    for line in _env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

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


log_buffer: list = []
MAX_LOG_BUFFER = 200

async def broadcast(msg_type: str, data):
    global ws_clients
    # Buffer logs for polling fallback
    if msg_type == "log":
        log_buffer.append(data)
        while len(log_buffer) > MAX_LOG_BUFFER:
            log_buffer.pop(0)
    # Push to WebSocket clients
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


@app.get("/api/logs")
async def get_logs(since: int = 0):
    """Return logs from buffer. `since` = index to start from."""
    return {"logs": log_buffer[since:], "total": len(log_buffer)}


# ── Transcript endpoints ────────────────────────────────────────────────

@app.get("/api/transcripts")
async def list_transcripts():
    pool = TranscriptPool()
    return {
        "total": len(pool.transcripts),
        "available": pool.available_count(),
        "priority": pool.priority_count(),
        "sample": pool.priority[:3] if pool.priority else pool.pool[:3],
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


# ── Workflow config & improvements ─────────────────────────────────────

@app.get("/api/workflow-config")
async def get_workflow_config():
    config_path = Path(__file__).parent / "workflow-config.json"
    if config_path.exists():
        return json.loads(config_path.read_text(encoding="utf-8"))
    return {}


@app.get("/api/improvements")
async def get_improvements():
    config_path = Path(__file__).parent / "workflow-config.json"
    if config_path.exists():
        config = json.loads(config_path.read_text(encoding="utf-8"))
        return config.get("improvements_log", [])
    return []


# ── Reports endpoints ──────────────────────────────────────────────────

@app.get("/api/reports/{design}")
async def get_reports(design: str):
    reports_dir = Path(__file__).parent / "reports"
    summary = reports_dir / f"{design}-summary.md"
    if summary.exists():
        return HTMLResponse(f"<pre>{summary.read_text(encoding='utf-8')}</pre>")
    return JSONResponse({"error": "no reports yet"}, 404)


@app.get("/api/reports/{design}/{iteration}")
async def get_report(design: str, iteration: int):
    report = Path(__file__).parent / "reports" / f"{design}-iter{iteration}.md"
    if report.exists():
        return HTMLResponse(f"<pre>{report.read_text(encoding='utf-8')}</pre>")
    return JSONResponse({"error": "not found"}, 404)


# ── System Check ────────────────────────────────────────────────────────

@app.get("/api/system-check")
async def system_check():
    checks = {}

    checks["python"] = {"ok": True, "version": sys.version.split()[0]}

    # On Windows, .cmd scripts need shell=True to be found by cmd.exe
    def run_check(cmd_str):
        try:
            r = subprocess.run(cmd_str, capture_output=True, text=True, timeout=15, shell=True, cwd=str(PROJECT_ROOT))
            out = (r.stdout.strip() or r.stderr.strip() or "")[:60]
            return {"ok": r.returncode == 0, "version": out, "output": out}
        except Exception as e:
            return {"ok": False, "error": str(e)[:60], "output": ""}

    checks["node"] = run_check("node --version")
    checks["npm"] = run_check("npm --version")
    checks["typescript"] = run_check("npx tsc --version")
    r_check = run_check("npx remotion --version")
    if not r_check["ok"] and "remotion" in r_check.get("output", "").lower():
        r_check["ok"] = True
        r_check["version"] = r_check["output"]
    checks["remotion"] = r_check
    checks["gpu"] = run_check("nvidia-smi --query-gpu=name,memory.total --format=csv,noheader")
    if checks["gpu"].get("ok"):
        checks["gpu"]["info"] = checks["gpu"].pop("version", "")
    checks["ffmpeg"] = run_check("ffmpeg -version")
    checks["claude_cli"] = run_check("claude --version")

    # Anthropic API key not needed — we use Claude CLI
    checks["claude_billing"] = {"ok": True, "version": "Uses Claude Code subscription"}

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
