/**
 * Iter3Crypto — The Hidden Power of Compound Interest (crypto-narrator template)
 * Iteration 3: Benefits from BIBLE improvements of iterations 1-2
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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash } from "../lib/effects";
import { CharStagger, SplitReveal, CounterRoll, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD_CENTER = "#1a2340";
const PRIMARY_BLUE = "#2196F3";
const ACCENT_GOLD = "#c8a832";
const SURFACE = "#142040";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX_WHITE = "#ffffff";
const SILHOUETTE_FILL = "#1a2a45";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("cX", frame * 0.012, 0) * 10,
  wY: noise2D("cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SILHOUETTE FIGURE (detailed SVG) ───────────────────────────────────────
const SilhouetteFigure: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const eyeGlow = 0.6 + Math.sin(frame * 0.08) * 0.2;
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;

  return (
    <div style={{ width, height, position: "relative" }}>
      <svg viewBox="0 0 450 550" width={width} height={height}>
        {/* Glow aura behind figure */}
        <defs>
          <radialGradient id="aura" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={GLOW} stopOpacity={edgeGlow} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <filter id="sil-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.35" />
            <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.15" />
          </filter>
          <filter id="eye-blur">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* Aura background */}
        <ellipse cx="225" cy="250" rx="220" ry="270" fill="url(#aura)" />

        {/* Body — V-neck suit, detailed shoulders */}
        <path
          d="M225 120 
           C180 120, 120 140, 100 175 
           L75 260 L60 350 L80 380 L100 320 L110 260
           L130 200 L150 175 L170 165 L195 155 L210 150
           L225 148
           L240 150 L255 155 L280 165 L300 175 L320 200
           L340 260 L350 320 L370 380 L390 350 L375 260
           L350 175 C330 140, 270 120, 225 120Z"
          fill={SILHOUETTE_FILL}
        />
        {/* Suit lower body */}
        <path
          d="M110 260 L90 450 L130 520 L170 530 L190 450 L225 460 L260 450 L280 530 L320 530 L360 450 L340 260"
          fill={SILHOUETTE_FILL}
        />
        {/* V-neck collar */}
        <path
          d="M195 155 L225 200 L255 155"
          fill="none"
          stroke="#2a3a5a"
          strokeWidth="2"
        />
        {/* Suit lapels */}
        <path d="M195 155 L180 185 L200 210" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />
        <path d="M255 155 L270 185 L250 210" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />

        {/* Head */}
        <ellipse cx="225" cy="85" rx="42" ry="48" fill={SILHOUETTE_FILL} />
        {/* Flat-top hairline */}
        <path d="M183 65 L267 65 L260 50 L190 50 Z" fill={SILHOUETTE_FILL} />

        {/* Eyes — glowing slits */}
        <ellipse cx="210" cy="82" rx="12" ry="4" fill={TX_WHITE} opacity={eyeGlow} filter="url(#eye-blur)" />
        <ellipse cx="240" cy="82" rx="12" ry="4" fill={TX_WHITE} opacity={eyeGlow} filter="url(#eye-blur)" />

        {/* Edge glow outline */}
        <path
          d="M225 120 C180 120, 120 140, 100 175 L75 260 L60 350 L80 380 L100 320 L110 260 L130 200 L150 175 L170 165 L195 155 L225 148 L255 155 L280 165 L300 175 L320 200 L340 260 L350 320 L370 380 L390 350 L375 260 L350 175 C330 140, 270 120, 225 120Z"
          fill="none"
          stroke={GLOW}
          strokeWidth="1.5"
          opacity={0.4}
          filter="url(#sil-glow)"
        />
      </svg>
    </div>
  );
};

