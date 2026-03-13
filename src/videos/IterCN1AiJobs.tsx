/**
 * IterCN1AiJobs — "AI is replacing millions of jobs — and nobody is ready"
 * Template: crypto-narrator | Duration: 6s (144f @ 24fps)
 * Iteration 1 of crypto-narrator workflow improvement cycle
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
import { sp, SPRINGS, CounterRoll, SplitReveal } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "900"], subsets: ["latin"] });

// ─── PALETTE (crypto-narrator) ──────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const PRIMARY = "#2196F3";
const GOLD = "#c8a832";
const SURFACE = "#142040";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";
const SIL_FILL = "#1a2a50"; // Slightly lighter than bg for contrast (BIBLE fix)

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SILHOUETTE ─────────────────────────────────────────────────────────────
const Silhouette: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const eyeGlow = 0.6 + Math.sin(frame * 0.08) * 0.2;
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;

  return (
    <div style={{ width: w, height: h, position: "relative" }}>
      <svg viewBox="0 0 450 550" width={w} height={h}>
        <defs>
          <radialGradient id="cn1-aura" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={GLOW} stopOpacity={edgeGlow} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <filter id="cn1-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.35" />
            <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.15" />
          </filter>
          <filter id="cn1-eye"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <ellipse cx="225" cy="250" rx="220" ry="270" fill="url(#cn1-aura)" />
        {/* Body — suit with broad shoulders */}
        <path
          d="M225 120 C180 120, 120 140, 100 175 L75 260 L60 350 L80 380 L100 320 L110 260 L130 200 L150 175 L170 165 L195 155 L210 150 L225 148 L240 150 L255 155 L280 165 L300 175 L320 200 L340 260 L350 320 L370 380 L390 350 L375 260 L350 175 C330 140, 270 120, 225 120Z"
          fill={SIL_FILL}
        />
        <path
          d="M110 260 L90 450 L130 520 L170 530 L190 450 L225 460 L260 450 L280 530 L320 530 L360 450 L340 260"
          fill={SIL_FILL}
        />
        {/* V-neck + lapels */}
        <path d="M195 155 L225 200 L255 155" fill="none" stroke="#2a3a5a" strokeWidth="2" />
        <path d="M195 155 L180 185 L200 210" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />
        <path d="M255 155 L270 185 L250 210" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />
        {/* Head */}
        <ellipse cx="225" cy="85" rx="42" ry="48" fill={SIL_FILL} />
        <path d="M183 65 L267 65 L260 50 L190 50 Z" fill={SIL_FILL} />
        {/* Eyes */}
        <ellipse cx="210" cy="82" rx="12" ry="4" fill={TX} opacity={eyeGlow} filter="url(#cn1-eye)" />
        <ellipse cx="240" cy="82" rx="12" ry="4" fill={TX} opacity={eyeGlow} filter="url(#cn1-eye)" />
        {/* Edge glow */}
        <path
          d="M225 120 C180 120, 120 140, 100 175 L75 260 L60 350 L80 380 L100 320 L110 260 L130 200 L150 175 L170 165 L195 155 L225 148 L255 155 L280 165 L300 175 L320 200 L340 260 L350 320 L370 380 L390 350 L375 260 L350 175 C330 140, 270 120, 225 120Z"
          fill="none" stroke={GLOW} strokeWidth="1.5" opacity={0.4} filter="url(#cn1-glow)"
        />
      </svg>
    </div>
  );
};

// ─── BLUE GLOBE ─────────────────────────────────────────────────────────────
const Globe: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const rotY = frame * 0.5;
  const driftY = Math.sin(frame * 0.03) * 5;

  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0 60%, #0a2050 100%)`,
      boxShadow: `0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`,
      position: "relative", transform: `translateY(${driftY}px)`, overflow: "hidden",
    }}>
      <svg viewBox="0 0 400 400" width={size} height={size} style={{
        position: "absolute", inset: 0, transform: `rotateY(${rotY}deg)`, opacity: 0.5,
      }}>
        <path d="M200 80 L210 100 L220 95 L230 110 L225 140 L240 160 L235 200 L250 220 L240 260 L230 300 L210 320 L200 310 L190 280 L180 240 L185 200 L175 160 L180 120 Z" fill="none" stroke={TX} strokeWidth="2" opacity="0.6" />
        <path d="M120 100 L130 120 L125 150 L115 180 L120 220 L110 260 L115 300 L130 320 L125 340" fill="none" stroke={TX} strokeWidth="1.5" opacity="0.4" />
      </svg>
      <div style={{ position: "absolute", top: "15%", left: "25%", width: "30%", height: "20%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)" }} />
    </div>
  );
};

