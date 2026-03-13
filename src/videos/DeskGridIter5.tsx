/**
 * DeskGridIter5 — Vintage Photography Tips (Desk Grid template)
 * Iteration 5: Applies ALL improvements from iterations 1-4
 * Key features:
 * - LIGHT effects stack (Grain 0.025, Vignette 0.08/0.90, NO EdgeBlur)
 * - Grid paper via SVG <line> at opacity 0.20, dots at intersections
 * - Oversized bg letters: #d0ccc4, opacity 0.04-0.05 (barely perceptible)
 * - Typography extreme contrast: keyword 100px / connector 22px (ratio >4x)
 * - Hero SVGs 600-700px with gradient fills, multi-layer depth
 * - Torn note only S1, behind hero, smaller than hero
 * - Organic leaf shadows: leaf paths, opacity 0.035, blur 22px
 * - Red strings with elastic spring
 * - Props in safe zone Y 80-300 / 1400-1650
 * - 5 Z-layers, camera wander via noise2D with unique seeds per scene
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
import { Grain, Vignette, LightLeak } from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "400", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";
const OVERSIZED_COLOR = "#d0ccc4";

const W = 1080;
const H = 1920;
const FPS = 24;

// ─── EASINGS ────────────────────────────────────────────────────────────────
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── CAMERA (BIBLE rule: always wander with unique seeds) ───────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (
  z: number,
  cam: { wX: number; wY: number },
  extra = "",
) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG GRID PAPER ─────────────────────────────────────────────────────────
const GridPaper: React.FC = () => {
  const spacing = 40;
  const hLines = Math.ceil(H / spacing) + 1;
  const vLines = Math.ceil(W / spacing) + 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* Horizontal grid lines */}
      {Array.from({ length: hLines }, (_, i) => (
        <line
          key={`hI5${i}`}
          x1={0}
          y1={i * spacing}
          x2={W}
          y2={i * spacing}
          stroke={GRID_LINE}
          strokeWidth={0.6}
          opacity={0.20}
        />
      ))}
      {/* Vertical grid lines */}
      {Array.from({ length: vLines }, (_, i) => (
        <line
          key={`vI5${i}`}
          x1={i * spacing}
          y1={0}
          x2={i * spacing}
          y2={H}
          stroke={GRID_LINE}
          strokeWidth={0.6}
          opacity={0.20}
        />
      ))}
      {/* Dots at intersections */}
      {Array.from({ length: hLines }, (_, r) =>
        Array.from({ length: vLines }, (_, c) => (
          <circle
            key={`dI5${r}-${c}`}
            cx={c * spacing}
            cy={r * spacing}
            r={2}
            fill={GRID_DOT}
            opacity={0.40}
          />
        )),
      )}
    </svg>
  );
};

// ─── ORGANIC LEAF SHADOWS ───────────────────────────────────────────────────
const LeafShadows: React.FC<{ seed: string; frame: number }> = ({
  seed,
  frame,
}) => {
  const shadows = [
    { x: 150, y: 380, r: -22, sx: 1.0, sy: 1.0 },
    { x: 720, y: 680, r: 18, sx: 0.85, sy: 1.1 },
    { x: 380, y: 1250, r: -38, sx: 1.1, sy: 0.9 },
  ];
  return (
    <>
      {shadows.map((s, i) => {
        const drift = noise2D(`${seed}lf${i}`, frame * 0.006, i) * 6;
        return (
          <svg
            key={i}
            width={180}
            height={70}
            viewBox="0 0 180 70"
            style={{
              position: "absolute",
              left: s.x + drift,
              top: s.y,
              transform: `rotate(${s.r}deg) scale(${s.sx}, ${s.sy})`,
              opacity: 0.035,
              filter: "blur(22px)",
              pointerEvents: "none",
            }}
          >
            <path
              d="M8 38 C22 12, 52 3, 88 6 C128 10, 158 28, 172 42 C156 57, 122 64, 88 60 C52 56, 22 52, 8 38 Z M88 60 L86 69"
              fill={PRIMARY}
            />
          </svg>
        );
      })}
    </>
  );
};

