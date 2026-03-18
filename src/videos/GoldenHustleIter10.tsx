/**
 * GoldenHustleIter10 — "Les champignons communiquent par impulsions electriques souterraines"
 * Golden Hustle iteration 10/10 (FINAL) — mycelium/reseau/communication
 *
 * SAFE MARGINS 10%: left>=130, right>=108, top>=192, bottom>=192
 * SVG heroes UNIQUE per scene (Mushroom+mycelium, NeuralNetwork, TreeOfConnections)
 * Blob opacity 0.85 (semi-transparent)
 * Frame 0 hero visible 0.4+, contentOp=0.8
 * Camera blur MAX 2px
 * Accent entrances VARIED: TextScramble (S1), scale-explode (S2), SplitReveal (S3)
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { TextScramble, SplitReveal, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const W = 1080;
const H = 1920;
// 10% safe margins (left boosted to 130 for wander compensation)
const SL = 130;
const SR = 108;
const ST = 192;
const SB = 192;

// Local Ghost with fontFamily support (worktree effects.tsx doesn't have it)
const GhostText: React.FC<{
  t: string; f: number; s: string;
  fs?: number; x?: number; y?: number; r?: number; c?: string;
  fontFam?: string;
}> = ({ t, f, s, fs = 300, x = -80, y = 400, r = -3, c = "rgba(255,255,255,0.06)", fontFam = inter }) => (
  <div style={{
    position: "absolute",
    left: x + f * 0.15 + noise2D(s, f * 0.004, 0) * 4,
    top: y + f * 0.08,
    fontSize: fs, fontFamily: fontFam, fontWeight: 900, color: c,
    transform: `rotate(${r}deg) scale(${1 + Math.sin(f * 0.03) * 0.008})`,
    whiteSpace: "nowrap", pointerEvents: "none", lineHeight: 0.85,
  }}>
    {t}
  </div>
);

// =============================================================================
// SVG - MUSHROOM WITH UNDERGROUND MYCELIUM THREADS (UNIQUE to S1)
// Gold neon network roots, ~950px hero
// =============================================================================
const MushroomMyceliumSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;
  const groundY = size * 0.42;

  // Mushroom cap — organic dome with noise
  const capPts = 24;
  const capPath = Array.from({ length: capPts + 1 }, (_, i) => {
    const t = i / capPts;
    const angle = Math.PI + t * Math.PI; // half arc top
    const rx = size * 0.18;
    const ry = size * 0.12;
    const n = noise2D("mcap", i * 0.5, frame * 0.012) * 8;
    const px = cx + Math.cos(angle) * (rx + n);
    const py = groundY - size * 0.1 + Math.sin(angle) * ry + n * 0.5;
    return `${i === 0 ? "M" : "L"} ${px} ${py}`;
  }).join(" ");

  // Stem
  const stemW = size * 0.04;
  const stemH = size * 0.12;

  // Mycelium threads (underground network)
  const threads = [
    { x1: cx, y1: groundY + stemH * 0.6, x2: cx - size * 0.3, y2: size * 0.72, cp1x: cx - size * 0.1, cp1y: size * 0.55, cp2x: cx - size * 0.25, cp2y: size * 0.62 },
    { x1: cx, y1: groundY + stemH * 0.6, x2: cx + size * 0.35, y2: size * 0.68, cp1x: cx + size * 0.12, cp1y: size * 0.52, cp2x: cx + size * 0.28, cp2y: size * 0.6 },
    { x1: cx, y1: groundY + stemH * 0.8, x2: cx - size * 0.38, y2: size * 0.85, cp1x: cx - size * 0.15, cp1y: size * 0.65, cp2x: cx - size * 0.3, cp2y: size * 0.78 },
    { x1: cx, y1: groundY + stemH * 0.8, x2: cx + size * 0.32, y2: size * 0.88, cp1x: cx + size * 0.08, cp1y: size * 0.68, cp2x: cx + size * 0.22, cp2y: size * 0.82 },
    { x1: cx - size * 0.3, y1: size * 0.72, x2: cx - size * 0.42, y2: size * 0.92, cp1x: cx - size * 0.35, cp1y: size * 0.78, cp2x: cx - size * 0.4, cp2y: size * 0.85 },
    { x1: cx + size * 0.35, y1: size * 0.68, x2: cx + size * 0.44, y2: size * 0.9, cp1x: cx + size * 0.38, cp1y: size * 0.74, cp2x: cx + size * 0.42, cp2y: size * 0.83 },
    { x1: cx - size * 0.15, y1: size * 0.55, x2: cx - size * 0.35, y2: size * 0.58, cp1x: cx - size * 0.22, cp1y: size * 0.5, cp2x: cx - size * 0.3, cp2y: size * 0.52 },
    { x1: cx + size * 0.12, y1: size * 0.52, x2: cx + size * 0.4, y2: size * 0.55, cp1x: cx + size * 0.22, cp1y: size * 0.48, cp2x: cx + size * 0.34, cp2y: size * 0.5 },
  ];

  // Pulse nodes on threads
  const nodes = [
    { x: cx - size * 0.18, y: size * 0.58 },
    { x: cx + size * 0.2, y: size * 0.56 },
    { x: cx - size * 0.32, y: size * 0.74 },
    { x: cx + size * 0.3, y: size * 0.72 },
    { x: cx - size * 0.38, y: size * 0.87 },
    { x: cx + size * 0.38, y: size * 0.84 },
    { x: cx, y: size * 0.48 },
    { x: cx - size * 0.1, y: size * 0.62 },
    { x: cx + size * 0.15, y: size * 0.64 },
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="myc-glow10"><feGaussianBlur stdDeviation="8" /></filter>
        <radialGradient id="myc-halo10">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="ground-grad10" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BG_BOTTOM} stopOpacity="0.3" />
          <stop offset="100%" stopColor={BG_BOTTOM} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Halo behind mushroom */}
      <circle cx={cx} cy={groundY - size * 0.05} r={size * 0.28} fill="url(#myc-halo10)" />

      {/* Underground zone */}
      <rect x={0} y={groundY} width={size} height={size - groundY} fill="url(#ground-grad10)" opacity={0.4} />
      <line x1={0} y1={groundY} x2={size} y2={groundY} stroke={NEON} strokeWidth={1} opacity={0.15} />

      {/* Mycelium threads */}
      {threads.map((t, i) => {
        const pulsePos = (frame * 0.03 + i * 0.4) % 1;
        const dashOff = (1 - pulsePos) * 200;
        return (
          <g key={`th${i}`}>
            <path
              d={`M ${t.x1} ${t.y1} C ${t.cp1x} ${t.cp1y} ${t.cp2x} ${t.cp2y} ${t.x2} ${t.y2}`}
              fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.35}
            />
            <path
              d={`M ${t.x1} ${t.y1} C ${t.cp1x} ${t.cp1y} ${t.cp2x} ${t.cp2y} ${t.x2} ${t.y2}`}
              fill="none" stroke={NEON} strokeWidth={3}
              filter="url(#myc-glow10)" opacity={0.15}
            />
            {/* Animated pulse along thread */}
            <path
              d={`M ${t.x1} ${t.y1} C ${t.cp1x} ${t.cp1y} ${t.cp2x} ${t.cp2y} ${t.x2} ${t.y2}`}
              fill="none" stroke={NEON} strokeWidth={2.5}
              strokeDasharray="8 192" strokeDashoffset={dashOff}
              opacity={0.7}
            />
          </g>
        );
      })}

      {/* Pulse nodes */}
      {nodes.map((n, i) => {
        const pulseOp = 0.3 + Math.sin(frame * 0.1 + i * 1.1) * 0.3;
        const pulseR = 4 + Math.sin(frame * 0.08 + i * 0.7) * 2;
        return (
          <g key={`nd${i}`}>
            <circle cx={n.x} cy={n.y} r={pulseR + 6} fill={NEON} opacity={pulseOp * 0.15} />
            <circle cx={n.x} cy={n.y} r={pulseR} fill={NEON} opacity={pulseOp} />
          </g>
        );
      })}

      {/* Mushroom stem */}
      <rect x={cx - stemW / 2} y={groundY - size * 0.01} width={stemW} height={stemH}
        fill="#0a0804" stroke={NEON} strokeWidth={1.5} rx={stemW * 0.3} />

      {/* Mushroom cap */}
      <path d={capPath + " Z"} fill="#0a0804" stroke={NEON} strokeWidth={2.5} />
      <path d={capPath + " Z"} fill="none" stroke={NEON} strokeWidth={4}
        filter="url(#myc-glow10)" opacity={0.25} />

      {/* Cap gills */}
      {Array.from({ length: 7 }, (_, i) => {
        const t = (i + 1) / 8;
        const gx = cx - size * 0.14 + t * size * 0.28;
        return (
          <line key={`g${i}`} x1={gx} y1={groundY - size * 0.03} x2={gx + (t - 0.5) * 4}
            y2={groundY - size * 0.09} stroke={NEON} strokeWidth={0.8} opacity={0.2} />
        );
      })}

      {/* Small secondary mushroom */}
      <rect x={cx + size * 0.15} y={groundY + 2} width={size * 0.02} height={size * 0.06}
        fill="#0a0804" stroke={NEON} strokeWidth={1} rx={4} />
      <ellipse cx={cx + size * 0.16} cy={groundY + 2} rx={size * 0.04} ry={size * 0.025}
        fill="#0a0804" stroke={NEON} strokeWidth={1.5} />

      {/* Outer deco ring */}
      <circle cx={cx} cy={size * 0.55} r={size * 0.44} fill="none"
        stroke={NEON} strokeWidth={0.6} opacity={0.08} strokeDasharray="4 12" />
    </svg>
  );
};

