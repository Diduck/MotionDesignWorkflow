/**
 * VtIter1AiJobs — "AI is replacing your job" (velvet-throne template)
 * Iteration 1: Baseline test of velvet-throne workflow
 * 6 seconds / 144 frames @ 24fps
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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

// ─── PALETTE (velvet-throne) ────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG SILHOUETTE: Throne Figure ──────────────────────────────────────────
const ThroneFigure: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;

  return (
    <svg viewBox="0 0 450 600" width={w} height={h}>
      <defs>
        <filter id="vt1-sil-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={HIGHLIGHT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={HIGHLIGHT} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Throne / armchair */}
      <path
        d="M100 280 L80 260 L70 200 L80 150 L100 130 L110 200 L110 380 L100 420 L100 500
           L130 520 L320 520 L350 500 L350 420 L340 380 L340 200 L350 130 L370 150
           L380 200 L370 260 L350 280 L350 400 L100 400 Z"
        fill={ACCENT}
        opacity={0.6}
      />
      {/* Throne armrests */}
      <rect x="70" y="260" width="50" height="20" rx="5" fill={ACCENT} opacity={0.5} />
      <rect x="330" y="260" width="50" height="20" rx="5" fill={ACCENT} opacity={0.5} />

      {/* Pedestal steps */}
      <rect x="60" y="520" width="330" height="20" rx="2" fill={SECONDARY} opacity={0.7} />
      <rect x="80" y="500" width="290" height="20" rx="2" fill={ACCENT} opacity={0.5} />
      <rect x="100" y="480" width="250" height="20" rx="2" fill={SECONDARY} opacity={0.6} />

      {/* Body — seated figure, legs crossed */}
      <path
        d="M225 120
           C185 120, 140 145, 125 180
           L115 240 L120 300 L140 340 L160 380 L180 410
           L200 420 L225 425 L250 420 L270 410
           L290 380 L310 340 L330 300 L335 240
           L325 180 C310 145, 265 120, 225 120Z"
        fill={SILHOUETTE}
      />
      {/* Head */}
      <ellipse cx="225" cy="85" rx="40" ry="45" fill={SILHOUETTE} />
      {/* Suit collar / lapels */}
      <path d="M200 155 L225 195 L250 155" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow + 0.2} />
      <path d="M200 155 L185 185 L205 210" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
      <path d="M250 155 L265 185 L245 210" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
      {/* Tie */}
      <path d="M225 160 L220 200 L225 220 L230 200 Z" fill={ACCENT} opacity="0.4" />
      {/* Arms resting on armrests */}
      <path d="M140 240 L120 260 L130 265" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      <path d="M310 240 L330 260 L320 265" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      {/* Crossed legs */}
      <path d="M200 420 L230 450 L260 480 L290 510" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.7} />
      <path d="M250 420 L220 460 L190 500 L170 510" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.7} />

      {/* Edge outline glow */}
      <path
        d="M225 120 C185 120, 140 145, 125 180 L115 240 L120 300 L140 340 L160 380 L180 410 L200 420 L225 425 L250 420 L270 410 L290 380 L310 340 L330 300 L335 240 L325 180 C310 145, 265 120, 225 120Z"
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth="1.5"
        opacity={edgeGlow}
        filter="url(#vt1-sil-glow)"
      />
    </svg>
  );
};

// ─── SVG SILHOUETTE: Thinker on Gear ────────────────────────────────────────
const ThinkerFigure: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const edgeGlow = 0.3 + Math.sin(frame * 0.07) * 0.05;
  const gearRot = frame * 0.3;

  return (
    <svg viewBox="0 0 420 500" width={w} height={h}>
      <defs>
        <filter id="vt1-thinker-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HIGHLIGHT} floodOpacity="0.15" />
        </filter>
      </defs>

      {/* Gear cog (background) */}
      <g transform={`rotate(${gearRot} 210 350)`}>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const innerR = 80;
          const outerR = 110;
          const x1 = 210 + innerR * Math.cos(angle);
          const y1 = 350 + innerR * Math.sin(angle);
          const x2 = 210 + outerR * Math.cos(angle);
          const y2 = 350 + outerR * Math.sin(angle);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={BG_LIGHT} strokeWidth="18" strokeLinecap="round" opacity="0.3" />
          );
        })}
        <circle cx="210" cy="350" r="80" fill="none" stroke={BG_LIGHT} strokeWidth="20" opacity="0.25" />
        <circle cx="210" cy="350" r="30" fill={BG_MID} opacity="0.4" />
      </g>

      {/* Figure — Thinker pose */}
      <path
        d="M210 100
           C175 100, 140 125, 130 160
           L125 220 L135 270 L145 300
           L155 320 L160 350 L180 370
           L200 380 L210 385 L220 380
           L240 370 L260 350 L265 320
           L275 300 L285 270 L295 220
           L290 160 C280 125, 245 100, 210 100Z"
        fill={SILHOUETTE}
      />
      {/* Head resting on hand (Thinker) */}
      <ellipse cx="210" cy="68" rx="38" ry="42" fill={SILHOUETTE} />
      {/* Chin-on-hand gesture */}
      <path d="M230 95 L250 110 L260 105 L255 95" fill={SILHOUETTE} />
      <path d="M250 110 L260 105" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />

      {/* Edge glow */}
      <path
        d="M210 100 C175 100, 140 125, 130 160 L125 220 L135 270 L145 300 L155 320 L160 350 L180 370 L200 380 L210 385 L220 380 L240 370 L260 350 L265 320 L275 300 L285 270 L295 220 L290 160 C280 125, 245 100, 210 100Z"
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth="1.5"
        opacity={edgeGlow}
        filter="url(#vt1-thinker-glow)"
      />
    </svg>
  );
};

