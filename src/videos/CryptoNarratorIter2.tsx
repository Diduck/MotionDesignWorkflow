/**
 * CryptoNarratorIter2 — "Le copywriting tue le bruit"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 2/5 — mots/clarté/communication
 *
 * Fixes from iter1:
 * - Frame 0 content visible (contentOp starts 0.6, blur max 2px)
 * - No SplitReveal (used CharStagger instead for reliability)
 * - Silhouette LARGER (600px wide) and LIGHTER fill
 * - Text positions VARIED per scene (center, right, top)
 * - More lower-third filler
 *
 * Scene 1: "TUE LE BRUIT" — silhouette bg ghost + word cloud chaos
 * Scene 2: "1 PHRASE > 10 SLIDES" — slide stack collapse vs golden phrase
 * Scene 3: "8 MOTS" — globe bottom + counter 8 + mascot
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
import { sp, SPRINGS, CharStagger, TextScramble, CounterRoll } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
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

// ─── SILHOUETTE (LARGER — 600px) ────────────────────────────────────────────
const SilhouetteBg: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.2 }) => {
  const eyeGlow = 0.7 + Math.sin(frame * 0.08) * 0.15;
  const edgeGlow = 0.35 + Math.sin(frame * 0.06) * 0.05;

  return (
    <div style={{
      position: "absolute", left: W / 2 - 300, top: 100,
      width: 600, height: 900, opacity,
    }}>
      <svg viewBox="0 0 450 700" width={600} height={900}>
        <defs>
          <radialGradient id="cni2-aura" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor={GLOW} stopOpacity={edgeGlow} />
            <stop offset="100%" stopColor="transparent" stopOpacity={0} />
          </radialGradient>
          <filter id="cni2-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={GLOW} floodOpacity="0.4" />
            <feDropShadow dx="0" dy="0" stdDeviation="35" floodColor={GLOW} floodOpacity="0.15" />
          </filter>
          <filter id="cni2-eye"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <ellipse cx="225" cy="300" rx="230" ry="330" fill="url(#cni2-aura)" />
        {/* Body */}
        <path d="M225 150 C170 150 105 175 82 215 L55 320 L38 430 L65 470 L90 395 L105 310 L132 240 L158 215 L182 200 L205 188 L220 184 L225 182 L230 184 L245 188 L268 200 L292 215 L318 240 L345 310 L360 395 L385 470 L412 430 L395 320 L368 215 C345 175 280 150 225 150Z"
          fill={SIL_FILL} />
        <path d="M105 310 L82 530 L128 620 L175 635 L198 530 L225 540 L252 530 L275 635 L322 620 L368 530 L345 310"
          fill={SIL_FILL} />
        {/* V-neck */}
        <path d="M205 188 L225 240 L245 188" fill="none" stroke="#2a3a5a" strokeWidth="2.5" />
        {/* Head */}
        <ellipse cx="225" cy="100" rx="48" ry="58" fill={SIL_FILL} />
        <path d="M177 78 L273 78 L265 58 L185 58Z" fill={SIL_FILL} />
        {/* Eyes — brighter */}
        <ellipse cx="208" cy="95" rx="14" ry="5" fill={TX} opacity={eyeGlow} filter="url(#cni2-eye)" />
        <ellipse cx="242" cy="95" rx="14" ry="5" fill={TX} opacity={eyeGlow} filter="url(#cni2-eye)" />
        {/* Edge glow */}
        <path d="M225 150 C170 150 105 175 82 215 L55 320 L38 430 L65 470 L90 395 L105 310 L132 240 L158 215 L182 200 L205 188 L225 182 L245 188 L268 200 L292 215 L318 240 L345 310 L360 395 L385 470 L412 430 L395 320 L368 215 C345 175 280 150 225 150Z"
          fill="none" stroke={GLOW} strokeWidth="2" opacity={0.5} filter="url(#cni2-glow)" />
      </svg>
    </div>
  );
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
      <svg viewBox="0 0 400 400" width={size} height={size} style={{
        position: "absolute", inset: 0, transform: `rotateY(${rotY}deg)`, opacity: 0.5,
      }}>
        <path d="M200 60 Q230 100 220 140 Q250 170 235 210 Q260 240 240 280 Q230 310 210 330 Q195 310 190 270 Q175 240 185 200 Q170 160 180 120 Z"
          fill="none" stroke={TX} strokeWidth="2" opacity="0.6" />
        <path d="M110 90 Q125 130 115 170 Q110 200 120 240 Q115 280 125 310"
          fill="none" stroke={TX} strokeWidth="1.5" opacity="0.4" />
      </svg>
      <div style={{
        position: "absolute", top: "15%", left: "25%",
        width: "30%", height: "20%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
      }} />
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

