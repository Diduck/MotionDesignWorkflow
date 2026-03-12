/**
 * Image Generation — Pipeline multi-backend pour les vidéos motion design
 *
 * Backends disponibles :
 * 1. LOCAL (FLUX Schnell via diffusers) — RTX 4070, rapide, gratuit
 * 2. FAL.AI (cloud) — fallback si pas de GPU local
 * 3. HUGGINGFACE Inference API — fallback léger
 *
 * Usage dans les vidéos :
 *   import { staticFile, Img } from "remotion";
 *   <Img src={staticFile("generated/brain-icon.png")} />
 *
 * Les images sont générées dans public/generated/ pour être
 * servies par staticFile() de Remotion.
 */

import { execSync } from "child_process";
import path from "path";
import fs from "fs";

// ─── PATHS ──────────────────────────────────────────────────────────────
const PROJECT_ROOT = path.resolve(__dirname, "../..");
const SCRIPT = path.join(PROJECT_ROOT, "scripts/generate-image.py");
const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");
const OUT_DIR = path.join(PUBLIC_DIR, "generated");

// Ensure output directory exists
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

// ─── TYPES ──────────────────────────────────────────────────────────────
export interface ImageGenOptions {
  width?: number;
  height?: number;
  /** Force regeneration even if cached */
  force?: boolean;
  /** Backend preference: 'local' (GPU), 'fal', 'huggingface' */
  backend?: "local" | "fal" | "huggingface";
}

export interface ImageGenResult {
  /** Path relative to public/ — use with staticFile() */
  staticPath: string;
  /** Absolute file path */
  absolutePath: string;
  /** Whether it was served from cache */
  cached: boolean;
}

// ─── MAIN FUNCTION ──────────────────────────────────────────────────────

/**
 * Generate an image and save it to public/generated/
 *
 * @param prompt - Text prompt for image generation
 * @param filename - Output filename (e.g. "brain-icon.png")
 * @param opts - Generation options
 * @returns ImageGenResult with paths for staticFile()
 *
 * @example
 * // In a generate-assets.ts script (run before render):
 * const result = generateImage(
 *   "3D rendered brain icon, glossy plastic, isolated transparent background, 512x512",
 *   "brain-icon.png",
 *   { width: 512, height: 512 }
 * );
 *
 * // In a Remotion component:
 * import { staticFile, Img } from "remotion";
 * <Img src={staticFile("generated/brain-icon.png")} />
 */
export function generateImage(
  prompt: string,
  filename: string,
  opts: ImageGenOptions = {},
): ImageGenResult {
  const outPath = path.join(OUT_DIR, filename);
  const staticPath = `generated/${filename}`;
  const { width = 512, height = 512, force = false, backend = "local" } = opts;

  // Cache check
  if (!force && fs.existsSync(outPath)) {
    console.log(`[gen] ✓ cached: ${filename}`);
    return { staticPath, absolutePath: outPath, cached: true };
  }

  console.log(`[gen] generating: ${filename} (${backend})...`);

  switch (backend) {
    case "local":
      generateLocal(prompt, outPath, width, height);
      break;
    case "fal":
      generateFal(prompt, outPath, width, height);
      break;
    case "huggingface":
      generateHuggingFace(prompt, outPath, width, height);
      break;
  }

  if (!fs.existsSync(outPath)) {
    throw new Error(`[gen] FAILED: ${filename} was not generated`);
  }

  console.log(`[gen] ✓ saved: ${filename} (${Math.round(fs.statSync(outPath).size / 1024)}KB)`);
  return { staticPath, absolutePath: outPath, cached: false };
}

// ─── BACKEND: LOCAL (FLUX Schnell via Python/CUDA) ──────────────────────

