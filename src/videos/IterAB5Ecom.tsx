/**
 * IterAB5Ecom — E-Commerce Conversion Boost (agency-bold template)
 * Iteration 5: "BOOST YOUR SALES — CONVERSION ENGINE — SHOP SMARTER"
 * AB1+AB2 learnings applied: consistent bg, inline icons, container shapes,
 * large data viz, Mode B lower zone, no cross-fade transitions
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, CounterRoll, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: oswald } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] });

// ─── PALETTE (inline, NOT from design.ts) ───────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";

const FPS = 24;

// ─── CAMERA (BIBLE: ALWAYS noise2D wander) ──────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX ───────────────────────────────────────────────────────────────
const PF = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px)`,
});
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) =>
  `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px) ${extra}`;

// ─── BLUEPRINT GRID ─────────────────────────────────────────────────────────
const Grid: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 40)
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.06} />);
  for (let y = 0; y <= 1920; y += 40)
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={WHITE} strokeWidth={0.5} opacity={0.06} />);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};

// ─── SHOPPING CART SVG (hero S1 — 350px) ────────────────────────────────────
const CartIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  // Upward arrow path animation
  const arrowP = interpolate(frame, [6, 24], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const arrowY = interpolate(arrowP, [0, 1], [40, 0]);
  const arrowOp = interpolate(arrowP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <svg width={size} height={size} viewBox="0 0 350 350" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Cart body */}
      <path d="M60 80 L100 80 L140 240 L280 240 L310 120 L120 120"
        stroke={WHITE} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round"
        style={{ transform: `translateY(${breathe}px)` }} />
      {/* Cart handle */}
      <path d="M40 60 L60 80" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
      {/* Wheels */}
      <circle cx={170} cy={270} r={14} fill="none" stroke={ACCENT} strokeWidth={3} />
      <circle cx={260} cy={270} r={14} fill="none" stroke={ACCENT} strokeWidth={3} />
      {/* Items in cart */}
      <rect x={140} y={150} width={50} height={70} rx={4} fill="rgba(58,123,213,0.4)" stroke={BLUE_LIGHT} strokeWidth={1} />
      <rect x={200} y={160} width={50} height={60} rx={4} fill="rgba(245,214,22,0.3)" stroke={ACCENT} strokeWidth={1} />
      {/* Upward arrow — animated */}
      <g opacity={arrowOp} style={{ transform: `translateY(${arrowY}px)` }}>
        <line x1={260} y1={40} x2={260} y2={110} stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
        <polyline points="240,60 260,35 280,60" stroke={ACCENT} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Gold accent line */}
      <line x1={100} y1={300} x2={300} y2={300} stroke={ACCENT} strokeWidth={2} opacity={0.5} />
    </svg>
  );
};

// ─── FUNNEL CHART (hero S2 — large, 50%+ height per AB1) ───────────────────
const FunnelChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const stages = [
    { label: "VISITORS", width: 700, value: "10,000", color: BLUE_LIGHT },
    { label: "LEADS", width: 520, value: "4,200", color: BLUE },
    { label: "TRIALS", width: 340, value: "1,800", color: NAVY },
    { label: "CUSTOMERS", width: 200, value: "960", color: ACCENT },
  ];
  const stageH = 180;
  const gap = 20;
  const totalH = stages.length * (stageH + gap) - gap;
  const startY = (960 - totalH) / 2;

  return (
    <svg width={864} height={960} viewBox="0 0 864 960">
      {stages.map((stage, i) => {
        const stageDelay = delay + i * 4;
        const p = sp(frame, stageDelay, FPS, SPRINGS.snappy);
        const w = stage.width * p;
        const x = (864 - w) / 2;
        const y = startY + i * (stageH + gap);
        const h = stageH * p;
        const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

        return (
          <React.Fragment key={i}>
            {/* Stage bar */}
            <rect
              x={x} y={y} width={w} height={h} rx={8}
              fill={stage.color} opacity={op * 0.85}
            />
            {/* Stage border glow on last */}
            {i === stages.length - 1 && (
              <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={10}
                fill="none" stroke={ACCENT} strokeWidth={2} opacity={p > 0.7 ? 0.7 : 0} />
            )}
            {/* Label */}
            <text
              x={432} y={y + stageH * 0.45}
              textAnchor="middle"
              fill={i === 3 ? DARK : WHITE}
              fontSize={28}
              fontFamily={oswald}
              fontWeight={700}
              opacity={p > 0.5 ? 1 : 0}
            >
              {stage.label}
            </text>
            {/* Value */}
            <text
              x={432} y={y + stageH * 0.75}
              textAnchor="middle"
              fill={i === 3 ? DARK : WHITE}
              fontSize={22}
              fontFamily={inter}
              fontWeight={400}
              opacity={p > 0.6 ? 0.7 : 0}
            >
              {stage.value}
            </text>
          </React.Fragment>
        );
      })}
      {/* Connecting lines between stages */}
      {stages.slice(0, -1).map((stage, i) => {
        const p = sp(frame, delay + (i + 1) * 4, FPS, SPRINGS.snappy);
        const next = stages[i + 1];
        const y1 = startY + i * (stageH + gap) + stageH;
        const y2 = startY + (i + 1) * (stageH + gap);
        const x1L = (864 - stage.width) / 2;
        const x1R = (864 + stage.width) / 2;
        const x2L = (864 - next.width) / 2;
        const x2R = (864 + next.width) / 2;
        return (
          <React.Fragment key={`line-${i}`}>
            <line x1={x1L} y1={y1} x2={x2L} y2={y2} stroke={WHITE} strokeWidth={1} opacity={p * 0.2} />
            <line x1={x1R} y1={y1} x2={x2R} y2={y2} stroke={WHITE} strokeWidth={1} opacity={p * 0.2} />
          </React.Fragment>
        );
      })}
    </svg>
  );
};

