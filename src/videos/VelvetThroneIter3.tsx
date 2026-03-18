/**
 * VelvetThroneIter3 — "Le marché du luxe ne vend pas des objets. Il vend de l'exclusion."
 * Iteration 3/5 — velvet-throne design
 *
 * FIXES from iter2:
 * - Per-figure backlight glow (radialGradient BEHIND each figure in Z2)
 * - Camera openX ≤ 30px for edge-aligned text
 * - Volumetric props (3+ shade layers, 600px+ height)
 * - Varied accent treatments per scene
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

// ─── TIMING (7-frame overlaps) ──────────────────────────────────────────────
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

const useZoomPan = (f: number, exitStart: number, exitEnd: number, scaleTo: number, panX: number) => {
  if (f < exitStart) return { scale: 1, tx: 0 };
  return {
    scale: interpolate(f, [exitStart, exitEnd], [1, scaleTo], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
    tx: interpolate(f, [exitStart, exitEnd], [0, panX], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
  };
};

const ThreeLayerBg: React.FC<{ cx?: string; cy?: string; mid?: string; light?: string }> = ({
  cx = "50%", cy = "55%", mid = BG_MID, light = BG_LIGHT,
}) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${cx} ${cy}, ${light}44, transparent 65%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${cx} ${cy}, ${mid}bb, transparent 40%)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />
  </>
);

// ─── PER-FIGURE BACKLIGHT (new in iter3) ────────────────────────────────────
const FigureGlow: React.FC<{ x: number; y: number; w: number; h: number; intensity?: number }> = ({
  x, y, w, h, intensity = 0.7,
}) => (
  <div style={{
    position: "absolute",
    left: x - w * 0.4, top: y - h * 0.15,
    width: w * 1.8, height: h * 1.3,
    background: `radial-gradient(ellipse, ${BG_MID}${Math.round(intensity * 255).toString(16).padStart(2, "0")} 0%, transparent 65%)`,
    filter: "blur(25px)",
    pointerEvents: "none",
  }} />
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: VELVET ROPE + STANCHION (Scene 1, 700px tall)
// Exclusive barrier — the ultimate luxury symbol
// ═════════════════════════════════════════════════════════════════════════════
const VelvetRope: React.FC<{ fl: number }> = ({ fl }) => {
  const sway = Math.sin(fl * 0.08) * 3;

  return (
    <svg width={700} height={800} viewBox="0 0 700 800" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="vr-post" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SIL_LIGHT} />
          <stop offset="30%" stopColor={HL} stopOpacity={0.6} />
          <stop offset="70%" stopColor={ACCENT} stopOpacity={0.5} />
          <stop offset="100%" stopColor={SIL_LIGHT} />
        </linearGradient>
        <linearGradient id="vr-rope" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} />
          <stop offset="50%" stopColor={BG_LIGHT} stopOpacity={0.7} />
          <stop offset="100%" stopColor={ACCENT} />
        </linearGradient>
        <linearGradient id="vr-ball" cx="35%" cy="35%" r="50%" gradientUnits="objectBoundingBox">
          <stop offset="0%" stopColor={HL} stopOpacity={0.8} />
          <stop offset="100%" stopColor={ACCENT} stopOpacity={0.5} />
        </linearGradient>
      </defs>

      {/* Left stanchion — tall post with ornate ball top */}
      {/* Base */}
      <ellipse cx={100} cy={750} rx={50} ry={12} fill={ACCENT} opacity={0.5} />
      <rect x={80} y={730} width={40} height={22} rx={3} fill="url(#vr-post)" />
      {/* Post */}
      <rect x={92} y={200} width={16} height={530} fill="url(#vr-post)" />
      <rect x={92} y={200} width={16} height={530} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.3} />
      {/* Ball top */}
      <circle cx={100} cy={190} r={22} fill="url(#vr-ball)" />
      <circle cx={100} cy={190} r={22} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.5} />
      <circle cx={92} cy={182} r={5} fill={FG} opacity={0.2} />
      {/* Ring under ball */}
      <ellipse cx={100} cy={210} rx={14} ry={5} fill={HL} opacity={0.3} />

      {/* Right stanchion */}
      <ellipse cx={600} cy={750} rx={50} ry={12} fill={ACCENT} opacity={0.5} />
      <rect x={580} y={730} width={40} height={22} rx={3} fill="url(#vr-post)" />
      <rect x={592} y={200} width={16} height={530} fill="url(#vr-post)" />
      <rect x={592} y={200} width={16} height={530} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.3} />
      <circle cx={600} cy={190} r={22} fill="url(#vr-ball)" />
      <circle cx={600} cy={190} r={22} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.5} />
      <circle cx={592} cy={182} r={5} fill={FG} opacity={0.2} />
      <ellipse cx={600} cy={210} rx={14} ry={5} fill={HL} opacity={0.3} />

      {/* Velvet rope — catenary curve swaying */}
      <path
        d={`M 114 210 C 200 ${320 + sway}, 500 ${320 - sway}, 586 210`}
        fill="none" stroke="url(#vr-rope)" strokeWidth={12} strokeLinecap="round"
      />
      {/* Rope highlight */}
      <path
        d={`M 114 207 C 200 ${317 + sway}, 500 ${317 - sway}, 586 207`}
        fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} strokeLinecap="round"
      />
      {/* Rope shadow */}
      <path
        d={`M 114 215 C 200 ${325 + sway}, 500 ${325 - sway}, 586 215`}
        fill="none" stroke={SIL} strokeWidth={4} opacity={0.3} strokeLinecap="round"
      />

      {/* Tassel/clip at attachment points */}
      <rect x={106} y={205} width={16} height={12} rx={2} fill={HL} opacity={0.4} />
      <rect x={578} y={205} width={16} height={12} rx={2} fill={HL} opacity={0.4} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE BLOCKED BY ROPE (Scene 1, left-third, reaching out)