// ─── TORN NOTE (only S1, behind hero, smaller than hero) ────────────────────
const TornNote: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const noteOp = interpolate(p, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });
  const noteScale = interpolate(p, [0, 1], [0.85, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 350,
        top: 340,
        width: 360,
        height: 280,
        opacity: noteOp,
        transform: `rotate(-3deg) scale(${noteScale})`,
      }}
    >
      <svg width={360} height={280} viewBox="0 0 360 280">
        <defs>
          <linearGradient id="noteGradI5" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#faf7f0" />
            <stop offset="100%" stopColor="#f0ebe0" />
          </linearGradient>
          <filter id="noteShadowI5">
            <feDropShadow
              dx="2"
              dy="4"
              stdDeviation="6"
              floodColor="#000"
              floodOpacity="0.08"
            />
          </filter>
        </defs>
        <path
          d="M8 5 L352 5 L352 240 L338 246 L322 238 L305 248 L290 240 L272 250 L258 242 L240 248 L225 238 L208 250 L192 240 L175 248 L158 238 L142 250 L125 242 L108 248 L92 238 L75 250 L58 242 L42 248 L25 238 L8 246 Z"
          fill="url(#noteGradI5)"
          filter="url(#noteShadowI5)"
        />
        {[55, 90, 125, 160, 195].map((ly) => (
          <line
            key={ly}
            x1={28}
            y1={ly}
            x2={332}
            y2={ly}
            stroke="#d0ccc4"
            strokeWidth={0.5}
            opacity={0.5}
          />
        ))}
        <line
          x1={55}
          y1={5}
          x2={55}
          y2={248}
          stroke={ACCENT}
          strokeWidth={0.7}
          opacity={0.3}
        />
      </svg>
      {/* Tape strip */}
      <div
        style={{
          position: "absolute",
          top: -8,
          left: 130,
          width: 100,
          height: 22,
          background:
            "linear-gradient(90deg, rgba(200,195,180,0.5), rgba(220,215,200,0.7), rgba(200,195,180,0.5))",
          borderRadius: 2,
          transform: "rotate(1deg)",
        }}
      />
    </div>
  );
};

// ─── RED STRINGS ────────────────────────────────────────────────────────────
const RedString: React.FC<{
  path: string;
  frame: number;
  delay: number;
  id: string;
}> = ({ path, frame, delay, id }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 1200;
  const offset = interpolate(p, [0, 1], [dashLen, 0]);
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <path
        id={id}
        d={path}
        fill="none"
        stroke={STRING_RED}
        strokeWidth={3}
        strokeDasharray={dashLen}
        strokeDashoffset={offset}
        opacity={0.7}
      />
    </svg>
  );
};

// ─── HERO SVGs ──────────────────────────────────────────────────────────────

