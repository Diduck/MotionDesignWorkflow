/**
 * Generate all image assets for a scenario.
 *
 * Usage:
 *   npx ts-node scripts/generate-assets.ts src/scenarios/my-scenario.json
 *   npx ts-node scripts/generate-assets.ts src/scenarios/my-scenario.json --backend fal
 *   npx ts-node scripts/generate-assets.ts src/scenarios/my-scenario.json --force
 *
 * Reads imageAssets from the scenario JSON and generates each image
 * into public/generated/ for use with staticFile() in Remotion.
 */

import fs from "fs";
import path from "path";
import { generateBatch, ImageAsset } from "../src/lib/generate-image";

const args = process.argv.slice(2);
const scenarioPath = args.find((a) => !a.startsWith("--"));
const backendFlag = args.find((a) => a.startsWith("--backend"));
let backend: "local" | "fal" | "huggingface" = "local";
if (backendFlag) {
  if (backendFlag.includes("=")) {
    backend = backendFlag.split("=")[1] as typeof backend;
  } else {
    const idx = args.indexOf("--backend");
    if (idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith("--")) {
      backend = args[idx + 1] as typeof backend;
    }
  }
}
const force = args.includes("--force");

if (!scenarioPath) {
  console.error("Usage: npx ts-node scripts/generate-assets.ts <scenario.json> [--backend local|fal|huggingface] [--force]");
  process.exit(1);
}

// Read scenario
const scenario = JSON.parse(fs.readFileSync(scenarioPath, "utf-8"));
const assets: ImageAsset[] = [];

// Collect imageAssets from top-level
if (scenario.imageAssets) {
  for (const asset of scenario.imageAssets) {
    assets.push({
      id: asset.id,
      prompt: asset.prompt,
      filename: asset.filename || `${asset.id}.png`,
      width: asset.width ?? 512,
      height: asset.height ?? 512,
      ...(asset.removeBackground !== undefined ? { removeBackground: asset.removeBackground } : {}),
    });
  }
}

// Collect imageAssets from scenes
if (scenario.scenes) {
  for (const scene of scenario.scenes) {
    // Check visualElements for type: "image" or "ai-image"
    if (scene.visualElements) {
      for (const el of scene.visualElements) {
        if (el.type === "image" || el.type === "ai-image") {
          if (el.props?.prompt) {
            assets.push({
              id: el.id,
              prompt: el.props.prompt,
              filename: el.props.filename || `${el.id}.png`,
              width: el.props.width ?? 512,
              height: el.props.height ?? 512,
            });
          }
        }
      }
    }
    // Check scene-level imageAssets
    if (scene.imageAssets) {
      for (const asset of scene.imageAssets) {
        assets.push({
          id: asset.id,
          prompt: asset.prompt,
          filename: asset.filename || `${asset.id}.png`,
          width: asset.width ?? 512,
          height: asset.height ?? 512,
        });
      }
    }
  }
}

if (assets.length === 0) {
  console.log("[gen] No imageAssets found in scenario — nothing to generate.");
  console.log("  Tip: Add imageAssets to your scenario JSON:");
  console.log(`  "imageAssets": [{ "id": "brain", "prompt": "3D brain icon...", "filename": "brain.png" }]`);
  process.exit(0);
}

console.log(`\n[gen] Scenario: ${path.basename(scenarioPath)}`);
console.log(`[gen] Backend: ${backend}`);
console.log(`[gen] Assets: ${assets.length}\n`);

const results = generateBatch(assets, { backend, force });

console.log(`\n[gen] Results:`);
for (const [id, result] of results) {
  console.log(`  ${result.cached ? "📦" : "✨"} ${id} → staticFile("${result.staticPath}")`);
}

console.log(`\n[gen] Done. Use in Remotion:`);
console.log(`  import { staticFile, Img } from "remotion";`);
console.log(`  <Img src={staticFile("generated/filename.png")} />`);
console.log(`  // Or use <AnimatedImage> from visuals.tsx for animated entrance\n`);
