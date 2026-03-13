/**
 * IterAB3Fitness — Fitness Coaching Agency (agency-bold template)
 * Iteration 3: AB improvement loop — consistent dark bg, inline icons,
 * container shapes, large data viz, morph transitions, Mode B lower zone fill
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

// ─── DUMBBELL SVG (hero S1 — 420x300, gold/white strokes, breathing) ───────
const DumbbellIcon: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const breathe = Math.sin(frame * 0.06) * 3;
  return (
    <svg width={width} height={height} viewBox="0 0 420 300" fill="none"
      style={{ filter: `drop-shadow(0 0 15px rgba(245,214,22,0.3)) drop-shadow(0 0 30px rgba(245,214,22,0.15))` }}>
      {/* Left outer plate */}
      <rect x="20" y={80 + breathe * 0.3} width="30" height="140" rx="6" fill="#1a2035" stroke={ACCENT} strokeWidth={2} />
      {/* Left inner plate */}
      <rect x="50" y={60 + breathe * 0.5} width="50" height="180" rx="8" fill="#1a2035" stroke={WHITE} strokeWidth={2} />
      {/* Bar */}
      <rect x="100" y="130" width="220" height="40" rx="6" fill="#1a2035" stroke={WHITE} strokeWidth={2} />
      {/* Grip texture lines */}
      <line x1="160" y1="133" x2="160" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      <line x1="180" y1="133" x2="180" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      <line x1="200" y1="133" x2="200" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      <line x1="220" y1="133" x2="220" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      <line x1="240" y1="133" x2="240" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      <line x1="260" y1="133" x2="260" y2="167" stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
      {/* Right inner plate */}
      <rect x="320" y={60 + breathe * 0.5} width="50" height="180" rx="8" fill="#1a2035" stroke={WHITE} strokeWidth={2} />
      {/* Right outer plate */}
      <rect x="370" y={80 + breathe * 0.3} width="30" height="140" rx="6" fill="#1a2035" stroke={ACCENT} strokeWidth={2} />
      {/* Gold accent line */}
      <line x1="50" y1="270" x2="370" y2="270" stroke={ACCENT} strokeWidth={2} opacity={0.4} />
    </svg>
  );
};

