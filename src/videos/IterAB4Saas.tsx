/**
 * IterAB4Saas — SaaS Product: Scale Your Startup (agency-bold template)
 * Iteration 4: S1+S2 consistent dark bg, S3 accent bg (navy→blue gradient).
 * Rocket hero S1, dashboard pie chart + metric cards S2, CTA Mode B S3.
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

// ─── CAMERA (BIBLE: noise2D wander ALWAYS) ──────────────────────────────────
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

// ─── ROCKET SVG (hero S1, 300-400px) ────────────────────────────────────────
const RocketIcon: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  const flameFlicker = Math.sin(frame * 0.4) * 8 + 8;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 360 400" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Body */}
      <path d="M180 40 C140 100, 120 200, 120 300 L240 300 C240 200, 220 100, 180 40Z"
        fill="#1a2035" stroke={WHITE} strokeWidth={2} style={{ transform: `translateY(${breathe}px)` }} />
      {/* Nose cone */}
      <path d="M180 40 C165 70, 155 100, 150 130 L210 130 C205 100, 195 70, 180 40Z"
        fill={ACCENT} opacity={0.8} />
      {/* Windows */}
      <circle cx="180" cy="170" r="22" fill="rgba(58,123,213,0.5)" stroke={WHITE} strokeWidth={1.5} />
      <circle cx="180" cy="170" r="12" fill="rgba(142,197,252,0.3)" />
      <circle cx="180" cy="240" r="14" fill="rgba(58,123,213,0.4)" stroke={WHITE} strokeWidth={1} />
      {/* Fins */}
      <path d="M120 260 L80 320 L120 300Z" fill={NAVY} stroke={ACCENT} strokeWidth={1.5} />
      <path d="M240 260 L280 320 L240 300Z" fill={NAVY} stroke={ACCENT} strokeWidth={1.5} />
      {/* Exhaust flame */}
      <path d={`M150 300 L180 ${340 + flameFlicker} L210 300Z`}
        fill={ACCENT} opacity={0.7} />
      <path d={`M160 300 L180 ${325 + flameFlicker * 0.6} L200 300Z`}
        fill={WHITE} opacity={0.5} />
      {/* Base accent line */}
      <line x1="100" y1="300" x2="260" y2="300" stroke={ACCENT} strokeWidth={2} opacity={0.5} />
    </svg>
  );
};

