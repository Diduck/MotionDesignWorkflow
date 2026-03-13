/**
 * IterAB2RealEstate — Luxury Real Estate Agency (agency-bold template)
 * Iteration 2: Applying AB1 learnings — consistent bg, inline integration,
 * container shapes, larger data viz, accent-sized icons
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

// ─── PALETTE (agency-bold) ──────────────────────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";

const FPS = 24;

// ─── CAMERA (BIBLE: ALWAYS) ─────────────────────────────────────────────────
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

// ─── LUXURY HOUSE SVG (hero S1) ─────────────────────────────────────────────
const HouseIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 400 340" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Main building */}
      <rect x="60" y="120" width="280" height="180" rx="4" fill="#1a2035" stroke={WHITE} strokeWidth={2} />
      {/* Roof */}
      <path d="M40 125 L200 30 L360 125" fill="none" stroke={ACCENT} strokeWidth={3}
        style={{ transform: `translateY(${breathe}px)` }} />
      {/* Windows */}
      <rect x="100" y="150" width="60" height="50" rx="3" fill="rgba(58,123,213,0.4)" stroke={WHITE} strokeWidth={1} />
      <rect x="240" y="150" width="60" height="50" rx="3" fill="rgba(58,123,213,0.4)" stroke={WHITE} strokeWidth={1} />
      {/* Door */}
      <rect x="170" y="220" width="60" height="80" rx="3" fill={ACCENT} opacity={0.7} />
      <circle cx="220" cy="260" r="4" fill={WHITE} />
      {/* Pool */}
      <ellipse cx="200" cy="320" rx="120" ry="16" fill="rgba(58,123,213,0.3)" stroke={BLUE_LIGHT} strokeWidth={1} opacity={0.6} />
      {/* Chimney */}
      <rect x="280" y="60" width="30" height="65" fill="#1a2035" stroke={WHITE} strokeWidth={1.5} />
      {/* Gold accents */}
      <line x1="60" y1="300" x2="340" y2="300" stroke={ACCENT} strokeWidth={2} opacity={0.5} />
    </svg>
  );
};

// ─── BAR CHART (hero S2 — LARGE per AB1 learning) ──────────────────────────
const BarChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const values = [10, 20, 40, 65, 95];
  const labels = ["10K", "20K", "40K", "65K", "95K"];
  const barW = 120;
  const gap = 30;
  const maxH = 700;
  const chartW = values.length * (barW + gap) - gap;
  const startX = (864 - chartW) / 2;

  return (
    <svg width={864} height={960} viewBox="0 0 864 960">
      {/* Y axis */}
      <line x1={startX - 10} y1={80} x2={startX - 10} y2={850} stroke={WHITE} strokeWidth={1.5} opacity={0.3} />
      {/* X axis */}
      <line x1={startX - 10} y1={850} x2={startX + chartW + 10} y2={850} stroke={WHITE} strokeWidth={1.5} opacity={0.3} />

      {values.map((val, i) => {
        const barDelay = delay + i * 3;
        const p = sp(frame, barDelay, FPS, SPRINGS.snappy);
        const h = (val / 100) * maxH * p;
        const x = startX + i * (barW + gap);
        const y = 850 - h;

        // Gradient per bar (blue → light blue)
        const gradId = `barGrad${i}`;

        return (
          <React.Fragment key={i}>
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={BLUE_LIGHT} />
                <stop offset="100%" stopColor={BLUE} />
              </linearGradient>
            </defs>
            {/* Bar */}
            <rect x={x} y={y} width={barW} height={h} rx={6} fill={`url(#${gradId})`} opacity={0.9} />
            {/* Label ON bar */}
            <text
              x={x + barW / 2}
              y={y + 30}
              textAnchor="middle"
              fill={WHITE}
              fontSize={24}
              fontFamily={inter}
              fontWeight={700}
              opacity={p > 0.5 ? 1 : 0}
            >
              {labels[i]}
            </text>
            {/* Accent glow on last bar */}
            {i === values.length - 1 && (
              <rect x={x - 4} y={y - 4} width={barW + 8} height={h + 8} rx={8}
                fill="none" stroke={ACCENT} strokeWidth={2} opacity={p > 0.7 ? 0.6 : 0} />
            )}
          </React.Fragment>
        );
      })}

      {/* Y axis labels */}
      {[0, 25, 50, 75, 100].map((v, i) => (
        <text key={i} x={startX - 20} y={850 - (v / 100) * maxH + 5}
          textAnchor="end" fill={WHITE} fontSize={16} fontFamily={inter} opacity={0.4}>
          {v}%
        </text>
      ))}
    </svg>
  );
};