// ─── BLUE GLOBE ─────────────────────────────────────────────────────────────
const BlueGlobe: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const rotY = frame * 0.5;
  const driftY = Math.sin(frame * 0.03) * 5;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0 60%, #0a2050 100%)`,
        boxShadow: `0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`,
        position: "relative",
        transform: `translateY(${driftY}px)`,
        overflow: "hidden",
      }}
    >
      {/* Continent outlines (simplified) */}
      <svg
        viewBox="0 0 400 400"
        width={size}
        height={size}
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${rotY}deg)`,
          opacity: 0.5,
        }}
      >
        {/* Europe/Africa simplified */}
        <path
          d="M200 80 L210 100 L220 95 L230 110 L225 140 L240 160 L235 200 L250 220 L240 260 L230 300 L210 320 L200 310 L190 280 L180 240 L185 200 L175 160 L180 120 Z"
          fill="none"
          stroke={TX_WHITE}
          strokeWidth="2"
          opacity="0.6"
        />
        {/* Americas simplified */}
        <path
          d="M120 100 L130 120 L125 150 L115 180 L120 220 L110 260 L115 300 L130 320 L125 340"
          fill="none"
          stroke={TX_WHITE}
          strokeWidth="1.5"
          opacity="0.4"
        />
      </svg>

      {/* Specular highlight */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "25%",
          width: "30%",
          height: "20%",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
        }}
      />
    </div>
  );
};

// ─── BLUE MASCOT ────────────────────────────────────────────────────────────
const BlueMascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;

  return (
    <div style={{ position: "relative", width: size, height: size * 1.2, transform: `scale(${breathe})` }}>
      {/* Body (half sphere) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: (size - bodySize) / 2,
          width: bodySize,
          height: bodySize * 0.55,
          borderRadius: `${bodySize}px ${bodySize}px 0 0`,
          background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
          boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
        }}
      />
      {/* Head */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: (size - headSize) / 2,
          width: headSize,
          height: headSize,
          borderRadius: "50%",
          background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
          boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
        }}
      >
        {/* Eyes */}
        <div
          style={{
            position: "absolute",
            top: "42%",
            left: "32%",
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: TX_WHITE,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "42%",
            right: "32%",
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: TX_WHITE,
          }}
        />
        {/* Smile */}
        <svg
          style={{ position: "absolute", top: "58%", left: "38%", width: "24%", height: "12%" }}
          viewBox="0 0 20 8"
        >
          <path d="M2 2 Q10 8, 18 2" fill="none" stroke={TX_WHITE} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── GOLD COIN STACK ────────────────────────────────────────────────────────
const CoinStack: React.FC<{
  x: number; y: number; height: number; frame: number; delay: number;
}> = ({ x, y, height, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const growH = interpolate(p, [0, 1], [0, height]);
  const coinCount = Math.floor(growH / 12);

  return (
    <div style={{ position: "absolute", left: x - 30, top: y - growH }}>
      {Array.from({ length: coinCount }, (_, i) => (
        <div
          key={i}
          style={{
            width: 60,
            height: 10,
            borderRadius: "50%",
            background: `linear-gradient(to bottom, #c8a832, #a08520)`,
            marginBottom: 2,
            boxShadow: i === 0 ? `0 -2px 8px rgba(200,168,50,0.3)` : undefined,
          }}
        />
      ))}
    </div>
  );
};

