/**
 * IterMB6Habits — Building Habits (minimal-brain template)
 * Iteration 6: DIFFERENT structure from all previous
 * S1: text-dominant (big kinetic typography, tiny hero in corner)
 * S2: build-up (hero grows as words stack — progressive reveal)
 * S3: hero-bottom-anchor (hero anchored at bottom, text at top, conclusion)
 * Text: SplitReveal + scale-pop (no bullet stagger)
 * Decor: corner brackets + numbered labels (no zigzag/barcode)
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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash } from "../lib/effects";
import { sp, SPRINGS, SplitReveal } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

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

const useCam = (f: number) => ({
  wX: noise2D("mb6x", f * 0.012, 0) * 5,
  wY: noise2D("mb6y", f * 0.01, 0.5) * 4,
  wR: noise2D("mb6r", f * 0.008, 0.2) * 0.25,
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
    <svg width={gW} height={H} style={{ position: "absolute", left: (W - gW) / 2, top: 0, opacity: fade }}>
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

// ─── GEAR/COG SVG ──────────────────────────────────────────────────────────
const GearSVG: React.FC<{ size: number; colorMode: "grey" | "color"; frame: number }> = ({ size, colorMode, frame }) => {
  const rot = frame * 0.8;
  const base = colorMode === "grey" ? HERO_G : HERO;
  const shad = colorMode === "grey" ? "#5a5a5a" : HERO_S;
  const hl = colorMode === "grey" ? "#999" : HERO_H;
  const core = colorMode === "grey" ? "#bbb" : "#f7b5b0";
  const teeth = 12;

  return (
    <svg width={size} height={size} viewBox="0 0 400 400"
      style={{ transform: `rotate(${rot}deg)`, filter: `drop-shadow(0px 10px 18px rgba(0,0,0,0.1))` }}>
      <defs>
        <radialGradient id={`gr-g1-${colorMode}`} cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor={hl} />
          <stop offset="50%" stopColor={base} />
          <stop offset="100%" stopColor={shad} />
        </radialGradient>
        <radialGradient id={`gr-g2-${colorMode}`} cx="50%" cy="45%" r="30%">
          <stop offset="0%" stopColor={core} />
          <stop offset="100%" stopColor={base} stopOpacity="0.4" />
        </radialGradient>
      </defs>
      {/* Glow */}
      <circle cx="200" cy="200" r="185" fill={base} opacity="0.04" />
      {/* Gear teeth */}
      {Array.from({ length: teeth }, (_, i) => {
        const a = (i * (360 / teeth) * Math.PI) / 180;
        const inner = 130;
        const outer = 170;
        const hw = 18;
        const cos = Math.cos;
        const sin = Math.sin;
        const aOff = (hw / outer) * 0.7;
        return (
          <path key={i}
            d={`M${200 + cos(a - aOff) * inner},${200 + sin(a - aOff) * inner}
                L${200 + cos(a - aOff) * outer},${200 + sin(a - aOff) * outer}
                L${200 + cos(a + aOff) * outer},${200 + sin(a + aOff) * outer}
                L${200 + cos(a + aOff) * inner},${200 + sin(a + aOff) * inner} Z`}
            fill={`url(#gr-g1-${colorMode})`}
          />
        );
      })}
      {/* Main body */}
      <circle cx="200" cy="200" r="130" fill={`url(#gr-g1-${colorMode})`} />
      {/* Inner ring */}
      <circle cx="200" cy="200" r="95" fill={`url(#gr-g2-${colorMode})`} />
      {/* Center hole */}
      <circle cx="200" cy="200" r="35" fill={BG} />
      {/* Spokes */}
      {[0, 1, 2, 3].map(i => {
        const a = (i * 90 * Math.PI) / 180;
        return <line key={i} x1={200 + Math.cos(a) * 40} y1={200 + Math.sin(a) * 40} x2={200 + Math.cos(a) * 90} y2={200 + Math.sin(a) * 90} stroke={shad} strokeWidth={3} opacity={0.15} />;
      })}
      {/* Rim */}
      <circle cx="200" cy="200" r="130" fill="none" stroke={hl} strokeWidth={1.5} opacity={0.3} />
    </svg>
  );
};