// S1: Vintage Camera (650px tall, gradient fills, multi-layer)
const HeroCameraI5: React.FC = () => (
  <svg width={560} height={650} viewBox="0 0 560 650">
    <defs>
      <linearGradient id="camBodyI5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3a3a3a" />
        <stop offset="50%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </linearGradient>
      <radialGradient id="camLensI5" cx="50%" cy="45%">
        <stop offset="0%" stopColor="#4a6080" />
        <stop offset="40%" stopColor="#2a3848" />
        <stop offset="80%" stopColor="#1a2530" />
        <stop offset="100%" stopColor="#0a1018" />
      </radialGradient>
      <linearGradient id="camChrome1I5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e8e4dc" />
        <stop offset="50%" stopColor="#c0b8a8" />
        <stop offset="100%" stopColor="#a09888" />
      </linearGradient>
      <linearGradient id="camLeatherI5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5a4a3a" />
        <stop offset="100%" stopColor="#3a2a1a" />
      </linearGradient>
      <filter id="camShadowI5">
        <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#000" floodOpacity="0.15" />
      </filter>
    </defs>
    {/* Body */}
    <rect x={80} y={150} width={400} height={280} rx={18} fill="url(#camBodyI5)" filter="url(#camShadowI5)" />
    {/* Top plate chrome */}
    <rect x={80} y={130} width={400} height={40} rx={8} fill="url(#camChrome1I5)" />
    {/* Viewfinder hump */}
    <rect x={210} y={80} width={140} height={70} rx={10} fill="url(#camBodyI5)" />
    <rect x={230} y={90} width={100} height={20} rx={4} fill="#4a4a4a" />
    {/* Lens barrel */}
    <circle cx={280} cy={300} r={110} fill="url(#camLensI5)" stroke="#555" strokeWidth={3} />
    <circle cx={280} cy={300} r={85} fill="none" stroke="#666" strokeWidth={2} />
    <circle cx={280} cy={300} r={60} fill="none" stroke="#444" strokeWidth={1.5} />
    {/* Glass highlight */}
    <ellipse cx={260} cy={275} rx={30} ry={20} fill="white" opacity={0.12} />
    {/* Leather grip */}
    <rect x={90} y={200} width={60} height={180} rx={6} fill="url(#camLeatherI5)" />
    {/* Texture pattern on leather */}
    {Array.from({ length: 8 }, (_, i) => (
      <line
        key={`ltI5${i}`}
        x1={95}
        y1={210 + i * 20}
        x2={145}
        y2={210 + i * 20}
        stroke="#2a1a0a"
        strokeWidth={0.5}
        opacity={0.4}
      />
    ))}
    {/* Shutter button */}
    <circle cx={340} cy={125} r={12} fill="#c0b8a8" />
    <circle cx={340} cy={125} r={8} fill="#888" />
    {/* Film advance lever */}
    <path d="M420 135 L480 110 L485 118 L430 145 Z" fill="url(#camChrome1I5)" />
    {/* Strap lugs */}
    <rect x={70} y={190} width={16} height={30} rx={4} fill="#888" />
    <rect x={474} y={190} width={16} height={30} rx={4} fill="#888" />
    {/* Brand text area */}
    <rect x={190} y={155} width={180} height={18} rx={3} fill="#2a2a2a" />
    {/* Flash hotshoe */}
    <rect x={250} y={76} width={60} height={8} rx={2} fill="#aaa" />
    {/* Bottom plate */}
    <rect x={80} y={430} width={400} height={20} rx={4} fill="url(#camChrome1I5)" />
    {/* Film door lines */}
    <line x1={480} y1={170} x2={480} y2={420} stroke="#444" strokeWidth={1} />
    {/* Lens ring detail */}
    <circle cx={280} cy={300} r={115} fill="none" stroke="#777" strokeWidth={1} strokeDasharray="4 6" />
  </svg>
);

// S2: Film Strip / Negative (620px tall)
const HeroFilmStripI5: React.FC = () => (
  <svg width={440} height={620} viewBox="0 0 440 620">
    <defs>
      <linearGradient id="filmBaseI5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a3a2a" />
        <stop offset="50%" stopColor="#3a2a1a" />
        <stop offset="100%" stopColor="#2a1a0a" />
      </linearGradient>
      <linearGradient id="filmFrameI5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f5e8c8" />
        <stop offset="100%" stopColor="#e0d0a8" />
      </linearGradient>
      <filter id="filmShadI5">
        <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000" floodOpacity="0.12" />
      </filter>
    </defs>
    {/* Film strip base */}
    <rect x={60} y={10} width={320} height={600} rx={4} fill="url(#filmBaseI5)" filter="url(#filmShadI5)" />
    {/* Sprocket holes left */}
    {Array.from({ length: 20 }, (_, i) => (
      <rect key={`slI5${i}`} x={68} y={20 + i * 30} width={14} height={10} rx={2} fill="#1a1008" />
    ))}
    {/* Sprocket holes right */}
    {Array.from({ length: 20 }, (_, i) => (
      <rect key={`srI5${i}`} x={358} y={20 + i * 30} width={14} height={10} rx={2} fill="#1a1008" />
    ))}
    {/* Frame 1 — landscape scene */}
    <rect x={100} y={40} width={240} height={160} rx={2} fill="url(#filmFrameI5)" />
    <rect x={108} y={48} width={224} height={144} rx={1} fill="#c8a870" opacity={0.7} />
    <path d="M108 140 L180 100 L220 120 L280 80 L332 110 L332 192 L108 192 Z" fill="#8a7050" opacity={0.5} />
    <circle cx={290} cy={75} r={18} fill="#f0d890" opacity={0.6} />
    {/* Frame 2 — portrait scene */}
    <rect x={100} y={230} width={240} height={160} rx={2} fill="url(#filmFrameI5)" />
    <rect x={108} y={238} width={224} height={144} rx={1} fill="#b89868" opacity={0.6} />
    <ellipse cx={220} cy={300} rx={40} ry={55} fill="#907050" opacity={0.5} />
    {/* Frame 3 — abstract */}
    <rect x={100} y={420} width={240} height={160} rx={2} fill="url(#filmFrameI5)" />
    <rect x={108} y={428} width={224} height={144} rx={1} fill="#a08858" opacity={0.5} />
    <path d="M130 500 Q180 440 230 480 Q280 520 320 460" fill="none" stroke="#706040" strokeWidth={3} opacity={0.5} />
    {/* Frame numbers */}
    <text x={105} y={35} fill="#8a7a5a" fontSize={10} fontFamily="monospace" opacity={0.7}>15A</text>
    <text x={105} y={225} fill="#8a7a5a" fontSize={10} fontFamily="monospace" opacity={0.7}>16A</text>
    <text x={105} y={415} fill="#8a7a5a" fontSize={10} fontFamily="monospace" opacity={0.7}>17A</text>
    {/* Kodak-style edge text */}
    <text x={90} y={608} fill="#8a7a5a" fontSize={8} fontFamily="monospace" opacity={0.5}>KODAK 400TX   5063</text>
  </svg>
);

