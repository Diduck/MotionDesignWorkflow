/**
 * ClinicalScanIter6 — "Le café stimule ta dopamine pendant 45 minutes"
 * Clinical-scan template, iteration 6 — coffee/dopamine cycle theme
 * ALL ACCUMULATED FIXES + iter6 new fixes:
 * - contentOp 0.6, grid independent, ghost 0.10
 * - CharStagger for labels (confirmed iter3+)
 * - S1 hero = CONCRETE OBJECT (coffee cup, not abstraction)
 * - SVG lines ≥3px strokeWidth
 * - Lower-third filler every scene
 * - TEXT MARGINS: left≥120px, right≥120px, top≥200px, bottom≥200px
 * - FlowingCurves: opacity={0.5} strokeWidth={3.5}
 * - SVG heroes: minimum 600px visible
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, Typewriter, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const interIt = loadInter("italic", { weights: ["400", "600", "700", "900"], subsets: ["latin"] }).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const W = 1080;
const H = 1920;

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

const GridOverlay: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#96b4aa" />
      )),
    )}
  </svg>
);

// iter6 fix: opacity=0.5, strokeWidth=3.5 (was 0.35/2 = invisible)
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const bx = 220 + i * 280;
        return (
          <path
            key={i}
            d={`M${bx},0 C${bx + Math.sin(i * 2.2) * 200},480 ${bx - Math.sin(i * 2.2 + 1) * 190},960 ${bx + Math.sin(i * 2.2 + 2) * 170},1920`}
            fill="none"
            stroke={ACCENT}
            strokeWidth={3.5}
            opacity={0.5}
            strokeDasharray="800 400"
            strokeDashoffset={-offset + i * 230}
          />
        );
      })}
    </svg>
  );
};

const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left" ? { left: 60, top: 60 }
    : corner === "top-right" ? { right: 60, top: 60 } : { right: 60, bottom: 120 };
  return (
    <div style={{ position: "absolute", ...pos }}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35} fill="#2a2a2a" opacity={0.7} />
        ))}
      </svg>
    </div>
  );
};

const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circ, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={drawP} />
    </svg>
  );
};

const MintGlow: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const showP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: showP * (0.7 + Math.sin(frame * 0.13) * 0.15),
      transform: `scale(${showP * (1 + Math.sin(frame * 0.13) * 0.03)})`,
      pointerEvents: "none", mixBlendMode: "screen",
    }} />
  );
};

const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40} style={{
      position: "absolute", left: cx - r - 20, top: cy - r - 20,
      transform: `rotate(${frame * 0.5}deg)`, transformOrigin: "center", pointerEvents: "none",
    }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={2.5} strokeDasharray="16 12" opacity={drawP * 0.8} />
    </svg>
  );
};

// ─── COFFEE CUP HERO (700px) — CONCRETE OBJECT ──────────────────────────────
const CoffeeCupHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Steam animation
  const steamOff1 = (frame * 1.2) % 60;
  const steamOff2 = (frame * 1.0 + 20) % 60;
  const steamOff3 = (frame * 1.4 + 40) % 60;
  const steamOp1 = interpolate(steamOff1, [0, 20, 50, 60], [0, 0.6, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steamOp2 = interpolate(steamOff2, [0, 20, 50, 60], [0, 0.5, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steamOp3 = interpolate(steamOff3, [0, 20, 50, 60], [0, 0.55, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steamY1 = -steamOff1 * 1.5;
  const steamY2 = -steamOff2 * 1.5;
  const steamY3 = -steamOff3 * 1.5;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <linearGradient id="cupBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c8c8c8" />
            <stop offset="40%" stopColor="#a0a0a0" />
            <stop offset="100%" stopColor="#646464" />
          </linearGradient>
          <linearGradient id="cupHL" x1="0%" y1="0%" x2="60%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <linearGradient id="coffeeLevel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7a5230" />
            <stop offset="100%" stopColor="#4a2810" />
          </linearGradient>
          <radialGradient id="coffeeSurface" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#8b6040" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#5a3820" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#3a2010" />
          </radialGradient>
          <radialGradient id="cupHalo" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.06" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="cupShadow">
            <feDropShadow dx="0" dy="16" stdDeviation="24" floodColor="rgba(0,0,0,0.14)" />
          </filter>
          <filter id="steamBlur">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={350} cy={460} rx={200} ry={120} fill="url(#cupHalo)" />

        {/* Saucer */}
        <ellipse cx={350} cy={530} rx={200} ry={28} fill="url(#cupBody)" filter="url(#cupShadow)" opacity={0.9} />
        <ellipse cx={350} cy={525} rx={185} ry={20} fill="rgba(255,255,255,0.08)" />

        {/* Cup body — trapezoid shape */}
        <path d="M200 300 L230 520 L470 520 L500 300 Z" fill="url(#cupBody)" filter="url(#cupShadow)" />
        {/* Cup body highlight */}
        <path d="M205 305 L228 430 L300 430 L310 305 Z" fill="url(#cupHL)" opacity={0.6} />
        {/* Inner rim shadow */}
        <ellipse cx={350} cy={302} rx={150} ry={22} fill="#4a4a4a" opacity={0.3} />

        {/* Coffee surface inside cup */}
        <ellipse cx={350} cy={290} rx={148} ry={20} fill="url(#coffeeSurface)" />
        {/* Coffee surface sheen */}
        <ellipse cx={330} cy={286} rx={60} ry={8} fill="rgba(255,255,255,0.06)" />

        {/* Cup rim */}
        <path d="M198 298 Q350 278 502 298 Q350 318 198 298Z" fill="#b0b0b0" />

        {/* Handle */}
        <path d="M498 340 C570 340, 590 390, 590 410 C590 430, 570 470, 498 470" fill="none" stroke="#a0a0a0" strokeWidth={28} strokeLinecap="round" />
        <path d="M498 340 C555 340, 568 390, 568 410 C568 430, 556 470, 498 470" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={8} strokeLinecap="round" />

        {/* Steam plumes */}
        <g transform={`translate(290, 270)`} filter="url(#steamBlur)">
          <path
            d={`M0,${steamY1} C-15,${steamY1 - 20} 15,${steamY1 - 40} 0,${steamY1 - 60}`}
            fill="none" stroke="rgba(180,180,180,0.7)" strokeWidth={5} strokeLinecap="round"
            opacity={steamOp1}
          />
        </g>
        <g transform={`translate(350, 265)`} filter="url(#steamBlur)">
          <path
            d={`M0,${steamY2} C12,${steamY2 - 18} -12,${steamY2 - 38} 0,${steamY2 - 58}`}
            fill="none" stroke="rgba(180,180,180,0.65)" strokeWidth={5} strokeLinecap="round"
            opacity={steamOp2}
          />
        </g>
        <g transform={`translate(410, 270)`} filter="url(#steamBlur)">
          <path
            d={`M0,${steamY3} C-10,${steamY3 - 22} 14,${steamY3 - 42} 0,${steamY3 - 62}`}
            fill="none" stroke="rgba(180,180,180,0.6)" strokeWidth={4.5} strokeLinecap="round"
            opacity={steamOp3}
          />
        </g>

        {/* Accent dot — coffee stir mark */}
        <circle cx={350} cy={290} r={12} fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.35 + Math.sin(frame * 0.08) * 0.1} />

        {/* Label area on cup */}
        <text x={310} y={425} fontSize={26} fontFamily="sans-serif" fill="rgba(255,255,255,0.1)" fontWeight="bold" style={{ fontStyle: "italic" }}>café</text>
      </svg>
    </div>
  );
};

