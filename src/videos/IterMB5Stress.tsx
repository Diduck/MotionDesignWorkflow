/**
 * IterMB5Stress — Two Types of Stress (minimal-brain template)
 * Iteration 5: COMPOSITION VARIATION — completely different layouts from MB1-MB4
 * S1: question-hook (big serif question → hero slides up)
 * S2: hero-background (full-bleed ghost hero, text dominant center)
 * S3: hero-peek-top (hero peeks from top, text at bottom)
 * Text: TextScramble + scale-pop (no bullet stagger-up)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  spring,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS, TextScramble } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#1a1a1a";
const ACCENT = "#d4382c";
const HERO = "#e8706a";
const HERO_S = "#c94f4a";
const HERO_H = "#f0918b";
const HERO_G = "#7a7a7a";
const GRID = "#c8c8c8";

const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number) => ({
  wX: noise2D("mb5x", f * 0.012, 0) * 5,
  wY: noise2D("mb5y", f * 0.01, 0.5) * 4,
  wR: noise2D("mb5r", f * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(f * 0.05) * 0.002,
});

const PXF = [0.15, 0.3, 0.55, 0, -0.3];
const px = (z: number, c: { wX: number; wY: number }) => ({ transform: `translate(${c.wX * (PXF[z] ?? 0)}px, ${c.wY * (PXF[z] ?? 0)}px)` });

// ─── SVG LINE GRID WITH INTERSECTION DOTS ──────────────────────────────────
const SvgLineGrid: React.FC<{ opacity: number; frame: number; delay: number }> = ({ opacity, frame, delay }) => {
  const gW = W * 0.8;
  const fade = interpolate(frame - delay, [0, 12], [0, opacity], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cols = Math.ceil(gW / 40);
  const rows = Math.ceil(H / 40);
  return (
    <svg width={gW} height={H}
      style={{ position: "absolute", left: (W - gW) / 2, top: 0, opacity: fade }}>
      {Array.from({ length: rows }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={gW} y2={i * 40} stroke={GRID} strokeWidth={0.5} />
      ))}
      {Array.from({ length: cols }, (_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={GRID} strokeWidth={0.5} />
      ))}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill={GRID} />
        ))
      )}
    </svg>
  );
};

// ─── HEART SVG (different hero from lightbulb/shield) ──────────────────────
const HeartSVG: React.FC<{
  size: number;
  colorMode: "grey" | "color";
  frame: number;
}> = ({ size, colorMode, frame }) => {
  const pulse = Math.sin(frame * 0.15) * 4;
  const base = colorMode === "grey" ? HERO_G : HERO;
  const shad = colorMode === "grey" ? "#5a5a5a" : HERO_S;
  const hl = colorMode === "grey" ? "#999" : HERO_H;
  const core = colorMode === "grey" ? "#bbb" : "#f7b5b0";

  return (
    <svg
      width={size}
      height={size * 0.88}
      viewBox="0 0 400 350"
      style={{
        transform: `translateY(${pulse}px) rotate(${Math.sin(frame * 0.06) * 0.8}deg)`,
        filter: `drop-shadow(0px 14px 22px rgba(0,0,0,0.1))`,
      }}
    >
      <defs>
        <radialGradient id={`ht-g1-${colorMode}`} cx="40%" cy="35%" r="55%">
          <stop offset="0%" stopColor={hl} />
          <stop offset="45%" stopColor={base} />
          <stop offset="100%" stopColor={shad} />
        </radialGradient>
        <radialGradient id={`ht-g2-${colorMode}`} cx="50%" cy="40%" r="30%">
          <stop offset="0%" stopColor={core} />
          <stop offset="100%" stopColor={base} stopOpacity="0.4" />
        </radialGradient>
        <linearGradient id={`ht-rim-${colorMode}`} x1="0" y1="0" x2="0.8" y2="0.8">
          <stop offset="0%" stopColor={hl} stopOpacity="0.7" />
          <stop offset="100%" stopColor={hl} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Glow halo */}
      <ellipse cx="200" cy="180" rx="185" ry="160" fill={base} opacity="0.05" />

      {/* Heart body */}
      <path
        d="M200 320 C120 260, 15 200, 15 120
           C15 55, 65 15, 120 15
           C155 15, 185 40, 200 75
           C215 40, 245 15, 280 15
           C335 15, 385 55, 385 120
           C385 200, 280 260, 200 320 Z"
        fill={`url(#ht-g1-${colorMode})`}
      />

      {/* Inner highlight */}
      <path
        d="M200 280 C140 230, 50 185, 50 125
           C50 75, 85 45, 125 45
           C155 45, 180 60, 200 85
           C220 60, 245 45, 275 45
           C315 45, 350 75, 350 125
           C350 185, 260 230, 200 280 Z"
        fill={`url(#ht-g2-${colorMode})`}
      />

      {/* Subtle vein textures */}
      {[0, 1, 2, 3, 4].map(i => {
        const cx = 130 + i * 35;
        const cy = 100 + Math.sin(i * 1.5) * 40;
        return <ellipse key={i} cx={cx} cy={cy} rx={15 + i * 3} ry={8} fill={shad} opacity={0.06} transform={`rotate(${-20 + i * 15} ${cx} ${cy})`} />;
      })}

      {/* Rim light */}
      <path
        d="M200 320 C120 260, 15 200, 15 120
           C15 55, 65 15, 120 15
           C155 15, 185 40, 200 75
           C215 40, 245 15, 280 15
           C335 15, 385 55, 385 120
           C385 200, 280 260, 200 320 Z"
        fill="none" stroke={`url(#ht-rim-${colorMode})`} strokeWidth={2}
      />

      {/* Sparkles */}
      {[0, 1, 2, 3].map(i => {
        const a = (i * 90 + frame * 1.3) * Math.PI / 180;
        const r = 140 + Math.sin(frame * 0.1 + i) * 10;
        return <circle key={i} cx={200 + Math.cos(a) * r} cy={170 + Math.sin(a) * r * 0.8} r={1.8} fill={hl} opacity={0.1 + Math.sin(frame * 0.2 + i) * 0.06} />;
      })}
    </svg>
  );
};

