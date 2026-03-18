/**
 * VelvetThroneIter4 — "Le sel renforce les saveurs sans en être une"
 * Iteration 4/5 — velvet-throne
 *
 * FIXES from iter3:
 * - Explicit large containing divs → illustration spans y=280 to y=1350 (55%+ viewport)
 * - Secondary decorative elements (floating diamonds, radial lines) fill negative space
 * - Wider limb paths (40px+ thighs, cubic Bézier)
 * - Background visual density (ambient particles + geometric shapes in Z1)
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

const { fontFamily: inter } = loadInter("normal", { weights: ["700", "900"], subsets: ["latin"] });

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

const S1 = [0, 53] as const;
const S2 = [46, 101] as const;
const S3 = [94, 143] as const;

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

const FigureGlow: React.FC<{ x: number; y: number; w: number; h: number; intensity?: number }> = ({
  x, y, w, h, intensity = 0.7,
}) => (
  <div style={{
    position: "absolute", left: x - w * 0.4, top: y - h * 0.15,
    width: w * 1.8, height: h * 1.3,
    background: `radial-gradient(ellipse, ${BG_MID}${Math.round(intensity * 255).toString(16).padStart(2, "0")} 0%, transparent 65%)`,
    filter: "blur(25px)", pointerEvents: "none",
  }} />
);

// ─── SECONDARY DECORATIVES (floating shapes in Z1) ─────────────────────────
const FloatingDiamonds: React.FC<{ fl: number; seed: string }> = ({ fl, seed }) => (
  <>
    {Array.from({ length: 8 }, (_, i) => {
      const bx = random(`${seed}x${i}`) * 1080;
      const by = random(`${seed}y${i}`) * 1920;
      const sz = 10 + random(`${seed}s${i}`) * 20;
      const rot = fl * (0.3 + random(`${seed}r${i}`) * 0.5) + i * 45;
      const drift = noise2D(`${seed}${i}`, fl * 0.01, 0) * 15;
      return (
        <div key={i} style={{
          position: "absolute", left: bx + drift, top: by,
          width: sz, height: sz,
          transform: `rotate(${rot}deg)`,
          border: `1px solid ${HL}`,
          opacity: 0.04 + random(`${seed}o${i}`) * 0.04,
        }} />
      );
    })}
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: GIANT SALT SHAKER (Scene 1, 1050px tall, filling viewport)
// ═════════════════════════════════════════════════════════════════════════════
const SaltShaker: React.FC<{ fl: number }> = ({ fl }) => {
  const pourProgress = interpolate(fl, [8, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={400} height={1050} viewBox="0 0 400 1050" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="ss-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SIL_LIGHT} stopOpacity={0.5} />
          <stop offset="30%" stopColor={ACCENT} stopOpacity={0.4} />
          <stop offset="70%" stopColor={BG_LIGHT} stopOpacity={0.35} />
          <stop offset="100%" stopColor={SIL_LIGHT} stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id="ss-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} stopOpacity={0.6} />
          <stop offset="100%" stopColor={ACCENT} stopOpacity={0.5} />
        </linearGradient>
      </defs>

      {/* Cap — domed top with holes */}
      <path d="M 120 120 C 120 50, 180 10, 200 5 C 220 10, 280 50, 280 120 Z"
        fill="url(#ss-cap)" stroke={HL} strokeWidth={1.5} />
      {/* Holes in cap */}
      <circle cx={170} cy={60} r={4} fill={BG} opacity={0.6} />
      <circle cx={200} cy={45} r={4} fill={BG} opacity={0.6} />
      <circle cx={230} cy={60} r={4} fill={BG} opacity={0.6} />
      <circle cx={185} cy={80} r={3.5} fill={BG} opacity={0.5} />
      <circle cx={215} cy={80} r={3.5} fill={BG} opacity={0.5} />

      {/* Cap band */}
      <rect x={115} y={115} width={170} height={20} rx={4} fill={HL} opacity={0.3} />
      <line x1={115} y1={115} x2={285} y2={115} stroke={HL} strokeWidth={1.5} opacity={0.5} />

      {/* Body — tall cylinder with taper */}
      <path
        d="M 115 135 C 105 135, 90 200, 85 350 C 80 500, 78 700, 80 850
           C 82 900, 90 930, 110 945 L 290 945
           C 310 930, 318 900, 320 850
           C 322 700, 320 500, 315 350 C 310 200, 295 135, 285 135 Z"
        fill="url(#ss-body)" stroke={HL} strokeWidth={1.2}
      />
      {/* Body highlight — left edge reflection */}
      <path d="M 100 200 C 95 350, 93 550, 92 750"
        fill="none" stroke={HL} strokeWidth={2} opacity={0.2} />
      {/* Body center line */}
      <path d="M 200 140 L 200 940" fill="none" stroke={HL} strokeWidth={0.5} opacity={0.08} />

      {/* Salt level inside (visible through glass-like body) */}
      <path
        d={`M 95 ${650 + pourProgress * 80}
            C 130 ${640 + pourProgress * 80}, 270 ${640 + pourProgress * 80}, 305 ${650 + pourProgress * 80}
            L 310 920 C 310 935, 290 942, 200 942 C 110 942, 90 935, 90 920 Z`}
        fill={SECONDARY} opacity={0.15}
      />

      {/* Base */}
      <ellipse cx={200} cy={950} rx={115} ry={18} fill={ACCENT} opacity={0.4} />
      <line x1={85} y1={945} x2={315} y2={945} stroke={HL} strokeWidth={1} opacity={0.3} />

      {/* Falling salt grains */}
      {pourProgress > 0.1 && Array.from({ length: 12 }, (_, i) => {
        const gx = 160 + random(`sg${i}`) * 80;
        const phase = (fl * 0.12 + i * 0.6) % 1;
        const gy = 5 + phase * 120;
        const gop = phase < 0.1 ? phase * 10 : phase > 0.7 ? (1 - phase) * 3.3 : 1;
        return (
          <rect key={i} x={gx} y={gy} width={2} height={2}
            fill={SECONDARY} opacity={gop * 0.5 * pourProgress}
            transform={`rotate(${phase * 45}, ${gx}, ${gy})`} />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: CHEF FIGURE (Scene 1, 900px, wide limbs)
// ═════════════════════════════════════════════════════════════════════════════
const ChefFigure: React.FC = () => (
  <svg width={320} height={900} viewBox="0 0 320 900" style={{ overflow: "visible" }}>
    {/* Chef hat */}
    <path d="M 110 50 C 110 15, 140 0, 160 0 C 180 0, 210 15, 210 50 L 210 80 L 110 80 Z"
      fill={SIL_MID} stroke={HL} strokeWidth={1} opacity={0.5} />
    <rect x={108} y={75} width={104} height={12} rx={3} fill={HL} opacity={0.25} />

    {/* Head */}
    <ellipse cx={160} cy={115} rx={38} ry={40} fill={SIL} />
    <ellipse cx={160} cy={115} rx={38} ry={40} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />

    {/* Neck */}
    <path d="M 144 152 L 144 185 C 144 190, 152 192, 160 192 C 168 192, 176 190, 176 185 L 176 152 Z" fill={SIL} />

    {/* Torso — apron/jacket, wide shoulders */}
    <path
      d="M 52 192 C 72 178, 120 170, 160 170 C 200 170, 248 178, 268 192
         L 262 260 L 254 340 L 248 420
         C 244 438, 215 448, 160 448
         C 105 448, 76 438, 72 420
         L 66 340 L 58 260 Z"
      fill={SIL}
    />
    <path d="M 57 194 C 82 180, 125 172, 148 171" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />
    {/* Apron lines */}
    <path d="M 120 200 L 115 430" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.15} />
    <path d="M 200 200 L 205 430" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.15} />
    <rect x={140} y={250} width={40} height={5} rx={2} fill={HL} opacity={0.1} />

    {/* Left arm — pinching gesture (salt), WIDE 40px path */}
    <path
      d="M 57 200 C 35 215, 10 250, -5 290
         C -12 310, -10 325, -2 335
         L 15 340 C 12 325, 14 310, 22 295
         C 33 265, 50 235, 72 210 Z"
      fill={SIL}
    />
    {/* Pinching fingers */}
    <circle cx={5} cy={335} r={10} fill={SIL} />
    <path d="M -5 330 L 2 320 L 10 330" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

    {/* Right arm — at side */}
    <path
      d="M 263 200 C 282 220, 295 260, 300 310
         C 303 345, 300 380, 292 405
         L 278 410 C 282 385, 284 350, 282 315
         C 278 265, 268 230, 252 208 Z"
      fill={SIL}
    />

    {/* Hips */}
    <path d="M 76 420 C 80 455, 105 468, 160 468 C 215 468, 240 455, 244 420" fill={SIL} />

    {/* Left leg — WIDE (40px at thigh, tapers to 28px at ankle) */}
    <path
      d="M 100 462 C 95 520, 88 590, 82 670
         C 78 720, 75 780, 72 830
         L 48 835 L 48 840 L 112 840 L 112 835
         C 110 785, 112 720, 115 670
         C 120 590, 126 520, 132 462 Z"
      fill={SIL}
    />
    <path d="M 85 670 C 82 720, 78 780, 75 825" fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* Right leg */}
    <path
      d="M 188 462 C 193 520, 200 590, 206 670
         C 210 720, 213 780, 216 830
         L 178 835 L 178 840 L 248 840 L 248 835
         C 245 785, 240 720, 235 670
         C 228 590, 222 520, 218 462 Z"
      fill={SIL}
    />

    {/* Shoes */}
    <path d="M 45 838 L 115 838 L 115 852 C 115 857, 100 860, 80 860 C 58 860, 45 857, 45 852 Z" fill={SIL} />
    <path d="M 175 838 L 250 838 L 250 852 C 250 857, 235 860, 212 860 C 190 860, 175 857, 175 852 Z" fill={SIL} />
    <path d="M 48 839 L 112 839" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.15} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: MAGNIFYING GLASS over CIRCUIT (Scene 2, 1000px)
// "Invisible details" — magnifier reveals hidden structure
// ═════════════════════════════════════════════════════════════════════════════
const MagnifyingGlass: React.FC<{ fl: number }> = ({ fl }) => {
  const glintAngle = fl * 2;

  return (
    <svg width={550} height={1000} viewBox="0 0 550 1000" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="mg-lens" cx="40%" cy="40%" r="50%">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.15} />
          <stop offset="70%" stopColor={ACCENT} stopOpacity={0.08} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="mg-handle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} stopOpacity={0.5} />
          <stop offset="100%" stopColor={SIL_LIGHT} stopOpacity={0.6} />
        </linearGradient>
      </defs>

      {/* Lens circle */}
      <circle cx={250} cy={300} r={220} fill="url(#mg-lens)" />
      <circle cx={250} cy={300} r={220} fill="none" stroke={HL} strokeWidth={8} opacity={0.5} />
      <circle cx={250} cy={300} r={212} fill="none" stroke={HL} strokeWidth={1} opacity={0.15} />

      {/* Glint on glass */}
      <path d={`M ${220 + Math.cos(glintAngle * 0.02) * 30} ${180 + Math.sin(glintAngle * 0.02) * 20}
               C ${210 + Math.cos(glintAngle * 0.02) * 20} ${160}, ${190} ${150}, ${180} ${170}`}
        fill="none" stroke={FG} strokeWidth={3} opacity={0.15} strokeLinecap="round" />

      {/* Handle */}
      <rect x={410} y={470} width={35} height={250} rx={8}
        fill="url(#mg-handle)" stroke={HL} strokeWidth={1.5}
        transform="rotate(35, 410, 470)" />

      {/* INSIDE LENS — revealed "invisible" circuit/grid */}
      <g clipPath="circle(210px at 250px 300px)">
        {/* Micro circuit lines */}
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`cv${i}`} x1={70 + i * 32} y1={100} x2={70 + i * 32} y2={500}
            stroke={HL} strokeWidth={0.8} opacity={0.12} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`ch${i}`} x1={40} y1={120 + i * 38} x2={460} y2={120 + i * 38}
            stroke={HL} strokeWidth={0.8} opacity={0.12} />
        ))}
        {/* Circuit nodes */}
        {Array.from({ length: 8 }, (_, i) => {
          const nx = 100 + random(`cn-x${i}`) * 300;
          const ny = 140 + random(`cn-y${i}`) * 300;
          const pulse = 0.3 + Math.sin(fl * 0.15 + i * 1.5) * 0.2;
          return (
            <g key={i}>
              <circle cx={nx} cy={ny} r={5} fill={BG_LIGHT} opacity={pulse} />
              <circle cx={nx} cy={ny} r={10} fill="none" stroke={HL} strokeWidth={0.5} opacity={pulse * 0.5} />
            </g>
          );
        })}
        {/* Connection paths */}
        <path d="M 150 200 L 200 250 L 280 220 L 350 300"
          fill="none" stroke={HL} strokeWidth={1} opacity={0.15} />
        <path d="M 120 350 L 200 320 L 300 380 L 380 340"
          fill="none" stroke={HL} strokeWidth={1} opacity={0.12} />
      </g>

      {/* Caption inside lens */}
      <text x={250} y={310} textAnchor="middle" fill={HL} opacity={0.2}
        fontFamily={inter} fontSize={22} fontWeight={700}>DÉTAILS</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE studying something (Scene 2, 850px, profile view)