// ─── CHART CARD ─────────────────────────────────────────────────────────────
const ChartCard: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.6, 1]);
  const rotX = interpolate(p, [0, 1], [15, 0]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Curve trace progress
  const traceP = interpolate(frame, [delay + 8, delay + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Hover float
  const floatY = Math.sin(frame * 0.04) * 4;

  return (
    <div
      style={{
        width: 800,
        height: 500,
        borderRadius: 24,
        background: `linear-gradient(135deg, #1a2a50, #2080c0)`,
        transform: `perspective(1000px) rotateX(${rotX}deg) scale(${scale}) translateY(${floatY}px)`,
        opacity: op,
        boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(64,176,255,0.15)`,
        padding: 40,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Exponential curve */}
      <svg width={720} height={350} viewBox="0 0 720 350">
        <path
          d="M20 320 C100 315, 200 310, 300 290 C400 260, 500 180, 600 60 L700 10"
          fill="none"
          stroke={TX_WHITE}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={1200}
          strokeDashoffset={1200 * (1 - traceP)}
        />
        {/* Gradient fill under curve */}
        <path
          d="M20 320 C100 315, 200 310, 300 290 C400 260, 500 180, 600 60 L700 10 L720 10 L720 350 L0 350 Z"
          fill="url(#curveGrad)"
          opacity={traceP * 0.3}
        />
        <defs>
          <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GLOW} stopOpacity="0.4" />
            <stop offset="100%" stopColor={GLOW} stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Reflection below card */}
      <div
        style={{
          position: "absolute",
          bottom: -220,
          left: 0,
          right: 0,
          height: 200,
          background: `linear-gradient(135deg, #1a2a50, #2080c0)`,
          borderRadius: 24,
          transform: "scaleY(-1)",
          opacity: 0.15,
          maskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)",
        }}
      />
    </div>
  );
};

// ─── WORD BY WORD REVEAL ────────────────────────────────────────────────────
const WordByWord: React.FC<{
  words: string[];
  emphasisWords: string[];
  frame: number;
  delay: number;
  x: number;
  y: number;
}> = ({ words, emphasisWords, frame, delay, x, y }) => {
  const wordsPerFrame = 6; // frames per word

  return (
    <div style={{ position: "absolute", left: x, top: y, maxWidth: 800 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0 16px" }}>
        {words.map((word, i) => {
          const wordDelay = delay + i * wordsPerFrame;
          const p = sp(frame, wordDelay, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
          const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const scaleW = interpolate(p, [0, 1], [0.8, 1]);
          const isEmphasis = emphasisWords.some((ew) => word.toLowerCase().includes(ew.toLowerCase()));

          // Gray→white shift for non-emphasis
          const colorShift = interpolate(p, [0.5, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

          return (
            <span
              key={i}
              style={{
                fontFamily: inter,
                fontSize: isEmphasis ? 52 : 40,
                fontWeight: isEmphasis ? 700 : 300,
                color: isEmphasis
                  ? TX_WHITE
                  : `rgb(${136 + colorShift * 119}, ${153 + colorShift * 102}, ${170 + colorShift * 85})`,
                opacity: op,
                transform: `scale(${scaleW})`,
                display: "inline-block",
                lineHeight: 1.3,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ─── LIGHT RAIN (vertical streaks) ──────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number }> = ({ frame, count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`lr-x-${i}`) * 1080;
      const h = 100 + random(`lr-h-${i}`) * 300;
      const speed = 100 + random(`lr-sp-${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`lr-y-${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`lr-o-${i}`) * 0.09;

      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: yPos,
            width: 1,
            height: h,
            background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
          }}
        />
      );
    })}
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Opener: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 56;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.97]);

  const cam = useCamera(frame);

  // Slow push zoom
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Silhouette fade-in
  const silP = sp(fl, 4, FPS, SPRINGS.heavy);
  const silOp = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const silScale = interpolate(silP, [0, 1], [0.9, 1]);

  // Globe entrance
  const globeP = sp(fl, 2, FPS, SPRINGS.heavy);
  const globeOp = interpolate(globeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const globeScale = interpolate(globeP, [0, 1], [0.85, 1]);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * pushZoom * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — deep bg + ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="MONEY" f={fl} s="g1" fs={300} x={-40} y={450} c={`rgba(64,176,255,0.03)`} fontFamily={inter} />
        <LightRain frame={fl} count={8} />
      </div>

      {/* Z1 — globe (partially behind silhouette) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 400,
          top: 1050,
          transform: pxTransform(1, cam, `scale(${globeScale})`),
          opacity: globeOp,
        }}
      >
        <BlueGlobe frame={fl} size={800} />
      </div>

      {/* Z2 — silhouette */}
      <div
        style={{
          position: "absolute",
          left: 540 - 225,
          top: 350,
          transform: pxTransform(2, cam, `scale(${silScale})`),
          opacity: silOp,
        }}
      >
        <SilhouetteFigure frame={fl} width={450} height={550} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["What if", "your", "money", "could", "grow", "while you", "sleep?"]}
          emphasisWords={["money", "grow", "sleep?"]}
          frame={fl}
          delay={8}
          x={140}
          y={140}
        />
      </div>

      {/* Z4 — foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="bk1" />
        <Dots f={fl} n={8} c={GLOW} sd="dt1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Mascot: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 52;
  const END = 100;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  // Mascot entrance — bounces in from right
  const mascotP = sp(fl, 4, FPS, SPRINGS.elastic);
  const mascotX = interpolate(mascotP, [0, 1], [300, 0]);
  const mascotOp = interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="COMPOUND" f={fl} s="g2" fs={200} x={-30} y={500} c="rgba(64,176,255,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={6} />
      </div>

      {/* Z1 — blue surface platform */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 100,
            top: 1050,
            width: 880,
            height: 400,
            borderRadius: "20px 20px 0 0",
            background: `linear-gradient(to bottom, #1a3060, ${SURFACE})`,
            opacity: interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}
        />
      </div>

      {/* Z2 — mascot + coin stacks */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(2, cam) }}>
        {/* Coin stacks */}
        <CoinStack x={280} y={1050} height={180} frame={fl} delay={6} />
        <CoinStack x={500} y={1050} height={240} frame={fl} delay={8} />
        <CoinStack x={720} y={1050} height={160} frame={fl} delay={10} />

        {/* Mascot */}
        <div
          style={{
            position: "absolute",
            left: 540 - 100,
            top: 550,
            transform: `translateX(${mascotX}px)`,
            opacity: mascotOp,
          }}
        >
          <BlueMascot frame={fl} size={200} />
        </div>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["Compound", "interest", "is the", "8th wonder", "of the", "world"]}
          emphasisWords={["interest", "8th wonder", "world"]}
          frame={fl}
          delay={6}
          x={140}
          y={160}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Chart: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96;
  const END = 152;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="GROWTH" f={fl} s="g3" fs={250} x={-20} y={450} c="rgba(64,176,255,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={6} />
      </div>

      {/* Z2 — chart card */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 450,
          transform: pxTransform(2, cam),
        }}
      >
        <ChartCard frame={fl} delay={3} />
      </div>

      {/* Z3 — text + counter */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["Your $1,000", "becomes"]}
          emphasisWords={["$1,000", "becomes"]}
          frame={fl}
          delay={4}
          x={140}
          y={160}
        />

        {/* Price counter */}
        <div style={{ position: "absolute", left: 140, top: 280 }}>
          <CounterRoll
            from={1000}
            to={1000000}
            delay={12}
            duration={36}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={ACCENT_GOLD}
            prefix="$"
            style={{ fontVariantNumeric: "tabular-nums" }}
          />
        </div>

        {/* Time label */}
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 370,
            fontFamily: inter,
            fontSize: 28,
            fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(fl, [18, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          over 30 years of compound growth
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c={GLOW} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

const Scene4Statement: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 148;
  const END = 192;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  const cam = useCamera(frame);
  const subtleZoom = interpolate(fl, [0, END - START], [1, 1.015], { extrapolateRight: "clamp" });

  const lines = ["Start now.", "Time is", "your greatest", "asset."];

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur}px)`,
        transform: `scale(${openScale * subtleZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <LightRain frame={fl} count={5} />
      </div>

      {/* Z3 — statement text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {lines.map((line, i) => {
          const lineP = sp(fl, 3 + i * 5, FPS, SPRINGS.snappy);
          const lineOp = interpolate(lineP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const lineY = interpolate(lineP, [0, 1], [15, 0]);
          const isAccent = i === 2; // "your greatest"

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 120,
                top: 700 + i * 90,
                fontFamily: inter,
                fontSize: isAccent ? 72 : 64,
                fontWeight: 900,
                color: isAccent ? ACCENT_GOLD : TX_WHITE,
                opacity: lineOp,
                transform: `translateY(${lineY}px)`,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Dots f={fl} n={5} c={GLOW} sd="dt4" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const Iter3Crypto: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD_CENTER}, ${BG})`,
        overflow: "hidden",
      }}
    >
      <Scene1Opener frame={frame} />
      <Scene2Mascot frame={frame} />
      <Scene3Chart frame={frame} />
      <Scene4Statement frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 25, 50], [0, 0.2, 0], { extrapolateRight: "clamp" })} color={GLOW} />
      <ScanLineFlash progress={interpolate(frame, [50, 56], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
