/**
 * VtIter3Luxury — "Le marché du luxe ne vend pas des objets. Il vend de l'exclusion."
 * velvet-throne template — Iteration 3 (luxury/exclusion/desire)
 * 6 seconds / 144 frames @ 24fps
 *
 * ITER1+ITER2 FIXES:
 * - Text left≥180px AND right≥180px (both edges safe)
 * - SVG hero rendered height ≥960px (scale containers UP)
 * - Thick legs via rect-based shapes (≥35px wide)
 * - Support/ground extends to y≥1600
 * - Iconic recognizable shapes
 * - Camera openX POSITIVE for left-aligned text
 *
 * Layouts: S1=centré-rope-barrier, S2=crown-center+hands, S3=left-third-mirror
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
import { sp, SPRINGS } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700", "900"], subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";

const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Bouncer behind velvet rope (S1) — 1100px+ rendered
// ═════════════════════════════════════════════════════════════════════════════
const BouncerWithRope: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  const ropeSwing = Math.sin(fl * 0.1) * 3;

  return (
    <svg viewBox="0 0 600 1100" width={680} height={1250}>
      <defs>
        <radialGradient id="vt3-glow" cx="50%" cy="30%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.75" />
          <stop offset="65%" stopColor={BG_MID} stopOpacity="0.25" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt3-carpet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.5" />
          <stop offset="100%" stopColor="#2a0845" stopOpacity="0.8" />
        </linearGradient>
        <filter id="vt3-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="32" floodColor={BG_MID} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Backlight */}
      <ellipse cx="300" cy="380" rx="320" ry="450" fill="url(#vt3-glow)" />

      {/* BOUNCER FIGURE — large, arms crossed */}
      <g filter="url(#vt3-fig-glow)">
        {/* Head */}
        <ellipse cx="300" cy="80" rx="40" ry="46" fill={SILHOUETTE} />
        {/* Neck — thick */}
        <rect x="278" y="122" width="44" height="30" rx="8" fill={SILHOUETTE} />
        {/* Torso — VERY WIDE (bouncer build) */}
        <path
          d="M300 152 C240 155, 170 180, 155 220
             L145 300 L140 390 L150 430
             C170 450, 220 465, 270 468
             L300 470 L330 468
             C380 465, 430 450, 450 430
             L460 390 L455 300 L445 220
             C430 180, 360 155, 300 152Z"
          fill={SILHOUETTE}
        />
        {/* Arms CROSSED over chest */}
        {/* Left arm */}
        <path
          d="M165 210 C140 230, 125 260, 130 290
             L145 330 L200 360 L260 380 L300 385
             L290 370 L240 350 L195 330
             L175 300 L170 260 L175 230Z"
          fill={SILHOUETTE}
        />
        {/* Right arm (over left) */}
        <path
          d="M435 210 C460 230, 475 260, 470 290
             L455 330 L400 360 L340 380 L300 385
             L310 370 L360 350 L405 330
             L425 300 L430 260 L425 230Z"
          fill={SILHOUETTE}
        />

        {/* Legs — THICK rectangles */}
        {/* Left leg */}
        <rect x="210" y="460" width="55" height="280" rx="12" fill={SILHOUETTE} />
        {/* Left shoe */}
        <path d="M205 730 L210 740 L270 740 L275 730 L265 725 L215 725Z" fill={SILHOUETTE} />
        {/* Right leg */}
        <rect x="335" y="460" width="55" height="280" rx="12" fill={SILHOUETTE} />
        {/* Right shoe */}
        <path d="M330 730 L335 740 L395 740 L400 730 L390 725 L340 725Z" fill={SILHOUETTE} />

        {/* Suit details */}
        <path d="M270 158 L300 195 L330 158" fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={edgeGlow + 0.15} />
        <path d="M270 158 L250 190 L270 225" fill="none" stroke={HIGHLIGHT} strokeWidth="1.3" opacity={edgeGlow} />
        <path d="M330 158 L350 190 L330 225" fill="none" stroke={HIGHLIGHT} strokeWidth="1.3" opacity={edgeGlow} />
        <path d="M300 170 L296 220 L300 240 L304 220 Z" fill={ACCENT} opacity="0.4" />
        {/* Belt */}
        <rect x="200" y="455" width="200" height="10" rx="4" fill={ACCENT} opacity={0.3} />
        {/* Sunglasses */}
        <rect x="268" y="65" width="28" height="14" rx="4" fill={ACCENT} opacity={0.5} />
        <rect x="304" y="65" width="28" height="14" rx="4" fill={ACCENT} opacity={0.5} />
        <line x1="296" y1="72" x2="304" y2="72" stroke={ACCENT} strokeWidth="2" opacity={0.4} />
      </g>

      {/* VELVET ROPE */}
      {/* Left stanchion */}
      <rect x="70" y="380" width="14" height="370" rx="4" fill={ACCENT} opacity={0.7} />
      <circle cx="77" cy="375" r="12" fill={HIGHLIGHT} opacity={0.5} />
      {/* Right stanchion */}
      <rect x="516" y="380" width="14" height="370" rx="4" fill={ACCENT} opacity={0.7} />
      <circle cx="523" cy="375" r="12" fill={HIGHLIGHT} opacity={0.5} />
      {/* Rope catenary curve */}
      <path
        d={`M89 390 C200 ${430 + ropeSwing}, 400 ${430 + ropeSwing}, 516 390`}
        fill="none" stroke={HIGHLIGHT} strokeWidth="6" opacity={0.6}
        strokeLinecap="round"
      />
      {/* Rope sag highlight */}
      <path
        d={`M89 393 C200 ${433 + ropeSwing}, 400 ${433 + ropeSwing}, 516 393`}
        fill="none" stroke={SECONDARY} strokeWidth="2" opacity={0.25}
      />

      {/* RED CARPET / GROUND — extends to bottom */}
      <rect x="100" y="750" width="400" height="350" rx="0" fill="url(#vt3-carpet)" />
      {/* Carpet edge highlights */}
      <line x1="100" y1="750" x2="100" y2="1100" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
      <line x1="500" y1="750" x2="500" y2="1100" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
      {/* Floor extension steps */}
      <rect x="80" y="820" width="440" height="18" rx="3" fill={SECONDARY} opacity={0.15} />
      <rect x="60" y="880" width="480" height="18" rx="3" fill={ACCENT} opacity={0.12} />
      <rect x="40" y="940" width="520" height="18" rx="3" fill={SECONDARY} opacity={0.1} />
      <rect x="20" y="1000" width="560" height="100" rx="0" fill={ACCENT} opacity={0.08} />

      {/* Ground shadow */}
      <ellipse cx="300" cy="760" rx="180" ry="18" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Crown with reaching hands (S2) — 900px crown