// ─── HEART RATE LINE CHART (hero S2 — LARGE 864x960, sp() for draw) ────────
const HeartRateChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  // Ascending heartbeat peaks
  const peaks = [
    { x: 80, baseY: 700, amp: 40 },
    { x: 180, baseY: 650, amp: 70 },
    { x: 300, baseY: 580, amp: 110 },
    { x: 420, baseY: 500, amp: 150 },
    { x: 540, baseY: 420, amp: 190 },
    { x: 660, baseY: 340, amp: 230 },
    { x: 780, baseY: 270, amp: 260 },
  ];

  // sp() for progressive line draw
  const drawP = sp(frame, delay, FPS, { stiffness: 30, damping: 20, mass: 2 });

  // Build heartbeat path
  const buildPath = (progress: number): string => {
    const visiblePeaks = Math.floor(progress * peaks.length);
    if (visiblePeaks === 0) return "";

    let d = "M 40 800";
    for (let i = 0; i < visiblePeaks && i < peaks.length; i++) {
      const p = peaks[i];
      // Flat approach
      d += ` L ${p.x - 30} ${p.baseY}`;
      // Sharp peak up
      d += ` L ${p.x - 10} ${p.baseY - p.amp}`;
      // Sharp peak down
      d += ` L ${p.x + 10} ${p.baseY + p.amp * 0.4}`;
      // Recovery
      d += ` L ${p.x + 30} ${p.baseY}`;
    }
    // Trailing flat
    const lastPeak = peaks[Math.min(visiblePeaks - 1, peaks.length - 1)];
    d += ` L ${lastPeak.x + 80} ${lastPeak.baseY}`;
    return d;
  };

  const pathD = buildPath(drawP);

  return (
    <svg width={864} height={960} viewBox="0 0 864 960">
      {/* Gradient defs */}
      <defs>
        <linearGradient id="ab3hrGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={BLUE} />
          <stop offset="100%" stopColor={BLUE_LIGHT} />
        </linearGradient>
        <linearGradient id="ab3hrGlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={BLUE} stopOpacity={0.3} />
          <stop offset="100%" stopColor={BLUE_LIGHT} stopOpacity={0.3} />
        </linearGradient>
      </defs>

      {/* Y axis */}
      <line x1={40} y1={80} x2={40} y2={850} stroke={WHITE} strokeWidth={1.5} opacity={0.3} />
      {/* X axis */}
      <line x1={40} y1={850} x2={830} y2={850} stroke={WHITE} strokeWidth={1.5} opacity={0.3} />

      {/* Horizontal grid lines */}
      {[200, 400, 600].map((y) => (
        <line key={y} x1={40} y1={y} x2={830} y2={y} stroke={WHITE} strokeWidth={0.5} opacity={0.08} />
      ))}

      {/* Glow line (thicker, behind) */}
      {pathD && (
        <path d={pathD} fill="none" stroke="url(#ab3hrGlow)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* Main heartbeat line */}
      {pathD && (
        <path d={pathD} fill="none" stroke="url(#ab3hrGrad)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* Peak labels */}
      {peaks.map((p, i) => {
        const peakP = sp(frame, delay + i * 3, FPS, SPRINGS.snappy);
        return peakP > 0.5 ? (
          <text key={i} x={p.x} y={p.baseY - p.amp - 15}
            textAnchor="middle" fill={i === peaks.length - 1 ? ACCENT : WHITE}
            fontSize={i === peaks.length - 1 ? 28 : 20} fontFamily={inter}
            fontWeight={700} opacity={peakP}>
            {60 + i * 20}
          </text>
        ) : null;
      })}

      {/* Y axis labels */}
      {["REST", "WARM", "CARDIO", "PEAK"].map((label, i) => (
        <text key={i} x={35} y={800 - i * 160}
          textAnchor="end" fill={WHITE} fontSize={14} fontFamily={inter} opacity={0.4}>
          {label}
        </text>
      ))}

      {/* Accent highlight on last peak */}
      {drawP > 0.85 && (
        <circle cx={peaks[peaks.length - 1].x} cy={peaks[peaks.length - 1].baseY - peaks[peaks.length - 1].amp}
          r={8} fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.8} />
      )}

      {/* BPM label */}
      <text x={50} y={70} fill={WHITE} fontSize={14} fontFamily={inter} opacity={0.4} letterSpacing="0.15em">
        BPM
      </text>
    </svg>
  );
};

// ─── FLAME ICON (accent S3 — 120px, gold strokes) ──────────────────────────
const FlameIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none"
    style={{ filter: `drop-shadow(0 0 8px rgba(245,214,22,0.4)) drop-shadow(0 0 16px rgba(245,214,22,0.2))` }}>
    {/* Outer flame */}
    <path d="M50 10 C50 10 20 45 20 65 C20 82 33 95 50 95 C67 95 80 82 80 65 C80 45 50 10 50 10Z"
      fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
    {/* Inner flame */}
    <path d="M50 35 C50 35 35 55 35 68 C35 78 42 85 50 85 C58 85 65 78 65 68 C65 55 50 35 50 35Z"
      fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
    {/* Core */}
    <path d="M50 55 C50 55 43 65 43 72 C43 76 46 80 50 80 C54 80 57 76 57 72 C57 65 50 55 50 55Z"
      fill={ACCENT} opacity={0.4} />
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>FT</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "TRANSFORM YOUR BODY" (visual-hero mode, zoom-out-reveal 1.15→1)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab3c1");

  // Dumbbell entrance
  const hP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hY = interpolate(hP, [0, 1], [150, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode on "YOUR BODY"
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
        <Ghost t="TRANSFORM" f={fl} s="ab3g1" fs={260} x={-60} y={350} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab3d1" />
      </div>

      {/* Z2 — dumbbell hero (420x300) */}
      <div style={{
        position: "absolute", left: 540 - 210, top: 320,
        transform: pxT(2, cam, `scale(${hScale}) translateY(${hY}px)`),
        opacity: hOp,
      }}>
        <DumbbellIcon frame={fl} width={420} height={300} />
      </div>

      {/* Z2 — mediane band decorative line */}
      <div style={{
        position: "absolute", left: 150, top: 900,
        width: 780, height: 2,
        background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        opacity: interpolate(fl, [8, 14], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        ...pxStyle(2, cam),
      }} />

      {/* Z3 — text lower-third (Mode A) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal text="TRANSFORM" delay={4} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1430 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 120, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${acBlur}px)`, opacity: acOp,
              textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.2)",
            }}>
              YOUR BODY
            </div>
          </ChromaticAberration>
        </div>
        {/* Underline accent (AB1 container shape) */}
        <UnderlineAccent frame={fl} delay={14} width={380} y={1570} x={180} />
        {/* Lower zone tag */}
        <div style={{
          position: "absolute", left: 180, top: 1620,
          opacity: interpolate(fl, [16, 22], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 18, color: WHITE, letterSpacing: "0.2em", opacity: 0.4 }}>
            FITNESS COACHING
          </span>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab3b1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "EXPERT TRAINERS" (heart rate chart hero, static camera)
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

  const cam = useCamera(frame, "ab3c2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — same dark bg (consistency!) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="EXPERT" f={fl} s="ab3g2" fs={280} x={50} y={300} c="rgba(58,123,213,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Grid />
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ab3d2" />
      </div>

      {/* Z2 — LARGE heart rate chart hero (864x960, AB1: data viz min 50% height) */}
      <div style={{
        position: "absolute", left: 540 - 432, top: 120,
        ...pxStyle(2, cam),
      }}>
        <HeartRateChart frame={fl} delay={4} />
      </div>

      {/* Z3 — text lower-third (Mode A) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <CharStagger text="EXPERT" delay={6} fontSize={100} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1440 }}>
          <SplitReveal text="TRAINERS" delay={12} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={ACCENT} springConfig={SPRINGS.elastic}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(0,0,0,0.15)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab3b2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "JOIN TODAY" (CTA, Mode B center-frame, slow-zoom 1.0→1.05)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });

  // Slow-zoom 1.0→1.05
  const slowZoom = interpolate(fl, [0, E - S], [1.0, 1.05], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab3c3");

  // Flame icon entrance
  const iconP = sp(fl, 4, FPS, SPRINGS.elastic);
  const iconOp = interpolate(iconP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const iconScale = interpolate(iconP, [0, 1], [0.5, 1]);

  // Accent scale-explode on TODAY
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${slowZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — gradient bg navy→blue (1/3 scenes only = ok per AB1 rule) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
        }} />
        <Ghost t="JOIN" f={fl} s="ab3g3" fs={300} x={-40} y={300} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.06)" sd="ab3d3" />
      </div>

      {/* Z2+Z3 — Mode B: center-frame text + inline flame icon */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Flame icon inline left (120px accent) */}
        <div style={{
          position: "absolute", left: 180, top: 750,
          transform: `scale(${iconScale})`, opacity: iconOp,
        }}>
          <FlameIcon size={120} />
        </div>

        {/* JOIN text — center-frame Mode B */}
        <div style={{ position: "absolute", left: 320, top: 770 }}>
          <SplitReveal text="JOIN" delay={8} fontSize={110} fontWeight={900}
            fontFamily={oswald} color={WHITE} springConfig={SPRINGS.slam}
            style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.4)" }} />
        </div>

        {/* TODAY in rounded container (border 3px ACCENT, borderRadius 24) */}
        <div style={{ position: "absolute", left: 320, top: 910 }}>
          <RoundedContainer frame={fl} delay={12}>
            <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
              <div style={{
                fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                opacity: acOp, textShadow: "4px 4px 0 rgba(0,0,0,0.3)",
              }}>
                TODAY
              </div>
            </ChromaticAberration>
          </RoundedContainer>
        </div>

        {/* CounterRoll 5000+ MEMBERS (AB1: min 96px, fills lower zone y=1200-1800) */}
        <div style={{ position: "absolute", left: 540 - 120, top: 1200, textAlign: "center" }}>
          <CounterRoll from={0} to={5000} delay={16} duration={24}
            fontSize={96} fontWeight={900} fontFamily={oswald} color={WHITE}
            suffix="+" style={{ letterSpacing: "-0.02em" }} />
          <div style={{
            fontFamily: inter, fontSize: 22, fontWeight: 700,
            color: WHITE, opacity: 0.6, marginTop: 4, letterSpacing: "0.12em",
          }}>
            MEMBERS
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
        <Bokeh f={fl} n={4} c="rgba(245,214,22,0.06)" sd="ab3b3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB3Fitness: React.FC = () => {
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
