"""Generate all images for iter11-15 using SDXL-Turbo (lightweight)."""
import torch
from pathlib import Path
import gc

OUTDIR = Path(__file__).resolve().parent.parent / "public" / "generated"
OUTDIR.mkdir(parents=True, exist_ok=True)

IMAGES = [
    ("brain-shrink.png", "Human brain anatomical model, photorealistic 3D render, pink-gray cerebral cortex with detailed folds, centered filling 85% of frame, pure white void background, soft contact shadow, dramatic studio lighting"),
    ("pressure-gauge.png", "Vintage pressure gauge meter showing red danger zone, photorealistic 3D render, brass and glass, centered filling 80% of frame, pure white void background, soft contact shadow, studio lighting"),
    ("pill-capsule.png", "Single white medical capsule pill, photorealistic 3D render, glossy surface, centered filling 50% of frame, white background, subtle shadow"),
    ("keyboard-minimal.png", "Minimalist mechanical keyboard with few keys, photorealistic 3D render, white keycaps on white body, centered filling 85% of frame, pure white void background, soft contact shadow, clean studio lighting"),
    ("eraser-large.png", "Large white eraser rubber, photorealistic 3D render, clean geometric shape with eraser shavings, centered filling 80% of frame, pure white void background, soft contact shadow, studio lighting"),
    ("cursor-blink.png", "Text cursor blinking line, minimalist 3D render, thin black vertical line, centered filling 40% of frame, white background"),
    ("open-book.png", "Open hardcover book with pages fanning out, photorealistic 3D render, cream pages visible, centered filling 85% of frame, pure white void background, soft contact shadow, warm studio lighting"),
    ("brain-glow.png", "Human brain with five glowing neural regions highlighted in gold, photorealistic 3D render, translucent brain showing active zones, centered filling 85% of frame, pure white void background, soft shadow"),
    ("lightbulb.png", "Classic Edison lightbulb with warm filament glow, photorealistic 3D render, glass bulb, centered filling 60% of frame, white background, subtle warm glow"),
    ("salt-crystals.png", "Pile of coarse sea salt crystals close-up, photorealistic 3D render, translucent white crystals with light refraction, centered filling 85% of frame, pure white void background, soft contact shadow, macro studio lighting"),
    ("magnifying-glass.png", "Elegant magnifying glass with brass frame, photorealistic 3D render, glass lens catching light, centered filling 80% of frame, pure white void background, soft contact shadow, studio lighting"),
    ("pepper-grains.png", "Few black peppercorns scattered, photorealistic 3D render, dark spheres, centered filling 45% of frame, white background, subtle shadow"),
    ("empty-frame.png", "Empty picture frame with thick white mat border, photorealistic 3D render, ornate silver frame showing white space inside, centered filling 85% of frame, pure white void background, soft contact shadow, gallery lighting"),
    ("single-dot.png", "Single small black dot on vast white space, minimalist photorealistic 3D render, perfect sphere, centered filling 15% of frame intentionally small, pure white void background, soft shadow, zen studio lighting"),
    ("breath-cloud.png", "Soft breath cloud vapor, photorealistic 3D render, translucent white mist, centered filling 60% of frame, white background, ethereal glow"),
]

# Skip already existing
to_gen = [(f, p) for f, p in IMAGES if not (OUTDIR / f).exists()]
print(f"[gen] {len(to_gen)} images to generate, {len(IMAGES) - len(to_gen)} cached")

if not to_gen:
    print("[gen] All cached, done!")
    exit(0)

print("[gen] Loading SDXL-Turbo pipeline (lightweight)...")
from diffusers import AutoPipelineForText2Image

pipe = AutoPipelineForText2Image.from_pretrained(
    "stabilityai/sdxl-turbo",
    torch_dtype=torch.float16,
    variant="fp16",
)
pipe = pipe.to("cuda")
print("[gen] Pipeline ready!")

for i, (filename, prompt) in enumerate(to_gen):
    print(f"[gen] ({i+1}/{len(to_gen)}) generating: {filename}...")
    try:
        image = pipe(
            prompt=prompt,
            width=512, height=512,
            num_inference_steps=4,
            guidance_scale=0.0,
        ).images[0]
        out_path = OUTDIR / filename
        image.save(str(out_path))
        size_kb = out_path.stat().st_size // 1024
        print(f"[gen] OK saved: {filename} ({size_kb}KB)")
        # Clear CUDA cache periodically
        if (i + 1) % 5 == 0:
            torch.cuda.empty_cache()
            gc.collect()
    except Exception as e:
        print(f"[gen] FAILED: {filename} - {e}")

print("[gen] batch complete!")
