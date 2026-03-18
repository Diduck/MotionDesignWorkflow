"""
Motion profile comparison between reference and rendered videos.
Extracts frame-to-frame pixel difference curves and compares rhythm/intensity.
"""

import subprocess
import json
import tempfile
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import shutil as _shutil
FFMPEG = _shutil.which("ffmpeg") or "E:/VIDEO/Montage/Projets/Converter/ffmpeg.exe"
PROJECT_ROOT = Path(__file__).resolve().parent.parent


def extract_motion_profile(video_path: str, max_frames: int = 240) -> List[float]:
    """
    Extract frame-to-frame difference as a motion intensity curve.
    Returns list of floats (0-1) representing motion intensity per frame.
    Uses ffmpeg's blend filter to compute pixel difference between consecutive frames.
    """
    video_path = Path(video_path)
    if not video_path.exists():
        return []

    # Use ffmpeg to compute frame differences via blend=difference + stats
    with tempfile.NamedTemporaryFile(suffix=".txt", delete=False, mode="w") as f:
        stats_file = f.name

    try:
        result = subprocess.run([
            FFMPEG, "-i", str(video_path),
            "-vf", f"tblend=all_mode=difference,blackframe=amount=0:threshold=0",
            "-f", "null", "-",
        ], capture_output=True, text=True, timeout=60)

        # Parse blackframe output for intensity values
        # Alternative: use simpler approach with pixel statistics
    except Exception:
        pass

    # Simpler approach: extract frames and compare with Python
    return _extract_with_frames(str(video_path), max_frames)


def _extract_with_frames(video_path: str, max_frames: int) -> List[float]:
    """Extract motion profile by comparing consecutive frame pixel values."""
    import struct

    with tempfile.TemporaryDirectory() as tmpdir:
        # Extract raw gray frames
        subprocess.run([
            FFMPEG, "-i", video_path,
            "-vf", "scale=64:64,format=gray",
            "-frames:v", str(max_frames),
            "-f", "rawvideo", "-pix_fmt", "gray",
            f"{tmpdir}/frames.raw",
            "-y",
        ], capture_output=True, timeout=60)

        raw_path = Path(tmpdir) / "frames.raw"
        if not raw_path.exists():
            return []

        data = raw_path.read_bytes()
        frame_size = 64 * 64  # 64x64 grayscale
        n_frames = len(data) // frame_size

        if n_frames < 2:
            return []

        diffs = []
        for i in range(1, n_frames):
            prev = data[(i - 1) * frame_size: i * frame_size]
            curr = data[i * frame_size: (i + 1) * frame_size]
            # Mean absolute difference normalized to 0-1
            diff = sum(abs(a - b) for a, b in zip(prev, curr)) / (frame_size * 255)
            diffs.append(diff)

        return diffs


def motion_summary(profile: List[float]) -> Dict:
    """Summarize a motion profile into key metrics."""
    if not profile:
        return {"mean": 0, "peak": 0, "rhythm_changes": 0, "total_frames": 0}

    mean_motion = sum(profile) / len(profile)
    peak_motion = max(profile)

    # Count significant rhythm changes (motion spikes = scene transitions or key moments)
    threshold = mean_motion * 2
    spikes = sum(1 for d in profile if d > threshold)

    # Compute motion "segments" — periods of high vs low activity
    segments = []
    current = "low"
    for d in profile:
        state = "high" if d > mean_motion * 1.5 else "low"
        if state != current:
            segments.append(state)
            current = state

    return {
        "mean": round(mean_motion, 4),
        "peak": round(peak_motion, 4),
        "spikes": spikes,
        "rhythm_changes": len(segments),
        "total_frames": len(profile),
    }


def compare_motion(ref_video: str, render_video: str) -> Dict:
    """
    Compare motion profiles between reference and rendered videos.
    Returns similarity metrics and textual description for Claude.
    """
    ref_profile = extract_motion_profile(ref_video)
    render_profile = extract_motion_profile(render_video)

    ref_summary = motion_summary(ref_profile)
    render_summary = motion_summary(render_profile)

    # Normalize lengths for comparison
    if ref_profile and render_profile:
        # Resample to same length
        target_len = min(len(ref_profile), len(render_profile))
        ref_resampled = _resample(ref_profile, target_len)
        render_resampled = _resample(render_profile, target_len)

        # Correlation-style similarity
        correlation = _correlation(ref_resampled, render_resampled)
        intensity_ratio = render_summary["mean"] / ref_summary["mean"] if ref_summary["mean"] > 0 else 0
        rhythm_diff = abs(ref_summary["rhythm_changes"] - render_summary["rhythm_changes"])
    else:
        correlation = 0
        intensity_ratio = 0
        rhythm_diff = 0

    return {
        "ref": ref_summary,
        "render": render_summary,
        "correlation": round(correlation, 3),
        "intensity_ratio": round(intensity_ratio, 2),
        "rhythm_difference": rhythm_diff,
        "description": _describe_comparison(ref_summary, render_summary, correlation, intensity_ratio),
    }


def _resample(profile: List[float], target_len: int) -> List[float]:
    """Resample a profile to target length using linear interpolation."""
    if len(profile) == target_len:
        return profile
    result = []
    ratio = len(profile) / target_len
    for i in range(target_len):
        src_idx = i * ratio
        lo = int(src_idx)
        hi = min(lo + 1, len(profile) - 1)
        frac = src_idx - lo
        result.append(profile[lo] * (1 - frac) + profile[hi] * frac)
    return result


def _correlation(a: List[float], b: List[float]) -> float:
    """Simple Pearson correlation between two equal-length lists."""
    n = len(a)
    if n == 0:
        return 0
    mean_a = sum(a) / n
    mean_b = sum(b) / n
    num = sum((a[i] - mean_a) * (b[i] - mean_b) for i in range(n))
    den_a = sum((x - mean_a) ** 2 for x in a) ** 0.5
    den_b = sum((x - mean_b) ** 2 for x in b) ** 0.5
    if den_a * den_b == 0:
        return 0
    return num / (den_a * den_b)


def _describe_comparison(ref: Dict, render: Dict, corr: float, ratio: float) -> str:
    """Generate human-readable motion comparison for Claude prompt."""
    parts = []

    # Intensity
    if ratio < 0.5:
        parts.append("Render has MUCH LESS motion than reference (static/stiff)")
    elif ratio < 0.8:
        parts.append("Render has less motion than reference (needs more energy)")
    elif ratio > 1.5:
        parts.append("Render has MORE motion than reference (too hectic)")
    elif ratio > 1.2:
        parts.append("Render is slightly more active than reference")
    else:
        parts.append("Motion intensity matches reference well")

    # Rhythm
    if corr > 0.7:
        parts.append("Motion rhythm closely follows reference timing")
    elif corr > 0.4:
        parts.append("Motion rhythm partially matches reference")
    elif corr > 0:
        parts.append("Motion rhythm differs from reference (different pacing)")
    else:
        parts.append("Motion rhythm is OPPOSITE to reference")

    # Spikes
    spike_diff = render["spikes"] - ref["spikes"]
    if abs(spike_diff) > 3:
        if spike_diff > 0:
            parts.append(f"Render has {spike_diff} more motion spikes (more cuts/transitions)")
        else:
            parts.append(f"Render has {-spike_diff} fewer motion spikes (smoother but possibly boring)")

    return ". ".join(parts) + "."
