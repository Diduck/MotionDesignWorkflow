/**
 * VelvetThroneIter5 — "Un pixel mort... tu ne vois que lui"
 * FINAL Iteration 5/5 — velvet-throne — ALL LESSONS APPLIED
 *
 * - Consistent 55%+ viewport scale on ALL 3 scenes (top:280, height:1100)
 * - Ground-anchored props (bottom reaches y≈1350)
 * - Wide margins (160px for edge-aligned text)
 * - FigureGlow on every figure
 * - FloatingDiamonds background density
 * - 7-frame overlapping scenes
 * - Varied compositions + text positions + accent treatments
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
  if (f < start || f > end) return 0;
  if (f < start + 10) return interpolate(f, [start, start + 10], [0, 1]);
  if (f > end - 9) return interpolate(f, [end - 9, end], [1, 0]);
  return 1;
};

const useZoomPan = (f: number, es: number, ee: number, st: number, px: number) => {
  if (f < es) return { scale: 1, tx: 0 };
  return {
    scale: interpolate(f, [es, ee], [1, st], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
    tx: interpolate(f, [es, ee], [0, px], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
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
          width: sz, height: sz, transform: `rotate(${rot}deg)`,
          border: `1px solid ${HL}`, opacity: 0.04 + random(`${seed}o${i}`) * 0.04,
        }} />
      );
    })}
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: GIANT MONITOR with DEAD PIXEL (Scene 1, 1100px tall, grounded)
// Figure stands BEFORE the monitor, looking at the pixel
// ═════════════════════════════════════════════════════════════════════════════
const MonitorWithPixel: React.FC<{ fl: number }> = ({ fl }) => {
  const pixelBlink = Math.sin(fl * 0.3) > 0.7 ? 0.8 : 0;
  const scanLine = (fl * 4) % 800;

  return (
    <svg width={650} height={1100} viewBox="0 0 650 1100" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="mon-bezel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SIL} />
          <stop offset="15%" stopColor={SIL_MID} />
          <stop offset="85%" stopColor={SIL_MID} />
          <stop offset="100%" stopColor={SIL} />
        </linearGradient>
        <linearGradient id="mon-screen" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={SIL_LIGHT} stopOpacity={0.3} />
          <stop offset="50%" stopColor={ACCENT} stopOpacity={0.15} />
          <stop offset="100%" stopColor={SIL} stopOpacity={0.4} />
        </linearGradient>
      </defs>

      {/* Monitor bezel */}
      <rect x={30} y={50} width={590} height={680} rx={12}
        fill="url(#mon-bezel)" stroke={HL} strokeWidth={2} opacity={0.7} />
      {/* Inner bezel edge */}
      <rect x={45} y={65} width={560} height={650} rx={6}
        fill="none" stroke={HL} strokeWidth={0.8} opacity={0.2} />

      {/* Screen */}
      <rect x={55} y={75} width={540} height={630} rx={4}
        fill="url(#mon-screen)" />

      {/* Pixel grid — subtle */}
      {Array.from({ length: 20 }, (_, i) => (
        <line key={`pv${i}`} x1={55 + i * 27} y1={75} x2={55 + i * 27} y2={705}
          stroke={HL} strokeWidth={0.3} opacity={0.04} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <line key={`ph${i}`} x1={55} y1={75 + i * 26.5} x2={595} y2={75 + i * 26.5}
          stroke={HL} strokeWidth={0.3} opacity={0.04} />
      ))}

      {/* THE DEAD PIXEL — red/bright anomaly center-left */}
      <rect x={220} y={340} width={8} height={8}
        fill="#ff3366" opacity={0.9} />
      {/* Dead pixel glow */}
      <circle cx={224} cy={344} r={20}
        fill="#ff3366" opacity={0.15 + pixelBlink * 0.1} />
      <circle cx={224} cy={344} r={40}
        fill="#ff3366" opacity={0.05} />

      {/* Scan line effect */}
      <rect x={55} y={75 + scanLine % 630} width={540} height={2}
        fill={HL} opacity={0.06} />

      {/* Stand neck */}
      <rect x={290} y={730} width={70} height={140} rx={5}
        fill={SIL_MID} stroke={HL} strokeWidth={0.8} opacity={0.5} />
      <line x1={325} y1={735} x2={325} y2={865} stroke={HL} strokeWidth={0.5} opacity={0.15} />

      {/* Stand base — V-shaped, grounded */}
      <path d="M 160 870 L 325 850 L 490 870 L 490 885 L 325 870 L 160 885 Z"
        fill={SIL_MID} stroke={HL} strokeWidth={1} opacity={0.5} />
      <path d="M 160 885 L 490 885 L 480 900 L 170 900 Z"
        fill={ACCENT} opacity={0.3} />

      {/* Floor surface beneath stand */}
      <rect x={100} y={900} width={450} height={8} rx={2}
        fill={SECONDARY} opacity={0.15} />

      {/* Cable */}
      <path d="M 325 870 C 325 920, 340 960, 360 1000 C 375 1030, 400 1060, 420 1080"
        fill="none" stroke={SIL_MID} strokeWidth={4} opacity={0.3} />

      {/* "8 MILLIONS" data overlay on screen */}
      <text x={325} y={200} textAnchor="middle" fill={HL} opacity={0.08}
        fontFamily={inter} fontSize={80} fontWeight={900}>8M</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: FIGURE STARING AT SCREEN (Scene 1, positioned IN FRONT of monitor)