// ─── DECORATIVE COMPONENTS ──────────────────────────────────────────────────
const BarcodeDecor: React.FC<{ x: number; y: number; progress: number }> = ({ x, y, progress }) => {
  const op = interpolate(progress, [0, 1], [0, 0.4], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: op, display: "flex", gap: 2 }}>
      {[4, 2, 6, 2, 4, 2, 8, 2, 3, 2, 5, 2, 4].map((w, i) => (
        <div key={i} style={{ width: w, height: 30, backgroundColor: TX, opacity: 0.6 }} />
      ))}
    </div>
  );
};

const ThinSeparator: React.FC<{ y: number; progress: number }> = ({ y, progress }) => {
  const w = interpolate(progress, [0, 1], [0, W * 0.6], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: W * 0.2, top: y, width: w, height: 1, backgroundColor: GRID, opacity: 0.5 }} />
  );
};

const AccentHL: React.FC<{ cx: number; cy: number; r: number; progress: number }> = ({ cx, cy, r, progress }) => {
  const sc = interpolate(progress, [0, 1], [0.3, 1]);
  const op = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, zIndex: 8, transform: `scale(${sc})`, transformOrigin: "center center", opacity: op }}>
      <svg width={r * 2 + 20} height={r * 2 + 20}>
        <circle cx={r + 10} cy={r + 10} r={r} fill={ACCENT} fillOpacity={0.08} stroke={ACCENT} strokeWidth={2} strokeDasharray="8 6" strokeOpacity={0.4} />
      </svg>
    </div>
  );
};

