"""
BIBLE Rubric Scorer — Static analysis of Remotion TSX files.
Scores code against motion design principles, extracts structural fingerprints.
"""

import re
import json
from pathlib import Path
from typing import Dict, List, Set, Tuple

# ── Rubric: criterion → (max_points, description) ──────────────────────
RUBRIC = {
    "z_layers":          (10, "5 Z-layers (Z0-Z4) with distinct parallax"),
    "camera_wander":     (10, "noise2D camera drift on 2+ axes"),
    "camera_open":       (8,  "Camera open spring (blur + scale + translate)"),
    "springs_no_linear": (10, "Spring/easing on all motion — zero linear"),
    "effects_stack":     (10, "6 mandatory effects: Grain Vignette EdgeBlur Ghost Dots Bokeh"),
    "scene_overlap":     (8,  "2-4 frame overlap between consecutive scenes"),
    "layout_variety":    (10, "Each scene uses a different layout structure"),
    "safe_zones":        (7,  "Text margins ≥120px sides, ≥200px top/bottom"),
    "blob_edges":        (7,  "Organic blobs at edges/corners, 40%+ off-screen"),
    "text_hierarchy":    (5,  "Font-weight hierarchy (800 accent, 400 body, 300 secondary)"),
    "hero_size":         (5,  "Hero visuals ≥ 350px rendered size"),
    "follow_through":    (5,  "Stagger delays 2-4f between related elements"),
    "no_sudden_disappear": (5, "No instant opacity drops — all exits animated"),
    "scene_transitions":   (8, "Smooth transitions between scenes — no hard cuts, crossfade/morph/slide"),
}

MAX_SCORE = sum(v[0] for v in RUBRIC.values())  # 100


