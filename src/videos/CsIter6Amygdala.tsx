/**
 * CsIter6Amygdala — "Your Amygdala Hijacks Fear" (Clinical Scan template)
 * Iteration 6: All 13 accumulated rules (iter1-5) applied
 * - SVG Brain 30+ control points, unique gradient IDs (bg6, ao6, bs6)
 * - Dual glow (MintGlowBehind 0.7 + MintGlowAbove 0.3 screen)
 * - Scene crossfade (enterOpacity 0-6f, exitOpacity last 6f)
 * - Reduced effects for light template
 * - Organic noise2D curves strokeWidth 2.5-3px
 * - Hero Y=480, breathing amplitude 6px
 * - Concept label y=550, 4+ frames before first bullet
 * - Bullet ">" accent color fontWeight 700
 * - Glow pulse opacity baseline 0.7 (iter4)
 * - 5 Z-layers with parallax, camera wander
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "600", "700", "900"], subsets: ["latin"] });
const interIt = loadInter("italic", { weights: ["400", "600", "700", "900"], subsets: ["latin"] }).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const GRID_COLOR = "rgba(150,180,170,0.08)";
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

const PX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX_FACTORS[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const f = PX_FACTORS[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── GRID ───────────────────────────────────────────────────────────────────
const Grid: React.FC = () => (
  <div style={{
    position: "absolute", left: "15%", top: "10%", width: "70%", height: "80%",
    backgroundImage: `linear-gradient(${GRID_COLOR} 1px, transparent 1px), linear-gradient(90deg, ${GRID_COLOR} 1px, transparent 1px)`,
    backgroundSize: "40px 40px", pointerEvents: "none",
  }} />
);

// ─── FLOWING CURVES — noise2D, strokeWidth 2.5-3 ───────────────────────────
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const p1x = 200 + i * 280 + noise2D(`a6c${i}a`, frame * 0.005, 0) * 150;
        const p2x = 400 + i * 200 + noise2D(`a6c${i}b`, frame * 0.005, 1) * 180;
        const p3x = 250 + i * 260 + noise2D(`a6c${i}c`, frame * 0.005, 2) * 160;
        const d = `M${300 + i * 250},0 C${p1x},480 ${p2x},960 ${p3x},1920`;
        return (
          <path key={i} d={d} fill="none" stroke={ACCENT} strokeWidth={2.5 + i * 0.25}
            opacity={0.35} strokeDasharray="600 300" strokeDashoffset={-offset + i * 150} />
        );
      })}
    </svg>
  );
};

// ─── DASHED CIRCLE — glow fill opacity 0.6 ─────────────────────────────────
const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const draw = interpolate(frame, [delay, delay + 24], [circ, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const glowOp = interpolate(frame, [delay, delay + 24], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r * 0.85} fill={ACCENT_BRIGHT} opacity={glowOp} />
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={draw} />
    </svg>
  );
};

// ─── MINT GLOW — Behind 0.7 baseline + Above 0.3 screen ────────────────────
const MintGlowBehind: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const show = interpolate(frame, [delay, delay + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.13) * 0.03;
  const op = 0.7 + Math.sin(frame * 0.13) * 0.15;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: show * op, transform: `scale(${show * pulse})`, pointerEvents: "none",
    }} />
  );
};

const MintGlowAbove: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const show = interpolate(frame, [delay, delay + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.13) * 0.03;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 65%)`,
      opacity: show * 0.3, transform: `scale(${show * pulse})`, pointerEvents: "none",
      mixBlendMode: "screen",
    }} />
  );
};

// ─── BRAIN SVG — 30+ control points, unique IDs bg6/ao6/bs6 ────────────────
const BrainHero: React.FC<{ x: number; y: number; w: number; h: number; frame: number }> = ({ x, y, w, h, frame }) => {
  const breathe = Math.sin(frame * 0.05) * 6;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + breathe, width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 500 500">
        <defs>
          <radialGradient id="bg6" cx="45%" cy="38%">
            <stop offset="0%" stopColor="#b0b0b0" />
            <stop offset="40%" stopColor="#9a9a9a" />
            <stop offset="100%" stopColor="#606060" />
          </radialGradient>
          <radialGradient id="ao6" cx="50%" cy="60%">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.15)" />
          </radialGradient>
          <filter id="bs6"><feDropShadow dx="0" dy="6" stdDeviation="15" floodColor="rgba(0,0,0,0.2)" /></filter>
        </defs>
        <path d="M250 55 C280 50, 320 55, 355 75 C385 92, 410 118, 425 155 C438 188, 442 225, 435 262 C430 290, 418 315, 400 338 C388 355, 378 370, 372 388 C366 405, 355 420, 340 432 C322 446, 298 455, 272 458 C258 460, 245 460, 232 458 C208 455, 185 448, 165 435 C148 422, 137 408, 132 390 C127 372, 118 356, 105 340 C88 318, 75 292, 68 264 C60 232, 62 198, 72 165 C84 126, 108 96, 142 76 C172 58, 210 50, 250 55Z"
          fill="url(#bg6)" filter="url(#bs6)" />
        <path d="M250 55 C280 50, 320 55, 355 75 C385 92, 410 118, 425 155 C438 188, 442 225, 435 262 C430 290, 418 315, 400 338 C388 355, 378 370, 372 388 C366 405, 355 420, 340 432 C322 446, 298 455, 272 458 C258 460, 245 460, 232 458 C208 455, 185 448, 165 435 C148 422, 137 408, 132 390 C127 372, 118 356, 105 340 C88 318, 75 292, 68 264 C60 232, 62 198, 72 165 C84 126, 108 96, 142 76 C172 58, 210 50, 250 55Z"
          fill="url(#ao6)" />
        {/* Central fissure */}
        <path d="M252 62 C250 100, 248 160, 250 220 C252 280, 248 340, 250 400 C251 430, 250 450, 250 455"
          fill="none" stroke="#7a7a7a" strokeWidth={2.5} opacity={0.6} />
        {/* Left hemisphere sulci */}
        <path d="M190 90 C178 130, 155 175, 140 220 C128 258, 118 295, 115 330" fill="none" stroke="#808080" strokeWidth={2} opacity={0.45} />
        <path d="M220 105 C205 145, 180 195, 162 245 C148 285, 138 325, 135 365" fill="none" stroke="#858585" strokeWidth={1.8} opacity={0.4} />
        <path d="M170 140 C155 175, 130 220, 115 268" fill="none" stroke="#7e7e7e" strokeWidth={1.5} opacity={0.35} />
        <path d="M200 170 C185 205, 165 250, 148 295" fill="none" stroke="#828282" strokeWidth={1.5} opacity={0.35} />
        {/* Right hemisphere sulci */}
        <path d="M310 90 C322 130, 348 175, 365 220 C378 258, 388 295, 392 330" fill="none" stroke="#808080" strokeWidth={2} opacity={0.45} />
        <path d="M285 105 C300 145, 325 195, 345 245 C358 285, 368 325, 370 365" fill="none" stroke="#858585" strokeWidth={1.8} opacity={0.4} />
        <path d="M335 140 C350 175, 375 220, 390 268" fill="none" stroke="#7e7e7e" strokeWidth={1.5} opacity={0.35} />
        <path d="M305 170 C320 205, 340 250, 355 295" fill="none" stroke="#828282" strokeWidth={1.5} opacity={0.35} />
        {/* Lateral fissure */}
        <path d="M108 255 C140 248, 180 240, 220 235 C260 230, 290 232, 320 238 C355 244, 385 252, 400 260" fill="none" stroke="#727272" strokeWidth={2.2} opacity={0.5} />
        {/* Cerebellum */}
        <path d="M190 420 C200 435, 215 445, 235 448 C250 450, 265 448, 280 445 C300 438, 315 425, 320 415" fill="none" stroke="#757575" strokeWidth={1.8} opacity={0.4} />
        {/* Amygdala region hint — small almond shapes deep in temporal lobe */}
        <ellipse cx="185" cy="310" rx="18" ry="12" fill="none" stroke="#6a6a6a" strokeWidth={1.8} opacity={0.45} />
        <ellipse cx="315" cy="310" rx="18" ry="12" fill="none" stroke="#6a6a6a" strokeWidth={1.8} opacity={0.45} />
        {/* Frontal lobe texture */}
        <path d="M200 80 C195 95, 185 115, 178 138" fill="none" stroke="#8a8a8a" strokeWidth={1.2} opacity={0.3} />
        <path d="M300 80 C305 95, 315 115, 322 138" fill="none" stroke="#8a8a8a" strokeWidth={1.2} opacity={0.3} />
        {/* Highlight */}
        <ellipse cx="290" cy="140" rx="60" ry="35" fill="white" opacity={0.06} />
      </svg>
    </div>
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" }> = ({ corner }) => (
  <div style={corner === "top-left" ? { position: "absolute", left: 60, top: 60 } : { position: "absolute", right: 60, bottom: 120 }}>
    <svg width={120} height={40} viewBox="0 0 120 40">
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35} fill="#2a2a2a" opacity={0.7} />
      ))}
    </svg>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: "your" + "Amygdala"
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitOpacity = interpolate(fl, [E - S - 6, E - S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitBlur = interpolate(fl, [E - S - 10, E - S], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitScale = interpolate(fl, [E - S - 10, E - S], [1, 0.97], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "a1");
  const zoom = interpolate(fl, [0, E - S], [1.0, 1.05], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const brainSlide = sp(fl, 2, FPS, SPRINGS.gentle);
  const brainX = interpolate(brainSlide, [0, 1], [900, 650]);

  return (
    <AbsoluteFill style={{
      opacity: exitOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoom * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="FEAR" f={fl} s="a1g" fs={340} x={-60} y={350} c="rgba(46,232,165,0.02)" fontFamily={interIt} />
        <Grid />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={8} c="rgba(46,232,165,0.06)" sd="a1d" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
        <BrainHero x={brainX} y={480} w={580} h={580} frame={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 720 }}>
          <SplitReveal text="your" delay={6} fontSize={36} fontWeight={600} fontFamily={interIt} color={TX} springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 770 }}>
          <ChromaticAberration intensity={interpolate(sp(fl, 8, FPS, SPRINGS.elastic), [0, 0.5, 1], [0, 1, 0])}>
            <CharStagger text="Amygdala" delay={8} fontSize={110} fontWeight={900} fontFamily={interIt} color={TX} from="bottom" springConfig={SPRINGS.elastic} style={{ fontStyle: "italic" }} />
          </ChromaticAberration>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={3} c={ACCENT} sd="a1b" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "hijacks fear" scan detail + bullets
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const enterOpacity = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOpacity = interpolate(fl, [E - S - 6, E - S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitBlur = interpolate(fl, [E - S - 10, E - S], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "a2");
  const brainX = 720, brainY = 480;
  const glowX = brainX - 70, glowY = brainY - 20;

  return (
    <AbsoluteFill style={{
      opacity: enterOpacity * exitOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="FLIGHT" f={fl} s="a2g" fs={240} x={-40} y={380} c="rgba(46,232,165,0.02)" fontFamily={interIt} />
        <Grid />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={8} c="rgba(46,232,165,0.05)" sd="a2d" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
        <MintGlowBehind cx={glowX} cy={glowY} r={95} frame={fl} delay={6} />
        <BrainHero x={brainX} y={brainY} w={560} h={560} frame={fl} />
        <MintGlowAbove cx={glowX} cy={glowY} r={90} frame={fl} delay={6} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
        <DashedCircle cx={glowX} cy={glowY} r={100} frame={fl} delay={4} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 550 }}>
          <SplitReveal text="hijacks fear" delay={4} fontSize={48} fontWeight={700} fontFamily={interIt} color={ACCENT} springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
        </div>
        {[
          { text: "triggers fight-flight", delay: 12 },
          { text: "bypasses logic", delay: 26 },
          { text: "stores trauma", delay: 40 },
        ].map((b, i) => (
          <div key={i} style={{ position: "absolute", left: 180, top: 650 + i * 55 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{
                fontFamily: interIt, fontSize: 28, fontWeight: 700, fontStyle: "italic", color: ACCENT,
                opacity: interpolate(sp(fl, b.delay - 2, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              }}>{">"}</span>
              <CharStagger text={b.text} delay={b.delay} charGap={1} fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} from="left" springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={3} c={ACCENT} sd="a2b" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Closing: "control" + "begins with awareness."
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const enterOpacity = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitBlur = interpolate(fl, [E - S - 8, E - S], [0, 8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "a3");
  const zoom = interpolate(fl, [0, E - S], [1.0, 1.03], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <AbsoluteFill style={{
      opacity: enterOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="CONTROL" f={fl} s="a3g" fs={260} x={-60} y={300} c="rgba(46,232,165,0.02)" fontFamily={interIt} />
        <Grid />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={8} c="rgba(46,232,165,0.05)" sd="a3d" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
        <BrainHero x={540} y={480} w={620} h={620} frame={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <ChromaticAberration intensity={interpolate(sp(fl, 6, FPS, SPRINGS.elastic), [0, 0.5, 1], [0, 1, 0])}>
            <CharStagger text="control" delay={6} fontSize={110} fontWeight={900} fontFamily={interIt} color={ACCENT} from="bottom" springConfig={SPRINGS.elastic} style={{ fontStyle: "italic" }} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 1490 }}>
          <Typewriter text="begins with awareness." delay={14} speed={1.5} fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={3} c={ACCENT} sd="a3b" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const CsIter6Amygdala: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <div style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 756, top: 154, fontFamily: playfairIt, fontSize: 40, fontStyle: "italic", color: ACCENT }}>EM</div>
        <div style={{ position: "absolute", left: "50%", top: 1770, transform: "translateX(-50%)", fontFamily: playfairIt, fontSize: 24, fontStyle: "italic", color: ACCENT, opacity: 0.7 }}>editmastery</div>
        <Barcode corner={frame < 44 ? "bottom-right" : "top-left"} />
      </div>
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.1, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
    </AbsoluteFill>
  );
};
