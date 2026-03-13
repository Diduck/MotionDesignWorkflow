/**
 * DeskGridIter2 — Clean Eating Myths (desk-grid template)
 * Iteration 2: Applies workflow fixes from iter1:
 *   - Organic shadows with blur + complex paths (not ellipses)
 *   - SVG props with gradients + multi-layer depth
 *   - Torn paper with noise2D edges (not sin())
 *   - Layout hierarchy: hero 40-60%, text in lower third
 *   - Oversized letters at 0.06 opacity
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, Typewriter, SplitReveal, MaskExpand,
  ArcEntrance, sp, SPRINGS,
} from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";

const FPS = 24;

// ─── CAMERA (BIBLE) ─────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER ─────────────────────────────────────────────────────────────
const GridPaper: React.FC = () => {
  const sp2 = 40;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent ${sp2 - 1}px, ${GRID_LINE} ${sp2 - 1}px, ${GRID_LINE} ${sp2}px), repeating-linear-gradient(90deg, transparent, transparent ${sp2 - 1}px, ${GRID_LINE} ${sp2 - 1}px, ${GRID_LINE} ${sp2}px)`,
        opacity: 0.6,
      }} />
    </div>
  );
};

// ─── ORGANIC LEAF SHADOWS (FIX from iter1: complex bezier + blur + low opacity) ─
const OrganicShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("shd", frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.06,
      filter: "blur(12px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* Complex bezier paths — NOT ellipses */}
        <path d="M180 320 C220 280, 350 290, 400 340 C450 390, 420 450, 350 460 C280 470, 200 430, 160 380 C120 330, 140 360, 180 320Z" fill="#000" />
        <path d="M700 250 C750 220, 860 240, 880 300 C900 360, 850 400, 780 390 C710 380, 660 320, 670 270 C672 260, 690 258, 700 250Z" fill="#000" />
        <path d="M120 850 C180 800, 300 830, 340 890 C380 950, 320 1010, 240 1000 C160 990, 90 940, 80 890 C70 840, 100 860, 120 850Z" fill="#000" />
        <path d="M650 1050 C720 1010, 860 1040, 890 1100 C920 1160, 870 1230, 780 1210 C690 1190, 610 1130, 600 1080 C595 1060, 630 1055, 650 1050Z" fill="#000" />
        <path d="M300 1450 C370 1420, 480 1440, 510 1490 C540 1540, 490 1590, 410 1580 C330 1570, 260 1520, 260 1470 C260 1460, 280 1455, 300 1450Z" fill="#000" />
      </svg>
    </div>
  );
};