def score_file(path: str) -> Dict:
    """Score a TSX file against every BIBLE criterion. Returns {criterion: score}."""
    code = Path(path).read_text(encoding="utf-8")
    scores = {}

    # ── 1. Z-layers ─────────────────────────────────────────────────────
    z_indices: Set[str] = set()
    for m in re.finditer(r'[zZ][\s_-]*(?:layer|Layer)[\s:=]*(\d)', code):
        z_indices.add(m.group(1))
    for m in re.finditer(r'//\s*Z(\d)', code):
        z_indices.add(m.group(1))
    for m in re.finditer(r'/\*\s*Z(\d)', code):
        z_indices.add(m.group(1))
    # Also detect zIndex patterns and layered comments
    for m in re.finditer(r'zIndex\s*[:=]\s*(\d+)', code):
        z_indices.add(m.group(1))
    has_parallax = bool(re.search(r'parallax|wander.*\*\s*0\.\d|translateX.*\*.*0\.\d|translateY.*\*.*0\.\d', code, re.I))
    z_score = min(10, len(z_indices) * 2) + (0 if has_parallax else -2)
    scores["z_layers"] = max(0, min(10, z_score))

    # ── 2. Camera wander ────────────────────────────────────────────────
    noise_calls = len(re.findall(r'noise2D', code))
    # Match both wander(X|Y|R|Z) and shorthand w(X|Y|R|Z)
    wander_vars = set(re.findall(r'(?:wander|w)([XYRZ])\b', code))
    cam_wander = min(10, len(wander_vars) * 3)
    if noise_calls == 0:
        cam_wander = 0
    elif noise_calls >= 4 and len(wander_vars) == 0:
        # noise2D used extensively even without named wander vars
        cam_wander = min(10, noise_calls)
    scores["camera_wander"] = cam_wander

    # ── 3. Camera open spring ───────────────────────────────────────────
    has_cam_open = bool(re.search(r'camera.*open|camOpen|open.*blur|open.*scale|oB|oS|openBlur|openScale', code, re.I))
    has_blur_interp = bool(re.search(r'blur.*interpolate|filter.*blur|blur\(|oB\b', code, re.I))
    has_scale_start = bool(re.search(r'scale.*1\.0[2-9]|scale.*1\.[1-3]|oS\b', code))
    cam_open_score = 0
    if has_cam_open: cam_open_score += 4
    if has_blur_interp: cam_open_score += 2
    if has_scale_start: cam_open_score += 2
    scores["camera_open"] = min(8, cam_open_score)

    # ── 4. Springs / no linear ──────────────────────────────────────────
    # Match sp(), spring(), SpringConfig, Easing.*, custom easing vars
    spring_count = len(re.findall(r'\bsp\(|\bspring\(|SpringConfig|\.spring\b', code))
    easing_count = len(re.findall(r'Easing\.|easing:|easeIn|easeOut|easeInOut|eAccel|eOut|easeQuad|easeCubic', code))
    # Count interpolate calls that have an easing option vs those without
    interp_with_easing = len(re.findall(r'interpolate\([^;]*easing', code))
    interp_total = len(re.findall(r'interpolate\(', code))
    interp_bare = max(0, interp_total - interp_with_easing)
    total_motion = spring_count + easing_count + interp_bare
    if total_motion == 0:
        scores["springs_no_linear"] = 5  # can't evaluate
    else:
        eased = spring_count + easing_count + interp_with_easing
        ratio = eased / (eased + interp_bare) if (eased + interp_bare) > 0 else 0
        scores["springs_no_linear"] = min(10, round(ratio * 10))

    # ── 5. Mandatory effects ────────────────────────────────────────────
    mandatory = ["Grain", "Vignette", "EdgeBlur", "Ghost", "Dots", "Bokeh"]
    found = sum(1 for e in mandatory if re.search(rf'<{e}\b', code))
    scores["effects_stack"] = round(found * 10 / len(mandatory))

    # ── 6. Scene overlap ────────────────────────────────────────────────
    scenes = []
    for m in re.finditer(r'(?:start|begin)(?:Frame)?\s*[:=]\s*(\d+).*?(?:end|stop)(?:Frame)?\s*[:=]\s*(\d+)', code, re.S):
        scenes.append((int(m.group(1)), int(m.group(2))))
    if not scenes:
        # Try to find scene boundaries from conditional rendering
        frame_checks = re.findall(r'frame\s*>=?\s*(\d+)\s*&&\s*frame\s*<=?\s*(\d+)', code)
        scenes = [(int(a), int(b)) for a, b in frame_checks]
    overlap_ok = 0
    for i in range(len(scenes) - 1):
        gap = scenes[i][1] - scenes[i + 1][0]
        if 1 <= gap <= 6:
            overlap_ok += 1
    if len(scenes) <= 1:
        scores["scene_overlap"] = 4  # can't evaluate
    else:
        scores["scene_overlap"] = min(8, round(overlap_ok / (len(scenes) - 1) * 8))

    # ── 7. Layout variety ───────────────────────────────────────────────
    scene_funcs = re.findall(r'(?:const|function)\s+(S\d+_\w+|Scene\d+\w*)', code)
    layout_kws = set()
    for sf in scene_funcs:
        block = _extract_function_block(code, sf)
        if block:
            for kw in ["hero", "split", "full-bleed", "grid", "stack", "center", "lower-third", "overlap"]:
                if kw.lower() in block.lower():
                    layout_kws.add(f"{sf}:{kw}")
    unique_layouts = len(set(re.findall(r'layout.*?["\']([^"\']+)', code)))
    scene_count = max(len(scene_funcs), 1)
    variety = max(unique_layouts, len(layout_kws))
    scores["layout_variety"] = min(10, round(variety / scene_count * 5)) if scene_count > 1 else 5

    # ── 8. Safe zones ───────────────────────────────────────────────────
    left_vals = [int(x) for x in re.findall(r'left\s*[:=]\s*(\d+)', code)]
    top_vals = [int(x) for x in re.findall(r'top\s*[:=]\s*(\d+)', code)]
    safe_left = all(v >= 100 for v in left_vals) if left_vals else True
    safe_top = all(v >= 160 for v in top_vals) if top_vals else True
    scores["safe_zones"] = 7 if (safe_left and safe_top) else (4 if safe_left or safe_top else 1)

    # ── 9. Blob edges ──────────────────────────────────────────────────
    blob_refs = re.findall(r'blob|Blob', code, re.I)
    off_screen = len(re.findall(r'off-?screen|-%d|left:\s*-|top:\s*-|translateX\(\s*-', code))
    if len(blob_refs) == 0:
        scores["blob_edges"] = 0
    else:
        scores["blob_edges"] = min(7, 3 + min(4, off_screen))

    # ── 10. Text hierarchy ──────────────────────────────────────────────
    weights = set(re.findall(r'fontWeight\s*[:=]\s*["\']?(\d+)', code))
    scores["text_hierarchy"] = min(5, len(weights) * 2)

    # ── 11. Hero size ──────────────────────────────────────────────────
    sizes = [int(x) for x in re.findall(r'(?:width|height)\s*[:=]\s*(\d{3,})', code)]
    big_enough = sum(1 for s in sizes if s >= 350)
    scores["hero_size"] = min(5, big_enough)

    # ── 12. Follow-through ─────────────────────────────────────────────
    staggers = len(re.findall(r'delay|stagger|offset.*\d+.*frame', code, re.I))
    scores["follow_through"] = min(5, staggers)

    # ── 13. No sudden disappear ────────────────────────────────────────
    sudden = len(re.findall(r'opacity:\s*0[,\s}]|opacity\s*=\s*0\b', code))
    animated_exits = len(re.findall(r'exit|Exit|fadeOut|slideOut', code, re.I))
    if sudden > animated_exits + 2:
        scores["no_sudden_disappear"] = 2
    else:
        scores["no_sudden_disappear"] = 5

    # ── 14. Scene transitions ─────────────────────────────────────────
    # Check for transition techniques between scenes (not just overlap timing)
    transition_kws = len(re.findall(
        r'crossfade|CrossFade|morph|slide|wipe|Transition|fadeIn|fadeOut|'
        r'exitOp|exitScale|exitBlur|slideOut|slideIn|scaleOut|eOp|eScale|'
        r'exit.*opacity|exit.*blur|exit.*translate|enter.*opacity',
        code, re.I
    ))
    # Check that scenes have explicit exit animations (not just appear/disappear)
    scene_exits = len(re.findall(r'exit|Exit|leave|out\b.*frame|endFrame.*interpolate', code, re.I))
    scene_enters = len(re.findall(r'enter|Enter|entry|entryP|in\b.*frame|startFrame.*interpolate', code, re.I))
    has_overlap = scores.get("scene_overlap", 0) >= 4  # overlap is a prerequisite

    trans_score = 0
    if transition_kws >= 3: trans_score += 3
    elif transition_kws >= 1: trans_score += 1
    if scene_exits >= 2: trans_score += 2
    elif scene_exits >= 1: trans_score += 1
    if scene_enters >= 2: trans_score += 2
    elif scene_enters >= 1: trans_score += 1
    if has_overlap: trans_score += 1
    scores["scene_transitions"] = min(8, trans_score)

    total = sum(scores.values())
    return {"scores": scores, "total": total, "max": MAX_SCORE, "pct": round(total / MAX_SCORE * 100)}


