/**
 * ClinicalScanIter2 — "Les abeilles communiquent par la danse"
 * Clinical-scan template, iteration 2 — bees/dance/communication theme
 * ITER1 LEARNINGS APPLIED:
 * - contentOp starts at 0.6 (not 0) → content visible frame 0
 * - Grid visible independently of contentOp
 * - Ghost text opacity 0.10 (not 0.04) on light bg
 * - Hero SVG minimum 600px visible
 * - Lower-third filler in every scene
 * - No scene overlap ghosting (tighter exit/enter)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger,
  SplitReveal,
  Typewriter,
  TextScramble,
  sp,
  SPRINGS,
} from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const interIt = loadInter("italic", {
  weights: ["400", "600", "700", "900"],
  subsets: ["latin"],
}).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE (clinical-scan) ────────────────────────────────────────────────
const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";

const W = 1080;
const H = 1920;
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}X`, frame * 0.012, 0) * 5;
  const wY = noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4;
  const wR = noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.002;
  return { wX, wY, wR, wZ };
};

// ─── GRID (ITER1 FIX: visible independently, opacity 0.25) ─────────────────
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

// ─── FLOWING CURVES ─────────────────────────────────────────────────────────
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const baseX = 200 + i * 300;
        const d = `M${baseX},0 C${baseX + Math.sin(i * 2.5) * 180},480 ${baseX - Math.sin(i * 2.5 + 1) * 220},960 ${baseX + Math.sin(i * 2.5 + 2) * 160},1920`;
        return (
          <path key={i} d={d} fill="none" stroke={ACCENT} strokeWidth={2}
            opacity={0.35} strokeDasharray="800 400" strokeDashoffset={-offset + i * 250} />
        );
      })}
    </svg>
  );
};

// ─── DASHED CIRCLE ──────────────────────────────────────────────────────────
const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const circumference = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circumference, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none"
        stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={drawP} />
    </svg>
  );
};

// ─── MINT GLOW ──────────────────────────────────────────────────────────────
const MintGlow: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const showP = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pulseScale = 1 + Math.sin(frame * 0.13) * 0.03;
  const pulseOp = 0.7 + Math.sin(frame * 0.13) * 0.15;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: showP * pulseOp, transform: `scale(${showP * pulseScale})`,
      pointerEvents: "none", mixBlendMode: "screen",
    }} />
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left"
    ? { left: 60, top: 60 }
    : corner === "top-right"
    ? { right: 60, top: 60 }
    : { right: 60, bottom: 120 };
  return (
    <div style={{ position: "absolute", ...pos }}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35}
            fill="#2a2a2a" opacity={0.7} />
        ))}
      </svg>
    </div>
  );
};

// ─── HONEYCOMB GRID HERO (700px) ────────────────────────────────────────────
const HoneycombHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.05) * 3;
  // Generate hexagonal grid
  const hexR = 45;
  const hexH = hexR * Math.sqrt(3);
  const cols = 6;
  const rows = 8;
  const hexagons: Array<{ cx: number; cy: number; idx: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 0 ? 0 : hexR * 1.5;
      hexagons.push({
        cx: 80 + c * hexR * 3 + offsetX,
        cy: 60 + r * hexH * 0.5,
        idx: r * cols + c,
      });
    }
  }

  const hexPath = (cx: number, cy: number, r: number) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
    });
    return `M${pts.join("L")}Z`;
  };

  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size,
    }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="hexGrad" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#b8b8b8" />
            <stop offset="60%" stopColor="#909090" />
            <stop offset="100%" stopColor="#686868" />
          </radialGradient>
          <linearGradient id="hexHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <filter id="hexShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="12" floodColor="rgba(0,0,0,0.1)" />
          </filter>
          <radialGradient id="hexHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.06" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        {/* Background halo */}
        <circle cx={300} cy={300} r={280} fill="url(#hexHalo)" />
        {/* Hexagons */}
        {hexagons.map((h) => {
          const pulse = Math.sin(frame * 0.04 + h.idx * 0.3) * 0.08;
          const fillOp = 0.6 + pulse;
          // Some cells glow mint
          const isActive = h.idx % 7 === Math.floor(frame / 12) % 7;
          return (
            <g key={h.idx}>
              <path d={hexPath(h.cx, h.cy, hexR - 3)}
                fill={isActive ? ACCENT : "url(#hexGrad)"}
                opacity={isActive ? 0.5 + pulse : fillOp}
                filter="url(#hexShadow)" />
              <path d={hexPath(h.cx, h.cy, hexR - 3)}
                fill="url(#hexHighlight)" opacity={0.4} />
              <path d={hexPath(h.cx, h.cy, hexR - 3)}
                fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
            </g>
          );
        })}
        {/* Pollen dots floating */}
        {Array.from({ length: 8 }, (_, i) => {
          const px = 100 + random(`px${i}`) * 400;
          const py = 100 + random(`py${i}`) * 400;
          const drift = noise2D(`pd${i}`, frame * 0.01, 0) * 15;
          return (
            <circle key={`p${i}`} cx={px + drift} cy={py + Math.sin(frame * 0.03 + i) * 8}
              r={3 + random(`ps${i}`) * 4} fill={ACCENT_BRIGHT}
              opacity={0.25 + Math.sin(frame * 0.08 + i * 0.8) * 0.15} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── FIGURE EIGHT DANCE PATH (600px) ────────────────────────────────────────
const FigureEightHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Animated bee position on figure-eight
  const t = (frame * 0.03) % (2 * Math.PI);
  const beeX = 300 + 120 * Math.sin(t);
  const beeY = 300 + 80 * Math.sin(2 * t);

  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size,
    }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="f8Halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.05" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="beeShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="rgba(0,0,0,0.15)" />
          </filter>
        </defs>
        {/* Halo */}
        <circle cx={300} cy={300} r={250} fill="url(#f8Halo)" />
        {/* Figure-eight path */}
        <path
          d="M300,220 C380,220 420,280 420,300 C420,320 380,380 300,380 C220,380 180,320 180,300 C180,280 220,220 300,220"
          fill="none" stroke="#808080" strokeWidth={2} opacity={0.3}
          strokeDasharray="6 4" />
        {/* Secondary loop */}
        <ellipse cx={300} cy={300} rx={150} ry={100}
          fill="none" stroke="#808080" strokeWidth={1.5} opacity={0.2}
          strokeDasharray="4 6" transform="rotate(90 300 300)" />
        {/* Direction arrows along path */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          const ax = 300 + 120 * Math.sin(angle);
          const ay = 300 + 80 * Math.sin(2 * angle);
          const rot = Math.atan2(
            80 * 2 * Math.cos(2 * angle),
            120 * Math.cos(angle),
          ) * 180 / Math.PI;
          const op = 0.15 + Math.sin(frame * 0.06 + i * 1.2) * 0.1;
          return (
            <polygon key={i} points="0,-6 12,0 0,6" fill={ACCENT} opacity={op}
              transform={`translate(${ax},${ay}) rotate(${rot})`} />
          );
        })}
        {/* Animated bee dot */}
        <circle cx={beeX} cy={beeY} r={12}
          fill="#808080" filter="url(#beeShadow)" />
        <circle cx={beeX} cy={beeY} r={6}
          fill="#4a4a4a" />
        {/* Bee wing lines */}
        <line x1={beeX - 8} y1={beeY - 10} x2={beeX - 16} y2={beeY - 18}
          stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
        <line x1={beeX + 8} y1={beeY - 10} x2={beeX + 16} y2={beeY - 18}
          stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
        {/* Trail behind bee */}
        {Array.from({ length: 8 }, (_, i) => {
          const tt = t - (i + 1) * 0.15;
          const tx = 300 + 120 * Math.sin(tt);
          const ty = 300 + 80 * Math.sin(2 * tt);
          return (
            <circle key={`tr${i}`} cx={tx} cy={ty} r={3 - i * 0.3}
              fill={ACCENT} opacity={0.3 - i * 0.035} />
          );
        })}
        {/* Pollen source marker */}
        <circle cx={420} cy={300} r={20} fill="none"
          stroke={ACCENT} strokeWidth={2} strokeDasharray="4 4"
          opacity={0.4 + Math.sin(frame * 0.1) * 0.2} />
        <text x={420} y={305} fontSize={10} fill={ACCENT} opacity={0.5}
          textAnchor="middle" style={{ fontFamily: interIt, fontStyle: "italic" }}>
          pollen
        </text>
      </svg>
    </div>
  );
};

