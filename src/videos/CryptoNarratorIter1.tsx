/**
 * CryptoNarratorIter1 — "En trois ans, de zéro à quarante millions"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 1/5 — croissance/startup/ascension
 *
 * Scene 1: Growth data-viz (globe + CounterRoll 0→40M + coin stacks)
 * Scene 2: Mystery statement (silhouette + "LE SECRET ?" SplitReveal)
 * Scene 3: Comparison bars (marché vs utilisateurs + mascot)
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
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS, CounterRoll, SplitReveal } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

// ─── PALETTE (crypto-narrator) ──────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const PRIMARY = "#2196F3";
const GOLD = "#c8a832";
const SURFACE = "#142040";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";
const SIL_FILL = "#1a2a50";

const FPS = 24;
const W = 1080;
const H = 1920;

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

// ─── GLOBE ──────────────────────────────────────────────────────────────────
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
      {/* Continent-like lines */}
      <svg viewBox="0 0 400 400" width={size} height={size} style={{
        position: "absolute", inset: 0, transform: `rotateY(${rotY}deg)`, opacity: 0.5,
      }}>
        <path d="M200 60 Q230 100 220 140 Q250 170 235 210 Q260 240 240 280 Q230 310 210 330 Q195 310 190 270 Q175 240 185 200 Q170 160 180 120 Z"
          fill="none" stroke={TX} strokeWidth="2" opacity="0.6" />
        <path d="M110 90 Q125 130 115 170 Q110 200 120 240 Q115 280 125 310 Q130 340 120 360"
          fill="none" stroke={TX} strokeWidth="1.5" opacity="0.4" />
        <path d="M280 100 Q290 130 285 170 Q295 210 280 250 Q285 290 275 330"
          fill="none" stroke={TX} strokeWidth="1.5" opacity="0.35" />
      </svg>
      {/* Specular highlight */}
      <div style={{
        position: "absolute", top: "15%", left: "25%",
        width: "30%", height: "20%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
      }} />
    </div>
  );
};

// ─── SILHOUETTE ─────────────────────────────────────────────────────────────
const Silhouette: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const eyeGlow = 0.6 + Math.sin(frame * 0.08) * 0.2;
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;

  return (
    <div style={{ width: w, height: h, position: "relative" }}>
      <svg viewBox="0 0 450 600" width={w} height={h}>
        <defs>
          <radialGradient id="cni1-aura" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={GLOW} stopOpacity={edgeGlow} />
            <stop offset="100%" stopColor="transparent" stopOpacity={0} />
          </radialGradient>
          <filter id="cni1-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.35" />
            <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.15" />
          </filter>
          <filter id="cni1-eye"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        {/* Aura */}
        <ellipse cx="225" cy="280" rx="220" ry="290" fill="url(#cni1-aura)" />
        {/* Body */}
        <path
          d="M225 135 C175 135 115 158 95 195 L70 285 L55 380 L78 415 L100 350 L112 280 L135 220 L158 195 L180 182 L200 172 L215 168 L225 166 L235 168 L250 172 L270 182 L292 195 L315 220 L338 280 L350 350 L372 415 L395 380 L380 285 L355 195 C335 158 275 135 225 135Z"
          fill={SIL_FILL}
        />
        {/* Legs */}
        <path
          d="M112 280 L92 480 L132 555 L172 565 L192 480 L225 490 L258 480 L278 565 L318 565 L358 480 L338 280"
          fill={SIL_FILL}
        />
        {/* V-neck collar */}
        <path d="M200 172 L225 218 L250 172" fill="none" stroke="#2a3a5a" strokeWidth="2" />
        <path d="M200 172 L182 205 L202 228" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />
        <path d="M250 172 L268 205 L248 228" fill="none" stroke="#2a3a5a" strokeWidth="1.5" opacity="0.6" />
        {/* Head */}
        <ellipse cx="225" cy="95" rx="44" ry="52" fill={SIL_FILL} />
        <path d="M181 72 L269 72 L261 55 L189 55 Z" fill={SIL_FILL} />
        {/* Eyes */}
        <ellipse cx="210" cy="90" rx="13" ry="4.5" fill={TX} opacity={eyeGlow} filter="url(#cni1-eye)" />
        <ellipse cx="240" cy="90" rx="13" ry="4.5" fill={TX} opacity={eyeGlow} filter="url(#cni1-eye)" />
        {/* Edge glow stroke */}
        <path
          d="M225 135 C175 135 115 158 95 195 L70 285 L55 380 L78 415 L100 350 L112 280 L135 220 L158 195 L180 182 L200 172 L225 166 L250 172 L270 182 L292 195 L315 220 L338 280 L350 350 L372 415 L395 380 L380 285 L355 195 C335 158 275 135 225 135Z"
          fill="none" stroke={GLOW} strokeWidth="2" opacity={0.5} filter="url(#cni1-glow)"
        />
      </svg>
    </div>
  );
};