// =============================================================================
// SVG - NEURAL-LIKE NETWORK WEB (UNIQUE to S2)
// Nodes connected by glowing lines, data pulses
// =============================================================================
const NeuralNetworkSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;

  // Generate nodes in a structured but organic layout
  const nodePositions = [
    { x: cx, y: cy, r: 10, main: true },
    { x: cx - size * 0.22, y: cy - size * 0.18, r: 7, main: false },
    { x: cx + size * 0.25, y: cy - size * 0.15, r: 8, main: false },
    { x: cx - size * 0.3, y: cy + size * 0.1, r: 6, main: false },
    { x: cx + size * 0.28, y: cy + size * 0.12, r: 7, main: false },
    { x: cx - size * 0.1, y: cy - size * 0.32, r: 5, main: false },
    { x: cx + size * 0.12, y: cy + size * 0.28, r: 6, main: false },
    { x: cx - size * 0.35, y: cy - size * 0.05, r: 5, main: false },
    { x: cx + size * 0.35, y: cy + size * 0.02, r: 5, main: false },
    { x: cx + size * 0.05, y: cy - size * 0.25, r: 6, main: false },
    { x: cx - size * 0.15, y: cy + size * 0.25, r: 5, main: false },
    { x: cx + size * 0.2, y: cy - size * 0.3, r: 4, main: false },
    { x: cx - size * 0.25, y: cy + size * 0.28, r: 4, main: false },
    { x: cx + size * 0.38, y: cy - size * 0.2, r: 4, main: false },
    { x: cx - size * 0.38, y: cy + size * 0.22, r: 4, main: false },
  ].map((n, i) => ({
    ...n,
    x: n.x + noise2D(`nn${i}`, frame * 0.006, 0) * 4,
    y: n.y + noise2D(`nn${i}`, 0, frame * 0.006) * 4,
  }));

  // Generate connections
  const connections: Array<{ from: number; to: number }> = [
    { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 }, { from: 0, to: 4 },
    { from: 1, to: 5 }, { from: 1, to: 7 }, { from: 2, to: 9 }, { from: 2, to: 13 },
    { from: 3, to: 10 }, { from: 3, to: 14 }, { from: 4, to: 6 }, { from: 4, to: 8 },
    { from: 5, to: 9 }, { from: 5, to: 11 }, { from: 6, to: 10 }, { from: 6, to: 12 },
    { from: 7, to: 14 }, { from: 8, to: 13 }, { from: 9, to: 11 }, { from: 10, to: 12 },
    { from: 1, to: 2 }, { from: 3, to: 4 }, { from: 7, to: 3 }, { from: 8, to: 4 },
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="nn-glow10"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="nn-halo10">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.1" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Background halo */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#nn-halo10)" />

      {/* Connections */}
      {connections.map((c, i) => {
        const from = nodePositions[c.from];
        const to = nodePositions[c.to];
        const pulsePhase = (frame * 0.04 + i * 0.3) % 1;
        const dashOff = (1 - pulsePhase) * 150;
        return (
          <g key={`c${i}`}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              stroke={NEON} strokeWidth={1} opacity={0.2} />
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              stroke={NEON} strokeWidth={2} filter="url(#nn-glow10)" opacity={0.08} />
            {/* Data pulse */}
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              stroke={NEON} strokeWidth={2}
              strokeDasharray="6 144" strokeDashoffset={dashOff}
              opacity={0.6} />
          </g>
        );
      })}

      {/* Nodes */}
      {nodePositions.map((n, i) => {
        const pulseOp = 0.4 + Math.sin(frame * 0.09 + i * 0.8) * 0.25;
        const pulseR = n.r + Math.sin(frame * 0.07 + i * 0.5) * 2;
        return (
          <g key={`n${i}`}>
            <circle cx={n.x} cy={n.y} r={pulseR + 8} fill={NEON} opacity={pulseOp * 0.1} />
            <circle cx={n.x} cy={n.y} r={pulseR} fill={n.main ? NEON : "#0a0804"}
              stroke={NEON} strokeWidth={n.main ? 0 : 2} opacity={n.main ? pulseOp : 0.7} />
            {n.main && (
              <circle cx={n.x} cy={n.y} r={pulseR + 4}
                fill="none" stroke={NEON} strokeWidth={1.5} opacity={pulseOp * 0.3} />
            )}
          </g>
        );
      })}

      {/* Outer deco ring */}
      <circle cx={cx} cy={cy} r={size * 0.43} fill="none"
        stroke={NEON} strokeWidth={0.7} opacity={0.08} strokeDasharray="5 10" />
    </svg>
  );
};

