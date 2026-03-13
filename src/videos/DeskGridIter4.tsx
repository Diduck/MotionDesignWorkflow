/**
 * DeskGridIter4 — Morning Mindfulness (Desk Grid template)
 * Iteration 4: Applies ALL iter1-3 fixes:
 * - Effects stack LIGHT (Grain 0.025, Vignette 0.08/0.90, NO EdgeBlur/Bokeh/Dots)
 * - Grid paper clearly visible via SVG <line> + dots at intersections
 * - Oversized bg letters: #d0ccc4, opacity 0.04-0.05 (barely perceptible)
 * - Typography EXTREME contrast: keyword 100px / connector 22px (ratio ≥ 3×)
 * - Hero SVGs 600-700px with gradient fills, multi-layer depth
 * - Torn note only S1, BEHIND hero, smaller than hero
 * - Props in safe zone Y 80-300 / 1400-1650
 * - Organic leaf shadows: leaf-shaped paths, opacity 0.035, blur 22px
 * - Red strings: elastic spring + strokeDashoffset
 * - 5 Z-layers, camera wander noise2D, unique seeds "dg4s*"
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
import { Grain, Vignette, LightLeak, Ghost } from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "400", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";
const OVERSIZED_COLOR = "#d0ccc4";

const W = 1080;
const H = 1920;
const FPS = 24;

// ─── CAMERA (noise2D wander — BIBLE rule) ───────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (
  z: number,
  cam: { wX: number; wY: number },
  extra = "",
) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG GRID PAPER with dots at intersections ─────────────────────────────
const GridPaper: React.FC = () => {
  const hLines = Math.ceil(H / 40) + 1;
  const vLines = Math.ceil(W / 40) + 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* Horizontal lines */}
      {Array.from({ length: hLines }, (_, i) => (
        <line
          key={`h${i}`}
          x1={0} y1={i * 40} x2={W} y2={i * 40}
          stroke={GRID_LINE} strokeWidth={0.5} opacity={0.20}
        />
      ))}
      {/* Vertical lines */}
      {Array.from({ length: vLines }, (_, i) => (
        <line
          key={`v${i}`}
          x1={i * 40} y1={0} x2={i * 40} y2={H}
          stroke={GRID_LINE} strokeWidth={0.5} opacity={0.20}
        />
      ))}
      {/* Dots at intersections */}
      {Array.from({ length: hLines }, (_, r) =>
        Array.from({ length: vLines }, (_, c) => (
          <circle
            key={`d${r}-${c}`}
            cx={c * 40} cy={r * 40} r={2}
            fill={GRID_DOT} opacity={0.40}
          />
        ))
      )}
    </svg>
  );
};

// ─── ORGANIC LEAF SHADOWS (leaf-shaped, asymmetric, blur 22px) ─────────────
const LeafShadows: React.FC<{ seed: string; frame: number }> = ({ seed, frame }) => {
  const shadows = [
    { x: 150, y: 350, r: -20, d: "M8 35 C18 12, 50 3, 85 6 C120 9, 148 22, 162 38 C148 52, 120 58, 85 55 C50 52, 18 48, 8 35 Z M85 55 L83 67" },
    { x: 720, y: 650, r: 18, d: "M6 30 C20 10, 45 2, 78 5 C110 8, 135 20, 150 32 C138 44, 110 50, 78 48 C45 45, 20 42, 6 30 Z M78 48 L76 62" },
    { x: 380, y: 1150, r: -35, d: "M10 28 C22 8, 52 2, 88 5 C124 8, 150 18, 165 30 C150 42, 124 48, 88 46 C52 44, 22 40, 10 28 Z M88 46 L86 60" },
  ];
  return (
    <>
      {shadows.map((s, i) => {
        const drift = noise2D(`${seed}lf${i}`, frame * 0.006, i) * 6;
        return (
          <svg
            key={i} width={180} height={70} viewBox="0 0 180 70"
            style={{
              position: "absolute", left: s.x + drift, top: s.y,
              transform: `rotate(${s.r}deg)`, opacity: 0.035,
              filter: "blur(22px)", pointerEvents: "none",
            }}
          >
            <path d={s.d} fill={PRIMARY} />
          </svg>
        );
      })}
    </>
  );
};

