/**
 * IterMB2Motivation — Two Types of Motivation (minimal-brain template)
 * Iteration 2: Applying MB1 improvements (larger hero, line grid, accent zone, bottom fill)
 * Script: "Our drive comes in two forms" — Intrinsic vs Extrinsic
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

// ─── PALETTE (minimal-brain) ────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX_PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const HERO_COLOR = "#e8706a";
const HERO_SHADOW = "#c94f4a";
const HERO_HIGHLIGHT = "#f0918b";
const HERO_GREY = "#7a7a7a";
const PIN_COLOR = "#b0b0b0";
const ZIGZAG_COLOR = "#2a2a2a";
const GRID_COLOR = "#c8c8c8";

const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA WANDER ──────────────────────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("mb2cX", frame * 0.012, 0) * 5,
  wY: noise2D("mb2cY", frame * 0.01, 0.5) * 4,
  wR: noise2D("mb2cR", frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

// ─── PARALLAX ───────────────────────────────────────────────────────────────
const PX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX_FACTORS[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};
const pxTf = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const f = PX_FACTORS[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── FLAME SVG (complex, 3+ layers, per MB1 improvement) ───────────────────
const FlameSVG: React.FC<{
  size: number;
  colorMode: "grey" | "color";
  frame: number;
}> = ({ size, colorMode, frame }) => {
  const breathe = Math.sin(frame * 0.12) * 4;
  const flicker1 = Math.sin(frame * 0.25) * 3;
  const flicker2 = Math.cos(frame * 0.18) * 2;
  const base = colorMode === "grey" ? HERO_GREY : HERO_COLOR;
  const shadow = colorMode === "grey" ? "#5a5a5a" : HERO_SHADOW;
  const hl = colorMode === "grey" ? "#999" : HERO_HIGHLIGHT;
  const core = colorMode === "grey" ? "#aaa" : "#f7b5b0";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 300 400"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: `drop-shadow(0px 12px 18px rgba(0,0,0,0.08)) drop-shadow(0px 4px 6px rgba(0,0,0,0.04))`,
      }}
    >
      <defs>
        <radialGradient id={`fl-outer-${colorMode}`} cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor={base} />
          <stop offset="70%" stopColor={shadow} />
          <stop offset="100%" stopColor={shadow} stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id={`fl-inner-${colorMode}`} cx="50%" cy="55%" r="35%">
          <stop offset="0%" stopColor={core} />
          <stop offset="60%" stopColor={base} stopOpacity="0.8" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id={`fl-rim-${colorMode}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={hl} stopOpacity="0.5" />
          <stop offset="100%" stopColor={hl} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Layer 1: outer flame body */}
      <path
        d={`M150 ${20 + flicker1}
          C90 80, 50 ${160 + flicker2}, 60 240
          C65 290, 80 340, 110 370
          C130 390, 170 390, 190 370
          C220 340, 235 290, 240 240
          C250 ${160 - flicker2}, 210 80, 150 ${20 + flicker1}Z`}
        fill={`url(#fl-outer-${colorMode})`}
      />

      {/* Layer 2: inner flame glow */}
      <path
        d={`M150 ${70 + flicker1 * 0.7}
          C115 120, 90 ${190 + flicker2 * 0.5}, 100 260
          C108 300, 125 330, 140 345
          C145 350, 155 350, 160 345
          C175 330, 192 300, 200 260
          C210 ${190 - flicker2 * 0.5}, 185 120, 150 ${70 + flicker1 * 0.7}Z`}
        fill={`url(#fl-inner-${colorMode})`}
      />

      {/* Layer 3: core bright spot */}
      <ellipse
        cx={150}
        cy={250 + Math.sin(frame * 0.15) * 5}
        rx={35}
        ry={55}
        fill={core}
        opacity={0.5}
      />

      {/* Texture: heat waves / ripple lines */}
      {[0, 1, 2, 3, 4].map(i => {
        const yBase = 120 + i * 45;
        const xOff = Math.sin(frame * 0.1 + i * 1.2) * 8;
        return (
          <path
            key={i}
            d={`M${110 + xOff} ${yBase} Q${150 + xOff * 0.5} ${yBase - 12}, ${190 + xOff} ${yBase}`}
            fill="none"
            stroke={hl}
            strokeWidth={1}
            opacity={0.12 + Math.sin(frame * 0.08 + i) * 0.05}
          />
        );
      })}

      {/* Rim light */}
      <path
        d={`M150 ${20 + flicker1}
          C90 80, 50 ${160 + flicker2}, 60 240
          C65 290, 80 340, 110 370
          C130 390, 170 390, 190 370
          C220 340, 235 290, 240 240
          C250 ${160 - flicker2}, 210 80, 150 ${20 + flicker1}Z`}
        fill="none"
        stroke={`url(#fl-rim-${colorMode})`}
        strokeWidth={2}
      />

      {/* Sparks / embers (texture) */}
      {[0, 1, 2].map(i => {
        const sparkY = (80 + i * 40 - frame * 2 + 300) % 300 + 30;
        const sparkX = 130 + i * 20 + Math.sin(frame * 0.15 + i * 2) * 15;
        const sparkOp = interpolate(sparkY, [30, 80, 280], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <circle key={`spark-${i}`} cx={sparkX} cy={sparkY} r={2} fill={hl} opacity={sparkOp} />
        );
      })}
    </svg>
  );
};