// ─── DECORATIVE COMPONENTS ──────────────────────────────────────────────────
const CornerBracket: React.FC<{ corner: "top-left" | "top-right" | "bottom-left" | "bottom-right"; progress: number }> = ({ corner, progress }) => {
  const op = interpolate(progress, [0, 1], [0, 0.35], { extrapolateRight: "clamp" });
  const isTop = corner.includes("top");
  const isLeft = corner.includes("left");
  return (
    <div style={{
      position: "absolute",
      left: isLeft ? 60 : undefined, right: isLeft ? undefined : 60,
      top: isTop ? 160 : undefined, bottom: isTop ? undefined : 160,
      width: 40, height: 40, opacity: op,
      borderTop: isTop ? `2px solid ${TX}` : "none",
      borderBottom: isTop ? "none" : `2px solid ${TX}`,
      borderLeft: isLeft ? `2px solid ${TX}` : "none",
      borderRight: isLeft ? "none" : `2px solid ${TX}`,
    }} />
  );
};

const NumberLabel: React.FC<{ num: string; x: number; y: number; progress: number }> = ({ num, x, y, progress }) => (
  <div style={{
    position: "absolute", left: x, top: y,
    fontFamily: inter, fontWeight: 900, fontSize: 16, color: GRID,
    opacity: interpolate(progress, [0, 1], [0, 0.6], { extrapolateRight: "clamp" }),
    letterSpacing: 3,
  }}>
    {num}
  </div>
);

const ThinSep: React.FC<{ y: number; progress: number; width?: number }> = ({ y, progress, width = 0.4 }) => {
  const w = interpolate(progress, [0, 1], [0, W * width], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: W * (1 - width) / 2, top: y, width: w, height: 1, backgroundColor: GRID, opacity: 0.5 }} />;
};

const AccentHL: React.FC<{ cx: number; cy: number; r: number; progress: number }> = ({ cx, cy, r, progress }) => {
  const sc = interpolate(progress, [0, 1], [0.3, 1]);
  const op = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, zIndex: 8, transform: `scale(${sc})`, transformOrigin: "center", opacity: op }}>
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

