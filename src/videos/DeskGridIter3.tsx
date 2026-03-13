/**
 * DeskGridIter3 — Why Startups Fail (Desk Grid template)
 * Iteration 3: Applies ALL improvements from iterations 1-2
 * Key improvements:
 * - Hero SVGs 600-700px tall with complex gradients + 40+ path points
 * - Organic leaf-shaped shadows (elongated, asymmetric, stem)
 * - Torn note SMALLER than hero, BEHIND hero (Z1), only in S1
 * - SVG props (pen, clip, tape) with gradient fills + multi-layer depth
 * - Oversized bg letters opacity 0.06 max
 * - Layout: hero center (200-900px Y), text lower third (1050-1500px Y)
 * - SVG grid paper via <line> elements, opacity 0.6
 * - Props Y: 80-300px (top), 1400-1650px (bottom)
 * - Red strings with elastic spring + strokeDashoffset
 * - All BIBLE rules: 5 Z-layers, camera wander, open/exit, full effects stack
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
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600", "900"],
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
const STRING_RED = "#c43a2e";

const W = 1080;
const H = 1920;
const FPS = 24;

// ─── CAMERA (always — BIBLE rule) ───────────────────────────────────────────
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

// ─── SVG GRID PAPER (BIBLE: use <line> not CSS gradient for light bg) ───────
const GridPaper: React.FC = () => (
  <svg
    width={W}
    height={H}
    style={{ position: "absolute", inset: 0, opacity: 0.6 }}
  >
    {Array.from({ length: Math.ceil(H / 40) + 1 }, (_, i) => (
      <line
        key={`h${i}`}
        x1={0}
        y1={i * 40}
        x2={W}
        y2={i * 40}
        stroke={GRID_LINE}
        strokeWidth={0.5}
      />
    ))}
    {Array.from({ length: Math.ceil(W / 40) + 1 }, (_, i) => (
      <line
        key={`v${i}`}
        x1={i * 40}
        y1={0}
        x2={i * 40}
        y2={H}
        stroke={GRID_LINE}
        strokeWidth={0.5}
      />
    ))}
  </svg>
);

// ─── ORGANIC LEAF SHADOWS (iter2 fix: elongated, asymmetric, stem) ──────────
const LeafShadows: React.FC<{ seed: string; frame: number }> = ({
  seed,
  frame,
}) => {
  const shadows = [
    { x: 180, y: 400, r: -25, sx: 1.0, sy: 1.0 },
    { x: 700, y: 700, r: 15, sx: 0.9, sy: 1.1 },
    { x: 400, y: 1200, r: -40, sx: 1.1, sy: 0.85 },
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
              d="M10 40 C25 15, 55 5, 90 8 C125 11, 155 25, 170 40 C155 55, 125 62, 90 58 C55 54, 25 50, 10 40 Z M90 58 L88 68"
              fill={PRIMARY}
            />
          </svg>
        );
      })}
    </>
  );
};

// ─── TORN NOTE (iter2 fix: smaller than hero, behind hero, only S1) ─────────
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
        left: 340,
        top: 350,
        width: 380,
        height: 300,
        opacity: noteOp,
        transform: `rotate(-3deg) scale(${noteScale})`,
      }}
    >
      <svg width={380} height={300} viewBox="0 0 380 300">
        <defs>
          <linearGradient id="noteGradI3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#faf7f0" />
            <stop offset="100%" stopColor="#f0ebe0" />
          </linearGradient>
          <filter id="noteShadowI3">
            <feDropShadow
              dx="2"
              dy="4"
              stdDeviation="6"
              floodColor="#000"
              floodOpacity="0.08"
            />
          </filter>
        </defs>
        {/* Torn bottom edge */}
        <path
          d="M10 5 L370 5 L370 260 L355 265 L340 258 L320 268 L305 260 L285 270 L270 262 L250 268 L235 258 L215 270 L200 260 L180 268 L165 258 L145 270 L130 260 L110 268 L95 258 L75 270 L60 262 L40 268 L25 258 L10 265 Z"
          fill="url(#noteGradI3)"
          filter="url(#noteShadowI3)"
        />
        {/* Ruled lines */}
        {[60, 100, 140, 180, 220].map((ly) => (
          <line
            key={ly}
            x1={30}
            y1={ly}
            x2={350}
            y2={ly}
            stroke="#d0ccc4"
            strokeWidth={0.5}
            opacity={0.5}
          />
        ))}
        {/* Red margin line */}
        <line
          x1={60}
          y1={5}
          x2={60}
          y2={270}
          stroke={ACCENT}
          strokeWidth={0.7}
          opacity={0.3}
        />
      </svg>
      {/* Tape strip at top */}
      <div
        style={{
          position: "absolute",
          top: -8,
          left: 140,
          width: 100,
          height: 24,
          background:
            "linear-gradient(90deg, rgba(200,195,180,0.5), rgba(220,215,200,0.7), rgba(200,195,180,0.5))",
          borderRadius: 2,
          transform: "rotate(1deg)",
        }}
      />
    </div>
  );
};

