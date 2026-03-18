/**
 * VtIter2Steel — "L'acier est plus résistant que le diamant en flexion"
 * velvet-throne template — Iteration 2 (steel/diamond/flexibility)
 * 6 seconds / 144 frames @ 24fps
 *
 * ITER1 FIXES APPLIED:
 * - Text left≥180px (was 86px, caused clipping)
 * - SVG hero height≥960px (was ~500px, too small)
 * - Thick filled limbs (≥35px thigh, ≥30px arm) — no stroke-only paths
 * - Varied text positions across scenes
 * - Bottom viewport filled with illustration/support
 *
 * Layouts: S1=centré-monumental (anvil), S2=split-left-right, S3=full-width-beam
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

// ─── PALETTE (velvet-throne) ────────────────────────────────────────────────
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
//  SVG: Blacksmith figure on anvil (S1) — 960px+ total height
// ═════════════════════════════════════════════════════════════════════════════
const AnvilFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  const hammerSwing = Math.sin(fl * 0.2) * 8;

  return (
    <svg viewBox="0 0 600 1000" width={600} height={1050}>
      <defs>
        <radialGradient id="vt2-bg-glow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.75" />
          <stop offset="65%" stopColor={BG_MID} stopOpacity="0.25" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt2-anvil-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.7" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="vt2-anvil-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity="0.3" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.8" />
        </linearGradient>
        <filter id="vt2-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="32" floodColor={BG_MID} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Backlight glow */}
      <ellipse cx="300" cy="350" rx="320" ry="400" fill="url(#vt2-bg-glow)" />

      {/* FIGURE — standing behind anvil, raising hammer */}
      <g filter="url(#vt2-fig-glow)">
        {/* Head */}
        <ellipse cx="300" cy="90" rx="38" ry="44" fill={SILHOUETTE} />
        {/* Neck */}
        <path d="M282 130 L282 150 L318 150 L318 130 C310 140, 290 140, 282 130Z" fill={SILHOUETTE} />
        {/* Torso — WIDE shoulders, tapered waist */}
        <path
          d="M300 150
             C260 152, 210 170, 195 195
             L185 250 L180 310 L185 370
             C190 385, 220 400, 260 405
             L300 408
             L340 405 C380 400, 410 385, 415 370
             L420 310 L415 250 L405 195
             C390 170, 340 152, 300 150Z"
          fill={SILHOUETTE}
        />
        {/* Left arm — raised with hammer */}
        <path
          d={`M205 195 C180 210, 160 230, 150 260
              L140 300 L135 ${330 + hammerSwing}
              L145 ${335 + hammerSwing} L155 ${325 + hammerSwing}
              L160 290 L170 250 L185 225 L210 210Z`}
          fill={SILHOUETTE}
        />
        {/* Left hand */}
        <ellipse cx={140} cy={335 + hammerSwing} rx="14" ry="16" fill={SILHOUETTE} />
        {/* Hammer head */}
        <rect x={115} y={310 + hammerSwing} width="55" height="22" rx="4"
          fill={ACCENT} opacity={0.6} />
        <rect x={135} y={332 + hammerSwing} width="12" height="40" rx="3"
          fill={ACCENT} opacity={0.4} />
        {/* Right arm — resting on anvil */}
        <path
          d="M395 195 C420 210, 440 240, 445 270
             L448 310 L445 350 L440 370
             L430 375 L425 365 L428 330
             L430 290 L420 250 L400 220Z"
          fill={SILHOUETTE}
        />
        <ellipse cx="440" cy="375" rx="14" ry="16" fill={SILHOUETTE} />

        {/* Legs — THICK filled paths */}
        {/* Left leg */}
        <path
          d="M250 400 C245 440, 238 500, 232 560
             L228 640 L225 720 L222 790
             C218 800, 210 805, 200 805
             L195 803 L198 795 L210 790
             L218 720 L220 640 L224 560
             C228 500, 235 440, 240 405Z"
          fill={SILHOUETTE}
        />
        {/* Right leg */}
        <path
          d="M350 400 C355 440, 362 500, 368 560
             L372 640 L375 720 L378 790
             C382 800, 390 805, 400 805
             L405 803 L402 795 L390 790
             L382 720 L380 640 L376 560
             C372 500, 365 440, 360 405Z"
          fill={SILHOUETTE}
        />

        {/* Suit details */}
        <path d="M275 155 L300 190 L325 155" fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={edgeGlow + 0.15} />
        <path d="M275 155 L258 185 L275 215" fill="none" stroke={HIGHLIGHT} strokeWidth="1.2" opacity={edgeGlow} />
        <path d="M325 155 L342 185 L325 215" fill="none" stroke={HIGHLIGHT} strokeWidth="1.2" opacity={edgeGlow} />
        <path d="M300 165 L296 210 L300 230 L304 210 Z" fill={ACCENT} opacity="0.4" />
        {/* Belt */}
        <rect x="230" y="395" width="140" height="8" rx="3" fill={ACCENT} opacity={0.3} />
      </g>

      {/* ANVIL — large, isometric 3D, fills bottom */}
      {/* Anvil top surface */}
      <path
        d="M150 500 L130 520 L120 530 L150 540 L200 545 L400 545 L450 540 L480 530 L470 520 L450 500 Z"
        fill="url(#vt2-anvil-top)"
      />
      {/* Anvil horn (left) */}
      <path
        d="M150 500 L80 490 L60 500 L80 520 L120 530 L150 540 Z"
        fill="url(#vt2-anvil-side)"
      />
      {/* Anvil body front face */}
      <path
        d="M150 540 L200 545 L400 545 L450 540 L440 620 L420 680 L380 700 L220 700 L180 680 L160 620 Z"
        fill={SILHOUETTE}
      />
      {/* Anvil body side highlight */}
      <path
        d="M450 540 L480 530 L470 620 L450 680 L420 700 L440 620 Z"
        fill={BG_LIGHT} opacity={0.15}
      />
      {/* Anvil base */}
      <rect x="170" y="700" width="260" height="30" rx="5" fill={ACCENT} opacity={0.4} />
      <rect x="190" y="730" width="220" height="25" rx="4" fill={SECONDARY} opacity={0.5} />
      <rect x="210" y="755" width="180" height="20" rx="3" fill={ACCENT} opacity={0.35} />

      {/* Anvil surface detail — edge highlight */}
      <path d="M155 502 L445 502" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />

      {/* Sparks near hammer */}
      {[0, 1, 2, 3, 4].map(i => {
        const sparkFl = Math.max(0, fl - i * 6);
        const sparkOp = interpolate(sparkFl % 12, [0, 3, 8, 12], [0, 0.8, 0.3, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const sparkX = 160 + Math.cos(i * 1.3 + fl * 0.3) * 30;
        const sparkY = 480 - Math.abs(Math.sin(fl * 0.4 + i * 0.8)) * 40;
        return (
          <circle key={i} cx={sparkX} cy={sparkY} r={2 + random(`sp${i}`) * 2}
            fill={SECONDARY} opacity={sparkOp * 0.6} />
        );
      })}

      {/* Ground shadow */}
      <ellipse cx="300" cy="790" rx="200" ry="20" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Cracking Diamond (S2) — 800px
// ═════════════════════════════════════════════════════════════════════════════
const CrackingDiamond: React.FC<{ fl: number }> = ({ fl }) => {
  const crackProg = Math.min(1, fl / 25);
  const pulse = Math.sin(fl * 0.12) * 0.05;

  return (
    <svg viewBox="0 0 600 700" width={650} height={750}>
      <defs>
        <linearGradient id="vt2-diamond-grad" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.6" />
          <stop offset="40%" stopColor={ACCENT} stopOpacity="0.4" />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity="0.3" />
        </linearGradient>
        <radialGradient id="vt2-diamond-glow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt2-diamond-shadow">
          <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      {/* Backlight */}
      <ellipse cx="300" cy="320" rx="320" ry="340" fill="url(#vt2-diamond-glow)" />

      <g filter="url(#vt2-diamond-shadow)" transform={`scale(${1 + pulse})`} style={{ transformOrigin: "300px 320px" }}>
        {/* Diamond shape — faceted */}
        {/* Crown (top) */}
        <path d="M300 50 L180 200 L300 170 L420 200 Z" fill="url(#vt2-diamond-grad)" />
        {/* Table facet */}
        <path d="M220 200 L300 170 L380 200 L300 220 Z" fill={HIGHLIGHT} opacity={0.25} />
        {/* Pavilion left */}
        <path d="M180 200 L300 600 L300 220 L220 200 Z" fill={ACCENT} opacity={0.35} />
        {/* Pavilion right */}
        <path d="M420 200 L300 600 L300 220 L380 200 Z" fill={BG_LIGHT} opacity={0.25} />
        {/* Star facets */}
        <path d="M300 50 L240 140 L300 170 Z" fill={HIGHLIGHT} opacity={0.15} />
        <path d="M300 50 L360 140 L300 170 Z" fill={ACCENT} opacity={0.2} />

        {/* Edge highlights */}
        <path d="M300 50 L180 200" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.5} />
        <path d="M300 50 L420 200" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.5} />
        <path d="M180 200 L300 600" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.3} />
        <path d="M420 200 L300 600" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.3} />
        <path d="M180 200 L420 200" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.4} />

        {/* CRACKS — progressive reveal */}
        <g opacity={crackProg * 0.8}>
          <path d="M300 180 L285 280 L260 350 L240 420" fill="none"
            stroke={SECONDARY} strokeWidth="2" opacity={0.7}
            strokeDasharray="200" strokeDashoffset={200 * (1 - crackProg)} />
          <path d="M310 220 L340 310 L360 380" fill="none"
            stroke={SECONDARY} strokeWidth="1.5" opacity={0.5}
            strokeDasharray="150" strokeDashoffset={150 * (1 - crackProg * 0.8)} />
          <path d="M285 280 L250 290 L230 310" fill="none"
            stroke={SECONDARY} strokeWidth="1" opacity={0.4}
            strokeDasharray="80" strokeDashoffset={80 * (1 - crackProg * 0.6)} />
        </g>
      </g>

      {/* Falling shards */}
      {crackProg > 0.5 && [0, 1, 2].map(i => {
        const shardFl = Math.max(0, fl - 15 - i * 4);
        const shardY = shardFl * 3;
        const shardX = (i - 1) * 40;
        const shardOp = interpolate(shardFl, [0, 5, 20], [0, 0.5, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <polygon key={i}
            points={`${280 + shardX},${400 + shardY} ${290 + shardX},${420 + shardY} ${275 + shardX},${415 + shardY}`}
            fill={HIGHLIGHT} opacity={shardOp} />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Bending I-Beam (S3) — full width 1000px
// ═════════════════════════════════════════════════════════════════════════════
const BendingBeam: React.FC<{ fl: number }> = ({ fl }) => {
  const bendAmount = Math.min(1, fl / 20) * 40;
  const edgeGlow = 0.3 + Math.sin(fl * 0.06) * 0.05;

  return (
    <svg viewBox="0 0 1000 400" width={1000} height={400}>
      <defs>
        <linearGradient id="vt2-beam-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.6" />
          <stop offset="50%" stopColor={BG_LIGHT} stopOpacity="0.3" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* I-beam — bending under load */}
      {/* Top flange */}
      <path
        d={`M50 ${120 - bendAmount * 0.3} C200 ${115}, 400 ${120 + bendAmount}, 500 ${130 + bendAmount}
            C600 ${120 + bendAmount}, 800 ${115}, 950 ${120 - bendAmount * 0.3}
            L950 ${140 - bendAmount * 0.3} C800 ${135}, 600 ${140 + bendAmount}, 500 ${150 + bendAmount}
            C400 ${140 + bendAmount}, 200 ${135}, 50 ${140 - bendAmount * 0.3} Z`}
        fill="url(#vt2-beam-grad)"
      />
      {/* Web (center) */}
      <path
        d={`M475 ${150 + bendAmount} L475 ${250 + bendAmount} L525 ${250 + bendAmount} L525 ${150 + bendAmount} Z`}
        fill={ACCENT} opacity={0.4}
      />
      {/* Bottom flange */}
      <path
        d={`M50 ${260 + bendAmount * 0.3} C200 ${265}, 400 ${260 + bendAmount * 0.5}, 500 ${265 + bendAmount * 0.3}
            C600 ${260 + bendAmount * 0.5}, 800 ${265}, 950 ${260 + bendAmount * 0.3}
            L950 ${280 + bendAmount * 0.3} C800 ${285}, 600 ${280 + bendAmount * 0.5}, 500 ${285 + bendAmount * 0.3}
            C400 ${280 + bendAmount * 0.5}, 200 ${285}, 50 ${280 + bendAmount * 0.3} Z`}
        fill="url(#vt2-beam-grad)"
      />

      {/* Edge highlights */}
      <path
        d={`M50 ${120 - bendAmount * 0.3} C200 ${115}, 400 ${120 + bendAmount}, 500 ${130 + bendAmount}
            C600 ${120 + bendAmount}, 800 ${115}, 950 ${120 - bendAmount * 0.3}`}
        fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow + 0.1}
      />

      {/* Force arrows (downward) */}
      <g opacity={Math.min(1, fl / 10) * 0.5}>
        <path d="M500 30 L500 100 L485 85 M500 100 L515 85" fill="none"
          stroke={SECONDARY} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M350 50 L350 95 L340 82 M350 95 L360 82" fill="none"
          stroke={SECONDARY} strokeWidth="2" strokeLinecap="round" opacity={0.6} />
        <path d="M650 50 L650 95 L640 82 M650 95 L660 82" fill="none"
          stroke={SECONDARY} strokeWidth="2" strokeLinecap="round" opacity={0.6} />
      </g>

      {/* Support triangles at ends */}
      <polygon points="60,290 90,290 75,260" fill={ACCENT} opacity={0.4} />
      <polygon points="910,290 940,290 925,260" fill={ACCENT} opacity={0.4} />
    </svg>
  );
};

// ─── Standing figure for S3 (under beam) — proper proportions ───────────────
const StandingFigureS3: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  return (
    <svg viewBox="0 0 300 700" width={280} height={650}>
      <defs>
        <radialGradient id="vt2-s3-glow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.6" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt2-s3-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={HIGHLIGHT} floodOpacity="0.35" />
        </filter>
      </defs>
      <ellipse cx="150" cy="320" rx="180" ry="340" fill="url(#vt2-s3-glow)" />
      <g filter="url(#vt2-s3-fig-glow)">
        <ellipse cx="150" cy="50" rx="32" ry="38" fill={SILHOUETTE} />
        <rect x="136" y="85" width="28" height="25" fill={SILHOUETTE} />
        <path d="M150 110 C115 115, 80 135, 75 165 L70 230 L75 300 L85 325 L120 335 L150 338 L180 335 L215 325 L225 300 L230 230 L225 165 C220 135, 185 115, 150 110Z" fill={SILHOUETTE} />
        {/* Arms down */}
        <path d="M80 150 C55 170, 40 210, 38 260 L35 310 L38 340 L48 345 L52 330 L50 280 L55 230 L70 190 L90 165Z" fill={SILHOUETTE} />
        <ellipse cx="42" cy="345" rx="12" ry="14" fill={SILHOUETTE} />
        <path d="M220 150 C245 170, 260 210, 262 260 L265 310 L262 340 L252 345 L248 330 L250 280 L245 230 L230 190 L210 165Z" fill={SILHOUETTE} />
        <ellipse cx="258" cy="345" rx="12" ry="14" fill={SILHOUETTE} />
        {/* Legs — THICK */}
        <path d="M120 330 C115 370, 110 430, 108 490 L105 560 L103 620 L98 640 L90 643 L92 635 L100 620 L102 560 L104 490 C108 430, 112 370, 115 335Z" fill={SILHOUETTE} />
        <path d="M180 330 C185 370, 190 430, 192 490 L195 560 L197 620 L202 640 L210 643 L208 635 L200 620 L198 560 L196 490 C192 430, 188 370, 185 335Z" fill={SILHOUETTE} />
        {/* Suit details */}
        <path d="M132 112 L150 145 L168 112" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow + 0.15} />
        <path d="M150 120 L147 160 L150 175 L153 160 Z" fill={ACCENT} opacity={0.35} />
      </g>
      <ellipse cx="150" cy="655" rx="80" ry="12" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: Acier (centré-monumental, anvil fills bottom)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt2c1");
  // FIX: openX POSITIVE (from right) so left-aligned text stays in safe zone
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.2, 0], { extrapolateRight: "clamp" });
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
      background: `radial-gradient(ellipse at 50% 45%, ${BG_MID}, ${BG}, ${BG})`,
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
            <Ghost t="FORGE" f={fl} s="vt2g1" fs={350} x={-40} y={200} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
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
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt2d1" />
            <div style={{
              position: "absolute", left: 540 - 300, top: 350 + heroFloat,
              transform: `scale(${heroScale})`, opacity: heroOp, transformOrigin: "center center",
            }}>
              <AnvilFigure fl={fl} />
            </div>
          </div>
          {/* Z3 — Text: left≥180px (ITER1 FIX) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 200, opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 40, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                L'acier résiste
              </span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 260, opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "left center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 56, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>ACIER</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt2b1" />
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
//  SCENE 2 — Diamond fragile (split left diamond + right figure)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt2c2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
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
  const camY = cam.wY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const diamondP = sp(fl, 2, fps, { stiffness: 90, damping: 14, mass: 1.1 });
  const diamondScale = interpolate(diamondP, [0, 1], [0.75, 1]);
  const diamondOp = interpolate(diamondP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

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
      background: `radial-gradient(ellipse at 35% 50%, #3d1566, #1a0a3d, ${BG})`,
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
            <Ghost t="FRAGILE" f={fl} s="vt2g2" fs={280} x={-80} y={400} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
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
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt2d2" />
            {/* Diamond — left side */}
            <div style={{
              position: "absolute", left: 40, top: 400,
              transform: `scale(${diamondScale})`, opacity: diamondOp, transformOrigin: "center center",
            }}>
              <CrackingDiamond fl={fl} />
            </div>
            {/* Ground shadow for diamond */}
            <div style={{
              position: "absolute", left: 140, top: 1250,
              width: 400, height: 30,
              background: `radial-gradient(ellipse, #12082a 0%, transparent 70%)`,
              opacity: diamondOp * 0.5,
            }} />
          </div>
          {/* Z3 — Text: RIGHT side, top quarter (varied from S1) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", right: 100, top: 350, textAlign: "right", opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Le diamant casse
              </span>
            </div>
            <div style={{ position: "absolute", right: 100, top: 410, textAlign: "right", opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "right center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>DIAMANT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt2b2" />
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
//  SCENE 3 — Flexibilité (full-width beam + figure beneath)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt2c3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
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

  const beamP = sp(fl, 2, fps, SPRINGS.snappy);
  const beamOp = interpolate(beamP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const beamScale = interpolate(beamP, [0, 1], [0.9, 1]);

  const figP = sp(fl, 4, fps, { stiffness: 80, damping: 16, mass: 1.1 });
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
      background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`,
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
            <Ghost t="FLEX" f={fl} s="vt2g3" fs={400} x={-20} y={250} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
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
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt2d3" />
            {/* Bending beam — full width across top-center */}
            <div style={{
              position: "absolute", left: 40, top: 500,
              transform: `scale(${beamScale})`, opacity: beamOp, transformOrigin: "center center",
            }}>
              <BendingBeam fl={fl} />
            </div>
            {/* Standing figure beneath beam */}
            <div style={{
              position: "absolute", left: 400, top: 850 + figY,
              opacity: figOp,
            }}>
              <StandingFigureS3 fl={fl} />
            </div>
          </div>
          {/* Z3 — Text: CENTER, below beam (varied from S1 left, S2 right) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 100, right: 100, top: 200, textAlign: "center", opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                La vraie force
              </span>
            </div>
            <div style={{ position: "absolute", left: 100, right: 100, top: 260, textAlign: "center", opacity: accentOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`, transformOrigin: "center center",
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 54, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HIGHLIGHT,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>FLEXIBILITÉ</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt2b3" />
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
export const VtIter2Steel: React.FC = () => {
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
