/**
 * VtIter1Autophagy — "Le jeûne intermittent active l'autophagie"
 * velvet-throne template — Iteration 1 (autophagy/cell recycling)
 * 6 seconds / 144 frames @ 24fps
 *
 * Layouts: S1=centré-monumental, S2=figure+objet-derrière, S3=tiers-droit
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
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});

// ─── PALETTE (velvet-throne) ────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";

// ─── CAMERA HELPERS ─────────────────────────────────────────────────────────
const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

// ═════════════════════════════════════════════════════════════════════════════
//  SVG COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ─── HOURGLASS WITH MEDITATING FIGURE ───────────────────────────────────────
const HourglassFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const sandOffset = Math.sin(fl * 0.15) * 2;
  const edgeGlow = 0.3 + Math.sin(fl * 0.06) * 0.05;

  return (
    <svg viewBox="0 0 500 900" width={500} height={1000}>
      <defs>
        <linearGradient id="vt1-glass-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity="0.4" />
          <stop offset="50%" stopColor={ACCENT} stopOpacity="0.2" />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="vt1-glow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.8" />
          <stop offset="70%" stopColor={BG_MID} stopOpacity="0.3" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt1-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={BG_MID} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Backlight glow behind figure */}
      <ellipse cx="250" cy="350" rx="280" ry="350" fill="url(#vt1-glow)" />

      {/* Hourglass frame - top */}
      <path
        d="M130 400 C130 340, 160 300, 250 280 C340 300, 370 340, 370 400"
        fill="none" stroke={HIGHLIGHT} strokeWidth="3" opacity={0.6}
      />
      {/* Hourglass frame - bottom */}
      <path
        d="M130 500 C130 560, 160 600, 250 620 C340 600, 370 560, 370 500"
        fill="none" stroke={HIGHLIGHT} strokeWidth="3" opacity={0.6}
      />
      {/* Hourglass neck */}
      <path
        d="M210 400 L240 450 L260 450 L290 400 M210 500 L240 450 L260 450 L290 500"
        fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={0.5}
      />
      {/* Glass body - top bulb */}
      <path
        d="M140 395 C140 345, 170 310, 250 290 C330 310, 360 345, 360 395
           L285 395 C275 410, 265 430, 260 445 L240 445 C235 430, 225 410, 215 395 Z"
        fill="url(#vt1-glass-grad)" opacity={0.35}
      />
      {/* Glass body - bottom bulb (sand collecting) */}
      <path
        d="M140 505 C140 555, 170 590, 250 610 C330 590, 360 555, 360 505
           L285 505 C275 490, 265 470, 260 455 L240 455 C235 470, 225 490, 215 505 Z"
        fill="url(#vt1-glass-grad)" opacity={0.35}
      />
      {/* Sand top pile */}
      <ellipse cx="250" cy="370" rx="60" ry="12" fill={SECONDARY} opacity={0.3} />
      {/* Sand trickling */}
      <line
        x1="250" y1={382 + sandOffset} x2="250" y2={445}
        stroke={SECONDARY} strokeWidth="1.5" opacity={0.4}
      />
      {/* Sand bottom pile */}
      <ellipse cx="250" cy="570" rx={55 + fl * 0.05} ry="10" fill={SECONDARY} opacity={0.35} />

      {/* Hourglass top/bottom caps */}
      <rect x="110" y="270" width="280" height="12" rx="4" fill={ACCENT} opacity={0.5} />
      <rect x="110" y="618" width="280" height="12" rx="4" fill={ACCENT} opacity={0.5} />
      {/* Pedestal steps */}
      <rect x="100" y="630" width="300" height="16" rx="3" fill={SECONDARY} opacity={0.6} />
      <rect x="120" y="646" width="260" height="14" rx="3" fill={ACCENT} opacity={0.4} />
      <rect x="140" y="660" width="220" height="12" rx="3" fill={SECONDARY} opacity={0.5} />

      {/* MEDITATING FIGURE on top of hourglass */}
      <g filter="url(#vt1-fig-glow)">
        {/* Head */}
        <ellipse cx="250" cy="130" rx="35" ry="40" fill={SILHOUETTE} />
        {/* Torso - seated */}
        <path
          d="M250 170
             C220 175, 190 195, 175 230
             L170 260 L185 270 L200 265 L215 270 L230 268
             L250 270
             L270 268 L285 270 L300 265 L315 270 L330 260
             L325 230 C310 195, 280 175, 250 170Z"
          fill={SILHOUETTE}
        />
        {/* Crossed legs (lotus) */}
        <path
          d="M175 255 C165 260, 155 262, 150 258 L148 255 C155 248, 175 240, 195 250 L200 255
             M325 255 C335 260, 345 262, 350 258 L352 255 C345 248, 325 240, 305 250 L300 255
             M195 260 L200 268 L250 272 L300 268 L305 260
             C310 265, 310 270, 300 275 L250 278 L200 275 C190 270, 190 265, 195 260Z"
          fill={SILHOUETTE}
        />
        {/* Arms in meditation pose */}
        <path
          d="M185 210 C165 225, 148 248, 148 255"
          fill="none" stroke={SILHOUETTE} strokeWidth="25" strokeLinecap="round"
        />
        <path
          d="M315 210 C335 225, 352 248, 352 255"
          fill="none" stroke={SILHOUETTE} strokeWidth="25" strokeLinecap="round"
        />
        {/* Suit collar detail */}
        <path d="M230 175 L250 200 L270 175" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow + 0.2} />
        {/* Lapels */}
        <path d="M230 175 L218 200 L230 215" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
        <path d="M270 175 L282 200 L270 215" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
        {/* Tie */}
        <path d="M250 180 L246 210 L250 225 L254 210 Z" fill={ACCENT} opacity="0.4" />
        {/* Hands resting on knees */}
        <circle cx="155" cy="257" r="10" fill={SILHOUETTE} />
        <circle cx="345" cy="257" r="10" fill={SILHOUETTE} />
      </g>
    </svg>
  );
};