// ─── SVG SILHOUETTE: Desk Worker ────────────────────────────────────────────
const DeskWorker: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;
  const typingBob = Math.sin(frame * 0.3) * 2;

  return (
    <svg viewBox="0 0 500 550" width={w} height={h}>
      <defs>
        <filter id="vt1-desk-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HIGHLIGHT} floodOpacity="0.15" />
        </filter>
      </defs>

      {/* Desk */}
      <rect x="80" y="360" width="380" height="12" rx="3" fill={SILHOUETTE} />
      <rect x="120" y="372" width="10" height="130" fill={SILHOUETTE} />
      <rect x="410" y="372" width="10" height="130" fill={SILHOUETTE} />

      {/* Monitor */}
      <rect x="120" y="240" width="140" height="110" rx="6" fill={SILHOUETTE} />
      <rect x="175" y="350" width="30" height="15" fill={SILHOUETTE} />
      {/* Screen glow */}
      <rect x="128" y="248" width="124" height="94" rx="3" fill={ACCENT} opacity="0.15" />

      {/* Paper stack */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={290 + i * 2} y={310 - i * 8} width={50} height={6} rx={1}
          fill={i % 2 === 0 ? SECONDARY : HIGHLIGHT} opacity={0.4 + i * 0.05} />
      ))}

      {/* Coffee mug */}
      <rect x="90" y="335" width="20" height="25" rx="3" fill={SILHOUETTE} />
      <path d="M110 340 Q120 345, 110 355" fill="none" stroke={SILHOUETTE} strokeWidth="2" />

      {/* Figure — hunched typing */}
      <g transform={`translate(0, ${typingBob})`}>
        <path
          d="M320 130
             C290 130, 260 150, 250 180
             L245 220 L250 260 L260 300 L275 340
             L290 360 L330 360 L370 340 L380 300
             L385 260 L390 220 L385 180
             C375 150, 350 130, 320 130Z"
          fill={SILHOUETTE}
        />
        {/* Head */}
        <ellipse cx="320" cy="100" rx="35" ry="38" fill={SILHOUETTE} />
        {/* Arms reaching to keyboard */}
        <path d="M260 260 L230 320 L260 360" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
        <path d="M380 260 L400 320 L370 360" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow} />
        {/* Edge glow */}
        <path
          d="M320 130 C290 130, 260 150, 250 180 L245 220 L250 260 L260 300 L275 340 L290 360 L330 360 L370 340 L380 300 L385 260 L390 220 L385 180 C375 150, 350 130, 320 130Z"
          fill="none"
          stroke={HIGHLIGHT}
          strokeWidth="1.5"
          opacity={edgeGlow}
          filter="url(#vt1-desk-glow)"
        />
      </g>

      {/* Chair */}
      <ellipse cx="340" cy="420" rx="60" ry="15" fill={SILHOUETTE} />
      <rect x="335" y="400" width="10" height="100" fill={SILHOUETTE} />
      {/* Chair wheels */}
      <circle cx="310" cy="505" r="8" fill={SILHOUETTE} />
      <circle cx="370" cy="505" r="8" fill={SILHOUETTE} />
    </svg>
  );
};

