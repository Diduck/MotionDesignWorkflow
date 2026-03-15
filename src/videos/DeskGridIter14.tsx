/**
 * DeskGridIter14 — Dette Technique / Refactoring / Santé Projet
 * desk-grid template — dette-tech / cholestérol / cardiologue
 * Transcription: « La dette technique est comme le cholestérol. Un peu, c'est normal.
 *   Trop, ça tue le projet. Le refactoring est ton cardiologue. »
 *
 * Layout per scene (all different — ALL fixes from iter11-13 applied):
 * - S1 (f0-49):  hero-top + text-bottom — stethoscope SVG + "DETTE" MaskExpand
 * - S2 (f47-97): asymmetric diagonal — X icon left + ECG right + "TUE" CharStagger
 * - S3 (f95-144): crimson break — heart-circuit SVG + "REFACTORING" SplitReveal
 *
 * ALL FIXES APPLIED:
 * - FIX 1: Dual-layer architecture (camera wrapper + Z3 text outside)
 * - FIX 2: SL=240, SR=240, ST=320, SB=1840 (inset -120 compensation)
 * - FIX 3: contentOp=0.75 at frame 0, openBlur≤0.8, hero delay=0
 * - FIX 4: 3-zone fill (top 200-600, mid 600-1200, bottom 1200-1720) per scene
 * - FIX 5: Desk props (TornNote + FountainPen/Paperclip) in every scene
 * - FIX 6: RedStrings in all 3 scenes (white on crimson)
 * - FIX 7: EdgeBlur always
 * - FIX 8: 3 different accent words (DETTE, TUE, REFACTORING)
 * - FIX 9: No Easing.linear — Easing.bezier(0.16,1,0.3,1) or spring
 * - FIX 10: Visually distinct layout per scene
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
  Grain, Vignette, EdgeBlur,
} from "../lib/effects";
import {
  CharStagger, SplitReveal, MaskExpand,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (desk-grid) ──────────────────────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";
const CRIMSON = "#8b1a1a";
const CRIMSON_DEEP = "#4a0808";
const WHITE = "#f4f0ea";

// ─── INSET OFFSET CONSTANTS (camera wrapper has inset:-120) ──────────────────
// Elements inside camera wrapper are offset by 120px. These constants compensate:
// SL=240 means left:240 inside wrapper = left:120 on screen
const SL = 240; // safe left (120px on screen)
const SR = 240; // safe right margin (mirrors left)
const ST = 320; // safe top (200px on screen)
const SB = 1840; // safe bottom (1720px on screen)

const FPS = 24;

// ─── EASING (NO LINEAR ALLOWED) ──────────────────────────────────────────────
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

// ─── CAMERA WANDER HELPER (4 axes, noise2D) ───────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX HELPER (5 Z-layers: 0.15, 0.3, 0.55, 0, -0.3) ─────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER (opacity 0.30, clearly visible) ──────────────────────────────
const GridPaper: React.FC = () => {
  const spacing = 40;
  const cols = Math.ceil(1320 / spacing) + 1; // 1080 + 2*120 inset
  const rows = Math.ceil(2160 / spacing) + 1; // 1920 + 2*120 inset
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, opacity: 0.30 }}>
        {Array.from({ length: cols }, (_, i) => (
          <line key={`v${i}`} x1={i * spacing} y1={0} x2={i * spacing} y2={2160}
            stroke={GRID_LINE} strokeWidth={0.8} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * spacing} x2={1320} y2={i * spacing}
            stroke={GRID_LINE} strokeWidth={0.8} />
        ))}
        {Array.from({ length: cols }, (_, c) =>
          Array.from({ length: rows }, (_, r) => (
            <circle key={`d${c}_${r}`} cx={c * spacing} cy={r * spacing} r={2}
              fill={GRID_DOT} opacity={0.5} />
          ))
        )}
      </svg>
    </div>
  );
};

// ─── TORN NOTE ────────────────────────────────────────────────────────────────
// Positions are inside camera wrapper (inset:-120), so visual position on screen = x-120, y-120
const TornNote: React.FC<{
  x: number; y: number; w: number; h: number;
  rotation?: number; frame: number; delay?: number;
}> = ({ x, y, w, h, rotation = 3, frame, delay = 0 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.wobbly);
  const wobble = interpolate(p, [0, 1], [5, 0]);
  const scale = interpolate(p, [0, 1], [0.93, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: x - w / 2, top: y - h / 2,
      width: w, height: h,
      transform: `rotate(${rotation + wobble}deg) scale(${scale})`,
      opacity,
    }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <path
          d={`M8 4 ${Array.from({ length: 22 }, (_, i) => `L${(i / 22) * w} ${3 + Math.sin(i * 1.4) * 4}`).join(" ")} L${w - 4} 4 ${Array.from({ length: 32 }, (_, i) => `L${w - 3 + Math.sin(i * 0.8) * 3} ${(i / 32) * h}`).join(" ")} L${w - 4} ${h - 4} ${Array.from({ length: 22 }, (_, i) => `L${w - (i / 22) * w} ${h - 3 + Math.sin(i * 1.2) * 4}`).join(" ")} L4 ${h - 4} ${Array.from({ length: 32 }, (_, i) => `L${3 + Math.sin(i * 0.6) * 3} ${h - (i / 32) * h}`).join(" ")} Z`}
          fill={SURFACE} filter="drop-shadow(0 8px 15px rgba(0,0,0,0.12))"
        />
      </svg>
      {/* Red thumbtack */}
      <div style={{ position: "absolute", top: -12, left: w / 2 - 10 }}>
        <svg width={20} height={20} viewBox="0 0 20 20">
          <circle cx={10} cy={10} r={8} fill={ACCENT} />
          <circle cx={8} cy={8} r={3} fill="#e85a50" opacity={0.6} />
          <circle cx={10} cy={10} r={2} fill={CRIMSON} />
        </svg>
      </div>
    </div>
  );
};

