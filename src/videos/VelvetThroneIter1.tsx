/**
 * VelvetThroneIter1 — "Le jeûne intermittent active l'autophagie"
 * Iteration 1/5 — velvet-throne design
 *
 * Compositions: hourglass (centré-monumental) / cell (figure+objet) / purification (tiers-droit)
 * SVG silhouettes with thick limbs, 3-layer gradient backgrounds, figure backlight glow
 * Zoom-pan dolly transitions, Vignette + Grain, BIBLE-compliant 5 Z-layers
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

// ─── PALETTE (velvet-throne monochromatic purple) ────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SIL = "#0d0d1a";
const SIL_MID = "#201540";
const SIL_LIGHT = "#2d1e55";
const HL = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";
const FLOOR = "#12082a";

// ─── TIMING ──────────────────────────────────────────────────────────────────
const S1 = [0, 47] as const;
const S2 = [48, 95] as const;
const S3 = [96, 143] as const;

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

// ─── FLOOR SHADOW ────────────────────────────────────────────────────────────
const FloorShadow: React.FC<{ cx?: number; cy?: number; w?: number }> = ({
  cx = 540, cy = 1680, w = 500,
}) => (
  <ellipse cx={cx} cy={cy} rx={w / 2} ry={40} fill={FLOOR} opacity={0.6} />
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: HOURGLASS (Scene 1 — giant hourglass with flowing sand)
// ═════════════════════════════════════════════════════════════════════════════
const Hourglass: React.FC<{ fl: number }> = ({ fl }) => {
  const sandProgress = interpolate(fl, [4, 40], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <svg width={420} height={900} viewBox="0 0 420 900" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="hg-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.35} />
          <stop offset="50%" stopColor={ACCENT} stopOpacity={0.2} />
          <stop offset="100%" stopColor={BG_MID} stopOpacity={0.4} />
        </linearGradient>
        <linearGradient id="hg-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HL} />
          <stop offset="100%" stopColor={ACCENT} />
        </linearGradient>
      </defs>

      {/* Top frame bar */}
      <rect x={60} y={30} width={300} height={18} rx={4} fill="url(#hg-frame)" opacity={0.8} />
      {/* Bottom frame bar */}
      <rect x={60} y={852} width={300} height={18} rx={4} fill="url(#hg-frame)" opacity={0.8} />

      {/* Upper bulb — glass body */}
      <path
        d="M 100 48 C 100 48, 80 200, 80 300 C 80 370, 140 420, 210 440 C 280 420, 340 370, 340 300 C 340 200, 320 48, 320 48 Z"
        fill="url(#hg-glass)"
        stroke={HL}
        strokeWidth={1.5}
      />

      {/* Neck constriction */}
      <path
        d="M 180 440 C 180 440, 195 445, 210 450 C 225 445, 240 440, 240 440 L 240 460 C 240 460, 225 455, 210 460 C 195 455, 180 460, 180 460 Z"
        fill={ACCENT}
        opacity={0.5}
      />

      {/* Lower bulb — glass body */}
      <path
        d="M 100 852 C 100 852, 80 700, 80 600 C 80 530, 140 480, 210 460 C 280 480, 340 530, 340 600 C 340 700, 320 852, 320 852 Z"
        fill="url(#hg-glass)"
        stroke={HL}
        strokeWidth={1.5}
      />

      {/* Sand in upper bulb (diminishing) */}
      <path
        d={`M 120 ${200 + sandProgress * 150} C 160 ${190 + sandProgress * 150}, 260 ${190 + sandProgress * 150}, 300 ${200 + sandProgress * 150} L 280 48 L 140 48 Z`}
        fill={HL}
        opacity={0.25 - sandProgress * 0.15}
      />

      {/* Sand in lower bulb (accumulating) */}
      <path
        d={`M 120 852 C 120 852, 140 ${852 - sandProgress * 200}, 210 ${852 - sandProgress * 220} C 280 ${852 - sandProgress * 200}, 300 852, 300 852 Z`}
        fill={HL}
        opacity={0.15 + sandProgress * 0.2}
      />

      {/* Sand stream through neck */}
      {sandProgress < 0.95 && (
        <line
          x1={210} y1={440} x2={210} y2={460}
          stroke={HL} strokeWidth={2} opacity={0.5}
        />
      )}

      {/* Falling sand particles */}
      {Array.from({ length: 8 }, (_, i) => {
        const particlePhase = (fl * 0.08 + i * 0.8) % 1;
        const py = 460 + particlePhase * 180;
        const px = 210 + Math.sin(i * 2.1 + fl * 0.15) * (12 + i * 3);
        const op = particlePhase < 0.1 ? particlePhase * 10 : particlePhase > 0.8 ? (1 - particlePhase) * 5 : 1;
        return (
          <circle
            key={i}
            cx={px} cy={py}
            r={1.5 + i * 0.3}
            fill={HL}
            opacity={op * 0.4 * (sandProgress > 0.05 ? 1 : 0)}
          />
        );
      })}

      {/* Edge highlight strokes */}
      <path
        d="M 90 120 C 90 120, 85 250, 85 310"
        fill="none" stroke={HL} strokeWidth={1} opacity={0.3}
      />
      <path
        d="M 90 780 C 90 780, 85 650, 85 590"
        fill="none" stroke={HL} strokeWidth={1} opacity={0.3}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: MEDITATING FIGURE (Scene 1)