// ═════════════════════════════════════════════════════════════════════════════
// S1 — Text-Dominant: big typography, tiny hero in corner
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 42, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.08, 1]);
  const eP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);

  const bracketP = sp(fl, 1, FPS, SPRINGS.snappy);
  const numP = interpolate(fl, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sepP = interpolate(fl, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });

  // Subtitle slides in from left (kinetic-like)
  const subP = interpolate(fl, [6, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const subX = interpolate(subP, [0, 1], [-300, 130]);
  const subOp = interpolate(subP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Hero floats into top-right corner (not on pin!)
  const heroP = spring({ frame: fl - 3, fps: FPS, config: { stiffness: 60, damping: 16, mass: 1 } });
  const heroX = interpolate(heroP, [0, 1], [W + 100, W - 260]);
  const heroY = interpolate(heroP, [0, 1], [-100, 200]);

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="habits" f={fl} s="mb6G1" fs={120} x={100} y={320} c="rgba(213,213,213,0.7)" fontFamily={inter} r={0} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <Dots f={fl} n={5} c="rgba(200,200,200,0.1)" sd="mb6D1" />
      </div>
      {/* Z2 — Small hero floating in corner (NOT centered, NOT on pin) */}
      <div style={{ position: "absolute", left: heroX, top: heroY, ...px(2, cam) }}>
        <GearSVG size={180} colorMode="color" frame={fl} />
      </div>
      {/* Z3 — Text dominant */}
      <div style={{ position: "absolute", inset: 0 }}>
        <NumberLabel num="01" x={100} y={280} progress={numP} />
        {/* Subtitle slides in from left */}
        <div style={{ position: "absolute", left: subX, top: 500, opacity: subOp }}>
          <span style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: TX }}>shape </span>
          <span style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: ACCENT }}>everything</span>
        </div>
        <ThinSep y={620} progress={sepP} />
        <CornerBracket corner="bottom-left" progress={bracketP} />
        <CornerBracket corner="top-right" progress={bracketP} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mb6B1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// S2 — Build-Up: hero grows as each word appears
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 38, E = 96, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const eP = interpolate(fl, [E - S - 10, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);

  // Hero grows progressively: 200px → 400px → 600px as words appear
  const word1P = interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const word2P = interpolate(fl, [16, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const word3P = interpolate(fl, [26, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const growP = Math.min(1, word1P * 0.33 + word2P * 0.33 + word3P * 0.34);
  const heroSize = interpolate(growP, [0, 1], [200, 600]);
  const heroOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgFade = interpolate(fl, [2, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlP = sp(fl, 30, FPS, SPRINGS.snappy);
  const numP = interpolate(fl, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="method" f={fl} s="mb6G2" fs={200} x={50} y={250} c="rgba(213,213,213,0.2)" fontFamily={inter} r={-1} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid opacity={bgFade * 0.2} frame={fl} delay={2} />
        <Dots f={fl} n={5} c="rgba(200,200,200,0.06)" sd="mb6D2" />
      </div>
      {/* Z2 — Hero GROWING at center-bottom */}
      <div style={{
        position: "absolute",
        left: W / 2 - heroSize / 2,
        top: 1100 - heroSize * 0.4,
        opacity: heroOp,
        ...px(2, cam),
      }}>
        <GearSVG size={heroSize} colorMode="color" frame={fl} />
      </div>
      <AccentHL cx={W / 2} cy={950} r={140} progress={hlP} />
      {/* Z3 — Text stack with SplitReveal */}
      <div style={{ position: "absolute", inset: 0 }}>
        <NumberLabel num="02" x={100} y={280} progress={numP} />
        <div style={{
          position: "absolute", left: 0, top: 370, width: W, textAlign: "center",
          fontFamily: inter, fontWeight: 700, fontSize: 24, color: ACCENT, letterSpacing: 3,
          opacity: interpolate(fl, [4, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          the method
        </div>
        {/* SplitReveal words — centered stack */}
        <div style={{ position: "absolute", left: W * 0.15, top: 430, width: W * 0.7, textAlign: "center" }}>
          <SplitReveal text="Repeat" delay={6} fontSize={52} fontFamily={playfair} color={TX} style={{ marginBottom: 28, fontStyle: "italic", textAlign: "center" }} />
        </div>
        <div style={{ position: "absolute", left: W * 0.15, top: 520, width: W * 0.7, textAlign: "center" }}>
          <SplitReveal text="Track" delay={16} fontSize={52} fontFamily={playfair} color={TX} axis="horizontal" style={{ marginBottom: 28, fontStyle: "italic", textAlign: "center" }} />
        </div>
        <div style={{ position: "absolute", left: W * 0.15, top: 610, width: W * 0.7, textAlign: "center" }}>
          <SplitReveal text="Reward" delay={26} fontSize={52} fontFamily={playfair} color={TX} style={{ fontStyle: "italic", textAlign: "center" }} />
        </div>
        <BottomLabel text="habit loop" frame={fl} delay={28} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb6B2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// S3 — Hero-Bottom-Anchor: conclusion, hero fills bottom
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.9 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);

  // Hero rises from below
  const riseP = spring({ frame: fl, fps: FPS, config: { stiffness: 50, damping: 18, mass: 1.3 } });
  const heroY = interpolate(riseP, [0, 1], [1500, 1050]);

  const numP = interpolate(fl, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bracketP = sp(fl, 2, FPS, SPRINGS.snappy);

  // Text appears
  const t1P = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const t2P = sp(fl, 10, FPS, { stiffness: 160, damping: 14, mass: 0.6 });

  return (
    <AbsoluteFill style={{ filter: `blur(${oB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="results" f={fl} s="mb6G3" fs={180} x={200} y={200} c="rgba(213,213,213,0.2)" fontFamily={inter} r={1} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <Dots f={fl} n={5} c="rgba(200,200,200,0.06)" sd="mb6D3" />
      </div>
      {/* Z2 — Hero anchored at BOTTOM with mask fade at top */}
      <div style={{
        position: "absolute", left: W / 2 - 450, top: heroY,
        ...px(2, cam), zIndex: 5,
        WebkitMaskImage: "linear-gradient(to top, black 0%, black 70%, transparent 100%)",
        maskImage: "linear-gradient(to top, black 0%, black 70%, transparent 100%)",
      }}>
        <GearSVG size={900} colorMode="color" frame={fl} />
      </div>
      {/* Z3 — Conclusion text at TOP */}
      <div style={{ position: "absolute", inset: 0 }}>
        <NumberLabel num="03" x={100} y={280} progress={numP} />
        <CornerBracket corner="top-right" progress={bracketP} />
        <div style={{
          position: "absolute", left: 0, top: 380, width: W, textAlign: "center",
          fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: TX,
          opacity: t1P, transform: `translateY(${(1 - t1P) * 20}px)`,
        }}>
          small changes
        </div>
        <div style={{
          position: "absolute", left: 0, top: 470, width: W, textAlign: "center",
          fontFamily: inter, fontWeight: 900, fontSize: 72, color: ACCENT,
          transform: `scale(${t2P})`, transformOrigin: "center", opacity: interpolate(t2P, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          big results.
        </div>
        <BottomLabel text="habit loop" frame={fl} delay={14} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb6B3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterMB6Habits: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 18, 36], [0, 0.2, 0], { extrapolateRight: "clamp" })} color="rgba(232,112,106,0.2)" />
      <ScanLineFlash progress={interpolate(frame, [36, 42], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