// ─── TORN NOTE (FIX: noise2D edges, not sin()) ─────────────────────────────
const TornNote: React.FC<{
  x: number; y: number; w: number; h: number;
  rotation?: number; frame: number; delay?: number;
}> = ({ x, y, w, h, rotation = 2.5, frame, delay = 0 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.wobbly);
  const wobble = interpolate(p, [0, 1], [6, 0]);
  const scale = interpolate(p, [0, 1], [0.92, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Generate torn edges using noise2D (not sin)
  const topEdge = Array.from({ length: 30 }, (_, i) => {
    const nx = (i / 30) * w;
    const ny = 5 + noise2D("tTop", i * 0.15, 0) * 5;
    return `${nx},${ny}`;
  }).join(" ");
  const rightEdge = Array.from({ length: 40 }, (_, i) => {
    const ny = (i / 40) * h;
    const nx = w - 4 + noise2D("tRt", i * 0.12, 0.3) * 4;
    return `${nx},${ny}`;
  }).join(" ");
  const bottomEdge = Array.from({ length: 30 }, (_, i) => {
    const nx = w - (i / 30) * w;
    const ny = h - 4 + noise2D("tBot", i * 0.13, 0.6) * 5;
    return `${nx},${ny}`;
  }).join(" ");
  const leftEdge = Array.from({ length: 40 }, (_, i) => {
    const ny = h - (i / 40) * h;
    const nx = 4 + noise2D("tLf", i * 0.11, 0.9) * 4;
    return `${nx},${ny}`;
  }).join(" ");

  return (
    <div style={{
      position: "absolute", left: x - w / 2, top: y - h / 2,
      width: w, height: h,
      transform: `rotate(${rotation + wobble}deg) scale(${scale})`,
      opacity,
    }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <filter id="noteShadowI2">
            <feDropShadow dx={0} dy={8} stdDeviation={10} floodColor="rgba(0,0,0,0.12)" />
          </filter>
        </defs>
        <polygon
          points={`${topEdge} ${rightEdge} ${bottomEdge} ${leftEdge}`}
          fill={SURFACE}
          filter="url(#noteShadowI2)"
        />
      </svg>
      {/* Red thumbtack with gradient (FIX: multi-layer) */}
      <svg width={24} height={24} viewBox="0 0 24 24" style={{
        position: "absolute", top: -10, left: w / 2 - 12,
      }}>
        <defs>
          <radialGradient id="pinGradI2" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#f06050" />
            <stop offset="60%" stopColor={ACCENT} />
            <stop offset="100%" stopColor="#8b1a1a" />
          </radialGradient>
        </defs>
        <circle cx={12} cy={12} r={10} fill="url(#pinGradI2)" />
        <circle cx={9} cy={9} r={3} fill="#fff" opacity={0.25} />
        <circle cx={12} cy={14} r={2} fill="#6b1515" />
      </svg>
    </div>
  );
};

// ─── RED STRINGS ────────────────────────────────────────────────────────────
const RedStrings: React.FC<{ frame: number; delay: number; variant?: number }> = ({ frame, delay, variant = 0 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dl = 2000;
  const y1 = 380 + variant * 80;
  const y2 = 620 + variant * 60;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M-50 ${y1} C300 ${y1 - 50}, 600 ${y1 + 100}, 1130 ${y1 - 20}`}
        fill="none" stroke={STRING_RED} strokeWidth={4}
        strokeDasharray={dl} strokeDashoffset={dl * (1 - p)} strokeLinecap="round" />
      <path d={`M-30 ${y2} C250 ${y2 + 60}, 700 ${y2 - 40}, 1110 ${y2 + 30}`}
        fill="none" stroke={STRING_RED} strokeWidth={3} opacity={0.8}
        strokeDasharray={dl} strokeDashoffset={dl * (1 - p)} strokeLinecap="round" />
    </svg>
  );
};

// ─── FOUNTAIN PEN (FIX: gradients + multi-layer) ────────────────────────────
const FountainPen: React.FC = () => (
  <div style={{ position: "absolute", left: 40, top: 100, transform: "rotate(45deg)" }}>
    <svg width={220} height={32} viewBox="0 0 220 32">
      <defs>
        <linearGradient id="penBodyI2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3a3a3a" />
          <stop offset="40%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="penHighI2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* Body */}
      <rect x={40} y={6} width={160} height={20} rx={4} fill="url(#penBodyI2)" />
      {/* Highlight streak */}
      <rect x={50} y={7} width={140} height={6} rx={3} fill="url(#penHighI2)" />
      {/* Nib */}
      <polygon points="40,12 10,16 40,20" fill="#c4a040" />
      <polygon points="40,14 18,16 40,18" fill="#d4b060" opacity={0.6} />
      {/* Clip */}
      <rect x={180} y={2} width={4} height={28} rx={2} fill="#555" />
      {/* Cap ring */}
      <rect x={170} y={5} width={6} height={22} rx={1} fill="#888" opacity={0.5} />
    </svg>
  </div>
);

// ─── PAPERCLIP (FIX: gradient + realistic curve) ────────────────────────────
const Paperclip: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={35} height={75} viewBox="0 0 35 75" style={{
    position: "absolute", left: x, top: y, transform: "rotate(15deg)",
  }}>
    <defs>
      <linearGradient id="clipGradI2" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#d0d0d0" />
        <stop offset="50%" stopColor="#e8e8e8" />
        <stop offset="100%" stopColor="#b0b0b0" />
      </linearGradient>
    </defs>
    <path d="M17 5 L17 55 C17 65, 28 65, 28 55 L28 18 C28 12, 20 12, 20 18 L20 48 C20 52, 26 52, 26 48 L26 22"
      fill="none" stroke="url(#clipGradI2)" strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);

// ─── TAPE STRIP (FIX: gradient + translucency) ─────────────────────────────
const TapeStrip: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={120} height={30} viewBox="0 0 120 30" style={{
    position: "absolute", left: x, top: y, transform: "rotate(-8deg)",
  }}>
    <defs>
      <linearGradient id="tapeGI2" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#e8dfc8" stopOpacity={0.7} />
        <stop offset="50%" stopColor="#ece5d2" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#ddd4ba" stopOpacity={0.6} />
      </linearGradient>
    </defs>
    <rect x={0} y={3} width={115} height={24} rx={1} fill="url(#tapeGI2)" />
    {/* Texture lines */}
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={12 + i * 13} y1={5} x2={12 + i * 13} y2={25}
        stroke="#c8c0a8" strokeWidth={0.5} opacity={0.4} />
    ))}
    {/* Curled edge */}
    <path d="M115 3 C118 5, 120 12, 118 20" fill="none" stroke="#c8c0a8" strokeWidth={0.5} />
  </svg>
);

// ─── SALAD BOWL HERO SVG (complex SVG placeholder per BIBLE rules) ──────────
const SaladBowl: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  return (
    <svg width={420} height={420} viewBox="0 0 420 420">
      <defs>
        <radialGradient id="bowlGI2" cx="45%" cy="40%">
          <stop offset="0%" stopColor="#f5f0e8" />
          <stop offset="60%" stopColor="#e8e0d0" />
          <stop offset="100%" stopColor="#d0c8b8" />
        </radialGradient>
        <radialGradient id="saladGI2" cx="50%" cy="45%">
          <stop offset="0%" stopColor="#6abf4a" />
          <stop offset="50%" stopColor="#4a9f30" />
          <stop offset="100%" stopColor="#357820" />
        </radialGradient>
        <filter id="bowlShadI2">
          <feDropShadow dx={0} dy={12} stdDeviation={15} floodColor="rgba(0,0,0,0.12)" />
        </filter>
      </defs>
      {/* Bowl shadow */}
      <ellipse cx={210} cy={380} rx={160} ry={20} fill="rgba(0,0,0,0.08)" filter="url(#bowlShadI2)" />
      {/* Bowl body */}
      <ellipse cx={210} cy={260} rx={170} ry={100} fill="url(#bowlGI2)" />
      <ellipse cx={210} cy={230} rx={155} ry={80} fill="url(#saladGI2)" />
      {/* Leaf details */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const lx = 210 + Math.cos(rad) * (100 + noise2D(`lf${i}`, frame * 0.01, 0) * 15);
        const ly = 225 + Math.sin(rad) * (55 + noise2D(`lfy${i}`, frame * 0.01, 0.5) * 8);
        return (
          <ellipse key={i} cx={lx} cy={ly + breathe * (i % 2 ? 1 : -1)}
            rx={25 + i * 2} ry={12} fill={i % 2 ? "#5aaf35" : "#78c858"}
            transform={`rotate(${angle + 20} ${lx} ${ly})`} opacity={0.8} />
        );
      })}
      {/* Tomato dots */}
      <circle cx={180} cy={215} r={12} fill="#e84040" />
      <circle cx={178} cy={212} r={3} fill="#ff6060" opacity={0.5} />
      <circle cx={250} cy={235} r={10} fill="#d83535" />
      <circle cx={248} cy={232} r={3} fill="#ff5555" opacity={0.5} />
      {/* Avocado slice */}
      <ellipse cx={230} cy={210} rx={20} ry={30} fill="#a8c848"
        transform="rotate(-30 230 210)" />
      <ellipse cx={228} cy={208} rx={8} ry={12} fill="#786030"
        transform="rotate(-30 228 208)" opacity={0.6} />
      {/* Bowl rim highlight */}
      <ellipse cx={210} cy={260} rx={170} ry={100} fill="none"
        stroke="#fff" strokeWidth={2} opacity={0.15} />
      {/* Bowl rim top */}
      <path d="M40 260 C40 180, 380 180, 380 260" fill="none"
        stroke="#c8c0b0" strokeWidth={3} />
    </svg>
  );
};

// ─── KITCHEN SCALE HERO SVG ─────────────────────────────────────────────────
const KitchenScale: React.FC<{ frame: number }> = ({ frame }) => {
  const needle = Math.sin(frame * 0.08) * 5;
  return (
    <svg width={380} height={400} viewBox="0 0 380 400">
      <defs>
        <radialGradient id="scaleGI2" cx="45%" cy="40%">
          <stop offset="0%" stopColor="#f8f5f0" />
          <stop offset="70%" stopColor="#e8e4dc" />
          <stop offset="100%" stopColor="#d4cfc4" />
        </radialGradient>
        <linearGradient id="scaleMetI2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0e0e0" />
          <stop offset="50%" stopColor="#c8c8c8" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
        <filter id="scaleShadI2">
          <feDropShadow dx={0} dy={10} stdDeviation={12} floodColor="rgba(0,0,0,0.10)" />
        </filter>
      </defs>
      {/* Shadow */}
      <ellipse cx={190} cy={370} rx={140} ry={18} fill="rgba(0,0,0,0.07)" />
      {/* Base */}
      <rect x={50} y={280} width={280} height={80} rx={20} fill="url(#scaleMetI2)" filter="url(#scaleShadI2)" />
      {/* Platform */}
      <ellipse cx={190} cy={280} rx={120} ry={25} fill="url(#scaleGI2)" />
      <ellipse cx={190} cy={275} rx={110} ry={20} fill="#f0ede8" opacity={0.5} />
      {/* Dial face */}
      <circle cx={190} cy={320} r={30} fill="#f8f5f0" stroke="#c8c8c8" strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i}
          x1={190 + 22 * Math.cos(a)} y1={320 + 22 * Math.sin(a)}
          x2={190 + 26 * Math.cos(a)} y2={320 + 26 * Math.sin(a)}
          stroke="#888" strokeWidth={1} />;
      })}
      {/* Needle */}
      <line x1={190} y1={320} x2={190 + 18 * Math.cos((-90 + needle) * Math.PI / 180)}
        y2={320 + 18 * Math.sin((-90 + needle) * Math.PI / 180)}
        stroke={ACCENT} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={190} cy={320} r={3} fill={ACCENT} />
      {/* Apple on top */}
      <ellipse cx={190} cy={250} rx={28} ry={32} fill="#d43030" />
      <ellipse cx={185} cy={245} rx={8} ry={10} fill="#e85050" opacity={0.4} />
      <path d="M190 220 C192 215, 195 218, 193 222" fill="#4a8030" />
      <line x1={190} y1={218} x2={190} y2={226} stroke="#6a4020" strokeWidth={1.5} />
      {/* Display text */}
      <text x={190} y={346} textAnchor="middle" fontSize={10} fill="#888" fontFamily={inter}>0.34 kg</text>
      {/* Rim highlight */}
      <rect x={55} y={282} width={270} height={4} rx={2} fill="#fff" opacity={0.15} />
    </svg>
  );
};

// ─── SUPPLEMENT BOTTLES HERO SVG ────────────────────────────────────────────
const SupplementBottles: React.FC<{ frame: number }> = ({ frame }) => {
  const wobble = Math.sin(frame * 0.07) * 1.5;
  return (
    <svg width={440} height={420} viewBox="0 0 440 420">
      <defs>
        <linearGradient id="bottleGI2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f0ede8" />
          <stop offset="50%" stopColor="#fff" />
          <stop offset="100%" stopColor="#e0dcd4" />
        </linearGradient>
        <linearGradient id="capGI2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#555" />
          <stop offset="100%" stopColor="#333" />
        </linearGradient>
        <filter id="bottleShadI2">
          <feDropShadow dx={0} dy={10} stdDeviation={12} floodColor="rgba(0,0,0,0.10)" />
        </filter>
      </defs>
      {/* Shadows */}
      <ellipse cx={160} cy={390} rx={60} ry={12} fill="rgba(0,0,0,0.06)" />
      <ellipse cx={300} cy={395} rx={55} ry={10} fill="rgba(0,0,0,0.05)" />
      {/* Bottle 1 (closed) */}
      <g filter="url(#bottleShadI2)">
        <rect x={110} y={120} width={100} height={250} rx={12} fill="url(#bottleGI2)" />
        <rect x={125} y={100} width={70} height={30} rx={5} fill="url(#capGI2)" />
        {/* Label */}
        <rect x={120} y={200} width={80} height={60} rx={4} fill="#f8f5f0" />
        <text x={160} y={225} textAnchor="middle" fontSize={10} fill={PRIMARY} fontFamily={inter} fontWeight={900}>VITA</text>
        <text x={160} y={240} textAnchor="middle" fontSize={8} fill={MUTED} fontFamily={inter}>B12</text>
        <text x={160} y={252} textAnchor="middle" fontSize={6} fill={MUTED} fontFamily={inter}>1000mcg</text>
        {/* Highlight */}
        <rect x={115} y={125} width={8} height={200} rx={4} fill="#fff" opacity={0.15} />
      </g>
      {/* Bottle 2 (open, tilted) */}
      <g transform={`translate(250, 140) rotate(${-15 + wobble})`}>
        <rect x={0} y={20} width={90} height={230} rx={10} fill="url(#bottleGI2)" />
        {/* Open cap */}
        <rect x={10} y={0} width={65} height={25} rx={5} fill="url(#capGI2)"
          transform="rotate(-20 40 12)" />
        {/* Label */}
        <rect x={8} y={90} width={74} height={55} rx={4} fill="#f8f5f0" />
        <text x={45} y={112} textAnchor="middle" fontSize={9} fill={PRIMARY} fontFamily={inter} fontWeight={900}>OMEGA</text>
        <text x={45} y={126} textAnchor="middle" fontSize={7} fill={MUTED} fontFamily={inter}>3-6-9</text>
        {/* Highlight */}
        <rect x={5} y={25} width={6} height={180} rx={3} fill="#fff" opacity={0.15} />
      </g>
      {/* Spilled pills */}
      {[
        { cx: 340, cy: 360, rx: 8, ry: 5, rot: 20 },
        { cx: 360, cy: 375, rx: 7, ry: 4.5, rot: -15 },
        { cx: 320, cy: 380, rx: 8, ry: 5, rot: 45 },
        { cx: 375, cy: 365, rx: 7, ry: 4, rot: -30 },
      ].map((pill, i) => (
        <g key={i}>
          <ellipse cx={pill.cx} cy={pill.cy} rx={pill.rx} ry={pill.ry}
            fill="#f0c830" transform={`rotate(${pill.rot} ${pill.cx} ${pill.cy})`} />
          <ellipse cx={pill.cx - 1} cy={pill.cy - 1} rx={pill.rx * 0.4} ry={pill.ry * 0.4}
            fill="#ffd850" opacity={0.4} transform={`rotate(${pill.rot} ${pill.cx} ${pill.cy})`} />
        </g>
      ))}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const cam = useCamera(frame, "d2s1");
  const driftX = interpolate(fl, [0, E - S], [0, 4], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX + driftX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper />
        <OrganicShadows frame={fl} />
        <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-M-i2">
          <div style={{
            position: "absolute", left: 600, top: 100,
            fontFamily: inter, fontWeight: 900, fontSize: 380,
            color: PRIMARY, opacity: 0.06, lineHeight: 1,
          }}>M</div>
        </MaskExpand>
        <Ghost t="MYTH" f={fl} s="dg2g1" fs={280} x={-30} y={500}
          c="rgba(26,26,26,0.025)" fontFamily={inter} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <FountainPen />
        <TapeStrip x={850} y={1680} />
        <RedStrings frame={fl} delay={14} />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <TornNote x={540} y={650} w={650} h={700} rotation={2.5} frame={fl} delay={2} />
        <div style={{ position: "absolute", left: 320, top: 300 }}>
          <ArcEntrance delay={6} fromX={300} fromY={-250} springConfig={SPRINGS.heavy}>
            <SaladBowl frame={fl} />
          </ArcEntrance>
        </div>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1180 }}>
          <Typewriter text="CLEAN EATING" delay={8} speed={1.2} fontSize={72}
            fontWeight={900} fontFamily={inter} color={PRIMARY} />
        </div>
        <div style={{ position: "absolute", left: 220, top: 1270 }}>
          <ChromaticAberration intensity={fl > 18 && fl < 32 ? 0.5 : 0}>
            <CharStagger text="is a lie." delay={18} fontSize={38} fontWeight={400}
              fontFamily={playfairIt} color={ACCENT} from="bottom" charGap={2}
              springConfig={SPRINGS.elastic} style={{ fontStyle: "italic" }} />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(212,56,44,0.12)" sd="bk1d2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Myth1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const cam = useCamera(frame, "d2s2");
  const zoomIn = interpolate(fl, [0, E - S], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper />
        <OrganicShadows frame={fl} />
        <MaskExpand delay={2} shape="circle" springConfig={SPRINGS.heavy} id="mask-C-i2">
          <div style={{
            position: "absolute", left: 80, top: 200,
            fontFamily: inter, fontWeight: 900, fontSize: 350,
            color: PRIMARY, opacity: 0.06, lineHeight: 1,
          }}>C</div>
        </MaskExpand>
        <Ghost t="KCAL" f={fl} s="dg2g2" fs={260} x={40} y={580}
          c="rgba(26,26,26,0.025)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <TornNote x={540} y={560} w={480} h={350} rotation={-2} frame={fl} delay={1} />
        <Dots f={fl} n={10} c="rgba(180,170,160,0.12)" sd="dt2d2" sp={0.3} />
        <Paperclip x={80} y={1650} />
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <div style={{ position: "absolute", left: 350, top: 280 }}>
          <ArcEntrance delay={4} fromX={400} fromY={-200} springConfig={SPRINGS.heavy}>
            <KitchenScale frame={fl} />
          </ArcEntrance>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1180 }}>
          <ChromaticAberration intensity={fl > 10 && fl < 28 ? 0.5 : 0}>
            <CharStagger text="CALORIES" delay={10} fontSize={72} fontWeight={900}
              fontFamily={inter} color={ACCENT} from="scale" charGap={2}
              springConfig={SPRINGS.elastic} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 220, top: 1270 }}>
          <SplitReveal text="don't tell the full story." delay={20} fontSize={32}
            fontWeight={400} fontFamily={playfairIt} color={MUTED}
            springConfig={SPRINGS.gentle} style={{ fontStyle: "italic" }} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(212,56,44,0.10)" sd="bk2d2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Myth2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "d2s3");
  const driftL = interpolate(fl, [0, E - S], [0, -5], { extrapolateRight: "clamp" });
  const microZ = interpolate(fl, [0, E - S], [1, 1.02], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * microZ * cam.wZ}) translate(${cam.wX + driftL}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper />
        <OrganicShadows frame={fl} />
        <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-S-i2">
          <div style={{
            position: "absolute", left: 600, top: 150,
            fontFamily: inter, fontWeight: 900, fontSize: 380,
            color: PRIMARY, opacity: 0.06, lineHeight: 1,
          }}>S</div>
        </MaskExpand>
        <Ghost t="PILLS" f={fl} s="dg2g3" fs={280} x={-50} y={480}
          c="rgba(26,26,26,0.025)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <RedStrings frame={fl} delay={10} variant={1} />
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <div style={{ position: "absolute", left: 320, top: 260 }}>
          <ArcEntrance delay={4} fromX={-350} fromY={200} springConfig={SPRINGS.heavy}>
            <SupplementBottles frame={fl} />
          </ArcEntrance>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1180 }}>
          <ChromaticAberration intensity={fl > 12 && fl < 30 ? 0.5 : 0}>
            <CharStagger text="SUPPLEMENTS" delay={12} fontSize={68} fontWeight={900}
              fontFamily={inter} color={ACCENT} from="scale" charGap={2}
              springConfig={SPRINGS.elastic} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 220, top: 1270 }}>
          <SplitReveal text="won't fix bad habits." delay={22} fontSize={32}
            fontWeight={400} fontFamily={playfairIt} color={MUTED}
            springConfig={SPRINGS.gentle} style={{ fontStyle: "italic" }} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(212,56,44,0.12)" sd="bk3d2" />
        <Dots f={fl} n={8} c="rgba(180,170,160,0.10)" sd="dt3d2" sp={0.3} />
      </div>
    </AbsoluteFill>
  );
};

// ─── RIBBON WIPE ────────────────────────────────────────────────────────────
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 18,
}) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50 }}>
      {[0, 4, 8].map((stagger, i) => {
        const p = interpolate(fl, [stagger, stagger + duration * 0.6], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        return (
          <div key={i} style={{
            position: "absolute",
            left: -200 + p * 1480, top: 300 + i * 500,
            width: 1480, height: 8, backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.9, 0.9, 0]),
            transform: `rotate(${-5 + i * 5}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1Hook frame={frame} />
      <Scene2Myth1 frame={frame} />
      <Scene3Myth2 frame={frame} />

      <RibbonWipe frame={frame} start={40} duration={16} />
      <RibbonWipe frame={frame} start={88} duration={16} />

      {/* Thread: myth counter */}
      <div style={{ position: "absolute", right: 80, top: 80, zIndex: 15 }}>
        {(() => {
          let n = 0;
          if (frame < 44) n = 0;
          else if (frame < 92) n = 1;
          else n = 2;
          if (n === 0) return null;
          const p2 = sp(frame, n === 1 ? 44 : 92, FPS, SPRINGS.snappy);
          return (
            <div style={{
              transform: `scale(${interpolate(p2, [0, 1], [0.5, 1])})`,
              opacity: interpolate(p2, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              padding: "8px 16px", border: `2px solid ${ACCENT}`,
              borderRadius: 6, backgroundColor: "rgba(240,237,232,0.9)",
            }}>
              <span style={{ fontFamily: inter, fontWeight: 900, fontSize: 28, color: ACCENT }}>
                MYTH #{n}
              </span>
            </div>
          );
        })()}
      </div>

      {/* Effects stack */}
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,248,230,0.8)" />
      <ScanLineFlash progress={interpolate(frame, [40, 48], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [88, 96], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