// ═════════════════════════════════════════════════════════════════════════════
const MeditatingFigure: React.FC = () => (
  <svg width={320} height={550} viewBox="0 0 320 550" style={{ overflow: "visible" }}>
    {/* Head — proper oval with jaw */}
    <ellipse cx={160} cy={55} rx={38} ry={44} fill={SIL} />
    <ellipse cx={160} cy={55} rx={38} ry={44} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.4} />

    {/* Neck */}
    <rect x={145} y={95} width={30} height={35} fill={SIL} rx={6} />

    {/* Torso — broad shoulders tapering to waist */}
    <path
      d="M 70 130 C 85 120, 140 115, 160 115 C 180 115, 235 120, 250 130 L 240 270 C 235 280, 200 290, 160 290 C 120 290, 85 280, 80 270 Z"
      fill={SIL}
    />
    {/* Torso highlight — left shoulder */}
    <path
      d="M 75 132 C 90 122, 130 118, 140 117"
      fill="none" stroke={HL} strokeWidth={1.5} opacity={0.35}
    />
    {/* Suit lapel line */}
    <path
      d="M 130 140 L 155 220" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.25}
    />
    <path
      d="M 190 140 L 165 220" fill="none" stroke={HL} strokeWidth={0.8} opacity={0.25}
    />

    {/* Arms — crossed in meditation, resting on knees */}
    {/* Left arm */}
    <path
      d="M 75 145 C 55 170, 30 220, 35 270 C 38 300, 60 330, 90 340 C 110 345, 130 340, 140 330"
      fill={SIL} stroke={HL} strokeWidth={0.8} opacity={0.3}
    />
    {/* Right arm */}
    <path
      d="M 245 145 C 265 170, 290 220, 285 270 C 282 300, 260 330, 230 340 C 210 345, 190 340, 180 330"
      fill={SIL} stroke={HL} strokeWidth={0.8} opacity={0.3}
    />

    {/* Hands on knees — simplified circles */}
    <circle cx={95} cy={345} r={14} fill={SIL} />
    <circle cx={95} cy={345} r={14} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.25} />
    <circle cx={225} cy={345} r={14} fill={SIL} />
    <circle cx={225} cy={345} r={14} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.25} />

    {/* Legs — crossed lotus position */}
    {/* Left leg */}
    <path
      d="M 80 280 C 65 320, 40 370, 50 400 C 60 420, 100 440, 140 445 C 170 448, 200 440, 210 430"
      fill={SIL}
    />
    <path
      d="M 50 395 C 55 410, 75 430, 100 438"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.3}
    />
    {/* Right leg */}
    <path
      d="M 240 280 C 255 320, 280 370, 270 400 C 260 420, 220 440, 180 445 C 150 448, 120 440, 110 430"
      fill={SIL}
    />
    <path
      d="M 270 395 C 265 410, 245 430, 220 438"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.3}
    />

    {/* Feet tips */}
    <ellipse cx={55} cy={430} rx={20} ry={10} fill={SIL} />
    <ellipse cx={265} cy={430} rx={20} ry={10} fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: CELL MEMBRANE (Scene 2 — giant cell with organelles)