// ─── KEY ICON (accent S3 — small inline per AB1) ────────────────────────────
const KeyIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Key ring */}
    <circle cx="35" cy="35" r="20" fill="none" stroke={ACCENT} strokeWidth={4} />
    {/* Key shaft */}
    <line x1="52" y1="52" x2="85" y2="85" stroke={ACCENT} strokeWidth={4} strokeLinecap="round" />
    {/* Key teeth */}
    <line x1="70" y1="70" x2="80" y2="60" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
    <line x1="78" y1="78" x2="88" y2="68" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
  </svg>
);

// ─── UNDERLINE ACCENT (container shape per AB1) ─────────────────────────────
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

// ─── ROUNDED CONTAINER (AB1 learning) ───────────────────────────────────────
const RoundedContainer: React.FC<{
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
      borderRadius: 24,
      padding: "16px 40px",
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>RE</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "LUXURY HOMES" (visual-hero mode, consistent dark bg)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab2c1");

  // House entrance
  const hP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hY = interpolate(hP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode
  const acP = sp(fl, 10, FPS, SPRINGS.elastic);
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
        <Ghost t="LUXURY" f={fl} s="ab2g1" fs={320} x={-60} y={350} c="rgba(245,214,22,0.03)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab2d1" />
      </div>

      {/* Z2 — house hero */}
      <div style={{
        position: "absolute", left: 540 - 225, top: 280,
        transform: pxT(2, cam, `scale(${hScale}) translateY(${hY}px)`),
        opacity: hOp,
      }}>
        <HouseIcon frame={fl} size={450} />
      </div>

      {/* Z2 — mediane band decorative line */}
      <div style={{
        position: "absolute", left: 150, top: 900,
        width: 780, height: 2,
        background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        opacity: interpolate(fl, [8, 14], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        ...pxStyle(2, cam),
      }} />

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="LUXURY" delay={4} fontSize={110} fontWeight={900}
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
              HOMES
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent (AB1 container shape) */}
        <UnderlineAccent frame={fl} delay={14} width={340} y={1590} x={180} />
        {/* Lower zone tag */}
        <div style={{
          position: "absolute", left: 180, top: 1640,
          opacity: interpolate(fl, [16, 22], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 18, color: WHITE, letterSpacing: "0.2em", opacity: 0.4 }}>
            PREMIUM REAL ESTATE
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab2b1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "PRIME LOCATIONS" (data viz hero, consistent dark bg)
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

  const cam = useCamera(frame, "ab2c2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — same dark bg (consistency!) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="PRIME" f={fl} s="ab2g2" fs={280} x={50} y={300} c="rgba(58,123,213,0.03)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab2d2" />
      </div>

      {/* Z2 — LARGE bar chart hero (AB1: data viz min 50% height) */}
      <div style={{
        position: "absolute", left: 540 - 432, top: 120,
        ...pxStyle(2, cam),
      }}>
        <BarChart frame={fl} delay={4} />
      </div>

      {/* Z3 — text lower-third */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="PRIME" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="LOCATIONS" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab2b2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "INVEST NOW" (CTA, text-dominant Mode B, accent bg)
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

  const cam = useCamera(frame, "ab2c3");

  // Key icon entrance
  const keyP = sp(fl, 4, FPS, SPRINGS.elastic);
  const keyOp = interpolate(keyP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const keyScale = interpolate(keyP, [0, 1], [0.5, 1]);

  // Accent scale-explode
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — accent bg (1/3 scenes only = ok per AB1 rule) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
        }} />
        <Ghost t="INVEST" f={fl} s="ab2g3" fs={300} x={-40} y={300} c="rgba(255,255,255,0.03)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab2d3" />
      </div>

      {/* Z2+Z3 — Mode B: center-frame text + inline icon */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Key icon inline left (AB1: accent 120px) */}
        <div style={{
          position: "absolute", left: 180, top: 750,
          transform: `scale(${keyScale})`, opacity: keyOp,
        }}>
          <KeyIcon size={120} />
        </div>

        {/* INVEST text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 770 }}>
          <SplitReveal text="INVEST" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* NOW in rounded container (AB1 learning) */}
        <div style={{ position: "absolute", left: 320, top: 910 }}>
          <RoundedContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                NOW
              </div>
            </ChromaticAberration>
          </RoundedContainer>
        </div>

        {/* Counter — larger (AB1: min 96px) */}
        <div style={{ position: "absolute", left: 540 - 100, top: 1150, textAlign: "center" }}>
          <CounterRoll from={0} to={250} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="+" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 22, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.12em",
          }}>
            PROPERTIES SOLD
          </div>
        </div>

        {/* Vertical bar accent left of text block */}
        <div style={{
          position: "absolute", left: 300, top: 770,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab2b3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB2RealEstate: React.FC = () => {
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