// ─── RED THUMBTACKS ─────────────────────────────────────────────────────────
const Thumbtack: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg
    width={28}
    height={28}
    viewBox="0 0 28 28"
    style={{ position: "absolute", left: x - 14, top: y - 14 }}
  >
    <defs>
      <radialGradient id="tpinI3" cx="40%" cy="35%">
        <stop offset="0%" stopColor="#e8584c" />
        <stop offset="60%" stopColor={ACCENT} />
        <stop offset="100%" stopColor="#9a2820" />
      </radialGradient>
      <filter id="tpinShadI3">
        <feDropShadow
          dx="1"
          dy="2"
          stdDeviation="2"
          floodColor="#000"
          floodOpacity="0.2"
        />
      </filter>
    </defs>
    <circle
      cx="14"
      cy="14"
      r="10"
      fill="url(#tpinI3)"
      filter="url(#tpinShadI3)"
    />
    <circle cx="12" cy="11" r="3" fill="rgba(255,255,255,0.25)" />
    <circle cx="14" cy="14" r="2" fill="#7a1e18" />
  </svg>
);

// ─── RED STRING (elastic spring + strokeDashoffset) ─────────────────────────
const RedString: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  frame: number;
  delay: number;
  seed: string;
}> = ({ x1, y1, x2, y2, frame, delay, seed }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 800;
  const dashOff = interpolate(p, [0, 1], [dashLen, 0]);
  const sag = 40 + noise2D(`${seed}str`, frame * 0.02, 0) * 8;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag;
  return (
    <svg
      width={W}
      height={H}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: interpolate(p, [0, 0.1], [0, 0.7], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      <path
        d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`}
        fill="none"
        stroke={STRING_RED}
        strokeWidth={1.5}
        strokeDasharray={dashLen}
        strokeDashoffset={dashOff}
      />
    </svg>
  );
};

// ─── DESK PROP: BALLPOINT PEN ───────────────────────────────────────────────
const PropPen: React.FC<{
  x: number;
  y: number;
  frame: number;
  delay: number;
}> = ({ x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const drift = noise2D("penI3", frame * 0.005, 0) * 3;
  return (
    <svg
      width={120}
      height={30}
      viewBox="0 0 120 30"
      style={{
        position: "absolute",
        left: x + drift,
        top: y,
        transform: `rotate(25deg) scale(${interpolate(p, [0, 1], [0.5, 1])})`,
        opacity: interpolate(p, [0, 0.2], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      <defs>
        <linearGradient id="penBodyI3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="40%" stopColor="#404040" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </linearGradient>
        <linearGradient id="penClipI3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c0c0c0" />
          <stop offset="50%" stopColor="#e8e8e8" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
      </defs>
      {/* Body */}
      <rect
        x="10"
        y="8"
        width="90"
        height="14"
        rx="3"
        fill="url(#penBodyI3)"
      />
      {/* Tip */}
      <polygon points="100,11 118,15 100,19" fill="#555" />
      <circle cx="117" cy="15" r="1" fill="#222" />
      {/* Clip */}
      <rect
        x="15"
        y="5"
        width="30"
        height="4"
        rx="1"
        fill="url(#penClipI3)"
      />
      {/* Ring */}
      <rect x="95" y="7" width="5" height="16" rx="1" fill="#888" />
    </svg>
  );
};

// ─── DESK PROP: PAPER CLIP ──────────────────────────────────────────────────
const PropClip: React.FC<{
  x: number;
  y: number;
  frame: number;
  delay: number;
  rotation?: number;
}> = ({ x, y, frame, delay, rotation = 15 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const drift = noise2D("clipI3", frame * 0.004, 0) * 2;
  return (
    <svg
      width={36}
      height={80}
      viewBox="0 0 36 80"
      style={{
        position: "absolute",
        left: x + drift,
        top: y,
        transform: `rotate(${rotation}deg) scale(${interpolate(p, [0, 1], [0.4, 1])})`,
        opacity: interpolate(p, [0, 0.2], [0, 0.8], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      <defs>
        <linearGradient id="clipMetalI3" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b0b0b0" />
          <stop offset="30%" stopColor="#e0e0e0" />
          <stop offset="60%" stopColor="#c8c8c8" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
      </defs>
      <path
        d="M12 5 C12 2, 24 2, 24 5 L24 60 C24 70, 12 70, 12 60 L12 20 C12 14, 24 14, 24 20 L24 55"
        fill="none"
        stroke="url(#clipMetalI3)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
};

// ─── DESK PROP: WASHI TAPE ──────────────────────────────────────────────────
const PropTape: React.FC<{
  x: number;
  y: number;
  frame: number;
  delay: number;
  rotation?: number;
}> = ({ x, y, frame, delay, rotation = -5 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 120,
        height: 28,
        background:
          "linear-gradient(90deg, rgba(180,160,130,0.35), rgba(200,185,160,0.5), rgba(180,160,130,0.35))",
        borderTop: "1px solid rgba(180,160,130,0.3)",
        borderBottom: "1px solid rgba(180,160,130,0.3)",
        transform: `rotate(${rotation}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`,
        opacity: interpolate(p, [0, 0.2], [0, 0.85], {
          extrapolateRight: "clamp",
        }),
      }}
    />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  HERO SVGs — COMPLEX (40+ path points, multi-gradient, 3+ layers)
// ═════════════════════════════════════════════════════════════════════════════

// ─── ROCKET (S1 hero) ───────────────────────────────────────────────────────
const HeroRocket: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const hover = Math.sin(frame * 0.08) * 4;
  const tilt = noise2D("d3rkt", frame * 0.015, 0) * 2;

  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 160,
        top: 200 + hover,
        transform: `scale(${scale}) rotate(${tilt}deg)`,
        opacity: op,
        transformOrigin: "center center",
      }}
    >
      <svg width={320} height={650} viewBox="0 0 320 650">
        <defs>
          {/* Body gradient */}
          <linearGradient id="rktBodyI3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e8e4dc" />
            <stop offset="30%" stopColor="#faf8f5" />
            <stop offset="70%" stopColor="#f0ece5" />
            <stop offset="100%" stopColor="#d8d4cc" />
          </linearGradient>
          {/* Nose gradient */}
          <radialGradient id="rktNoseI3" cx="50%" cy="30%">
            <stop offset="0%" stopColor={ACCENT} />
            <stop offset="60%" stopColor="#b83025" />
            <stop offset="100%" stopColor="#8a2018" />
          </radialGradient>
          {/* Exhaust gradient */}
          <radialGradient id="rktExhI3" cx="50%" cy="0%">
            <stop offset="0%" stopColor="#ff9944" />
            <stop offset="40%" stopColor="#ff6622" />
            <stop offset="80%" stopColor="#cc3300" />
            <stop offset="100%" stopColor="rgba(200,50,0,0)" />
          </radialGradient>
          {/* Window gradient */}
          <radialGradient id="rktWinI3" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#88ccff" />
            <stop offset="50%" stopColor="#4488cc" />
            <stop offset="100%" stopColor="#225588" />
          </radialGradient>
          <filter id="rktShadI3">
            <feDropShadow
              dx="3"
              dy="8"
              stdDeviation="12"
              floodColor="#000"
              floodOpacity="0.1"
            />
          </filter>
        </defs>

        {/* Layer 1: Exhaust flame */}
        <path
          d={`M130 ${510 + Math.sin(frame * 0.3) * 5} C135 560, 120 600, 140 ${640 + Math.sin(frame * 0.5) * 10}
             C150 620, 160 650, 160 ${640 + Math.cos(frame * 0.4) * 8}
             C160 650, 170 620, 180 ${640 + Math.sin(frame * 0.6) * 10}
             C200 600, 185 560, 190 ${510 + Math.sin(frame * 0.3) * 5}`}
          fill="url(#rktExhI3)"
          opacity={0.7 + Math.sin(frame * 0.4) * 0.15}
        />
        {/* Inner flame */}
        <path
          d={`M145 510 C148 540, 142 565, 152 ${590 + Math.sin(frame * 0.7) * 6}
             C156 580, 164 580, 168 ${590 + Math.cos(frame * 0.7) * 6}
             C178 565, 172 540, 175 510`}
          fill="#ffcc44"
          opacity={0.6 + Math.sin(frame * 0.5) * 0.2}
        />

        {/* Layer 2: Fins (behind body) */}
        {/* Left fin */}
        <path
          d="M100 420 C85 440, 60 470, 50 510 C55 505, 70 485, 90 475 L120 460 Z"
          fill={ACCENT}
          opacity={0.85}
        />
        <path
          d="M100 420 C95 435, 80 455, 70 480"
          fill="none"
          stroke="#8a2018"
          strokeWidth={1}
          opacity={0.5}
        />
        {/* Right fin */}
        <path
          d="M220 420 C235 440, 260 470, 270 510 C265 505, 250 485, 230 475 L200 460 Z"
          fill={ACCENT}
          opacity={0.85}
        />
        <path
          d="M220 420 C225 435, 240 455, 250 480"
          fill="none"
          stroke="#8a2018"
          strokeWidth={1}
          opacity={0.5}
        />

        {/* Layer 3: Main body (fuselage) */}
        <path
          d="M160 20 C145 20, 118 50, 108 90
             C98 130, 92 180, 90 230
             C88 280, 88 340, 92 390
             C96 430, 100 460, 110 500
             L115 510 L205 510 L210 500
             C220 460, 224 430, 228 390
             C232 340, 232 280, 230 230
             C228 180, 222 130, 212 90
             C202 50, 175 20, 160 20 Z"
          fill="url(#rktBodyI3)"
          filter="url(#rktShadI3)"
        />

        {/* Body panel lines */}
        <path
          d="M110 300 L210 300"
          stroke="#c8c4bc"
          strokeWidth={0.8}
          opacity={0.5}
        />
        <path
          d="M108 350 L212 350"
          stroke="#c8c4bc"
          strokeWidth={0.8}
          opacity={0.5}
        />
        <path
          d="M112 430 L208 430"
          stroke="#c8c4bc"
          strokeWidth={0.6}
          opacity={0.4}
        />

        {/* Rivet dots */}
        {[110, 140, 180, 210].map((rx) => (
          <circle
            key={rx}
            cx={rx}
            cy={305}
            r={2}
            fill="#b8b4ac"
            opacity={0.4}
          />
        ))}

        {/* Nose cone */}
        <path
          d="M160 20 C145 20, 120 50, 110 85
             L160 45 L210 85
             C200 50, 175 20, 160 20 Z"
          fill="url(#rktNoseI3)"
        />
        {/* Nose highlight */}
        <path
          d="M155 28 C148 32, 130 55, 125 75"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Window porthole */}
        <circle
          cx="160"
          cy="200"
          r="32"
          fill="url(#rktWinI3)"
          stroke="#b8b4ac"
          strokeWidth={3}
        />
        {/* Window highlight */}
        <path
          d="M145 188 C148 182, 158 180, 165 183"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Inner ring */}
        <circle
          cx="160"
          cy="200"
          r="25"
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={1}
        />

        {/* Nozzle */}
        <path
          d="M120 500 L115 510 L120 515 L200 515 L205 510 L200 500"
          fill="#888"
          stroke="#666"
          strokeWidth={1}
        />

        {/* Body highlight (rim light) */}
        <path
          d="M108 90 C98 130, 92 180, 90 230
             C88 280, 88 340, 92 390"
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={2}
        />
      </svg>
    </div>
  );
};

// ─── TELESCOPE (S2 hero) ────────────────────────────────────────────────────
const HeroTelescope: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const sway = noise2D("d3tel", frame * 0.01, 0) * 2;

  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 175,
        top: 200,
        transform: `scale(${scale}) rotate(${sway}deg)`,
        opacity: op,
        transformOrigin: "center bottom",
      }}
    >
      <svg width={350} height={650} viewBox="0 0 350 650">
        <defs>
          <linearGradient id="telBarI3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8B6914" />
            <stop offset="25%" stopColor="#C8961E" />
            <stop offset="50%" stopColor="#E8B832" />
            <stop offset="75%" stopColor="#C8961E" />
            <stop offset="100%" stopColor="#8B6914" />
          </linearGradient>
          <linearGradient id="telDarkI3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5a4310" />
            <stop offset="50%" stopColor="#7a5c18" />
            <stop offset="100%" stopColor="#5a4310" />
          </linearGradient>
          <radialGradient id="telLensI3" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#aaddff" />
            <stop offset="40%" stopColor="#6699cc" />
            <stop offset="80%" stopColor="#334466" />
            <stop offset="100%" stopColor="#1a2233" />
          </radialGradient>
          <linearGradient id="telLegI3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6a5520" />
            <stop offset="50%" stopColor="#8a7030" />
            <stop offset="100%" stopColor="#6a5520" />
          </linearGradient>
          <filter id="telShadI3">
            <feDropShadow
              dx="4"
              dy="10"
              stdDeviation="14"
              floodColor="#000"
              floodOpacity="0.1"
            />
          </filter>
        </defs>

        {/* Layer 1: Tripod legs */}
        {/* Left leg */}
        <path
          d="M130 380 L50 630 L60 635 L140 395"
          fill="url(#telLegI3)"
          stroke="#5a4510"
          strokeWidth={1}
        />
        {/* Right leg */}
        <path
          d="M220 380 L300 630 L290 635 L210 395"
          fill="url(#telLegI3)"
          stroke="#5a4510"
          strokeWidth={1}
        />
        {/* Back leg (center) */}
        <path
          d="M175 390 L175 625 L185 625 L185 390"
          fill="url(#telLegI3)"
          stroke="#5a4510"
          strokeWidth={1}
        />
        {/* Leg feet caps */}
        <ellipse cx="55" cy="633" rx="12" ry="4" fill="#4a3a12" />
        <ellipse cx="295" cy="633" rx="12" ry="4" fill="#4a3a12" />
        <ellipse cx="180" cy="626" rx="10" ry="3" fill="#4a3a12" />

        {/* Cross brace */}
        <path
          d="M80 530 L270 530"
          fill="none"
          stroke="#7a6020"
          strokeWidth={3}
          opacity={0.6}
        />

        {/* Layer 2: Main barrel */}
        <g filter="url(#telShadI3)">
          {/* Barrel body — tilted upward */}
          <path
            d="M85 320 L80 310 C78 290, 80 260, 85 230
               L95 120 C100 80, 120 50, 140 35
               L155 28 L195 28 L210 35
               C230 50, 250 80, 255 120
               L265 230 C270 260, 272 290, 270 310
               L265 320 Z"
            fill="url(#telBarI3)"
          />

          {/* Barrel rings (detail bands) */}
          <ellipse
            cx="175"
            cy="100"
            rx="55"
            ry="12"
            fill="none"
            stroke="#9a7818"
            strokeWidth={2}
            opacity={0.6}
          />
          <ellipse
            cx="175"
            cy="180"
            rx="70"
            ry="14"
            fill="url(#telDarkI3)"
            opacity={0.5}
          />
          <ellipse
            cx="175"
            cy="260"
            rx="80"
            ry="14"
            fill="url(#telDarkI3)"
            opacity={0.5}
          />
          <ellipse
            cx="175"
            cy="315"
            rx="90"
            ry="10"
            fill="url(#telDarkI3)"
            opacity={0.4}
          />

          {/* Barrel highlight (rim light left) */}
          <path
            d="M95 120 C100 80, 115 55, 135 40"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>

        {/* Layer 3: Lens (front) */}
        <ellipse
          cx="175"
          cy="32"
          rx="40"
          ry="16"
          fill="url(#telLensI3)"
          stroke="#8B6914"
          strokeWidth={3}
        />
        {/* Lens reflection */}
        <path
          d="M160 25 C165 22, 180 21, 188 24"
          fill="none"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Eyepiece (back) */}
        <rect
          x="155"
          y="316"
          width="40"
          height="30"
          rx="4"
          fill="url(#telDarkI3)"
          stroke="#5a4310"
          strokeWidth={1}
        />
        <circle
          cx="175"
          cy="348"
          r="14"
          fill="#334"
          stroke="#5a4310"
          strokeWidth={2}
        />

        {/* Pivot mount */}
        <circle
          cx="175"
          cy="385"
          r="12"
          fill="#6a5520"
          stroke="#4a3a12"
          strokeWidth={2}
        />
        <circle cx="175" cy="385" r="5" fill="#4a3a12" />

        {/* Decoration screws */}
        {[115, 145, 205, 235].map((sx) => (
          <circle
            key={sx}
            cx={sx}
            cy={260}
            r={2.5}
            fill="#9a7818"
            opacity={0.5}
          />
        ))}
      </svg>
    </div>
  );
};

// ─── BURNING MONEY (S3 hero) ────────────────────────────────────────────────
const HeroBurningMoney: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const flutter = noise2D("d3burn", frame * 0.02, 0) * 3;

  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 170,
        top: 180,
        transform: `scale(${scale}) rotate(${flutter}deg)`,
        opacity: op,
        transformOrigin: "center center",
      }}
    >
      <svg width={340} height={680} viewBox="0 0 340 680">
        <defs>
          <linearGradient id="billI3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#88a060" />
            <stop offset="30%" stopColor="#6d8a48" />
            <stop offset="70%" stopColor="#5a7838" />
            <stop offset="100%" stopColor="#3d5525" />
          </linearGradient>
          <linearGradient id="billBorderI3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4a6830" />
            <stop offset="50%" stopColor="#6d8a48" />
            <stop offset="100%" stopColor="#4a6830" />
          </linearGradient>
          <radialGradient id="flameI3" cx="50%" cy="80%">
            <stop offset="0%" stopColor="#ffee66" />
            <stop offset="30%" stopColor="#ffaa22" />
            <stop offset="70%" stopColor="#ee4400" />
            <stop offset="100%" stopColor="rgba(180,30,0,0)" />
          </radialGradient>
          <radialGradient id="flameInnerI3" cx="50%" cy="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#ffee88" />
            <stop offset="60%" stopColor="#ffaa33" />
            <stop offset="100%" stopColor="rgba(255,170,50,0)" />
          </radialGradient>
          <radialGradient id="smokeI3" cx="50%" cy="90%">
            <stop offset="0%" stopColor="rgba(80,70,60,0.3)" />
            <stop offset="100%" stopColor="rgba(80,70,60,0)" />
          </radialGradient>
          <filter id="burnShadI3">
            <feDropShadow
              dx="3"
              dy="8"
              stdDeviation="14"
              floodColor="#000"
              floodOpacity="0.1"
            />
          </filter>
          <filter id="burnGlowI3">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Layer 1: Smoke wisps */}
        {[0, 1, 2].map((i) => {
          const sx = 140 + i * 30 + noise2D(`d3sm${i}`, frame * 0.03, i) * 20;
          const sy =
            80 - frame * 1.5 * (0.8 + i * 0.2) + noise2D(`d3smy${i}`, frame * 0.02, i) * 15;
          const smokeOp = interpolate(
            frame,
            [delay + 10, delay + 30],
            [0, 0.25],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          return (
            <ellipse
              key={i}
              cx={sx}
              cy={Math.max(sy, -50)}
              rx={25 + i * 8}
              ry={15 + i * 5}
              fill="url(#smokeI3)"
              opacity={smokeOp * (1 - i * 0.2)}
            />
          );
        })}

        {/* Layer 2: Dollar bill body */}
        <g filter="url(#burnShadI3)">
          {/* Bill shape with charred top edge */}
          <path
            d={`M60 ${180 + Math.sin(frame * 0.15) * 3}
               C65 ${175 + Math.sin(frame * 0.2) * 4}, 80 ${170 + Math.cos(frame * 0.18) * 5}, 95 ${178 + Math.sin(frame * 0.22) * 3}
               C110 ${172 + Math.cos(frame * 0.2) * 4}, 130 ${168 + Math.sin(frame * 0.17) * 5}, 150 ${175 + Math.cos(frame * 0.19) * 3}
               C170 ${170 + Math.sin(frame * 0.21) * 4}, 195 ${172 + Math.cos(frame * 0.16) * 5}, 210 ${178 + Math.sin(frame * 0.23) * 3}
               C230 ${173 + Math.cos(frame * 0.18) * 4}, 255 ${170 + Math.sin(frame * 0.2) * 4}, 280 ${180 + Math.cos(frame * 0.15) * 3}
               L280 530 L60 530 Z`}
            fill="url(#billI3)"
          />

          {/* Bill border */}
          <rect
            x="70"
            y="210"
            width="200"
            height="310"
            rx="4"
            fill="none"
            stroke="url(#billBorderI3)"
            strokeWidth={2}
            opacity={0.5}
          />

          {/* Dollar sign */}
          <text
            x="170"
            y="400"
            textAnchor="middle"
            fontFamily={inter}
            fontSize={120}
            fontWeight={900}
            fill="#4a6830"
            opacity={0.4}
          >
            $
          </text>

          {/* Fine detail lines */}
          <path
            d="M80 250 L260 250"
            stroke="#4a6830"
            strokeWidth={0.5}
            opacity={0.3}
          />
          <path
            d="M80 480 L260 480"
            stroke="#4a6830"
            strokeWidth={0.5}
            opacity={0.3}
          />
          {/* Cross-hatching texture */}
          {Array.from({ length: 8 }, (_, i) => (
            <line
              key={`hatch${i}`}
              x1={80 + i * 25}
              y1={260}
              x2={80 + i * 25 + 15}
              y2={475}
              stroke="#4a6830"
              strokeWidth={0.3}
              opacity={0.15}
            />
          ))}

          {/* Circular emblem */}
          <circle
            cx="170"
            cy="350"
            r="50"
            fill="none"
            stroke="#4a6830"
            strokeWidth={1.5}
            opacity={0.3}
          />
          <circle
            cx="170"
            cy="350"
            r="42"
            fill="none"
            stroke="#4a6830"
            strokeWidth={0.7}
            opacity={0.2}
          />

          {/* Charred edge (top) */}
          <path
            d={`M60 ${185 + Math.sin(frame * 0.15) * 3}
               C70 195, 85 190, 100 198
               C115 192, 135 200, 155 195
               C175 202, 200 194, 220 200
               C240 195, 260 200, 280 ${185 + Math.cos(frame * 0.15) * 3}
               L280 ${180 + Math.cos(frame * 0.15) * 3}
               C255 ${170 + Math.sin(frame * 0.2) * 4}, 230 ${173 + Math.cos(frame * 0.18) * 4}, 210 ${178 + Math.sin(frame * 0.23) * 3}
               C195 ${172 + Math.cos(frame * 0.16) * 5}, 170 ${170 + Math.sin(frame * 0.21) * 4}, 150 ${175 + Math.cos(frame * 0.19) * 3}
               C130 ${168 + Math.sin(frame * 0.17) * 5}, 110 ${172 + Math.cos(frame * 0.2) * 4}, 95 ${178 + Math.sin(frame * 0.22) * 3}
               C80 ${170 + Math.cos(frame * 0.18) * 5}, 65 ${175 + Math.sin(frame * 0.2) * 4}, 60 ${180 + Math.sin(frame * 0.15) * 3} Z`}
            fill="#2a1a08"
            opacity={0.7}
          />
        </g>

        {/* Layer 3: Flames */}
        {/* Main flame */}
        <path
          d={`M90 ${185 + Math.sin(frame * 0.15) * 3}
             C95 ${140 + Math.sin(frame * 0.4) * 15}, 110 ${100 + Math.cos(frame * 0.35) * 20}, 130 ${80 + Math.sin(frame * 0.5) * 25}
             C140 ${60 + Math.cos(frame * 0.45) * 15}, 155 ${40 + Math.sin(frame * 0.55) * 20}, 170 ${30 + Math.cos(frame * 0.4) * 15}
             C185 ${40 + Math.sin(frame * 0.5) * 18}, 200 ${55 + Math.cos(frame * 0.42) * 22}, 210 ${80 + Math.sin(frame * 0.48) * 20}
             C225 ${95 + Math.cos(frame * 0.38) * 18}, 240 ${130 + Math.sin(frame * 0.44) * 15}, 250 ${185 + Math.cos(frame * 0.15) * 3}`}
          fill="url(#flameI3)"
          opacity={0.85}
        />

        {/* Inner bright flame */}
        <path
          d={`M120 ${180 + Math.sin(frame * 0.15) * 3}
             C125 ${145 + Math.sin(frame * 0.5) * 12}, 140 ${110 + Math.cos(frame * 0.45) * 18}, 155 ${90 + Math.sin(frame * 0.55) * 15}
             C165 ${80 + Math.cos(frame * 0.5) * 12}, 175 ${85 + Math.sin(frame * 0.48) * 15}, 185 ${95 + Math.cos(frame * 0.42) * 18}
             C200 ${120 + Math.sin(frame * 0.44) * 12}, 210 ${150 + Math.cos(frame * 0.38) * 10}, 220 ${180 + Math.cos(frame * 0.15) * 3}`}
          fill="url(#flameInnerI3)"
          opacity={0.6}
        />

        {/* Flame glow */}
        <ellipse
          cx="170"
          cy={150 + Math.sin(frame * 0.3) * 10}
          rx="80"
          ry="60"
          fill="url(#flameI3)"
          filter="url(#burnGlowI3)"
          opacity={0.25 + Math.sin(frame * 0.2) * 0.08}
        />

        {/* Ember particles */}
        {[0, 1, 2, 3, 4].map((i) => {
          const ex =
            130 + i * 22 + noise2D(`d3em${i}`, frame * 0.05, i) * 20;
          const ey =
            160 -
            ((frame - delay) * (1 + i * 0.3)) % 120 +
            noise2D(`d3emy${i}`, frame * 0.04, i) * 10;
          const eOp =
            ey > 60 && ey < 180 ? 0.6 + random(`d3eo${i}`) * 0.3 : 0;
          return (
            <circle
              key={i}
              cx={ex}
              cy={ey}
              r={1.5 + random(`d3es${i}`) * 1.5}
              fill="#ffaa22"
              opacity={eOp}
            />
          );
        })}

        {/* Ash flakes */}
        {[0, 1, 2].map((i) => {
          const ax =
            100 + i * 50 + noise2D(`d3ash${i}`, frame * 0.02, i) * 30;
          const ay =
            190 + ((frame - delay) * (0.5 + i * 0.2)) % 200;
          return (
            <ellipse
              key={`ash${i}`}
              cx={ax}
              cy={ay}
              rx={4 + i * 2}
              ry={2 + i}
              fill="#3a2a15"
              opacity={0.15}
              transform={`rotate(${frame * 2 + i * 45}, ${ax}, ${ay})`}
            />
          );
        })}
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: fast, stiffness 120)
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit
  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.96]);

  const cam = useCamera(frame, "d3s1");

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* BG */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: BG,
        }}
      />

      {/* Z0 — deep bg: oversized letters + ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="FAIL"
          f={fl}
          s="d3g1"
          fs={400}
          x={-60}
          y={300}
          c="rgba(26,26,26,0.06)"
          fontFamily={inter}
        />
      </div>

      {/* Z1 — grid + torn note + shadows */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <GridPaper />
        <LeafShadows seed="d3s1" frame={fl} />
        <TornNote frame={fl} delay={4} />
      </div>

      {/* Z2 — hero rocket + props */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroRocket frame={fl} delay={2} />

        {/* Red thumbtacks */}
        <Thumbtack x={350} y={200} />
        <Thumbtack x={750} y={300} />

        {/* Red string */}
        <RedString
          x1={350}
          y1={200}
          x2={750}
          y2={300}
          frame={fl}
          delay={6}
          seed="d3s1"
        />

        {/* Props */}
        <PropPen x={820} y={150} frame={fl} delay={8} />
        <PropClip x={200} y={1550} frame={fl} delay={10} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Line 1 */}
        <div style={{ position: "absolute", left: 180, top: 1100 }}>
          <CharStagger
            text="MOST STARTUPS"
            delay={4}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={PRIMARY}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* Line 2 with accent */}
        <div style={{ position: "absolute", left: 180, top: 1200 }}>
          {(() => {
            const tP = sp(fl, 10, FPS, SPRINGS.snappy);
            return (
              <div
                style={{
                  fontFamily: playfairIt,
                  fontSize: 56,
                  fontStyle: "italic",
                  color: MUTED,
                  opacity: interpolate(tP, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(tP, [0, 1], [30, 0])}px)`,
                }}
              >
                die in year one.
              </div>
            );
          })()}
        </div>
        {/* Chromatic accent word */}
        <div style={{ position: "absolute", left: 180, top: 1310 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [14, 20, 28], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            {(() => {
              const aP = sp(fl, 14, FPS, SPRINGS.elastic);
              return (
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 40,
                    fontWeight: 900,
                    color: ACCENT,
                    letterSpacing: "0.15em",
                    opacity: interpolate(aP, [0, 0.2], [0, 1], {
                      extrapolateRight: "clamp",
                    }),
                    transform: `scale(${interpolate(aP, [0, 1], [1.5, 1])})`,
                    display: "inline-block",
                    transformOrigin: "left center",
                  }}
                >
                  YEAR ONE
                </span>
              );
            })()}
          </ChromaticAberration>
        </div>

        {/* Lower decoration — progress line */}
        {(() => {
          const ldP = interpolate(fl, [16, 28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div
              style={{
                position: "absolute",
                left: 180,
                bottom: 200,
                right: 180,
                opacity: ldP,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: 1.5,
                  backgroundColor: PRIMARY,
                  opacity: 0.12,
                  borderRadius: 1,
                }}
              >
                <div
                  style={{
                    width: `${ldP * 40}%`,
                    height: "100%",
                    backgroundColor: ACCENT,
                    opacity: 0.5,
                    borderRadius: 1,
                  }}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(26,26,26,0.04)" sd="d3bk1" />
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="d3dt1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44;
  const E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.96]);

  const cam = useCamera(frame, "d3s2");

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundColor: BG }} />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="ZERO"
          f={fl}
          s="d3g2"
          fs={380}
          x={40}
          y={400}
          c="rgba(26,26,26,0.06)"
          fontFamily={inter}
        />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <GridPaper />
        <LeafShadows seed="d3s2" frame={fl} />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroTelescope frame={fl} delay={2} />

        <Thumbtack x={280} y={160} />
        <Thumbtack x={800} y={250} />
        <RedString
          x1={280}
          y1={160}
          x2={800}
          y2={250}
          frame={fl}
          delay={6}
          seed="d3s2"
        />

        <PropTape x={720} y={1480} frame={fl} delay={10} rotation={-8} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1150 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 14, 22], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="NO MARKET"
              delay={4}
              fontSize={80}
              fontWeight={900}
              fontFamily={inter}
              color={PRIMARY}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 1270 }}>
          {(() => {
            const tP = sp(fl, 10, FPS, SPRINGS.snappy);
            return (
              <div
                style={{
                  fontFamily: playfairIt,
                  fontSize: 52,
                  fontStyle: "italic",
                  color: MUTED,
                  opacity: interpolate(tP, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(tP, [0, 1], [30, 0])}px)`,
                }}
              >
                just assumptions.
              </div>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 1370 }}>
          {(() => {
            const aP = sp(fl, 14, FPS, SPRINGS.elastic);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 36,
                  fontWeight: 900,
                  color: ACCENT,
                  letterSpacing: "0.15em",
                  opacity: interpolate(aP, [0, 0.2], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  display: "inline-block",
                }}
              >
                REASON #1
              </span>
            );
          })()}
        </div>

        {/* Lower decoration */}
        {(() => {
          const ldP = interpolate(fl, [16, 28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div
              style={{
                position: "absolute",
                left: 180,
                bottom: 200,
                right: 180,
                opacity: ldP,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: i === 1 ? 8 : 5,
                      height: i === 1 ? 8 : 5,
                      borderRadius: "50%",
                      backgroundColor: i === 1 ? ACCENT : PRIMARY,
                      opacity: i === 1 ? 0.6 : 0.15,
                    }}
                  />
                ))}
                <div
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: PRIMARY,
                    opacity: 0.1,
                    margin: "0 12px",
                  }}
                />
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 14,
                    color: MUTED,
                    opacity: 0.4,
                  }}
                >
                  1/2
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(26,26,26,0.04)" sd="d3bk2" />
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="d3dt2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const cam = useCamera(frame, "d3s3");

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundColor: BG }} />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="BURN"
          f={fl}
          s="d3g3"
          fs={420}
          x={-40}
          y={350}
          c="rgba(26,26,26,0.06)"
          fontFamily={inter}
        />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <GridPaper />
        <LeafShadows seed="d3s3" frame={fl} />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeroBurningMoney frame={fl} delay={2} />

        <Thumbtack x={320} y={180} />
        <Thumbtack x={770} y={280} />
        <RedString
          x1={320}
          y1={180}
          x2={770}
          y2={280}
          frame={fl}
          delay={6}
          seed="d3s3"
        />

        <PropClip x={180} y={120} frame={fl} delay={10} rotation={-20} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1150 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 14, 22], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="BURNED CASH"
              delay={4}
              fontSize={78}
              fontWeight={900}
              fontFamily={inter}
              color={PRIMARY}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 1270 }}>
          {(() => {
            const tP = sp(fl, 10, FPS, SPRINGS.snappy);
            return (
              <div
                style={{
                  fontFamily: playfairIt,
                  fontSize: 56,
                  fontStyle: "italic",
                  color: MUTED,
                  opacity: interpolate(tP, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(tP, [0, 1], [30, 0])}px)`,
                }}
              >
                too fast.
              </div>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 1370 }}>
          {(() => {
            const aP = sp(fl, 14, FPS, SPRINGS.elastic);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 36,
                  fontWeight: 900,
                  color: ACCENT,
                  letterSpacing: "0.15em",
                  opacity: interpolate(aP, [0, 0.2], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  display: "inline-block",
                }}
              >
                REASON #2
              </span>
            );
          })()}
        </div>

        {/* Lower decoration */}
        {(() => {
          const ldP = interpolate(fl, [16, 28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div
              style={{
                position: "absolute",
                left: 180,
                bottom: 200,
                right: 180,
                opacity: ldP,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: i <= 2 ? 8 : 5,
                      height: i <= 2 ? 8 : 5,
                      borderRadius: "50%",
                      backgroundColor: i <= 2 ? ACCENT : PRIMARY,
                      opacity: i <= 2 ? 0.6 : 0.15,
                    }}
                  />
                ))}
                <div
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: PRIMARY,
                    opacity: 0.1,
                    margin: "0 12px",
                  }}
                />
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 14,
                    color: MUTED,
                    opacity: 0.4,
                  }}
                >
                  2/2
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(26,26,26,0.04)" sd="d3bk3" />
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="d3dt3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter3: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        overflow: "hidden",
      }}
    >
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread — failure reason counter (top-right, visible from S2) */}
      <div style={{ position: "absolute", right: 80, top: 100, zIndex: 15 }}>
        {(() => {
          const reason = frame < 44 ? 0 : frame < 92 ? 1 : 2;
          if (!reason) return null;
          const tP = sp(
            frame,
            reason === 1 ? 48 : 96,
            FPS,
            SPRINGS.snappy,
          );
          return (
            <div
              style={{
                fontFamily: inter,
                fontWeight: 900,
                fontSize: 32,
                color: ACCENT,
                opacity: interpolate(tP, [0, 0.3], [0, 0.7], {
                  extrapolateRight: "clamp",
                }),
                filter: `drop-shadow(0 1px 3px rgba(0,0,0,0.1))`,
              }}
            >
              {reason}/2
            </div>
          );
        })()}
      </div>

      {/* Global effects (BIBLE: always) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], {
          extrapolateRight: "clamp",
        })}
        color="#f5e6d0"
      />
      <ScanLineFlash
        progress={interpolate(frame, [44, 50], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [92, 98], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(20,18,14,0.4)" />
    </AbsoluteFill>
  );
};
