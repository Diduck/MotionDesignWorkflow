/**
 * AgencyBoldIter1 — Posture & Biochemistry (agency-bold template)
 * Iteration 1/5 for agency-bold design
 * Transcription: "Ta posture change ta biochimie. Deux minutes debout,
 *   épaules ouvertes, et ton cortisol baisse de vingt pourcent."
 * Subject: posture/corps/puissance (NOT agency branding)
 *
 * Layout plan (VARIED):
 *   S1: text-over-visual — power pose bg + overlay + bold POSTURE slam
 *   S2: full-bleed-stat — giant -20% counter + declining bar chart
 *   S3: hero-bottom-peek — spine icon bottom + BIOCHIMIE CTA center
 *
 * AB learnings applied: AB1-AB7 consolidated
 *   AB1: dark bg consistency, data viz large, icon roles
 *   AB3: hook headline delay=0, scene overlap guard
 *   AB5: stroke-only icons, pill containers, arc decorators
 *   AB6: headline outside camera blur wrapper
 *   AB7: Mode B vertical spacing 120px gaps
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { SplitReveal, CounterRoll, CharStagger, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: oswald } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] });

// ─── PALETTE (agency-bold) ──────────────────────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";

const FPS = 24;

// ─── CAMERA (BIBLE: ALWAYS noise2D wander, min 2 axes) ─────────────────────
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

// ─── BLUEPRINT GRID (agency-bold signature) ─────────────────────────────────
const Grid: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 40)
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.06} />);
  for (let y = 0; y <= 1920; y += 40)
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={WHITE} strokeWidth={0.5} opacity={0.06} />);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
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
  children: React.ReactNode; frame: number; delay: number;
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

// ─── WATERMARK (agency-bold signature: gold square + monogram) ──────────────
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 48, right: 48,
    width: 64, height: 64, background: ACCENT, borderRadius: 6,
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 15,
  }}>
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>BP</span>
  </div>
);

// ─── ANIMATED IMAGE with fallback ───────────────────────────────────────────
const AnimatedImage: React.FC<{
  src: string; width: number; height: number; style?: React.CSSProperties;
}> = ({ src, width, height, style }) => {
  const [hasError, setHasError] = React.useState(false);
  if (hasError) {
    return (
      <div style={{
        width, height,
        background: `linear-gradient(135deg, ${NAVY}80, ${BLUE}40)`,
        borderRadius: 16,
        border: `2px solid ${ACCENT}30`,
        ...style,
      }} />
    );
  }
  return (
    <Img
      src={staticFile(src)}
      width={width}
      height={height}
      style={{ objectFit: "contain", ...style }}
      onError={() => setHasError(true)}
    />
  );
};

// ─── DECLINING BAR CHART (5 bars, last short gold — cortisol decline) ───────
const DecliningBarChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const barData = [
    { h: 0.95, label: "BASE", color: BLUE },
    { h: 0.82, label: "30s", color: BLUE },
    { h: 0.65, label: "60s", color: BLUE },
    { h: 0.45, label: "90s", color: `${ACCENT}90` },
    { h: 0.20, label: "120s", color: ACCENT },
  ];
  const chartW = 800;
  const chartH = 400;
  const barW = 100;
  const gap = (chartW - barW * barData.length) / (barData.length + 1);

  return (
    <svg width={chartW} height={chartH + 60} viewBox={`0 0 ${chartW} ${chartH + 60}`}>
      {/* Axis line */}
      <line x1={20} y1={chartH} x2={chartW - 20} y2={chartH}
        stroke={WHITE} strokeWidth={1.5} opacity={0.3} />
      {/* Bars */}
      {barData.map((bar, i) => {
        const bP = sp(frame, delay + i * 3, FPS, SPRINGS.snappy);
        const bH = bar.h * chartH * bP;
        const bX = gap + i * (barW + gap);
        const bY = chartH - bH;
        return (
          <g key={i}>
            <rect
              x={bX} y={bY} width={barW} height={bH}
              rx={6} fill={bar.color}
              opacity={interpolate(bP, [0, 0.2], [0, 0.85], { extrapolateRight: "clamp" })}
            />
            {/* Glow on last bar */}
            {i === barData.length - 1 && bP > 0.5 && (
              <rect x={bX - 4} y={bY - 4} width={barW + 8} height={bH + 8}
                rx={8} fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.4}
                style={{ filter: "blur(4px)" }} />
            )}
            {/* Label */}
            <text
              x={bX + barW / 2} y={chartH + 30}
              textAnchor="middle" fill={WHITE}
              fontSize={18} fontFamily={inter} fontWeight={700}
              opacity={interpolate(bP, [0.3, 0.6], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            >
              {bar.label}
            </text>
          </g>
        );
      })}
      {/* Decline arrow */}
      <path
        d={`M${gap + barW / 2},${chartH - barData[0].h * chartH - 30} L${gap + (barData.length - 1) * (barW + gap) + barW / 2},${chartH - barData[barData.length - 1].h * chartH - 30}`}
        fill="none" stroke={ACCENT} strokeWidth={2.5} strokeDasharray="8 4"
        opacity={interpolate(sp(frame, delay + 12, FPS, SPRINGS.snappy), [0, 1], [0, 0.6])}
        markerEnd="url(#arrowhead)"
      />
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill={ACCENT} />
        </marker>
      </defs>
    </svg>
  );
};