// ─── LIGHT RAIN ─────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni2-lr",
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

// ─── WORD CLOUD (chaotic words that dissolve) ───────────────────────────────
const WordCloud: React.FC<{ frame: number; dissolveStart: number }> = ({ frame, dissolveStart }) => {
  const noiseWords = ["bruit", "noise", "spam", "blah", "info", "data", "scroll", "click", "push", "alert", "ping", "feed"];
  return (
    <>
      {noiseWords.map((word, i) => {
        const x = 100 + random(`wc-x${i}`) * 880;
        const y = 400 + random(`wc-y${i}`) * 800;
        const rot = -15 + random(`wc-r${i}`) * 30;
        const sz = 18 + random(`wc-s${i}`) * 24;
        const enterP = sp(frame, 2 + i * 2, FPS, SPRINGS.snappy);
        const dissolveP = interpolate(frame, [dissolveStart, dissolveStart + 12 + i * 2], [1, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const drift = noise2D(`wc-d${i}`, frame * 0.02, i * 0.3) * 8;
        return (
          <div key={i} style={{
            position: "absolute", left: x + drift, top: y,
            fontFamily: inter, fontSize: sz, fontWeight: 300,
            color: TX_MUTED, opacity: enterP * dissolveP * 0.4,
            transform: `rotate(${rot}deg)`,
            letterSpacing: "0.05em",
          }}>
            {word}
          </div>
        );
      })}
    </>
  );
};

// ─── SLIDE STACK (10 rectangles) ────────────────────────────────────────────
const SlideStack: React.FC<{ frame: number; delay: number; collapseAt: number }> = ({
  frame, delay, collapseAt,
}) => {
  return (
    <div style={{ position: "relative", width: 200, height: 600 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const enterP = sp(frame, delay + i * 3, FPS, SPRINGS.snappy);
        const collapseP = interpolate(frame, [collapseAt + i * 2, collapseAt + 12 + i * 2], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.bezier(0.4, 0, 1, 1),
        });
        const baseY = 550 - i * 50;
        const fallY = collapseP * (600 - baseY + 100);
        const fallRot = collapseP * (10 - random(`sr${i}`) * 20);
        return (
          <div key={i} style={{
            position: "absolute", left: 10 + random(`sx${i}`) * 10,
            top: baseY + fallY,
            width: 180, height: 40, borderRadius: 6,
            background: `linear-gradient(135deg, ${SURFACE}, #1a3060)`,
            border: `1px solid rgba(64,176,255,0.15)`,
            opacity: enterP * (1 - collapseP * 0.7),
            transform: `rotate(${fallRot}deg) scale(${enterP})`,
          }} />
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "TUE LE BRUIT" (silhouette bg + word cloud → clarity)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 84;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — FAST, low blur (fix from iter1)
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i2s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Content visible from frame 0 (fix from iter1)
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on "BRUIT" accent at ~frame 20
  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // "TUE LE BRUIT" accent entrance
  const accentP = sp(fl, 12, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [4, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [15, 0]);
  const accentOp = interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Chroma on accent
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="CLARITY" f={fl} s="cni2g1" fs={260} x={-50} y={480}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni2-lr1" />
        </div>

        {/* Z1 — Silhouette bg ghost (large, semi-transparent) */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{ position: "absolute", left: 60, top: 60 }}>
            <SilhouetteBg frame={fl} opacity={0.18} />
          </div>
        </div>

        {/* Z2 — Word cloud + clarity line */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <WordCloud frame={fl} dissolveStart={30} />
          {/* Clarity line — horizontal gold line that wipes in */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 880 + 60,
            width: interpolate(sp(fl, 25, FPS, SPRINGS.snappy), [0, 1], [0, 720]),
            height: 3, borderRadius: 2,
            background: `linear-gradient(to right, ${GOLD}, ${GLOW})`,
            opacity: 0.7,
          }} />
        </div>

        {/* Z3 — Text CENTER-SCREEN (varied from iter1 top-left) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Le copywriting" — small muted intro */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 680 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 36, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            Le copywriting
          </div>

          {/* "TUE LE BRUIT" — big accent center */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 750 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 82, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: accentOp,
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                TUE LE BRUIT
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [18, 21], [0.12, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third filler */}
        <div style={{
          position: "absolute", left: 300 + 60, top: 1500 + 60,
          width: 480, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}40, transparent)`,
          opacity: 0.5,
        }} />
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1560 + 60,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.25em",
          textTransform: "uppercase",
        }}>
          copywriting
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni2bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni2dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "1 PHRASE > 10 SLIDES" (split comparison)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80, END = 164;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i2s2");

  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "CLAIRE" accent
  const accentP = sp(fl, 30, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur2 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI2 = interpolate(fl, [28, 33, 40], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on "CLAIRE"
  const shakeF2 = 32;
  const skD2 = Math.max(0, 1 - (fl - shakeF2) / 10);
  const skX2 = fl >= shakeF2 ? Math.sin(fl * 4.2) * 4 * skD2 : 0;
  const skY2 = fl >= shakeF2 ? Math.cos(fl * 5.5) * 3 * skD2 : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX2}px, ${cam.wY + skY2}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="WORDS" f={fl} s="cni2g2" fs={220} x={-30} y={550}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni2-lr2" />
        </div>

        {/* Z1 — subtle grid */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam), opacity: 0.06 }}>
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

        {/* Z2 — Split comparison: slides LEFT vs phrase RIGHT */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Vertical divider line */}
          <div style={{
            position: "absolute", left: W / 2 + 60, top: 350 + 60,
            width: 2, height: 800, borderRadius: 1,
            background: `linear-gradient(to bottom, transparent, ${GLOW}30, transparent)`,
            opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 0.6], {
              extrapolateRight: "clamp",
            }),
          }} />

          {/* LEFT — slide stack */}
          <div style={{
            position: "absolute", left: 120 + 60, top: 400 + 60,
          }}>
            <SlideStack frame={fl} delay={4} collapseAt={40} />
          </div>

          {/* LEFT label */}
          <div style={{
            position: "absolute", left: 160 + 60, top: 330 + 60,
            fontFamily: inter, fontSize: 24, fontWeight: 700,
            color: TX_MUTED, letterSpacing: "0.1em",
            opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.7], {
              extrapolateRight: "clamp",
            }),
          }}>
            10 SLIDES
          </div>

          {/* RIGHT — golden phrase */}
          <div style={{
            position: "absolute", left: W / 2 + 80 + 60, top: 650 + 60,
            width: 380,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 42, fontWeight: 700,
              color: GOLD, lineHeight: 1.3,
              textShadow: `0 0 40px ${GOLD}40`,
              opacity: interpolate(sp(fl, 16, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
              transform: `translateY(${interpolate(sp(fl, 16, FPS, SPRINGS.snappy), [0, 1], [20, 0])}px)`,
            }}>
              Une phrase claire bat dix slides.
            </div>
          </div>

          {/* RIGHT label */}
          <div style={{
            position: "absolute", left: W / 2 + 80 + 60, top: 590 + 60,
            fontFamily: inter, fontSize: 24, fontWeight: 700,
            color: GOLD, letterSpacing: "0.1em",
            opacity: interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.8], {
              extrapolateRight: "clamp",
            }),
          }}>
            1 PHRASE
          </div>
        </div>

        {/* Z3 — Text RIGHT-ALIGNED (varied from iter1) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Une phrase" word-by-word top */}
          <div style={{
            position: "absolute", right: 120 + 60, top: 200 + 60,
            textAlign: "right",
          }}>
            {["Une", "phrase"].map((word, i) => {
              const wP = sp(fl, 4 + i * 6, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
              return (
                <span key={i} style={{
                  fontFamily: inter, fontSize: 40, fontWeight: i === 1 ? 700 : 300,
                  color: i === 1 ? TX : TX_MUTED,
                  opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `scale(${interpolate(wP, [0, 1], [0.8, 1])})`,
                  display: "inline-block", marginLeft: 16,
                }}>
                  {word}
                </span>
              );
            })}
          </div>

          {/* "CLAIRE" accent */}
          <div style={{
            position: "absolute", right: 120 + 60, top: 260 + 60,
            textAlign: "right",
          }}>
            <ChromaticAberration intensity={chromaI2}>
              <span style={{
                fontFamily: inter, fontSize: 76, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur2}px)`,
                display: "inline-block",
              }}>
                CLAIRE
              </span>
            </ChromaticAberration>
          </div>
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 200 + 60, top: 1450 + 60,
          display: "flex", gap: 12, alignItems: "center",
        }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{
              width: 10, height: 10, borderRadius: "50%",
              backgroundColor: i <= 2 ? GOLD : TX_MUTED,
              opacity: i <= 2 ? 0.6 : 0.2,
            }} />
          ))}
          <span style={{
            fontFamily: inter, fontSize: 14, fontWeight: 300,
            color: TX_MUTED, opacity: 0.35, marginLeft: 8,
            letterSpacing: "0.15em",
          }}>
            CLARITY SCORE
          </span>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni2bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni2dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "8 MOTS" (globe bottom + counter 8 + mascot)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera drop-in from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-40, 0]);
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i2s3");

  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on "8" counter
  const shakeF3 = 18;
  const skD3 = Math.max(0, 1 - (fl - shakeF3) / 10);
  const skX3 = fl >= shakeF3 ? Math.sin(fl * 4.2) * 4 * skD3 : 0;
  const skY3 = fl >= shakeF3 ? Math.cos(fl * 5.5) * 3 * skD3 : 0;

  // Mascot entrance from left (varied from iter1 right)
  const mascotP = sp(fl, 10, FPS, SPRINGS.elastic);
  const mascotX = interpolate(mascotP, [0, 1], [-200, 0]);
  const mascotOp = interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "8 MOTS" accent
  const accentP3 = sp(fl, 12, FPS, SPRINGS.elastic);
  const accentScale3 = interpolate(accentP3, [0, 1], [4, 1]);
  const accentBlur3 = interpolate(accentP3, [0, 1], [15, 0]);
  const chromaI3 = interpolate(fl, [16, 20, 28], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX3}px, ${cam.wY + openY + skY3}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="EIGHT" f={fl} s="cni2g3" fs={200} x={-20} y={400}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni2-lr3" />
        </div>

        {/* Z1 — Globe bottom (thread visual) */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 300, top: 1200 + 60,
          transform: pxZ(1, cam),
        }}>
          <Globe frame={fl} size={600} />
        </div>

        {/* Z2 — Mascot bottom-left */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <div style={{
            position: "absolute", left: 120 + 60, top: 1300 + 60,
            transform: `translateX(${mascotX}px)`, opacity: mascotOp,
          }}>
            <Mascot frame={fl} size={160} />
          </div>
          {/* Exclamation bubble */}
          <div style={{
            position: "absolute", left: 220 + 60, top: 1280 + 60,
            fontFamily: inter, fontSize: 32, fontWeight: 900,
            color: GOLD, opacity: mascotOp * 0.8,
            transform: `scale(${interpolate(mascotP, [0.5, 1], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })})`,
          }}>
            !
          </div>

          {/* Dashed circle accent over globe */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 180, top: 1350 + 60,
            width: 360, height: 360,
          }} viewBox="0 0 360 360">
            <circle cx="180" cy="180" r="160" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="14 9"
              opacity={0.45}
              style={{ transform: `rotate(${fl * 0.6}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text TOP (varied: top-center for this scene) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Si tu ne comprends pas" — TextScramble */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 250 + 60,
            textAlign: "center",
          }}>
            <TextScramble
              text="Si tu ne comprends pas"
              delay={4} duration={24}
              fontSize={36} fontWeight={300}
              fontFamily={inter} color={TX_MUTED}
              scrambleColor={GLOW}
            />
          </div>

          {/* "8 MOTS" — BIG accent */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 450 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 120, fontWeight: 900,
                color: GOLD, lineHeight: 1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale3})`,
                filter: `blur(${accentBlur3}px)`,
                display: "inline-block",
              }}>
                8 MOTS
              </div>
            </ChromaticAberration>
          </div>

          {/* "c'est la limite" subtitle */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 600 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            c'est la limite.
          </div>
        </div>

        {/* Lower-third filler */}
        <div style={{
          position: "absolute", left: 380 + 60, top: 1700 + 60,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.3em",
        }}>
          ••• RULE •••
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni2bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni2dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter2: React.FC = () => {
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
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.15, 0], {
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
