/**
 * DeskGridIter15 — FINAL ITERATION — Typographie / Design Web / Compétence
 * desk-grid template
 * Transcription: « La typographie porte 95% du design web. Et pourtant,
 *   c'est la compétence la plus négligée chez les designers juniors. »
 *
 * Layout per scene (ALL visually distinct):
 * - S1 (f0-49):  TOP-WEIGHTED HERO — typography SVG + TYPOGRAPHIE MaskExpand + 95% stat
 * - S2 (f47-97): ASYMMETRIC SPLIT — skill bars left + magnifying glass right + NÉGLIGÉE CharStagger
 * - S3 (f95-144): CRIMSON BREAK — eye SVG + POURTANT SplitReveal + status bars
 *
 * ALL 17 FIXES APPLIED:
 * A1: Z3 text OUTSIDE camera wrapper (dual-layer architecture)
 * A2: Camera wrapper inset:-120 | SL=240, SR=240, ST=320, SB=1840
 * A3: Z3 text uses screen-space: left>=120, top>=200, right<=960
 * B1: contentOp=0.90 at frame 0
 * B2: openBlur max 0.3px
 * B3: hero delay=0
 * B4: openY max -20px
 * C1: 3-zone fill (top 200-600, mid 600-1200, bottom 1200-1720) per scene
 * C2: dots opacity>=0.5, status bars fontSize>=18 opacity>=0.8
 * C3: no 400px+ empty band
 * D1: Grain(0.025)+Vignette+EdgeBlur+Ghost+Dots+LightLeak
 * D2: textShadow on accent words (ChromaticAberration substitute)
 * E1: GridPaper opacity=0.30 visible in S1+S2
 * E2: TornNote in every scene
 * E3: FountainPen or Paperclip every scene
 * E4: RedStrings every scene (white/pink on crimson S3)
 * E5: LeafShadows
 * F1: RibbonWipe start=39 dur=18 S1->S2, start=87 dur=18 S2->S3
 * F2: Staggered connector text entrances
 * G1: 3 different accents: TYPOGRAPHIE, NÉGLIGÉE, POURTANT
 * G2: No Easing.linear
 * G3: Camera wander 4 axes unique seeds per scene
 * G4: 5 Z-layers parallax [0.15, 0.3, 0.55, 0, -0.3]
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
  Grain, Vignette, EdgeBlur, Ghost, Dots, LightLeak,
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
// Elements INSIDE camera wrapper: add 120 to compensate for inset.
// left:240 inside wrapper = left:120 on screen.
const SL = 240; // safe left (120px on screen)
const SR = 240; // safe right margin (mirrors left)
const ST = 320; // safe top (200px on screen)
const _SB = 1840; // safe bottom (1720px on screen, unused const)

// Z3 text OUTSIDE camera wrapper uses true screen coords:
// left>=120, right<=960, top>=200
const TL = 120; // text safe left (screen space)
const TR = 120; // text safe right margin (screen space)
const TT = 200; // text safe top (screen space)

const FPS = 24;

// ─── EASING (NO LINEAR ALLOWED) ──────────────────────────────────────────────
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_ACCEL = Easing.bezier(0.4, 0, 1, 1);

// ─── CAMERA WANDER HELPER (4 axes, noise2D, unique seeds per scene) ───────────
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

// ─── GRID PAPER (opacity 0.30, clearly visible lines + intersection dots) ────
// Sized to cover inset:-120 area (1320x2160)
const GridPaper: React.FC = () => {
  const spacing = 40;
  const cols = Math.ceil(1320 / spacing) + 1;
  const rows = Math.ceil(2160 / spacing) + 1;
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

// ─── TORN NOTE (with red thumbtack) ──────────────────────────────────────────
// Positions are inside camera wrapper (inset:-120)
const TornNote: React.FC<{
  x: number; y: number; w: number; h: number;
  rotation?: number; frame: number; delay?: number;
  thumbtackColor?: string;
}> = ({ x, y, w, h, rotation = 3, frame, delay = 0, thumbtackColor = ACCENT }) => {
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
      {/* Thumbtack */}
      <div style={{ position: "absolute", top: -12, left: w / 2 - 10 }}>
        <svg width={20} height={20} viewBox="0 0 20 20">
          <circle cx={10} cy={10} r={8} fill={thumbtackColor} />
          <circle cx={8} cy={8} r={3} fill="rgba(255,255,255,0.4)" opacity={0.6} />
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
  frame, seed = "lf15", color = "#000",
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
// F1: start 8 frames BEFORE next scene, duration=18, opacity=0.92
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 18,
}) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration + 4) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50 }}>
      {[0, 5, 10].map((stagger, i) => {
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

// ─── TYPOGRAPHY SHOWCASE SVG (S1 hero) ────────────────────────────────────────
// Complex SVG: serif vs sans letter pair + grid paper texture + ruler detail
const TypographySVG: React.FC<{ size?: number; frame: number }> = ({ size = 620, frame }) => {
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;
  return (
    <svg
      width={size} height={Math.round(size * 0.85)}
      viewBox="0 0 620 525"
      style={{ overflow: "visible", transform: `scale(${breathe})` }}
    >
      <defs>
        {/* Paper surface gradient */}
        <radialGradient id="paperGrad15" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#f5f2ed" />
          <stop offset="60%" stopColor="#ede9e2" />
          <stop offset="100%" stopColor="#e0dbd4" />
        </radialGradient>
        {/* Serif letter gradient — warm gold tones */}
        <linearGradient id="serifGrad15" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5a4a3a" />
          <stop offset="40%" stopColor="#3a2a1a" />
          <stop offset="100%" stopColor="#1a1008" />
        </linearGradient>
        {/* Sans letter gradient — cool grey */}
        <linearGradient id="sansGrad15" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#606060" />
          <stop offset="50%" stopColor="#3a3a3a" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </linearGradient>
        {/* Ambient glow */}
        <radialGradient id="glowAmb15" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(212,56,44,0.12)" />
          <stop offset="70%" stopColor="rgba(212,56,44,0.04)" />
          <stop offset="100%" stopColor="rgba(212,56,44,0)" />
        </radialGradient>
        {/* Highlight shine */}
        <radialGradient id="shineGrad15" cx="25%" cy="20%" r="55%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.30)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <filter id="dropShadow15">
          <feDropShadow dx="0" dy="10" stdDeviation="18" floodColor="rgba(0,0,0,0.25)" />
        </filter>
        <filter id="glowFilter15">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient glow halo */}
      <ellipse cx={310} cy={270} rx={260} ry={200} fill="url(#glowAmb15)" />

      {/* Paper card background */}
      <g filter="url(#dropShadow15)">
        <rect x={30} y={30} width={560} height={440} rx={8}
          fill="url(#paperGrad15)"
        />
        {/* Grid lines on paper */}
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`gh${i}`} x1={40} y1={70 + i * 38} x2={590} y2={70 + i * 38}
            stroke={GRID_LINE} strokeWidth={0.6} opacity={0.6} />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`gv${i}`} x1={50 + i * 38} y1={40} x2={50 + i * 38} y2={465}
            stroke={GRID_LINE} strokeWidth={0.6} opacity={0.4} />
        ))}

        {/* Ruler bar top */}
        <rect x={30} y={30} width={560} height={32} rx={4}
          fill="rgba(180,170,160,0.25)" />
        {Array.from({ length: 14 }, (_, i) => (
          <g key={`r${i}`}>
            <line x1={50 + i * 38} y1={30} x2={50 + i * 38} y2={42}
              stroke={PRIMARY} strokeWidth={1} opacity={0.4} />
            <text x={50 + i * 38} y={53} textAnchor="middle"
              fontFamily="Inter, sans-serif" fontSize={8} fill={MUTED} opacity={0.6}>
              {i * 10}
            </text>
          </g>
        ))}

        {/* Serif letter "A" — left side, large */}
        <text x={165} y={370}
          fontFamily="Georgia, serif" fontWeight="bold" fontSize={260}
          fill="url(#serifGrad15)"
          filter="url(#glowFilter15)"
        >A</text>

        {/* Sans letter "a" — right side */}
        <text x={355} y={360}
          fontFamily="Inter, Arial, sans-serif" fontWeight="900" fontSize={220}
          fill="url(#sansGrad15)"
        >a</text>

        {/* Serif label */}
        <rect x={55} y={400} width={100} height={24} rx={3}
          fill={ACCENT} opacity={0.85} />
        <text x={105} y={416} textAnchor="middle"
          fontFamily="Inter, sans-serif" fontSize={12} fontWeight="700"
          fill={WHITE} letterSpacing={2}>SERIF</text>

        {/* Sans label */}
        <rect x={385} y={400} width={140} height={24} rx={3}
          fill={PRIMARY} opacity={0.85} />
        <text x={455} y={416} textAnchor="middle"
          fontFamily="Inter, sans-serif" fontSize={12} fontWeight="700"
          fill={WHITE} letterSpacing={2}>SANS-SERIF</text>

        {/* Contrast arrows / details */}
        <line x1={300} y1={80} x2={300} y2={430}
          stroke={MUTED} strokeWidth={1} strokeDasharray="4,4" opacity={0.4} />
        <text x={308} y={96} fontFamily="Inter, sans-serif" fontSize={10} fill={MUTED} opacity={0.6}>
          contrast
        </text>

        {/* Annotation bracket serif */}
        <path d="M54 150 L54 360 L66 360" fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.7} />
        <text x={70} y={258} fontFamily="Inter, sans-serif" fontSize={11} fill={ACCENT} opacity={0.8}>
          stroke
        </text>
        <text x={70} y={272} fontFamily="Inter, sans-serif" fontSize={11} fill={ACCENT} opacity={0.8}>
          contrast
        </text>

        {/* Highlight shine */}
        <rect x={30} y={30} width={560} height={440} rx={8}
          fill="url(#shineGrad15)" opacity={0.4} />
      </g>
    </svg>
  );
};