// ─── SPINE/POSTURE ICON (stroke-only per AB5) ───────────────────────────────
const SpineIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" fill="none"
      style={{ filter: `drop-shadow(0 0 20px rgba(245,214,22,0.3)) drop-shadow(0 0 40px rgba(245,214,22,0.15))` }}>
      {/* Spine column — curved S-shape */}
      <path
        d={`M200,${30 + breathe} C220,80 180,140 200,200 C220,260 180,320 200,${370 + breathe}`}
        fill="none" stroke={WHITE} strokeWidth={3} strokeLinecap="round"
      />
      {/* Vertebrae discs */}
      {[60, 100, 140, 180, 220, 260, 300, 340].map((y, i) => {
        const xOff = Math.sin((y - 30) * 0.02) * 20;
        return (
          <g key={i}>
            <ellipse
              cx={200 + xOff} cy={y + breathe * (i * 0.1)}
              rx={28 - i * 1.5} ry={8}
              fill="none" stroke={i < 3 ? ACCENT : WHITE}
              strokeWidth={2} opacity={0.7}
            />
            {/* Small dot at center */}
            <circle
              cx={200 + xOff} cy={y + breathe * (i * 0.1)}
              r={3} fill={i < 3 ? ACCENT : WHITE} opacity={0.5}
            />
          </g>
        );
      })}
      {/* Shoulder line */}
      <path
        d={`M${120},${80 + breathe} Q${200},${60 + breathe} ${280},${80 + breathe}`}
        fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round"
        opacity={0.6}
      />
      {/* Pelvis line */}
      <path
        d={`M${140},${340 + breathe} Q${200},${360 + breathe} ${260},${340 + breathe}`}
        fill="none" stroke={WHITE} strokeWidth={2} strokeLinecap="round"
        opacity={0.4}
      />
      {/* Alignment indicator — vertical dashed line */}
      <line
        x1={200} y1={20} x2={200} y2={380}
        stroke={ACCENT} strokeWidth={1} strokeDasharray="6 4" opacity={0.25}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "POSTURE = POUVOIR" (text-over-visual: power pose bg)
