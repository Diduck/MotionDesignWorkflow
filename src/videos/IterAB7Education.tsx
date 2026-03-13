/**
 * IterAB7Education — Online Education Platform (agency-bold template)
 * Iteration 7: ALL AB1-AB6 learnings consolidated:
 *   AB1: consistent dark bg S1+S2 (#0d1117), accent gradient S3, data viz large 800x960
 *   AB2: scene overlap guard (exit text opacity->0 within 2f), Mode B fills lower zone
 *   AB3: hook headline delay=0 (NOT 4!), scene overlap text collision guard
 *   AB4: feature tags 22px min opacity 0.5, dashboard = donut + metric cards + sparkline
 *   AB5: stroke-only icons (fill none, strokeWidth 2.5), pill container borderRadius 999, arc decorator 270deg
 *   AB6 FIX: headline OUTSIDE camera blur wrapper (separate AbsoluteFill, NO blur on text Z3)
 *        Mode B CTA fills full frame — min 2 extra elements in y=800-1800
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

// ─── GRADUATION CAP SVG (hero S1 — 400x350, STROKE-ONLY per AB5) ───────────
const GradCapIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  return (
    <svg width={size} height={size * 0.875} viewBox="0 0 400 350" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Mortarboard top — diamond shape */}
      <polygon points="200,40 380,130 200,200 20,130"
        fill="none" stroke={WHITE} strokeWidth={2.5} strokeLinejoin="round"
        style={{ transform: `translateY(${breathe}px)` }} />
      {/* Board top accent line */}
      <line x1={100} y1={130} x2={300} y2={130}
        stroke={ACCENT} strokeWidth={1.5} opacity={0.4}
        style={{ transform: `translateY(${breathe}px)` }} />
      {/* Center button on top */}
      <circle cx={200} cy={120 + breathe} r={8}
        fill="none" stroke={ACCENT} strokeWidth={2.5} />
      {/* Tassel string from center */}
      <path d={`M200,${128 + breathe} Q${220 + Math.sin(frame * 0.08) * 8},${200 + breathe} ${240 + Math.sin(frame * 0.06) * 12},${260 + breathe}`}
        fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
      {/* Tassel end */}
      <circle cx={240 + Math.sin(frame * 0.06) * 12} cy={260 + breathe} r={6}
        fill="none" stroke={ACCENT} strokeWidth={2.5} />
      {/* Lower band / base of cap */}
      <path d="M80,160 L80,220 Q200,270 320,220 L320,160"
        fill="none" stroke={WHITE} strokeWidth={2.5} strokeLinecap="round"
        style={{ transform: `translateY(${breathe * 0.5}px)` }} />
      {/* Vertical side lines */}
      <line x1={80} y1={130 + breathe * 0.5} x2={80} y2={220 + breathe * 0.5}
        stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
      <line x1={320} y1={130 + breathe * 0.5} x2={320} y2={220 + breathe * 0.5}
        stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
      {/* Base accent line */}
      <line x1={60} y1={310} x2={340} y2={310}
        stroke={ACCENT} strokeWidth={2} opacity={0.5} />
    </svg>
  );
};

// ─── ARC DECORATOR (AB5: 270deg thin stroke, animated draw-on) ──────────────
const ArcDecorator: React.FC<{
  frame: number; delay: number; cx: number; cy: number; r: number;
}> = ({ frame, delay, cx, cy, r }) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const circumference = 2 * Math.PI * r;
  const arcLen = circumference * 0.75;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle
        cx={r + 10} cy={r + 10} r={r}
        fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.4}
        strokeDasharray={`${arcLen} ${circumference}`}
        strokeDashoffset={arcLen * (1 - p)}
        strokeLinecap="round"
        transform={`rotate(-135, ${r + 10}, ${r + 10})`}
      />
    </svg>
  );
};