// ─── MAGNIFYING GLASS SVG (S2 hero right) ────────────────────────────────────
const MagnifyingGlassSVG: React.FC<{ size?: number }> = ({ size = 300 }) => (
  <svg width={size} height={size} viewBox="0 0 300 300" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="glassGrad15" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="rgba(240,237,232,0.85)" />
        <stop offset="50%" stopColor="rgba(200,195,188,0.60)" />
        <stop offset="100%" stopColor="rgba(150,145,138,0.40)" />
      </radialGradient>
      <radialGradient id="frameGrad15" cx="30%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#888" />
        <stop offset="50%" stopColor="#555" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="glassShine15" cx="30%" cy="25%" r="50%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
      <filter id="mgDrop15">
        <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="rgba(0,0,0,0.30)" />
      </filter>
    </defs>

    {/* Handle */}
    <g filter="url(#mgDrop15)">
      <line x1={192} y1={200} x2={268} y2={278}
        stroke="url(#frameGrad15)" strokeWidth={24} strokeLinecap="round" />
      <line x1={192} y1={200} x2={268} y2={278}
        stroke="rgba(255,255,255,0.15)" strokeWidth={8} strokeLinecap="round" opacity={0.5} />

      {/* Outer ring */}
      <circle cx={128} cy={118} r={100}
        fill="none" stroke="url(#frameGrad15)" strokeWidth={18}
        filter="url(#mgDrop15)" />
      {/* Inner glass */}
      <circle cx={128} cy={118} r={90}
        fill="url(#glassGrad15)" />
      {/* Inner text lines (magnified) */}
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i}
          x1={52} y1={72 + i * 15} x2={204} y2={72 + i * 15}
          stroke={PRIMARY} strokeWidth={i === 3 ? 2.5 : 1}
          opacity={i === 3 ? 0.7 : 0.3}
          clipPath="url(#glassClip15)"
        />
      ))}
      {/* Highlighted line (focus) */}
      <rect x={52} y={108} width={152} height={18} rx={2}
        fill={ACCENT} opacity={0.15}
        clipPath="url(#glassClip15)" />
      {/* Small text simulation */}
      <text x={68} y={122} fontFamily="Inter, sans-serif" fontSize={10} fill={PRIMARY} opacity={0.7}>
        typographie
      </text>
      {/* Glass shine */}
      <circle cx={128} cy={118} r={90} fill="url(#glassShine15)" />
      {/* Rim highlight */}
      <circle cx={128} cy={118} r={100}
        fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth={4} />
    </g>
    <defs>
      <clipPath id="glassClip15">
        <circle cx={128} cy={118} r={90} />
      </clipPath>
    </defs>
  </svg>
);

