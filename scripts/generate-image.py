"""
Generate images with FLUX Schnell on NVIDIA GPU (CUDA).
Usage: python scripts/generate-image.py "prompt" filename.png [--width 512] [--height 512] [--outdir ./public/generated]

Images are saved to public/generated/ by default (for Remotion's staticFile()).

Requires: pip install diffusers torch transformers accelerate sentencepiece protobuf
"""

import argparse
import torch
from pathlib import Path

DEFAULT_OUTDIR = Path(__file__).resolve().parent.parent / "public" / "generated"


def generate(prompt: str, filename: str, width: int = 384, height: int = 384, outdir: Path = DEFAULT_OUTDIR):
    out_path = outdir / filename

    if out_path.exists():
        print(f"[gen] cached: {filename}")
        return str(out_path)

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA required — run this on a machine with an NVIDIA GPU")

    props = torch.cuda.get_device_properties(0)
    vram = getattr(props, 'total_memory', getattr(props, 'total_mem', 0)) / 1024**3
    print(f"[gen] GPU: {torch.cuda.get_device_name(0)} ({vram:.1f}GB) | generating: {filename}...")

    import os
    from huggingface_hub import login
    hf_token = os.environ.get("HF_TOKEN")
    if hf_token:
        login(token=hf_token, add_to_git_credential=False)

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

    outdir.mkdir(parents=True, exist_ok=True)
    image.save(str(out_path), format="PNG")
    size_kb = out_path.stat().st_size // 1024
    print(f"[gen] saved: {out_path} ({size_kb}KB)")
    return str(out_path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate images with FLUX Schnell")
    parser.add_argument("prompt", help="Image generation prompt")
    parser.add_argument("filename", help="Output filename (e.g. brain-icon.png)")
    parser.add_argument("--width", type=int, default=512, help="Image width (default: 512)")
    parser.add_argument("--height", type=int, default=512, help="Image height (default: 512)")
    parser.add_argument("--outdir", type=str, default=None, help="Output directory (default: public/generated)")
    args = parser.parse_args()

    outdir = Path(args.outdir) if args.outdir else DEFAULT_OUTDIR
    generate(args.prompt, args.filename, args.width, args.height, outdir)