// ═════════════════════════════════════════════════════════════════════════════
const StudyingFigure: React.FC = () => (
  <svg width={260} height={850} viewBox="0 0 260 850" style={{ overflow: "visible" }}>
    {/* Head — slight tilt, looking down */}
    <ellipse cx={140} cy={52} rx={36} ry={42} fill={SIL}
      transform="rotate(8, 140, 52)" />
    <ellipse cx={140} cy={52} rx={36} ry={42} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3}
      transform="rotate(8, 140, 52)" />

    <path d="M 125 90 L 125 128 C 125 134, 135 136, 142 136 C 149 136, 158 134, 158 128 L 158 90 Z" fill={SIL} />

    <path
      d="M 45 136 C 65 122, 108 114, 142 114 C 176 114, 218 122, 238 136
         L 232 205 L 224 280 L 218 360
         C 214 376, 188 386, 142 386
         C 96 386, 70 376, 66 360
         L 60 280 L 52 205 Z"
      fill={SIL}
    />
    <path d="M 50 138 C 73 124, 112 116, 130 115" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />

    {/* Left arm — extended forward holding magnifier */}
    <path
      d="M 50 145 C 25 160, 0 195, -15 240
         C -22 265, -18 280, -8 288
         L 8 290 C 2 275, 5 260, 14 240
         C 25 205, 45 175, 65 155 Z"
      fill={SIL}
    />

    {/* Right arm at side */}
    <path
      d="M 233 145 C 252 168, 262 210, 264 265
         C 265 305, 260 340, 252 365
         L 238 370 C 242 345, 245 310, 244 270
         C 242 218, 234 175, 218 152 Z"
      fill={SIL}
    />

    <path d="M 70 360 C 74 395, 98 408, 142 408 C 186 408, 210 395, 214 360" fill={SIL} />

    {/* Left leg — 42px wide at thigh */}
    <path
      d="M 88 402 C 82 465, 74 545, 68 640
         C 64 695, 60 755, 58 800
         L 34 805 L 34 810 L 102 810 L 102 805
         C 100 760, 102 695, 106 640
         C 112 545, 120 465, 128 402 Z"
      fill={SIL}
    />

    {/* Right leg */}
    <path
      d="M 156 402 C 162 465, 170 545, 176 640
         C 180 695, 184 755, 186 800
         L 148 805 L 148 810 L 222 810 L 222 805
         C 220 760, 215 695, 210 640
         C 204 545, 196 465, 190 402 Z"
      fill={SIL}
    />

    <path d="M 32 808 L 105 808 L 105 822 C 105 826, 90 828, 68 828 C 48 828, 32 826, 32 822 Z" fill={SIL} />
    <path d="M 145 808 L 225 808 L 225 822 C 225 826, 208 828, 185 828 C 162 828, 145 826, 145 822 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: EXPLODED DESIGN OBJECT (Scene 3, 1000px)