// ─── TORN NOTE (only S1, behind hero, smaller than hero) ────────────────────
const TornNote: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const noteOp = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const noteScale = interpolate(p, [0, 1], [0.85, 1]);
  return (
    <div style={{
      position: "absolute", left: 340, top: 360, width: 380, height: 300,
      opacity: noteOp, transform: `rotate(-3deg) scale(${noteScale})`,
    }}>
      <svg width={380} height={300} viewBox="0 0 380 300">
        <defs>
          <linearGradient id="noteGradI4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#faf7f0" />
            <stop offset="100%" stopColor="#f0ebe0" />
          </linearGradient>
          <filter id="noteShadI4">
            <feDropShadow dx="2" dy="4" stdDeviation="6" floodColor="#000" floodOpacity="0.08" />
          </filter>
        </defs>
        <path
          d="M10 5 L370 5 L370 260 L355 265 L340 258 L320 268 L305 260 L285 270 L270 262 L250 268 L235 258 L215 270 L200 260 L180 268 L165 258 L145 270 L130 260 L110 268 L95 258 L75 270 L60 262 L40 268 L25 258 L10 265 Z"
          fill="url(#noteGradI4)" filter="url(#noteShadI4)"
        />
        {[60, 100, 140, 180, 220].map((ly) => (
          <line key={ly} x1={30} y1={ly} x2={350} y2={ly} stroke="#d0ccc4" strokeWidth={0.5} opacity={0.5} />
        ))}
        <line x1={60} y1={5} x2={60} y2={270} stroke={ACCENT} strokeWidth={0.7} opacity={0.3} />
      </svg>
      <div style={{
        position: "absolute", top: -8, left: 140, width: 100, height: 24,
        background: "linear-gradient(90deg, rgba(200,195,180,0.5), rgba(220,215,200,0.7), rgba(200,195,180,0.5))",
        borderRadius: 2, transform: "rotate(1deg)",
      }} />
    </div>
  );
};