// ─── CLOCK BACKGROUND ───────────────────────────────────────────────────────
const ClockFace: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const handRot = frame * (2 / FPS) * 6; // 2 deg/s

  return (
    <svg viewBox="0 0 400 400" width={size} height={size} style={{ opacity: 0.35 }}>
      {/* Clock ring */}
      <circle cx="200" cy="200" r="180" fill="none" stroke={HIGHLIGHT} strokeWidth="3" opacity="0.5" />
      {/* Tick marks */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x1 = 200 + 160 * Math.cos(angle);
        const y1 = 200 + 160 * Math.sin(angle);
        const x2 = 200 + 175 * Math.cos(angle);
        const y2 = 200 + 175 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={HIGHLIGHT} strokeWidth="2" />;
      })}
      {/* Hour hand */}
      <line x1="200" y1="200" x2="200" y2="100"
        stroke={HIGHLIGHT} strokeWidth="3" strokeLinecap="round"
        transform={`rotate(${300 + handRot * 0.08} 200 200)`} />
      {/* Minute hand */}
      <line x1="200" y1="200" x2="200" y2="70"
        stroke={HIGHLIGHT} strokeWidth="2" strokeLinecap="round"
        transform={`rotate(${60 + handRot} 200 200)`} />
      {/* Center dot */}
      <circle cx="200" cy="200" r="5" fill={HIGHLIGHT} />
    </svg>
  );
};

// ─── ZIGZAG ARROW ───────────────────────────────────────────────────────────
const ZigzagArrow: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <svg viewBox="0 0 200 300" width={200} height={300}
      style={{ clipPath: `inset(${100 - p * 100}% 0 0 0)`, opacity: p }}>
      <path
        d="M20 280 L60 220 L40 200 L100 140 L80 120 L140 60 L120 40 L180 10"
        fill="none" stroke={BG_LIGHT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      />
      {/* Arrow head */}
      <polygon points="180,10 160,30 170,10" fill={BG_LIGHT} />
    </svg>
  );
};

// ─── FLOOR SHADOW ───────────────────────────────────────────────────────────
const FloorShadow: React.FC = () => (
  <div style={{
    position: "absolute", left: "25%", top: "88%",
    width: "50%", height: "6%",
    borderRadius: "50%",
    backgroundColor: "#12082a",
    opacity: 0.6,
  }} />
);

