"""
Remove background from an image using rembg (U2Net).
Usage: python scripts/remove-bg.py input.png output.png

Converts JPEG/PNG with solid background → PNG with transparency (RGBA).
"""

import sys
from pathlib import Path
from PIL import Image
from rembg import remove


def remove_background(input_path: str, output_path: str):
    inp = Path(input_path)
    out = Path(output_path)

    if not inp.exists():
        print(f"[rembg] ERROR: {inp} not found")
        sys.exit(1)

    img = Image.open(inp)
    print(f"[rembg] {inp.name}: {img.mode} {img.size[0]}x{img.size[1]} -> removing background...")

    result = remove(img)

    out.parent.mkdir(parents=True, exist_ok=True)
    result.save(str(out), "PNG")
    size_kb = out.stat().st_size // 1024
    print(f"[rembg] OK saved: {out.name} (RGBA, {size_kb}KB)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python scripts/remove-bg.py input.png output.png")
        sys.exit(1)
    remove_background(sys.argv[1], sys.argv[2])
