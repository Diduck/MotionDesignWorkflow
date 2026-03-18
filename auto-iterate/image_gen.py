"""
Image generation wrapper with hash-based caching.
Calls generate-assets.ts for batch generation, with fallback to direct Python.
"""

import asyncio
import hashlib
import json
from pathlib import Path
from typing import Dict, List, Optional


import shutil

PROJECT_ROOT = Path(__file__).resolve().parent.parent
NPX_CMD = shutil.which("npx") or "npx"
GENERATED_DIR = PROJECT_ROOT / "public" / "generated"
SCENARIOS_DIR = PROJECT_ROOT / "src" / "scenarios"


def hash_prompt(prompt: str) -> str:
    """SHA256 of prompt text, first 12 chars."""
    return hashlib.sha256(prompt.encode()).hexdigest()[:12]


def check_cache(filename: str) -> bool:
    """Check if an image already exists in public/generated/."""
    return (GENERATED_DIR / filename).exists()


def extract_image_assets(scenario: Dict) -> List[Dict]:
    """Extract all imageAssets from a scenario JSON."""
    assets = []

    # Top-level imageAssets
    for asset in scenario.get("imageAssets", []):
        assets.append(asset)

    # Per-scene imageAssets
    for scene in scenario.get("scenes", []):
        for asset in scene.get("imageAssets", []):
            assets.append(asset)
        # visualElements with type "image" or "ai-image"
        for el in scene.get("visualElements", []):
            if el.get("type") in ("image", "ai-image"):
                props = el.get("props", {})
                if props.get("prompt"):
                    assets.append({
                        "id": el.get("id", hash_prompt(props["prompt"])),
                        "prompt": props["prompt"],
                        "filename": props.get("filename", f"{el.get('id', 'img')}.png"),
                        "width": props.get("width", 512),
                        "height": props.get("height", 512),
                    })
    return assets


async def generate_images(scenario_path: str, backend: str = "local", force: bool = False, proc_tracker: list = None) -> Dict:
    """
    Generate all images for a scenario. Returns stats dict.
    Uses generate-assets.ts which handles caching internally.
    """
    scenario_path = Path(scenario_path)
    if not scenario_path.exists():
        return {"ok": False, "error": f"Scenario not found: {scenario_path}"}

    scenario = json.loads(scenario_path.read_text(encoding="utf-8"))
    assets = extract_image_assets(scenario)

    if not assets:
        return {"ok": True, "generated": 0, "cached": 0, "total": 0, "note": "No imageAssets in scenario"}

    # Check cache first
    cached = sum(1 for a in assets if check_cache(a.get("filename", f"{a['id']}.png")))
    to_generate = len(assets) - cached

    if to_generate == 0 and not force:
        return {"ok": True, "generated": 0, "cached": cached, "total": len(assets)}

    # Run generate-assets.ts
    cmd = [NPX_CMD, "ts-node", "scripts/generate-assets.ts", str(scenario_path), "--backend", backend]
    if force:
        cmd.append("--force")

    proc = await asyncio.create_subprocess_exec(
        *cmd,
        cwd=str(PROJECT_ROOT),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    if proc_tracker is not None:
        proc_tracker.append(proc)
    try:
        # 10 minutes timeout — FLUX model loading + generation can be slow
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=600)
    except asyncio.TimeoutError:
        proc.kill()
        return {"ok": False, "error": "Image generation timed out (10min)", "generated": 0, "cached": cached, "total": len(assets)}
    finally:
        if proc_tracker is not None and proc in proc_tracker:
            proc_tracker.remove(proc)

    if proc.returncode != 0:
        return {
            "ok": False,
            "error": stderr.decode()[:500],
            "generated": 0,
            "cached": cached,
            "total": len(assets),
        }

    # Recount cached after generation
    now_cached = sum(1 for a in assets if check_cache(a.get("filename", f"{a['id']}.png")))
    return {
        "ok": True,
        "generated": now_cached - cached,
        "cached": cached,
        "total": len(assets),
        "output": stdout.decode()[:500],
    }


async def ensure_images_exist(scenario_path: str, backend: str = "local") -> bool:
    """Quick check: do all images in a scenario exist? If not, generate them."""
    scenario = json.loads(Path(scenario_path).read_text(encoding="utf-8"))
    assets = extract_image_assets(scenario)

    if not assets:
        return True  # No images needed

    all_exist = all(check_cache(a.get("filename", f"{a['id']}.png")) for a in assets)
    if all_exist:
        return True

    result = await generate_images(scenario_path, backend)
    return result.get("ok", False)