// ─── PIN NEEDLE ─────────────────────────────────────────────────────────────
const PinNeedle: React.FC<{ height: number; opacity: number }> = ({ height, opacity }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
    <div style={{ width: 0, height: 0, borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: `12px solid ${PIN_COLOR}` }} />
    <div style={{ width: 2, height, backgroundColor: PIN_COLOR }} />
  </div>
);

// ─── ZIGZAG ─────────────────────────────────────────────────────────────────
const ZigzagDecor: React.FC<{ corner: "top-left" | "bottom-right"; progress: number }> = ({ corner, progress }) => {
  const tl = corner === "top-left";
  const slide = interpolate(progress, [0, 1], [tl ? -60 : 60, 0]);
  return (
    <svg width={40} height={40} viewBox="0 0 40 40"
      style={{
        position: "absolute",
        left: tl ? 80 : undefined, right: tl ? undefined : 80,
        top: tl ? 180 : undefined, bottom: tl ? undefined : 180,
        transform: `translate(${slide}px, ${slide}px)`,
        opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
      <polyline points="0,0 10,15 0,30 10,40" fill="none" stroke={ZIGZAG_COLOR} strokeWidth={2.5} strokeLinecap="round" />
      <polyline points="15,0 25,15 15,30 25,40" fill="none" stroke={ZIGZAG_COLOR} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

// ─── LINE GRID (MB1 improvement: lines not dots) ────────────────────────────
const LineGrid: React.FC<{ side: "left" | "right"; opacity: number }> = ({ side, opacity }) => (
  <div style={{
    position: "absolute",
    left: side === "left" ? 0 : W * 0.4,
    top: 0, width: W * 0.6, height: H, opacity,
    background: `repeating-linear-gradient(0deg, transparent, transparent 39px, ${GRID_COLOR} 39px, ${GRID_COLOR} 40px),
                 repeating-linear-gradient(90deg, transparent, transparent 39px, ${GRID_COLOR} 39px, ${GRID_COLOR} 40px)`,
  }} />
);

// ─── ACCENT HIGHLIGHT ZONE (MB1 improvement: dashed circle) ─────────────────
const AccentHighlight: React.FC<{
  cx: number; cy: number; r: number; progress: number;
}> = ({ cx, cy, r, progress }) => {
  const scale = interpolate(progress, [0, 1], [0.3, 1]);
  const op = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{
        position: "absolute",
        left: cx - r - 10, top: cy - r - 10,
        transform: `scale(${scale})`, transformOrigin: "center center",
        opacity: op,
      }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill={ACCENT} fillOpacity={0.08} stroke={ACCENT} strokeWidth={2} strokeDasharray="8 6" strokeOpacity={0.4} />
    </svg>
  );
};

// ─── SWOOSH ARC ─────────────────────────────────────────────────────────────
const SwooshArc: React.FC<{ side: "right" | "left"; opacity: number }> = ({ side, opacity }) => (
  <svg width={200} height={H} style={{ position: "absolute", [side]: 0, top: 0, opacity, transform: side === "left" ? "scaleX(-1)" : undefined }}>
    <defs>
      <linearGradient id={`sw2-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0e0e0" />
        <stop offset="100%" stopColor="transparent" />
      </linearGradient>
    </defs>
    <path d="M0,0 C80,400 120,800 60,1200 C20,1500 100,1700 0,1920" fill={`url(#sw2-${side})`} />
  </svg>
);

// ─── BULLET LIST ────────────────────────────────────────────────────────────
const BulletList: React.FC<{
  items: string[]; x: number; y: number; frame: number; delay: number;
}> = ({ items, x, y, frame, delay }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    {items.map((item, i) => {
      const d = delay + i * 7;
      const p = interpolate(frame - d, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
      return (
        <div key={i} style={{
          fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 42,
          color: TX_PRIMARY, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, marginBottom: 16,
        }}>
          {"\u2022 " + item}
        </div>
      );
    })}
  </div>
);

// ─── BOTTOM LABEL (MB1 improvement: bottom zone fill) ───────────────────────
const BottomLabel: React.FC<{ text: string; frame: number; delay: number }> = ({ text, frame, delay }) => {
  const op = interpolate(frame - delay, [0, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: W / 2 - 60, top: 1720,
      fontFamily: inter, fontWeight: 700, fontSize: 14,
      color: TX_PRIMARY, opacity: op, letterSpacing: 4,
      textTransform: "uppercase",
    }}>
      {text}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Title: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 36;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const cam = useCamera(frame);
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  const ourOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zigP = sp(fl, 6, FPS, SPRINGS.snappy);
  const pinOp = interpolate(fl, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const modesP = sp(fl, 10, FPS, SPRINGS.snappy);
  const modesScale = interpolate(modesP, [0, 1], [0, 1]);
  const modesOp = interpolate(modesP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="drive" f={fl} s="mb2Gh1" fs={140} x={200} y={700} c="rgba(213,213,213,0.8)" fontFamily={inter} r={0} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={6} c="rgba(200,200,200,0.12)" sd="mb2Dt1" />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <div style={{ position: "absolute", left: 540 - 8, top: 830, opacity: pinOp }}>
          <PinNeedle height={320} opacity={1} />
        </div>
        <div style={{ position: "absolute", left: 540 - 60, top: 690 }}>
          <FlameSVG size={120} colorMode="grey" frame={fl} />
        </div>
        <ZigzagDecor corner="top-left" progress={zigP} />
        <ZigzagDecor corner="bottom-right" progress={zigP} />
      </div>

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 350, top: 680, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX_PRIMARY, opacity: ourOp }}>
          our drive
        </div>
        <div style={{ position: "absolute", left: 300, top: 1050, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX_PRIMARY, opacity: subOp }}>
          comes in two
        </div>
        <ChromaticAberration intensity={modesScale < 0.8 ? (1 - modesScale) * 2 : 0}>
          <div style={{
            position: "absolute", left: 560, top: 1030,
            fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 48,
            color: ACCENT, transform: `scale(${modesScale})`, transformOrigin: "center center", opacity: modesOp,
          }}>
            forms
          </div>
        </ChromaticAberration>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mb2Bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Intrinsic: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 32, END = 92;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const cam = useCamera(frame);
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);

  // Morph: small grey → large color
  const morphP = interpolate(fl, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  const heroScale = interpolate(morphP, [0, 1], [0.15, 1]);
  const heroGrey = interpolate(morphP, [0, 1], [1, 0]);
  const heroX = interpolate(morphP, [0, 1], [540, 730]);
  const heroY = interpolate(morphP, [0, 1], [700, 500]);

  const bgFade = interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlP = sp(fl, 16, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <SwooshArc side="right" opacity={bgFade * 0.5} />
        <Ghost t="inner" f={fl} s="mb2Gh2" fs={280} x={-30} y={280} c="rgba(213,213,213,0.25)" fontFamily={inter} r={-2} />
      </div>

      {/* Z1 — line grid */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <LineGrid side="left" opacity={bgFade * 0.2} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb2Dt2" />
      </div>

      {/* Z2 — flame hero + accent highlight */}
      <div style={{
        position: "absolute",
        left: heroX - 400, top: heroY - 400,
        transform: pxTf(2, cam, `scale(${heroScale})`),
        filter: `grayscale(${heroGrey})`,
      }}>
        <FlameSVG size={800} colorMode="color" frame={fl} />
      </div>
      <AccentHighlight cx={heroX - 30} cy={heroY + 100} r={130} progress={hlP} />

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList items={["Passion", "Purpose", "Joy"]} x={180} y={650} frame={fl} delay={8} />
        <BottomLabel text="intrinsic" frame={fl} delay={18} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb2Bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Extrinsic: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 88, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const cam = useCamera(frame);
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  // Slide hero from right to left
  const slideP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const heroX = interpolate(slideP, [0, 1], [730, 350]);

  const hlP = sp(fl, 10, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <SwooshArc side="left" opacity={0.5} />
        <Ghost t="outer" f={fl} s="mb2Gh3" fs={260} x={300} y={320} c="rgba(213,213,213,0.25)" fontFamily={inter} r={1} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <LineGrid side="right" opacity={0.2} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb2Dt3" />
      </div>

      {/* Z2 — flame left */}
      <div style={{
        position: "absolute",
        left: heroX - 400, top: 100,
        transform: pxTf(2, cam, "scale(1)"),
      }}>
        <FlameSVG size={800} colorMode="color" frame={fl} />
      </div>
      <AccentHighlight cx={heroX - 30} cy={600} r={130} progress={hlP} />

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList items={["Reward", "Status", "Fear"]} x={540} y={1150} frame={fl} delay={8} />
        <BottomLabel text="extrinsic" frame={fl} delay={18} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb2Bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterMB2Motivation: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1Title frame={frame} />
      <Scene2Intrinsic frame={frame} />
      <Scene3Extrinsic frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color="rgba(232,112,106,0.25)" />
      <ScanLineFlash progress={interpolate(frame, [30, 36], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [86, 92], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