// ═════════════════════════════════════════════════════════════════════════════
const BlockedFigure: React.FC = () => (
  <svg width={280} height={850} viewBox="0 0 280 850" style={{ overflow: "visible" }}>
    <ellipse cx={150} cy={55} rx={38} ry={44} fill={SIL} />
    <ellipse cx={150} cy={55} rx={38} ry={44} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />
    <path d="M 134 95 L 134 130 C 134 136, 142 138, 150 138 C 158 138, 166 136, 166 130 L 166 95 Z" fill={SIL} />
    <path
      d="M 50 138 C 70 124, 115 116, 150 116 C 185 116, 230 124, 250 138
         L 244 200 L 236 270 L 228 340
         C 224 355, 198 365, 150 365
         C 102 365, 76 355, 72 340
         L 64 270 L 56 200 Z"
      fill={SIL}
    />
    <path d="M 55 140 C 78 126, 118 118, 138 117" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />
    {/* Left arm — reaching forward */}
    <path
      d="M 55 148 C 35 130, 15 100, 0 75 C -5 65, -2 55, 5 50
         L 20 48 C 18 58, 20 70, 28 82
         C 38 100, 52 125, 68 145 Z"
      fill={SIL}
    />
    <circle cx={12} cy={50} r={15} fill={SIL} />
    {/* Right arm — down */}
    <path
      d="M 245 148 C 262 175, 270 225, 268 290 C 266 330, 258 360, 248 380
         L 235 385 C 238 360, 242 330, 243 290 C 244 230, 240 180, 228 155 Z"
      fill={SIL}
    />
    <path d="M 58 340 C 62 378, 82 395, 150 395 C 218 378, 238 362, 242 340" fill={SIL} />
    <path
      d="M 95 390 C 90 450, 82 530, 76 620 C 73 670, 70 730, 68 790
         L 45 795 L 45 800 L 105 800 L 105 795
         C 104 735, 106 670, 108 620 C 112 530, 118 450, 122 390 Z"
      fill={SIL}
    />
    <path
      d="M 178 390 C 183 450, 190 530, 196 620 C 199 670, 202 730, 204 790
         L 165 795 L 165 800 L 235 800 L 235 795
         C 232 735, 228 670, 224 620 C 218 530, 212 450, 208 390 Z"
      fill={SIL}
    />
    <path d="M 42 798 L 108 798 L 108 810 C 108 814, 95 816, 75 816 C 55 816, 42 814, 42 810 Z" fill={SIL} />
    <path d="M 162 798 L 238 798 L 238 810 C 238 814, 220 816, 200 816 C 180 816, 162 814, 162 810 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: CROWN/TIARA on PEDESTAL (Scene 2, exclusivity symbol, 900px)
// ═════════════════════════════════════════════════════════════════════════════
const CrownOnPedestal: React.FC<{ fl: number }> = ({ fl }) => {
  const sparkle = Math.sin(fl * 0.2) * 0.3 + 0.7;

  return (
    <svg width={500} height={900} viewBox="0 0 500 900" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="cr-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} stopOpacity={0.7} />
          <stop offset="50%" stopColor={ACCENT} stopOpacity={0.5} />
          <stop offset="100%" stopColor={SIL_LIGHT} stopOpacity={0.6} />
        </linearGradient>
        <linearGradient id="cr-ped" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity={0.6} />
          <stop offset="100%" stopColor={SIL} stopOpacity={0.5} />
        </linearGradient>
      </defs>

      {/* PEDESTAL — tall column with 3 sections */}
      {/* Base (widest) */}
      <path d="M 100 880 L 400 880 L 380 850 L 120 850 Z" fill={ACCENT} opacity={0.5} />
      <rect x={120} y={835} width={260} height={18} rx={3} fill={SECONDARY} opacity={0.35} />
      <line x1={120} y1={835} x2={380} y2={835} stroke={HL} strokeWidth={1} opacity={0.3} />

      {/* Middle section */}
      <path d="M 140 835 L 360 835 L 350 730 L 150 730 Z" fill="url(#cr-ped)" />
      <path d="M 142 835 L 152 730" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

      {/* Column shaft */}
      <rect x={180} y={430} width={140} height={300} rx={5} fill="url(#cr-ped)" />
      <rect x={180} y={430} width={140} height={300} fill="none" stroke={HL} strokeWidth={1} opacity={0.25} rx={5} />
      {/* Column fluting lines */}
      <line x1={210} y1={440} x2={210} y2={720} stroke={HL} strokeWidth={0.5} opacity={0.15} />
      <line x1={250} y1={440} x2={250} y2={720} stroke={HL} strokeWidth={0.5} opacity={0.15} />
      <line x1={290} y1={440} x2={290} y2={720} stroke={HL} strokeWidth={0.5} opacity={0.15} />

      {/* Capital (top of column) */}
      <path d="M 160 430 L 340 430 L 330 410 L 170 410 Z" fill={ACCENT} opacity={0.5} />
      <rect x={170} y={395} width={160} height={18} rx={3} fill={SECONDARY} opacity={0.3} />

      {/* CROWN — sitting on top of pedestal */}
      {/* Crown base band */}
      <path d="M 160 380 L 340 380 L 335 355 L 165 355 Z" fill="url(#cr-gold)" />
      <path d="M 160 380 L 340 380" stroke={HL} strokeWidth={1.5} opacity={0.5} />

      {/* Crown points — 5 tines */}
      <path d="M 175 355 L 185 260 L 210 320 L 230 240 L 250 330 L 270 250 L 290 320 L 315 270 L 325 355 Z"
        fill="url(#cr-gold)" stroke={HL} strokeWidth={1.2} opacity={0.8} />

      {/* Jewel highlights on tines */}
      <circle cx={185} cy={270} r={6} fill={BG_LIGHT} opacity={sparkle} />
      <circle cx={230} cy={250} r={8} fill={FG} opacity={sparkle * 0.4} />
      <circle cx={270} cy={260} r={6} fill={BG_LIGHT} opacity={sparkle} />
      <circle cx={315} cy={280} r={5} fill={BG_LIGHT} opacity={sparkle * 0.8} />

      {/* Center jewel — large */}
      <circle cx={250} cy={250} r={12} fill={BG_LIGHT} stroke={HL} strokeWidth={1.5} opacity={sparkle} />
      <circle cx={246} cy={244} r={4} fill={FG} opacity={0.3} />

      {/* Crown band decoration */}
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx={180 + i * 22} cy={368} r={3}
          fill={BG_LIGHT} opacity={0.3 + Math.sin(fl * 0.15 + i) * 0.15} />
      ))}

      {/* Glow from crown */}
      <ellipse cx={250} cy={300} rx={120} ry={60}
        fill={BG_LIGHT} opacity={0.08 + Math.sin(fl * 0.1) * 0.03}
        filter="blur(15px)" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE ON THRONE (Scene 3, power pose, 950px)