// ─── CELL STRUCTURE ─────────────────────────────────────────────────────────
const CellStructure: React.FC<{ fl: number }> = ({ fl }) => {
  const membraneWave = Math.sin(fl * 0.08) * 3;
  const organelleFloat = Math.sin(fl * 0.1) * 4;

  return (
    <svg viewBox="0 0 700 700" width={800} height={800}>
      <defs>
        <radialGradient id="vt1-cell-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity="0.15" />
          <stop offset="60%" stopColor={ACCENT} stopOpacity="0.1" />
          <stop offset="100%" stopColor={BG_MID} stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id="vt1-nucleus" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.5" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.8" />
        </radialGradient>
        <filter id="vt1-cell-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Cell backlight */}
      <ellipse cx="350" cy="350" rx="380" ry="380" fill={BG_MID} opacity={0.4} />

      {/* Outer membrane */}
      <ellipse
        cx="350" cy="350"
        rx={300 + membraneWave} ry={290 - membraneWave}
        fill="url(#vt1-cell-grad)"
        stroke={HIGHLIGHT} strokeWidth="2.5" opacity={0.7}
      />
      {/* Inner membrane */}
      <ellipse
        cx="350" cy="350"
        rx={285 + membraneWave * 0.7} ry={275 - membraneWave * 0.7}
        fill="none"
        stroke={HIGHLIGHT} strokeWidth="1" opacity={0.3}
      />

      {/* Nucleus */}
      <ellipse cx="350" cy="340" rx="90" ry="80" fill="url(#vt1-nucleus)" />
      <ellipse cx="350" cy="340" rx="90" ry="80" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.5} />
      {/* Nucleolus */}
      <circle cx="365" cy="330" r="25" fill={ACCENT} opacity={0.6} />

      {/* Mitochondria shapes */}
      <g transform={`translate(0, ${organelleFloat})`}>
        <path
          d="M180 250 C175 230, 200 215, 220 220 C240 225, 245 250, 235 265 C225 280, 195 275, 185 260 Z"
          fill={ACCENT} opacity={0.4} stroke={HIGHLIGHT} strokeWidth="1" />
        <path d="M192 240 C200 230, 220 228, 225 240" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.4} />
      </g>
      <g transform={`translate(0, ${-organelleFloat * 0.8})`}>
        <path
          d="M480 280 C475 260, 500 245, 520 250 C540 255, 545 280, 535 295 C525 310, 495 305, 485 290 Z"
          fill={ACCENT} opacity={0.35} stroke={HIGHLIGHT} strokeWidth="1" />
        <path d="M492 270 C500 260, 520 258, 525 270" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.4} />
      </g>

      {/* Lysosomes (digestive vesicles) */}
      <circle cx="250" cy="420" r="22" fill={BG_LIGHT} opacity={0.35} stroke={HIGHLIGHT} strokeWidth="1" />
      <circle cx="450" cy="400" r="18" fill={BG_LIGHT} opacity={0.3} stroke={HIGHLIGHT} strokeWidth="1" />
      <circle cx="300" cy="480" r="15" fill={BG_LIGHT} opacity={0.25} stroke={HIGHLIGHT} strokeWidth="1" />

      {/* Endoplasmic reticulum (wavy lines) */}
      <path
        d="M200 350 C210 340, 220 360, 230 350 C240 340, 250 360, 260 350"
        fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.3}
      />
      <path
        d="M420 380 C430 370, 440 390, 450 380 C460 370, 470 390, 480 380"
        fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.25}
      />

      {/* Waste particles being engulfed (small irregular shapes) */}
      {[
        { cx: 160, cy: 300, r: 8 },
        { cx: 520, cy: 350, r: 6 },
        { cx: 380, cy: 530, r: 7 },
        { cx: 220, cy: 500, r: 5 },
        { cx: 470, cy: 250, r: 6 },
      ].map((p, i) => {
        const drift = noise2D(`waste${i}`, fl * 0.02, i) * 15;
        const inward = Math.min(1, fl / 30) * 20;
        const dx = (350 - p.cx) * inward / 350;
        const dy = (350 - p.cy) * inward / 350;
        return (
          <g key={i}>
            <circle
              cx={p.cx + drift + dx} cy={p.cy + drift * 0.5 + dy}
              r={p.r} fill={SECONDARY} opacity={0.4}
            />
            <circle
              cx={p.cx + drift + dx} cy={p.cy + drift * 0.5 + dy}
              r={p.r + 3} fill="none" stroke={HIGHLIGHT} strokeWidth="0.5" opacity={0.2}
            />
          </g>
        );
      })}
    </svg>
  );
};