// =============================================================================
// SVG - TREE OF CONNECTIONS (UNIQUE to S3)
// Organic branching structure, bio-internet metaphor
// =============================================================================
const TreeOfConnectionsSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const trunkBottom = size * 0.88;
  const trunkTop = size * 0.38;
  const breathe = Math.sin(frame * 0.035) * 3;

  // Main trunk
  const trunkPath = `M ${cx - 8} ${trunkBottom} C ${cx - 12} ${size * 0.65} ${cx + 8} ${size * 0.52} ${cx} ${trunkTop + breathe}`;

  // Branches — each is a cubic bezier going outward
  const branches = [
    // Left branches
    { from: { x: cx - 4, y: size * 0.52 }, cp1: { x: cx - size * 0.08, y: size * 0.48 }, cp2: { x: cx - size * 0.18, y: size * 0.38 }, to: { x: cx - size * 0.25, y: size * 0.32 + breathe } },
    { from: { x: cx - 6, y: size * 0.6 }, cp1: { x: cx - size * 0.12, y: size * 0.56 }, cp2: { x: cx - size * 0.22, y: size * 0.5 }, to: { x: cx - size * 0.32, y: size * 0.44 + breathe * 0.5 } },
    { from: { x: cx - 2, y: size * 0.45 }, cp1: { x: cx - size * 0.06, y: size * 0.38 }, cp2: { x: cx - size * 0.14, y: size * 0.28 }, to: { x: cx - size * 0.18, y: size * 0.2 + breathe * 1.2 } },
    // Right branches
    { from: { x: cx + 4, y: size * 0.5 }, cp1: { x: cx + size * 0.1, y: size * 0.46 }, cp2: { x: cx + size * 0.2, y: size * 0.36 }, to: { x: cx + size * 0.28, y: size * 0.3 + breathe } },
    { from: { x: cx + 6, y: size * 0.58 }, cp1: { x: cx + size * 0.1, y: size * 0.54 }, cp2: { x: cx + size * 0.2, y: size * 0.48 }, to: { x: cx + size * 0.3, y: size * 0.42 + breathe * 0.7 } },
    { from: { x: cx + 2, y: size * 0.43 }, cp1: { x: cx + size * 0.08, y: size * 0.36 }, cp2: { x: cx + size * 0.15, y: size * 0.25 }, to: { x: cx + size * 0.2, y: size * 0.18 + breathe * 1.3 } },
    // Sub-branches
    { from: { x: cx - size * 0.25, y: size * 0.32 }, cp1: { x: cx - size * 0.3, y: size * 0.28 }, cp2: { x: cx - size * 0.36, y: size * 0.24 }, to: { x: cx - size * 0.38, y: size * 0.2 + breathe } },
    { from: { x: cx + size * 0.28, y: size * 0.3 }, cp1: { x: cx + size * 0.33, y: size * 0.25 }, cp2: { x: cx + size * 0.38, y: size * 0.2 }, to: { x: cx + size * 0.4, y: size * 0.16 + breathe } },
  ];

  // Data nodes at branch endpoints
  const dataNodes = [
    { x: cx - size * 0.25, y: size * 0.32, r: 7 },
    { x: cx - size * 0.32, y: size * 0.44, r: 6 },
    { x: cx - size * 0.18, y: size * 0.2, r: 5 },
    { x: cx + size * 0.28, y: size * 0.3, r: 7 },
    { x: cx + size * 0.3, y: size * 0.42, r: 6 },
    { x: cx + size * 0.2, y: size * 0.18, r: 5 },
    { x: cx - size * 0.38, y: size * 0.2, r: 4 },
    { x: cx + size * 0.4, y: size * 0.16, r: 4 },
    { x: cx, y: trunkTop, r: 9 }, // crown node
  ];

  // Roots below
  const roots = [
    `M ${cx - 8} ${trunkBottom} C ${cx - 20} ${size * 0.92} ${cx - size * 0.15} ${size * 0.95} ${cx - size * 0.22} ${size * 0.97}`,
    `M ${cx + 8} ${trunkBottom} C ${cx + 15} ${size * 0.91} ${cx + size * 0.12} ${size * 0.94} ${cx + size * 0.2} ${size * 0.96}`,
    `M ${cx} ${trunkBottom} C ${cx - 5} ${size * 0.93} ${cx - size * 0.08} ${size * 0.96} ${cx - size * 0.12} ${size * 0.99}`,
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="tree-glow10"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="tree-halo10" cx="50%" cy="35%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.15" />
          <stop offset="70%" stopColor={NEON} stopOpacity="0.03" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Background halo */}
      <ellipse cx={cx} cy={size * 0.4} rx={size * 0.42} ry={size * 0.35} fill="url(#tree-halo10)" />

      {/* Roots (underground) */}
      {roots.map((rd, i) => (
        <g key={`root${i}`}>
          <path d={rd} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.2} />
          <path d={rd} fill="none" stroke={NEON} strokeWidth={3} filter="url(#tree-glow10)" opacity={0.08} />
        </g>
      ))}

      {/* Trunk */}
      <path d={trunkPath} fill="none" stroke={NEON} strokeWidth={4} opacity={0.5} />
      <path d={trunkPath} fill="none" stroke={NEON} strokeWidth={8} filter="url(#tree-glow10)" opacity={0.15} />

      {/* Branches */}
      {branches.map((b, i) => {
        const pulsePhase = (frame * 0.025 + i * 0.35) % 1;
        const dashOff = (1 - pulsePhase) * 180;
        return (
          <g key={`br${i}`}>
            <path d={`M ${b.from.x} ${b.from.y} C ${b.cp1.x} ${b.cp1.y} ${b.cp2.x} ${b.cp2.y} ${b.to.x} ${b.to.y}`}
              fill="none" stroke={NEON} strokeWidth={2} opacity={0.3} />
            <path d={`M ${b.from.x} ${b.from.y} C ${b.cp1.x} ${b.cp1.y} ${b.cp2.x} ${b.cp2.y} ${b.to.x} ${b.to.y}`}
              fill="none" stroke={NEON} strokeWidth={4} filter="url(#tree-glow10)" opacity={0.1} />
            {/* Data pulse */}
            <path d={`M ${b.from.x} ${b.from.y} C ${b.cp1.x} ${b.cp1.y} ${b.cp2.x} ${b.cp2.y} ${b.to.x} ${b.to.y}`}
              fill="none" stroke={NEON} strokeWidth={2.5}
              strokeDasharray="6 174" strokeDashoffset={dashOff}
              opacity={0.6} />
          </g>
        );
      })}

      {/* Data nodes */}
      {dataNodes.map((n, i) => {
        const p = 0.35 + Math.sin(frame * 0.08 + i * 0.9) * 0.3;
        const pr = n.r + Math.sin(frame * 0.06 + i * 0.6) * 1.5;
        return (
          <g key={`dn${i}`}>
            <circle cx={n.x} cy={n.y + (i === 8 ? breathe : 0)} r={pr + 6} fill={NEON} opacity={p * 0.12} />
            <circle cx={n.x} cy={n.y + (i === 8 ? breathe : 0)} r={pr}
              fill={i === 8 ? NEON : "#0a0804"} stroke={NEON}
              strokeWidth={i === 8 ? 0 : 1.5} opacity={i === 8 ? p : 0.6} />
          </g>
        );
      })}

      {/* Outer deco ring */}
      <ellipse cx={cx} cy={size * 0.45} rx={size * 0.44} ry={size * 0.46} fill="none"
        stroke={NEON} strokeWidth={0.6} opacity={0.06} strokeDasharray="4 14" />
    </svg>
  );
};