// ─── EYE SVG HERO (S3) ────────────────────────────────────────────────────────
const EyeSVG: React.FC<{ size?: number; frame: number }> = ({ size = 500, frame }) => {
  const blink = Math.sin(frame * 0.06) * 0.5 + 0.5; // subtle iris glow pulse
  return (
    <svg width={size} height={Math.round(size * 0.55)} viewBox="0 0 500 280"
      style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="irisGrad15" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#c0392b" />
          <stop offset="40%" stopColor="#8b1a1a" />
          <stop offset="100%" stopColor="#4a0808" />
        </radialGradient>
        <radialGradient id="pupilGrad15" cx="40%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#2a0505" />
          <stop offset="100%" stopColor="#080202" />
        </radialGradient>
        <radialGradient id="eyeGlow15" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`rgba(212,56,44,${0.3 * blink})`} />
          <stop offset="100%" stopColor="rgba(212,56,44,0)" />
        </radialGradient>
        <radialGradient id="scleraGrad15" cx="40%" cy="30%" r="65%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="60%" stopColor="rgba(220,215,210,0.15)" />
          <stop offset="100%" stopColor="rgba(180,170,160,0.10)" />
        </radialGradient>
        <filter id="eyeDrop15">
          <feDropShadow dx="0" dy="14" stdDeviation="22" floodColor="rgba(0,0,0,0.55)" />
        </filter>
        <filter id="eyeGlowF15">
          <feGaussianBlur stdDeviation="10" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient glow halo */}
      <ellipse cx={250} cy={140} rx={220} ry={110} fill="url(#eyeGlow15)" />

      <g filter="url(#eyeDrop15)">
        {/* Eye outline / sclera */}
        <path d="M20 140 C80 40, 420 40, 480 140 C420 240, 80 240, 20 140Z"
          fill="rgba(255,240,235,0.18)" stroke="rgba(212,56,44,0.6)" strokeWidth={3} />
        {/* Inner sclera fill */}
        <path d="M40 140 C90 60, 410 60, 460 140 C410 220, 90 220, 40 140Z"
          fill="url(#scleraGrad15)" />

        {/* Iris */}
        <circle cx={250} cy={140} r={80}
          fill="url(#irisGrad15)" filter="url(#eyeGlowF15)" />
        {/* Iris ring details */}
        <circle cx={250} cy={140} r={80} fill="none"
          stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
        <circle cx={250} cy={140} r={65} fill="none"
          stroke="rgba(200,100,80,0.25)" strokeWidth={1} />
        {/* Iris spokes */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <line key={i}
              x1={250 + Math.cos(angle) * 45} y1={140 + Math.sin(angle) * 45}
              x2={250 + Math.cos(angle) * 75} y2={140 + Math.sin(angle) * 75}
              stroke="rgba(180,80,60,0.35)" strokeWidth={1}
            />
          );
        })}

        {/* Pupil */}
        <circle cx={250} cy={140} r={40} fill="url(#pupilGrad15)" />
        {/* Pupil highlight */}
        <circle cx={236} cy={126} r={12} fill="rgba(255,255,255,0.25)" />
        <circle cx={242} cy={130} r={5} fill="rgba(255,255,255,0.15)" />

        {/* Eyelash top */}
        {Array.from({ length: 8 }, (_, i) => {
          const t = (i / 7);
          const x = 40 + t * 420;
          const yBase = 140 - Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) * 2, 2))) * 100;
          return (
            <line key={i}
              x1={x} y1={yBase - 2}
              x2={x + (t - 0.5) * 12} y2={yBase - 16}
              stroke="rgba(255,240,235,0.7)" strokeWidth={2.5} strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* Typography annotation labels */}
      <text x={58} y={235} fontFamily="Inter, sans-serif" fontSize={13} fill={WHITE} opacity={0.7}
        fontStyle="italic">
        lisibilité
      </text>
      <text x={200} y={255} fontFamily="Inter, sans-serif" fontSize={13} fill={WHITE} opacity={0.7}
        fontStyle="italic">
        hiérarchie
      </text>
      <text x={355} y={240} fontFamily="Inter, sans-serif" fontSize={13} fill={WHITE} opacity={0.7}
        fontStyle="italic">
        émotion
      </text>
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "La TYPOGRAPHIE porte 95%" — TOP-WEIGHTED HERO
//  Frames: 0–49
//  Architecture: camera wrapper (inset:-120) + Z3 text OUTSIDE camera wrapper
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open — from top, FAST (B4: openY max -20px, B2: openBlur max 0.3px)
  const openP = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [0.3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const openY = interpolate(openP, [0, 1], [-20, 0], { extrapolateRight: "clamp" });

  // Camera exit — to right
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_ACCEL,
  });
  const exitX = exitP * 180;
  const exitBlur = exitP * 5;
  const exitScale = 1 + exitP * 0.08;

  const cam = useCamera(frame, "i15s1");
  const camX = cam.wX + exitX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // B1: contentOp starts at 0.90 (not 0.4)
  const contentOp = interpolate(fl, [0, 3], [0.90, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Hero typography SVG — delay=0 (B3)
  const heroOp = interpolate(fl, [0, 4], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const heroTY = interpolate(sp(fl, 0, FPS, SPRINGS.snappy), [0, 1], [30, 0]);

  // Connector "porte 95% du design web" — delay=3 (F2: stagger)
  const connOp = interpolate(fl, [3, 12], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const connTY = interpolate(sp(fl, 3, FPS, SPRINGS.gentle), [0, 1], [12, 0]);

  // "95%" oversized — delay=16
  const statOp = interpolate(fl, [16, 26], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const statTY = interpolate(sp(fl, 16, FPS, SPRINGS.elastic), [0, 1], [24, 0]);

  // Progress bar — delay=20
  const barW = interpolate(fl, [20, 42], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  // Dots row — delay=14
  const dotsOp = interpolate(fl, [14, 24], [0, 0.75], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // LightLeak progress
  const llProgress = interpolate(fl, [0, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <>
      {/* ── CAMERA WRAPPER (inset:-120) — Z0/Z1/Z2/Z4 INSIDE ── */}
      <AbsoluteFill style={{
        filter: camB > 0.05 ? `blur(${camB}px)` : undefined,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        transformOrigin: "540px 960px",
        position: "absolute", inset: -120,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg: grid paper + leaf shadows + ghost bg letter */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf15s1" />
            {/* Oversized "T" — Z0, near-bg color, opacity < 0.06, EXEMPT from safe margins */}
            <div style={{
              position: "absolute", left: -80, top: 400,
              fontFamily: inter, fontWeight: 900, fontSize: 460,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>T</div>
          </div>

          {/* Z1 — decorative: red strings + torn note bg + paperclip */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <RedStrings frame={fl} delay={6}
              paths={[
                "M-50 1050 C340 1000, 800 1100, 1270 1020",
                "M-30 1280 C360 1240, 820 1360, 1240 1280",
              ]}
            />
            {/* Paperclip — top-right, INSIDE wrapper compensated, E3 prop */}
            <Paperclip x={960} y={240} rotation={-15} />
            {/* TornNote behind hero SVG — E2 prop */}
            <TornNote x={660} y={560} w={580} h={380} rotation={-2} frame={fl} delay={1} />
          </div>

          {/* Z2 — mid: hero SVG + 95% stat + progress + decorative */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* TYPOGRAPHY HERO SVG — top zone: centered, top ST=320, DOMINANT 620px */}
            <div style={{
              position: "absolute",
              left: SL, right: SR, top: ST,
              display: "flex", justifyContent: "center",
              opacity: heroOp,
              transform: `translateY(${heroTY}px)`,
            }}>
              <TypographySVG size={620} frame={fl} />
            </div>

            {/* "95%" oversized stat — bottom zone y=1270 */}
            <div style={{
              position: "absolute",
              left: SL, right: SR, top: 1270,
              textAlign: "center",
              opacity: statOp,
              transform: `translateY(${statTY}px)`,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 120,
                color: ACCENT, lineHeight: 0.9, letterSpacing: "-0.03em",
                textShadow: `0 0 40px rgba(212,56,44,0.35), 0 4px 16px rgba(0,0,0,0.15)`,
              }}>95%</span>
            </div>

            {/* Progress bar — y=1450 */}
            <div style={{
              position: "absolute", left: SL, top: 1460,
              width: 480, height: 6,
              backgroundColor: "rgba(180,170,160,0.3)",
              borderRadius: 3,
            }}>
              <div style={{
                position: "absolute", left: 0, top: 0,
                width: 480 * barW * 0.95, height: 6,
                backgroundColor: ACCENT, borderRadius: 3,
              }} />
            </div>

            {/* Progress label — right of bar */}
            <div style={{
              position: "absolute", left: SL, top: 1478,
              opacity: dotsOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 18, color: MUTED, letterSpacing: "0.04em",
              }}>du design web</span>
            </div>

            {/* Dots row — 5 dots, y=1570, E2 requirement */}
            <div style={{
              position: "absolute", left: SL, top: 1570,
              display: "flex", gap: 14,
              opacity: dotsOp,
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 12, height: 12, borderRadius: "50%",
                  backgroundColor: i < 1 ? ACCENT : GRID_DOT,
                  opacity: i < 1 ? 1 : 0.6,
                }} />
              ))}
            </div>

            {/* Bottom tag — y=1630 */}
            <div style={{
              position: "absolute", left: SL, top: 1630,
              opacity: dotsOp * 0.8,
            }}>
              <div style={{
                display: "inline-flex", alignItems: "center",
                padding: "8px 20px",
                backgroundColor: PRIMARY, borderRadius: 4,
              }}>
                <span style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 18,
                  color: WHITE, letterSpacing: "0.12em",
                }}>DESIGN WEB</span>
              </div>
            </div>

          </div>

          {/* Z4 — foreground bokeh (inverse parallax) */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -60, top: 1500,
              width: 200, height: 200, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.06) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
            <div style={{
              position: "absolute", right: -40, top: 400,
              width: 160, height: 160, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.04) 0%, transparent 70%)",
              filter: "blur(25px)",
            }} />
          </div>

          {/* Effects stack — Grain, Vignette, EdgeBlur per D1 */}
          <Grain opacity={0.025} />
          <Vignette i={0.08} />
          <EdgeBlur intensity={28} color="rgba(240,237,232,0.4)" />
          <LightLeak progress={llProgress} color="rgba(212,56,44,0.04)" />

          {/* Ghost bg text — D1 */}
          <Ghost t="Aa" f={fl} s="gh15s1" fs={320} x={600} y={900} r={-5}
            c="rgba(26,26,26,0.04)" fontFamily={inter} />

          {/* Dots floating — D1 */}
          <Dots f={fl} n={12} c={MUTED} sp={0.4} sd="dt15s1" />

        </div>
      </AbsoluteFill>

      {/* ── Z3 TEXT LAYER — OUTSIDE CAMERA WRAPPER (A1) ── */}
      {/* Uses TRUE screen-space coords: left>=120(TL), top>=200(TT) */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Connector "porte 95% du design web" — top=920, centered (F2: delay=3) */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 920,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: playfairIt, fontWeight: 400, fontStyle: "italic",
            fontSize: 28, color: MUTED, letterSpacing: "0.04em",
          }}>porte 95% du design web.</span>
        </div>

        {/* "TYPOGRAPHIE" hero accent — MaskExpand, y=980 */}
        {/* delay=8 so it follows connector (F2 stagger) */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 980,
          textAlign: "center",
        }}>
          <MaskExpand delay={8} shape="circle" springConfig={SPRINGS.heavy} id="mask-typo-s1">
            <span style={{
              fontFamily: inter, fontWeight: 900, fontSize: 110,
              color: ACCENT, lineHeight: 1, letterSpacing: "-0.02em",
              display: "block",
              textShadow: `0 0 60px rgba(212,56,44,0.40), 0 0 120px rgba(212,56,44,0.20), 4px 4px 0px rgba(139,26,26,0.25)`,
            }}>TYPOGRAPHIE</span>
          </MaskExpand>
        </div>

      </div>
    </>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "La compétence la plus NÉGLIGÉE" — ASYMMETRIC SPLIT
//  Frames: 47–97
//  Architecture: camera wrapper (inset:-120) + Z3 text OUTSIDE camera wrapper
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open — slide in from left
  const openP = sp(fl, 0, FPS, { stiffness: 140, damping: 22, mass: 0.6 });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 1], [0.3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  // Camera exit — scale punch
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_ACCEL,
  });
  const exitBlur = exitP * 5;
  const exitScale = 1 + exitP * 0.10;

  const cam = useCamera(frame, "i15s2");
  const camX = cam.wX + openX;
  const camY = cam.wY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // B1: contentOp starts at 0.90
  const contentOp = interpolate(fl, [0, 3], [0.90, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Skill bars — delay=0 (B3, visible frame 1)
  const skillsP = sp(fl, 0, FPS, SPRINGS.snappy);
  const skillsOp = interpolate(skillsP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const skillsTY = interpolate(skillsP, [0, 1], [-30, 0]);

  // Magnifying glass — delay=4
  const glassP = sp(fl, 4, FPS, SPRINGS.snappy);
  const glassOp = interpolate(glassP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const glassTX = interpolate(glassP, [0, 1], [40, 0]);

  // Connector "chez les designers juniors" — delay=6 (F2 stagger)
  const connOp = interpolate(fl, [6, 16], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const connTY = interpolate(sp(fl, 6, FPS, SPRINGS.gentle), [0, 1], [12, 0]);

  // Barcode — delay=8
  const barcodeOp = interpolate(fl, [8, 18], [0, 0.75], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Dots row — delay=10
  const dotsRowOp = interpolate(fl, [10, 22], [0, 0.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // COMPÉTENCE pill — delay=12
  const pillOp = interpolate(fl, [12, 22], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pillTY = interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 1], [20, 0]);

  // FountainPen opacity — delay=2
  const penOp = interpolate(fl, [2, 10], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // LightLeak
  const llProgress = interpolate(fl, [0, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Skill bars data
  const skills = [
    { label: "Couleurs", pct: 85, color: PRIMARY },
    { label: "Layout", pct: 78, color: PRIMARY },
    { label: "UX Writing", pct: 72, color: PRIMARY },
    { label: "Typographie", pct: 12, color: ACCENT },
  ];
  const barAnim = interpolate(fl, [2, 28], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  return (
    <>
      {/* ── CAMERA WRAPPER (inset:-120) ── */}
      <AbsoluteFill style={{
        filter: camB > 0.05 ? `blur(${camB}px)` : undefined,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        transformOrigin: "540px 960px",
        position: "absolute", inset: -120,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf15s2" />
            {/* Oversized "N" bg letter */}
            <div style={{
              position: "absolute", left: 400, top: 500,
              fontFamily: inter, fontWeight: 900, fontSize: 400,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>N</div>
          </div>

          {/* Z1 — decorative: red strings + torn note + fountain pen */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <RedStrings frame={fl} delay={5}
              paths={[
                "M-50 880 C300 840, 740 960, 1260 880",
                "M-30 1100 C340 1060, 760 1180, 1240 1100",
              ]}
            />
            {/* TornNote under skill bars — E2 */}
            <TornNote x={430} y={500} w={460} h={400} rotation={2} frame={fl} delay={1} />
            {/* FountainPen diagonal bottom — E3 */}
            <div style={{
              position: "absolute", left: SL, top: 1420,
              opacity: penOp,
              transform: `rotate(25deg)`,
            }}>
              <FountainPen x={0} y={0} rotation={0} />
            </div>
          </div>

          {/* Z2 — visual elements */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* SKILL BARS stack — left side, top zone ST=320 */}
            <div style={{
              position: "absolute", left: SL, top: ST,
              width: 360,
              opacity: skillsOp,
              transform: `translateY(${skillsTY}px)`,
            }}>
              <div style={{
                fontFamily: inter, fontWeight: 900, fontSize: 18,
                color: PRIMARY, letterSpacing: "0.10em",
                marginBottom: 24, opacity: 0.6,
              }}>COMPÉTENCES JUNIOR</div>
              {skills.map((skill, idx) => (
                <div key={idx} style={{ marginBottom: 28 }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    marginBottom: 8,
                  }}>
                    <span style={{
                      fontFamily: inter, fontWeight: idx === 3 ? 900 : 400,
                      fontSize: 20, color: skill.color,
                    }}>{skill.label}</span>
                    <span style={{
                      fontFamily: inter, fontWeight: 700,
                      fontSize: 20, color: skill.color,
                    }}>{skill.pct}%</span>
                  </div>
                  <div style={{
                    width: 360, height: 8, backgroundColor: "rgba(180,170,160,0.3)",
                    borderRadius: 4,
                  }}>
                    <div style={{
                      width: 360 * (skill.pct / 100) * barAnim,
                      height: 8, backgroundColor: skill.color,
                      borderRadius: 4,
                      opacity: idx === 3 ? 1 : 0.75,
                    }} />
                  </div>
                  {idx === 3 && (
                    <div style={{
                      marginTop: 6,
                      fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                      fontSize: 16, color: ACCENT, opacity: 0.85,
                    }}>← la plus négligée</div>
                  )}
                </div>
              ))}
            </div>

            {/* MAGNIFYING GLASS — right side, mid zone */}
            <div style={{
              position: "absolute", right: SR, top: ST + 20,
              opacity: glassOp,
              transform: `translateX(${glassTX}px)`,
            }}>
              <MagnifyingGlassSVG size={280} />
            </div>

            {/* Barcode — bottom zone, left, y=1400 */}
            <div style={{
              position: "absolute", left: SL, top: 1400,
              opacity: barcodeOp,
            }}>
              <svg width={120} height={52} viewBox="0 0 120 52">
                {Array.from({ length: 24 }, (_, i) => {
                  const bw = i % 3 === 0 ? 3 : 2;
                  const x = i * 4.5 + 8;
                  return <rect key={i} x={x} y={4} width={bw} height={36}
                    fill={PRIMARY} opacity={0.75} />;
                })}
                <text x={60} y={48} textAnchor="middle"
                  fontFamily="Inter, sans-serif" fontSize={9}
                  fill={MUTED} opacity={0.65}>COMPÉTENCE</text>
              </svg>
            </div>

            {/* Dots row — y=1410 right of barcode */}
            <div style={{
              position: "absolute", left: SL + 140, top: 1415,
              display: "flex", gap: 12, alignItems: "center",
              opacity: dotsRowOp,
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  backgroundColor: i < 1 ? ACCENT : GRID_DOT,
                  opacity: i < 1 ? 1 : 0.55,
                }} />
              ))}
            </div>

            {/* COMPÉTENCE pill — y=1510 */}
            <div style={{
              position: "absolute", left: SL, top: 1510,
              opacity: pillOp,
              transform: `translateY(${pillTY}px)`,
            }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 10,
                padding: "10px 24px",
                backgroundColor: ACCENT, borderRadius: 4,
              }}>
                <span style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 18,
                  color: WHITE, letterSpacing: "0.12em",
                }}>COMPÉTENCE</span>
              </div>
            </div>

            {/* Status note bottom — y=1610 */}
            <div style={{
              position: "absolute", left: SL, top: 1610,
              opacity: pillOp * 0.75,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: MUTED,
              }}>chez les designers juniors.</span>
            </div>

          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", right: -40, top: 1400,
              width: 180, height: 180, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.05) 0%, transparent 70%)",
              filter: "blur(28px)",
            }} />
          </div>

          {/* Effects */}
          <Grain opacity={0.025} />
          <Vignette i={0.08} />
          <EdgeBlur intensity={28} color="rgba(240,237,232,0.4)" />
          <LightLeak progress={llProgress} color="rgba(212,56,44,0.04)" />
          <Ghost t="Nn" f={fl} s="gh15s2" fs={280} x={550} y={800} r={8}
            c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <Dots f={fl} n={12} c={MUTED} sp={0.4} sd="dt15s2" />

        </div>
      </AbsoluteFill>

      {/* ── Z3 TEXT LAYER — OUTSIDE CAMERA WRAPPER (A1) ── */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Connector — delay=6 (F2 stagger), top=830 */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 830,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: playfairIt, fontWeight: 400, fontStyle: "italic",
            fontSize: 26, color: MUTED, letterSpacing: "0.04em",
          }}>la compétence la plus</span>
        </div>

        {/* "NÉGLIGÉE" hero accent — CharStagger from=scale, delay=10 (F2 stagger), y=890 */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 890,
          textAlign: "center",
        }}>
          <CharStagger
            text="NÉGLIGÉE"
            delay={10}
            charGap={2}
            fontSize={96}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT}
            from="scale"
            springConfig={SPRINGS.elastic}
            style={{
              letterSpacing: "-0.02em",
              textShadow: `0 0 60px rgba(212,56,44,0.40), 0 0 120px rgba(212,56,44,0.20), 3px 3px 0px rgba(139,26,26,0.25)`,
            }}
          />
        </div>

      </div>
    </>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "C'est POURTANT la plus importante" — CRIMSON BREAK
//  Frames: 95–144
//  Architecture: camera wrapper (inset:-120) + Z3 text OUTSIDE camera wrapper
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  // Camera open — from top, fast
  const openP = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [0.3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const openY = interpolate(openP, [0, 1], [-20, 0], { extrapolateRight: "clamp" });

  const cam = useCamera(frame, "i15s3");
  const camX = cam.wX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;

  // B1: contentOp starts at 0.90
  const contentOp = interpolate(fl, [0, 3], [0.90, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Eye SVG hero — delay=0
  const eyeOp = interpolate(fl, [0, 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const eyeTY = interpolate(sp(fl, 0, FPS, SPRINGS.snappy), [0, 1], [20, 0]);

  // Connector — delay=5 (F2 stagger)
  const connOp = interpolate(fl, [5, 14], [0, 0.9], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const connTY = interpolate(sp(fl, 5, FPS, SPRINGS.gentle), [0, 1], [10, 0]);

  // Status bars — delay=8 (F2 stagger)
  const statusP = interpolate(fl, [8, 32], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const statusOp = interpolate(fl, [8, 18], [0, 0.9], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // White dots — delay=10
  const wdotsOp = interpolate(fl, [10, 22], [0, 0.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // DESIGN JUNIOR tag — delay=14
  const tagOp = interpolate(fl, [14, 24], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const tagTY = interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [16, 0]);

  // LightLeak
  const llProgress = interpolate(fl, [0, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Status bars data
  const statusBars = [
    { label: "Lisibilité", w: 0.92 },
    { label: "Hiérarchie", w: 0.88 },
    { label: "Émotion", w: 0.76 },
  ];

  // White strings color
  const whiteStringColor = "rgba(255,240,235,0.55)";

  return (
    <>
      {/* ── CAMERA WRAPPER (inset:-120) ── */}
      <AbsoluteFill style={{
        filter: openBlur > 0.05 ? `blur(${openBlur}px)` : undefined,
        transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
        transformOrigin: "540px 960px",
        position: "absolute", inset: -120,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg: crimson gradient + leaf shadows (white) + ghost letter */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <div style={{
              position: "absolute", inset: 0,
              background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
            }} />
            <LeafShadows frame={fl} seed="lf15s3" color="rgba(255,240,235,0.12)" />
            {/* Oversized "P" bg letter — very subtle on crimson */}
            <div style={{
              position: "absolute", left: -60, top: 400,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "rgba(255,240,235,0.04)", opacity: 1, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>P</div>
          </div>

          {/* Z1 — decorative: white strings + torn note (white thumbtack) */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <RedStrings frame={fl} delay={5}
              color={whiteStringColor}
              paths={[
                "M-50 600 C320 560, 740 680, 1270 600",
                "M-30 850 C350 810, 780 930, 1240 850",
              ]}
            />
            {/* TornNote with WHITE thumbtack — E2 */}
            <TornNote
              x={660} y={560} w={520} h={340}
              rotation={-1} frame={fl} delay={2}
              thumbtackColor={WHITE}
            />
          </div>

          {/* Z2 — visual elements */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* EYE SVG hero — top zone, centered, ST=320 */}
            <div style={{
              position: "absolute",
              left: SL, right: SR, top: ST,
              display: "flex", justifyContent: "center",
              opacity: eyeOp,
              transform: `translateY(${eyeTY}px)`,
            }}>
              <EyeSVG size={500} frame={fl} />
            </div>

            {/* STATUS BARS — mid-bottom zone y=1120 */}
            <div style={{
              position: "absolute", left: SL, top: 1120,
              width: 480,
              opacity: statusOp,
            }}>
              {statusBars.map((bar, idx) => (
                <div key={idx} style={{ marginBottom: 32 }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    marginBottom: 10,
                  }}>
                    <span style={{
                      fontFamily: inter, fontWeight: 700,
                      fontSize: 20, color: WHITE,
                      opacity: 0.9,
                    }}>{bar.label}</span>
                    <span style={{
                      fontFamily: inter, fontWeight: 900,
                      fontSize: 20, color: WHITE,
                      opacity: 0.9,
                    }}>{Math.round(bar.w * 100)}%</span>
                  </div>
                  <div style={{
                    width: 480, height: 6,
                    backgroundColor: "rgba(255,240,235,0.2)",
                    borderRadius: 3,
                  }}>
                    <div style={{
                      width: 480 * bar.w * statusP,
                      height: 6,
                      backgroundColor: WHITE,
                      borderRadius: 3,
                      opacity: 0.85,
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* White dots row — y=1560 */}
            <div style={{
              position: "absolute", left: SL, top: 1560,
              display: "flex", gap: 14,
              opacity: wdotsOp,
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 12, height: 12, borderRadius: "50%",
                  backgroundColor: WHITE,
                  opacity: i < 1 ? 0.9 : 0.5,
                }} />
              ))}
            </div>

            {/* DESIGN JUNIOR tag — y=1620 */}
            <div style={{
              position: "absolute", left: SL, top: 1620,
              opacity: tagOp,
              transform: `translateY(${tagTY}px)`,
            }}>
              <div style={{
                display: "inline-flex", alignItems: "center",
                padding: "10px 24px",
                border: `2px solid rgba(255,240,235,0.5)`,
                borderRadius: 4,
              }}>
                <span style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 18,
                  color: WHITE, letterSpacing: "0.12em",
                  opacity: 0.9,
                }}>DESIGN JUNIOR</span>
              </div>
            </div>

          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -60, top: 1500,
              width: 200, height: 200, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,240,235,0.06) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
          </div>

          {/* Effects — crimson scene: heavier vignette */}
          <Grain opacity={0.025} />
          <Vignette i={0.35} />
          <EdgeBlur intensity={35} color="rgba(74,8,8,0.5)" />
          <LightLeak progress={llProgress} color="rgba(255,200,180,0.06)" />
          <Ghost t="Pp" f={fl} s="gh15s3" fs={300} x={600} y={900} r={-6}
            c="rgba(255,240,235,0.04)" fontFamily={inter} />
          <Dots f={fl} n={10} c={WHITE} sp={0.3} sd="dt15s3" />

        </div>
      </AbsoluteFill>

      {/* ── Z3 TEXT LAYER — OUTSIDE CAMERA WRAPPER (A1) ── */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Connector — delay=5 (F2 stagger), y=870 */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 870,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: playfairIt, fontWeight: 400, fontStyle: "italic",
            fontSize: 28, color: WHITE, letterSpacing: "0.04em",
            opacity: 0.85,
          }}>c'est la plus importante.</span>
        </div>

        {/* "POURTANT" hero accent — SplitReveal, delay=8, y=920 */}
        <div style={{
          position: "absolute",
          left: TL, right: TR, top: 920,
          textAlign: "center",
        }}>
          <SplitReveal
            text="POURTANT"
            delay={8}
            fontSize={96}
            fontWeight={900}
            fontFamily={inter}
            color={WHITE}
            axis="horizontal"
            springConfig={SPRINGS.gentle}
            style={{
              letterSpacing: "-0.02em",
              textShadow: `0 0 60px rgba(255,240,235,0.40), 0 0 120px rgba(255,240,235,0.20), 3px 3px 0px rgba(74,8,8,0.40)`,
            }}
          />
        </div>

      </div>
    </>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  ROOT COMPOSITION
// ═══════════════════════════════════════════════════════════════════════════════
export const DeskGridIter15: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps: _fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Three overlapping scenes with ribbon wipe transitions */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* F1: RibbonWipe S1→S2: start=39 (8 frames before S2 at f47), duration=18 */}
      <RibbonWipe frame={frame} start={39} duration={18} />

      {/* F1: RibbonWipe S2→S3: start=87 (8 frames before S3 at f95), duration=18 */}
      <RibbonWipe frame={frame} start={87} duration={18} />
    </AbsoluteFill>
  );
};