// ─── BAG ICON (accent S3 — 120px inline per AB1) ────────────────────────────
const BagIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Bag body */}
    <rect x="18" y="35" width="64" height="55" rx="6" fill="none" stroke={ACCENT} strokeWidth={4} />
    {/* Bag handle */}
    <path d="M35 35 L35 22 Q50 8 65 22 L65 35" fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
    {/* Star accent */}
    <circle cx="50" cy="62" r="8" fill={ACCENT} opacity={0.6} />
  </svg>
);

// ─── UNDERLINE ACCENT ───────────────────────────────────────────────────────
const UnderlineAccent: React.FC<{ frame: number; delay: number; width: number; y: number; x: number }> = ({
  frame, delay, width, y, x,
}) => {
  const p = interpolate(frame, [delay, delay + 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: width * p, height: 4,
      background: ACCENT, borderRadius: 2,
    }} />
  );
};

// ─── PILL CONTAINER (AB1: container shapes for CTA, borderRadius 999) ───────
const PillContainer: React.FC<{
  children: React.ReactNode;
  frame: number;
  delay: number;
}> = ({ children, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.9, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      border: `3px solid ${ACCENT}`,
      borderRadius: 999,
      padding: "12px 48px",
      display: "inline-block",
      transform: `scale(${scale})`,
      opacity: op,
    }}>
      {children}
    </div>
  );
};