// ═════════════════════════════════════════════════════════════════════════════
const ThroneFigure: React.FC = () => (
  <svg width={500} height={950} viewBox="0 0 500 950" style={{ overflow: "visible" }}>
    {/* THRONE — ornate high-back chair */}
    {/* Back rest */}
    <path d="M 120 200 L 120 550 L 380 550 L 380 200 C 380 150, 340 120, 250 110 C 160 120, 120 150, 120 200 Z"
      fill={SIL_MID} stroke={HL} strokeWidth={1.2} opacity={0.6} />
    {/* Throne back highlight */}
    <path d="M 150 220 C 160 180, 200 150, 250 140" fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />
    {/* Back decoration — diamond pattern */}
    <path d="M 250 180 L 280 230 L 250 280 L 220 230 Z" fill={ACCENT} opacity={0.2} stroke={HL} strokeWidth={0.8} />

    {/* Armrests */}
    <path d="M 100 400 L 120 400 L 120 550 L 80 560 L 60 520 L 60 430 Z"
      fill={SIL_LIGHT} stroke={HL} strokeWidth={0.8} opacity={0.5} />
    <path d="M 400 400 L 380 400 L 380 550 L 420 560 L 440 520 L 440 430 Z"
      fill={SIL_LIGHT} stroke={HL} strokeWidth={0.8} opacity={0.5} />
    {/* Armrest caps */}
    <circle cx={60} cy={420} r={12} fill={ACCENT} opacity={0.4} stroke={HL} strokeWidth={1} />
    <circle cx={440} cy={420} r={12} fill={ACCENT} opacity={0.4} stroke={HL} strokeWidth={1} />

    {/* Seat */}
    <rect x={120} y={550} width={260} height={30} rx={4} fill={SIL_MID} stroke={HL} strokeWidth={0.8} opacity={0.5} />

    {/* Throne legs */}
    <path d="M 120 580 L 100 850 L 120 850 L 135 600 Z" fill={SIL_LIGHT} opacity={0.4} />
    <path d="M 380 580 L 400 850 L 380 850 L 365 600 Z" fill={SIL_LIGHT} opacity={0.4} />
    {/* Crossbar */}
    <rect x={110} y={750} width={280} height={8} rx={2} fill={ACCENT} opacity={0.3} />

    {/* FIGURE — seated confidently */}
    {/* Head */}
    <ellipse cx={250} cy={250} rx={36} ry={42} fill={SIL} />
    <ellipse cx={250} cy={250} rx={36} ry={42} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />
    {/* Neck */}
    <path d="M 236 288 L 236 320 C 236 325, 243 327, 250 327 C 257 327, 264 325, 264 320 L 264 288 Z" fill={SIL} />
    {/* Torso */}
    <path
      d="M 160 327 C 180 315, 220 307, 250 307 C 280 307, 320 315, 340 327
         L 336 390 L 328 450 L 322 510 L 320 545
         C 315 555, 290 560, 250 560
         C 210 560, 185 555, 180 545
         L 178 510 L 172 450 L 164 390 Z"
      fill={SIL}
    />
    <path d="M 165 329 C 188 317, 225 309, 240 308" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />

    {/* Arms — resting on armrests */}
    <path
      d="M 165 335 C 140 350, 110 380, 85 405 C 78 412, 72 418, 68 420
         L 80 425 C 88 418, 98 408, 110 395
         C 125 378, 150 358, 172 345 Z"
      fill={SIL}
    />
    <path
      d="M 335 335 C 360 350, 390 380, 415 405 C 422 412, 428 418, 432 420
         L 420 425 C 412 418, 402 408, 390 395
         C 375 378, 350 358, 328 345 Z"
      fill={SIL}
    />
    {/* Hands on armrest caps */}
    <circle cx={68} cy={418} r={14} fill={SIL} />
    <circle cx={432} cy={418} r={14} fill={SIL} />

    {/* Legs — crossed confidently */}
    <path
      d="M 185 545 C 195 580, 215 620, 240 660
         C 255 685, 280 710, 310 720
         L 320 715 C 295 700, 270 675, 255 650
         C 235 615, 218 575, 210 545 Z"
      fill={SIL}
    />
    <path
      d="M 315 545 C 310 580, 300 620, 285 660
         C 275 685, 258 710, 235 730
         L 225 725 C 248 710, 262 685, 272 660
         C 285 620, 292 580, 295 545 Z"
      fill={SIL}
    />
    {/* Shoes */}
    <path d="M 300 715 L 340 720 L 345 730 C 345 735, 330 738, 318 735 C 308 732, 300 725, 300 720 Z" fill={SIL} />
    <path d="M 218 725 L 250 732 L 245 742 C 242 746, 228 748, 218 745 C 210 742, 215 735, 218 730 Z" fill={SIL} />

    {/* Floor platform beneath throne */}
    <path d="M 40 860 L 460 860 L 440 845 L 60 845 Z" fill={ACCENT} opacity={0.4} />
    <rect x={60} y={835} width={380} height={12} rx={3} fill={SECONDARY} opacity={0.3} />
    <line x1={60} y1={835} x2={440} y2={835} stroke={HL} strokeWidth={1} opacity={0.25} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — VELVET ROPE: Exclusion barrier + blocked figure
// Composition: figure LEFT, rope CENTER-RIGHT (vue plongeante)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 44, 53, 2.5, -400);

  const wX = noise2D("vt3c1x", fl * 0.015, 0) * 10;
  const wY = noise2D("vt3c1y", fl * 0.012, 0.5) * 7;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // openX = 25 (≤30 to protect left-aligned text)
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.2 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S1[1] - 8, S1[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 20;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + openX + eX + skX;
  const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  const ropeEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figEnt = interpolate(fl, [6, 16], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [40, 46], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent: slide-in from left (varied from iter2)
  const accentSlide = interpolate(fl, [8, 16], [-200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const accentOp = interpolate(fl, [8, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(fl, [8, 14, 20], [0.6, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="55%" cy="52%" />

          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="LUXE" f={fl} s="vt3g1" fs={380} x={60} y={250} r={-3} c={`${HL}08`} fontFamily={inter} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.3} sd="vt3d1" />

            {/* Per-figure backlight glow */}
            <FigureGlow x={50} y={400} w={280} h={850} intensity={0.8} />
            <FigureGlow x={300} y={350} w={700} h={800} intensity={0.6} />

            {/* Velvet rope — center-right */}
            <div style={{ position: "absolute", left: 280, top: 420, transform: `scale(${0.85 + ropeEnt * 0.15})`, opacity: ropeEnt, transformOrigin: "center center" }}>
              <VelvetRope fl={fl} />
            </div>

            {/* Blocked figure — left */}
            <div style={{ position: "absolute", left: 50, top: 450, opacity: figEnt, transform: `translateY(${(1 - figEnt) * 50}px)` }}>
              <BlockedFigure />
            </div>

            {/* Floor */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={190} cy={1380} rx={180} ry={25} fill={FLOOR} opacity={0.5} />
              <ellipse cx={630} cy={1370} rx={300} ry={30} fill={FLOOR} opacity={0.4} />
            </svg>
          </div>

          {/* Z3 — Text: left-aligned, safe margin */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 200, left: 120, opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>
                Le luxe ne vend pas
              </span>
            </div>
            <div style={{ position: "absolute", top: 252, left: 120, opacity: accentOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `translateX(${accentSlide}px)` }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: HL, letterSpacing: "-0.5px",
                    textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` }}>
                    EXCLUSION
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt3bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — CROWN: Crown on pedestal (centré-monumental)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 92, 101, 2.2, -300);

  const wX = noise2D("vt3c2x", fl * 0.012, 0) * 9;
  const wY = noise2D("vt3c2y", fl * 0.01, 0.5) * 7;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S2[1] - 8, S2[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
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

  const crownEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const floatY = Math.sin(fl * 0.1) * 2;

  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [42, 48], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent: scale-explode (standard velvet-throne)
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="45%" mid="#3d1566" light="#4a1a6b" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="RARE" f={fl} s="vt3g2" fs={340} x={200} y={320} r={2} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HL} sp={0.25} sd="vt3d2" />

            {/* Per-figure backlight */}
            <FigureGlow x={290} y={300} w={500} h={900} intensity={0.75} />

            {/* Crown on pedestal — centered */}
            <div style={{ position: "absolute", left: 290, top: 380 + floatY, transform: `scale(${0.85 + crownEnt * 0.15})`, opacity: crownEnt, transformOrigin: "center bottom" }}>
              <CrownOnPedestal fl={fl} />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1380} rx={250} ry={30} fill={FLOOR} opacity={0.5} />
            </svg>
          </div>

          {/* Z3 — Text: CENTERED */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>
                Ce que tu achètes
              </span>
            </div>
            <div style={{ position: "absolute", top: 248, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: inter, fontSize: 50, fontWeight: 900, color: colorFlash < 1 ? FG : HL, textShadow: accentGlow, letterSpacing: "-0.5px" }}>
                    RARETÉ
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt3bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — THRONE: Figure seated on throne (centré-monumental, domination)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 136, 143, 2.0, -200);

  const wX = noise2D("vt3c3x", fl * 0.012, 0) * 8;
  const wY = noise2D("vt3c3y", fl * 0.01, 0.5) * 6;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(f, [S3[1] - 8, S3[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -250;
  const eS = 1 - eP * 0.06;
  const eB = eP * 15;

  const camX = wX;
  const camY = wY + openY + eY;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const throneEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const throneScale = 0.85 + throneEnt * 0.15;
  const breathe = Math.sin(fl * 0.1) * 1.5;

  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [38, 44], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent: fade-reveal (calm, powerful)
  const accentOp = interpolate(fl, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(fl, [8, 14, 22], [0.5, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="48%" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DÉSIR" f={fl} s="vt3g3" fs={400} x={-20} y={200} r={4} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HL} sp={0.2} sd="vt3d3" />

            {/* Per-figure backlight — centered on throne */}
            <FigureGlow x={290} y={350} w={500} h={950} intensity={0.85} />

            {/* Throne + seated figure — centered */}
            <div style={{ position: "absolute", left: 290, top: 380 + breathe, transform: `scale(${throneScale})`, opacity: throneEnt, transformOrigin: "center bottom" }}>
              <ThroneFigure />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1380} rx={300} ry={35} fill={FLOOR} opacity={0.5} />
            </svg>
          </div>

          {/* Z3 — Text: left-aligned, tight margin */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 220, left: 120, opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.5 }}>
                Les autres n'ont pas
              </span>
            </div>
            <div style={{ position: "absolute", top: 268, left: 120, opacity: accentOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 900, color: HL, letterSpacing: "-0.5px",
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` }}>
                  POUVOIR
                </span>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt3bk3" />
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
export const VelvetThroneIter3: React.FC = () => {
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