// ─── BEE WAGGLE SVG (550px) ─────────────────────────────────────────────────
const BeeWaggleHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.05) * 3;
  const waggle = Math.sin(frame * 0.3) * 4;
  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size,
    }}>
      <svg width={size} height={size} viewBox="0 0 550 550">
        <defs>
          <radialGradient id="bwGrad" cx="45%" cy="40%">
            <stop offset="0%" stopColor="#c0c0c0" />
            <stop offset="50%" stopColor="#a0a0a0" />
            <stop offset="100%" stopColor="#6a6a6a" />
          </radialGradient>
          <filter id="bwShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="15" floodColor="rgba(0,0,0,0.12)" />
          </filter>
          <radialGradient id="bwHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        {/* Halo */}
        <circle cx={275} cy={275} r={240} fill="url(#bwHalo)" />
        {/* Bee body — large stylized */}
        <g transform={`translate(${275 + waggle}, 250)`} filter="url(#bwShadow)">
          {/* Abdomen */}
          <ellipse cx={0} cy={30} rx={55} ry={75} fill="url(#bwGrad)" />
          {/* Stripes */}
          {[-30, -5, 20, 45].map((sy, i) => (
            <rect key={i} x={-50} y={sy} width={100} height={12}
              fill="#4a4a4a" opacity={0.4} rx={6}
              clipPath="ellipse(55px 75px at 50px 30px)" />
          ))}
          {/* Thorax */}
          <ellipse cx={0} cy={-50} rx={40} ry={35} fill="#909090" />
          {/* Head */}
          <circle cx={0} cy={-90} r={22} fill="#7a7a7a" />
          {/* Eyes */}
          <circle cx={-10} cy={-95} r={6} fill="#4a4a4a" />
          <circle cx={10} cy={-95} r={6} fill="#4a4a4a" />
          {/* Antennae */}
          <path d="M-8,-110 C-15,-130 -25,-135 -30,-140" fill="none" stroke="#666" strokeWidth={2} />
          <path d="M8,-110 C15,-130 25,-135 30,-140" fill="none" stroke="#666" strokeWidth={2} />
          {/* Wings */}
          <ellipse cx={-45} cy={-35} rx={35} ry={20}
            fill="rgba(200,220,210,0.35)" stroke="rgba(150,180,170,0.3)" strokeWidth={1}
            transform={`rotate(${-20 + Math.sin(frame * 0.4) * 8})`} />
          <ellipse cx={45} cy={-35} rx={35} ry={20}
            fill="rgba(200,220,210,0.35)" stroke="rgba(150,180,170,0.3)" strokeWidth={1}
            transform={`rotate(${20 - Math.sin(frame * 0.4) * 8})`} />
          {/* Highlight */}
          <ellipse cx={-15} cy={-60} rx={15} ry={12}
            fill="rgba(255,255,255,0.12)" />
        </g>
        {/* Communication waves */}
        {[0, 1, 2].map((i) => {
          const waveR = 100 + i * 40 + Math.sin(frame * 0.06 + i) * 10;
          return (
            <circle key={i} cx={275 + waggle} cy={250} r={waveR}
              fill="none" stroke={ACCENT} strokeWidth={1.5}
              opacity={0.15 - i * 0.04}
              strokeDasharray="8 12" />
          );
        })}
      </svg>
    </div>
  );
};