// ─── WATERMARK ──────────────────────────────────────────────────────────────
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 48, right: 48,
    width: 64, height: 64, background: ACCENT, borderRadius: 6,
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 15,
  }}>
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>EC</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "BOOST YOUR SALES" (dark bg, cart hero, Mode A lower-third)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Open spring ALWAYS
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Exit accelerate ALWAYS
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab5c1");

  // Cart entrance (ArcEntrance style)
  const hP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hY = interpolate(hP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode for "YOUR SALES"
  const acP = sp(fl, 10, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="BOOST" f={fl} s="ab5g1" fs={320} x={-60} y={350} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab5d1" />
      </div>

      {/* Z2 — cart hero */}
      <div style={{
        position: "absolute", left: 540 - 175, top: 280,
        transform: pxT(2, cam, `scale(${hScale}) translateY(${hY}px)`),
        opacity: hOp,
      }}>
        <CartIcon frame={fl} size={350} />
      </div>

      {/* Z2 — mediane band decorative line */}
      <div style={{
        position: "absolute", left: 150, top: 900,
        width: 780, height: 2,
        background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        opacity: interpolate(fl, [8, 14], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        ...pxStyle(2, cam),
      }} />

      {/* Z3 — text (Mode A: lower-third) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="BOOST" delay={4} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${acBlur}px)`, opacity: acOp,
              textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)",
            }}>
              YOUR SALES
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent (AB1 container shape) */}
        <UnderlineAccent frame={fl} delay={14} width={400} y={1590} x={180} />
        {/* Lower zone tag */}
        <div style={{
          position: "absolute", left: 180, top: 1640,
          opacity: interpolate(fl, [16, 22], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 18, color: WHITE, letterSpacing: "0.2em", opacity: 0.4 }}>
            E-COMMERCE SOLUTIONS
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab5b1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "CONVERSION ENGINE" (dark bg, funnel chart hero, Mode A)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab5c2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — same dark bg (consistency per AB1) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="FUNNEL" f={fl} s="ab5g2" fs={280} x={50} y={300} c="rgba(58,123,213,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab5d2" />
      </div>

      {/* Z2 — LARGE funnel chart hero (AB1: data viz min 50% height) */}
      <div style={{
        position: "absolute", left: 540 - 432, top: 120,
        ...pxStyle(2, cam),
      }}>
        <FunnelChart frame={fl} delay={4} />
      </div>

      {/* Z3 — text lower-third */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="CONVERSION" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="ENGINE" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab5b2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SHOP SMARTER" (accent bg, Mode B center-frame, pill CTA)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab5c3");

  // Bag icon entrance
  const bagP = sp(fl, 4, FPS, SPRINGS.elastic);
  const bagOp = interpolate(bagP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const bagScale = interpolate(bagP, [0, 1], [0.5, 1]);

  // Accent scale-explode for "SMARTER"
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Decorative dots/lines lower zone entrance
  const decoP = sp(fl, 18, FPS, SPRINGS.gentle);
  const decoOp = interpolate(decoP, [0, 1], [0, 0.35]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — accent bg (navy→blue gradient, 1/3 scenes = ok per AB1) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
        }} />
        <Ghost t="SHOP" f={fl} s="ab5g3" fs={300} x={-40} y={300} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab5d3" />
      </div>

      {/* Z2+Z3 — Mode B: center-frame text + inline icon */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Bag icon inline left (AB1: accent 120px) */}
        <div style={{
          position: "absolute", left: 180, top: 750,
          transform: `scale(${bagScale})`, opacity: bagOp,
        }}>
          <BagIcon size={120} />
        </div>

        {/* SHOP text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 770 }}>
          <SplitReveal text="SHOP" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* SMARTER in pill container (AB1: container shapes for CTA) */}
        <div style={{ position: "absolute", left: 320, top: 910 }}>
          <PillContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                SMARTER
              </div>
            </ChromaticAberration>
          </PillContainer>
        </div>

        {/* Counter — 98% SATISFACTION (AB1: min 96px) */}
        <div style={{ position: "absolute", left: 540 - 120, top: 1150, textAlign: "center" }}>
          <CounterRoll from={0} to={98} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="%" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 22, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.12em",
          }}>
            SATISFACTION
          </div>
        </div>

        {/* Vertical bar accent left of text block */}
        <div style={{
          position: "absolute", left: 300, top: 770,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* Decorative dots/lines in lower zone (y=1200-1800 per AB2) */}
        <div style={{
          position: "absolute", left: 180, top: 1350,
          opacity: decoOp,
        }}>
          <svg width={720} height={400} viewBox="0 0 720 400">
            {/* Horizontal dashed lines */}
            <line x1={0} y1={20} x2={720} y2={20} stroke={WHITE} strokeWidth={1} opacity={0.2} strokeDasharray="8 12" />
            <line x1={0} y1={120} x2={720} y2={120} stroke={WHITE} strokeWidth={1} opacity={0.15} strokeDasharray="4 16" />
            <line x1={0} y1={220} x2={720} y2={220} stroke={WHITE} strokeWidth={1} opacity={0.1} strokeDasharray="12 8" />
            {/* Dot pattern */}
            {Array.from({ length: 12 }, (_, i) => (
              <circle key={i} cx={60 + i * 60} cy={320} r={3} fill={ACCENT} opacity={0.2 + (i % 3) * 0.1} />
            ))}
            {/* Small accent rectangles */}
            <rect x={0} y={360} width={40} height={4} rx={2} fill={ACCENT} opacity={0.3} />
            <rect x={60} y={360} width={80} height={4} rx={2} fill={WHITE} opacity={0.15} />
            <rect x={160} y={360} width={30} height={4} rx={2} fill={ACCENT} opacity={0.2} />
          </svg>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab5b3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB5Ecom: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <Watermark />

      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color={BLUE_LIGHT} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={35} />
    </AbsoluteFill>
  );
};
