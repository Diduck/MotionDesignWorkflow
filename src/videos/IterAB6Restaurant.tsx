/**
 * IterAB6Restaurant — Fine Dining Restaurant (agency-bold template)
 * Iteration 6: ALL AB1-AB5 learnings consolidated:
 *   AB1: consistent dark bg, data viz large 864x960, accent-sized icons
 *   AB2: inline integration, container shapes, underline accents
 *   AB3: hook headline delay=0 (NOT 4!), scene overlap guard (exit opacity→0 within 2f)
 *   AB4: feature tags 22px min, Mode A/B discipline
 *   AB5: stroke-only icons (fill none), pill container borderRadius 999, arc decorator 270°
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

// ─── FORK+KNIFE SVG (hero S1 — 400px, STROKE-ONLY per AB5) ─────────────────
const ForkKnifeIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Fork — left side */}
      <g style={{ transform: `translateY(${breathe}px) rotate(-15deg)`, transformOrigin: "160px 200px" }}>
        {/* Fork handle */}
        <line x1={160} y1={380} x2={160} y2={200} stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
        {/* Fork head */}
        <line x1={160} y1={200} x2={160} y2={60} stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
        {/* Tines */}
        <line x1={130} y1={60} x2={130} y2={140} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={150} y1={50} x2={150} y2={140} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={170} y1={50} x2={170} y2={140} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={190} y1={60} x2={190} y2={140} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
        {/* Tine connector */}
        <path d="M130 140 Q160 160 190 140" fill="none" stroke={WHITE} strokeWidth={2.5} />
      </g>
      {/* Knife — right side */}
      <g style={{ transform: `translateY(${-breathe}px) rotate(15deg)`, transformOrigin: "240px 200px" }}>
        {/* Knife handle */}
        <line x1={240} y1={380} x2={240} y2={200} stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
        {/* Knife blade */}
        <path d="M240 200 L240 55 Q240 40 255 45 L270 55 Q285 65 280 80 L255 200 Z"
          fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      {/* Gold accent line at bottom */}
      <line x1={100} y1={390} x2={300} y2={390} stroke={ACCENT} strokeWidth={2} opacity={0.4} />
    </svg>
  );
};

// ─── STAR BAR CHART (hero S2 — LARGE 864x960, labels ON bars) ───────────────
const StarBarChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const values = [5, 8, 15, 30, 92]; // percentages for 1★ to 5★
  const labels = ["5%", "8%", "15%", "30%", "92%"];
  const stars = ["1★", "2★", "3★", "4★", "5★"];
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

        // Last bar (5★) uses gold gradient, others blue
        const isLast = i === values.length - 1;
        const gradId = `starBarGrad${i}`;

        return (
          <React.Fragment key={i}>
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                {isLast ? (
                  <>
                    <stop offset="0%" stopColor={ACCENT} />
                    <stop offset="100%" stopColor="#c4a710" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor={BLUE_LIGHT} />
                    <stop offset="100%" stopColor={BLUE} />
                  </>
                )}
              </linearGradient>
            </defs>
            {/* Bar */}
            <rect x={x} y={y} width={barW} height={h} rx={6} fill={`url(#${gradId})`} opacity={0.9} />
            {/* Label ON bar */}
            <text
              x={x + barW / 2}
              y={y + 30}
              textAnchor="middle"
              fill={isLast ? DARK : WHITE}
              fontSize={24}
              fontFamily={inter}
              fontWeight={700}
              opacity={p > 0.5 ? 1 : 0}
            >
              {labels[i]}
            </text>
            {/* Star x-axis label */}
            <text
              x={x + barW / 2}
              y={880}
              textAnchor="middle"
              fill={isLast ? ACCENT : WHITE}
              fontSize={28}
              fontFamily={inter}
              fontWeight={700}
              opacity={p > 0.3 ? (isLast ? 1 : 0.6) : 0}
            >
              {stars[i]}
            </text>
            {/* Gold glow on last bar */}
            {isLast && (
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

// ─── WINE GLASS ICON (accent S3 — 120px, STROKE-ONLY per AB5) ──────────────
const WineGlassIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Bowl */}
    <path d="M30 15 Q30 50 50 58 Q70 50 70 15" fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
    {/* Rim */}
    <line x1={28} y1={15} x2={72} y2={15} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
    {/* Stem */}
    <line x1={50} y1={58} x2={50} y2={82} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
    {/* Base */}
    <line x1={35} y1={82} x2={65} y2={82} stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
    {/* Wine level */}
    <path d="M34 32 Q34 48 50 54 Q66 48 66 32" fill="none" stroke={WHITE} strokeWidth={1.5} opacity={0.4} />
  </svg>
);

// ─── ARC DECORATOR (AB5: 270° animated draw-on) ────────────────────────────
const ArcDecorator: React.FC<{
  frame: number; delay: number; cx: number; cy: number; r: number;
}> = ({ frame, delay, cx, cy, r }) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // 270° arc = 3/4 of circumference
  const circumference = 2 * Math.PI * r;
  const arcLen = circumference * 0.75;
  const dashOffset = arcLen * (1 - p);

  return (
    <svg
      width={r * 2 + 20} height={r * 2 + 20}
      viewBox={`${cx - r - 10} ${cy - r - 10} ${r * 2 + 20} ${r * 2 + 20}`}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}
    >
      <circle
        cx={cx} cy={cy} r={r}
        fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.4}
        strokeDasharray={`${arcLen} ${circumference - arcLen}`}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        transform={`rotate(-135 ${cx} ${cy})`}
      />
    </svg>
  );
};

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