// ─── RED STRINGS ──────────────────────────────────────────────────────────────
const RedStrings: React.FC<{
  frame: number; delay: number;
  paths?: string[];
  color?: string;
}> = ({ frame, delay, paths, color = STRING_RED }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2400;
  const defaultPaths = [
    "M-50 500 C320 450, 740 570, 1250 480",
    "M-30 760 C350 720, 780 840, 1230 760",
  ];
  return (
    <svg width={1320} height={2160} style={{ position: "absolute", inset: 0 }}>
      {(paths ?? defaultPaths).map((d, i) => (
        <path key={i} d={d}
          fill="none" stroke={color}
          strokeWidth={4 - i} strokeLinecap="round"
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
          opacity={1 - i * 0.15}
        />
      ))}
    </svg>
  );
};

// ─── LEAF SHADOWS ─────────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number; seed?: string; color?: string }> = ({
  frame, seed = "lf14", color = "#000",
}) => {
  const drift = noise2D(seed, frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1320} height={2160} viewBox="0 0 1320 2160">
        <path d="M200 380 C270 310, 470 340, 510 440 C460 410, 310 430, 200 380Z" fill={color} />
        <path d="M860 310 C930 255, 1100 285, 1120 385 C1060 355, 960 375, 860 310Z" fill={color} />
        <path d="M120 1040 C190 980, 400 1010, 430 1100 C380 1070, 230 1090, 120 1040Z" fill={color} />
        <path d="M880 1220 C940 1160, 1100 1185, 1120 1275 C1065 1245, 960 1265, 880 1220Z" fill={color} />
      </svg>
    </div>
  );
};

// ─── FOUNTAIN PEN ─────────────────────────────────────────────────────────────
const FountainPen: React.FC<{ x: number; y: number; rotation?: number }> = ({
  x, y, rotation = 42,
}) => (
  <div style={{
    position: "absolute", left: x, top: y,
    width: 180, height: 35,
    background: "linear-gradient(135deg, #333 0%, #1a1a1a 100%)",
    borderRadius: 4,
    transform: `rotate(${rotation}deg)`,
    boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
  }} />
);

// ─── PAPERCLIP ────────────────────────────────────────────────────────────────
const Paperclip: React.FC<{ x: number; y: number; rotation?: number }> = ({
  x, y, rotation = 15,
}) => (
  <div style={{
    position: "absolute", left: x, top: y,
    transform: `rotate(${rotation}deg)`,
  }}>
    <svg width={60} height={120} viewBox="0 0 60 120">
      <path d="M30 10 C45 10 55 20 55 35 C55 50 45 60 30 60 L20 60 C10 60 5 50 5 40 L5 20 C5 8 13 2 22 2 C31 2 38 8 38 20 L38 60 C38 72 30 78 22 78 C14 78 8 72 8 60 L8 25"
        fill="none" stroke="#aaa" strokeWidth={5} strokeLinecap="round"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.15))"
      />
      <path d="M30 10 C45 10 55 20 55 35 C55 50 45 60 30 60 L20 60 C10 60 5 50 5 40 L5 20 C5 8 13 2 22 2 C31 2 38 8 38 20 L38 60 C38 72 30 78 22 78 C14 78 8 72 8 60 L8 25"
        fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={2} strokeLinecap="round"
        opacity={0.5}
      />
    </svg>
  </div>
);