def extract_fingerprint(path: str) -> Dict:
    """Extract structural fingerprint for diversity comparison."""
    code = Path(path).read_text(encoding="utf-8")

    scene_funcs = re.findall(r'(?:const|function)\s+(S\d+_\w+|Scene\d+\w*)', code)
    animations = set(re.findall(
        r'(CharStagger|TextScramble|Typewriter|SplitReveal|KineticLine|CounterRoll|'
        r'PathFollower|ArcEntrance|OrbitMotion|GlitchSlice|PerspectiveTilt|'
        r'StaggerGrid|MaskExpand|WaveDistort)', code
    ))
    entries = set(re.findall(r'from[_-]?(left|right|top|bottom|center|scale)', code, re.I))
    effects = set(re.findall(r'<(Grain|Vignette|EdgeBlur|Ghost|Dots|Bokeh|LightLeak|ChromaticAberration|ScanLineFlash)\b', code))
    layouts = set(re.findall(r'layout.*?["\']([^"\']+)', code))
    has_bezier = bool(re.search(r'bezier|path\s*d=', code, re.I))
    has_dashed = bool(re.search(r'dashed|dashArray|dash-array', code, re.I))
    has_dot_grid = bool(re.search(r'dotGrid|dot.*grid|GRID_D', code, re.I))
    blob_count = len(re.findall(r'[Bb]lob\d|organicBlob', code))

    return {
        "scene_count": len(scene_funcs),
        "scene_names": scene_funcs,
        "animations": sorted(animations),
        "entries": sorted(entries),
        "effects": sorted(effects),
        "layouts": sorted(layouts),
        "has_bezier": has_bezier,
        "has_dashed_box": has_dashed,
        "has_dot_grid": has_dot_grid,
        "blob_count": blob_count,
    }


def compute_diversity(fp1: Dict, fp2: Dict) -> float:
    """Jaccard distance between two fingerprints. 0 = identical, 1 = completely different."""
    sets1 = set(fp1.get("animations", [])) | set(fp1.get("entries", [])) | set(fp1.get("layouts", []))
    sets2 = set(fp2.get("animations", [])) | set(fp2.get("entries", [])) | set(fp2.get("layouts", []))

    if not sets1 and not sets2:
        return 0.5

    intersection = len(sets1 & sets2)
    union = len(sets1 | sets2)
    jaccard_sim = intersection / union if union > 0 else 1.0

    # Bonus diversity from structural differences
    struct_diff = 0
    if fp1.get("scene_count") != fp2.get("scene_count"):
        struct_diff += 0.1
    if fp1.get("has_bezier") != fp2.get("has_bezier"):
        struct_diff += 0.05
    if fp1.get("has_dashed_box") != fp2.get("has_dashed_box"):
        struct_diff += 0.05
    if abs(fp1.get("blob_count", 0) - fp2.get("blob_count", 0)) >= 2:
        struct_diff += 0.05

    diversity = (1.0 - jaccard_sim) + struct_diff
    return min(1.0, diversity)


def find_worst_criteria(scores: Dict[str, int], n: int = 2) -> List[Tuple[str, int, int, str]]:
    """Return the n worst-scoring criteria as (name, score, max, description)."""
    items = []
    for name, score in scores.items():
        max_pts, desc = RUBRIC[name]
        ratio = score / max_pts if max_pts > 0 else 1
        items.append((name, score, max_pts, desc, ratio))
    items.sort(key=lambda x: x[4])
    return [(name, score, mx, desc) for name, score, mx, desc, _ in items[:n]]


def _extract_function_block(code: str, func_name: str) -> str:
    """Extract rough function body for a named component."""
    pattern = rf'(?:const|function)\s+{re.escape(func_name)}.*?\{{(.*?)\n\}};?'
    m = re.search(pattern, code, re.S)
    return m.group(1) if m else ""


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python scorer.py <path-to-tsx>")
        sys.exit(1)
    result = score_file(sys.argv[1])
    print(json.dumps(result, indent=2))
    worst = find_worst_criteria(result["scores"])
    print(f"\nTotal: {result['total']}/{result['max']} ({result['pct']}%)")
    print(f"Worst: {', '.join(f'{n} ({s}/{m})' for n, s, m, _ in worst)}")