// A watch/mechanism with parts separated — "les détails portent l'ensemble"
// ═════════════════════════════════════════════════════════════════════════════
const ExplodedWatch: React.FC<{ fl: number }> = ({ fl }) => {
  const assembleP = interpolate(fl, [6, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const spread = (1 - assembleP) * 120;

  return (
    <svg width={500} height={1000} viewBox="0 0 500 1000" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="ew-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.15} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Center glow */}
      <circle cx={250} cy={500} r={250} fill="url(#ew-glow)" />

      {/* Outer case — ring */}
      <circle cx={250} cy={500 - spread * 0.3} r={200}
        fill="none" stroke={HL} strokeWidth={6} opacity={0.4} />
      <circle cx={250} cy={500 - spread * 0.3} r={192}
        fill="none" stroke={HL} strokeWidth={1} opacity={0.15} />

      {/* Dial face */}
      <circle cx={250} cy={500} r={170}
        fill={SIL_MID} opacity={0.4 + assembleP * 0.2}
        stroke={HL} strokeWidth={1} />

      {/* Hour markers (separated outward) */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const baseR = 150;
        const r = baseR + spread * 0.5;
        const mx = 250 + Math.cos(angle) * r;
        const my = 500 + Math.sin(angle) * r;
        const len = i % 3 === 0 ? 15 : 8;
        const ix = 250 + Math.cos(angle) * (r - len);
        const iy = 500 + Math.sin(angle) * (r - len);
        return (
          <line key={i} x1={ix} y1={iy} x2={mx} y2={my}
            stroke={HL} strokeWidth={i % 3 === 0 ? 2.5 : 1.2}
            opacity={0.4 + assembleP * 0.2} />
        );
      })}

      {/* Gear mechanism center (separated upward) */}
      <g transform={`translate(0, ${-spread * 1.5})`}>
        <circle cx={250} cy={500} r={40} fill="none" stroke={HL} strokeWidth={2} opacity={0.3} />
        <circle cx={250} cy={500} r={25} fill={ACCENT} opacity={0.3} />
        {/* Gear teeth */}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <rect key={i} x={248} y={455} width={4} height={12} rx={1}
              fill={HL} opacity={0.3}
              transform={`rotate(${(a * 180) / Math.PI + fl * 0.5}, 250, 500)`} />
          );
        })}
      </g>

      {/* Hands (separated downward) */}
      <g transform={`translate(0, ${spread * 1.2})`}>
        {/* Hour hand */}
        <rect x={246} y={380} width={8} height={120} rx={3}
          fill={HL} opacity={0.5}
          transform={`rotate(${-30 + fl * 0.2}, 250, 500)`} />
        {/* Minute hand */}
        <rect x={247} y={350} width={6} height={150} rx={2}
          fill={SECONDARY} opacity={0.4}
          transform={`rotate(${60 + fl * 1.2}, 250, 500)`} />
        {/* Center dot */}
        <circle cx={250} cy={500} r={6} fill={HL} opacity={0.5} />
      </g>

      {/* Crown/winder (separated right) */}
      <g transform={`translate(${spread * 0.8}, 0)`}>
        <rect x={440} y={490} width={30} height={20} rx={4}
          fill={ACCENT} opacity={0.4} stroke={HL} strokeWidth={1} />
        <rect x={465} y={494} width={12} height={12} rx={2}
          fill={HL} opacity={0.3} />
      </g>

      {/* Glass crystal (top, separated up) */}
      <ellipse cx={250} cy={500 - spread * 2} rx={180} ry={20}
        fill="none" stroke={HL} strokeWidth={1.5} opacity={0.2} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 44, 53, 2.5, -400);

  const wX = noise2D("vt4c1x", fl * 0.015, 0) * 10;
  const wY = noise2D("vt4c1y", fl * 0.012, 0.5) * 7;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.2 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(f, [S1[1] - 8, S1[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350; const eY = eP * -200; const eB = eP * 20;
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = wX + openX + eX + skX; const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale; const camB = Math.max(openBlur, eB);

  const illustEnt = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [40, 46], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="60%" cy="50%" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="SEL" f={fl} s="vt4g1" fs={400} x={-40} y={300} r={-5} c={`${HL}08`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt4fd1" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={18} c={HL} sp={0.3} sd="vt4d1" />
            <FigureGlow x={500} y={280} w={400} h={1050} intensity={0.8} />
            <FigureGlow x={50} y={350} w={320} h={900} intensity={0.7} />

            {/* Salt shaker — RIGHT, explicitly large (1050px tall) */}
            <div style={{ position: "absolute", left: 500, top: 280, width: 400, height: 1050,
              transform: `scale(${0.85 + illustEnt * 0.15})`, opacity: illustEnt, transformOrigin: "center center" }}>
              <SaltShaker fl={fl} />
            </div>

            {/* Chef figure — LEFT */}
            <div style={{ position: "absolute", left: 60, top: 380, width: 320, height: 900,
              opacity: interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${(1 - Math.min(1, Math.max(0, (fl - 4) / 10))) * 40}px)` }}>
              <ChefFigure />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={220} cy={1360} rx={200} ry={25} fill={FLOOR} opacity={0.5} />
              <ellipse cx={700} cy={1380} rx={220} ry={30} fill={FLOOR} opacity={0.45} />
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>Le sel renforce</span>
            </div>
            <div style={{ position: "absolute", top: 228, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: HL, textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`, letterSpacing: "-0.5px" }}>INVISIBLE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HL} sd="vt4bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 92, 101, 2.2, -300);

  const wX = noise2D("vt4c2x", fl * 0.012, 0) * 9;
  const wY = noise2D("vt4c2y", fl * 0.01, 0.5) * 7;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(f, [S2[1] - 8, S2[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 200; const eB = eP * 20;
  const camX = wX + openX + eX; const camY = wY + eY;
  const camZ = wZ * openScale; const camB = Math.max(openBlur, eB);

  const lensEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figEnt = interpolate(fl, [4, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [42, 48], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentSlide = interpolate(fl, [8, 18], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const accentOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(fl, [8, 16, 24], [0.5, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="55%" cy="48%" mid="#3d1566" light="#4a1a6b" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DESIGN" f={fl} s="vt4g2" fs={320} x={150} y={350} r={2} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt4fd2" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.25} sd="vt4d2" />
            <FigureGlow x={350} y={280} w={550} h={1000} intensity={0.75} />
            <FigureGlow x={40} y={380} w={260} h={850} intensity={0.65} />

            {/* Magnifying glass — center-right, 1000px */}
            <div style={{ position: "absolute", left: 380, top: 300, width: 550, height: 1000,
              transform: `scale(${0.85 + lensEnt * 0.15})`, opacity: lensEnt, transformOrigin: "center center" }}>
              <MagnifyingGlass fl={fl} />
            </div>

            {/* Studying figure — left */}
            <div style={{ position: "absolute", left: 60, top: 420, width: 260, height: 850,
              opacity: figEnt, transform: `translateY(${(1 - figEnt) * 40}px)` }}>
              <StudyingFigure />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={200} cy={1380} rx={180} ry={22} fill={FLOOR} opacity={0.45} />
              <ellipse cx={650} cy={1390} rx={280} ry={28} fill={FLOOR} opacity={0.4} />
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 200, right: 120, textAlign: "right", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>Les détails invisibles</span>
            </div>
            <div style={{ position: "absolute", top: 250, right: 120, textAlign: "right", opacity: accentOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `translateX(${accentSlide}px)` }}>
                  <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 900, color: HL, textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`, letterSpacing: "-0.5px" }}>PORTENT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt4bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 136, 143, 2.0, -200);

  const wX = noise2D("vt4c3x", fl * 0.012, 0) * 8;
  const wY = noise2D("vt4c3y", fl * 0.01, 0.5) * 6;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(f, [S3[1] - 8, S3[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -250; const eS = 1 - eP * 0.06; const eB = eP * 15;
  const camX = wX; const camY = wY + openY + eY;
  const camZ = wZ * openScale * eS; const camB = Math.max(openBlur, eB);

  const watchEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="50%" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="∞" f={fl} s="vt4g3" fs={500} x={200} y={250} r={0} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt4fd3" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.2} sd="vt4d3" />
            <FigureGlow x={290} y={300} w={500} h={1000} intensity={0.8} />

            {/* Exploded watch — centered, 1000px */}
            <div style={{ position: "absolute", left: 290, top: 320, width: 500, height: 1000,
              transform: `scale(${0.85 + watchEnt * 0.15})`, opacity: watchEnt, transformOrigin: "center center" }}>
              <ExplodedWatch fl={fl} />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1400} rx={280} ry={30} fill={FLOOR} opacity={0.45} />
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>Les détails portent</span>
            </div>
            <div style={{ position: "absolute", top: 248, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : HL, textShadow: accentGlow, letterSpacing: "-0.5px" }}>L'ENSEMBLE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HL} sd="vt4bk3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

export const VelvetThroneIter4: React.FC = () => {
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