// ─── EDUCATION DASHBOARD (hero S2 — 800x960, AB4 dashboard pattern) ────────
const EducationDashboard: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  // Donut chart
  const donutR = 150;
  const donutCx = 400;
  const donutCy = 200;
  const donutP = sp(frame, delay + 2, FPS, SPRINGS.snappy);
  const completionPct = 0.94;
  const circumference = 2 * Math.PI * donutR;
  const completionLen = circumference * completionPct * donutP;
  const remainderLen = circumference * (1 - completionPct) * donutP;

  // Metric cards
  const card1P = sp(frame, delay + 8, FPS, SPRINGS.snappy);
  const card2P = sp(frame, delay + 11, FPS, SPRINGS.snappy);

  // Sparkline
  const sparkP = sp(frame, delay + 14, FPS, SPRINGS.snappy);
  const sparkPts = [0.2, 0.3, 0.25, 0.45, 0.4, 0.55, 0.6, 0.75, 0.7, 0.85, 0.9, 1.0];
  const sparkW = 680;
  const sparkH = 120;
  const sparkBaseX = 60;
  const sparkBaseY = 720;

  return (
    <svg width={800} height={960} viewBox="0 0 800 960">
      {/* Donut background ring */}
      <circle cx={donutCx} cy={donutCy} r={donutR}
        fill="none" stroke={NAVY} strokeWidth={28}
        opacity={interpolate(donutP, [0, 0.2], [0, 0.6], { extrapolateRight: "clamp" })} />
      {/* Donut completion arc */}
      <circle cx={donutCx} cy={donutCy} r={donutR}
        fill="none" stroke={ACCENT} strokeWidth={28}
        strokeDasharray={`${completionLen} ${circumference}`}
        strokeDashoffset={0}
        strokeLinecap="round"
        transform={`rotate(-90, ${donutCx}, ${donutCy})`}
        opacity={0.9} />
      {/* Donut remainder arc */}
      <circle cx={donutCx} cy={donutCy} r={donutR}
        fill="none" stroke={NAVY} strokeWidth={28}
        strokeDasharray={`${remainderLen} ${circumference}`}
        strokeDashoffset={-completionLen}
        strokeLinecap="round"
        transform={`rotate(-90, ${donutCx}, ${donutCy})`}
        opacity={0.5} />
      {/* Center text — label ON chart (AB1) */}
      <text x={donutCx} y={donutCy - 8} textAnchor="middle"
        fill={WHITE} fontSize={48} fontFamily={oswald} fontWeight={700}
        opacity={interpolate(donutP, [0.3, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        94%
      </text>
      <text x={donutCx} y={donutCy + 30} textAnchor="middle"
        fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400}
        opacity={interpolate(donutP, [0.4, 0.7], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        COMPLETION
      </text>

      {/* Metric card 1: 50K+ STUDENTS */}
      <g transform={`translate(60, 430) scale(${interpolate(card1P, [0, 1], [0.8, 1])})`}
        opacity={interpolate(card1P, [0, 0.2], [0, 1], { extrapolateRight: "clamp" })}>
        <rect x={0} y={0} width={320} height={160} rx={12}
          fill="rgba(26,58,138,0.4)" stroke={ACCENT} strokeWidth={2} />
        <text x={160} y={70} textAnchor="middle"
          fill={ACCENT} fontSize={36} fontFamily={oswald} fontWeight={700}>
          50K+
        </text>
        <text x={160} y={110} textAnchor="middle"
          fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400} opacity={0.6}>
          STUDENTS
        </text>
      </g>

      {/* Metric card 2: 200+ COURSES */}
      <g transform={`translate(420, 430) scale(${interpolate(card2P, [0, 1], [0.8, 1])})`}
        opacity={interpolate(card2P, [0, 0.2], [0, 1], { extrapolateRight: "clamp" })}>
        <rect x={0} y={0} width={320} height={160} rx={12}
          fill="rgba(26,58,138,0.4)" stroke={BLUE} strokeWidth={2} />
        <text x={160} y={70} textAnchor="middle"
          fill={WHITE} fontSize={36} fontFamily={oswald} fontWeight={700}>
          200+
        </text>
        <text x={160} y={110} textAnchor="middle"
          fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400} opacity={0.6}>
          COURSES
        </text>
      </g>

      {/* Ascending sparkline */}
      <g opacity={interpolate(sparkP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" })}>
        <path
          d={sparkPts.map((v, i) => {
            const px = sparkBaseX + (i / (sparkPts.length - 1)) * sparkW;
            const py = sparkBaseY + sparkH - v * sparkH;
            return `${i === 0 ? "M" : "L"}${px},${py}`;
          }).join(" ")}
          fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round"
          strokeDasharray={sparkW * 2}
          strokeDashoffset={sparkW * 2 * (1 - sparkP)}
        />
        {/* Sparkline area fill */}
        <path
          d={[
            ...sparkPts.map((v, i) => {
              const px = sparkBaseX + (i / (sparkPts.length - 1)) * sparkW;
              const py = sparkBaseY + sparkH - v * sparkH;
              return `${i === 0 ? "M" : "L"}${px},${py}`;
            }),
            `L${sparkBaseX + sparkW},${sparkBaseY + sparkH}`,
            `L${sparkBaseX},${sparkBaseY + sparkH}`,
            "Z",
          ].join(" ")}
          fill="url(#sparkGrad)" opacity={0.15 * sparkP}
        />
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} />
            <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* End dot */}
        {sparkP > 0.8 && (
          <circle
            cx={sparkBaseX + sparkW}
            cy={sparkBaseY + sparkH - 1.0 * sparkH}
            r={5} fill={ACCENT}
          />
        )}
        <text x={sparkBaseX} y={sparkBaseY + sparkH + 24}
          fill={WHITE} fontSize={14} fontFamily={inter} opacity={0.4}>
          JAN — DEC 2026
        </text>
      </g>
    </svg>
  );
};

// ─── BOOK ICON (accent S3 — 120px, STROKE-ONLY per AB5) ────────────────────
const BookIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Left page */}
    <path d="M60 25 L60 100 Q40 90 15 95 L15 20 Q40 15 60 25Z"
      fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinejoin="round" />
    {/* Right page */}
    <path d="M60 25 L60 100 Q80 90 105 95 L105 20 Q80 15 60 25Z"
      fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinejoin="round" />
    {/* Page lines left */}
    <line x1={28} y1={40} x2={50} y2={38} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    <line x1={28} y1={55} x2={50} y2={53} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    <line x1={28} y1={70} x2={50} y2={68} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    {/* Page lines right */}
    <line x1={70} y1={38} x2={92} y2={40} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    <line x1={70} y1={53} x2={92} y2={55} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    <line x1={70} y1={68} x2={92} y2={70} stroke={WHITE} strokeWidth={1} opacity={0.4} />
    {/* Spine accent */}
    <line x1={60} y1={20} x2={60} y2={105} stroke={ACCENT} strokeWidth={1.5} opacity={0.5} />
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>ED</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "LEARN FASTER" (dark bg, GradCap hero, Mode A lower-third)
//  AB3: Hook headline delay=0
//  AB6 FIX: headline OUTSIDE camera blur wrapper (two AbsoluteFill pattern)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Exit — AB3 overlap guard: text fades to 0 within 2 frames of overlap at frame 44
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  // AB2/AB3: scene overlap guard — hard opacity kill
  const overlapGuard = interpolate(fl, [44, 46], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab7c1");

  // GradCap entrance (ArcEntrance style)
  const hP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hY = interpolate(hP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode for "FASTER"
  const acP = sp(fl, 8, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur (AB6 FIX: Z0, Z1, Z2, Z4 in blurred wrapper) */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="LEARN" f={fl} s="ab7g1" fs={320} x={-60} y={350} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab7d1" />
        </div>

        {/* Z2 — GradCap hero with ArcDecorator */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 260,
          transform: pxT(2, cam, `scale(${hScale}) translateY(${hY}px)`),
          opacity: hOp,
        }}>
          <GradCapIcon frame={fl} size={400} />
        </div>
        {/* Arc decorator wrapping the hero */}
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={8} cx={540} cy={440} r={230} />
        </div>

        {/* Z2 — mediane band decorative line */}
        <div style={{
          position: "absolute", left: 150, top: 900,
          width: 780, height: 2,
          background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
          opacity: interpolate(fl, [8, 14], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          ...pxStyle(2, cam),
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab7b1" />
        </div>
      </AbsoluteFill>

      {/* Text — NO blur, only position (AB6 FIX: readable at frame 1 while bg still blurs) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px)`,
        opacity: interpolate(fl, [0, 4], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* Z3 — text (Mode A: lower-third) — AB3 delay=0 for hook */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="LEARN" delay={0} fontSize={110} fontWeight={900}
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
              FASTER
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent */}
        <UnderlineAccent frame={fl} delay={12} width={400} y={1590} x={180} />
        {/* Tag — AB4: 22px min, opacity 0.5 */}
        <div style={{
          position: "absolute", left: 180, top: 1640,
          opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
            ONLINE LEARNING PLATFORM
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "STUDENT SUCCESS" (dark bg, dashboard hero, Mode A lower-third)
//  AB6 FIX: headline OUTSIDE camera blur wrapper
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
  // AB2/AB3: overlap guard — S3 enters at frame 92, fl=48
  const overlapGuard = interpolate(fl, [48, 50], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab7c2");

  return (
    <>
      {/* Background + visuals — HAS blur (AB6 FIX) */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — same dark bg (AB1 consistency) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="SUCCESS" f={fl} s="ab7g2" fs={260} x={30} y={300} c="rgba(58,123,213,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab7d2" />
        </div>

        {/* Z2 — LARGE dashboard hero (AB1: data viz 800x960, AB4: donut+cards+sparkline) */}
        <div style={{
          position: "absolute", left: 540 - 400, top: 80,
          ...pxStyle(2, cam),
        }}>
          <EducationDashboard frame={fl} delay={4} />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab7b2" />
        </div>
      </AbsoluteFill>

      {/* Text — NO blur, only position (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px)`,
        opacity: interpolate(fl, [0, 4], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* Z3 — text lower-third (Mode A) */}
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="STUDENT" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="SUCCESS" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "ENROLL TODAY" (gradient bg navy->blue, Mode B center-frame)
//  AB5: book icon stroke-only inline, pill container 999, arc decorator
//  AB6 FIX: headline outside blur + Mode B CTA fills full frame (y=800-1800)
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

  const cam = useCamera(frame, "ab7c3");

  // Book icon entrance
  const bookP = sp(fl, 4, FPS, SPRINGS.elastic);
  const bookOp = interpolate(bookP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const bookScale = interpolate(bookP, [0, 1], [0.5, 1]);

  // Accent scale-explode for "TODAY"
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur (AB6 FIX) */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — accent bg (navy to blue gradient, AB1: S3 accent) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
          }} />
          <Ghost t="ENROLL" f={fl} s="ab7g3" fs={300} x={-40} y={300} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab7d3" />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab7b3" />
        </div>
      </AbsoluteFill>

      {/* Text — NO blur, only position (AB6 FIX: readable at frame 1) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px)`,
        opacity: interpolate(fl, [0, 4], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* Z2+Z3 — Mode B: center-frame text + inline icon */}

        {/* Book icon inline left (AB5: stroke-only 120px) */}
        <div style={{
          position: "absolute", left: 180, top: 740,
          transform: `scale(${bookScale})`, opacity: bookOp,
        }}>
          <BookIcon size={120} />
        </div>

        {/* ENROLL text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 760 }}>
          <SplitReveal text="ENROLL" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* TODAY in PILL container (AB5: borderRadius 999) */}
        <div style={{ position: "absolute", left: 320, top: 900 }}>
          <PillContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                TODAY
              </div>
            </ChromaticAberration>
          </PillContainer>
        </div>

        {/* Arc decorator (AB5: 270deg curve wrapping text block) */}
        <ArcDecorator frame={fl} delay={10} cx={540} cy={900} r={260} />

        {/* Vertical bar accent left of text block */}
        <div style={{
          position: "absolute", left: 300, top: 760,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* CounterRoll — 50000+ STUDENTS */}
        <div style={{ position: "absolute", left: 540 - 120, top: 1150, textAlign: "center" }}>
          <CounterRoll from={0} to={50000} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="+" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 22, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.12em",
          }}>
            STUDENTS
          </div>
        </div>

        {/* ═══ AB6 FIX: Mode B fills full frame — min 2 extra elements y=800-1800 ═══ */}

        {/* Tags row at y~1300: "CERTIFIED", "SELF-PACED", "EXPERT LED" — 22px, opacity 0.5 */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1300,
          display: "flex", justifyContent: "center", gap: 30,
        }}>
          {(["CERTIFIED", "SELF-PACED", "EXPERT LED"] as const).map((tag, i) => {
            const tagDelay = 22 + i * 3;
            const tagP = sp(fl, tagDelay, FPS, SPRINGS.snappy);
            return (
              <div key={tag} style={{
                fontFamily: inter, fontSize: 22, fontWeight: 700,
                color: WHITE, letterSpacing: "0.15em",
                opacity: interpolate(tagP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(tagP, [0, 1], [15, 0])}px)`,
              }}>
                {tag}
              </div>
            );
          })}
        </div>

        {/* Decorative accent line at y~1450: 600px wide, 1px, ACCENT at 0.2 */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 1450,
          width: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 1], [0, 600]),
          height: 1,
          background: ACCENT, opacity: 0.2,
        }} />

        {/* Bottom tagline at y~1550: "KNOWLEDGE FOR THE FUTURE" — 18px, opacity 0.3 */}
        <div style={{
          position: "absolute", left: 0, top: 1550, width: 1080,
          textAlign: "center",
          opacity: interpolate(fl, [34, 42], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{
            fontFamily: inter, fontSize: 18, fontWeight: 400,
            color: WHITE, letterSpacing: "0.2em",
          }}>
            KNOWLEDGE FOR THE FUTURE
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB7Education: React.FC = () => {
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