// ─── RED STRING (elastic spring + strokeDashoffset) ─────────────────────────
const RedString: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  frame: number; delay: number; seed: string;
}> = ({ x1, y1, x2, y2, frame, delay, seed }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 800;
  const dashOff = interpolate(p, [0, 1], [dashLen, 0]);
  const sag = 40 + noise2D(`${seed}str`, frame * 0.02, 0) * 8;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag;
  return (
    <svg width={W} height={H} style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      opacity: interpolate(p, [0, 0.1], [0, 0.7], { extrapolateRight: "clamp" }),
    }}>
      <path
        d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`}
        fill="none" stroke={STRING_RED} strokeWidth={1.5}
        strokeDasharray={dashLen} strokeDashoffset={dashOff}
      />
    </svg>
  );
};

// ─── THUMBTACK ──────────────────────────────────────────────────────────────
const Thumbtack: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={28} height={28} viewBox="0 0 28 28"
    style={{ position: "absolute", left: x - 14, top: y - 14 }}>
    <defs>
      <radialGradient id="tpinI4" cx="40%" cy="35%">
        <stop offset="0%" stopColor="#e8584c" />
        <stop offset="60%" stopColor={ACCENT} />
        <stop offset="100%" stopColor="#9a2820" />
      </radialGradient>
      <filter id="tpinShadI4">
        <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.2" />
      </filter>
    </defs>
    <circle cx="14" cy="14" r="10" fill="url(#tpinI4)" filter="url(#tpinShadI4)" />
    <circle cx="12" cy="11" r="3" fill="rgba(255,255,255,0.25)" />
    <circle cx="14" cy="14" r="2" fill="#7a1e18" />
  </svg>
);

// ─── DESK PROP: PEN ─────────────────────────────────────────────────────────
const PropPen: React.FC<{ x: number; y: number; frame: number; delay: number }> = ({ x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const drift = noise2D("penI4", frame * 0.005, 0) * 3;
  return (
    <svg width={120} height={30} viewBox="0 0 120 30" style={{
      position: "absolute", left: x + drift, top: y,
      transform: `rotate(25deg) scale(${interpolate(p, [0, 1], [0.5, 1])})`,
      opacity: interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
    }}>
      <defs>
        <linearGradient id="penBI4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="40%" stopColor="#404040" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </linearGradient>
        <linearGradient id="penCI4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c0c0c0" />
          <stop offset="50%" stopColor="#e8e8e8" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
      </defs>
      <rect x="10" y="8" width="90" height="14" rx="3" fill="url(#penBI4)" />
      <polygon points="100,11 118,15 100,19" fill="#555" />
      <circle cx="117" cy="15" r="1" fill="#222" />
      <rect x="15" y="5" width="30" height="4" rx="1" fill="url(#penCI4)" />
      <rect x="95" y="7" width="5" height="16" rx="1" fill="#888" />
    </svg>
  );
};

// ─── DESK PROP: PAPER CLIP ──────────────────────────────────────────────────
const PropClip: React.FC<{ x: number; y: number; frame: number; delay: number; rotation?: number }> = ({
  x, y, frame, delay, rotation = 15,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const drift = noise2D("clipI4", frame * 0.004, 0) * 2;
  return (
    <svg width={36} height={80} viewBox="0 0 36 80" style={{
      position: "absolute", left: x + drift, top: y,
      transform: `rotate(${rotation}deg) scale(${interpolate(p, [0, 1], [0.4, 1])})`,
      opacity: interpolate(p, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }),
    }}>
      <defs>
        <linearGradient id="clipMI4" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b0b0b0" />
          <stop offset="30%" stopColor="#e0e0e0" />
          <stop offset="60%" stopColor="#c8c8c8" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
      </defs>
      <path
        d="M12 5 C12 2, 24 2, 24 5 L24 60 C24 70, 12 70, 12 60 L12 20 C12 14, 24 14, 24 20 L24 55"
        fill="none" stroke="url(#clipMI4)" strokeWidth={2.5} strokeLinecap="round"
      />
    </svg>
  );
};

// ─── DESK PROP: WASHI TAPE ──────────────────────────────────────────────────
const PropTape: React.FC<{ x: number; y: number; frame: number; delay: number; rotation?: number }> = ({
  x, y, frame, delay, rotation = -5,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: 120, height: 28,
      background: "linear-gradient(90deg, rgba(180,160,130,0.35), rgba(200,185,160,0.5), rgba(180,160,130,0.35))",
      borderTop: "1px solid rgba(180,160,130,0.3)",
      borderBottom: "1px solid rgba(180,160,130,0.3)",
      transform: `rotate(${rotation}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`,
      opacity: interpolate(p, [0, 0.2], [0, 0.85], { extrapolateRight: "clamp" }),
    }} />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  HERO SVGs — 600-700px, gradient fills, multi-layer depth
// ═════════════════════════════════════════════════════════════════════════════

// ─── LOTUS FLOWER (S1 hero) ─────────────────────────────────────────────────
const HeroLotus: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.06) * 3;
  const tilt = noise2D("dg4lot", frame * 0.012, 0) * 1.5;
  return (
    <div style={{
      position: "absolute", left: 540 - 175, top: 220 + breathe,
      transform: `scale(${scale}) rotate(${tilt}deg)`, opacity: op,
      transformOrigin: "center center",
    }}>
      <svg width={350} height={650} viewBox="0 0 350 650">
        <defs>
          <radialGradient id="lotCentI4" cx="50%" cy="45%">
            <stop offset="0%" stopColor="#f5d040" />
            <stop offset="60%" stopColor="#e8b830" />
            <stop offset="100%" stopColor="#d4a020" />
          </radialGradient>
          <linearGradient id="lotPetI4a" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#fce8ec" />
            <stop offset="50%" stopColor="#f0b8c4" />
            <stop offset="100%" stopColor="#e89aa8" />
          </linearGradient>
          <linearGradient id="lotPetI4b" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#fdf0f2" />
            <stop offset="50%" stopColor="#f4c4d0" />
            <stop offset="100%" stopColor="#e8a0b0" />
          </linearGradient>
          <linearGradient id="lotStemI4" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#6a9e5c" />
            <stop offset="100%" stopColor="#4a7a3c" />
          </linearGradient>
          <filter id="lotShadI4">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#000" floodOpacity="0.10" />
          </filter>
        </defs>
        {/* Stem */}
        <path d="M175 420 C172 470, 178 530, 175 600 C173 610, 177 620, 175 640" fill="none" stroke="url(#lotStemI4)" strokeWidth={6} strokeLinecap="round" />
        {/* Left leaf */}
        <path d="M175 520 C140 500, 80 490, 60 510 C50 525, 70 540, 100 535 C130 530, 160 525, 175 520 Z" fill="#5a8e4c" opacity={0.7} />
        {/* Right leaf */}
        <path d="M175 480 C210 460, 270 455, 290 475 C300 490, 280 505, 250 500 C220 495, 190 485, 175 480 Z" fill="#6a9e5c" opacity={0.65} />
        {/* Outer petals (back) */}
        <path d="M175 280 C120 260, 50 200, 40 140 C35 100, 60 70, 100 90 C140 110, 170 180, 175 280 Z" fill="url(#lotPetI4b)" opacity={0.6} filter="url(#lotShadI4)" />
        <path d="M175 280 C230 260, 300 200, 310 140 C315 100, 290 70, 250 90 C210 110, 180 180, 175 280 Z" fill="url(#lotPetI4b)" opacity={0.6} />
        <path d="M175 280 C130 240, 30 250, 15 200 C5 160, 40 130, 80 160 C120 190, 160 250, 175 280 Z" fill="url(#lotPetI4a)" opacity={0.55} />
        <path d="M175 280 C220 240, 320 250, 335 200 C345 160, 310 130, 270 160 C230 190, 190 250, 175 280 Z" fill="url(#lotPetI4a)" opacity={0.55} />
        {/* Inner petals (front) */}
        <path d="M175 300 C140 270, 90 220, 80 170 C75 140, 100 120, 130 150 C155 175, 170 240, 175 300 Z" fill="url(#lotPetI4a)" filter="url(#lotShadI4)" />
        <path d="M175 300 C210 270, 260 220, 270 170 C275 140, 250 120, 220 150 C195 175, 180 240, 175 300 Z" fill="url(#lotPetI4a)" />
        <path d="M175 300 C155 260, 120 200, 115 160 C112 130, 135 115, 155 145 C168 170, 173 240, 175 300 Z" fill="#f8d0d8" opacity={0.8} />
        <path d="M175 300 C195 260, 230 200, 235 160 C238 130, 215 115, 195 145 C182 170, 177 240, 175 300 Z" fill="#f8d0d8" opacity={0.8} />
        {/* Center pod */}
        <ellipse cx="175" cy="310" rx="30" ry="25" fill="url(#lotCentI4)" />
        <circle cx="165" cy="305" r="4" fill="#c89020" opacity={0.6} />
        <circle cx="180" cy="300" r="3" fill="#c89020" opacity={0.5} />
        <circle cx="175" cy="315" r="3.5" fill="#c89020" opacity={0.55} />
        {/* Water ripple base */}
        <ellipse cx="175" cy="430" rx="90" ry="12" fill="none" stroke="#a0c8d8" strokeWidth={1} opacity={0.25} />
        <ellipse cx="175" cy="440" rx="120" ry="10" fill="none" stroke="#a0c8d8" strokeWidth={0.7} opacity={0.15} />
      </svg>
    </div>
  );
};

// ─── ALARM CLOCK (S2 hero) ──────────────────────────────────────────────────
const HeroAlarm: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const shake = Math.sin(frame * 0.8) * 2 * Math.max(0, 1 - (frame - 48) / 30);
  const tilt = noise2D("dg4alm", frame * 0.015, 0) * 1.5 + shake;
  return (
    <div style={{
      position: "absolute", left: 540 - 160, top: 230,
      transform: `scale(${scale}) rotate(${tilt}deg)`, opacity: op,
      transformOrigin: "center center",
    }}>
      <svg width={320} height={620} viewBox="0 0 320 620">
        <defs>
          <radialGradient id="clkBodyI4" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#e8e4dc" />
            <stop offset="50%" stopColor="#d0ccc4" />
            <stop offset="100%" stopColor="#b8b4ac" />
          </radialGradient>
          <radialGradient id="clkFaceI4" cx="50%" cy="45%">
            <stop offset="0%" stopColor="#fffff8" />
            <stop offset="80%" stopColor="#f5f0e8" />
            <stop offset="100%" stopColor="#e8e0d8" />
          </radialGradient>
          <linearGradient id="clkBellI4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8c0b0" />
            <stop offset="50%" stopColor="#a09888" />
            <stop offset="100%" stopColor="#888070" />
          </linearGradient>
          <filter id="clkShadI4">
            <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#000" floodOpacity="0.12" />
          </filter>
        </defs>
        {/* Legs */}
        <path d="M100 500 C95 530, 80 560, 70 580" fill="none" stroke="#888" strokeWidth={6} strokeLinecap="round" />
        <path d="M220 500 C225 530, 240 560, 250 580" fill="none" stroke="#888" strokeWidth={6} strokeLinecap="round" />
        {/* Bells */}
        <ellipse cx="90" cy="140" rx="50" ry="35" fill="url(#clkBellI4)" />
        <ellipse cx="230" cy="140" rx="50" ry="35" fill="url(#clkBellI4)" />
        {/* Hammer */}
        <rect x="148" y="100" width="24" height="8" rx="4" fill="#666" />
        <circle cx="160" cy="95" r="10" fill="#888" />
        {/* Body */}
        <circle cx="160" cy="310" r="155" fill="url(#clkBodyI4)" filter="url(#clkShadI4)" />
        {/* Face */}
        <circle cx="160" cy="310" r="130" fill="url(#clkFaceI4)" />
        {/* Hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const outer = 118;
          const inner = i % 3 === 0 ? 100 : 106;
          return (
            <line key={i}
              x1={160 + Math.cos(angle) * inner} y1={310 + Math.sin(angle) * inner}
              x2={160 + Math.cos(angle) * outer} y2={310 + Math.sin(angle) * outer}
              stroke={PRIMARY} strokeWidth={i % 3 === 0 ? 3 : 1.5} strokeLinecap="round"
            />
          );
        })}
        {/* Hour hand pointing ~7 */}
        <line x1="160" y1="310" x2="125" y2="370" stroke={PRIMARY} strokeWidth={4} strokeLinecap="round" />
        {/* Minute hand pointing ~12 */}
        <line x1="160" y1="310" x2="160" y2="210" stroke={PRIMARY} strokeWidth={2.5} strokeLinecap="round" />
        {/* Center dot */}
        <circle cx="160" cy="310" r="5" fill={ACCENT} />
        {/* Stress lines radiating outward */}
        {[45, 135, 225, 315].map((deg, i) => {
          const a = deg * (Math.PI / 180);
          const vis = interpolate(p, [0.5, 0.8], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <line key={i}
              x1={160 + Math.cos(a) * 170} y1={310 + Math.sin(a) * 170}
              x2={160 + Math.cos(a) * 200} y2={310 + Math.sin(a) * 200}
              stroke={ACCENT} strokeWidth={2} opacity={vis} strokeLinecap="round"
            />
          );
        })}
      </svg>
    </div>
  );
};

// ─── MEDITATION FIGURE + ZEN CIRCLE (S3 hero) ──────────────────────────────
const HeroMeditation: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.05) * 3;
  const tilt = noise2D("dg4med", frame * 0.01, 0) * 1;
  // Zen circle draw-on animation
  const zenDash = 1200;
  const zenOff = interpolate(p, [0.2, 1], [zenDash, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: 540 - 175, top: 200 + breathe,
      transform: `scale(${scale}) rotate(${tilt}deg)`, opacity: op,
      transformOrigin: "center center",
    }}>
      <svg width={350} height={660} viewBox="0 0 350 660">
        <defs>
          <radialGradient id="medBodyI4" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#4a4a4a" />
            <stop offset="60%" stopColor="#2a2a2a" />
            <stop offset="100%" stopColor="#1a1a1a" />
          </radialGradient>
          <radialGradient id="medGlowI4" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#f5e8d0" />
            <stop offset="40%" stopColor="#e8d4b0" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="medShadI4">
            <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000" floodOpacity="0.10" />
          </filter>
        </defs>
        {/* Glow behind figure */}
        <ellipse cx="175" cy="360" rx="160" ry="170" fill="url(#medGlowI4)" opacity={0.3} />
        {/* Zen circle (enso) */}
        <circle cx="175" cy="340" r="150" fill="none" stroke={PRIMARY} strokeWidth={4}
          strokeDasharray={zenDash} strokeDashoffset={zenOff}
          strokeLinecap="round" opacity={0.6}
        />
        {/* Seated figure - cross-legged */}
        {/* Head */}
        <circle cx="175" cy="240" r="28" fill="url(#medBodyI4)" filter="url(#medShadI4)" />
        {/* Neck */}
        <rect x="168" y="265" width="14" height="18" rx="4" fill="#2a2a2a" />
        {/* Torso - broad shoulders tapering */}
        <path d="M115 290 C115 280, 135 275, 175 278 C215 275, 235 280, 235 290 L230 400 C220 410, 175 415, 130 410 L115 290 Z" fill="url(#medBodyI4)" filter="url(#medShadI4)" />
        {/* Left arm resting on knee */}
        <path d="M120 310 C100 330, 85 360, 95 400 C100 415, 120 420, 135 415" fill="none" stroke="#2a2a2a" strokeWidth={16} strokeLinecap="round" />
        {/* Right arm resting on knee */}
        <path d="M230 310 C250 330, 265 360, 255 400 C250 415, 230 420, 215 415" fill="none" stroke="#2a2a2a" strokeWidth={16} strokeLinecap="round" />
        {/* Crossed legs */}
        <path d="M135 400 C110 430, 80 450, 75 470 C72 485, 90 490, 110 480 C140 465, 155 440, 160 420" fill="#2a2a2a" />
        <path d="M215 400 C240 430, 270 450, 275 470 C278 485, 260 490, 240 480 C210 465, 195 440, 190 420" fill="#2a2a2a" />
        {/* Hands (small circles) */}
        <circle cx="105" cy="415" r="10" fill="#3a3a3a" />
        <circle cx="245" cy="415" r="10" fill="#3a3a3a" />
        {/* Ground shadow */}
        <ellipse cx="175" cy="500" rx="110" ry="15" fill="#000" opacity={0.06} />
        {/* Floating particles around figure */}
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i * 72 + frame * 0.5) * (Math.PI / 180);
          const radius = 120 + Math.sin(frame * 0.03 + i) * 10;
          return (
            <circle key={i}
              cx={175 + Math.cos(angle) * radius}
              cy={340 + Math.sin(angle) * radius}
              r={2} fill={ACCENT} opacity={0.25}
            />
          );
        })}
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0;
  const E = 48;
  const fl = frame - S;
  if (frame < S || frame >= E) return null;

  const cam = useCamera(frame, "dg4s1");
  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const exitOp = interpolate(frame, [E - 6, E], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg: leaf shadows + oversized letter */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <LeafShadows seed="dg4s1" frame={frame} />
        <div style={{
          position: "absolute", left: -40, top: 100,
          fontSize: 380, fontFamily: inter, fontWeight: 900,
          color: OVERSIZED_COLOR, opacity: 0.04, lineHeight: 0.85,
          pointerEvents: "none",
        }}>B</div>
      </div>

      {/* Z1 — Props + torn note + red string */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <TornNote frame={frame} delay={S + 2} />
        <PropPen x={60} y={120} frame={frame} delay={S + 4} />
        <PropClip x={80} y={1450} frame={frame} delay={S + 6} />
        <RedString x1={100} y1={300} x2={900} y2={800} frame={frame} delay={S + 10} seed="dg4s1a" />
        <Thumbtack x={530} y={360} />
      </div>

      {/* Z2 — Hero: Lotus flower (DOMINANT, 600-700px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroLotus frame={frame} delay={S + 3} />
      </div>

      {/* Z3 — Text (ANCHORED, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Connector: small italic */}
        <div style={{
          position: "absolute", left: 100, top: 1080,
          fontFamily: playfairIt, fontSize: 22, fontStyle: "italic",
          color: MUTED, opacity: interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          just
        </div>
        {/* Keyword: HUGE */}
        <CharStagger
          text="BREATHE"
          delay={S + 10}
          fontSize={100}
          fontWeight={900}
          fontFamily={inter}
          color={ACCENT}
          from="bottom"
          springConfig={SPRINGS.elastic}
          style={{ position: "absolute", left: 100, top: 1110 }}
        />
      </div>

      {/* Z4 — Foreground (inverse parallax) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), pointerEvents: "none" }}>
        <Ghost t="CALM" f={frame} s="dg4g1" fs={220} x={600} y={1500} r={2}
          c="rgba(0,0,0,0.03)" fontFamily={inter} />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 48;
  const E = 96;
  const fl = frame - S;
  if (frame < S || frame >= E) return null;

  const cam = useCamera(frame, "dg4s2");
  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [0.97, 1]);
  const zoomIn = interpolate(fl, [0, 48], [1, 1.03], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const enterOp = interpolate(frame, [S, S + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [E - 6, E], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      opacity: Math.min(enterOp, exitOp),
      transform: `scale(${openScale * zoomIn * cam.wZ}) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg: leaf shadows + oversized letter */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <LeafShadows seed="dg4s2" frame={frame} />
        <div style={{
          position: "absolute", left: 650, top: 80,
          fontSize: 350, fontFamily: inter, fontWeight: 900,
          color: OVERSIZED_COLOR, opacity: 0.05, lineHeight: 0.85,
          pointerEvents: "none",
        }}>C</div>
      </div>

      {/* Z1 — Props + red strings */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <PropTape x={800} y={1500} frame={frame} delay={S + 4} rotation={8} />
        <RedString x1={50} y1={200} x2={1000} y2={700} frame={frame} delay={S + 8} seed="dg4s2a" />
        <RedString x1={900} y1={300} x2={200} y2={900} frame={frame} delay={S + 12} seed="dg4s2b" />
      </div>

      {/* Z2 — Hero: Alarm clock (DOMINANT, ~600px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroAlarm frame={frame} delay={S + 2} />
      </div>

      {/* Z3 — Text (ANCHORED) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 100, top: 1080,
          fontFamily: inter, fontSize: 22, fontWeight: 300, fontStyle: "italic",
          color: MUTED, opacity: interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          your morning
        </div>
        <CharStagger
          text="CORTISOL"
          delay={S + 10}
          fontSize={95}
          fontWeight={900}
          fontFamily={inter}
          color={ACCENT}
          from="scale"
          springConfig={SPRINGS.elastic}
          style={{ position: "absolute", left: 100, top: 1110 }}
        />
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), pointerEvents: "none" }}>
        <Ghost t="STRESS" f={frame} s="dg4g2" fs={200} x={-30} y={1550} r={-3}
          c="rgba(0,0,0,0.03)" fontFamily={inter} />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 96;
  const E = 144;
  const fl = frame - S;
  if (frame < S || frame >= E) return null;

  const cam = useCamera(frame, "dg4s3");
  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const slowZoom = interpolate(fl, [0, 48], [1, 1.02], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const enterOp = interpolate(frame, [S, S + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      opacity: enterOp,
      transform: `scale(${openScale * slowZoom * cam.wZ}) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg: leaf shadows + oversized letter */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <LeafShadows seed="dg4s3" frame={frame} />
        <div style={{
          position: "absolute", left: -20, top: 1300,
          fontSize: 360, fontFamily: inter, fontWeight: 900,
          color: OVERSIZED_COLOR, opacity: 0.04, lineHeight: 0.85,
          pointerEvents: "none",
        }}>Z</div>
      </div>

      {/* Z1 — Props + red string */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <PropClip x={920} y={150} frame={frame} delay={S + 5} rotation={-20} />
        <RedString x1={200} y1={150} x2={850} y2={850} frame={frame} delay={S + 10} seed="dg4s3a" />
      </div>

      {/* Z2 — Hero: Meditation figure + zen circle */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroMeditation frame={frame} delay={S + 2} />
      </div>

      {/* Z3 — Text (ANCHORED) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 100, top: 1080,
          fontFamily: playfairIt, fontSize: 22, fontStyle: "italic",
          color: MUTED, opacity: interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          it only takes
        </div>
        <CharStagger
          text="5 MINUTES"
          delay={S + 10}
          fontSize={100}
          fontWeight={900}
          fontFamily={inter}
          color={ACCENT}
          from="bottom"
          springConfig={SPRINGS.elastic}
          style={{ position: "absolute", left: 100, top: 1110 }}
        />
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), pointerEvents: "none" }}>
        <Ghost t="ZEN" f={frame} s="dg4g3" fs={240} x={550} y={1500} r={4}
          c="rgba(0,0,0,0.03)" fontFamily={inter} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════

export const DeskGridIter4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {/* Grid paper BG — rendered first, visible through everything */}
      <GridPaper />

      {/* Scenes */}
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />

      {/* Effects stack — LIGHT values (desk-grid template) */}
      <Grain opacity={0.025} />
      <LightLeak progress={interpolate(frame, [0, 72, 144], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="#fff8e8" />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};