// ─── MASCOT ─────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;

  return (
    <div style={{
      position: "relative", width: size, height: size * 1.2,
      transform: `scale(${breathe})`,
    }}>
      {/* Body */}
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      {/* Head */}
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
const CoinStack: React.FC<{
  x: number; y: number; height: number; frame: number; delay: number;
}> = ({ x, y, height, frame, delay }) => {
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
const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni1-lr",
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`${seed}x${i}`) * W;
      const h = 100 + random(`${seed}h${i}`) * 300;
      const speed = 100 + random(`${seed}s${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`${seed}y${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`${seed}o${i}`) * 0.09;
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
  words: string[]; emphasis: string[]; frame: number; delay: number;
  x: number; y: number; maxW?: number;
}> = ({ words, emphasis, frame, delay, x, y, maxW = 800 }) => (
  <div style={{ position: "absolute", left: x, top: y, maxWidth: maxW }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 16px" }}>
      {words.map((word, i) => {
        const wDelay = delay + i * 6;
        const p = sp(frame, wDelay, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
        const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
        const sc = interpolate(p, [0, 1], [0.8, 1]);
        const isEm = emphasis.some(e => word.toLowerCase().includes(e.toLowerCase()));
        const colorShift = interpolate(p, [0.5, 1], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <span key={i} style={{
            fontFamily: inter, fontSize: isEm ? 58 : 40,
            fontWeight: isEm ? 700 : 300,
            color: isEm ? TX : `rgb(${136 + colorShift * 119}, ${153 + colorShift * 102}, ${170 + colorShift * 85})`,
            opacity: op, transform: `scale(${sc})`, display: "inline-block",
            lineHeight: 1.3,
          }}>
            {word}
          </span>
        );
      })}
    </div>
  </div>
);

// ─── COMPARISON BAR ─────────────────────────────────────────────────────────
const ComparisonBar: React.FC<{
  frame: number; delay: number; x: number; bottomY: number;
  targetH: number; color: string; label: string; labelColor: string;
}> = ({ frame, delay, x, bottomY, targetH, color, label, labelColor }) => {
  const p = sp(frame, delay, FPS, { stiffness: 100, damping: 14, mass: 1 });
  const h = interpolate(p, [0, 1], [20, targetH]);
  const labelOp = interpolate(p, [0.6, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <div style={{
        position: "absolute", left: x, top: bottomY - h,
        width: 120, height: h, borderRadius: "12px 12px 0 0",
        background: color,
        boxShadow: `0 0 30px ${color}40`,
      }} />
      <div style={{
        position: "absolute", left: x - 10, top: bottomY - h - 40,
        width: 140, textAlign: "center",
        fontFamily: inter, fontSize: 22, fontWeight: 700,
        color: labelColor, opacity: labelOp,
        letterSpacing: "0.08em", textTransform: "uppercase",
      }}>
        {label}
      </div>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Growth Data Viz (globe + counter + coin stacks)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 84;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — FAST spring (BIBLE rule 12)
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Content opacity ramp (BIBLE rule 26)
  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Globe entrance — snappy for hero (BIBLE rule 14)
  const globeP = sp(fl, 1, FPS, SPRINGS.snappy);
  const globeOp = interpolate(globeP, [0, 0.2], [0.6, 1], { extrapolateRight: "clamp" });
  const globeScale = interpolate(globeP, [0, 1], [0.9, 1]);

  // Screen shake on accent word "40M" at ~frame 36
  const shakeFrame = 36;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 3 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + openX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="GROWTH" f={fl} s="cni1g1" fs={280} x={-60} y={500}
            c="rgba(64,176,255,0.03)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni1-lr1" />
        </div>

        {/* Z1 — Globe hero */}
        <div style={{
          position: "absolute", left: 540 + 60 - 350, top: 920 + 60,
          transform: pxZ(1, cam, `scale(${globeScale})`), opacity: globeOp,
        }}>
          <Globe frame={fl} size={700} />
        </div>

        {/* Z2 — Coin stacks flanking */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <CoinStack x={240 + 60} y={1300 + 60} height={220} frame={fl} delay={10} />
          <CoinStack x={540 + 60} y={1300 + 60} height={300} frame={fl} delay={14} />
          <CoinStack x={840 + 60} y={1300 + 60} height={180} frame={fl} delay={18} />

          {/* Dashed accent circle over globe */}
          <svg style={{
            position: "absolute", left: 540 + 60 - 200, top: 1050 + 60,
            width: 400, height: 400,
          }} viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="180" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.5}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text + Counter */}
        <div style={{ position: "absolute", inset: 0 }}>
          <WordByWord
            words={["Trois", "ans.", "De", "zéro", "à"]}
            emphasis={["trois", "zéro"]}
            frame={fl} delay={4} x={180 + 60} y={200 + 60}
          />
          {/* CounterRoll accent — 0 → 40M */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 340 + 60,
          }}>
            <ChromaticAberration intensity={interpolate(fl, [34, 38, 46], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <CounterRoll
                from={0} to={40} delay={24} duration={30}
                fontSize={90} fontWeight={900} fontFamily={inter}
                color={GOLD} suffix="M"
                style={{
                  textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                  letterSpacing: "-0.02em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Sub-label */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 450 + 60,
            fontFamily: inter, fontSize: 28, fontWeight: 300,
            color: TX_MUTED, opacity: interpolate(fl, [30, 36], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            d'utilisateurs
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni1bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni1dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Mystery Statement (silhouette + "LE SECRET ?")
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80, END = 164;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "s2");
  const subtleZoom = interpolate(fl, [0, END - START], [1, 1.02], {
    extrapolateRight: "clamp",
  });

  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Silhouette entrance — snappy
  const silP = sp(fl, 2, FPS, SPRINGS.snappy);
  const silOp = interpolate(silP, [0, 0.15], [0.6, 1], { extrapolateRight: "clamp" });
  const silScale = interpolate(silP, [0, 1], [0.92, 1]);

  // Screen shake on "SECRET" accent at ~frame 20
  const shakeFrame2 = 20;
  const skD2 = Math.max(0, 1 - (fl - shakeFrame2) / 10);
  const skX2 = fl >= shakeFrame2 ? Math.sin(fl * 4.2) * 5 * skD2 : 0;
  const skY2 = fl >= shakeFrame2 ? Math.cos(fl * 5.5) * 3.5 * skD2 : 0;

  // "SECRET" accent chroma
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * subtleZoom * cam.wZ}) translate(${cam.wX + skX2}px, ${cam.wY + skY2}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="SECRET" f={fl} s="cni1g2" fs={320} x={-50} y={600}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          {/* Globe glow thread */}
          <div style={{
            position: "absolute", left: 540 + 60 - 250, top: 1250 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
            opacity: 0.08 + Math.sin(frame * 0.04) * 0.04,
            filter: "blur(60px)",
          }} />
          <LightRain frame={fl} count={6} seed="cni1-lr2" />
        </div>

        {/* Z1 — grid lines for depth */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam), opacity: 0.08 }}>
          <svg width={W + 240} height={H + 240}>
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 150} x2={W + 240} y2={i * 150}
                stroke={GLOW} strokeWidth={0.5} />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <line key={`v${i}`} x1={i * 130} y1={0} x2={i * 130} y2={H + 240}
                stroke={GLOW} strokeWidth={0.5} />
            ))}
          </svg>
        </div>

        {/* Z2 — Silhouette hero */}
        <div style={{
          position: "absolute", left: 540 + 60 - 250, top: 200 + 60,
          transform: pxZ(2, cam, `scale(${silScale})`), opacity: silOp,
        }}>
          <Silhouette frame={fl} w={500} h={600} />
        </div>

        {/* Dashed circle accent over silhouette head */}
        <div style={{
          position: "absolute", inset: 0, transform: pxZ(2, cam),
        }}>
          <svg style={{
            position: "absolute", left: 540 + 60 - 130, top: 140 + 60,
            width: 260, height: 260,
          }} viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="110" fill="none"
              stroke={GOLD} strokeWidth="2.5" strokeDasharray="15 10"
              opacity={0.55 + Math.sin(fl * 0.08) * 0.15}
              style={{ transform: `rotate(${-fl * 0.7}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Statement text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Le" — muted intro */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 880 + 60,
            fontFamily: inter, fontSize: 48, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.15,
            opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `translateY(${interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [12, 0])}px)`,
          }}>
            Le
          </div>
          {/* "SECRET ?" — SplitReveal accent */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 940 + 60,
          }}>
            <ChromaticAberration intensity={chromaI}>
              <SplitReveal
                text="SECRET ?"
                delay={12} fontSize={88} fontWeight={900}
                fontFamily={inter} color={GOLD}
                axis="horizontal" distance={50}
                springConfig={SPRINGS.elastic}
                style={{
                  textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                  letterSpacing: "0.04em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Flash white→gold on accent */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: interpolate(fl, [18, 21], [0.15, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }) > 0 ? `rgba(255,255,255,${interpolate(fl, [18, 21], [0.15, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})` : "transparent",
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni1bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni1dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Comparison Bars (marché vs utilisateurs)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const cam = useCamera(frame, "s3");
  // Upward pan as user bar grows
  const panY = interpolate(fl, [10, 50], [0, -30], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on "ÉCOUTÉ" accent at ~frame 28
  const shakeFrame3 = 28;
  const skD3 = Math.max(0, 1 - (fl - shakeFrame3) / 10);
  const skX3 = fl >= shakeFrame3 ? Math.sin(fl * 4.2) * 4 * skD3 : 0;
  const skY3 = fl >= shakeFrame3 ? Math.cos(fl * 5.5) * 3 * skD3 : 0;

  // Mascot entrance from right
  const mascotP = sp(fl, 8, FPS, SPRINGS.elastic);
  const mascotX = interpolate(mascotP, [0, 1], [250, 0]);
  const mascotOp = interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "ÉCOUTÉ" chroma
  const chromaI3 = interpolate(fl, [26, 30, 38], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX3}px, ${cam.wY + panY + skY3}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="USERS" f={fl} s="cni1g3" fs={240} x={-40} y={550}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={10} seed="cni1-lr3" />
          {/* Globe glow thread */}
          <div style={{
            position: "absolute", left: 540 + 60 - 200, top: 1400 + 60,
            width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
            opacity: 0.06, filter: "blur(50px)",
          }} />
        </div>

        {/* Z1 — base platform */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: 100 + 60, top: 1200 + 60,
            width: 880, height: 6, borderRadius: 3,
            background: `linear-gradient(to right, transparent, ${GLOW}40, transparent)`,
            opacity: interpolate(fl, [4, 10], [0, 0.6], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }} />
        </div>

        {/* Z2 — Comparison bars + mascot */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* "MARCHÉ" bar — short, muted */}
          <ComparisonBar
            frame={fl} delay={6}
            x={260 + 60} bottomY={1200 + 60}
            targetH={280}
            color={`linear-gradient(to top, ${SURFACE}, ${TX_MUTED})`}
            label="MARCHÉ"
            labelColor={TX_MUTED}
          />
          {/* "UTILISATEURS" bar — tall, gold */}
          <ComparisonBar
            frame={fl} delay={10}
            x={620 + 60} bottomY={1200 + 60}
            targetH={520}
            color={`linear-gradient(to top, #1a1a2a, ${GOLD})`}
            label="USERS"
            labelColor={GOLD}
          />

          {/* Mascot bottom-right */}
          <div style={{
            position: "absolute", left: 820 + 60, top: 1300 + 60,
            transform: `translateX(${mascotX}px)`, opacity: mascotOp,
          }}>
            <Mascot frame={fl} size={140} />
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <WordByWord
            words={["Ignoré", "le", "marché."]}
            emphasis={[]}
            frame={fl} delay={4} x={180 + 60} y={200 + 60}
          />
          {/* "ÉCOUTÉ" accent */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 340 + 60,
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <span style={{
                fontFamily: inter, fontSize: 76, fontWeight: 900,
                color: GOLD, lineHeight: 1.15,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(sp(fl, 20, FPS, SPRINGS.elastic), [0, 0.3], [0, 1], {
                  extrapolateRight: "clamp",
                }),
                transform: `scale(${interpolate(sp(fl, 20, FPS, SPRINGS.elastic), [0, 1], [4, 1])})`,
                filter: `blur(${interpolate(sp(fl, 20, FPS, SPRINGS.elastic), [0, 1], [15, 0])}px)`,
                display: "inline-block",
              }}>
                ÉCOUTÉ
              </span>
            </ChromaticAberration>
          </div>
          {/* "les utilisateurs." sub-text */}
          <WordByWord
            words={["les", "utilisateurs."]}
            emphasis={["utilisateurs"]}
            frame={fl} delay={28} x={180 + 60} y={440 + 60}
          />
        </div>

        {/* Lower-third filler (BIBLE rule 21) */}
        <div style={{
          position: "absolute", left: 200 + 60, top: 1550 + 60,
          width: 680, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.5,
        }} />
        <div style={{
          position: "absolute", left: 540 + 60 - 40, top: 1600 + 60,
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.35, letterSpacing: "0.2em",
          textTransform: "uppercase",
        }}>
          startup
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni1bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni1dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter1: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Global effects — transitions */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.2, 0], {
        extrapolateRight: "clamp",
      })} color={GLOW} />
      <ScanLineFlash progress={interpolate(frame, [78, 84], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [158, 164], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