// ═════════════════════════════════════════════════════════════════════════════
const CrownWithHands: React.FC<{ fl: number }> = ({ fl }) => {
  const crownFloat = Math.sin(fl * 0.08) * 4;
  const glowPulse = 0.4 + Math.sin(fl * 0.12) * 0.15;

  return (
    <svg viewBox="0 0 800 900" width={850} height={960}>
      <defs>
        <radialGradient id="vt3-crown-glow" cx="50%" cy="35%" r="50%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity={glowPulse + 0.3} />
          <stop offset="60%" stopColor={BG_MID} stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt3-crown-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.8" />
          <stop offset="50%" stopColor={ACCENT} stopOpacity="0.6" />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity="0.4" />
        </linearGradient>
        <filter id="vt3-crown-shadow">
          <feDropShadow dx="0" dy="5" stdDeviation="25" floodColor={BG_MID} floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Spotlight glow */}
      <ellipse cx="400" cy="350" rx="400" ry="400" fill="url(#vt3-crown-glow)" />

      {/* CROWN — centered, iconic shape */}
      <g filter="url(#vt3-crown-shadow)" transform={`translate(0, ${crownFloat})`}>
        {/* Crown base band */}
        <rect x="220" y="350" width="360" height="60" rx="8" fill="url(#vt3-crown-gold)" />
        {/* Band detail */}
        <rect x="220" y="370" width="360" height="4" rx="2" fill={SECONDARY} opacity={0.3} />
        <rect x="220" y="395" width="360" height="4" rx="2" fill={SECONDARY} opacity={0.2} />

        {/* Crown points (5 prongs) */}
        <polygon points="240,350 260,200 280,350" fill="url(#vt3-crown-gold)" />
        <polygon points="310,350 340,160 370,350" fill="url(#vt3-crown-gold)" />
        <polygon points="380,350 400,130 420,350" fill="url(#vt3-crown-gold)" />
        <polygon points="430,350 460,160 490,350" fill="url(#vt3-crown-gold)" />
        <polygon points="520,350 540,200 560,350" fill="url(#vt3-crown-gold)" />

        {/* Jewel circles on prong tips */}
        <circle cx="260" cy="210" r="10" fill={ACCENT} opacity={0.8} />
        <circle cx="340" cy="170" r="12" fill={ACCENT} opacity={0.8} />
        <circle cx="400" cy="140" r="14" fill={ACCENT} opacity={0.9} />
        <circle cx="460" cy="170" r="12" fill={ACCENT} opacity={0.8} />
        <circle cx="540" cy="210" r="10" fill={ACCENT} opacity={0.8} />

        {/* Jewel highlights */}
        <circle cx="400" cy="137" r="6" fill={HIGHLIGHT} opacity={0.5} />
        <circle cx="340" cy="167" r="5" fill={HIGHLIGHT} opacity={0.4} />
        <circle cx="460" cy="167" r="5" fill={HIGHLIGHT} opacity={0.4} />

        {/* Crown edge highlight */}
        <path d="M220 350 L260 200 L280 350 L340 160 L370 350 L400 130 L420 350 L460 160 L490 350 L540 200 L560 350"
          fill="none" stroke={SECONDARY} strokeWidth="1.5" opacity={0.4} />

        {/* Velvet cushion under crown */}
        <ellipse cx="400" cy="420" rx="200" ry="30" fill={ACCENT} opacity={0.4} />
        <ellipse cx="400" cy="415" rx="180" ry="22" fill={BG_LIGHT} opacity={0.2} />
      </g>

      {/* REACHING HANDS from edges (silhouettes, desperate) */}
      {/* Left hands */}
      <g opacity={Math.min(1, fl / 12) * 0.5}>
        <path d="M0 500 C30 490, 60 480, 100 470 L120 465 L115 460 L90 462 L50 475 L20 490 L0 500Z" fill={SILHOUETTE} />
        <path d="M0 580 C40 565, 80 555, 130 540 L150 535 L145 528 L110 535 L60 555 L25 570 L0 580Z" fill={SILHOUETTE} />
        <path d="M0 650 C35 640, 70 630, 110 620 L125 618 L120 612 L85 618 L45 632 L15 642 L0 650Z" fill={SILHOUETTE} />
      </g>
      {/* Right hands */}
      <g opacity={Math.min(1, fl / 12) * 0.5}>
        <path d="M800 500 C770 490, 740 480, 700 470 L680 465 L685 460 L710 462 L750 475 L780 490 L800 500Z" fill={SILHOUETTE} />
        <path d="M800 580 C760 565, 720 555, 670 540 L650 535 L655 528 L690 535 L740 555 L775 570 L800 580Z" fill={SILHOUETTE} />
        <path d="M800 650 C765 640, 730 630, 690 620 L675 618 L680 612 L715 618 L755 632 L785 642 L800 650Z" fill={SILHOUETTE} />
      </g>

      {/* Pedestal / platform */}
      <rect x="200" y="460" width="400" height="20" rx="5" fill={SECONDARY} opacity={0.25} />
      <rect x="180" y="480" width="440" height="18" rx="4" fill={ACCENT} opacity={0.2} />
      <rect x="160" y="498" width="480" height="15" rx="3" fill={SECONDARY} opacity={0.15} />

      {/* Ground extension */}
      <rect x="100" y="600" width="600" height="300" fill={ACCENT} opacity={0.06} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Figure admiring mirror (S3) — left third, 1100px
// ═════════════════════════════════════════════════════════════════════════════
const MirrorFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  const reflectionPulse = 0.3 + Math.sin(fl * 0.1) * 0.1;

  return (
    <svg viewBox="0 0 700 1100" width={750} height={1180}>
      <defs>
        <radialGradient id="vt3-mirror-glow" cx="65%" cy="35%" r="50%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt3-mirror-surface" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity={reflectionPulse + 0.1} />
          <stop offset="50%" stopColor={ACCENT} stopOpacity="0.15" />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity="0.1" />
        </linearGradient>
        <filter id="vt3-mirror-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Backlight */}
      <ellipse cx="350" cy="400" rx="380" ry="480" fill="url(#vt3-mirror-glow)" />

      {/* ORNATE MIRROR — right side, tall oval */}
      <g>
        {/* Mirror frame outer */}
        <ellipse cx="480" cy="350" rx="160" ry="280" fill="none"
          stroke={ACCENT} strokeWidth="12" opacity={0.5} />
        {/* Mirror frame inner */}
        <ellipse cx="480" cy="350" rx="140" ry="260" fill="none"
          stroke={HIGHLIGHT} strokeWidth="3" opacity={0.3} />
        {/* Mirror surface */}
        <ellipse cx="480" cy="350" rx="130" ry="250"
          fill="url(#vt3-mirror-surface)" />
        {/* Reflection shimmer lines */}
        <path d="M440 150 L460 180" stroke={SECONDARY} strokeWidth="1.5" opacity={reflectionPulse} />
        <path d="M520 130 L510 165" stroke={SECONDARY} strokeWidth="1" opacity={reflectionPulse * 0.7} />
        {/* Frame ornament top */}
        <circle cx="480" cy="68" r="18" fill={ACCENT} opacity={0.4} />
        <circle cx="480" cy="68" r="10" fill={HIGHLIGHT} opacity={0.3} />
      </g>

      {/* FIGURE — left side, looking at mirror */}
      <g filter="url(#vt3-mirror-fig-glow)">
        {/* Head — turned slightly right */}
        <ellipse cx="200" cy="110" rx="36" ry="42" fill={SILHOUETTE} />
        <rect x="185" y="148" width="30" height="26" fill={SILHOUETTE} />
        {/* Torso */}
        <path
          d="M200 174 C165 178, 125 200, 115 235
             L108 310 L112 390 L125 420
             C145 440, 175 450, 200 452
             L225 450 C250 448, 275 440, 290 420
             L298 390 L302 310 L295 235
             C285 200, 245 178, 200 174Z"
          fill={SILHOUETTE}
        />
        {/* Right arm — reaching toward mirror */}
        <path
          d="M285 220 C310 235, 330 250, 345 268
             L360 285 L365 290 L358 295
             L345 280 L325 260 L300 240 L280 230Z"
          fill={SILHOUETTE}
        />
        <ellipse cx="362" cy="290" rx="12" ry="14" fill={SILHOUETTE} />
        {/* Left arm — at side */}
        <path
          d="M120 220 C95 240, 80 270, 78 310
             L75 360 L78 400 L88 405
             L92 395 L88 350 L90 300
             L100 260 L115 235Z"
          fill={SILHOUETTE}
        />
        <ellipse cx="85" cy="405" rx="12" ry="14" fill={SILHOUETTE} />

        {/* Legs — THICK RECTS */}
        <rect x="150" y="445" width="50" height="320" rx="12" fill={SILHOUETTE} />
        <path d="M145 755 L150 768 L205 768 L210 755 L200 750 L155 750Z" fill={SILHOUETTE} />
        <rect x="210" y="445" width="50" height="320" rx="12" fill={SILHOUETTE} />
        <path d="M205 755 L210 768 L265 768 L270 755 L260 750 L215 750Z" fill={SILHOUETTE} />

        {/* Suit details */}
        <path d="M178 180 L200 215 L222 180" fill="none" stroke={HIGHLIGHT} strokeWidth="1.8" opacity={edgeGlow + 0.15} />
        <path d="M200 190 L197 235 L200 250 L203 235 Z" fill={ACCENT} opacity="0.35" />
      </g>

      {/* Platform / ground */}
      <rect x="50" y="780" width="600" height="20" rx="5" fill={SECONDARY} opacity={0.2} />
      <rect x="30" y="800" width="640" height="18" rx="4" fill={ACCENT} opacity={0.15} />
      <rect x="10" y="818" width="680" height="15" rx="3" fill={SECONDARY} opacity={0.1} />
      {/* Extended ground fill */}
      <rect x="0" y="850" width="700" height="250" fill={ACCENT} opacity={0.05} />

      {/* Floor shadow */}
      <ellipse cx="220" cy="775" rx="140" ry="16" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Exclusion (velvet rope + bouncer)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt3c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic),
  });
  const eX = exitP * -400;
  const eScale = interpolate(exitP, [0, 1], [1, 2.5]);
  const eBlur = exitP * 12;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const heroP = sp(fl, 1, fps, { stiffness: 100, damping: 16, mass: 1 });
  const heroScale = interpolate(heroP, [0, 1], [0.85, 1]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.08) * 2;

  const setupOp = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_MID}, ${BG}, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="LUXE" f={fl} s="vt3g1" fs={380} x={-30} y={200} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt3d1" />
            <div style={{
              position: "absolute", left: 540 - 340, top: 280 + heroFloat,
              transform: `scale(${heroScale})`, opacity: heroOp, transformOrigin: "center center",
            }}>
              <BouncerWithRope fl={fl} />
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 180, opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Le luxe vend
              </span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 235, opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "left center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 54, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>EXCLUSION</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt3b1" />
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
//  SCENE 2 — Crown / Rareté (center + hands from edges)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt3c2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic),
  });
  const eX = exitP * 350;
  const eScale = interpolate(exitP, [0, 1], [1, 2.2]);
  const eBlur = exitP * 12;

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

  const crownP = sp(fl, 2, fps, { stiffness: 90, damping: 14, mass: 1.1 });
  const crownScale = interpolate(crownP, [0, 1], [0.8, 1]);
  const crownOp = interpolate(crownP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const setupOp = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 10, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 45%, #3d1566, #1a0a3d, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="RARE" f={fl} s="vt3g2" fs={350} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt3d2" />
            <div style={{
              position: "absolute", left: 540 - 425, top: 350,
              transform: `scale(${crownScale})`, opacity: crownOp, transformOrigin: "center center",
            }}>
              <CrownWithHands fl={fl} />
            </div>
          </div>
          {/* Z3 — Text: CENTER, top (safe zone both sides) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, right: 180, top: 200, textAlign: "center", opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Ce qu'ils n'ont pas
              </span>
            </div>
            <div style={{ position: "absolute", left: 180, right: 180, top: 255, textAlign: "center", opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "center center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 56, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>RARETÉ</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt3b2" />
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
//  SCENE 3 — Désir / Mirror (left third)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt3c3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eScale = interpolate(exitP, [0, 1], [1, 1.3]);
  const eBlur = exitP * 8;
  const eOp = 1 - exitP;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const figP = sp(fl, 2, fps, { stiffness: 80, damping: 16, mass: 1.1 });
  const figY = interpolate(figP, [0, 1], [60, 0]);
  const figOp = interpolate(figP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 12, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 45% 50%, ${BG_MID}, #2a0845, ${BG})`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DÉSIR" f={fl} s="vt3g3" fs={400} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />
              ))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt3d3" />
            <div style={{
              position: "absolute", left: 80, top: 280 + figY,
              opacity: figOp,
            }}>
              <MirrorFigure fl={fl} />
            </div>
          </div>
          {/* Z3 — Text: LEFT, middle-height (varied from S1=top-left, S2=center-top) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 200, opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Tu achètes le
              </span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 252, opacity: accentOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "left center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 58, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>DÉSIR</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt3b3" />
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
export const VtIter3Luxury: React.FC = () => {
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