// ─── DOPAMINE CURVE HERO (650px) ─────────────────────────────────────────────
const DopamineCurveHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 3;
  // Signal dot travels along curve
  const signalT = (frame * 0.025) % 1;

  // Curve control points: rise to peak at 45min mark, then crash
  // viewBox 0 0 650 650
  // Axis: x from 60 to 590, y from 560 down to 80
  // Peak at x≈340 (45min), crash back to baseline
  const curvePoints = {
    startX: 60, startY: 460,    // baseline left
    cp1X: 180, cp1Y: 460,       // initial flat
    cp2X: 240, cp2Y: 120,       // rise
    peakX: 340, peakY: 100,     // peak = 45min
    cp3X: 420, cp3Y: 110,       // still high
    cp4X: 470, cp4Y: 500,       // crash
    endX: 590, endY: 480,       // post-crash baseline
  };

  // Parametric position along curve (simplified bezier)
  const t = signalT;
  // Split into two segments: rise (0→0.5) and crash (0.5→1)
  let dotX: number; let dotY: number;
  if (t < 0.5) {
    const t2 = t * 2;
    dotX = (1 - t2) * (1 - t2) * (1 - t2) * 60 + 3 * (1 - t2) * (1 - t2) * t2 * 200 + 3 * (1 - t2) * t2 * t2 * 300 + t2 * t2 * t2 * 340;
    dotY = (1 - t2) * (1 - t2) * (1 - t2) * 460 + 3 * (1 - t2) * (1 - t2) * t2 * 200 + 3 * (1 - t2) * t2 * t2 * 120 + t2 * t2 * t2 * 100;
  } else {
    const t2 = (t - 0.5) * 2;
    dotX = (1 - t2) * (1 - t2) * (1 - t2) * 340 + 3 * (1 - t2) * (1 - t2) * t2 * 420 + 3 * (1 - t2) * t2 * t2 * 500 + t2 * t2 * t2 * 590;
    dotY = (1 - t2) * (1 - t2) * (1 - t2) * 100 + 3 * (1 - t2) * (1 - t2) * t2 * 110 + 3 * (1 - t2) * t2 * t2 * 500 + t2 * t2 * t2 * 480;
  }

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="curveHalo" cx="52%" cy="40%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="curveShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="12" floodColor="rgba(0,0,0,0.1)" />
          </filter>
          <filter id="glowFilter">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={325} cy={300} rx={260} ry={230} fill="url(#curveHalo)" />

        {/* Grid lines (faint) */}
        {[1, 2, 3].map((i) => (
          <line key={`hg${i}`} x1={60} y1={460 - i * 120} x2={590} y2={460 - i * 120}
            stroke="#96b4aa" strokeWidth={0.8} opacity={0.3} strokeDasharray="6 6" />
        ))}
        {[1, 2, 3, 4].map((i) => (
          <line key={`vg${i}`} x1={60 + i * 130} y1={80} x2={60 + i * 130} y2={470}
            stroke="#96b4aa" strokeWidth={0.8} opacity={0.2} strokeDasharray="6 6" />
        ))}

        {/* Axes */}
        <line x1={60} y1={80} x2={60} y2={470} stroke={TX} strokeWidth={3} opacity={0.7} />
        <line x1={60} y1={460} x2={600} y2={460} stroke={TX} strokeWidth={3} opacity={0.7} />

        {/* Axis arrow heads */}
        <polygon points="60,76 55,88 65,88" fill={TX} opacity={0.7} />
        <polygon points="604,460 592,455 592,465" fill={TX} opacity={0.7} />

        {/* Y axis label */}
        <text x={20} y={200} fontSize={18} fontFamily="sans-serif" fill={TX} opacity={0.5}
          transform="rotate(-90, 20, 200)" style={{ fontStyle: "italic" }}>dopamine</text>

        {/* X axis labels */}
        <text x={320} y={490} fontSize={18} fontFamily="sans-serif" fill={ACCENT} opacity={0.7} fontWeight="bold">45min</text>
        <text x={555} y={490} fontSize={16} fontFamily="sans-serif" fill={TX} opacity={0.4}>temps</text>

        {/* 45min vertical marker */}
        <line x1={340} y1={100} x2={340} y2={460} stroke={ACCENT} strokeWidth={2} opacity={0.4} strokeDasharray="8 5" />

        {/* Main dopamine curve — rise and crash */}
        <path
          d="M60,460 C180,460 240,120 340,100 C420,110 470,500 590,480"
          fill="none" stroke="#909090" strokeWidth={4} opacity={0.5}
        />
        {/* Curve glow (accent color trace) */}
        <path
          d="M60,460 C180,460 240,120 340,100 C420,110 470,500 590,480"
          fill="none" stroke={ACCENT} strokeWidth={2.5} opacity={0.35}
          strokeDasharray="600 1000"
          strokeDashoffset={-interpolate(frame, [0, 48], [600, 0], { extrapolateRight: "clamp" })}
        />

        {/* Dashed circle at peak */}
        <circle cx={340} cy={100} r={50} fill="none" stroke={HIGHLIGHT} strokeWidth={2.5}
          strokeDasharray="10 7" opacity={0.5}
          transform={`rotate(${frame * 0.4}, 340, 100)`}
        />

        {/* Animated signal dot */}
        <circle cx={dotX} cy={dotY} r={10} fill={ACCENT} opacity={0.85} filter="url(#glowFilter)" />
        <circle cx={dotX} cy={dotY} r={5} fill="#fff" opacity={0.7} />

        {/* Peak label */}
        <text x={355} y={90} fontSize={16} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.8}>PEAK</text>

        {/* Crash label */}
        <text x={490} y={455} fontSize={16} fontFamily="sans-serif" fill={TX} opacity={0.5} style={{ fontStyle: "italic" }}>crash</text>
      </svg>
    </div>
  );
};