// ─── MASCOT ─────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;

  return (
    <div style={{ position: "relative", width: size, height: size * 1.2, transform: `scale(${breathe})` }}>
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      <div style={{
        position: "absolute", top: 0, left: (size - headSize) / 2,
        width: headSize, height: headSize, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
        boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
      }}>
        <div style={{ position: "absolute", top: "42%", left: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <div style={{ position: "absolute", top: "42%", right: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <svg style={{ position: "absolute", top: "58%", left: "38%", width: "24%", height: "12%" }} viewBox="0 0 20 8">
          <path d="M2 2 Q10 8, 18 2" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── COIN STACK ─────────────────────────────────────────────────────────────
const CoinStack: React.FC<{ x: number; y: number; height: number; frame: number; delay: number }> = ({ x, y, height, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const growH = interpolate(p, [0, 1], [0, height]);
  const coins = Math.floor(growH / 12);
  return (
    <div style={{ position: "absolute", left: x - 30, top: y - growH }}>
      {Array.from({ length: coins }, (_, i) => (
        <div key={i} style={{
          width: 60, height: 10, borderRadius: "50%",
          background: `linear-gradient(to bottom, #c8a832, #a08520)`,
          marginBottom: 2,
          boxShadow: i === 0 ? `0 -2px 8px rgba(200,168,50,0.3)` : undefined,
        }} />
      ))}
    </div>
  );
};

// ─── LIGHT RAIN ─────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number }> = ({ frame, count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`cn1-lrx${i}`) * 1080;
      const h = 100 + random(`cn1-lrh${i}`) * 300;
      const speed = 100 + random(`cn1-lrs${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`cn1-lry${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`cn1-lro${i}`) * 0.09;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ─── WORD BY WORD ───────────────────────────────────────────────────────────
const WordByWord: React.FC<{
  words: string[]; emphasis: string[]; frame: number; delay: number; x: number; y: number;
}> = ({ words, emphasis, frame, delay, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, maxWidth: 800 }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 16px" }}>
      {words.map((word, i) => {
        const wDelay = delay + i * 6;
        const p = sp(frame, wDelay, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
        const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
        const sc = interpolate(p, [0, 1], [0.8, 1]);
        const isEm = emphasis.some(e => word.toLowerCase().includes(e.toLowerCase()));
        const colorShift = interpolate(p, [0.5, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <span key={i} style={{
            fontFamily: inter, fontSize: isEm ? 52 : 40,
            fontWeight: isEm ? 700 : 300,
            color: isEm ? TX : `rgb(${136 + colorShift * 119}, ${153 + colorShift * 102}, ${170 + colorShift * 85})`,
            opacity: op, transform: `scale(${sc})`, display: "inline-block", lineHeight: 1.3,
          }}>
            {word}
          </span>
        );
      })}
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Mystery Opener (silhouette + globe)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 56;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.97]);

  const cam = useCamera(frame, "c1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Silhouette entrance
  const silP = sp(fl, 4, FPS, SPRINGS.heavy);
  const silOp = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const silScale = interpolate(silP, [0, 1], [0.9, 1]);

  // Globe entrance
  const globeP = sp(fl, 2, FPS, SPRINGS.heavy);
  const globeOp = interpolate(globeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const globeScale = interpolate(globeP, [0, 1], [0.85, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * pushZoom * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="FUTURE" f={fl} s="cn1g1" fs={300} x={-40} y={450} c="rgba(64,176,255,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={8} />
      </div>

      {/* Z1 — globe */}
      <div style={{
        position: "absolute", left: 540 - 350, top: 1050,
        transform: pxZ(1, cam, `scale(${globeScale})`), opacity: globeOp,
      }}>
        <Globe frame={fl} size={700} />
      </div>

      {/* Z2 — silhouette */}
      <div style={{
        position: "absolute", left: 540 - 225, top: 350,
        transform: pxZ(2, cam, `scale(${silScale})`), opacity: silOp,
      }}>
        <Silhouette frame={fl} w={450} h={550} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["AI is", "replacing", "millions", "of jobs"]}
          emphasis={["replacing", "millions"]}
          frame={fl} delay={8} x={180} y={140}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="cn1bk1" />
        <Dots f={fl} n={8} c={GLOW} sd="cn1dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Mascot + Coin Stacks
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 52, END = 100;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "c2");

  // Mascot bounce-in from right
  const mascotP = sp(fl, 4, FPS, SPRINGS.elastic);
  const mascotX = interpolate(mascotP, [0, 1], [300, 0]);
  const mascotOp = interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Globe in background (thread element)
  const bgGlobeOp = interpolate(fl, [0, 8], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="ADAPT" f={fl} s="cn1g2" fs={200} x={-30} y={500} c="rgba(64,176,255,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={6} />
        {/* Thread: globe glow in bg */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1100, width: 400, height: 400,
          borderRadius: "50%", background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
          opacity: bgGlobeOp, filter: "blur(40px)",
        }} />
      </div>

      {/* Z1 — platform surface */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
        <div style={{
          position: "absolute", left: 100, top: 1050, width: 880, height: 400,
          borderRadius: "20px 20px 0 0",
          background: `linear-gradient(to bottom, #1a3060, ${SURFACE})`,
          opacity: interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }} />
      </div>

      {/* Z2 — mascot + coins */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
        <CoinStack x={280} y={1050} height={200} frame={fl} delay={6} />
        <CoinStack x={500} y={1050} height={260} frame={fl} delay={8} />
        <CoinStack x={720} y={1050} height={140} frame={fl} delay={10} />
        <div style={{
          position: "absolute", left: 540 - 100, top: 550,
          transform: `translateX(${mascotX}px)`, opacity: mascotOp,
        }}>
          <Mascot frame={fl} size={200} />
        </div>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["and", "nobody", "is", "ready"]}
          emphasis={["nobody", "ready"]}
          frame={fl} delay={6} x={180} y={160}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="cn1bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Bold Statement
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  const cam = useCamera(frame, "c3");
  const subtleZoom = interpolate(fl, [0, END - START], [1, 1.015], { extrapolateRight: "clamp" });

  const lines = ["The future", "belongs to", "those who", "adapt."];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * subtleZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <LightRain frame={fl} count={5} />
        {/* Thread: globe glow pulse behind text */}
        <div style={{
          position: "absolute", left: 540 - 250, top: 600, width: 500, height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
          opacity: 0.08 + Math.sin(frame * 0.04) * 0.04,
          filter: "blur(60px)",
        }} />
      </div>

      {/* Z3 — statement text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {lines.map((line, i) => {
          const lineP = sp(fl, 3 + i * 5, FPS, SPRINGS.snappy);
          const lineOp = interpolate(lineP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const lineY = interpolate(lineP, [0, 1], [15, 0]);
          const isAccent = i === 3; // "adapt."

          return (
            <div key={i} style={{
              position: "absolute", left: 180, top: 700 + i * 90,
              fontFamily: inter, fontSize: isAccent ? 80 : 64,
              fontWeight: 900, color: isAccent ? GOLD : TX,
              opacity: lineOp, transform: `translateY(${lineY}px)`,
              lineHeight: 1.15, letterSpacing: "-0.02em",
            }}>
              {isAccent ? (
                <ChromaticAberration intensity={interpolate(fl, [18, 22, 30], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  <span>{line}</span>
                </ChromaticAberration>
              ) : line}
            </div>
          );
        })}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Dots f={fl} n={5} c={GLOW} sd="cn1dt3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterCN1AiJobs: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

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
