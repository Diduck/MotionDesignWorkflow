/**
 * CryptoNarratorIter8 — "Le storytelling active 5 zones... Raconte une histoire"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 8/10 — cerveau/narration/memoire
 *
 * SAFE MARGINS: left>=120px, right>=120px, top>=200px, bottom>=200px
 * All text uses flex layout (no position absolute overlap)
 * Frame 0 bright element (globe glow)
 * Visual anchor in every scene
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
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
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GOLD = "#c8a832";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";

const FPS = 24;
const W = 1080;
const H = 1920;

const ML = 120;
const MR = 120;
const MT = 200;
const MB = 200;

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

// ─── LIGHT RAIN ────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni8-lr",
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
      </svg>
      <div style={{
        position: "absolute", top: "15%", left: "25%",
        width: "30%", height: "20%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
      }} />
    </div>
  );
};

// ─── MASCOT (storyteller variant) ──────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;
  // Arm gesture for storytelling
  const armWave = Math.sin(frame * 0.12) * 8;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.2, transform: `scale(${breathe})` }}>
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      {/* Raised arm */}
      <div style={{
        position: "absolute", bottom: bodySize * 0.3, right: (size - bodySize) / 2 - 15,
        width: 6, height: 40, borderRadius: 3,
        background: "#1a3a6a",
        transform: `rotate(${-40 + armWave}deg)`,
        transformOrigin: "bottom center",
      }} />
      <div style={{
        position: "absolute", top: 0, left: (size - headSize) / 2,
        width: headSize, height: headSize, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
        boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
      }}>
        <div style={{ position: "absolute", top: "42%", left: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <div style={{ position: "absolute", top: "42%", right: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <svg style={{ position: "absolute", top: "58%", left: "30%", width: "40%", height: "14%" }} viewBox="0 0 30 10">
          <path d="M4 6 Q15 0, 26 6" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── BRAIN SVG (abstract geometric outline) ───────────────────────────────
const BrainSvg: React.FC<{
  frame: number; size: number; litDots: number; delay: number;
}> = ({ frame, size, litDots, delay }) => {
  // 5 brain zone positions (abstract)
  const zones = [
    { cx: 120, cy: 100 }, // frontal left
    { cx: 280, cy: 100 }, // frontal right
    { cx: 200, cy: 180 }, // central
    { cx: 130, cy: 270 }, // temporal left
    { cx: 270, cy: 270 }, // temporal right
  ];

  return (
    <svg viewBox="0 0 400 360" width={size} height={size * 0.9}>
      <defs>
        <filter id="cni8-brain-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={GLOW} floodOpacity="0.4" />
        </filter>
      </defs>
      {/* Brain outline */}
      <path
        d="M200 40 C120 40 60 80 55 140 C50 190 70 230 90 260 C105 280 120 310 160 320 C180 325 200 330 200 330 C200 330 220 325 240 320 C280 310 295 280 310 260 C330 230 350 190 345 140 C340 80 280 40 200 40Z"
        fill="none" stroke={GLOW} strokeWidth="2.5" opacity={0.35}
        filter="url(#cni8-brain-glow)"
      />
      {/* Center line */}
      <line x1="200" y1="50" x2="200" y2="320" stroke={GLOW} strokeWidth="1" opacity={0.15} strokeDasharray="6 4" />
      {/* Sulci curves */}
      <path d="M140 120 Q170 130 200 115 Q230 100 260 120" fill="none" stroke={GLOW} strokeWidth="1.5" opacity={0.2} />
      <path d="M120 180 Q160 195 200 180 Q240 165 280 180" fill="none" stroke={GLOW} strokeWidth="1.5" opacity={0.2} />
      <path d="M140 240 Q170 255 200 245 Q230 235 260 245" fill="none" stroke={GLOW} strokeWidth="1.5" opacity={0.15} />

      {/* 5 zone dots */}
      {zones.map((z, i) => {
        const dotDelay = delay + i * 6;
        const dotP = sp(frame, dotDelay, FPS, SPRINGS.elastic);
        const isLit = i < litDots;
        const baseOp = isLit ? 0.9 : 0.1;
        const pulse = isLit ? 1 + Math.sin(frame * 0.1 + i) * 0.15 : 1;
        const dotScale = interpolate(dotP, [0, 1], [0, 1]);
        const glowR = isLit ? 25 : 8;
        const dotColor = isLit ? GLOW : TX_MUTED;

        return (
          <g key={i}>
            {/* Glow */}
            {isLit && (
              <circle cx={z.cx} cy={z.cy} r={glowR * pulse}
                fill={GLOW} opacity={0.15 * dotScale} filter="url(#cni8-brain-glow)" />
            )}
            {/* Dot */}
            <circle cx={z.cx} cy={z.cy} r={8 * dotScale}
              fill={dotColor} opacity={baseOp * dotScale} />
            {/* Ring */}
            <circle cx={z.cx} cy={z.cy} r={14 * pulse * dotScale}
              fill="none" stroke={dotColor} strokeWidth="1.5"
              opacity={baseOp * 0.5 * dotScale} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── WORD BUBBLE ──────────────────────────────────────────────────────────
const WordBubble: React.FC<{
  frame: number; delay: number; size: number;
}> = ({ frame, delay, size }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const w = size;
  const h = size * 0.6;
  const breathe = 1 + Math.sin(frame * 0.08) * 0.01;

  return (
    <div style={{
      width: w, height: h, position: "relative",
      transform: `scale(${scale * breathe})`,
      opacity: interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
    }}>
      <svg viewBox="0 0 300 180" width={w} height={h}>
        <defs>
          <filter id="cni8-bubble-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={GLOW} floodOpacity="0.25" />
          </filter>
        </defs>
        <rect x="10" y="10" rx="20" ry="20" width="280" height="130"
          fill="none" stroke={GLOW} strokeWidth="2" opacity={0.5}
          filter="url(#cni8-bubble-glow)" />
        {/* Tail */}
        <path d="M80 140 L60 170 L110 140" fill="none" stroke={GLOW} strokeWidth="2" opacity={0.4} />
        {/* Inner text lines */}
        {[0, 1, 2].map(j => {
          const lineP = sp(frame, delay + 6 + j * 4, FPS, SPRINGS.snappy);
          const lineW = interpolate(lineP, [0, 1], [0, 100 + (2 - j) * 50]);
          return (
            <rect key={j} x="35" y={35 + j * 30} rx="3" ry="3"
              width={lineW} height={8}
              fill={GLOW} opacity={0.2 * interpolate(lineP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── FLEX WORD ROW ────────────────────────────────────────────────────────
const FlexWords: React.FC<{
  words: Array<{ text: string; emphasis?: boolean; gold?: boolean }>;
  frame: number; delay: number;
  x: number; y: number; maxW?: number; align?: "left" | "center" | "right";
}> = ({ words, frame, delay, x, y, maxW = W - ML - MR, align = "left" }) => (
  <div style={{
    position: "absolute", left: x, top: y, maxWidth: maxW,
    display: "flex", flexWrap: "wrap", gap: "4px 14px",
    justifyContent: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
  }}>
    {words.map((w, i) => {
      const wP = sp(frame, delay + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
      const colShift = interpolate(wP, [0.5, 1], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
      return (
        <span key={i} style={{
          fontFamily: inter, fontSize: w.emphasis ? 54 : 38,
          fontWeight: w.emphasis ? 700 : 300,
          color: w.gold ? GOLD : w.emphasis ? TX : `rgb(${136 + colShift * 119},${153 + colShift * 102},${170 + colShift * 85})`,
          opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          transform: `scale(${interpolate(wP, [0, 1], [0.85, 1])})`,
          display: "inline-block", lineHeight: 1.3,
        }}>
          {w.text}
        </span>
      );
    })}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "5 ZONES" — Brain with 5 glowing dots
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 84;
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

  const cam = useCamera(frame, "i8s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "5 ZONES" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="STORY" f={fl} s="cni8g1" fs={240} x={-40} y={500}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni8-lr1" />
          {/* BRIGHT GLOW frame 0 — globe aura */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 350 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.3, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — Globe as visual anchor (smaller, top-right) */}
        <div style={{
          position: "absolute", left: W - MR + 60 - 200, top: MT + 60 + 250,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.3, 0.5], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={180} />
        </div>

        {/* Z2 — Brain SVG centered with 5 dots activating */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 200, top: 650 + 60,
          transform: pxZ(2, cam),
          opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}>
          <BrainSvg frame={fl} size={400} litDots={5} delay={8} />
        </div>

        {/* Z3 — Text (safe margins, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word-by-word */}
          <FlexWords
            words={[
              { text: "Le" }, { text: "storytelling", emphasis: true },
              { text: "active" },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* "5 ZONES" accent */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 440 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 90, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                5 ZONES
              </div>
            </ChromaticAberration>
          </div>

          {/* Sub-text */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 560 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 26, fontWeight: 300,
            color: TX_MUTED, letterSpacing: "0.15em",
            opacity: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.7], {
              extrapolateRight: "clamp",
            }),
          }}>
            du cerveau
          </div>

          {/* Flash on accent */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [18, 21], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third line */}
        <div style={{
          position: "absolute", left: 300 + 60, top: H - MB + 60 - 40,
          width: 480, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />

        {/* Z4 — Foreground */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni8bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni8dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "2 ZONES" — Brain muted, 5 vs 2 comparison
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

  const cam = useCamera(frame, "i8s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "2 ZONES" accent
  const accentP = sp(fl, 18, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur2 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI2 = interpolate(fl, [22, 26, 34], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 24;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3 * skD : 0;

  // Counter: 5 vs 2 comparison
  const counterP = sp(fl, 30, FPS, SPRINGS.snappy);
  const fiveScale = interpolate(counterP, [0, 1], [0.8, 1]);
  const twoScale = interpolate(counterP, [0, 1], [0.8, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="FACTS" f={fl} s="cni8g2" fs={220} x={-30} y={550}
            c="rgba(136,153,170,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni8-lr2" />
        </div>

        {/* Z1 — Brain (muted, only 2 dots lit) centered */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 180, top: 650 + 60,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 3, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.7], {
            extrapolateRight: "clamp",
          }),
        }}>
          <BrainSvg frame={fl} size={360} litDots={2} delay={6} />
        </div>

        {/* Z2 — Divider + number comparison */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* VS divider */}
          <div style={{
            position: "absolute", left: W / 2 + 60, top: MT + 60 + 140,
            width: 2, height: 180,
            background: `linear-gradient(to bottom, transparent, ${TX_MUTED}30, transparent)`,
            opacity: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 0.5]),
          }} />

          {/* Number 5 (left, gold) */}
          <div style={{
            position: "absolute", left: ML + 60 + 80, top: MT + 60 + 160,
            fontFamily: inter, fontSize: 120, fontWeight: 900,
            color: GOLD, lineHeight: 1,
            textShadow: `0 0 60px ${GOLD}40`,
            opacity: interpolate(sp(fl, 32, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${fiveScale})`,
          }}>
            5
          </div>

          {/* Number 2 (right, muted) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 80, top: MT + 60 + 160,
            fontFamily: inter, fontSize: 120, fontWeight: 900,
            color: TX_MUTED, lineHeight: 1,
            opacity: interpolate(sp(fl, 34, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.6], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${twoScale})`,
          }}>
            2
          </div>

          {/* Dashed circle accent around brain */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 630 + 60,
            width: 400, height: 400,
          }} viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="180" fill="none"
              stroke={TX_MUTED} strokeWidth="1.5" strokeDasharray="10 8"
              opacity={0.2}
              style={{ transform: `rotate(${fl * 0.4}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <FlexWords
            words={[
              { text: "Les" }, { text: "faits" },
              { text: "en" }, { text: "activent" },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* "2 ZONES" accent below */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 440 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI2}>
              <div style={{
                fontFamily: inter, fontSize: 80, fontWeight: 900,
                color: TX_MUTED, lineHeight: 1.1,
                textShadow: `0 0 40px ${TX_MUTED}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur2}px)`,
                display: "inline-block",
              }}>
                2 ZONES
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash on accent */}
          {fl >= 22 && fl <= 25 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [22, 25], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: H - MB + 60 - 30,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          STORYTELLING vs FACTS
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni8bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni8dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "RACONTE" — Mascot storyteller + word bubble + rain
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i8s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "RACONTE" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur3 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI3 = interpolate(fl, [18, 22, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Word bubble
  const bubbleP = sp(fl, 6, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="TELL" f={fl} s="cni8g3" fs={220} x={-30} y={500}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={12} seed="cni8-lr3" />
        </div>

        {/* Z1 — Glow behind mascot */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: ML + 60 + 20, top: 700 + 60,
            width: 350, height: 400, borderRadius: "50%",
            background: `radial-gradient(ellipse, ${GLOW}25, transparent 70%)`,
            opacity: 0.2, filter: "blur(30px)",
          }} />
        </div>

        {/* Z2 — Mascot + word bubble */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Mascot center-left */}
          <div style={{
            position: "absolute", left: ML + 60 + 60, top: 800 + 60,
            opacity: interpolate(sp(fl, 3, FPS, SPRINGS.elastic), [0, 0.15], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.elastic), [0, 1], [0.5, 1])})`,
          }}>
            <Mascot frame={fl} size={180} />
          </div>

          {/* Word bubble expanding from mascot */}
          <div style={{
            position: "absolute", left: ML + 60 + 220, top: 700 + 60,
            opacity: interpolate(bubbleP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <WordBubble frame={fl} delay={6} size={320} />
          </div>

          {/* Dashed circle */}
          <svg style={{
            position: "absolute", left: ML + 60, top: 780 + 60,
            width: 300, height: 300,
          }} viewBox="0 0 300 300">
            <circle cx="150" cy="150" r="130" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.3}
              style={{ transform: `rotate(${-fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <FlexWords
            words={[
              { text: "Raconte", emphasis: true, gold: true },
              { text: "une" }, { text: "histoire" },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* "RACONTE" accent center-left */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 420 + 60,
            textAlign: "left",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 88, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur3}px)`,
                display: "inline-block",
              }}>
                RACONTE
              </div>
            </ChromaticAberration>
          </div>

          {/* "si tu veux qu'on retienne" sub */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 540 + 60,
            fontFamily: inter, fontSize: 28, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.4,
            opacity: interpolate(sp(fl, 22, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.8], {
              extrapolateRight: "clamp",
            }),
          }}>
            si tu veux qu'on retienne.
          </div>

          {/* Flash on accent */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(200,168,50,${interpolate(fl, [18, 21], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          NARRATION
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni8bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni8dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter8: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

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