function generateLocal(prompt: string, outPath: string, w: number, h: number): void {
  // Escape quotes in prompt for shell safety
  const safePrompt = prompt.replace(/"/g, '\\"');
  const safePath = outPath.replace(/\\/g, "/");

  execSync(
    `python3 "${SCRIPT}" "${safePrompt}" "${path.basename(outPath)}" --width ${w} --height ${h} --outdir "${path.dirname(safePath)}"`,
    { stdio: "inherit", timeout: 120_000 },
  );
}

// ─── BACKEND: FAL.AI (Cloud API) ────────────────────────────────────────

function generateFal(prompt: string, outPath: string, w: number, h: number): void {
  const tmpScript = path.join(PROJECT_ROOT, ".gen-fal-tmp.mjs");
  const scriptContent = `
import { fal } from "@fal-ai/client";
import fs from "fs";
import https from "https";
import http from "http";

async function run() {
  const result = await fal.subscribe("fal-ai/flux/schnell", {
    input: {
      prompt: ${JSON.stringify(prompt)},
      image_size: { width: ${w}, height: ${h} },
      num_inference_steps: 4,
      num_images: 1,
      enable_safety_checker: false,
    },
  });

  const url = result.data.images[0].url;
  const file = fs.createWriteStream(${JSON.stringify(outPath.replace(/\\/g, "/"))});
  const mod = url.startsWith("https") ? https : http;
  await new Promise((resolve, reject) => {
    mod.get(url, (res) => {
      res.pipe(file);
      file.on("finish", () => { file.close(); resolve(); });
    }).on("error", reject);
  });
  console.log("[gen] fal.ai: image downloaded");
}
run().catch(e => { console.error(e); process.exit(1); });
`;

  try {
    fs.writeFileSync(tmpScript, scriptContent);
    execSync(`node "${tmpScript}"`, {
      stdio: "inherit", timeout: 60_000,
      env: { ...process.env },
    });
  } finally {
    if (fs.existsSync(tmpScript)) fs.unlinkSync(tmpScript);
  }
}

// ─── BACKEND: HUGGINGFACE INFERENCE API ─────────────────────────────────

function generateHuggingFace(prompt: string, outPath: string, w: number, h: number): void {
  const token = process.env.HF_TOKEN;
  if (!token) {
    throw new Error("[gen] HF_TOKEN not set — add it to .env or environment");
  }

  // Write a temp Node script and run it (avoids shell escaping issues on Windows)
  const tmpScript = path.join(PROJECT_ROOT, ".gen-hf-tmp.mjs");
  const scriptContent = `
import https from "https";
import fs from "fs";

const data = JSON.stringify({
  inputs: ${JSON.stringify(prompt)},
  parameters: { width: ${w}, height: ${h} }
});

const options = {
  hostname: "router.huggingface.co",
  path: "/hf-inference/models/black-forest-labs/FLUX.1-schnell",
  method: "POST",
  headers: {
    "Authorization": "Bearer ${token}",
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(data),
  },
};

const req = https.request(options, (res) => {
  const chunks = [];
  res.on("data", (chunk) => chunks.push(chunk));
  res.on("end", () => {
    const buffer = Buffer.concat(chunks);
    if (res.statusCode !== 200) {
      console.error("HF API error:", res.statusCode, buffer.toString().slice(0, 500));
      process.exit(1);
    }
    fs.writeFileSync(${JSON.stringify(outPath.replace(/\\/g, "/"))}, buffer);
    console.log("[gen] HF API: image received (" + buffer.length + " bytes)");
  });
});
req.on("error", (e) => { console.error(e); process.exit(1); });
req.write(data);
req.end();
`;

  try {
    fs.writeFileSync(tmpScript, scriptContent);
    execSync(`node "${tmpScript}"`, { stdio: "inherit", timeout: 120_000 });
  } finally {
    if (fs.existsSync(tmpScript)) fs.unlinkSync(tmpScript);
  }
}

// ─── BATCH GENERATION ───────────────────────────────────────────────────

export interface ImageAsset {
  id: string;
  prompt: string;
  filename: string;
  width?: number;
  height?: number;
}

/**
 * Generate multiple images from a list (e.g. from scenario JSON imageAssets)
 * Skips already-cached images.
 *
 * @example
 * const assets = [
 *   { id: "brain", prompt: "3D brain icon...", filename: "brain.png", width: 512, height: 512 },
 *   { id: "chart", prompt: "3D chart icon...", filename: "chart.png", width: 512, height: 512 },
 * ];
 * const results = generateBatch(assets);
 */
export function generateBatch(
  assets: ImageAsset[],
  opts: Omit<ImageGenOptions, "width" | "height"> = {},
): Map<string, ImageGenResult> {
  const results = new Map<string, ImageGenResult>();

  console.log(`[gen] batch: ${assets.length} images to generate`);

  for (const asset of assets) {
    try {
      const result = generateImage(asset.prompt, asset.filename, {
        ...opts,
        width: asset.width ?? 512,
        height: asset.height ?? 512,
      });
      results.set(asset.id, result);
    } catch (err) {
      console.error(`[gen] ✗ FAILED: ${asset.id} (${asset.filename})`, err);
    }
  }

  const cached = [...results.values()].filter((r) => r.cached).length;
  const generated = results.size - cached;
  console.log(`[gen] batch done: ${generated} generated, ${cached} cached, ${assets.length - results.size} failed`);

  return results;
}