// ─── PIE CHART (hero S2 — LARGE per AB1 learning) ──────────────────────────
const PieChart: React.FC<{ frame: number; delay: number; cx: number; cy: number; r: number }> = ({
  frame, delay, cx, cy, r,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const segments = [
    { pct: 0.45, color: ACCENT },
    { pct: 0.30, color: BLUE },
    { pct: 0.25, color: BLUE_LIGHT },
  ];
  let cumAngle = -90;
  const paths: React.ReactNode[] = [];

  segments.forEach((seg, i) => {
    const angle = seg.pct * 360 * p;
    const startRad = (cumAngle * Math.PI) / 180;
    const endRad = ((cumAngle + angle) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = angle > 180 ? 1 : 0;

    if (angle > 0.5) {
      paths.push(
        <path
          key={i}
          d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc} 1 ${x2},${y2} Z`}
          fill={seg.color}
          opacity={0.85}
          stroke={DARK}
          strokeWidth={2}
        />
      );
    }
    cumAngle += angle;
  });

  return <>{paths}</>;
};

// ─── METRIC CARD ────────────────────────────────────────────────────────────
const MetricCard: React.FC<{
  frame: number; delay: number; label: string; value: string;
  x: number; y: number; w: number; h: number; accent?: boolean;
}> = ({ frame, delay, label, value, x, y, w, h, accent }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.8, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={op}>
      <rect x={0} y={0} width={w} height={h} rx={12}
        fill="rgba(26,58,138,0.4)" stroke={accent ? ACCENT : BLUE} strokeWidth={2} />
      <text x={w / 2} y={h * 0.45} textAnchor="middle"
        fill={accent ? ACCENT : WHITE} fontSize={36} fontFamily={oswald} fontWeight={700}>
        {value}
      </text>
      <text x={w / 2} y={h * 0.75} textAnchor="middle"
        fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400} opacity={0.6}>
        {label}
      </text>
    </g>
  );
};

// ─── LAPTOP ICON (accent S3 — small inline per AB1) ────────────────────────
const LaptopIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 120 84" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Screen */}
    <rect x="15" y="5" width="90" height="55" rx="4" fill="rgba(58,123,213,0.3)" stroke={ACCENT} strokeWidth={2.5} />
    {/* Screen content — mini chart */}
    <polyline points="28,45 42,30 56,38 70,22 84,28" fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" />
    <circle cx="84" cy="28" r="3" fill={ACCENT} />
    {/* Base */}
    <path d="M5 64 L15 60 L105 60 L115 64 L5 64Z" fill={ACCENT} opacity={0.6} />
    {/* Keyboard edge */}
    <line x1="10" y1="64" x2="110" y2="64" stroke={ACCENT} strokeWidth={2} />
    {/* Trackpad */}
    <rect x="45" y="68" width="30" height="8" rx="2" fill="none" stroke={ACCENT} strokeWidth={1} opacity={0.4} />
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>SA</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "SCALE YOUR STARTUP" (visual-hero mode, consistent dark bg)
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

  const cam = useCamera(frame, "ab4c1");

  // Rocket entrance — ArcEntrance style
  const rP = sp(fl, 3, FPS, SPRINGS.elastic);
  const rScale = interpolate(rP, [0, 1], [0.3, 1]);
  const rY = interpolate(rP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(rP * Math.PI));
  const rOp = interpolate(rP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode for "STARTUP"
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
        <Ghost t="SCALE" f={fl} s="ab4g1" fs={320} x={-60} y={350} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab4d1" />
      </div>

      {/* Z2 — rocket hero */}
      <div style={{
        position: "absolute", left: 540 - 180, top: 250,
        transform: pxT(2, cam, `scale(${rScale}) translateY(${rY}px)`),
        opacity: rOp,
      }}>
        <RocketIcon frame={fl} size={360} />
      </div>

      {/* Z2 — mediane band decorative line */}
      <div style={{
        position: "absolute", left: 150, top: 900,
        width: 780, height: 2,
        background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        opacity: interpolate(fl, [8, 14], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        ...pxStyle(2, cam),
      }} />

      {/* Z3 — text (Mode A lower-third, safe zone left≥180) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="SCALE YOUR" delay={4} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1430 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${acBlur}px)`, opacity: acOp,
              textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)",
            }}>
              STARTUP
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent (AB1 container shape) */}
        <UnderlineAccent frame={fl} delay={14} width={380} y={1580} x={180} />
        {/* Lower zone tag */}
        <div style={{
          position: "absolute", left: 180, top: 1630,
          opacity: interpolate(fl, [16, 22], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 18, color: WHITE, letterSpacing: "0.2em", opacity: 0.4 }}>
            SAAS ANALYTICS PLATFORM
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab4b1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "SMART ANALYTICS" (data viz hero, consistent dark bg)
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

  const cam = useCamera(frame, "ab4c2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — same dark bg (consistency!) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DATA" f={fl} s="ab4g2" fs={280} x={50} y={300} c="rgba(58,123,213,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab4d2" />
      </div>

      {/* Z2 — LARGE dashboard hero (AB1: data viz min 50% height) */}
      <div style={{
        position: "absolute", left: 540 - 400, top: 120,
        ...pxStyle(2, cam),
      }}>
        <svg width={800} height={960} viewBox="0 0 800 960">
          {/* Pie chart — centered upper area */}
          <PieChart frame={fl} delay={4} cx={400} cy={260} r={180} />
          {/* Pie chart center label */}
          <text x={400} y={252} textAnchor="middle"
            fill={WHITE} fontSize={40} fontFamily={oswald} fontWeight={700}
            opacity={interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 1])}>
            45%
          </text>
          <text x={400} y={285} textAnchor="middle"
            fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400}
            opacity={interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 0.6])}>
            GROWTH
          </text>

          {/* Legend dots */}
          {[
            { color: ACCENT, label: "Revenue" },
            { color: BLUE, label: "Users" },
            { color: BLUE_LIGHT, label: "Retention" },
          ].map((item, i) => {
            const lp = sp(fl, 12 + i * 2, FPS, SPRINGS.snappy);
            return (
              <g key={i} opacity={interpolate(lp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })}>
                <circle cx={260 + i * 140} cy={480} r={8} fill={item.color} />
                <text x={275 + i * 140} y={486} fill={WHITE} fontSize={16} fontFamily={inter} fontWeight={400} opacity={0.7}>
                  {item.label}
                </text>
              </g>
            );
          })}

          {/* Metric cards */}
          <MetricCard frame={fl} delay={8} label="REVENUE" value="+42%" x={60} y={540} w={320} h={160} accent />
          <MetricCard frame={fl} delay={11} label="ACTIVE USERS" value="10K" x={420} y={540} w={320} h={160} />

          {/* Mini sparkline in lower area */}
          {(() => {
            const slP = sp(fl, 14, FPS, SPRINGS.snappy);
            const pts = [0, 0.3, 0.2, 0.5, 0.4, 0.8, 0.7, 1.0];
            const lineW = 680;
            const lineH = 120;
            const baseX = 60;
            const baseY = 780;
            const d = pts.map((v, i) => {
              const px = baseX + (i / (pts.length - 1)) * lineW;
              const py = baseY + lineH - v * lineH;
              return `${i === 0 ? "M" : "L"}${px},${py}`;
            }).join(" ");
            return (
              <g opacity={interpolate(slP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" })}>
                <path d={d} fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round"
                  strokeDasharray={lineW * 2}
                  strokeDashoffset={lineW * 2 * (1 - slP)} />
                <text x={baseX} y={baseY + lineH + 24} fill={WHITE} fontSize={14} fontFamily={inter} opacity={0.4}>
                  JAN — DEC 2026
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Z3 — text lower-third (safe zone left≥180) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="SMART" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="ANALYTICS" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab4b2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "GET STARTED" (CTA, text-dominant Mode B, accent bg)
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

  const cam = useCamera(frame, "ab4c3");

  // Laptop icon entrance
  const lapP = sp(fl, 4, FPS, SPRINGS.elastic);
  const lapOp = interpolate(lapP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const lapScale = interpolate(lapP, [0, 1], [0.5, 1]);

  // Accent scale-explode for "STARTED"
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
        <Ghost t="START" f={fl} s="ab4g3" fs={300} x={-40} y={300} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab4d3" />
      </div>

      {/* Z2+Z3 — Mode B: center-frame text + inline icon */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Laptop icon inline left (AB1: accent 120px) */}
        <div style={{
          position: "absolute", left: 180, top: 760,
          transform: `scale(${lapScale})`, opacity: lapOp,
        }}>
          <LaptopIcon size={120} />
        </div>

        {/* GET text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 770 }}>
          <SplitReveal text="GET" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* STARTED in rounded container (AB1 learning) */}
        <div style={{ position: "absolute", left: 320, top: 910 }}>
          <RoundedContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                STARTED
              </div>
            </ChromaticAberration>
          </RoundedContainer>
        </div>

        {/* Vertical bar accent left of text block */}
        <div style={{
          position: "absolute", left: 300, top: 770,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* Counter — larger (AB1: min 96px) — fills lower zone y=1200+ */}
        <div style={{ position: "absolute", left: 540 - 120, top: 1200, textAlign: "center" }}>
          <CounterRoll from={0} to={10000} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="+" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 24, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.15em",
          }}>
            USERS
          </div>
        </div>

        {/* Decorative feature tags — lower zone y=1200-1800 */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1440,
          display: "flex", justifyContent: "center", gap: 30,
        }}>
          {["REAL-TIME", "AI-POWERED", "SCALABLE"].map((tag, i) => {
            const tagDelay = 22 + i * 4;
            const tagOp = interpolate(fl, [tagDelay, tagDelay + 6], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            const tagY = interpolate(fl, [tagDelay, tagDelay + 6], [12, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <div key={tag} style={{
                fontFamily: inter, fontSize: 18, fontWeight: 700,
                color: WHITE, opacity: tagOp,
                transform: `translateY(${tagY}px)`,
                padding: "8px 20px",
                border: `1px solid rgba(255,255,255,0.2)`,
                borderRadius: 20, letterSpacing: "0.06em",
              }}>
                {tag}
              </div>
            );
          })}
        </div>

        {/* Decorative horizontal accent line — lower zone */}
        <div style={{
          position: "absolute", left: 180, top: 1620,
          width: interpolate(sp(fl, 22, FPS, SPRINGS.snappy), [0, 1], [0, 720]),
          height: 2,
          background: `linear-gradient(90deg, ${ACCENT}60, transparent)`,
          borderRadius: 1,
        }} />

        {/* Bottom tagline — lower zone y=1680 */}
        <div style={{
          position: "absolute", left: 180, top: 1700,
          opacity: interpolate(fl, [24, 30], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 16, color: WHITE, letterSpacing: "0.25em" }}>
            ANALYTICS FOR THE FUTURE
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab4b3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB4Saas: React.FC = () => {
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