// ─── DASHED ARC ─────────────────────────────────────────────────────────────
const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const rot = frame * 0.5;
  const drawP = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40}
      style={{
        position: "absolute", left: cx - r - 20, top: cy - r - 20,
        transform: `rotate(${rot}deg)`, transformOrigin: "center",
        pointerEvents: "none",
      }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none"
        stroke={HIGHLIGHT} strokeWidth={2.5} strokeDasharray="16 12"
        opacity={drawP * 0.8} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: "GPS biologique" — hero-center-large
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i2c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * -300;
  const eB = eP * 12;

  const IMPACT = 5;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 0.1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ITER1 FIX: contentOp starts at 0.6
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent "GPS"
  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* ITER1 FIX: Grid visible independently */}
      <div style={{ position: "absolute", inset: 0 }}>
        <GridOverlay />
      </div>

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          {/* ITER1 FIX: Ghost opacity 0.10 on light bg */}
          <Ghost t="DANSE" f={fl} s="i2g1" fs={380} x={-40} y={280} r={-4}
            c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>

        {/* Z1 — Curves + dots */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i2d1" />
        </div>

        {/* Z2 — Honeycomb hero 700px center */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <HoneycombHero frame={fl} x={540} y={700} size={700} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "GPS" */}
          <div style={{ position: "absolute", left: 180, top: 1150, right: 80 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 120, fontWeight: 900,
                  fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`,
                }}>GPS</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle */}
          <div style={{ position: "absolute", left: 180, top: 1300 }}>
            <CharStagger text="biologique" delay={8} charGap={2}
              fontSize={32} fontWeight={600} fontFamily={interIt}
              color={TX} from="right" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>

          {/* Lower filler — dots separator */}
          <div style={{
            position: "absolute", left: 180, top: 1550, display: "flex", gap: 12,
          }}>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} style={{
                width: 10, height: 10, borderRadius: "50%",
                backgroundColor: ACCENT, opacity: 0.2 + (i % 3) * 0.08,
              }} />
            ))}
          </div>

          <Barcode corner="top-right" />
          <div style={{
            position: "absolute", right: 100, top: 60,
            fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic",
          }}>EM</div>
          <div style={{
            position: "absolute", bottom: 130, left: 0, right: 0,
            textAlign: "center", fontFamily: playfairIt, fontSize: 24,
            color: ACCENT, fontStyle: "italic",
          }}>editmastery</div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i2b1" />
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DETAIL: "danse" — hero-right, text-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i2c2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 12;

  const camX = cam.wX + openX + eX;
  const camY = cam.wY + eY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 0.1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const heroX = 740;
  const heroY = 600;
  const circleX = heroX;
  const circleY = heroY;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <GridOverlay />
      </div>

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="POLLEN" f={fl} s="i2g2" fs={320} x={40} y={500}
            r={3} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i2d2" />
        </div>

        {/* Z2 — Figure eight hero + glow + circle */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <MintGlow cx={circleX} cy={circleY} r={100} frame={fl} delay={4} />
          <FigureEightHero frame={fl} x={heroX} y={heroY} size={600} />
          <DashedCircle cx={circleX} cy={circleY} r={120} frame={fl} delay={3} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Concept label "danse" — ITER1 FIX: larger, more visible */}
          <div style={{ position: "absolute", left: 180, top: 380 }}>
            <SplitReveal text="danse" delay={3} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT}
              springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
          </div>

          {/* Bullets — using Typewriter for variation from iter1 */}
          {[
            { text: "> huit en boucle", delay: 10 },
            { text: "> direction pollen", delay: 24 },
            { text: "> codage distance", delay: 38 },
          ].map((bullet, i) => (
            <div key={i} style={{ position: "absolute", left: 180, top: 490 + i * 55 }}>
              <Typewriter text={bullet.text} delay={bullet.delay} speed={1.2}
                fontSize={28} fontWeight={400} fontFamily={interIt}
                color={TX} cursorColor={ACCENT}
                style={{ fontStyle: "italic" }} />
            </div>
          ))}

          {/* Lower filler — progress dots */}
          <div style={{
            position: "absolute", left: 180, right: 180, top: 1500,
            display: "flex", justifyContent: "center", gap: 16,
          }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{
                width: i === 1 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 1 ? ACCENT : TX,
                opacity: i === 1 ? 0.5 : 0.15,
              }} />
            ))}
          </div>

          <Barcode corner="top-left" />
          <div style={{
            position: "absolute", bottom: 130, left: 0, right: 0,
            textAlign: "center", fontFamily: playfairIt, fontSize: 24,
            color: ACCENT, fontStyle: "italic",
          }}>editmastery</div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i2b2" />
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — CONCLUSION: "communication" — hero upper-right diagonal
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i2c3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const zoom = interpolate(fl, [0, END - START], [1.0, 1.04], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camZ = cam.wZ * openScale * zoom;
  const camB = openBlur;

  const llP = interpolate(fl, [0, 6], [0, 0.1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const heroX = 700;
  const heroY = 450;

  // Glitch on final frames
  const glitchOp = interpolate(fl, [END - START - 8, END - START], [0, 0.35], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <GridOverlay />
      </div>

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="CODE" f={fl} s="i2g3" fs={350} x={-20} y={650}
            r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i2d3" />
        </div>

        {/* Z2 — BeeWaggle hero upper-right + arc */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <MintGlow cx={heroX} cy={heroY} r={110} frame={fl} delay={2} />
          <BeeWaggleHero frame={fl} x={heroX} y={heroY} size={550} />
          <DashedArc cx={heroX} cy={heroY} r={150} frame={fl} delay={3} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "communication" — TextScramble for variation */}
          <div style={{ position: "absolute", left: 100, top: 850, right: 80 }}>
            <TextScramble text="communication" delay={4} duration={18}
              fontSize={90} fontWeight={900} fontFamily={interIt}
              color={ACCENT} scrambleColor={TX}
              style={{ fontStyle: "italic" }} />
          </div>

          {/* Subtitle */}
          <div style={{ position: "absolute", left: 180, top: 980 }}>
            <Typewriter text="le code des abeilles." delay={14} speed={1.5}
              fontSize={26} fontWeight={400} fontFamily={interIt}
              color={TX} style={{ fontStyle: "italic" }} />
          </div>

          {/* Lower filler — thin line */}
          <div style={{
            position: "absolute", left: 180, right: 180, top: 1450,
            height: 2, background: `linear-gradient(90deg, transparent, ${ACCENT}50, transparent)`,
            opacity: 0.5,
          }} />

          <Barcode corner="bottom-right" />
          <div style={{
            position: "absolute", right: 100, top: 60,
            fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic",
          }}>EM</div>
          <div style={{
            position: "absolute", bottom: 130, left: 0, right: 0,
            textAlign: "center", fontFamily: playfairIt, fontSize: 24,
            color: ACCENT, fontStyle: "italic",
          }}>editmastery</div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i2b3" />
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

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const ClinicalScanIter2: React.FC = () => {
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
