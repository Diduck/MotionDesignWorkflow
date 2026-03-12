/**
 * Design System — Palette, fonts, scales, easings, helpers
 * Importé par TOUTES les vidéos.
 */
import { Easing, spring } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: _inter } = loadInter("normal", { weights: ["300", "400", "600", "900"], subsets: ["latin"] });
const { fontFamily: _playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });
export const inter = _inter;
export const playfairIt = _playfairIt;

// ─── PALETTE ────────────────────────────────────────────────────────────────
export const DARK = "#0a0a0a";
export const LIGHT = "#f4f0ea";
export const ACCENT = "#d4382c";
export const WHITE = "#ffffff";
export const TX_DARK = "#1a1915";
export const SUBTLE = "#b8b2a8";

// ─── SCALES (Golden Ratio) ──────────────────────────────────────────────────
export const PHI = 1.618;
export const FONT = { xs: 18, sm: 29, md: 46, lg: 75, xl: 121, xxl: 196 } as const;
export const SPACE = { xs: 13, sm: 21, md: 34, lg: 55, xl: 89, xxl: 144 } as const;

// ─── EASINGS ────────────────────────────────────────────────────────────────
/** Expo out — fast start, very slow end */
export const eOut = Easing.bezier(0.16, 1, 0.3, 1);
/** Back out — overshoot */
export const eOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);
/** Accelerate — for exits */
export const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── SPRING TYPES ───────────────────────────────────────────────────────────
export type SpringConfig = { stiffness: number; damping: number; mass: number };

// ─── SPRING HELPER ──────────────────────────────────────────────────────────
export const sp = (
  f: number,
  d: number,
  fps: number,
  c: SpringConfig = { stiffness: 200, damping: 20, mass: 1 },
) => spring({ frame: Math.max(0, f - d), fps, config: c });
