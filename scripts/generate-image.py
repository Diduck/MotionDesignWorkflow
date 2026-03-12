"""
Generate images with FLUX Schnell on NVIDIA GPU (CUDA).
Usage: python scripts/generate-image.py "prompt here" output-name.png [--width 1080] [--height 1920]
Requires: pip install diffusers torch transformers accelerate sentencepiece protobuf
"""

import argparse
import torch
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "assets" / "generated"


def generate(prompt: str, filename: str, width: int = 1080, height: int = 1920):
    out_path = OUT_DIR / filename

    if out_path.exists():
        print(f"[gen] cached: {filename}")
        return str(out_path)

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA required — run this on a machine with an NVIDIA GPU")

    print(f"[gen] GPU: {torch.cuda.get_device_name(0)} | generating: {filename}...")

    from diffusers import FluxPipeline

    pipe = FluxPipeline.from_pretrained(
        "black-forest-labs/FLUX.1-schnell",
        torch_dtype=torch.float16,
    )
    pipe.enable_model_cpu_offload()

    image = pipe(
        prompt=prompt,
        width=width,
        height=height,
        num_inference_steps=4,
        guidance_scale=0.0,
    ).images[0]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    image.save(str(out_path))
    print(f"[gen] saved: {out_path}")
    return str(out_path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("prompt", help="Image prompt")
    parser.add_argument("filename", help="Output filename (e.g. brain.png)")
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    args = parser.parse_args()

    generate(args.prompt, args.filename, args.width, args.height)