// ─── RIBBON WIPE ──────────────────────────────────────────────────────────────
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 14,
}) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50 }}>
      {[0, 4, 8].map((stagger, i) => {
        const p = interpolate(fl, [stagger, stagger + duration * 0.6], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: EASE_OUT,
        });
        return (
          <div key={i} style={{
            position: "absolute",
            left: -200 + p * 1480, top: 280 + i * 540,
            width: 1480, height: 7, backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.92, 0.92, 0]),
            transform: `rotate(${-3 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ─── STETHOSCOPE SVG HERO (Complex, 40+ paths, multi-gradient) ───────────────
const StethoscopeSVG: React.FC<{ size?: number }> = ({ size = 600 }) => (
  <svg width={size} height={size} viewBox="0 0 600 600" style={{ overflow: "visible" }}>
    <defs>
      {/* Main tube gradient */}
      <radialGradient id="tubeGrad14" cx="30%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#606060" />
        <stop offset="40%" stopColor="#333333" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      {/* Chest piece gradient */}
      <radialGradient id="chestGrad14" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#8a8a8a" />
        <stop offset="50%" stopColor="#4a4a4a" />
        <stop offset="100%" stopColor="#1f1f1f" />
      </radialGradient>
      {/* Diaphragm gradient */}
      <radialGradient id="diaphGrad14" cx="40%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#9a9a9a" />
        <stop offset="60%" stopColor="#5a5a5a" />
        <stop offset="100%" stopColor="#2a2a2a" />
      </radialGradient>
      {/* Glow halo */}
      <radialGradient id="glowHalo14" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(212,56,44,0.18)" />
        <stop offset="70%" stopColor="rgba(212,56,44,0.06)" />
        <stop offset="100%" stopColor="rgba(212,56,44,0)" />
      </radialGradient>
      {/* Rim light */}
      <radialGradient id="rimLight14" cx="80%" cy="20%" r="50%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
      {/* Highlight */}
      <linearGradient id="highlightGrad14" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
        <stop offset="50%" stopColor="rgba(255,255,255,0.05)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </linearGradient>
      <filter id="stethDrop14">
        <feDropShadow dx="0" dy="12" stdDeviation="20" floodColor="rgba(0,0,0,0.35)" />
      </filter>
      <filter id="stethGlow14">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    {/* Ambient glow halo behind */}
    <ellipse cx={300} cy={330} rx={220} ry={180}
      fill="url(#glowHalo14)" />

    {/* Drop shadow group */}
    <g filter="url(#stethDrop14)">

      {/* ── EARPIECE tubes — left */}
      <path d="M140 80 C120 100, 110 130, 115 160 C118 180, 125 200, 140 215"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={14} strokeLinecap="round" />
      <path d="M140 80 C120 100, 110 130, 115 160 C118 180, 125 200, 140 215"
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={5} strokeLinecap="round" />

      {/* ── EARPIECE tubes — right */}
      <path d="M460 80 C480 100, 490 130, 485 160 C482 180, 475 200, 460 215"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={14} strokeLinecap="round" />
      <path d="M460 80 C480 100, 490 130, 485 160 C482 180, 475 200, 460 215"
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={5} strokeLinecap="round" />

      {/* ── HEADSET arch */}
      <path d="M140 80 C180 30, 420 30, 460 80"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={16} strokeLinecap="round" />
      <path d="M140 80 C180 30, 420 30, 460 80"
        fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={6} strokeLinecap="round" />

      {/* Earpieces caps */}
      <ellipse cx={140} cy={78} rx={14} ry={10} fill="url(#chestGrad14)" />
      <ellipse cx={460} cy={78} rx={14} ry={10} fill="url(#chestGrad14)" />
      {/* Cap highlights */}
      <ellipse cx={136} cy={74} rx={6} ry={4} fill="rgba(255,255,255,0.3)" />
      <ellipse cx={456} cy={74} rx={6} ry={4} fill="rgba(255,255,255,0.3)" />

      {/* ── Y-JOIN piece */}
      <path d="M140 215 C180 240, 250 250, 300 260"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={14} strokeLinecap="round" />
      <path d="M460 215 C420 240, 350 250, 300 260"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={14} strokeLinecap="round" />
      {/* Y-join highlights */}
      <path d="M140 215 C180 240, 250 250, 300 260"
        fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={5} strokeLinecap="round" />
      <path d="M460 215 C420 240, 350 250, 300 260"
        fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={5} strokeLinecap="round" />

      {/* ── MAIN TUBE (long vertical) */}
      <path d="M300 260 C295 310, 290 360, 280 410 C265 470, 250 500, 240 540"
        fill="none" stroke="url(#tubeGrad14)" strokeWidth={18} strokeLinecap="round" />
      <path d="M300 260 C295 310, 290 360, 280 410 C265 470, 250 500, 240 540"
        fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={7} strokeLinecap="round" />

      {/* Tube texture details */}
      {[280, 320, 360, 400, 440, 480].map((y, i) => {
        const cx = 298 - i * 4;
        return (
          <ellipse key={i} cx={cx} cy={y} rx={9} ry={4}
            fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
        );
      })}

      {/* ── CONNECTOR to chest piece */}
      <ellipse cx={240} cy={548} rx={22} ry={15}
        fill="url(#chestGrad14)"
        stroke="rgba(255,255,255,0.1)" strokeWidth={1} />

      {/* ── CHEST PIECE — main disc */}
      <circle cx={240} cy={548} r={60}
        fill="url(#chestGrad14)" />
      {/* Chest piece rim */}
      <circle cx={240} cy={548} r={60}
        fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
      {/* Chest piece groove ring */}
      <circle cx={240} cy={548} r={52}
        fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={2} />
      <circle cx={240} cy={548} r={54}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1} />

      {/* ── DIAPHRAGM (membrane) */}
      <circle cx={240} cy={548} r={44}
        fill="url(#diaphGrad14)" />
      {/* Diaphragm texture concentric rings */}
      <circle cx={240} cy={548} r={36} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
      <circle cx={240} cy={548} r={28} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
      <circle cx={240} cy={548} r={20} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
      <circle cx={240} cy={548} r={10} fill="rgba(80,80,80,0.5)" />

      {/* Chest piece highlight (rim light) */}
      <circle cx={240} cy={548} r={60} fill="url(#rimLight14)" opacity={0.4} />

      {/* ── ACCENT RED ring — health indicator */}
      <circle cx={240} cy={548} r={64}
        fill="none" stroke={ACCENT} strokeWidth={3}
        strokeDasharray="20 8"
        opacity={0.5}
      />
    </g>

    {/* Highlight overlay */}
    <ellipse cx={200} cy={100} rx={160} ry={80}
      fill="url(#highlightGrad14)" opacity={0.6} />
  </svg>
);

// ─── ECG FLATLINE SVG ────────────────────────────────────────────────────────
const ECGLine: React.FC<{ frame: number; delay?: number; color?: string; width?: number }> = ({
  frame, delay = 0, color = ACCENT, width = 700,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const dashLen = 1400;
  return (
    <svg width={width} height={120} viewBox={`0 0 ${width} 120`}>
      {/* Grid lines behind ECG */}
      {[20, 40, 60, 80, 100].map((y) => (
        <line key={y} x1={0} y1={y} x2={width} y2={y}
          stroke="rgba(180,170,160,0.3)" strokeWidth={0.5} />
      ))}
      {[0, 100, 200, 300, 400, 500, 600, 700].map((x) => x <= width && (
        <line key={x} x1={x} y1={0} x2={x} y2={120}
          stroke="rgba(180,170,160,0.3)" strokeWidth={0.5} />
      ))}
      {/* ECG path — flatline then spike then flatline */}
      <path
        d={`M0 60 L${width * 0.3} 60 L${width * 0.35} 60 L${width * 0.38} 20 L${width * 0.42} 100 L${width * 0.46} 30 L${width * 0.5} 60 L${width} 60`}
        fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
      />
    </svg>
  );
};

// ─── HEART CIRCUIT SVG (Complex — S3 hero) ────────────────────────────────────
const HeartCircuitSVG: React.FC<{ size?: number }> = ({ size = 550 }) => (
  <svg width={size} height={size} viewBox="0 0 550 550" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="heartGrad14" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#e84040" />
        <stop offset="40%" stopColor="#c0202a" />
        <stop offset="80%" stopColor="#8b1a1a" />
        <stop offset="100%" stopColor="#4a0808" />
      </radialGradient>
      <radialGradient id="heartGlow14" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(212,56,44,0.4)" />
        <stop offset="60%" stopColor="rgba(139,26,26,0.2)" />
        <stop offset="100%" stopColor="rgba(139,26,26,0)" />
      </radialGradient>
      <radialGradient id="heartHighlight14" cx="30%" cy="25%" r="50%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
      <filter id="heartDrop14">
        <feDropShadow dx="0" dy="16" stdDeviation="24" floodColor="rgba(0,0,0,0.5)" />
      </filter>
      <filter id="heartGlowFilter14">
        <feGaussianBlur stdDeviation="12" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    {/* Outer glow halo */}
    <ellipse cx={275} cy={295} rx={220} ry={200}
      fill="url(#heartGlow14)" />

    <g filter="url(#heartDrop14)">
      {/* ── HEART SHAPE */}
      <path d="M275 480 C100 380 50 270 50 190 C50 110 110 60 175 60 C210 60 245 75 275 105 C305 75 340 60 375 60 C440 60 500 110 500 190 C500 270 450 380 275 480Z"
        fill="url(#heartGrad14)" />

      {/* Heart texture — muscle fibers */}
      <path d="M150 180 C180 160, 240 155, 275 175 C310 155, 370 160, 400 180"
        fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
      <path d="M120 230 C160 205, 230 200, 275 220 C320 200, 390 205, 430 230"
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={2} />
      <path d="M100 280 C145 252, 225 247, 275 268 C325 247, 405 252, 450 280"
        fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={2} />
      <path d="M130 330 C170 305, 240 298, 275 320 C310 298, 380 305, 420 330"
        fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={1.5} />

      {/* ── CIRCUIT BOARD PATTERN on heart */}
      {/* Horizontal traces */}
      <line x1={160} y1={200} x2={240} y2={200} stroke="rgba(180,220,255,0.35)" strokeWidth={2} />
      <line x1={240} y1={200} x2={240} y2={230} stroke="rgba(180,220,255,0.35)" strokeWidth={2} />
      <line x1={240} y1={230} x2={310} y2={230} stroke="rgba(180,220,255,0.35)" strokeWidth={2} />
      <line x1={310} y1={230} x2={310} y2={200} stroke="rgba(180,220,255,0.35)" strokeWidth={2} />
      <line x1={310} y1={200} x2={380} y2={200} stroke="rgba(180,220,255,0.35)" strokeWidth={2} />

      {/* Vertical traces */}
      <line x1={190} y1={180} x2={190} y2={280} stroke="rgba(180,220,255,0.25)" strokeWidth={1.5} />
      <line x1={275} y1={150} x2={275} y2={380} stroke="rgba(180,220,255,0.3)" strokeWidth={2} />
      <line x1={360} y1={180} x2={360} y2={280} stroke="rgba(180,220,255,0.25)" strokeWidth={1.5} />

      {/* Circuit nodes */}
      {[[160,200],[240,200],[240,230],[310,230],[310,200],[380,200],[190,230],[360,230]].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={4}
          fill="rgba(100,180,255,0.6)" stroke="rgba(100,180,255,0.9)" strokeWidth={1} />
      ))}

      {/* Central chip */}
      <rect x={248} y={248} width={54} height={54} rx={4}
        fill="rgba(20,40,80,0.5)" stroke="rgba(100,180,255,0.5)" strokeWidth={1.5} />
      {/* Chip pins left */}
      {[255,265,275,285].map((y) => (
        <line key={`cl${y}`} x1={240} y1={y} x2={248} y2={y}
          stroke="rgba(100,180,255,0.5)" strokeWidth={1.5} />
      ))}
      {/* Chip pins right */}
      {[255,265,275,285].map((y) => (
        <line key={`cr${y}`} x1={302} y1={y} x2={310} y2={y}
          stroke="rgba(100,180,255,0.5)" strokeWidth={1.5} />
      ))}
      {/* Chip pins top */}
      {[260,270,280,290].map((x) => (
        <line key={`ct${x}`} x1={x} y1={240} x2={x} y2={248}
          stroke="rgba(100,180,255,0.5)" strokeWidth={1.5} />
      ))}
      {/* Chip inner marks */}
      <text x={275} y={276} textAnchor="middle" fontSize={10}
        fill="rgba(100,200,255,0.7)" fontFamily="monospace">RE</text>

      {/* ── Pulsing aorta (top) */}
      <path d="M240 105 C240 80, 260 65, 275 60 C290 65, 310 80, 310 105"
        fill="none" stroke="rgba(255,150,150,0.4)" strokeWidth={8}
        strokeLinecap="round" />

      {/* Highlight on heart */}
      <path d="M275 480 C100 380 50 270 50 190 C50 110 110 60 175 60 C210 60 245 75 275 105 C305 75 340 60 375 60 C440 60 500 110 500 190 C500 270 450 380 275 480Z"
        fill="url(#heartHighlight14)" opacity={0.6} />

      {/* Outer rim light */}
      <path d="M275 480 C100 380 50 270 50 190 C50 110 110 60 175 60 C210 60 245 75 275 105 C305 75 340 60 375 60 C440 60 500 110 500 190 C500 270 450 380 275 480Z"
        fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
    </g>
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "La DETTE technique" — hero-top + text-bottom layout
//  Frames: 0–49
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open (fast, resolves 6-8 frames)
  const openP = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp" });

  // Camera exit — accelerate to right
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * 180;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.08;

  const cam = useCamera(frame, "i14s1");
  const camX = cam.wX + exitX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.75 (FIX 3)
  const contentOp = interpolate(fl, [0, 4], [0.75, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Hero stethoscope — delay=0 (visible frame 1, FIX 3)
  const heroP = sp(fl, 0, FPS, SPRINGS.snappy);
  const heroOp = interpolate(heroP, [0, 0.3], [0.6, 1], { extrapolateRight: "clamp" });
  const heroTY = interpolate(heroP, [0, 1], [-20, 0]);

  // "technique" connector above DETTE — delay 4
  const connP = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [12, 0]);

  // "cholestérol" pill — delay 12
  const pillP = sp(fl, 12, FPS, SPRINGS.snappy);
  const pillOp = interpolate(pillP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const pillTY = interpolate(pillP, [0, 1], [16, 0]);

  // Health meter progress bar — delay 16, fills to 0.72 (cholesterol level)
  const barFill = interpolate(fl, [16, 42], [0, 0.72], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const barOp = interpolate(fl, [16, 24], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Lower zone label
  const lowerOp = interpolate(fl, [20, 30], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Red strings — delay 6
  const stringsDelay = 6;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ── CAMERA WRAPPER — Z0, Z1, Z2, Z4 only ────────────────────────────── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg: grid paper + leaf shadows + oversized ghost "D" */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf14s1" />
            {/* Oversized "D" — barely visible texture, EXEMPT from safe margins */}
            <div style={{
              position: "absolute", left: 80, top: 600,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>D</div>
          </div>

          {/* Z1 — decorative: torn note + red strings + fountain pen */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            {/* Torn note behind hero — smaller than hero (400x300 ≈ hero area) */}
            {/* Position: centered at x=540→660 wrapper, top=320→260 wrapper (top+120 compensation) */}
            <TornNote x={660} y={420} w={500} h={340} rotation={-2} frame={fl} delay={1} />
            {/* Red strings — horizontal across mid */}
            <RedStrings frame={fl} delay={stringsDelay}
              paths={[
                `M-50 ${ST + 780} C${SL + 100} ${ST + 730}, ${SL + 500} ${ST + 850}, 1250 ${ST + 770}`,
                `M-30 ${ST + 1020} C${SL + 150} ${ST + 975}, ${SL + 520} ${ST + 1090}, 1220 ${ST + 1010}`,
              ]}
            />
            {/* Fountain pen — top-left corner inside wrapper */}
            <FountainPen x={SL - 120} y={ST - 200} rotation={38} />
          </div>

          {/* Z2 — mid: stethoscope SVG hero + pill + progress bar */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* Stethoscope hero — centered at wrapper coords, top zone (top 200-600 on screen = ST to ST+400) */}
            {/* wrapper: left=540-300=240=SL, top=ST=320 */}
            <div style={{
              position: "absolute",
              left: SL, top: ST,
              width: 600, height: 600,
              opacity: heroOp,
              transform: `translateY(${heroTY}px)`,
            }}>
              <StethoscopeSVG size={600} />
            </div>

            {/* "cholestérol" pill — bottom zone, left=SL, top≈SB-480=1360 on screen → wrapper: 1480 */}
            <div style={{
              position: "absolute", left: SL, top: 1480,
              opacity: pillOp,
              transform: `translateY(${pillTY}px)`,
            }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 10,
                padding: "10px 24px",
                border: `2px solid ${ACCENT}`,
                borderRadius: 4,
                backgroundColor: "rgba(212,56,44,0.08)",
              }}>
                <span style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 18,
                  color: ACCENT, letterSpacing: "0.12em",
                }}>CHOLESTÉROL</span>
              </div>
            </div>

            {/* Health meter label */}
            <div style={{
              position: "absolute", left: SL, top: 1570,
              opacity: barOp,
            }}>
              <div style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 16, color: MUTED, letterSpacing: "0.08em",
                marginBottom: 8,
              }}>niveau de dette technique</div>
              <div style={{
                width: 560, height: 8,
                backgroundColor: "rgba(180,170,160,0.3)",
                borderRadius: 4,
              }}>
                <div style={{
                  width: 560 * barFill, height: 8,
                  background: `linear-gradient(90deg, #f0a020 0%, ${ACCENT} 100%)`,
                  borderRadius: 4,
                }} />
              </div>
            </div>

            {/* Lower zone caption */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1680,
              opacity: lowerOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: MUTED, letterSpacing: "0.05em",
              }}>un peu, c'est normal.</span>
            </div>

            {/* Dots row — decorative bottom filler */}
            <div style={{
              position: "absolute", left: SL, top: 1740,
              display: "flex", gap: 12,
              opacity: lowerOp * 0.7,
            }}>
              {[0,1,2,3,4].map((i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  backgroundColor: i === 0 ? ACCENT : "rgba(180,170,160,0.5)",
                }} />
              ))}
            </div>

          </div>

          {/* Z4 — foreground bokeh (inverse parallax) */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -60, top: 1700,
              width: 240, height: 240, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.06) 0%, transparent 70%)",
              filter: "blur(32px)",
            }} />
            <div style={{
              position: "absolute", right: -40, top: 460,
              width: 180, height: 180, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(180,170,160,0.12) 0%, transparent 70%)",
              filter: "blur(24px)",
            }} />
          </div>

        </div>

        {/* Effects inside camera wrapper */}
        <Grain opacity={0.025} />
        <Vignette i={0.08} />
      </div>

      {/* ── Z3 TEXT — OUTSIDE camera wrapper, TRUE pixel positions on screen ── */}
      <div style={{ position: "absolute", inset: 0 }}>

        {/* "technique" connector — above "DETTE" */}
        {/* left:120, right:120, top:950 (centered in middle zone) */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 950,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 26, color: MUTED, letterSpacing: "0.04em",
          }}>technique</span>
        </div>

        {/* "DETTE" accent — MaskExpand, hero mid zone */}
        {/* left:120, right:120, top:995 */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 995,
          textAlign: "center",
        }}>
          <MaskExpand delay={6} shape="circle" springConfig={SPRINGS.heavy} id="mask-dette-s1">
            <span style={{
              fontFamily: inter, fontWeight: 900, fontSize: 120,
              color: ACCENT, lineHeight: 1, letterSpacing: "-0.02em",
              display: "block",
            }}>DETTE</span>
          </MaskExpand>
        </div>

        {/* "comme le cholestérol" sub-connector */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 1140,
          textAlign: "center",
          opacity: connOp,
        }}>
          <span style={{
            fontFamily: playfairIt, fontSize: 26,
            color: PRIMARY, letterSpacing: "0.03em",
          }}>comme le cholestérol.</span>
        </div>

      </div>

      {/* EdgeBlur — always (FIX 7) */}
      <EdgeBlur intensity={30} color="rgba(240,237,232,0.5)" />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Trop, ça TUE le projet" — asymmetric diagonal layout