const BottomLabel: React.FC<{ text: string; frame: number; delay: number }> = ({ text, frame, delay }) => (
  <div style={{ position: "absolute", left: W / 2 - 60, top: 1740, fontFamily: inter, fontWeight: 700, fontSize: 14, color: TX, opacity: interpolate(frame - delay, [0, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), letterSpacing: 4, textTransform: "uppercase" }}>
    {text}
  </div>
);

// ─── SCALE-POP WORD (variation from stagger-up) ─────────────────────────────
const ScalePopWord: React.FC<{ text: string; x: number; y: number; frame: number; delay: number; fps: number; fontSize?: number }> = ({ text, x, y, frame, delay, fps, fontSize = 52 }) => {
  const sc = sp(frame, delay, fps, { stiffness: 180, damping: 14, mass: 0.6 });
  const op = interpolate(sc, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize, color: TX,
      transform: `scale(${sc})`, transformOrigin: "center center", opacity: op,
      textAlign: "center", width: W * 0.7,
    }}>
      {text}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Question Hook (NOT the usual title card)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 40, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.08, 1]);
  const eP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);

  // Question text — word-by-word reveal
  const words = ["what", "kind", "of", "stress"];
  const line2 = ["are", "you", "feeling?"];

  // Hero slides up from bottom
  const heroY = spring({ frame: fl - 14, fps: FPS, config: { stiffness: 80, damping: 16, mass: 1 } });
  const heroPos = interpolate(heroY, [0, 1], [1400, 750]);
  const heroOp = interpolate(fl, [14, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bcP = sp(fl, 4, FPS, SPRINGS.snappy);
  const sepP = interpolate(fl, [10, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="stress" f={fl} s="mb5G1" fs={160} x={140} y={350} c="rgba(213,213,213,0.6)" fontFamily={inter} r={-1} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <Dots f={fl} n={6} c="rgba(200,200,200,0.1)" sd="mb5D1" />
      </div>
      {/* Z2 — hero slides from bottom (different from pin center!) */}
      <div style={{ position: "absolute", left: W / 2 - 80, top: heroPos, opacity: heroOp, ...px(2, cam) }}>
        <HeartSVG size={160} colorMode="grey" frame={fl} />
      </div>
      {/* Z3 — Question text (serif italic, big, centered) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Line 1: "what kind of stress" */}
        <div style={{ position: "absolute", left: 100, top: 500, display: "flex", gap: 14, flexWrap: "wrap", width: W - 200 }}>
          {words.map((w, i) => {
            const p = interpolate(fl - i * 3, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
            return <span key={i} style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: TX, opacity: p, transform: `translateY(${(1 - p) * 25}px)`, display: "inline-block" }}>{w}</span>;
          })}
        </div>
        {/* Line 2: "are you feeling?" */}
        <div style={{ position: "absolute", left: 100, top: 570, display: "flex", gap: 14 }}>
          {line2.map((w, i) => {
            const p = interpolate(fl - (i + 4) * 3, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
            const isAccent = w === "feeling?";
            return <span key={i} style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: isAccent ? 56 : 52, color: isAccent ? ACCENT : TX, opacity: p, transform: `translateY(${(1 - p) * 25}px)`, display: "inline-block" }}>{w}</span>;
          })}
        </div>
        {/* Barcode decor (variation: replaces zigzag) */}
        <BarcodeDecor x={60} y={120} progress={bcP} />
        {/* Thin separator */}
        <ThinSeparator y={1050} progress={sepP} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mb5B1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Eustress (hero-background layout: hero full-bleed, text dominant)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 36, E = 92, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const eP = interpolate(fl, [E - S - 10, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);

  // Hero scales up from small to full-bleed background
  const mP = interpolate(fl, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.2, 0.64, 1) });
  const hSc = interpolate(mP, [0, 1], [0.12, 1]);
  const hOp = interpolate(mP, [0, 0.5, 1], [1, 0.3, 0.12]);
  const hGr = interpolate(mP, [0, 1], [1, 0.7]); // stays mostly grey as background
  const bgFade = interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const hlP = sp(fl, 20, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 — hero as BACKGROUND (full-bleed, low opacity) */}
      <div style={{ position: "absolute", left: W / 2 - 600, top: H / 2 - 550, opacity: hOp, transform: `translate(${cam.wX * PXF[0]}px, ${cam.wY * PXF[0]}px) scale(${hSc})`, filter: `grayscale(${hGr})` }}>
        <HeartSVG size={1200} colorMode="color" frame={fl} />
      </div>
      {/* Z1 — grid */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid opacity={0.18} frame={fl} delay={4} />
        <Dots f={fl} n={5} c="rgba(200,200,200,0.06)" sd="mb5D2" />
      </div>
      {/* Accent circle — behind text, large and subtle */}
      <AccentHL cx={W / 2} cy={550} r={220} progress={hlP} />
      {/* Z3 — TEXT DOMINANT (centered, big, TextScramble) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Category label */}
        <div style={{
          position: "absolute", left: 0, top: 340, width: W, textAlign: "center",
          fontFamily: inter, fontWeight: 700, fontSize: 28, color: ACCENT,
          letterSpacing: 3, opacity: interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          eustress
        </div>
        {/* Words — TextScramble reveal (centered vertical stack) */}
        <div style={{ position: "absolute", left: 0, top: 400, width: W, textAlign: "center" }}>
          <TextScramble text="Motivating" delay={10} duration={14} fontSize={56} fontFamily={playfair} color={TX} style={{ display: "block", marginBottom: 24, fontStyle: "italic" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 490, width: W, textAlign: "center" }}>
          <TextScramble text="Focused" delay={17} duration={14} fontSize={56} fontFamily={playfair} color={TX} style={{ display: "block", marginBottom: 24, fontStyle: "italic" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 580, width: W, textAlign: "center" }}>
          <TextScramble text="Energizing" delay={24} duration={14} fontSize={56} fontFamily={playfair} color={TX} style={{ display: "block", fontStyle: "italic" }} />
        </div>
        <BottomLabel text="good stress" frame={fl} delay={20} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb5B2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Distress (hero-peek-top: hero peeks from top, text at bottom)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 88, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);

  // Hero peeks from TOP — slides down from above
  const peekP = spring({ frame: fl, fps: FPS, config: { stiffness: 60, damping: 18, mass: 1.2 } });
  const heroY = interpolate(peekP, [0, 1], [-500, -180]);

  const hlP = sp(fl, 12, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ filter: `blur(${oB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="distress" f={fl} s="mb5G3" fs={200} x={100} y={1300} c="rgba(213,213,213,0.2)" fontFamily={inter} r={1.5} />
      </div>
      {/* Z1 grid */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid opacity={0.2} frame={fl} delay={0} />
        <Dots f={fl} n={5} c="rgba(200,200,200,0.06)" sd="mb5D3" />
      </div>
      {/* Z2 — Hero PEEKING FROM TOP (only bottom 60% visible) */}
      <div style={{
        position: "absolute", left: W / 2 - 450, top: heroY,
        ...px(2, cam),
        zIndex: 5,
        WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 80%, transparent 100%)",
        maskImage: "linear-gradient(to bottom, black 0%, black 80%, transparent 100%)",
      }}>
        <HeartSVG size={900} colorMode="color" frame={fl} />
      </div>
      {/* Accent HL */}
      <AccentHL cx={W / 2 + 50} cy={450} r={120} progress={hlP} />
      {/* Z3 — Text at BOTTOM (inverted gravity from usual) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 0, top: 1080, width: W, textAlign: "center",
          fontFamily: inter, fontWeight: 700, fontSize: 28, color: ACCENT,
          letterSpacing: 3,
          opacity: interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          distress
        </div>
        {/* Scale-pop words (different animation from TextScramble) */}
        <ScalePopWord text="Draining" x={W * 0.15} y={1140} frame={fl} delay={8} fps={FPS} />
        <ScalePopWord text="Scattered" x={W * 0.15} y={1220} frame={fl} delay={13} fps={FPS} />
        <ScalePopWord text="Paralyzing" x={W * 0.15} y={1300} frame={fl} delay={18} fps={FPS} />
        <BottomLabel text="bad stress" frame={fl} delay={16} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb5B3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterMB5Stress: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.2, 0], { extrapolateRight: "clamp" })} color="rgba(232,112,106,0.2)" />
      <ScanLineFlash progress={interpolate(frame, [34, 40], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [86, 92], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