// ─── RECYCLING ARROWS (background element) ──────────────────────────────────
const RecyclingArrows: React.FC<{ fl: number; progress: number }> = ({ fl, progress }) => {
  const rotation = fl * 0.5;
  const clipInset = interpolate(progress, [0, 1], [100, 0]);

  return (
    <svg viewBox="0 0 400 400" width={400} height={400}
      style={{ opacity: 0.35, transform: `rotate(${rotation}deg)` }}>
      <defs>
        <linearGradient id="vt1-arrow-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} />
          <stop offset="100%" stopColor={BG_LIGHT} />
        </linearGradient>
      </defs>
      <g style={{ clipPath: `inset(${clipInset}% 0 0 0)` }}>
        {/* Three curved arrows forming a cycle */}
        <path
          d="M200 60 C280 60, 340 120, 340 200 L320 190 L340 200 L330 220"
          fill="none" stroke="url(#vt1-arrow-grad)" strokeWidth="4" strokeLinecap="round"
        />
        <path
          d="M340 200 C340 280, 280 340, 200 340 L210 320 L200 340 L180 330"
          fill="none" stroke="url(#vt1-arrow-grad)" strokeWidth="4" strokeLinecap="round"
        />
        <path
          d="M200 340 C120 340, 60 280, 60 200 L80 210 L60 200 L70 180"
          fill="none" stroke="url(#vt1-arrow-grad)" strokeWidth="4" strokeLinecap="round"
        />
        <path
          d="M60 200 C60 120, 120 60, 200 60 L190 80 L200 60 L220 70"
          fill="none" stroke="url(#vt1-arrow-grad)" strokeWidth="4" strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

// ─── PURIFIED STANDING FIGURE ───────────────────────────────────────────────
const PurifiedFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.08;
  const innerGlow = 0.3 + Math.sin(fl * 0.1) * 0.1;

  return (
    <svg viewBox="0 0 400 950" width={480} height={1100}>
      <defs>
        <radialGradient id="vt1-body-glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="60%" stopColor={BG_MID} stopOpacity="0.3" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="vt1-organ-glow" cx="50%" cy="50%" r="40%">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity={innerGlow + 0.2} />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.1" />
        </radialGradient>
        <filter id="vt1-stand-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="18" floodColor={HIGHLIGHT} floodOpacity="0.35" />
          <feDropShadow dx="0" dy="0" stdDeviation="35" floodColor={BG_MID} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Backlight */}
      <ellipse cx="200" cy="420" rx="250" ry="450" fill="url(#vt1-body-glow)" />

      <g filter="url(#vt1-stand-glow)">
        {/* Head */}
        <ellipse cx="200" cy="65" rx="38" ry="45" fill={SILHOUETTE} />
        {/* Neck */}
        <rect x="185" y="105" width="30" height="30" fill={SILHOUETTE} />

        {/* Torso - standing, chest slightly proud */}
        <path
          d="M200 135
             C160 140, 120 165, 115 210
             L110 280 L115 350 L125 380
             L150 390 L175 395 L200 397
             L225 395 L250 390 L275 380
             L285 350 L290 280 L285 210
             C280 165, 240 140, 200 135Z"
          fill={SILHOUETTE}
        />

        {/* Arms - slightly open, palms forward */}
        {/* Left arm */}
        <path
          d="M120 180 C95 200, 75 240, 65 290
             C58 320, 55 350, 58 380
             L68 385 C75 355, 80 325, 85 295
             C90 255, 105 220, 125 200Z"
          fill={SILHOUETTE}
        />
        {/* Left hand */}
        <ellipse cx="60" cy="385" rx="14" ry="18" fill={SILHOUETTE} />
        {/* Right arm */}
        <path
          d="M280 180 C305 200, 325 240, 335 290
             C342 320, 345 350, 342 380
             L332 385 C325 355, 320 325, 315 295
             C310 255, 295 220, 275 200Z"
          fill={SILHOUETTE}
        />
        {/* Right hand */}
        <ellipse cx="340" cy="385" rx="14" ry="18" fill={SILHOUETTE} />

        {/* Legs */}
        {/* Left leg */}
        <path
          d="M155 385 C150 420, 145 480, 140 540
             L135 620 L130 700 L128 780
             L118 790 L108 785 L108 780 L120 770
             L125 700 L130 620 L132 540
             C135 480, 140 420, 145 390Z"
          fill={SILHOUETTE}
        />
        {/* Right leg */}
        <path
          d="M245 385 C250 420, 255 480, 260 540
             L265 620 L270 700 L272 780
             L282 790 L292 785 L292 780 L280 770
             L275 700 L270 620 L268 540
             C265 480, 260 420, 255 390Z"
          fill={SILHOUETTE}
        />

        {/* Suit details */}
        <path d="M180 140 L200 175 L220 140" fill="none" stroke={HIGHLIGHT} strokeWidth="1.8" opacity={edgeGlow + 0.15} />
        <path d="M180 140 L165 170 L180 200" fill="none" stroke={HIGHLIGHT} strokeWidth="1.2" opacity={edgeGlow} />
        <path d="M220 140 L235 170 L220 200" fill="none" stroke={HIGHLIGHT} strokeWidth="1.2" opacity={edgeGlow} />
        <path d="M200 150 L196 195 L200 215 L204 195 Z" fill={ACCENT} opacity="0.4" />

        {/* Organ glow visible through torso */}
        <ellipse cx="200" cy="260" rx="50" ry="60" fill="url(#vt1-organ-glow)" />
        <ellipse cx="185" cy="230" rx="25" ry="30" fill={HIGHLIGHT} opacity={innerGlow * 0.3} />
      </g>

      {/* Ground shadow */}
      <ellipse cx="200" cy="800" rx="120" ry="15" fill="#12082a" opacity={0.6} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: Jeûne → Autophagie (centré-monumental)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "vt1c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Zoom-pan exit (velvet-throne signature)
  const exitP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic),
  });
  const eX = exitP * -400;
  const eScale = interpolate(exitP, [0, 1], [1, 2.5]);
  const eBlur = exitP * 12;

  // Shake on accent
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);

  // Content opacity (hide during blur)
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // LightLeak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Hourglass entrance
  const hourglassScale = interpolate(
    sp(fl, 1, fps, { stiffness: 100, damping: 16, mass: 1 }),
    [0, 1], [0.85, 1]
  );
  const hourglassOp = interpolate(sp(fl, 1, fps, SPRINGS.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const hourglassFloat = Math.sin(fl * 0.08) * 2;

  // Text animations
  const setupOp = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const setupExitOp = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "AUTOPHAGIE"
  const accentP = sp(fl, 10, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";
  const accentExitOp = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 55%, ${BG_MID}, ${BG}, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 — Deep bg */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="JEÛNE" f={fl} s="vt1g1" fs={350} x={-60} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>

          {/* Z1 — Grid deco */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
            </svg>
          </div>

          {/* Z2 — Main visual */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={15} c={HIGHLIGHT} sp={0.3} sd="vt1d1" />
            {/* Hourglass + Figure */}
            <div style={{
              position: "absolute",
              left: 540 - 250, top: 380 + hourglassFloat,
              transform: `scale(${hourglassScale})`,
              opacity: hourglassOp,
              transformOrigin: "center center",
            }}>
              <HourglassFigure fl={fl} />
            </div>
            {/* Floor shadow */}
            <div style={{
              position: "absolute", left: 540 - 150, top: 1550,
              width: 300, height: 30,
              background: `radial-gradient(ellipse, #12082a 0%, transparent 70%)`,
              opacity: hourglassOp * 0.6,
            }} />
          </div>

          {/* Z3 — Text (top quarter, left-aligned per template) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Setup text */}
            <div style={{
              position: "absolute", left: 86, top: 260,
              opacity: Math.min(setupOp, setupExitOp),
            }}>
              <span style={{
                fontFamily: inter, fontSize: 42, fontWeight: 700,
                color: FG, letterSpacing: "-0.5px",
              }}>
                Jeûne intermittent
              </span>
            </div>
            {/* Accent */}
            <div style={{
              position: "absolute", left: 86, top: 320,
              opacity: Math.min(accentOp, accentExitOp),
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    AUTOPHAGIE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt1b1" />
          </div>
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Cellules recyclent (figure+objet-derrière)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "vt1c2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Zoom-pan exit (opposite direction from S1)
  const exitP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic),
  });
  const eX = exitP * 300;
  const eScale = interpolate(exitP, [0, 1], [1, 2.2]);
  const eBlur = exitP * 12;

  // Shake
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);

  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Cell entrance
  const cellP = sp(fl, 2, fps, { stiffness: 80, damping: 14, mass: 1.2 });
  const cellScale = interpolate(cellP, [0, 1], [0.7, 1]);
  const cellOp = interpolate(cellP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Recycling arrows (delayed draw-in)
  const arrowP = interpolate(fl, [14, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });

  // Text
  const setupOp = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const setupExitOp = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "RECYCLENT"
  const accentP = sp(fl, 10, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";
  const accentExitOp = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 45% 55%, #3d1566, #1a0a3d, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="CELLULES" f={fl} s="vt1g2" fs={300} x={-100} y={350} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>

          {/* Z1 — Grid + recycling arrows */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
            {/* Recycling arrows behind cell */}
            <div style={{ position: "absolute", left: 540 - 200, top: 700 }}>
              <RecyclingArrows fl={fl} progress={arrowP} />
            </div>
          </div>

          {/* Z2 — Cell structure */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.4} sd="vt1d2" />
            <div style={{
              position: "absolute",
              left: 540 - 400, top: 420,
              transform: `scale(${cellScale})`,
              opacity: cellOp,
              transformOrigin: "center center",
            }}>
              <CellStructure fl={fl} />
            </div>
          </div>

          {/* Z3 — Text (top quarter, left-aligned) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 86, top: 250,
              opacity: Math.min(setupOp, setupExitOp),
            }}>
              <span style={{
                fontFamily: inter, fontSize: 42, fontWeight: 700,
                color: FG, letterSpacing: "-0.5px",
              }}>
                Tes cellules
              </span>
            </div>
            <div style={{
              position: "absolute", left: 86, top: 310,
              opacity: Math.min(accentOp, accentExitOp),
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 55, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    RECYCLENT
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt1b2" />
          </div>
        </div>
      </div>

      <LightLeak progress={llP} color={BG_LIGHT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Nettoyage interne (tiers-droit)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "vt1c3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [100, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Gentle fade exit (final scene)
  const exitP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eScale = interpolate(exitP, [0, 1], [1, 1.3]);
  const eBlur = exitP * 8;
  const eOp = 1 - exitP;

  // Shake
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);

  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Figure entrance (slide up)
  const figP = sp(fl, 2, fps, { stiffness: 80, damping: 16, mass: 1.1 });
  const figY = interpolate(figP, [0, 1], [80, 0]);
  const figOp = interpolate(figP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Sparkle particles
  const sparkles = Array.from({ length: 8 }, (_, i) => ({
    x: 550 + random(`sp-x-${i}`) * 300 - 50,
    baseY: 500 + random(`sp-y-${i}`) * 600,
    size: 4 + random(`sp-s-${i}`) * 8,
    speed: 0.5 + random(`sp-sp-${i}`) * 1.5,
    delay: random(`sp-d-${i}`) * 20,
  }));

  // Text
  const setupOp = interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "INTERNE"
  const accentP = sp(fl, 12, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 60% 50%, ${BG_MID}, #2a0845, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="CORPS" f={fl} s="vt1g3" fs={380} x={-40} y={300} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>

          {/* Z1 — Grid */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
            </svg>
          </div>

          {/* Z2 — Figure + sparkles */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt1d3" />

            {/* Standing figure (right third) */}
            <div style={{
              position: "absolute", left: 480, top: 320 + figY,
              opacity: figOp,
            }}>
              <PurifiedFigure fl={fl} />
            </div>

            {/* Sparkle particles rising */}
            {sparkles.map((s, i) => {
              const sfl = Math.max(0, fl - 4 - s.delay);
              const riseY = sfl * s.speed * 2;
              const sparkleOp = interpolate(sfl, [0, 5, 25, 35], [0, 0.6, 0.4, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const wobble = noise2D(`spk${i}`, fl * 0.03, i) * 8;
              return (
                <div key={i} style={{
                  position: "absolute",
                  left: s.x + wobble, top: s.baseY - riseY,
                  width: s.size, height: s.size,
                  opacity: sparkleOp,
                }}>
                  <svg viewBox="0 0 20 20" width={s.size} height={s.size}>
                    <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z"
                      fill={HIGHLIGHT} />
                  </svg>
                </div>
              );
            })}

            {/* Ground glow */}
            <div style={{
              position: "absolute", left: 580, top: 1520,
              width: 300, height: 40,
              background: `radial-gradient(ellipse, ${BG_MID}80 0%, transparent 70%)`,
              opacity: figOp * 0.7,
            }} />
          </div>

          {/* Z3 — Text (top quarter, left-aligned) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 86, top: 280,
              opacity: setupOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 42, fontWeight: 700,
                color: FG, letterSpacing: "-0.5px",
              }}>
                Le nettoyage
              </span>
            </div>
            <div style={{
              position: "absolute", left: 86, top: 340,
              opacity: accentOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 58, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    INTERNE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt1b3" />
          </div>
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const VtIter1Autophagy: React.FC = () => {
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