//  Frames: 47–97
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera — slide in from left
  const openP = sp(fl, 0, FPS, { stiffness: 140, damping: 22, mass: 0.6 });
  const openX = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  // Camera exit — scale punch up
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.1;

  const cam = useCamera(frame, "i14s2");
  const camX = cam.wX + openX;
  const camY = cam.wY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.75 (FIX 3)
  const contentOp = interpolate(fl, [0, 4], [0.75, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // X icon — top-left, delay=0
  const xP = sp(fl, 0, FPS, SPRINGS.elastic);
  const xOp = interpolate(xP, [0, 0.35], [0.6, 1], { extrapolateRight: "clamp" });
  const xScale = interpolate(xP, [0, 1], [0.8, 1]);

  // ECG flatline — delay 4
  const ecgDelay = 4;

  // Status bars — delay 10
  const statusItems = [
    { label: "DETTE ACCUMULÉE", width: 0.90 },
    { label: "BUGS PRODUITS", width: 0.75 },
    { label: "VÉLOCITÉ ÉQUIPE", width: 0.15 },
  ];

  // Diagonal tape strip — decorative
  const tapeOp = interpolate(fl, [6, 14], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Red strings — delay 5
  const stringsDelay = 5;

  // Top label — delay 2
  const topOp = interpolate(fl, [2, 10], [0, 0.65], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // TornNote — delay 3
  // Paperclip — diagonal top-right

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ── CAMERA WRAPPER ── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf14s2" />
            {/* Oversized "X" ghost */}
            <div style={{
              position: "absolute", left: 260, top: 580,
              fontFamily: inter, fontWeight: 900, fontSize: 400,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>X</div>
          </div>

          {/* Z1 — decorative: torn note + red strings + paperclip */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            {/* Torn note — under ECG, bottom-right area */}
            {/* x=900→780 on screen, y=1050→930 on screen, wrapper offsets: +120 each */}
            <TornNote x={SL + 620} y={ST + 620} w={480} h={280} rotation={4} frame={fl} delay={3} />
            {/* Red strings — diagonal */}
            <RedStrings frame={fl} delay={stringsDelay}
              paths={[
                `M-50 ${ST + 300} C${SL + 80} ${ST + 260}, ${SL + 480} ${ST + 380}, 1250 ${ST + 300}`,
                `M-30 ${ST + 560} C${SL + 200} ${ST + 520}, ${SL + 540} ${ST + 640}, 1220 ${ST + 560}`,
              ]}
            />
            {/* Paperclip — top-right */}
            <Paperclip x={SL + 740} y={ST - 80} rotation={20} />
          </div>

          {/* Z2 — visual elements */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* Top zone label */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: ST,
              textAlign: "center", opacity: topOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 22, color: MUTED, letterSpacing: "0.05em",
              }}>trop, ça tue le projet.</span>
            </div>

            {/* X ICON — top-left diagonal, large 220px */}
            {/* left=SL=240, top=ST+40=360 → screen: left=120, top=240 */}
            <div style={{
              position: "absolute", left: SL, top: ST + 40,
              width: 220, height: 220,
              opacity: xOp,
              transform: `scale(${xScale})`,
            }}>
              <svg width={220} height={220} viewBox="0 0 220 220">
                <defs>
                  <radialGradient id="xBg14" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(212,56,44,0.12)" />
                    <stop offset="100%" stopColor="rgba(212,56,44,0)" />
                  </radialGradient>
                  <filter id="xDrop14">
                    <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(212,56,44,0.2)" />
                  </filter>
                </defs>
                <circle cx={110} cy={110} r={100} fill="url(#xBg14)" />
                <circle cx={110} cy={110} r={100}
                  fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.3}
                  strokeDasharray="12 6" />
                <g filter="url(#xDrop14)">
                  <line x1={30} y1={30} x2={190} y2={190}
                    stroke={ACCENT} strokeWidth={18} strokeLinecap="round" />
                  <line x1={190} y1={30} x2={30} y2={190}
                    stroke={ACCENT} strokeWidth={18} strokeLinecap="round" />
                </g>
                {/* Highlight */}
                <line x1={30} y1={30} x2={190} y2={190}
                  stroke="rgba(255,255,255,0.2)" strokeWidth={6} strokeLinecap="round" />
                <line x1={190} y1={30} x2={30} y2={190}
                  stroke="rgba(255,255,255,0.2)" strokeWidth={6} strokeLinecap="round" />
              </svg>
            </div>

            {/* ECG flatline — bottom-right, diagonal complement to X */}
            {/* left=SL+200=440, top=ST+700=1020 → screen: left=320, top=900 */}
            <div style={{
              position: "absolute", left: SL + 200, top: ST + 700,
              opacity: interpolate(fl, [ecgDelay, ecgDelay + 8], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <ECGLine frame={fl} delay={ecgDelay} color={ACCENT} width={600} />
            </div>

            {/* "le projet" label under ECG */}
            <div style={{
              position: "absolute", left: SL + 260, top: ST + 840,
              opacity: interpolate(fl, [10, 18], [0, 0.6], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: MUTED,
              }}>le projet → flatline</span>
            </div>

            {/* Tape diagonal strip decoration */}
            <div style={{
              position: "absolute", left: SL + 300, top: ST + 340,
              width: 400, height: 28,
              background: "rgba(210,200,185,0.35)",
              transform: "rotate(-12deg)",
              opacity: tapeOp,
              borderRadius: 2,
            }} />

            {/* STATUS BARS — bottom zone, left=SL, top=SB-480=1360 → screen: 1240 */}
            {statusItems.map(({ label, width }, i) => {
              const barFadeIn = interpolate(fl, [10 + i * 4, 22 + i * 4], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const barGrow = interpolate(fl, [14 + i * 4, 38 + i * 4], [0, width * 640], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: EASE_OUT,
              });
              const barColor = label === "VÉLOCITÉ ÉQUIPE" ? "#6a8cad" : ACCENT;
              return (
                <div key={label} style={{
                  position: "absolute", left: SL, top: SB - 480 + i * 120,
                  opacity: barFadeIn,
                }}>
                  <div style={{
                    fontFamily: inter, fontWeight: 900, fontSize: 14,
                    color: MUTED, letterSpacing: "0.1em",
                    marginBottom: 8,
                  }}>{label}</div>
                  <div style={{
                    width: 640, height: 6,
                    backgroundColor: "rgba(180,170,160,0.3)",
                    borderRadius: 3,
                  }}>
                    <div style={{
                      width: barGrow, height: 6,
                      backgroundColor: barColor,
                      borderRadius: 3,
                    }} />
                  </div>
                  <div style={{
                    fontFamily: inter, fontWeight: 900, fontSize: 14,
                    color: barColor, marginTop: 4,
                  }}>{Math.round(width * 100)}%</div>
                </div>
              );
            })}

          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", right: -60, top: 1700,
              width: 220, height: 220, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.07) 0%, transparent 70%)",
              filter: "blur(32px)",
            }} />
          </div>

        </div>

        <Grain opacity={0.025} />
        <Vignette i={0.08} />
      </div>

      {/* ── Z3 TEXT — OUTSIDE camera wrapper ── */}
      <div style={{ position: "absolute", inset: 0 }}>

        {/* "trop ça" connector above "TUE" */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 760,
          textAlign: "center",
          opacity: interpolate(fl, [4, 12], [0, 0.7], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          }),
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 24, color: MUTED, letterSpacing: "0.04em",
          }}>trop ça</span>
        </div>

        {/* "TUE" CharStagger — from="scale", ACCENT color, 110px */}
        {/* top:805 ≥ 200 ✓ — left:120, right:120 ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 805,
          textAlign: "center",
        }}>
          <CharStagger
            text="TUE"
            delay={8}
            charGap={3}
            fontSize={110}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT}
            from="scale"
            springConfig={SPRINGS.elastic}
            style={{ letterSpacing: "-0.01em", lineHeight: 1, justifyContent: "center" }}
          />
        </div>

        {/* "le projet" connector below TUE */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 940,
          textAlign: "center",
          opacity: interpolate(fl, [10, 18], [0, 0.65], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          }),
        }}>
          <span style={{
            fontFamily: playfairIt, fontSize: 26,
            color: PRIMARY, letterSpacing: "0.03em",
          }}>le projet.</span>
        </div>

      </div>

      <EdgeBlur intensity={30} color="rgba(240,237,232,0.5)" />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Le REFACTORING est ton cardiologue" — crimson break
//  Frames: 95–144
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0) return null;

  // Camera — drop in from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  // Slow dolly right (no Easing.linear — use bezier)
  const dollyX = interpolate(fl, [0, END - START], [0, 8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.0, 0.0, 0.4, 1.0),
  });

  const cam = useCamera(frame, "i14s3");
  const camX = cam.wX + dollyX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;

  // contentOp starts at 0.75 (FIX 3)
  const contentOp = interpolate(fl, [0, 4], [0.75, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Heart SVG hero — delay=0
  const heroP = sp(fl, 0, FPS, SPRINGS.snappy);
  const heroOp = interpolate(heroP, [0, 0.3], [0.6, 1], { extrapolateRight: "clamp" });
  const heroScale = interpolate(heroP, [0, 1], [0.88, 1]);

  // "le cardiologue" connector — delay 4
  const connP = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [12, 0]);

  // Status bars — delay 10
  const statusItems = [
    { label: "BUGS RÉSOLUS", width: 0.88 },
    { label: "LISIBILITÉ CODE", width: 0.92 },
    { label: "VÉLOCITÉ", width: 0.78 },
  ];

  // Top zone label — delay 2
  const topOp = interpolate(fl, [2, 10], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Sub-connector — delay 13
  const conn2Op = interpolate(fl, [13, 22], [0, 0.65], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const conn2P = sp(fl, 13, FPS, SPRINGS.gentle);
  const conn2TY = interpolate(conn2P, [0, 1], [12, 0]);

  // White strings — delay 6
  const stringsDelay = 6;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ── CAMERA WRAPPER ── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Crimson background */}
        <div style={{
          position: "absolute", inset: 0,
          background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
        }} />

        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg: oversized "R" ghost white */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <div style={{
              position: "absolute", left: 60, top: 520,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "rgba(255,255,255,0.06)", lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>R</div>
            {/* Leaf shadows in white for crimson bg */}
            <LeafShadows frame={fl} seed="lf14s3" color="#fff" />
          </div>

          {/* Z1 — decorative: torn note + white strings + fountain pen */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            {/* Torn note — behind heart, white-tinted on crimson */}
            <TornNote x={SL + 300} y={ST + 260} w={440} h={360} rotation={-3} frame={fl} delay={2} />
            {/* WHITE strings on crimson (FIX 6) */}
            <RedStrings frame={fl} delay={stringsDelay}
              color="rgba(244,240,234,0.3)"
              paths={[
                `M-50 ${ST + 740} C${SL + 100} ${ST + 700}, ${SL + 480} ${ST + 820}, 1250 ${ST + 740}`,
                `M-30 ${ST + 980} C${SL + 160} ${ST + 940}, ${SL + 500} ${ST + 1060}, 1220 ${ST + 980}`,
              ]}
            />
            {/* Fountain pen — white-ish on crimson */}
            <div style={{
              position: "absolute", left: SL - 80, top: ST - 160,
              width: 160, height: 30,
              background: "linear-gradient(135deg, rgba(244,240,234,0.4) 0%, rgba(244,240,234,0.2) 100%)",
              borderRadius: 4,
              transform: "rotate(38deg)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            }} />
          </div>

          {/* Z2 — heart SVG hero + top label + status bars */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* Top zone label */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: ST,
              textAlign: "center", opacity: topOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: "rgba(244,240,234,0.6)",
                letterSpacing: "0.06em",
              }}>le refactoring est ton cardiologue.</span>
            </div>

            {/* Heart SVG — centered, top zone, delay=0 */}
            {/* center: x=540→SL+300=540 wrapper, y=ST+80=400 wrapper → screen: x=420, y=280 */}
            <div style={{
              position: "absolute",
              left: SL + 25, top: ST + 60,
              width: 550, height: 550,
              opacity: heroOp,
              transform: `scale(${heroScale})`,
              transformOrigin: "275px 275px",
            }}>
              <HeartCircuitSVG size={550} />
            </div>

            {/* STATUS BARS white on crimson — bottom zone */}
            {statusItems.map(({ label, width }, i) => {
              const barFadeIn = interpolate(fl, [10 + i * 4, 22 + i * 4], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const barGrow = interpolate(fl, [14 + i * 4, 38 + i * 4], [0, width * 680], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: EASE_OUT,
              });
              return (
                <div key={label} style={{
                  position: "absolute", left: SL, top: SB - 460 + i * 112,
                  opacity: barFadeIn,
                }}>
                  <div style={{
                    fontFamily: inter, fontWeight: 900, fontSize: 14,
                    color: "rgba(244,240,234,0.55)", letterSpacing: "0.1em",
                    marginBottom: 8,
                  }}>{label}</div>
                  <div style={{
                    width: 680, height: 4,
                    backgroundColor: "rgba(244,240,234,0.12)",
                    borderRadius: 2,
                  }}>
                    <div style={{
                      width: barGrow, height: 4,
                      backgroundColor: WHITE,
                      borderRadius: 2,
                    }} />
                  </div>
                </div>
              );
            })}

          </div>

          {/* Z4 — foreground bokeh (crimson hues) */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -80, top: 1700,
              width: 300, height: 300, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(139,26,26,0.4) 0%, transparent 70%)",
              filter: "blur(40px)",
            }} />
            <div style={{
              position: "absolute", right: -60, top: 420,
              width: 220, height: 220, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.18) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
          </div>

        </div>

        <Grain opacity={0.025} />
        <Vignette i={0.35} />
      </div>

      {/* ── Z3 TEXT — OUTSIDE camera wrapper ── */}
      <div style={{ position: "absolute", inset: 0 }}>

        {/* "est ton" connector above REFACTORING */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 870,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 24, color: "rgba(244,240,234,0.75)", letterSpacing: "0.04em",
          }}>est ton</span>
        </div>

        {/* "REFACTORING" SplitReveal — white on crimson */}
        {/* top:915 ≥ 200 ✓ — left:120, right:120 ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 915,
          textAlign: "center",
        }}>
          <SplitReveal
            text="REFACTORING"
            delay={8}
            fontSize={90}
            fontWeight={900}
            fontFamily={inter}
            color={WHITE}
            axis="horizontal"
            distance={40}
            style={{ letterSpacing: "-0.02em", lineHeight: 1 }}
          />
        </div>

        {/* "cardiologue" Playfair connector below */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 1035,
          textAlign: "center",
          opacity: conn2Op,
          transform: `translateY(${conn2TY}px)`,
        }}>
          <span style={{
            fontFamily: playfairIt, fontSize: 28,
            color: "rgba(244,240,234,0.65)",
            letterSpacing: "0.02em",
          }}>cardiologue.</span>
        </div>

      </div>

      <EdgeBlur intensity={30} color="rgba(74,8,8,0.4)" />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export const DeskGridIter14: React.FC = () => {
  const frame = useCurrentFrame();
  useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <RibbonWipe frame={frame} start={45} duration={14} />
      <Scene2 frame={frame} />
      <RibbonWipe frame={frame} start={93} duration={14} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