// S3: Aperture Lens (640px tall)
const HeroApertureI5: React.FC = () => (
  <svg width={540} height={640} viewBox="0 0 540 640">
    <defs>
      <radialGradient id="lensOuterI5" cx="50%" cy="48%">
        <stop offset="0%" stopColor="#505050" />
        <stop offset="70%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="lensGlassI5" cx="45%" cy="42%">
        <stop offset="0%" stopColor="#6090c0" />
        <stop offset="30%" stopColor="#3060a0" />
        <stop offset="70%" stopColor="#1a3060" />
        <stop offset="100%" stopColor="#0a1830" />
      </radialGradient>
      <linearGradient id="bladeI5" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
      <filter id="lensShadI5">
        <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#000" floodOpacity="0.18" />
      </filter>
    </defs>
    {/* Outer ring */}
    <circle cx={270} cy={320} r={260} fill="url(#lensOuterI5)" filter="url(#lensShadI5)" />
    <circle cx={270} cy={320} r={250} fill="none" stroke="#555" strokeWidth={2} />
    {/* Focus ring texture */}
    {Array.from({ length: 60 }, (_, i) => {
      const angle = (i / 60) * Math.PI * 2;
      const r1 = 240;
      const r2 = 248;
      return (
        <line
          key={`frI5${i}`}
          x1={270 + Math.cos(angle) * r1}
          y1={320 + Math.sin(angle) * r1}
          x2={270 + Math.cos(angle) * r2}
          y2={320 + Math.sin(angle) * r2}
          stroke="#666"
          strokeWidth={1}
          opacity={0.5}
        />
      );
    })}
    {/* Inner barrel */}
    <circle cx={270} cy={320} r={200} fill="#1a1a1a" />
    {/* Glass element */}
    <circle cx={270} cy={320} r={170} fill="url(#lensGlassI5)" />
    {/* Aperture blades (7-blade iris) */}
    {Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
      const cx = 270 + Math.cos(angle) * 90;
      const cy = 320 + Math.sin(angle) * 90;
      const nextAngle = ((i + 1) / 7) * Math.PI * 2 - Math.PI / 2;
      const nx = 270 + Math.cos(nextAngle) * 90;
      const ny = 320 + Math.sin(nextAngle) * 90;
      return (
        <path
          key={`blI5${i}`}
          d={`M${cx} ${cy} L${270 + Math.cos(angle) * 140} ${320 + Math.sin(angle) * 140} A140 140 0 0 1 ${270 + Math.cos(nextAngle) * 140} ${320 + Math.sin(nextAngle) * 140} L${nx} ${ny} Z`}
          fill="url(#bladeI5)"
          opacity={0.85}
        />
      );
    })}
    {/* Center opening */}
    <circle cx={270} cy={320} r={70} fill="url(#lensGlassI5)" />
    {/* Glass reflection highlights */}
    <ellipse cx={240} cy={290} rx={45} ry={25} fill="white" opacity={0.08} />
    <ellipse cx={310} cy={360} rx={20} ry={12} fill="white" opacity={0.04} />
    {/* Lens coating (purple/green tint) */}
    <circle cx={270} cy={320} r={168} fill="none" stroke="#8060c0" strokeWidth={1} opacity={0.15} />
    {/* Focus distance markings */}
    <text x={370} y={140} fill="#888" fontSize={11} fontFamily="monospace" opacity={0.5} transform="rotate(25,370,140)">0.8m</text>
    <text x={420} y={200} fill="#888" fontSize={11} fontFamily="monospace" opacity={0.5} transform="rotate(40,420,200)">1.2m</text>
    <text x={440} y={280} fill="#888" fontSize={11} fontFamily="monospace" opacity={0.5} transform="rotate(55,440,280)">2m</text>
  </svg>
);