// ═════════════════════════════════════════════════════════════════════════════
const StaringFigure: React.FC = () => (
  <svg width={300} height={800} viewBox="0 0 300 800" style={{ overflow: "visible" }}>
    <ellipse cx={150} cy={48} rx={36} ry={42} fill={SIL} />
    <ellipse cx={150} cy={48} rx={36} ry={42} fill="none" stroke={HL} strokeWidth={1.2} opacity={0.3} />
    <path d="M 136 86 L 136 122 C 136 128, 144 130, 150 130 C 156 130, 164 128, 164 122 L 164 86 Z" fill={SIL} />

    <path
      d="M 48 130 C 68 116, 114 108, 150 108 C 186 108, 232 116, 252 130
         L 246 200 L 238 280 L 232 360
         C 228 376, 200 386, 150 386
         C 100 386, 72 376, 68 360
         L 62 280 L 54 200 Z"
      fill={SIL}
    />
    <path d="M 53 132 C 76 118, 118 110, 138 109" fill="none" stroke={HL} strokeWidth={1.5} opacity={0.3} />

    {/* Arms crossed on chest — "frustration" pose */}
    <path
      d="M 53 140 C 35 158, 20 190, 25 230
         C 28 255, 50 270, 80 268
         C 100 266, 120 255, 130 240
         L 125 225 C 115 238, 95 248, 78 250
         C 58 252, 42 242, 40 225
         C 38 200, 50 170, 68 152 Z"
      fill={SIL}
    />
    <path
      d="M 247 140 C 265 158, 280 190, 275 230
         C 272 255, 250 270, 220 268
         C 200 266, 180 255, 170 240
         L 175 225 C 185 238, 205 248, 222 250
         C 242 252, 258 242, 260 225
         C 262 200, 250 170, 232 152 Z"
      fill={SIL}
    />

    <path d="M 72 360 C 76 396, 100 410, 150 410 C 200 410, 224 396, 228 360" fill={SIL} />

    {/* Legs — wide 42px paths */}
    <path
      d="M 92 404 C 86 465, 78 540, 72 630
         C 68 685, 64 745, 62 790
         L 38 795 L 38 800 L 108 800 L 108 795
         C 106 750, 108 685, 112 630
         C 118 540, 126 465, 132 404 Z"
      fill={SIL}
    />
    <path
      d="M 168 404 C 174 465, 182 540, 188 630
         C 192 685, 196 745, 198 790
         L 160 795 L 160 800 L 238 800 L 238 795
         C 235 750, 230 685, 225 630
         C 218 540, 210 465, 205 404 Z"
      fill={SIL}
    />
    <path d="M 35 798 L 112 798 L 112 812 C 112 816, 96 818, 73 818 C 50 818, 35 816, 35 812 Z" fill={SIL} />
    <path d="M 157 798 L 242 798 L 242 812 C 242 816, 222 818, 200 818 C 178 818, 157 816, 157 812 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SVG: GIANT EYE with FOCUS (Scene 2, 1100px tall)
// "Tu ne vois que lui" — the eye focuses on the defect
// ═════════════════════════════════════════════════════════════════════════════
const GiantEye: React.FC<{ fl: number }> = ({ fl }) => {
  const pupilDilate = 1 + Math.sin(fl * 0.1) * 0.08;
  const irisRot = fl * 0.5;

  return (
    <svg width={700} height={1100} viewBox="0 0 700 1100" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="eye-iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={BG} />
          <stop offset="40%" stopColor={ACCENT} stopOpacity={0.8} />
          <stop offset="75%" stopColor={BG_LIGHT} stopOpacity={0.6} />
          <stop offset="100%" stopColor={HL} stopOpacity={0.4} />
        </radialGradient>
        <radialGradient id="eye-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity={0.2} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Eye glow */}
      <ellipse cx={350} cy={500} rx={320} ry={250} fill="url(#eye-glow)" />

      {/* Eyelid — upper arc */}
      <path d="M 30 500 C 30 280, 180 150, 350 150 C 520 150, 670 280, 670 500"
        fill="none" stroke={HL} strokeWidth={3} opacity={0.5} />
      {/* Eyelid — lower arc */}
      <path d="M 30 500 C 30 720, 180 850, 350 850 C 520 850, 670 720, 670 500"
        fill="none" stroke={HL} strokeWidth={3} opacity={0.5} />

      {/* Sclera (white) area */}
      <ellipse cx={350} cy={500} rx={280} ry={200}
        fill={SIL_LIGHT} opacity={0.15} stroke={HL} strokeWidth={1} />

      {/* Iris */}
      <circle cx={350} cy={500} r={140}
        fill="url(#eye-iris)" stroke={HL} strokeWidth={2} opacity={0.7} />
      {/* Iris detail — radial lines */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2 + (irisRot * Math.PI) / 180;
        return (
          <line key={i}
            x1={350 + Math.cos(a) * 50} y1={500 + Math.sin(a) * 50}
            x2={350 + Math.cos(a) * 130} y2={500 + Math.sin(a) * 130}
            stroke={HL} strokeWidth={0.5} opacity={0.15} />
        );
      })}

      {/* Pupil */}
      <circle cx={350} cy={500} r={55 * pupilDilate}
        fill={BG} stroke={HL} strokeWidth={1} opacity={0.9} />

      {/* Light reflection */}
      <circle cx={320} cy={470} r={18} fill={FG} opacity={0.15} />
      <circle cx={375} cy={488} r={8} fill={FG} opacity={0.08} />

      {/* THE DEAD PIXEL reflected in the pupil — red dot */}
      <circle cx={350} cy={500} r={5}
        fill="#ff3366" opacity={0.7 + Math.sin(fl * 0.25) * 0.2} />
      <circle cx={350} cy={500} r={15}
        fill="#ff3366" opacity={0.1} />

      {/* Eyelashes — upper */}
      {Array.from({ length: 7 }, (_, i) => {
        const t = (i + 1) / 8;
        const lx = 30 + t * 640;
        const ly = 500 - 200 * Math.sin(t * Math.PI) * (t > 0.2 && t < 0.8 ? 1 : 0.5);
        return (
          <line key={i} x1={lx} y1={ly} x2={lx + (t < 0.5 ? -8 : 8)} y2={ly - 20}
            stroke={SIL} strokeWidth={2.5} opacity={0.4} />
        );
      })}

      {/* Ground contact — shadow below the eye */}
      <ellipse cx={350} cy={920} rx={200} ry={20}
        fill={FLOOR} opacity={0.4} />

      {/* Tear duct area */}
      <path d="M 75 500 C 50 500, 30 490, 25 480" fill="none" stroke={HL} strokeWidth={1} opacity={0.2} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG: PIXEL GRID with ONE DEAD (Scene 3, 1000px, grounded on table)
// Close-up of pixel grid — one pixel different
// ═════════════════════════════════════════════════════════════════════════════
const PixelGrid: React.FC<{ fl: number }> = ({ fl }) => {
  const highlightPulse = 0.6 + Math.sin(fl * 0.2) * 0.3;
  const deadX = 5;
  const deadY = 4;

  return (
    <svg width={600} height={1000} viewBox="0 0 600 1000" style={{ overflow: "visible" }}>
      {/* Table surface the grid sits on */}
      <path d="M 20 780 L 580 780 L 600 800 L 0 800 Z"
        fill={SIL_MID} opacity={0.4} stroke={HL} strokeWidth={0.8} />
      <rect x={0} y={800} width={600} height={180} rx={4}
        fill={SIL} opacity={0.3} />
      <line x1={0} y1={800} x2={600} y2={800} stroke={HL} strokeWidth={1} opacity={0.3} />
      {/* Table legs */}
      <rect x={40} y={920} width={20} height={80} fill={SIL_MID} opacity={0.3} />
      <rect x={540} y={920} width={20} height={80} fill={SIL_MID} opacity={0.3} />

      {/* Pixel grid — 10×8 grid of "pixels" on the table */}
      {Array.from({ length: 8 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => {
          const px = 55 + col * 52;
          const py = 120 + row * 80;
          const isDead = col === deadX && row === deadY;
          const isNearDead = Math.abs(col - deadX) + Math.abs(row - deadY) === 1;

          return (
            <g key={`${row}-${col}`}>
              <rect x={px} y={py} width={44} height={68} rx={2}
                fill={isDead ? "#ff3366" : ACCENT}
                opacity={isDead ? highlightPulse : 0.15 + random(`pg${row}${col}`) * 0.1}
                stroke={isDead ? "#ff3366" : HL}
                strokeWidth={isDead ? 2 : 0.5}
              />
              {isDead && (
                <>
                  <circle cx={px + 22} cy={py + 34} r={30}
                    fill="#ff3366" opacity={0.08} />
                  {/* Attention lines radiating from dead pixel */}
                  {Array.from({ length: 8 }, (_, k) => {
                    const a = (k / 8) * Math.PI * 2;
                    const len = 35 + Math.sin(fl * 0.15 + k) * 10;
                    return (
                      <line key={k}
                        x1={px + 22 + Math.cos(a) * 28}
                        y1={py + 34 + Math.sin(a) * 28}
                        x2={px + 22 + Math.cos(a) * len}
                        y2={py + 34 + Math.sin(a) * len}
                        stroke="#ff3366" strokeWidth={1} opacity={0.3 * highlightPulse}
                      />
                    );
                  })}
                </>
              )}
              {isNearDead && (
                <rect x={px} y={py} width={44} height={68} rx={2}
                  fill="none" stroke="#ff3366" strokeWidth={0.5} opacity={0.2} />
              )}
            </g>
          );
        })
      )}

      {/* Label */}
      <text x={300} y={60} textAnchor="middle" fill={HL} opacity={0.15}
        fontFamily={inter} fontSize={28} fontWeight={700}>4K = 8 294 400 px</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// FIGURE pointing at grid (Scene 3)
// ═════════════════════════════════════════════════════════════════════════════
const PointingFigure: React.FC = () => (
  <svg width={240} height={800} viewBox="0 0 240 800" style={{ overflow: "visible" }}>
    <ellipse cx={120} cy={45} rx={34} ry={40} fill={SIL} />
    <ellipse cx={120} cy={45} rx={34} ry={40} fill="none" stroke={HL} strokeWidth={1} opacity={0.25} />
    <path d="M 106 82 L 106 115 C 106 120, 113 122, 120 122 C 127 122, 134 120, 134 115 L 134 82 Z" fill={SIL} />

    <path
      d="M 28 122 C 48 108, 85 100, 120 100 C 155 100, 192 108, 212 122
         L 206 185 L 198 255 L 192 325
         C 188 340, 162 350, 120 350
         C 78 350, 52 340, 48 325
         L 42 255 L 34 185 Z"
      fill={SIL}
    />
    <path d="M 33 124 C 55 110, 90 102, 108 101" fill="none" stroke={HL} strokeWidth={1.2} opacity={0.25} />

    {/* Right arm pointing right */}
    <path
      d="M 207 130 C 228 140, 245 155, 255 175
         C 260 185, 258 190, 250 192
         L 238 188 C 240 180, 235 168, 222 158
         C 212 150, 200 142, 192 136 Z"
      fill={SIL}
    />
    {/* Extended pointing hand */}
    <path d="M 250 190 L 270 188 L 275 192 L 252 196 Z" fill={SIL} />

    {/* Left arm at side */}
    <path
      d="M 33 130 C 15 155, 5 195, 3 250 C 2 290, 5 330, 10 360
         L 24 365 C 22 335, 20 295, 21 255 C 23 200, 32 160, 48 138 Z"
      fill={SIL}
    />

    <path d="M 52 325 C 56 358, 78 370, 120 370 C 162 370, 184 358, 188 325" fill={SIL} />

    <path
      d="M 72 365 C 66 425, 58 500, 52 585
         C 48 640, 44 700, 42 750
         L 20 755 L 20 760 L 88 760 L 88 755
         C 86 705, 88 640, 92 585
         C 98 500, 106 425, 112 365 Z"
      fill={SIL}
    />
    <path
      d="M 128 365 C 134 425, 142 500, 148 585
         C 152 640, 156 700, 158 750
         L 120 755 L 120 760 L 195 760 L 195 755
         C 192 705, 188 640, 183 585
         C 176 500, 168 425, 162 365 Z"
      fill={SIL}
    />
    <path d="M 18 758 L 90 758 L 90 772 C 90 776, 74 778, 54 778 C 34 778, 18 776, 18 772 Z" fill={SIL} />
    <path d="M 118 758 L 198 758 L 198 772 C 198 776, 178 778, 158 778 C 138 778, 118 776, 118 772 Z" fill={SIL} />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — MONITOR: Figure staring at dead pixel on giant screen
// Composition: figure CENTER-LEFT, monitor CENTER-RIGHT (figure+objet)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 44, 53, 2.5, -400);

  const wX = noise2D("vt5c1x", fl * 0.015, 0) * 10;
  const wY = noise2D("vt5c1y", fl * 0.012, 0.5) * 7;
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

  const entP = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [40, 46], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px #ff336650, 0 0 120px #ff336625` : "none";
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="55%" cy="48%" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="PIXEL" f={fl} s="vt5g1" fs={350} x={80} y={280} r={-4} c={`${HL}08`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt5fd1" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={18} c={HL} sp={0.3} sd="vt5d1" />
            <FigureGlow x={350} y={280} w={650} h={1100} intensity={0.8} />
            <FigureGlow x={50} y={400} w={300} h={800} intensity={0.65} />

            {/* Monitor — center-right, 1100px, grounded */}
            <div style={{ position: "absolute", left: 350, top: 280, width: 650, height: 1100,
              transform: `scale(${0.85 + entP * 0.15})`, opacity: entP, transformOrigin: "center bottom" }}>
              <MonitorWithPixel fl={fl} />
            </div>

            {/* Figure — center-left, in front of monitor */}
            <div style={{ position: "absolute", left: 80, top: 480,
              opacity: interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${(1 - Math.min(1, Math.max(0, (fl - 4) / 10))) * 40}px)` }}>
              <StaringFigure />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={230} cy={1370} rx={180} ry={22} fill={FLOOR} opacity={0.45} />
              <ellipse cx={680} cy={1380} rx={280} ry={28} fill={FLOOR} opacity={0.4} />
            </svg>
          </div>

          {/* Z3 — centered text */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>Un seul pixel mort</span>
            </div>
            <div style={{ position: "absolute", top: 228, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : "#ff6688", textShadow: accentGlow, letterSpacing: "-0.5px" }}>DÉFAUT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HL} sd="vt5bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═══════ SCENE 2 — GIANT EYE (centré-monumental) ═══════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 92, 101, 2.2, -300);

  const wX = noise2D("vt5c2x", fl * 0.012, 0) * 9;
  const wY = noise2D("vt5c2y", fl * 0.01, 0.5) * 7;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(f, [S2[1] - 8, S2[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 200; const eB = eP * 20;
  const camX = wX + openX + eX; const camY = wY + eY;
  const camZ = wZ * openScale; const camB = Math.max(openBlur, eB);

  const eyeEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [42, 48], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentSlide = interpolate(fl, [8, 18], [-150, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const accentOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(fl, [8, 16, 24], [0.5, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="50%" cy="45%" mid="#3d1566" light="#4a1a6b" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="4K" f={fl} s="vt5g2" fs={400} x={200} y={300} r={2} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt5fd2" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.25} sd="vt5d2" />
            <FigureGlow x={190} y={280} w={700} h={1100} intensity={0.8} />

            {/* Giant eye — centered, 1100px */}
            <div style={{ position: "absolute", left: 190, top: 300, width: 700, height: 1100,
              transform: `scale(${0.85 + eyeEnt * 0.15})`, opacity: eyeEnt, transformOrigin: "center center" }}>
              <GiantEye fl={fl} />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={540} cy={1380} rx={250} ry={25} fill={FLOOR} opacity={0.4} />
            </svg>
          </div>

          {/* Z3 — left-aligned with 160px margin */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 200, left: 160, opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>Tu ne vois</span>
            </div>
            <div style={{ position: "absolute", top: 248, left: 160, opacity: accentOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `translateX(${accentSlide}px)` }}>
                  <span style={{ fontFamily: inter, fontSize: 50, fontWeight: 900, color: HL, textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`, letterSpacing: "-0.5px" }}>QUE LUI</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HL} sd="vt5bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

// ═══════ SCENE 3 — PIXEL GRID (tiers-gauche, figure pointing) ═══════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 136, 143, 2.0, -200);

  const wX = noise2D("vt5c3x", fl * 0.012, 0) * 8;
  const wY = noise2D("vt5c3y", fl * 0.01, 0.5) * 6;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(f, [S3[1] - 8, S3[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -250; const eS = 1 - eP * 0.06; const eB = eP * 15;
  const camX = wX; const camY = wY + openY + eY;
  const camZ = wZ * openScale * eS; const camB = Math.max(openBlur, eB);

  const gridEnt = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figEnt = interpolate(fl, [6, 16], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(fl, [8, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [38, 44], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px #ff336650, 0 0 120px #ff336625` : "none";
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ transform: `scale(${zs}) translateX(${zt}px)`, transformOrigin: "50% 50%", width: "100%", height: "100%", position: "absolute" }}>
        <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ background: BG }} />
          <ThreeLayerBg cx="45%" cy="50%" />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="1/8M" f={fl} s="vt5g3" fs={380} x={-30} y={250} r={3} c={`${HL}06`} fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FloatingDiamonds fl={fl} seed="vt5fd3" />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HL} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={15} c={HL} sp={0.2} sd="vt5d3" />
            <FigureGlow x={180} y={280} w={600} h={1100} intensity={0.8} />
            <FigureGlow x={700} y={400} w={240} h={800} intensity={0.6} />

            {/* Pixel grid on table — LEFT, 1000px, grounded */}
            <div style={{ position: "absolute", left: 180, top: 280, width: 600, height: 1100,
              transform: `scale(${0.85 + gridEnt * 0.15})`, opacity: gridEnt, transformOrigin: "center bottom" }}>
              <PixelGrid fl={fl} />
            </div>

            {/* Pointing figure — RIGHT */}
            <div style={{ position: "absolute", left: 750, top: 480,
              opacity: figEnt, transform: `translateY(${(1 - figEnt) * 40}px)` }}>
              <PointingFigure />
            </div>

            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={480} cy={1400} rx={300} ry={28} fill={FLOOR} opacity={0.45} />
              <ellipse cx={870} cy={1370} rx={140} ry={20} fill={FLOOR} opacity={0.35} />
            </svg>
          </div>

          {/* Z3 — centered text */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: FG, opacity: 0.6 }}>8 millions, un seul</span>
            </div>
            <div style={{ position: "absolute", top: 228, left: 0, right: 0, textAlign: "center", opacity: textOp * textExitOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : "#ff6688", textShadow: accentGlow, letterSpacing: "-0.5px" }}>PERFECTION</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HL} sd="vt5bk3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
    </AbsoluteFill>
  );
};

export const VelvetThroneIter5: React.FC = () => {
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