// ═════════════════════════════════════════════════════════════════════════════
const CellMembrane: React.FC<{ fl: number }> = ({ fl }) => {
  const pulse = 1 + Math.sin(fl * 0.08) * 0.012;
  const rot = fl * 0.3;

  return (
    <svg width={650} height={650} viewBox="0 0 650 650" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="cell-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.2} />
          <stop offset="70%" stopColor={ACCENT} stopOpacity={0.1} />
          <stop offset="100%" stopColor="transparent" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Internal glow */}
      <circle cx={325} cy={325} r={300} fill="url(#cell-glow)" />

      {/* Outer membrane — double wall */}
      <g transform={`scale(${pulse})`} style={{ transformOrigin: "325px 325px" }}>
        <ellipse cx={325} cy={325} rx={280} ry={270}
          fill="none" stroke={HL} strokeWidth={3} opacity={0.35} />
        <ellipse cx={325} cy={325} rx={268} ry={258}
          fill="none" stroke={HL} strokeWidth={1} opacity={0.15}
          strokeDasharray="8 12" />
      </g>

      {/* Nucleus */}
      <ellipse cx={330} cy={310} rx={90} ry={80}
        fill={SIL_MID} stroke={HL} strokeWidth={1.5} opacity={0.5} />
      <ellipse cx={340} cy={300} rx={30} ry={25}
        fill={ACCENT} opacity={0.25} />

      {/* Organelles — mitochondria-like shapes */}
      <ellipse
        cx={200} cy={220}
        rx={35} ry={18}
        fill={SIL_LIGHT} stroke={HL} strokeWidth={0.8} opacity={0.4}
        transform={`rotate(${-25 + rot * 0.1}, 200, 220)`}
      />
      <ellipse
        cx={440} cy={400}
        rx={30} ry={15}
        fill={SIL_LIGHT} stroke={HL} strokeWidth={0.8} opacity={0.35}
        transform={`rotate(${40 + rot * 0.15}, 440, 400)`}
      />
      <ellipse
        cx={180} cy={420}
        rx={25} ry={13}
        fill={SIL_LIGHT} stroke={HL} strokeWidth={0.8} opacity={0.3}
        transform={`rotate(${15 - rot * 0.12}, 180, 420)`}
      />

      {/* Small vesicles */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2 + fl * 0.02;
        const orbitR = 160 + i * 15;
        const vx = 325 + Math.cos(angle) * orbitR;
        const vy = 325 + Math.sin(angle) * orbitR;
        return (
          <circle key={i} cx={vx} cy={vy} r={5 + i * 1.5}
            fill={ACCENT} opacity={0.2 + i * 0.03}
            stroke={HL} strokeWidth={0.5} />
        );
      })}

      {/* Waste particles being absorbed (from outside → inside) */}
      {Array.from({ length: 6 }, (_, i) => {
        const startAngle = (i / 6) * Math.PI * 2 + 0.5;
        const absorbProgress = interpolate(fl, [8 + i * 3, 28 + i * 3], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const distFromCenter = 320 - absorbProgress * 200;
        const wx = 325 + Math.cos(startAngle + absorbProgress * 0.8) * distFromCenter;
        const wy = 325 + Math.sin(startAngle + absorbProgress * 0.8) * distFromCenter;
        const wOp = absorbProgress > 0.9 ? (1 - absorbProgress) * 10 : absorbProgress < 0.05 ? absorbProgress * 20 : 0.7;
        return (
          <g key={i}>
            <circle cx={wx} cy={wy} r={6 - absorbProgress * 3}
              fill={HL} opacity={wOp} />
            <circle cx={wx} cy={wy} r={10 - absorbProgress * 5}
              fill="none" stroke={HL} strokeWidth={0.5} opacity={wOp * 0.4} />
          </g>
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: STANDING FIGURE (Scene 2 — contemplative, looking right)
// ═════════════════════════════════════════════════════════════════════════════
const StandingFigure: React.FC = () => (
  <svg width={260} height={750} viewBox="0 0 260 750" style={{ overflow: "visible" }}>
    {/* Head */}
    <ellipse cx={140} cy={48} rx={36} ry={42} fill={SIL} />
    <ellipse cx={140} cy={48} rx={36} ry={42} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.35} />
    {/* Jaw definition */}
    <path d="M 110 70 C 115 85, 135 92, 150 88 C 158 85, 165 75, 168 65"
      fill={SIL} />

    {/* Neck */}
    <rect x={124} y={86} width={32} height={40} fill={SIL} rx={8} />

    {/* Torso — shoulders 110px wide */}
    <path
      d="M 40 126 C 60 115, 110 108, 140 108 C 170 108, 220 115, 240 126 L 225 310 C 218 325, 185 335, 140 335 C 95 335, 62 325, 55 310 Z"
      fill={SIL}
    />
    {/* Shoulder highlight */}
    <path d="M 45 128 C 70 117, 110 110, 125 109"
      fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />
    {/* Tie */}
    <path d="M 135 130 L 140 200 L 145 130 Z" fill={ACCENT} opacity={0.3} />

    {/* Left arm — slightly raised, observing */}
    <path
      d="M 45 135 C 20 170, 10 240, 15 310 C 18 350, 30 380, 45 400"
      fill="none" stroke={SIL} strokeWidth={35} strokeLinecap="round"
    />
    <path
      d="M 20 170 C 15 210, 12 260, 14 300"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.25}
    />

    {/* Right arm — raised to chin in thought */}
    <path
      d="M 235 135 C 255 160, 258 200, 250 240 C 242 270, 220 280, 200 260 C 185 245, 175 200, 178 170"
      fill="none" stroke={SIL} strokeWidth={32} strokeLinecap="round"
    />
    {/* Right hand near face */}
    <circle cx={192} cy={170} r={16} fill={SIL} />
    <circle cx={192} cy={170} r={16} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

    {/* Hips */}
    <path
      d="M 60 310 C 65 340, 90 360, 140 360 C 190 360, 215 340, 220 310"
      fill={SIL}
    />

    {/* Left leg */}
    <path
      d="M 80 355 C 75 420, 70 500, 65 580 C 62 620, 60 680, 58 720"
      fill="none" stroke={SIL} strokeWidth={38} strokeLinecap="round"
    />
    <path d="M 65 580 C 63 610, 61 660, 59 710"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* Right leg */}
    <path
      d="M 200 355 C 205 420, 208 500, 210 580 C 212 620, 213 680, 214 720"
      fill="none" stroke={SIL} strokeWidth={38} strokeLinecap="round"
    />

    {/* Feet */}
    <ellipse cx={55} cy={730} rx={28} ry={10} fill={SIL} />
    <ellipse cx={218} cy={730} rx={28} ry={10} fill={SIL} />
    <ellipse cx={55} cy={730} rx={28} ry={10} fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: TRIUMPHANT FIGURE ON PLATFORM (Scene 3)
// ═════════════════════════════════════════════════════════════════════════════
const TriumphantFigure: React.FC = () => (
  <svg width={380} height={950} viewBox="0 0 380 950" style={{ overflow: "visible" }}>
    {/* PLATFORM — 3 clean geometric steps */}
    {/* Step 1 (bottom, widest) */}
    <path d="M 40 920 L 340 920 L 320 900 L 60 900 Z" fill={ACCENT} opacity={0.5} />
    <rect x={60} y={890} width={260} height={12} fill={SECONDARY} opacity={0.4} />

    {/* Step 2 */}
    <path d="M 80 890 L 300 890 L 285 870 L 95 870 Z" fill={ACCENT} opacity={0.45} />
    <rect x={95} y={858} width={190} height={14} fill={SECONDARY} opacity={0.35} />

    {/* Step 3 (top, narrowest) */}
    <path d="M 110 858 L 270 858 L 260 838 L 120 838 Z" fill={ACCENT} opacity={0.4} />
    <rect x={120} y={824} width={140} height={16} fill={SECONDARY} opacity={0.3} />

    {/* Platform edge highlights */}
    <line x1={60} y1={890} x2={320} y2={890} stroke={HL} strokeWidth={1} opacity={0.3} />
    <line x1={95} y1={858} x2={285} y2={858} stroke={HL} strokeWidth={1} opacity={0.25} />
    <line x1={120} y1={824} x2={260} y2={824} stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* FIGURE — standing tall, arms slightly outward */}
    {/* Head */}
    <ellipse cx={190} cy={165} rx={37} ry={43} fill={SIL} />
    <ellipse cx={190} cy={165} rx={37} ry={43} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.35} />

    {/* Neck */}
    <rect x={175} y={205} width={30} height={38} fill={SIL} rx={7} />

    {/* Torso — broad, confident */}
    <path
      d="M 90 243 C 110 230, 155 222, 190 222 C 225 222, 270 230, 290 243 L 275 430 C 268 445, 230 455, 190 455 C 150 455, 112 445, 105 430 Z"
      fill={SIL}
    />
    {/* Shoulder light */}
    <path d="M 95 245 C 118 233, 155 225, 170 223"
      fill="none" stroke={HL} strokeWidth={1.5} opacity={0.35} />
    {/* Collar detail */}
    <path d="M 168 250 L 185 290 M 212 250 L 195 290"
      fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

    {/* Left arm — slightly outward, triumphant */}
    <path
      d="M 95 250 C 60 280, 30 340, 20 400 C 15 430, 18 460, 30 480"
      fill="none" stroke={SIL} strokeWidth={34} strokeLinecap="round"
    />
    <circle cx={32} cy={485} r={15} fill={SIL} />
    <path d="M 55 285 C 40 320, 28 370, 22 410"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.25} />

    {/* Right arm — slightly outward, mirror */}
    <path
      d="M 285 250 C 320 280, 350 340, 360 400 C 365 430, 362 460, 350 480"
      fill="none" stroke={SIL} strokeWidth={34} strokeLinecap="round"
    />
    <circle cx={348} cy={485} r={15} fill={SIL} />
    <path d="M 325 285 C 340 320, 352 370, 358 410"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.25} />

    {/* Hips */}
    <path
      d="M 110 430 C 115 460, 145 475, 190 475 C 235 475, 265 460, 270 430"
      fill={SIL}
    />

    {/* Left leg */}
    <path
      d="M 140 470 C 135 530, 130 600, 125 680 C 123 720, 120 770, 118 810"
      fill="none" stroke={SIL} strokeWidth={40} strokeLinecap="round"
    />
    <path d="M 128 600 C 126 650, 123 720, 120 780"
      fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />

    {/* Right leg */}
    <path
      d="M 240 470 C 245 530, 248 600, 250 680 C 252 720, 254 770, 256 810"
      fill="none" stroke={SIL} strokeWidth={40} strokeLinecap="round"
    />

    {/* Feet on platform */}
    <ellipse cx={115} cy={822} rx={30} ry={10} fill={SIL} />
    <ellipse cx={260} cy={822} rx={30} ry={10} fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOURGLASS: Meditating figure + giant hourglass (centré-monumental)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 38, 47, 2.5, -400);

  // Camera wander
  const wX = noise2D("vt1c1x", fl * 0.015, 0) * 10;
  const wY = noise2D("vt1c1y", fl * 0.012, 0.5) * 7;
  const wR = noise2D("vt1c1r", fl * 0.01, 0.3) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open spring
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.2 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  // Exit
  const eP = interpolate(f, [S1[1] - 8, S1[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 20;

  // Shake on accent
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + openX + eX + skX;
  const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  // Illustration entrance
  const illustEnt = interpolate(fl, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const illustScale = 0.85 + illustEnt * 0.15;
  const floatY = Math.sin(fl * 0.12) * 2.5;

  // Text — instant opacity fade
  const textOp = interpolate(fl, [6, 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const textExitOp = interpolate(fl, [36, 42], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent treatment
  const accentP = sp(fl, 6, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [8, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // LightLeak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Camera container */}
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          {/* Z0 — Background */}
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="55%" cy="50%" />

          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="JEÛNE" f={fl} s="vt1g1" fs={350} x={-60} y={300} r={-5}
              c={`${HL}08`} fontFamily={inter} />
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
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 — Illustrations */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={15} c={HL} sp={0.3} sd="vt1d1" />

            {/* Hourglass — center-right */}
            <div style={{
              position: "absolute", left: 450, top: 380 + floatY,
              transform: `scale(${illustScale})`,
              opacity: illustEnt,
              transformOrigin: "center center",
            }}>
              <Hourglass fl={fl} />
            </div>

            {/* Meditating figure — left third */}
            <div style={{
              position: "absolute", left: 80, top: 750 + floatY * 0.6,
              transform: `scale(${illustScale})`,
              opacity: interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transformOrigin: "center bottom",
            }}>
              <MeditatingFigure />
            </div>

            {/* Floor shadow */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <FloorShadow cx={250} cy={1320} w={350} />
              <FloorShadow cx={660} cy={1340} w={400} />
            </svg>
          </div>

          {/* Z3 — Text (no parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Setup text */}
            <div style={{
              position: "absolute", top: 200, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 32, fontWeight: 700,
                color: FG, opacity: 0.6, letterSpacing: "-0.3px",
              }}>
                Ton corps active
              </span>
            </div>

            {/* ACCENT — AUTOPHAGIE */}
            <div style={{
              position: "absolute", top: 260, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    AUTOPHAGIE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          {/* Z4 — Bokeh foreground */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt1bk" />
          </div>
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — CELL: Standing figure observing giant cell (figure+objet)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 86, 95, 2.2, -300);

  // Camera wander
  const wX = noise2D("vt1c2x", fl * 0.012, 0) * 9;
  const wY = noise2D("vt1c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("vt1c2r", fl * 0.008, 0.2) * 0.4;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open spring — from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  // Exit
  const eP = interpolate(f, [S2[1] - 8, S2[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * 250;
  const eB = eP * 20;

  // Shake
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + openX + eX + skX;
  const camY = wY + eY + skY;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  // Cell entrance
  const cellEnt = interpolate(fl, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const cellScale = 0.7 + cellEnt * 0.3;

  // Figure entrance
  const figEnt = interpolate(fl, [4, 16], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Text
  const textOp = interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [36, 42], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent
  const accentP = sp(fl, 6, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [8, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          {/* Z0 */}
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="60%" cy="48%" mid="#3d1566" light="#4a1a6b" />

          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="CELLULES" f={fl} s="vt1g2" fs={300} x={200} y={350} r={3}
              c={`${HL}06`} fontFamily={inter} />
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
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 — Illustrations */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={15} c={HL} sp={0.25} sd="vt1d2" />

            {/* Cell membrane — center-right */}
            <div style={{
              position: "absolute", left: 340, top: 480,
              transform: `scale(${cellScale})`,
              opacity: cellEnt,
              transformOrigin: "center center",
            }}>
              <CellMembrane fl={fl} />
            </div>

            {/* Standing figure — left third */}
            <div style={{
              position: "absolute", left: 60, top: 560,
              opacity: figEnt,
              transform: `translateY(${(1 - figEnt) * 60}px)`,
              transformOrigin: "center bottom",
            }}>
              <StandingFigure />
            </div>

            {/* Floor shadows */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <FloorShadow cx={190} cy={1350} w={300} />
              <FloorShadow cx={660} cy={1360} w={500} />
            </svg>
          </div>

          {/* Z3 — Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", top: 180, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 30, fontWeight: 700,
                color: FG, opacity: 0.6, letterSpacing: "-0.3px",
              }}>
                Tes cellules
              </span>
            </div>

            <div style={{
              position: "absolute", top: 235, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 50, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    RECYCLENT
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            <div style={{
              position: "absolute", top: 300, left: 86,
              opacity: interpolate(fl, [12, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * textExitOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 28, fontWeight: 700,
                color: FG, opacity: 0.5, letterSpacing: "-0.3px",
              }}>
                leurs déchets
              </span>
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt1bk2" />
          </div>
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PURIFICATION: Triumphant figure on platform + ascending particles
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 134, 143, 2.0, -200);

  // Camera wander
  const wX = noise2D("vt1c3x", fl * 0.012, 0) * 8;
  const wY = noise2D("vt1c3y", fl * 0.01, 0.5) * 6;
  const wR = noise2D("vt1c3r", fl * 0.008, 0.2) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open spring — from TOP
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  // Exit — gentle fade/scale
  const eP = interpolate(f, [S3[1] - 8, S3[1]], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eY = eP * -300;
  const eS = 1 - eP * 0.06;
  const eB = eP * 15;

  // Shake
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + skX;
  const camY = wY + openY + eY + skY;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Figure entrance
  const figEnt = interpolate(fl, [2, 14], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const figScale = 0.85 + figEnt * 0.15;
  const breathe = Math.sin(fl * 0.1) * 1.5;

  // Ascending particles
  const particles = Array.from({ length: 12 }, (_, i) => {
    const baseX = 80 + (i % 4) * 120 + random(`vt1ap-x${i}`) * 80;
    const speed = 1.5 + random(`vt1ap-sp${i}`) * 2;
    const baseY = (1920 - fl * speed * 2 - i * 180 + 3000) % 2200 - 100;
    const driftX = noise2D(`vt1ap${i}`, fl * 0.02, 0) * 20;
    const size = 3 + random(`vt1ap-s${i}`) * 8;
    const particleOp = 0.1 + random(`vt1ap-o${i}`) * 0.25;
    return { x: baseX + driftX, y: baseY, size, op: particleOp };
  });

  // Text
  const textOp = interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [36, 42], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent
  const accentP = sp(fl, 6, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [8, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}>
          {/* Z0 */}
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="65%" cy="52%" />

          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="CORPS" f={fl} s="vt1g3" fs={380} x={-40} y={250} r={4}
              c={`${HL}06`} fontFamily={inter} />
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
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                  stroke={HL} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 — Illustrations + ascending particles */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={12} c={HL} sp={0.2} sd="vt1d3" />

            {/* Ascending luminous particles — left side */}
            {particles.map((p, i) => (
              <div key={i} style={{
                position: "absolute",
                left: p.x, top: p.y,
                width: p.size, height: p.size,
                borderRadius: "50%",
                backgroundColor: i % 3 === 0 ? FG : HL,
                opacity: p.op * figEnt,
                boxShadow: `0 0 ${p.size * 2}px ${HL}40`,
              }} />
            ))}

            {/* Triumphant figure on platform — right third */}
            <div style={{
              position: "absolute", left: 400, top: 420 + breathe,
              transform: `scale(${figScale})`,
              opacity: figEnt,
              transformOrigin: "center bottom",
            }}>
              <TriumphantFigure />
            </div>

            {/* Floor shadow */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <FloorShadow cx={590} cy={1400} w={400} />
            </svg>
          </div>

          {/* Z3 — Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", top: 200, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 30, fontWeight: 700,
                color: FG, opacity: 0.6, letterSpacing: "-0.3px",
              }}>
                Le nettoyage
              </span>
            </div>

            <div style={{
              position: "absolute", top: 255, left: 86,
              opacity: textOp * textExitOp,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 52, fontWeight: 900,
                    color: colorFlash < 1 ? FG : HL,
                    textShadow: accentGlow,
                    letterSpacing: "-0.5px",
                  }}>
                    INTERNE
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            <div style={{
              position: "absolute", top: 325, left: 86,
              opacity: interpolate(fl, [12, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * textExitOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 28, fontWeight: 700,
                color: FG, opacity: 0.5, letterSpacing: "-0.3px",
              }}>
                de ton corps
              </span>
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt1bk3" />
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
export const VelvetThroneIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />

      {/* Global post-process */}
      <EdgeBlur intensity={35} color="rgba(13,5,32,0.5)" />
      <Grain opacity={0.06} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};