// =============================================================================
// BLOB TRANSITION - semi-transparent (0.85)
// =============================================================================
const BlobTransition: React.FC<{
  frame: number; startFrame: number; duration: number;
  fromDirection?: "left" | "right" | "top";
}> = ({ frame, startFrame, duration, fromDirection = "left" }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;
  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);
  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut })
    : fl <= holdEnd ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  if (coverage < 0.01) return null;
  const ox = fromDirection === "left" ? -300 : fromDirection === "right" ? 300 : 0;
  const oy = fromDirection === "top" ? -400 : 0;
  const bx = 540 + ox * (1 - coverage);
  const by = 960 + oy * (1 - coverage);
  const baseR = 1400 * coverage;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const n = noise2D("b10", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf10"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf10)" opacity={0.5} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 1 - Mushroom+mycelium CENTER-DOMINANT + TextScramble "IMPULSIONS"
// S1(0-84)
// =============================================================================
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Wander
  const wX = noise2D("g10s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g10s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g10s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — zoom-out reveal
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  // Camera exit
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -250;
  const eYv = eP * -150;
  const eS = 1 + eP * 0.1;
  const eRot = eP * -1.5;
  const eB = eP * 18;

  // Screen shake on impact
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.35 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Hero entrance
  const heroP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const heroScale = interpolate(heroP, [0, 1], [0.92, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "CHAMPIGNONS" small text
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1y = interpolate(t1, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });

  // "IMPULSIONS" accent — TextScramble (varied entrance S1)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 180, damping: 16, mass: 1 });
  const accentOp = interpolate(accentP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.15, 0.5, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <GhostText t="MYCEL" f={fl} s="g10g1" fs={380} x={-80} y={280} r={-4} c="rgba(244,212,66,0.04)" fontFam={bebas} />
        </div>
        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>
        {/* Z2 — Hero CENTER-DOMINANT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g10d1" />
          <div style={{
            position: "absolute", left: (W - 950) / 2, top: 350,
            transform: `scale(${heroScale})`, opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <MushroomMyceliumSVG frame={fl} size={950} />
          </div>
        </div>

        {/* Text scrim — upper half for white text */}
        <div style={{
          position: "absolute", left: 0, top: ST, width: W, height: 550,
          background: "linear-gradient(180deg, rgba(10,8,0,0.25) 0%, rgba(10,8,0,0.15) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "CHAMPIGNONS" — TX_WHITE in upper half */}
          <div style={{
            position: "absolute", top: ST + 60, left: SL, right: SR, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 46, color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.6)",
            }}>
              CHAMPIGNONS COMMUNIQUENT
            </span>
          </div>
          {/* "IMPULSIONS" — TextScramble accent in upper half */}
          <div style={{
            position: "absolute", top: ST + 140, left: SL, right: SR, textAlign: "center",
            opacity: accentOp,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <TextScramble
                text="IMPULSIONS"
                delay={IMPACT}
                duration={18}
                fontSize={110}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_WHITE}
                scrambleColor="rgba(255,228,77,0.6)"
                style={{
                  textShadow: `0 0 50px ${NEON}50, 0 0 100px ${NEON}25, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em", textAlign: "center",
                }}
              />
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g10bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 2 - NeuralNetwork LEFT + text RIGHT | scale-explode "RESEAU"
// S2(76-170)
// =============================================================================
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76;
  const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g10s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g10s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g10s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — lateral swing from left
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  // Camera exit
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 200;
  const eB = eP * 14;
  const eS = 1 + eP * 0.08;
  const exitOp = interpolate(eP, [0, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Screen shake
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Hero entrance — from left with rotation
  const heroP = sp(fl, 2, fps, { stiffness: 100, damping: 18, mass: 0.8 });
  const heroScale = interpolate(heroP, [0, 1], [0.75, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.1], [0.5, 1], { extrapolateRight: "clamp" });
  const heroRot = interpolate(heroP, [0, 1], [-15, 0]);
  const heroX = interpolate(heroP, [0, 1], [-100, 0], { extrapolateRight: "clamp", easing: eOut });

  // "MYCELIEN" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1y = interpolate(t1, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });

  // "RESEAU" — scale-explode accent (varied entrance S2)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <GhostText t="NET" f={fl} s="g10g2" fs={350} x={-60} y={220} r={-3} c="rgba(244,212,66,0.04)" fontFam={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>
        {/* Z2 — Neural network hero LEFT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={NEON} sp={0.3} sd="g10d2" />
          <div style={{
            position: "absolute", left: -20 + heroX, top: 350,
            transform: `scale(${heroScale}) rotate(${heroRot}deg)`, opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <NeuralNetworkSVG frame={fl} size={920} />
          </div>
        </div>

        {/* Text scrim — right side for text */}
        <div style={{
          position: "absolute", left: 500, top: ST, width: W - 500, height: 650,
          background: "linear-gradient(270deg, rgba(10,8,0,0.55) 0%, rgba(10,8,0,0.4) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text RIGHT (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "MYCELIEN" — TX_WHITE in upper half */}
          <div style={{
            position: "absolute", top: ST + 80, left: 540, right: SR,
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 44, color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.6)",
            }}>
              MYCELIEN
            </span>
          </div>
          {/* "RESEAU" — scale-explode accent */}
          <div style={{ position: "absolute", top: ST + 160, left: 520, right: SR }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 130,
                  color: colorFlash < 1 ? TX_WHITE : TX_WHITE,
                  textShadow: `0 0 50px ${NEON}50, 0 0 100px ${NEON}25, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>RESEAU</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g10bk2" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 3 - TreeOfConnections BG fullbleed + text center-stacked + SplitReveal "INTERNET"
// S3(162-240)
// =============================================================================
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g10s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g10s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g10s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — drop-in from top
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.18, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  // Camera exit — fade out
  const eP = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.06;
  const eB = eP * 10;
  const exitOp = 1 - eP;

  // Screen shake
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.25 + openX + skX;
  const camY = wY + fl * 0.12 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Tree BG — fullbleed low opacity
  const treeBgOp = interpolate(fl, [0, 10], [0.12, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "BIOLOGIQUE" text
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "INTERNET" — SplitReveal accent (varied entrance S3)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });

  // Expanding ring on impact
  const ringP = interpolate(fl, [IMPACT, IMPACT + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringR = ringP * 400;
  const ringOp = interpolate(ringP, [0, 0.2, 1], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Tree as BG fullbleed (low opacity) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <GhostText t="BIO" f={fl} s="g10g3" fs={400} x={-100} y={200} r={-5} c="rgba(244,212,66,0.04)" fontFam={bebas} />
          <div style={{ position: "absolute", left: (W - 950) / 2, top: 200, opacity: treeBgOp }}>
            <TreeOfConnectionsSVG frame={fl} size={950} />
          </div>
        </div>
        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>
        {/* Z2 — Dots + expanding ring */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={22} c={NEON} sp={0.3} sd="g10d3" />
          {/* Expanding ring on accent impact */}
          {ringOp > 0.01 && (
            <div style={{
              position: "absolute", left: W / 2 - ringR, top: 960 - ringR,
              width: ringR * 2, height: ringR * 2, borderRadius: "50%",
              border: `2px solid ${NEON}`, opacity: ringOp,
              boxShadow: `0 0 20px ${NEON}40`,
            }} />
          )}
        </div>

        {/* Text scrim — center band for dark zone */}
        <div style={{
          position: "absolute", left: 0, top: 750, width: W, height: 700,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 20%, rgba(10,8,0,0.65) 80%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text CENTER-STACKED */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "BIOLOGIQUE" — TX_WHITE upper half */}
          <div style={{
            position: "absolute", top: 880, left: SL, right: SR, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.6)",
            }}>
              INTERNET BIOLOGIQUE
            </span>
          </div>
          {/* "INTERNET" — SplitReveal accent in dark lower zone */}
          <div style={{ position: "absolute", top: 980, left: SL, right: SR, textAlign: "center", display: "flex", justifyContent: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ opacity: accentOp }}>
                <SplitReveal
                  text="SOUTERRAIN"
                  delay={IMPACT}
                  fontSize={140}
                  fontWeight={400}
                  fontFamily={bebas}
                  color={TX_PRIMARY}
                  axis="horizontal"
                  distance={50}
                  springConfig={{ stiffness: 200, damping: 14, mass: 1 }}
                  style={{
                    textShadow: `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30, 0 4px 24px rgba(0,0,0,0.9)`,
                    letterSpacing: "-0.01em",
                  }}
                />
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={7} c={NEON} sd="g10bk3" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN EXPORT
// =============================================================================
export const GoldenHustleIter10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={18} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={158} duration={16} fromDirection="top" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