// ─── INFINITY LOOP HERO (600px) ───────────────────────────────────────────────
const InfinityLoopHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Dot cycling through infinity loop
  const t = (frame * 0.028) % 1;
  const angle = t * Math.PI * 2;
  // Infinity parametric: lemniscate of Bernoulli
  // Center at (300, 300), scale a=140
  const a = 140;
  const cx0 = 300; const cy0 = 300;
  const denom = 1 + Math.sin(angle) * Math.sin(angle);
  const dotX = cx0 + (a * Math.cos(angle)) / denom;
  const dotY = cy0 + (a * Math.sin(angle) * Math.cos(angle)) / denom;

  // Arrow tip positions (at 4 quadrant points)
  const arrowPositions = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((a2) => {
    const d2 = 1 + Math.sin(a2) * Math.sin(a2);
    return { x: cx0 + (a * Math.cos(a2)) / d2, y: cy0 + (a * Math.sin(a2) * Math.cos(a2)) / d2 };
  });

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="loopHalo" cx="50%" cy="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="loopGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="loopShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="rgba(0,0,0,0.12)" />
          </filter>
          <marker id="arrowEnd" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill={ACCENT} opacity={0.7} />
          </marker>
        </defs>

        {/* Halo */}
        <ellipse cx={300} cy={300} rx={220} ry={140} fill="url(#loopHalo)" />

        {/* Infinity symbol — outer glow trace */}
        {Array.from({ length: 200 }, (_, i) => {
          const ag = (i / 200) * Math.PI * 2;
          const dn = 1 + Math.sin(ag) * Math.sin(ag);
          const px = cx0 + (a * Math.cos(ag)) / dn;
          const py = cy0 + (a * Math.sin(ag) * Math.cos(ag)) / dn;
          const nextAg = ((i + 1) / 200) * Math.PI * 2;
          const dn2 = 1 + Math.sin(nextAg) * Math.sin(nextAg);
          const nx = cx0 + (a * Math.cos(nextAg)) / dn2;
          const ny = cy0 + (a * Math.sin(nextAg) * Math.cos(nextAg)) / dn2;
          // Proximity to current dot for highlight
          const dist = Math.sqrt((px - dotX) ** 2 + (py - dotY) ** 2);
          const highlight = dist < 40;
          return (
            <line key={i} x1={px} y1={py} x2={nx} y2={ny}
              stroke={highlight ? ACCENT : "#888888"}
              strokeWidth={highlight ? 5 : 3.5}
              opacity={highlight ? 0.8 : 0.55}
            />
          );
        })}

        {/* Arrow markers at key points */}
        {arrowPositions.slice(0, 2).map((p, i) => {
          const nextA = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5][i] + 0.2;
          const dn2 = 1 + Math.sin(nextA) * Math.sin(nextA);
          const nx = cx0 + (a * Math.cos(nextA)) / dn2;
          const ny = cy0 + (a * Math.sin(nextA) * Math.cos(nextA)) / dn2;
          const ang = Math.atan2(ny - p.y, nx - p.x) * (180 / Math.PI);
          return (
            <polygon key={i}
              points={`0,-6 12,0 0,6`}
              fill={ACCENT}
              opacity={0.65}
              transform={`translate(${p.x}, ${p.y}) rotate(${ang})`}
            />
          );
        })}

        {/* Animated dot with glow */}
        <circle cx={dotX} cy={dotY} r={14} fill={ACCENT} opacity={0.9} filter="url(#loopGlow)" />
        <circle cx={dotX} cy={dotY} r={7} fill="#fff" opacity={0.75} />

        {/* Center crosshair */}
        <line x1={280} y1={300} x2={320} y2={300} stroke={TX} strokeWidth={2} opacity={0.25} />
        <line x1={300} y1={280} x2={300} y2={320} stroke={TX} strokeWidth={2} opacity={0.25} />

        {/* "∞" text label (subtle, below) */}
        <text x={275} y={380} fontSize={22} fontFamily="sans-serif" fill={ACCENT} opacity={0.3} style={{ fontStyle: "italic" }}>boucle</text>
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i6c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + openX + eP * 300;
  const camY = cam.wY + eP * -200;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eP * 12);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-(camX + skX)}px, ${-(camY + skY)}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CAFÉ" f={fl} s="i6g1" fs={380} x={180} y={260} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i6d1" />
        </div>
        {/* Z2 — Hero (center x=540, y=600) — iter6 fix: hero ≥600px visible, position with margins */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <CoffeeCupHero frame={fl} x={540} y={600} size={700} />
        </div>
        {/* Z3 — Text (anchored) — iter6 fix: left≥120, top≥200, right≥120 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "45MIN" — left:120, top:1000 */}
          <div style={{ position: "absolute", left: 120, top: 1000, right: 120 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 140, fontWeight: 900, fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`,
                }}>45MIN</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle "de dopamine." */}
          <div style={{ position: "absolute", left: 120, top: 1170 }}>
            <Typewriter text="de dopamine." delay={10} speed={1.5} fontSize={30} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 1680, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <Barcode corner="top-right" />
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i6b1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i6c2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const zoom = interpolate(fl, [0, END - START], [1.0, 1.04], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + eP * -350;
  const camY = cam.wY + eP * 200;
  const camZ = cam.wZ * openScale * zoom;
  const camB = Math.max(openBlur, eP * 12);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CRASH" f={fl} s="i6g2" fs={350} x={-20} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i6d2" />
        </div>
        {/* Z2 — Hero (right x=720, y=600) — 650px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={720} cy={600} r={110} frame={fl} delay={4} />
          <DopamineCurveHero frame={fl} x={720} y={600} size={650} />
          <DashedCircle cx={720} cy={600} r={130} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text (left, top=400 ≥200 margin) — iter6 fix: left:120, right:120 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Label "dopamine" via CharStagger */}
          <div style={{ position: "absolute", left: 120, top: 400 }}>
            <CharStagger text="dopamine" delay={3} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {/* Bullets */}
          {[
            { text: "> stimulation", delay: 10 },
            { text: "> crash rapide", delay: 22 },
            { text: "> boucle répétée", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 120, top: 510 + i * 60 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={30} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 120, top: 1680, display: "flex", gap: 16 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{
                width: i === 2 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 2 ? ACCENT : TX, opacity: i === 2 ? 0.5 : 0.15,
              }} />
            ))}
          </div>
          <Barcode corner="top-left" />
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i6b2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i6c3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = cam.wX + openX + skX;
  const camY = cam.wY + skY;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glitchOp = interpolate(fl, [END - START - 8, END - START], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="LOOP" f={fl} s="i6g3" fs={350} x={-30} y={600} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i6d3" />
        </div>
        {/* Z2 — Hero (bottom-center x=540, y=1200) — 600px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <InfinityLoopHero frame={fl} x={540} y={1200} size={600} />
          <DashedArc cx={540} cy={1100} r={140} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text (top area, left:120, top:300) — iter6 fix: margins respected */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "BOUCLE" via TextScramble — top:300 ≥200 */}
          <div style={{ position: "absolute", left: 120, top: 300, right: 120 }}>
            <TextScramble text="BOUCLE" delay={4} duration={18} fontSize={120} fontWeight={900}
              fontFamily={interIt} color={ACCENT} scrambleColor={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Subtitle "infinie." */}
          <div style={{ position: "absolute", left: 120, top: 460 }}>
            <Typewriter text="infinie." delay={14} speed={1.5} fontSize={30} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 1680, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <Barcode corner="bottom-right" />
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i6b3" />
        </div>
      </div>
      {glitchOp > 0.01 && (
        <div style={{
          position: "absolute", inset: 0,
          background: "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(46,232,165,0.03) 4px, rgba(46,232,165,0.03) 6px)",
          opacity: glitchOp, pointerEvents: "none",
        }} />
      )}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

export const ClinicalScanIter6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