// ─── PILL CONTAINER (AB5: borderRadius 999 for CTA) ─────────────────────────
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>RS</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "TASTE EXCELLENCE" (dark bg, fork+knife hero, Mode A lower-third)
//  AB3 LEARNING: headline delay=0, NOT delay=4
//  AB3 LEARNING: scene overlap guard — exit opacity→0 within 2f of overlap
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

  // Exit accelerate — AB3: overlap guard, text fades to 0 within 2f of overlap at frame 44
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  // AB3: scene overlap guard — hard opacity kill at overlap boundary
  const overlapGuard = interpolate(fl, [44, 46], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab6c1");

  // Fork+knife entrance (ArcEntrance style)
  const hP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hY = interpolate(hP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode for "EXCELLENCE"
  const acP = sp(fl, 8, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: overlapGuard,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TASTE" f={fl} s="ab6g1" fs={320} x={-60} y={350} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab6d1" />
      </div>

      {/* Z2 — fork+knife hero (400px, stroke-only per AB5) */}
      <div style={{
        position: "absolute", left: 540 - 200, top: 260,
        transform: pxT(2, cam, `scale(${hScale}) translateY(${hY}px)`),
        opacity: hOp,
      }}>
        <ForkKnifeIcon frame={fl} size={400} />
        {/* Arc decorator wrapping hero icon (AB5: 270° animated draw) */}
        <ArcDecorator frame={fl} delay={6} cx={200} cy={200} r={220} />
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
        {/* AB3 LEARNING: delay=0 for hook headline, NOT delay=4 */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="TASTE" delay={0} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 120, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${acBlur}px)`, opacity: acOp,
              textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)",
            }}>
              EXCELLENCE
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent */}
        <UnderlineAccent frame={fl} delay={12} width={400} y={1590} x={180} />
        {/* AB4 LEARNING: feature tag 22px min, opacity 0.5 */}
        <div style={{
          position: "absolute", left: 180, top: 1640,
          opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
            FINE DINING EXPERIENCE
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab6b1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "5-STAR REVIEWS" (dark bg, star bar chart hero, Mode A)
//  AB3: scene overlap guard on exit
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
  // AB3: scene overlap guard — S2 exits, S3 enters at frame 92
  // fl at overlap = 92-44 = 48, E-S = 52, so guard at fl 48→50
  const overlapGuard = interpolate(fl, [48, 50], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab6c2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: overlapGuard,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — same dark bg (AB1: consistency!) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="5-STAR" f={fl} s="ab6g2" fs={280} x={50} y={300} c="rgba(58,123,213,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab6d2" />
      </div>

      {/* Z2 — LARGE star bar chart hero (AB1: data viz 864x960) */}
      <div style={{
        position: "absolute", left: 540 - 432, top: 120,
        ...pxStyle(2, cam),
      }}>
        <StarBarChart frame={fl} delay={4} />
      </div>

      {/* Z3 — text lower-third (Mode A) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="5-STAR" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="REVIEWS" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab6b2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "RESERVE NOW" (gradient bg navy→blue, Mode B center-frame)
//  AB5: wine glass stroke-only inline, pill container 999, arc decorator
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

  const cam = useCamera(frame, "ab6c3");

  // Wine glass icon entrance
  const glassP = sp(fl, 4, FPS, SPRINGS.elastic);
  const glassOp = interpolate(glassP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const glassScale = interpolate(glassP, [0, 1], [0.5, 1]);

  // Accent scale-explode for "NOW"
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — gradient bg navy→blue (accent bg for CTA scene) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
        }} />
        <Ghost t="RESERVE" f={fl} s="ab6g3" fs={280} x={-40} y={300} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab6d3" />
      </div>

      {/* Z2+Z3 — Mode B: center-frame text + inline icon */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Wine glass icon inline left (AB5: stroke-only, 120px) */}
        <div style={{
          position: "absolute", left: 180, top: 750,
          transform: `scale(${glassScale})`, opacity: glassOp,
        }}>
          <WineGlassIcon size={120} />
        </div>

        {/* RESERVE text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 770 }}>
          <SplitReveal text="RESERVE" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* NOW in pill container (AB5: borderRadius 999, NOT 24!) */}
        <div style={{ position: "absolute", left: 320, top: 910 }}>
          <PillContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                NOW
              </div>
            </ChromaticAberration>
          </PillContainer>
        </div>

        {/* Counter — 2000+ GUESTS (AB1: min 96px) */}
        <div style={{ position: "absolute", left: 540 - 120, top: 1150, textAlign: "center" }}>
          <CounterRoll from={0} to={2000} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="+" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 22, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.12em",
          }}>
            GUESTS SERVED
          </div>
        </div>

        {/* Arc decorator (AB5: 270° curve wrapping left side of text block) */}
        <ArcDecorator frame={fl} delay={6} cx={300} cy={900} r={200} />

        {/* Vertical bar accent left of text block */}
        <div style={{
          position: "absolute", left: 300, top: 770,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab6b3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB6Restaurant: React.FC = () => {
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