// ─── PROPS (gradient fills, multi-layer — BIBLE rule) ───────────────────────

const PropPen: React.FC<{ x: number; y: number; rot: number }> = ({
  x,
  y,
  rot,
}) => (
  <svg
    width={120}
    height={20}
    viewBox="0 0 120 20"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.10))",
    }}
  >
    <defs>
      <linearGradient id="penBodyI5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2a2a2a" />
        <stop offset="40%" stopColor="#1a1a1a" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
    </defs>
    <rect x={20} y={4} width={90} height={12} rx={2} fill="url(#penBodyI5)" />
    <polygon points="110,4 120,10 110,16" fill="#c0a060" />
    <rect x={14} y={5} width={8} height={10} rx={1} fill="#888" />
    <line x1={25} y1={3} x2={25} y2={17} stroke="#555" strokeWidth={0.5} opacity={0.5} />
    <rect x={30} y={6} width={75} height={1} rx={0.5} fill="white" opacity={0.08} />
  </svg>
);

const PropClip: React.FC<{ x: number; y: number; rot: number }> = ({
  x,
  y,
  rot,
}) => (
  <svg
    width={30}
    height={80}
    viewBox="0 0 30 80"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))",
    }}
  >
    <defs>
      <linearGradient id="clipI5" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#c8c0b0" />
        <stop offset="50%" stopColor="#e0d8c8" />
        <stop offset="100%" stopColor="#c8c0b0" />
      </linearGradient>
    </defs>
    <path
      d="M10 5 C10 2, 20 2, 20 5 L20 60 C20 70, 10 70, 10 60 L10 20 C10 14, 20 14, 20 20 L20 55"
      fill="none"
      stroke="url(#clipI5)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </svg>
);

const PropTape: React.FC<{ x: number; y: number; rot: number }> = ({
  x,
  y,
  rot,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 110,
      height: 28,
      background:
        "linear-gradient(90deg, rgba(210,205,190,0.55), rgba(230,225,210,0.75), rgba(210,205,190,0.55))",
      borderRadius: 2,
      transform: `rotate(${rot}deg)`,
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
    }}
  />
);

const PropAgedPaper: React.FC<{ x: number; y: number; rot: number }> = ({
  x,
  y,
  rot,
}) => (
  <svg
    width={100}
    height={80}
    viewBox="0 0 100 80"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.08))",
      opacity: 0.7,
    }}
  >
    <defs>
      <linearGradient id="agedI5" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f5e8c8" />
        <stop offset="100%" stopColor="#e0d0a0" />
      </linearGradient>
    </defs>
    <path
      d="M5 8 L88 5 C92 5, 95 10, 95 15 L92 68 C90 74, 82 76, 78 75 L8 72 C3 70, 2 65, 3 60 Z"
      fill="url(#agedI5)"
    />
    <path
      d="M88 5 C85 12, 92 18, 95 15"
      fill="none"
      stroke="#c0a870"
      strokeWidth={0.5}
      opacity={0.5}
    />
  </svg>
);

// ─── THUMBTACK ──────────────────────────────────────────────────────────────
const Thumbtack: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg
    width={28}
    height={28}
    viewBox="0 0 28 28"
    style={{ position: "absolute", left: x - 14, top: y - 14 }}
  >
    <defs>
      <radialGradient id="tpinI5" cx="40%" cy="35%">
        <stop offset="0%" stopColor="#e8584c" />
        <stop offset="100%" stopColor="#a02018" />
      </radialGradient>
    </defs>
    <circle cx={14} cy={14} r={10} fill="url(#tpinI5)" />
    <circle cx={11} cy={11} r={3} fill="white" opacity={0.25} />
    <circle cx={14} cy={14} r={2} fill="#701008" opacity={0.5} />
  </svg>
);