//  Dark bg, AI image as large bg visual, bold POSTURE slam
//  AB3: hook headline delay=0
//  AB6 FIX: headline OUTSIDE camera blur wrapper
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  // Exit — overlap guard
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const overlapGuard = interpolate(fl, [44, 46], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "abi1c1");

  // Accent scale-explode for "POSTURE"
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });

  // Screen shake on accent
  const shakeFrame = 6;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // LightLeak + ScanLine progress
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur (AB6 FIX) */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — dark bg + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="POWER" f={fl} s="abi1g1" fs={340} x={-80} y={300} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — grid + dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(255,255,255,0.05)" sd="abi1d1" />
        </div>

        {/* Z2 — Power pose AI image as large background visual (text-over-visual layout) */}
        <div style={{
          position: "absolute",
          left: 540 - 256, top: 200,
          ...pxStyle(2, cam),
          opacity: interpolate(fl, [2, 10], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <AnimatedImage
            src="generated/agency-bold-iter1-power-pose.png"
            width={512} height={768}
            style={{ filter: "brightness(0.9) contrast(1.1)" }}
          />
        </div>

        {/* Scrim for text readability over the hero image */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 700, bottom: 0,
          background: `linear-gradient(180deg, transparent 0%, rgba(13,17,23,0.7) 30%, rgba(13,17,23,0.85) 100%)`,
          ...pxStyle(2, cam),
        }} />

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="abi1b1" />
        </div>

        {/* Post-process */}
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur (AB6 FIX: readable at frame 1) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* Z3 — text: lower-third over scrim */}
        {/* POSTURE — delay=0 for hook (AB3) */}
        <div style={{ position: "absolute", left: 180, top: 1080 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
              filter: `blur(${acBlur}px)`,
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 4px 4px 0 rgba(0,0,0,0.4)`,
            }}>
              POSTURE
            </div>
          </ChromaticAberration>
        </div>

        {/* = POUVOIR */}
        <div style={{ position: "absolute", left: 180, top: 1230 }}>
          <SplitReveal text="= POUVOIR" delay={6} fontSize={90} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>

        {/* Underline accent below text */}
        <UnderlineAccent frame={fl} delay={10} width={500} y={1360} x={180} />

        {/* Arc decorator */}
        <ArcDecorator frame={fl} delay={8} cx={440} cy={1180} r={220} />

        {/* Tag — AB4: 22px min, opacity 0.5+ */}
        <div style={{
          position: "absolute", left: 180, top: 1420,
          opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
            BIOCHIMIE DU CORPS
          </span>
        </div>

        {/* Lower filler: decorative dots separator at y~1530 */}
        <div style={{
          position: "absolute", left: 180, top: 1530,
          display: "flex", gap: 12,
          opacity: interpolate(fl, [18, 24], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{
              width: 10, height: 10, borderRadius: "50%",
              background: i === 2 ? ACCENT : WHITE,
              opacity: i === 2 ? 0.6 : 0.2,
            }} />
          ))}
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "-20% CORTISOL" (full-bleed stat: giant counter + bar chart)
//  Blue gradient bg, declining bars, molecule icon inline
//  AB6 FIX: headline OUTSIDE camera blur wrapper
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const overlapGuard = interpolate(fl, [52, 54], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "abi1c2");

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — blue gradient bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
          }} />
          <Ghost t="STRESS" f={fl} s="abi1g2" fs={280} x={20} y={250} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — dot-matrix on blue bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="abi1d2" />
        </div>

        {/* Z2 — declining bar chart, centered (AB1: large data viz) */}
        <div style={{
          position: "absolute", left: 540 - 400, top: 850,
          ...pxStyle(2, cam),
        }}>
          <DecliningBarChart frame={fl} delay={6} />
        </div>

        {/* Z2 — cortisol molecule icon, inline top-right (small accent, AB1 icon roles) */}
        <div style={{
          position: "absolute", right: 120, top: 280,
          ...pxStyle(2, cam),
          opacity: interpolate(sp(fl, 8, FPS, SPRINGS.elastic), [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }),
          transform: pxT(2, cam, `scale(${interpolate(sp(fl, 8, FPS, SPRINGS.elastic), [0, 1], [0.5, 1])})`),
        }}>
          <AnimatedImage
            src="generated/agency-bold-iter1-cortisol.png"
            width={140} height={140}
          />
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="abi1b2" />
        </div>

        <LightLeak progress={llP} color="#8ec5fc" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* Z3 — GIANT -20% counter, center screen (full-bleed stat layout) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center" }}>
          <CounterRoll from={0} to={-20} delay={0} duration={20}
            fontSize={160} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="%" style={{ letterSpacing: "-0.03em", textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>

        {/* CORTISOL — accent label below counter */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 530, textAlign: "center" }}>
          <CharStagger text="CORTISOL" delay={8} fontSize={72} fontWeight={900}
            fontFamily={oswald} color={ACCENT} from="bottom" springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: "3px 3px 0 rgba(0,0,0,0.3)" }} />
        </div>

        {/* Subtitle: "EN 2 MINUTES" */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 650, textAlign: "center",
          opacity: interpolate(fl, [12, 18], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{
            fontFamily: inter, fontSize: 32, fontWeight: 700, color: WHITE,
            letterSpacing: "0.15em",
          }}>
            EN 2 MINUTES
          </span>
        </div>

        {/* Lower filler: "DEBOUT • ÉPAULES OUVERTES" tags */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1420,
          display: "flex", justifyContent: "center", gap: 30,
        }}>
          {(["DEBOUT", "•", "ÉPAULES OUVERTES"] as const).map((tag, i) => {
            const tagP = sp(fl, 20 + i * 3, FPS, SPRINGS.snappy);
            return (
              <div key={tag} style={{
                fontFamily: inter, fontSize: 22, fontWeight: 700,
                color: WHITE, letterSpacing: "0.12em",
                opacity: interpolate(tagP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(tagP, [0, 1], [12, 0])}px)`,
              }}>
                {tag}
              </div>
            );
          })}
        </div>

        {/* Decorative line at y~1520 */}
        <div style={{
          position: "absolute", left: 540 - 250, top: 1520,
          width: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
          height: 2,
          background: `linear-gradient(90deg, transparent, ${ACCENT}60, transparent)`,
        }} />
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "BIOCHIMIE" (hero-bottom-peek: spine icon + CTA)
//  Dark bg, spine icon peeks from bottom, Mode B center-frame CTA
//  AB5: pill container, stroke-only icon, arc decorator
//  AB6: headline outside blur, Mode B fills full frame
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "abi1c3");

  // Spine icon entrance from bottom
  const spineP = sp(fl, 2, FPS, SPRINGS.elastic);
  const spineY = interpolate(spineP, [0, 1], [200, 0]);
  const spineOp = interpolate(spineP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale for "BIOCHIMIE"
  const acP = sp(fl, 8, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Screen shake on "BIOCHIMIE"
  const shakeFrame = 12;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — dark bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="CHANGE" f={fl} s="abi1g3" fs={300} x={-50} y={250} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — grid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="abi1d3" />
        </div>

        {/* Z2 — spine icon peeking from bottom center */}
        <div style={{
          position: "absolute",
          left: 540 - 200, top: 1400,
          transform: pxT(2, cam, `translateY(${spineY}px)`),
          opacity: spineOp,
        }}>
          <SpineIcon frame={fl} size={400} />
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="abi1b3" />
        </div>

        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* Z3 — Mode B: center-frame text */}

        {/* "2 MINUTES" counter in pill container */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center" }}>
          <PillContainer frame={fl} delay={4}>
            <span style={{
              fontFamily: oswald, fontSize: 80, fontWeight: 700,
              color: WHITE, letterSpacing: "0.05em",
              textShadow: "3px 3px 0 rgba(0,0,0,0.3)",
            }}>
              2 MIN
            </span>
          </PillContainer>
        </div>

        {/* BIOCHIMIE accent word with chromatic aberration */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 110, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp,
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 4px 4px 0 rgba(0,0,0,0.4)`,
              display: "inline-block",
            }}>
              BIOCHIMIE
            </div>
          </ChromaticAberration>
        </div>

        {/* Arc decorator around text block */}
        <ArcDecorator frame={fl} delay={10} cx={540} cy={750} r={240} />

        {/* Vertical bar accent */}
        <div style={{
          position: "absolute", left: 200, top: 500,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 340]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* Service label banners cascade (agency-bold signature) */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 960,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
        }}>
          {(["ÉPAULES OUVERTES", "CORTISOL -20%", "CONFIANCE +"] as const).map((label, i) => {
            const lP = sp(fl, 16 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                background: WHITE,
                padding: "8px 32px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [200, 0])}px) scale(${interpolate(lP, [0, 1], [0.9, 1])})`,
                opacity: interpolate(lP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 22, fontWeight: 700,
                  color: NAVY, letterSpacing: "0.05em",
                }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Decorative accent line at y~1300 */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 1300,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 600]),
          height: 1,
          background: ACCENT, opacity: 0.2,
        }} />

        {/* Bottom tagline at y~1400 */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center",
          opacity: interpolate(fl, [30, 36], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            TA POSTURE CHANGE TOUT
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const AgencyBoldIter1: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      {/* Scenes with overlap */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Persistent watermark */}
      <Watermark />

      {/* Post-process (BIBLE: ALWAYS) */}
      <Grain opacity={0.04} />
      <Vignette i={0.4} />
      <EdgeBlur intensity={30} />
    </AbsoluteFill>
  );
};
