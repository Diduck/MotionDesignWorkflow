/**
 * White-Gallery shared components — used by iter6-10
 * Strict 10% safe margins: left≥108, right≤972, top≥192, bottom≤1728
 */
import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Ghost, Dots, Bokeh, LightLeak, ScanLineFlash,
  Grain, Vignette, EdgeBlur, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: pf } = loadPlayfair("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: pfIt } = loadPlayfair("italic", { weights: ["400", "700"], subsets: ["latin"] });
export { pf, pfIt };

// ─── CONSTANTS ──────────────────────────────────────────────────────────────
export const BG = "#f5f5f5";
export const TX = "#0a0a0a";
export const NAVY = "#1a1a5e";
export const GOLD = "#c9a84c";
export const GRID = "#c8c8c8";
export const FPS = 24;
export const DBL = "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── SAFE MARGINS 10% ───────────────────────────────────────────────────────
export const SAFE = { left: 108, right: 972, top: 192, bottom: 1728 } as const;
// Content width within safe = 972 - 108 = 864px
// Content height within safe = 1728 - 192 = 1536px

// ─── CAMERA ─────────────────────────────────────────────────────────────────
export const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}X`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}Y`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}R`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
export const pxT = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px)`;
};

// ─── SVG GRID ───────────────────────────────────────────────────────────────
export const SvgGrid: React.FC<{ x: number; y: number; w: number; h: number; op: number }> = ({ x, y, w, h, op }) => {
  const s = 25, cols = Math.ceil(w / s), rows = Math.ceil(h / s);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line key={`h${i}`} x1={x} y1={y + i * s} x2={x + w} y2={y + i * s} stroke={GRID} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line key={`v${i}`} x1={x + i * s} y1={y} x2={x + i * s} y2={y + h} stroke={GRID} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: rows + 1 }, (_, r) =>
        Array.from({ length: cols + 1 }, (_, c2) => (
          <circle key={`d${r}_${c2}`} cx={x + c2 * s} cy={y + r * s} r={1.5} fill={GRID} opacity={op} />
        )),
      )}
    </svg>
  );
};

// ─── LIGHT BEAM ─────────────────────────────────────────────────────────────
export const LightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none",
    background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`,
  }} />
);

// ─── DECORATIVE ARC ─────────────────────────────────────────────────────────
export const DecArc: React.FC<{ frame: number; delay: number; d: string; x: number; y: number }> = ({ frame, delay, d, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={500} height={400} viewBox="0 0 500 400"
      style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={GRID} strokeWidth={2} strokeDasharray={`${p * 900}`} />
    </svg>
  );
};

// ─── STARBURST ──────────────────────────────────────────────────────────────
export const Star: React.FC<{ color: string; size: number; x: number; y: number }> = ({ color, size, x, y }) => {
  const oR = size / 2, iR = oR * 0.38;
  const pts = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? oR : iR;
    return `${oR + Math.cos(a) * r},${oR + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}
      style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      <polygon points={pts} fill={color} />
    </svg>
  );
};

// ─── ANIMATED TEXT (reliable — spring + clip) ───────────────────────────────
export const AnimText: React.FC<{
  text: string; delay: number; fontSize: number; fontWeight: number;
  fontFamily: string; color: string; fontStyle?: string;
  letterSpacing?: number; style?: React.CSSProperties;
}> = ({ text, delay, fontSize, fontWeight, fontFamily, color, fontStyle = "normal", letterSpacing = 0, style }) => {
  const frame = useCurrentFrame();
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const y2 = interpolate(p, [0, 1], [25, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const clip = interpolate(p, [0, 1], [100, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{
      transform: `translateY(${y2}px)`, opacity: op,
      clipPath: `inset(0 ${clip}% 0 0)`, ...style,
    }}>
      <span style={{
        fontFamily, fontSize, fontWeight, color,
        fontStyle: fontStyle as "normal" | "italic",
        letterSpacing, display: "block", lineHeight: 1.2,
      }}>
        {text}
      </span>
    </div>
  );
};

// ─── LOWER DECORATION (beefier than before) ─────────────────────────────────
export const LowerDeco: React.FC<{
  frame: number; delay: number; color: string; x: number; y: number;
}> = ({ frame, delay, color, x, y }) => {
  const p = interpolate(frame, [delay, delay + 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 350, opacity: p }}>
      {/* Longer line */}
      <div style={{ width: `${p * 100}%`, height: 2, backgroundColor: color, opacity: 0.45 }} />
      {/* Bigger dots */}
      <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: "50%",
            backgroundColor: color, opacity: i <= Math.ceil(p * 5) ? 0.45 : 0.12,
          }} />
        ))}
      </div>
      {/* Subtle pill label */}
      <div style={{
        marginTop: 16, padding: "4px 16px", borderRadius: 20,
        border: `1px solid ${color}`, opacity: p * 0.5, display: "inline-block",
        fontSize: 11, fontFamily: pf, color, letterSpacing: 2,
      }}>
        WHITE GALLERY
      </div>
      {/* Thin accent line for lower filler */}
      <div style={{ marginTop: 14, width: 120, height: 1, backgroundColor: color, opacity: p * 0.35 }} />
    </div>
  );
};

// ─── THREAD RING ────────────────────────────────────────────────────────────
export const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 280], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <circle cx={540} cy={900} r={r} fill="none" stroke={GRID} strokeWidth={3} opacity={0.3} />
    </svg>
  );
};

// ─── EFFECTS WRAPPER ────────────────────────────────────────────────────────
export const WgEffects: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => (
  <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
    {children}
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
      <ThreadRing frame={frame} />
    </div>
    <LightLeak progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
    <LightLeak progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
    <ScanLineFlash progress={interpolate(frame, [66, 72], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    <Grain opacity={0.012} />
    <Vignette i={0.08} />
    <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
  </AbsoluteFill>
);

export { Ghost, Dots, Bokeh, ChromaticAberration, sp, SPRINGS, AbsoluteFill };
export { interpolate, Easing, noise2D };
