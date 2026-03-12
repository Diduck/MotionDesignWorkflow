import { execSync } from "child_process";
import path from "path";
import fs from "fs";

const SCRIPT = path.resolve(__dirname, "../../scripts/generate-image.py");
const OUT_DIR = path.resolve(__dirname, "../assets/generated");

export function generateImage(
  prompt: string,
  filename: string,
  opts: { width?: number; height?: number } = {}
): string {
  const outPath = path.join(OUT_DIR, filename);

  if (fs.existsSync(outPath)) return outPath;

  const w = opts.width ?? 1080;
  const h = opts.height ?? 1920;

  execSync(
    `python3 "${SCRIPT}" "${prompt}" "${filename}" --width ${w} --height ${h}`,
    { stdio: "inherit" }
  );

  return outPath;
}