// ─── SCENE 1 — FILM (Hook: the analog revival) ─────────────────────────────
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0;
  const E = 48;
  const local = frame - S;
  const cam = useCamera(frame, "dg5s1");

  // Visibility: 0 outside range
  const visible = frame >= S && frame < E;
  if (!visible) return null;

  // Camera open: spring scale from 1.05
  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  // Exit: accelerate out
  const exitP = interpolate(frame, [E - 8, E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const exitOp = 1 - exitP;

  return (
    <AbsoluteFill
      style={{
        opacity: exitOp,
        transform: `scale(${openScale * cam.wZ}) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Deep bg: oversized letter + leaf shadows */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div
          style={{
            position: "absolute",
            left: -40,
            top: 100,
            fontSize: 380,
            fontFamily: inter,
            fontWeight: 900,
            color: OVERSIZED_COLOR,
            opacity: 0.04,
            lineHeight: 0.85,
            pointerEvents: "none",
          }}
        >
          F
        </div>
        <LeafShadows seed="dg5s1" frame={frame} />
      </div>

      {/* Z1 — Props + torn note + strings */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <PropPen x={60} y={120} rot={-42} />
        <PropClip x={80} y={1480} rot={15} />
        <TornNote frame={frame} delay={S + 3} />
        <Thumbtack x={530} y={350} />
        <RedString
          path="M0 300 C200 250, 400 350, 600 280 C800 210, 1000 320, 1080 260"
          frame={frame}
          delay={S + 8}
          id="rs1aI5"
        />
        <RedString
          path="M1080 1100 C800 1050, 500 1150, 300 1080 C100 1010, 50 1100, 0 1060"
          frame={frame}
          delay={S + 12}
          id="rs1bI5"
        />
      </div>

      {/* Z2 — Hero camera */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 260,
            top: 220,
            transform: `scale(${interpolate(
              sp(frame, S + 4, fps, SPRINGS.heavy),
              [0, 1],
              [0.8, 1],
            )})`,
            opacity: interpolate(
              sp(frame, S + 4, fps, SPRINGS.heavy),
              [0, 0.3],
              [0, 1],
              { extrapolateRight: "clamp" },
            ),
          }}
        >
          <HeroCameraI5 />
        </div>
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(3, cam) }}>
        <div style={{ position: "absolute", left: 100, top: 1080 }}>
          <div
            style={{
              fontFamily: playfairIt,
              fontSize: 22,
              fontStyle: "italic",
              color: MUTED,
              marginBottom: 6,
              opacity: interpolate(local, [6, 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            go back to
          </div>
          <CharStagger
            text="FILM"
            delay={S + 10}
            charGap={3}
            fontSize={100}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT}
            from="bottom"
            springConfig={SPRINGS.elastic}
          />
        </div>
      </div>

      {/* Z4 — Foreground (empty for this scene) */}
    </AbsoluteFill>
  );
};

// ─── SCENE 2 — GRAIN (Development: why film grain matters) ──────────────────
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 48;
  const E = 96;
  const local = frame - S;
  const cam = useCamera(frame, "dg5s2");

  const visible = frame >= S && frame < E;
  if (!visible) return null;

  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const exitP = interpolate(frame, [E - 8, E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const exitOp = 1 - exitP;

  return (
    <AbsoluteFill
      style={{
        opacity: exitOp,
        transform: `scale(${openScale * cam.wZ}) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 600,
            top: 150,
            fontSize: 350,
            fontFamily: inter,
            fontWeight: 900,
            color: OVERSIZED_COLOR,
            opacity: 0.05,
            lineHeight: 0.85,
            pointerEvents: "none",
          }}
        >
          G
        </div>
        <LeafShadows seed="dg5s2" frame={frame} />
      </div>

      {/* Z1 — Props + strings */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <PropTape x={880} y={1520} rot={-5} />
        <RedString
          path="M0 600 C300 550, 600 700, 900 580 C1000 540, 1050 600, 1080 580"
          frame={frame}
          delay={S + 6}
          id="rs2aI5"
        />
      </div>

      {/* Z2 — Hero film strip */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 320,
            top: 200,
            transform: `rotate(3deg) scale(${interpolate(
              sp(frame, S + 3, fps, SPRINGS.heavy),
              [0, 1],
              [0.8, 1],
            )})`,
            opacity: interpolate(
              sp(frame, S + 3, fps, SPRINGS.heavy),
              [0, 0.3],
              [0, 1],
              { extrapolateRight: "clamp" },
            ),
          }}
        >
          <HeroFilmStripI5 />
        </div>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(3, cam) }}>
        <div style={{ position: "absolute", left: 100, top: 1100 }}>
          <div
            style={{
              fontFamily: inter,
              fontSize: 22,
              fontWeight: 300,
              fontStyle: "italic",
              color: MUTED,
              marginBottom: 6,
              opacity: interpolate(local, [4, 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            the real
          </div>
          <CharStagger
            text="GRAIN"
            delay={S + 8}
            charGap={3}
            fontSize={100}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT}
            from="bottom"
            springConfig={SPRINGS.elastic}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 3 — SHOOT (Conclusion: start shooting analog) ────────────────────
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 96;
  const E = 144;
  const local = frame - S;
  const cam = useCamera(frame, "dg5s3");

  const visible = frame >= S && frame < E;
  if (!visible) return null;

  const openP = sp(frame, S, fps, SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  // Final scene: no hard exit, gentle fade
  const exitP = interpolate(frame, [E - 10, E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const exitOp = 1 - exitP;

  return (
    <AbsoluteFill
      style={{
        opacity: exitOp,
        transform: `scale(${openScale * cam.wZ}) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div
          style={{
            position: "absolute",
            left: -20,
            top: 1300,
            fontSize: 360,
            fontFamily: inter,
            fontWeight: 900,
            color: OVERSIZED_COLOR,
            opacity: 0.04,
            lineHeight: 0.85,
            pointerEvents: "none",
          }}
        >
          S
        </div>
        <LeafShadows seed="dg5s3" frame={frame} />
      </div>

      {/* Z1 — Props + strings */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <PropAgedPaper x={890} y={100} rot={8} />
        <RedString
          path="M1080 400 C800 380, 500 500, 200 420 C80 390, 20 430, 0 400"
          frame={frame}
          delay={S + 5}
          id="rs3aI5"
        />
        <RedString
          path="M0 1400 C250 1350, 500 1450, 750 1380 C900 1340, 1000 1400, 1080 1370"
          frame={frame}
          delay={S + 9}
          id="rs3bI5"
        />
      </div>

      {/* Z2 — Hero aperture */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 270,
            top: 200,
            transform: `scale(${interpolate(
              sp(frame, S + 3, fps, SPRINGS.heavy),
              [0, 1],
              [0.8, 1],
            )})`,
            opacity: interpolate(
              sp(frame, S + 3, fps, SPRINGS.heavy),
              [0, 0.3],
              [0, 1],
              { extrapolateRight: "clamp" },
            ),
          }}
        >
          <HeroApertureI5 />
        </div>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(3, cam) }}>
        <div style={{ position: "absolute", left: 100, top: 1100 }}>
          <div
            style={{
              fontFamily: playfairIt,
              fontSize: 22,
              fontStyle: "italic",
              color: MUTED,
              marginBottom: 6,
              opacity: interpolate(local, [4, 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            just
          </div>
          <CharStagger
            text="SHOOT"
            delay={S + 8}
            charGap={3}
            fontSize={100}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT}
            from="bottom"
            springConfig={SPRINGS.elastic}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── MAIN COMPOSITION ───────────────────────────────────────────────────────
export const DeskGridIter5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // LightLeak progress
  const leakProgress = interpolate(frame, [0, 144], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Grid paper BG — visible through everything */}
      <GridPaper />

      {/* Scenes */}
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />

      {/* Effects stack — LIGHT values only (desk-grid template) */}
      <Grain opacity={0.025} />
      <LightLeak progress={leakProgress} color="rgba(255,240,200,0.04)" />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};