// ─── THREAD ELEMENT: Circuit Ring ───────────────────────────────────────────
const CircuitRing: React.FC<{ frame: number }> = ({ frame }) => {
  // Morphs: S1 organic circle → S2 angular → S3 fragmented
  const progress = interpolate(frame, [0, 72, 144], [0, 0.5, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ringSize = interpolate(frame, [0, 48, 96, 144], [120, 160, 200, 280], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ringX = interpolate(frame, [0, 48, 96, 144], [750, 700, 650, 540], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ringY = interpolate(frame, [0, 48, 96, 144], [250, 300, 280, 250], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ringOp = interpolate(frame, [0, 8, 130, 144], [0, 0.4, 0.4, 0.15], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Border radius morph: circle → octagon-ish → fragmented
  const borderRadius = interpolate(progress, [0, 0.5, 1], [50, 30, 10]);
  // Rotation
  const rotation = frame * 0.2;
  // Dash pattern for circuit feel
  const dashLength = interpolate(progress, [0, 0.5, 1], [0, 15, 30]);

  return (
    <div style={{
      position: "absolute",
      left: ringX - ringSize / 2,
      top: ringY - ringSize / 2,
      width: ringSize,
      height: ringSize,
      borderRadius: `${borderRadius}%`,
      border: `2px ${dashLength > 5 ? "dashed" : "solid"} ${HIGHLIGHT}`,
      opacity: ringOp,
      transform: `rotate(${rotation}deg)`,
      filter: `drop-shadow(0 0 12px ${HIGHLIGHT}) drop-shadow(0 0 24px rgba(184,160,212,0.3))`,
      zIndex: 15,
    }} />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit (zoom-pan dolly)
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitScale = interpolate(exitP, [0, 1], [1, 2.5]);
  const exitPanX = interpolate(exitP, [0, 1], [0, -400]);
  const exitOp = interpolate(exitP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "vt1c1");

  // Illustration enter: scale-up-fade
  const silP = sp(fl, 2, FPS, SPRINGS.heavy);
  const silScale = interpolate(silP, [0, 1], [0.85, 1]);
  const silOp = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Float during hold
  const floatY = Math.sin(fl * 0.13) * 2;

  // Caption
  const capOp = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capExitOp = interpolate(fl, [END - START - 12, END - START - 4], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const capScale = interpolate(fl, [END - START - 12, END - START - 4], [1, 1.3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX + exitPanX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="AI" f={fl} s="vt1g1" fs={400} x={-50} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — no specific bg element for S1, pedestal is part of hero SVG */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <FloorShadow />
      </div>

      {/* Z2 — hero silhouette */}
      <div style={{
        position: "absolute",
        left: 540 - 225,
        top: 280,
        transform: pxTransform(2, cam, `scale(${silScale}) translateY(${floatY}px)`),
        opacity: silOp,
      }}>
        <ThroneFigure frame={fl} w={450} h={600} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 180,
          top: 1350,
          maxWidth: 720,
          opacity: Math.min(capOp, capExitOp),
          transform: `scale(${capScale})`,
          transformOrigin: "center center",
        }}>
          <CharStagger
            text="AI is replacing"
            delay={4}
            charGap={1}
            fontSize={54}
            fontWeight={700}
            fontFamily={inter}
            color={FG}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
          <div style={{ height: 8 }} />
          <ChromaticAberration intensity={interpolate(fl, [8, 14, 20], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger
              text="your job"
              delay={10}
              charGap={1}
              fontSize={54}
              fontWeight={700}
              fontFamily={inter}
              color={FG}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt1bk1" />
        <Dots f={fl} n={8} c={HIGHLIGHT} sd="vt1dt1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [0.8, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitScale = interpolate(exitP, [0, 1], [1, 2.2]);
  const exitPanX = interpolate(exitP, [0, 1], [0, -300]);
  const exitOp = interpolate(exitP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "vt1c2");

  // Thinker enter
  const figP = sp(fl, 3, FPS, SPRINGS.heavy);
  const figScale = interpolate(figP, [0, 1], [0.7, 1]);
  const figOp = interpolate(figP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Caption
  const capOp = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capExitOp = interpolate(fl, [END - START - 12, END - START - 4], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 45% 62%, #3d1566, #1a0a3d, #0d0520)",
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + exitPanX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="READY?" f={fl} s="vt1g2" fs={250} x={-30} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — zigzag arrow */}
      <div style={{
        position: "absolute", left: 700, top: 350,
        transform: pxTransform(1, cam),
      }}>
        <ZigzagArrow frame={fl} delay={6} />
      </div>

      {/* Z1 — floor shadow */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <FloorShadow />
      </div>

      {/* Z2 — thinker figure */}
      <div style={{
        position: "absolute",
        left: 540 - 210,
        top: 320,
        transform: pxTransform(2, cam, `scale(${figScale})`),
        opacity: figOp,
      }}>
        <ThinkerFigure frame={fl} w={420} h={500} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 180,
          top: 1380,
          maxWidth: 720,
          opacity: Math.min(capOp, capExitOp),
        }}>
          <CharStagger
            text="Are you ready..."
            delay={4}
            charGap={1}
            fontSize={52}
            fontWeight={700}
            fontFamily={inter}
            color={FG}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt1bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [0.8, 1]);

  const cam = useCamera(frame, "vt1c3");

  // Clock enter
  const clockP = sp(fl, 2, FPS, SPRINGS.heavy);
  const clockScale = interpolate(clockP, [0, 1], [0.8, 1]);
  const clockOp = interpolate(clockP, [0, 0.3], [0, 0.35], { extrapolateRight: "clamp" });

  // Desk worker enter
  const deskP = sp(fl, 4, FPS, SPRINGS.heavy);
  const deskY = interpolate(deskP, [0, 1], [60, 0]);
  const deskOp = interpolate(deskP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Caption
  const capOp = interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 55% 48%, #4a1a6b, #2a0845, #1a0530)",
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="OBSOLETE" f={fl} s="vt1g3" fs={200} x={-20} y={480} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — clock */}
      <div style={{
        position: "absolute",
        left: 540 - 250,
        top: 300,
        transform: pxTransform(1, cam, `scale(${clockScale})`),
        opacity: clockOp,
      }}>
        <ClockFace frame={fl} size={500} />
      </div>

      {/* Z1 — floor shadow */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <FloorShadow />
      </div>

      {/* Z2 — desk worker */}
      <div style={{
        position: "absolute",
        left: 540 - 250,
        top: 320,
        transform: pxTransform(2, cam, `translateY(${deskY}px)`),
        opacity: deskOp,
      }}>
        <DeskWorker frame={fl} w={500} h={550} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 180,
          top: 1380,
          maxWidth: 720,
          opacity: capOp,
        }}>
          <ChromaticAberration intensity={interpolate(fl, [10, 16, 22], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger
              text="or already obsolete?"
              delay={6}
              charGap={1}
              fontSize={52}
              fontWeight={700}
              fontFamily={inter}
              color={FG}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt1bk3" />
        <Dots f={fl} n={6} c={HIGHLIGHT} sd="vt1dt3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const VtIter1AiJobs: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 58%, ${BG_MID}, #2a0845, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread element — circuit ring */}
      <CircuitRing frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.15, 0], { extrapolateRight: "clamp" })} color={HIGHLIGHT} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
