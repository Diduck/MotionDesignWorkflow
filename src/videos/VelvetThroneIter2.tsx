/**
 * VelvetThroneIter2 — "L'acier est plus résistant que le diamant en flexion"
 * Iteration 2/5 — velvet-throne design
 *
 * FIXES from iter1:
 * - Overlapping scene ranges (7-frame overlap) → no black gaps
 * - SVG illustrations at 800-1000px height → dominate viewport
 * - Text at left:120+ to survive camera wander → no clipping
 * - Filled volumetric SVG paths (not stroked lines) → proper silhouettes
 * - Varied compositions: centré-monumental / figure+objet / split-balance
 * - Varied text positions: centered, left, right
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
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp, eOut, eAccel } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SIL = "#0d0d1a";
const SIL_MID = "#1a1035";
const SIL_LIGHT = "#2d1e55";
const HL = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";
const FLOOR = "#12082a";

// ─── TIMING (OVERLAPPING — 7-frame overlaps to prevent black gaps) ──────────
const S1 = [0, 53] as const;
const S2 = [46, 101] as const;
const S3 = [94, 143] as const;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const sceneOp = (f: number, start: number, end: number) => {
  const enterEnd = start + 10;
  const exitStart = end - 9;
  if (f < start || f > end) return 0;
  if (f < enterEnd) return interpolate(f, [start, enterEnd], [0, 1]);
  if (f > exitStart) return interpolate(f, [exitStart, end], [1, 0]);
  return 1;
};

const useZoomPan = (
  f: number, exitStart: number, exitEnd: number,
  scaleTo: number, panX: number,
) => {
  if (f < exitStart) return { scale: 1, tx: 0 };
  return {
    scale: interpolate(f, [exitStart, exitEnd], [1, scaleTo], {
      easing: Easing.in(Easing.cubic), extrapolateRight: "clamp",
    }),
    tx: interpolate(f, [exitStart, exitEnd], [0, panX], {
      easing: Easing.in(Easing.cubic), extrapolateRight: "clamp",
    }),
  };
};

// ─── 3-LAYER BACKGROUND ─────────────────────────────────────────────────────
const ThreeLayerBg: React.FC<{
  cx?: string; cy?: string; mid?: string; light?: string;
}> = ({ cx = "50%", cy = "55%", mid = BG_MID, light = BG_LIGHT }) => (
  <>
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at ${cx} ${cy}, ${light}44, transparent 65%)`,
    }} />
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at ${cx} ${cy}, ${mid}bb, transparent 40%)`,
    }} />
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.35) 100%)",
    }} />
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: GIANT DIAMOND — cracking (Scene 1, 900px tall)
// ═════════════════════════════════════════════════════════════════════════════
const Diamond: React.FC<{ fl: number }> = ({ fl }) => {
  const crackProgress = interpolate(fl, [10, 35], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <svg width={600} height={900} viewBox="0 0 600 900" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="dia-face1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.5} />
          <stop offset="100%" stopColor={ACCENT} stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="dia-face2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} stopOpacity={0.35} />
          <stop offset="100%" stopColor={BG_MID} stopOpacity={0.4} />
        </linearGradient>
        <linearGradient id="dia-face3" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity={0.6} />
          <stop offset="100%" stopColor={SIL_LIGHT} stopOpacity={0.4} />
        </linearGradient>
      </defs>

      {/* Diamond shape — large brilliant cut, multi-faceted */}
      {/* Crown (top) — table + star facets */}
      <path d="M 200 80 L 400 80 L 450 220 L 300 280 L 150 220 Z"
        fill="url(#dia-face1)" stroke={HL} strokeWidth={1.2} />
      {/* Table (top flat face) */}
      <path d="M 230 80 L 370 80 L 390 150 L 210 150 Z"
        fill={BG_LIGHT} opacity={0.2} stroke={HL} strokeWidth={0.6} />
      {/* Left crown facet */}
      <path d="M 200 80 L 150 220 L 210 150 Z"
        fill="url(#dia-face2)" stroke={HL} strokeWidth={0.8} opacity={0.8} />
      {/* Right crown facet */}
      <path d="M 400 80 L 450 220 L 390 150 Z"
        fill={ACCENT} opacity={0.25} stroke={HL} strokeWidth={0.8} />

      {/* Pavilion (bottom) — the large pointed part */}
      <path d="M 150 220 L 300 820 L 450 220 Z"
        fill="url(#dia-face3)" stroke={HL} strokeWidth={1.2} />
      {/* Pavilion facets — internal lines */}
      <line x1={300} y1={280} x2={300} y2={820}
        stroke={HL} strokeWidth={0.6} opacity={0.2} />
      <line x1={225} y1={220} x2={300} y2={820}
        stroke={HL} strokeWidth={0.5} opacity={0.15} />
      <line x1={375} y1={220} x2={300} y2={820}
        stroke={HL} strokeWidth={0.5} opacity={0.15} />
      {/* Left pavilion face darker */}
      <path d="M 150 220 L 300 280 L 300 820 Z"
        fill={SIL_MID} opacity={0.3} />

      {/* Girdle (the widest edge) */}
      <line x1={150} y1={220} x2={450} y2={220}
        stroke={HL} strokeWidth={2} opacity={0.5} />

      {/* CRACKS — grow with progress */}
      {crackProgress > 0 && (
        <g opacity={crackProgress}>
          {/* Main crack from center */}
          <path
            d={`M 300 ${280 + (1 - crackProgress) * 200} L 280 ${380 + (1 - crackProgress) * 100} L 310 ${450 + (1 - crackProgress) * 50} L 270 ${550} L 290 ${650}`}
            fill="none" stroke={FG} strokeWidth={1.5} opacity={0.6}
            strokeDasharray={`${crackProgress * 400} 1000`}
          />
          {/* Secondary cracks */}
          <path
            d={`M 280 380 L 240 420 L 220 ${400 + crackProgress * 80}`}
            fill="none" stroke={FG} strokeWidth={1} opacity={0.4 * crackProgress}
            strokeDasharray={`${crackProgress * 150} 500`}
          />
          <path
            d={`M 310 450 L 350 480 L 370 ${460 + crackProgress * 60}`}
            fill="none" stroke={FG} strokeWidth={1} opacity={0.35 * crackProgress}
            strokeDasharray={`${crackProgress * 120} 500`}
          />
        </g>
      )}

      {/* Sparkle highlights */}
      <circle cx={250} cy={130} r={3} fill={FG} opacity={0.4 + Math.sin(fl * 0.15) * 0.2} />
      <circle cx={380} cy={180} r={2} fill={FG} opacity={0.3 + Math.sin(fl * 0.2 + 1) * 0.15} />
      <circle cx={300} cy={400} r={2.5} fill={HL} opacity={0.2 + Math.sin(fl * 0.12 + 2) * 0.1} />

      {/* Falling crack shards */}
      {crackProgress > 0.5 && Array.from({ length: 4 }, (_, i) => {
        const shardP = Math.max(0, (crackProgress - 0.5 - i * 0.08) * 4);
        return (
          <path key={i}
            d={`M 0 0 L 8 -3 L 12 5 L 4 8 Z`}
            fill={HL} opacity={(1 - shardP) * 0.5}
            transform={`translate(${280 + i * 20 + shardP * (i % 2 === 0 ? -30 : 40)}, ${400 + i * 40 + shardP * 80}) rotate(${shardP * 45 * (i % 2 === 0 ? 1 : -1)})`}
          />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE OBSERVING (Scene 1, right-third, 800px tall)
// Uses FILLED paths, not stroked lines
// ═════════════════════════════════════════════════════════════════════════════
const ObservingFigure: React.FC = () => (
  <svg width={280} height={800} viewBox="0 0 280 800" style={{ overflow: "visible" }}>
    {/* Head */}
    <ellipse cx={140} cy={50} rx={36} ry={42} fill={SIL} />
    <path d="M 108 72 C 115 88, 135 96, 155 92 C 163 88, 170 78, 172 68"
      fill={SIL} />
    <ellipse cx={140} cy={50} rx={36} ry={42} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />

    {/* Neck */}
    <path d="M 124 88 L 124 125 C 124 130, 130 132, 140 132 C 150 132, 156 130, 156 125 L 156 88 Z" fill={SIL} />

    {/* Torso — wide shoulders, tapered waist, FILLED path */}
    <path
      d="M 40 132 C 60 118, 100 110, 140 110 C 180 110, 220 118, 240 132
         L 235 180 L 228 240 L 220 300
         C 215 318, 190 330, 140 330
         C 90 330, 65 318, 60 300
         L 52 240 L 45 180 Z"
      fill={SIL}
    />
    {/* Shoulder highlight */}
    <path d="M 45 134 C 70 120, 110 112, 130 111" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />
    {/* Lapel lines */}
    <path d="M 115 140 L 135 250" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />
    <path d="M 165 140 L 145 250" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

    {/* Left arm — hanging relaxed, FILLED */}
    <path
      d="M 45 140 C 30 160, 15 200, 10 260
         C 7 300, 8 340, 12 370
         L 18 400 L 30 405
         C 35 405, 42 395, 44 380
         C 48 340, 48 300, 50 260
         C 52 220, 58 180, 65 155
         Z"
      fill={SIL}
    />
    <path d="M 15 200 C 12 250, 10 300, 12 360" fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* Right arm — hand near chin, FILLED */}
    <path
      d="M 235 140 C 250 155, 260 180, 258 220
         C 255 250, 240 270, 225 260
         C 210 252, 200 230, 195 200
         C 192 180, 200 160, 215 148
         Z"
      fill={SIL}
    />
    {/* Right hand at chin */}
    <circle cx={210} cy={195} r={16} fill={SIL} />
    <circle cx={210} cy={195} r={16} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />
    {/* Forearm connection to chin */}
    <path
      d="M 225 260 C 218 280, 205 260, 200 240 C 198 225, 200 210, 208 200"
      fill={SIL}
    />

    {/* Hips */}
    <path
      d="M 65 300 C 68 340, 90 360, 140 360
         C 190 360, 212 340, 215 300"
      fill={SIL}
    />

    {/* Left leg — FILLED with taper */}
    <path
      d="M 85 355 C 82 400, 78 460, 75 520
         C 73 560, 70 620, 68 680
         C 66 720, 64 750, 62 770
         L 40 775 L 38 780 L 90 780 L 88 775
         C 88 750, 90 720, 92 680
         C 95 620, 98 560, 100 520
         C 103 460, 105 400, 108 355
         Z"
      fill={SIL}
    />
    <path d="M 75 520 C 73 580, 70 650, 66 720" fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* Right leg — FILLED */}
    <path
      d="M 172 355 C 175 400, 178 460, 180 520
         C 182 560, 185 620, 188 680
         C 190 720, 192 750, 194 770
         L 172 775 L 170 780 L 222 780 L 220 775
         C 218 750, 215 720, 212 680
         C 208 620, 205 560, 203 520
         C 200 460, 198 400, 195 355
         Z"
      fill={SIL}
    />

    {/* Shoes */}
    <path d="M 35 778 L 95 778 L 95 790 C 95 795, 85 798, 65 798 C 45 798, 35 795, 35 790 Z" fill={SIL} />
    <path d="M 167 778 L 225 778 L 225 790 C 225 795, 215 798, 195 798 C 175 798, 167 795, 167 790 Z" fill={SIL} />
    <path d="M 38 779 L 92 779" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: BENDING STEEL BEAM (Scene 2, 800px wide)
// ═════════════════════════════════════════════════════════════════════════════
const SteelBeam: React.FC<{ fl: number }> = ({ fl }) => {
  const bendProgress = interpolate(fl, [4, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const bendAngle = bendProgress * 25;
  const stressLines = Math.min(bendProgress * 8, 5);

  return (
    <svg width={800} height={400} viewBox="0 0 800 400" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="steel-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} stopOpacity={0.5} />
          <stop offset="40%" stopColor={ACCENT} stopOpacity={0.4} />
          <stop offset="100%" stopColor={SIL_LIGHT} stopOpacity={0.6} />
        </linearGradient>
      </defs>

      {/* I-beam cross section — bending downward at center */}
      <g transform={`rotate(${-bendAngle * 0.3}, 400, 200)`}>
        {/* Top flange */}
        <path
          d={`M 40 ${150 - bendAngle * 0.5} L 760 ${150 + bendAngle * 0.5}
              L 760 ${170 + bendAngle * 0.5} L 40 ${170 - bendAngle * 0.5} Z`}
          fill="url(#steel-grad)" stroke={HL} strokeWidth={1.5}
        />
        {/* Web (vertical part) — bends at center */}
        <path
          d={`M 380 ${170 - bendAngle * 0.3}
              C 390 ${170 + bendAngle * 2}, 410 ${170 + bendAngle * 2}, 420 ${170 + bendAngle * 0.3}
              L 420 ${230 + bendAngle * 0.3}
              C 410 ${230 + bendAngle * 2}, 390 ${230 + bendAngle * 2}, 380 ${230 - bendAngle * 0.3}
              Z`}
          fill={ACCENT} opacity={0.5}
        />
        {/* Left web */}
        <rect x={380} y={170} width={40} height={60}
          fill={ACCENT} opacity={0.35}
          transform={`skewY(${-bendAngle * 0.2})`}
        />
        {/* Bottom flange */}
        <path
          d={`M 40 ${230 - bendAngle * 0.3} L 760 ${230 + bendAngle * 0.3}
              L 760 ${250 + bendAngle * 0.3} L 40 ${250 - bendAngle * 0.3} Z`}
          fill="url(#steel-grad)" stroke={HL} strokeWidth={1.5}
        />
      </g>

      {/* Stress lines at bend point */}
      {Array.from({ length: Math.floor(stressLines) }, (_, i) => {
        const angle = -30 + i * 15;
        const len = 20 + i * 5;
        return (
          <line key={i}
            x1={400} y1={200}
            x2={400 + Math.cos(angle * Math.PI / 180) * len}
            y2={200 + Math.sin(angle * Math.PI / 180) * len}
            stroke={HL} strokeWidth={0.8} opacity={0.3 * bendProgress}
          />
        );
      })}

      {/* Force arrows — downward at center */}
      <path d={`M 400 ${100 - bendAngle} L 400 ${150 - bendAngle * 0.5} L 390 ${140 - bendAngle * 0.5} M 400 ${150 - bendAngle * 0.5} L 410 ${140 - bendAngle * 0.5}`}
        fill="none" stroke={HL} strokeWidth={2} opacity={0.4 * bendProgress}
      />
      {/* Support arrows at ends */}
      <path d="M 60 280 L 60 255 L 50 265 M 60 255 L 70 265"
        fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3}
      />
      <path d="M 740 280 L 740 255 L 730 265 M 740 255 L 750 265"
        fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE PUSHING (Scene 2, interacting with beam)
// ═════════════════════════════════════════════════════════════════════════════
const PushingFigure: React.FC = () => (
  <svg width={260} height={700} viewBox="0 0 260 700" style={{ overflow: "visible" }}>
    {/* Head */}
    <ellipse cx={130} cy={45} rx={34} ry={40} fill={SIL} />
    <ellipse cx={130} cy={45} rx={34} ry={40} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />

    {/* Neck */}
    <path d="M 115 82 L 115 115 C 115 120, 125 122, 130 122 C 135 122, 145 120, 145 115 L 145 82 Z" fill={SIL} />

    {/* Torso — leaning forward */}
    <path
      d="M 35 122 C 55 108, 95 100, 130 100 C 165 100, 205 108, 225 122
         L 220 180 L 210 250 L 200 310
         C 195 325, 170 335, 130 335
         C 90 335, 65 325, 60 310
         L 50 250 L 42 180 Z"
      fill={SIL}
    />
    <path d="M 40 124 C 65 110, 100 102, 118 101" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />

    {/* Arms — both extended upward (pushing) */}
    <path
      d="M 40 130 C 20 110, 5 70, 10 30 C 12 15, 18 5, 30 0
         L 50 0 C 45 10, 40 20, 38 35
         C 35 60, 42 100, 58 135 Z"
      fill={SIL}
    />
    <path
      d="M 220 130 C 240 110, 250 70, 248 30 C 246 15, 240 5, 228 0
         L 210 0 C 215 10, 218 20, 220 35
         C 222 60, 218 100, 202 135 Z"
      fill={SIL}
    />
    {/* Hands */}
    <circle cx={40} cy={0} r={14} fill={SIL} />
    <circle cx={220} cy={0} r={14} fill={SIL} />

    {/* Hips */}
    <path d="M 65 310 C 68 345, 90 360, 130 360 C 170 360, 192 345, 195 310" fill={SIL} />

    {/* Left leg — wide stance */}
    <path
      d="M 80 355 C 70 410, 55 480, 45 560
         C 40 610, 35 660, 32 690
         L 10 695 L 10 700 L 68 700 L 68 695
         C 68 665, 72 610, 76 560
         C 82 480, 90 410, 100 355 Z"
      fill={SIL}
    />

    {/* Right leg */}
    <path
      d="M 160 355 C 170 410, 185 480, 195 560
         C 200 610, 205 660, 208 690
         L 190 695 L 190 700 L 240 700 L 240 695
         C 237 665, 232 610, 226 560
         C 218 480, 210 410, 200 355 Z"
      fill={SIL}
    />

    {/* Shoes */}
    <path d="M 8 698 L 72 698 L 72 708 C 72 712, 60 714, 40 714 C 20 714, 8 712, 8 708 Z" fill={SIL} />
    <path d="M 188 698 L 242 698 L 242 708 C 242 712, 230 714, 215 714 C 198 714, 188 712, 188 708 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: BALANCE SCALE (Scene 3, 700px wide)
// ═════════════════════════════════════════════════════════════════════════════
const BalanceScale: React.FC<{ fl: number }> = ({ fl }) => {
  const tilt = interpolate(fl, [6, 25], [0, -12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <svg width={700} height={800} viewBox="0 0 700 800" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="scale-post" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SIL_LIGHT} />
          <stop offset="50%" stopColor={ACCENT} stopOpacity={0.6} />
          <stop offset="100%" stopColor={SIL_LIGHT} />
        </linearGradient>
      </defs>

      {/* Central pillar */}
      <rect x={335} y={200} width={30} height={500} fill="url(#scale-post)" rx={4} />
      <rect x={335} y={200} width={30} height={500} fill="none" stroke={HL} strokeWidth={1} opacity={0.3} rx={4} />

      {/* Base */}
      <path d="M 250 700 L 450 700 L 430 680 L 270 680 Z" fill={ACCENT} opacity={0.5} />
      <rect x={270} y={670} width={160} height={12} fill={SECONDARY} opacity={0.3} rx={3} />
      <line x1={270} y1={670} x2={430} y2={670} stroke={HL} strokeWidth={1} opacity={0.3} />

      {/* Beam — tilting */}
      <g transform={`rotate(${tilt}, 350, 210)`}>
        {/* Main beam */}
        <rect x={50} y={200} width={600} height={16} fill={ACCENT} opacity={0.6} rx={4} />
        <rect x={50} y={200} width={600} height={16} fill="none" stroke={HL} strokeWidth={1} opacity={0.4} rx={4} />

        {/* Fulcrum triangle */}
        <path d="M 330 200 L 350 170 L 370 200 Z" fill={HL} opacity={0.4} />

        {/* Left chain + pan (DIAMOND side — heavier visually) */}
        <line x1={120} y1={216} x2={120} y2={320} stroke={HL} strokeWidth={1.5} opacity={0.4} />
        <line x1={100} y1={216} x2={100} y2={310} stroke={HL} strokeWidth={0.8} opacity={0.3} />
        <line x1={140} y1={216} x2={140} y2={310} stroke={HL} strokeWidth={0.8} opacity={0.3} />
        {/* Pan */}
        <ellipse cx={120} cy={330} rx={80} ry={15} fill={ACCENT} opacity={0.4} stroke={HL} strokeWidth={1} />

        {/* Diamond shard on left pan */}
        <path d="M 100 280 L 120 240 L 140 280 L 120 320 Z"
          fill={BG_LIGHT} opacity={0.4} stroke={HL} strokeWidth={1} />
        <path d="M 110 260 L 120 240 L 130 260" fill="none" stroke={FG} strokeWidth={0.5} opacity={0.3} />
        {/* Crack on diamond shard */}
        <line x1={120} y1={260} x2={115} y2={300} stroke={FG} strokeWidth={0.8} opacity={0.3} />

        {/* Right chain + pan (STEEL side — stronger, lower) */}
        <line x1={580} y1={216} x2={580} y2={320} stroke={HL} strokeWidth={1.5} opacity={0.4} />
        <line x1={560} y1={216} x2={560} y2={310} stroke={HL} strokeWidth={0.8} opacity={0.3} />
        <line x1={600} y1={216} x2={600} y2={310} stroke={HL} strokeWidth={0.8} opacity={0.3} />
        {/* Pan */}
        <ellipse cx={580} cy={330} rx={80} ry={15} fill={ACCENT} opacity={0.4} stroke={HL} strokeWidth={1} />

        {/* Steel bar on right pan */}
        <rect x={545} y={270} width={70} height={18} rx={3}
          fill={HL} opacity={0.35} stroke={HL} strokeWidth={1} />
        <rect x={545} y={270} width={70} height={8} rx={2}
          fill={FG} opacity={0.08} />
      </g>

      {/* Labels */}
      <text x={120} y={400} textAnchor="middle" fill={HL} opacity={0.5}
        fontFamily={inter} fontSize={20} fontWeight={700}>DURETÉ</text>
      <text x={580} y={400} textAnchor="middle" fill={FG} opacity={0.6}
        fontFamily={inter} fontSize={20} fontWeight={700}>RÉSISTANCE</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE BEHIND SCALE (Scene 3, centered, 750px tall)
// ═════════════════════════════════════════════════════════════════════════════
const ScaleFigure: React.FC = () => (
  <svg width={220} height={750} viewBox="0 0 220 750" style={{ overflow: "visible" }}>
    {/* Head */}
    <ellipse cx={110} cy={45} rx={34} ry={40} fill={SIL} />
    <ellipse cx={110} cy={45} rx={34} ry={40} fill="none" stroke={HL} strokeWidth={1} opacity={0.25} />

    {/* Neck */}
    <path d="M 96 82 L 96 112 C 96 117, 103 119, 110 119 C 117 119, 124 117, 124 112 L 124 82 Z" fill={SIL} />

    {/* Torso */}
    <path
      d="M 20 119 C 40 106, 75 98, 110 98 C 145 98, 180 106, 200 119
         L 195 175 L 188 240 L 182 300
         C 178 315, 155 325, 110 325
         C 65 325, 42 315, 38 300
         L 32 240 L 25 175 Z"
      fill={SIL}
    />
    <path d="M 25 121 C 48 108, 78 100, 95 99" fill="none" stroke={HL} strokeWidth={1.2} opacity={0.25} />

    {/* Arms — at sides */}
    <path
      d="M 25 126 C 10 150, 2 200, 0 260 C -1 300, 0 340, 4 370
         L 12 375 C 16 345, 18 300, 18 260 C 20 200, 28 155, 42 132 Z"
      fill={SIL}
    />
    <path
      d="M 195 126 C 210 150, 218 200, 220 260 C 221 300, 220 340, 216 370
         L 208 375 C 204 345, 202 300, 202 260 C 200 200, 192 155, 178 132 Z"
      fill={SIL}
    />

    {/* Hips */}
    <path d="M 42 300 C 45 335, 65 350, 110 350 C 155 350, 175 335, 178 300" fill={SIL} />

    {/* Legs */}
    <path
      d="M 62 345 C 58 400, 52 470, 48 550 C 45 600, 42 660, 40 710
         L 20 715 L 20 720 L 78 720 L 78 715
         C 78 660, 80 600, 83 550 C 87 470, 92 400, 95 345 Z"
      fill={SIL}
    />
    <path
      d="M 158 345 C 162 400, 168 470, 172 550 C 175 600, 178 660, 180 710
         L 140 715 L 140 720 L 200 720 L 200 715
         C 198 660, 195 600, 192 550 C 188 470, 182 400, 178 345 Z"
      fill={SIL}
    />

    {/* Shoes */}
    <path d="M 18 718 L 80 718 L 80 728 C 80 732, 68 734, 49 734 C 30 734, 18 732, 18 728 Z" fill={SIL} />
    <path d="M 138 718 L 202 718 L 202 728 C 202 732, 190 734, 170 734 C 152 734, 138 732, 138 728 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — DIAMOND: Giant cracking diamond (centré-monumental)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 44, 53, 2.5, -400);

  const wX = noise2D("vt2c1x", fl * 0.015, 0) * 10;
  const wY = noise2D("vt2c1y", fl * 0.012, 0.5) * 7;
  const wR = noise2D("vt2c1r", fl * 0.01, 0.3) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.2 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S1[1] - 8, S1[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + openX + eX + skX;
  const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  const illustEnt = interpolate(fl, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const illustScale = 0.85 + illustEnt * 0.15;

  // Text — centered under diamond
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [40, 46], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute",
      }}>
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="45%" cy="48%" />

          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="ACIER" f={fl} s="vt2g1" fs={350} x={100} y={280} r={-4} c={`${HL}08`} fontFamily={inter} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.3} sd="vt2d1" />

            {/* Giant diamond — centered, 900px tall */}
            <div style={{
              position: "absolute", left: 240, top: 300,
              transform: `scale(${illustScale})`,
              opacity: illustEnt, transformOrigin: "center center",
            }}>
              <Diamond fl={fl} />
            </div>

            {/* Observing figure — right third */}
            <div style={{
              position: "absolute", left: 720, top: 520,
              opacity: interpolate(fl, [6, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${(1 - Math.min(1, Math.max(0, (fl - 6) / 10))) * 50}px)`,
            }}>
              <ObservingFigure />
            </div>

            {/* Floor shadows */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1350} rx={250} ry={35} fill={FLOOR} opacity={0.5} />
              <ellipse cx={830} cy={1380} rx={140} ry={25} fill={FLOOR} opacity={0.4} />
            </svg>
          </div>

          {/* Z3 — Text: CENTERED for this scene (varied from iter1) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", top: 180, left: 0, right: 0, textAlign: "center",
              opacity: textOp * textExitOp,
            }}>
              <span style={{ fontFamily: inter, fontSize: 30, fontWeight: 700, color: FG, opacity: 0.6 }}>
                Dur mais cassant
              </span>
            </div>
            <div style={{
              position: "absolute", top: 230, left: 0, right: 0, textAlign: "center",
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "center center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>DIAMANT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt2bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — STEEL: Figure bending steel beam (figure+objet, left-aligned text)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 92, 101, 2.2, -300);

  const wX = noise2D("vt2c2x", fl * 0.012, 0) * 9;
  const wY = noise2D("vt2c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("vt2c2r", fl * 0.008, 0.2) * 0.4;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S2[1] - 8, S2[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * 200;
  const eB = eP * 20;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + openX + eX + skX;
  const camY = wY + eY + skY;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  const beamEnt = interpolate(fl, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const figEnt = interpolate(fl, [4, 14], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [42, 48], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute",
      }}>
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="45%" mid="#3d1566" light="#4a1a6b" />

          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="FORCE" f={fl} s="vt2g2" fs={320} x={-30} y={400} r={3} c={`${HL}06`} fontFamily={inter} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.25} sd="vt2d2" />

            {/* Steel beam — centered, wide */}
            <div style={{
              position: "absolute", left: 140, top: 580,
              transform: `scale(${0.8 + beamEnt * 0.2})`,
              opacity: beamEnt, transformOrigin: "center center",
            }}>
              <SteelBeam fl={fl} />
            </div>

            {/* Figure pushing the beam — centered above */}
            <div style={{
              position: "absolute", left: 410, top: 450,
              opacity: figEnt,
              transform: `translateY(${(1 - figEnt) * 40}px) scaleX(-1)`,
              transformOrigin: "center bottom",
            }}>
              <PushingFigure />
            </div>

            {/* Floor shadow */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1230} rx={350} ry={30} fill={FLOOR} opacity={0.5} />
            </svg>
          </div>

          {/* Z3 — Text: LEFT-ALIGNED with safe margin 120px */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", top: 200, left: 120,
              opacity: textOp * textExitOp,
            }}>
              <span style={{ fontFamily: inter, fontSize: 30, fontWeight: 700, color: FG, opacity: 0.6 }}>
                L'acier plie sans rompre
              </span>
            </div>
            <div style={{
              position: "absolute", top: 255, left: 120,
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>FLEXION</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt2bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — BALANCE: Scale comparing diamond vs steel (split composition)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 136, 143, 2.0, -200);

  const wX = noise2D("vt2c3x", fl * 0.012, 0) * 8;
  const wY = noise2D("vt2c3y", fl * 0.01, 0.5) * 6;
  const wR = noise2D("vt2c3r", fl * 0.008, 0.2) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S3[1] - 8, S3[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eY = eP * -250;
  const eS = 1 - eP * 0.06;
  const eB = eP * 15;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + skX;
  const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const scaleEnt = interpolate(fl, [0, 14], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const figEnt = interpolate(fl, [6, 16], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [38, 44], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute",
      }}>
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="50%" />

          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="≠" f={fl} s="vt2g3" fs={500} x={280} y={300} r={0} c={`${HL}06`} fontFamily={inter} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HL} sp={0.2} sd="vt2d3" />

            {/* Balance scale — centered */}
            <div style={{
              position: "absolute", left: 190, top: 500,
              transform: `scale(${0.85 + scaleEnt * 0.15})`,
              opacity: scaleEnt, transformOrigin: "center center",
            }}>
              <BalanceScale fl={fl} />
            </div>

            {/* Figure behind scale */}
            <div style={{
              position: "absolute", left: 430, top: 480,
              opacity: figEnt * 0.5,
              transform: `translateY(${(1 - figEnt) * 30}px)`,
            }}>
              <ScaleFigure />
            </div>

            {/* Floor shadow */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1400} rx={300} ry={30} fill={FLOOR} opacity={0.5} />
            </svg>
          </div>

          {/* Z3 — Text: RIGHT-ALIGNED (varied) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", top: 220, right: 120, textAlign: "right",
              opacity: textOp * textExitOp,
            }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>
                Deux forces différentes
              </span>
            </div>
            <div style={{
              position: "absolute", top: 270, right: 120, textAlign: "right",
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "right center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 50, fontWeight: 900, color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow, letterSpacing: "-0.5px",
                  }}>RÉSISTANCE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt2bk3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const VelvetThroneIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <EdgeBlur intensity={35} color="rgba(13,5,32,0.5)" />
      <Grain opacity={0.06} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};
