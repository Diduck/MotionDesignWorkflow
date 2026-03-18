/**
 * CryptoNarratorIter9 — "L'effet Dunning-Kruger : les incompétents se surestiment,
 * les experts se sous-estiment. La connaissance engendre le doute."
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 9 — connaissance/doute/psychologie
 *
 * SAFE MARGINS: left>=120px, right>=120px, top>=200px, bottom>=200px
 * All text uses flex layout (no position absolute overlap)
 * Frame 0 bright element (globe glow)
 * Visual anchor every scene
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
const RED_ACCENT = "#e05040";

const FPS = 24;
const W = 1080;
const H = 1920;

const ML = 120;
const MR = 120;
const MT = 200;
const MB = 200;

// ─── CAMERA ────────────────────────────────────────────────────────────────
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
  frame, count = 10, seed = "cni9-lr",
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

// ─── GLOBE ─────────────────────────────────────────────────────────────────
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

// ─── DK CURVE SVG ──────────────────────────────────────────────────────────
const DKCurve: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = frame - delay;
  const drawP = interpolate(fl, [0, 40], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // Total path length ~720
  const totalLen = 720;
  const dashOffset = totalLen * (1 - drawP);

  return (
    <svg viewBox="0 0 600 350" width={520} height={300} style={{ overflow: "visible" }}>
      {/* Axes */}
      <line x1="60" y1="300" x2="560" y2="300"
        stroke={TX_MUTED} strokeWidth="1.5" opacity={0.4} />
      <line x1="60" y1="300" x2="60" y2="30"
        stroke={TX_MUTED} strokeWidth="1.5" opacity={0.4} />

      {/* Axis labels */}
      <text x="300" y="340" textAnchor="middle"
        fontFamily={inter} fontSize="16" fontWeight={300}
        fill={TX_MUTED} opacity={0.6}>
        COMPETENCE
      </text>
      <text x="20" y="170" textAnchor="middle"
        fontFamily={inter} fontSize="16" fontWeight={300}
        fill={TX_MUTED} opacity={0.6}
        transform="rotate(-90, 20, 170)">
        CONFIANCE
      </text>

      {/* DK Curve: rise -> peak -> valley -> gradual rise */}
      <path
        d="M80 280 C120 270 140 100 190 60 C220 35 250 180 300 250 C340 300 380 260 420 200 C460 150 500 110 540 90"
        fill="none" stroke={GOLD} strokeWidth="3.5"
        strokeDasharray={totalLen}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        filter="url(#cni9-curve-glow)"
      />

      {/* Glow filter */}
      <defs>
        <filter id="cni9-curve-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={GOLD} floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Peak label */}
      {drawP > 0.3 && (
        <text x="190" y="45" textAnchor="middle"
          fontFamily={inter} fontSize="14" fontWeight={700}
          fill={GOLD}
          opacity={interpolate(drawP, [0.3, 0.5], [0, 0.8], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
          Mt Stupid
        </text>
      )}

      {/* Valley label */}
      {drawP > 0.55 && (
        <text x="310" y="280" textAnchor="middle"
          fontFamily={inter} fontSize="14" fontWeight={700}
          fill={GLOW}
          opacity={interpolate(drawP, [0.55, 0.75], [0, 0.8], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
          Valley of Despair
        </text>
      )}
    </svg>
  );
};

// ─── SILHOUETTE (standing tall vs hunched) ─────────────────────────────────
const SilhouetteTall: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const pulse = 0.4 + Math.sin(frame * 0.04) * 0.03;
  return (
    <svg viewBox="0 0 200 500" width={size} height={size * 2.5}>
      {/* Head */}
      <ellipse cx="100" cy="60" rx="35" ry="40" fill="#1a2a50" />
      {/* Body — upright, confident */}
      <path d="M100 100 C75 100 55 120 50 150 L40 260 L45 350 L55 420 L75 480 L90 480 L80 350 L85 250 L100 200 L115 250 L120 350 L110 480 L125 480 L145 420 L155 350 L160 260 L150 150 C145 120 125 100 100 100Z"
        fill="#1a2a50" />
      {/* Eyes — glowing slit */}
      <ellipse cx="88" cy="55" rx="5" ry="3" fill={TX} opacity={pulse} filter="url(#cni9-eye-glow)" />
      <ellipse cx="112" cy="55" rx="5" ry="3" fill={TX} opacity={pulse} filter="url(#cni9-eye-glow)" />
      {/* Edge glow */}
      <ellipse cx="100" cy="60" rx="36" ry="41" fill="none" stroke={GLOW} strokeWidth="2" opacity={0.3} />
      <defs>
        <filter id="cni9-eye-glow">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
    </svg>
  );
};

const SilhouetteHunched: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const pulse = 0.35 + Math.sin(frame * 0.04 + 1) * 0.03;
  return (
    <svg viewBox="0 0 200 500" width={size} height={size * 2.5}>
      {/* Head — slightly tilted down */}
      <ellipse cx="110" cy="80" rx="32" ry="38" fill="#1a2a50" />
      {/* Body — hunched, smaller posture */}
      <path d="M110 118 C88 120 70 140 65 170 L58 270 L60 360 L68 430 L80 480 L92 480 L85 360 L88 270 L100 220 L112 270 L115 360 L108 480 L120 480 L132 430 L140 360 L142 270 L135 170 C130 140 118 120 110 118Z"
        fill="#1a2a50" />
      {/* Eyes */}
      <ellipse cx="100" cy="76" rx="4" ry="3" fill={TX} opacity={pulse} filter="url(#cni9-eye-glow2)" />
      <ellipse cx="120" cy="76" rx="4" ry="3" fill={TX} opacity={pulse} filter="url(#cni9-eye-glow2)" />
      {/* Edge glow */}
      <ellipse cx="110" cy="80" rx="33" ry="39" fill="none" stroke={GLOW} strokeWidth="2" opacity={0.25} />
      <defs>
        <filter id="cni9-eye-glow2">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
    </svg>
  );
};

// ─── CONFIDENCE BAR ────────────────────────────────────────────────────────
const ConfidenceBar: React.FC<{
  frame: number; delay: number; height: number;
  color: string; label: string; maxH: number;
}> = ({ frame, delay, height, color, label, maxH }) => {
  const barP = sp(frame, delay, FPS, { stiffness: 200, damping: 14, mass: 0.6 });
  const barH = interpolate(barP, [0, 1], [maxH * 0.08, height]);
  const barOp = interpolate(barP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
      opacity: barOp,
    }}>
      <div style={{
        fontFamily: inter, fontSize: 14, fontWeight: 700,
        color, letterSpacing: "0.1em", textTransform: "uppercase",
      }}>
        {label}
      </div>
      <div style={{
        width: 48, height: maxH, borderRadius: 6,
        background: `rgba(255,255,255,0.04)`,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: barH, borderRadius: 6,
          background: `linear-gradient(to top, ${color}20, ${color})`,
          boxShadow: `0 0 20px ${color}40`,
        }} />
      </div>
    </div>
  );
};

// ─── FLEX WORDS ────────────────────────────────────────────────────────────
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
      const baseColor = w.gold
        ? GOLD
        : w.emphasis
          ? TX
          : `rgb(${136 + colShift * 119},${153 + colShift * 102},${170 + colShift * 85})`;
      return (
        <span key={i} style={{
          fontFamily: inter, fontSize: w.emphasis || w.gold ? 54 : 38,
          fontWeight: w.emphasis || w.gold ? 700 : 300,
          color: baseColor,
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

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DK Curve + "DUNNING-KRUGER" + Globe bright f0
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 84;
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

  const cam = useCamera(frame, "i9s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "DUNNING-KRUGER" accent
  const accentP = sp(fl, 12, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlurV = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [16, 20, 28], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake
  const shakeF = 18;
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
          <Ghost t="KRUGER" f={fl} s="cni9g1" fs={260} x={-50} y={450}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni9-lr1" />
          {/* BRIGHT GLOW frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 350 + 60,
            width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.35, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — Globe (small, top-right visual anchor) */}
        <div style={{
          position: "absolute", left: W - MR + 60 - 280, top: MT + 60 + 20,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.4, 0.65], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={240} />
        </div>

        {/* Z2 — DK Curve (center) */}
        <div style={{
          position: "absolute", left: ML + 60 + 40, top: 680 + 60,
          transform: pxZ(2, cam),
          opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}>
          <DKCurve frame={fl} delay={8} />
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word-by-word intro */}
          <FlexWords
            words={[
              { text: "L'effet" },
              { text: "Dunning-Kruger", emphasis: true },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* "DUNNING-KRUGER" accent center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 480 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 62, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlurV}px)`,
                display: "inline-block",
              }}>
                DUNNING-KRUGER
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash on impact */}
          {fl >= 16 && fl <= 19 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [16, 19], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Dashed circle accent around globe */}
        <svg style={{
          position: "absolute", left: W - MR + 60 - 320, top: MT + 60 - 20,
          width: 320, height: 320,
          transform: pxZ(2, cam),
        }} viewBox="0 0 320 320">
          <circle cx="160" cy="160" r="140" fill="none"
            stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
            opacity={0.35}
            style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
          />
        </svg>

        {/* Z4 — Foreground */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni9bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni9dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Split: INCOMPETENT (tall, high bar) vs EXPERT (hunched, low bar)
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80;
  const END = 164;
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

  const cam = useCamera(frame, "i9s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "INCOMPETENT" accent
  const accentLP = sp(fl, 10, FPS, SPRINGS.elastic);
  // "EXPERT" accent
  const accentRP = sp(fl, 20, FPS, SPRINGS.elastic);
  const chromaI2 = interpolate(fl, [24, 28, 36], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on expert reveal
  const shakeF = 26;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 4.5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3 * skD : 0;

  const halfW = (W - ML - MR) / 2;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="BIAS" f={fl} s="cni9g2" fs={220} x={-30} y={550}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni9-lr2" />
        </div>

        {/* Z1 — Center divider */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: W / 2 + 60, top: MT + 60,
            width: 2, height: H - MT - MB,
            background: `linear-gradient(to bottom, transparent, ${GLOW}30, transparent)`,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 1], [0, 0.5]),
          }} />
        </div>

        {/* Z2 — Silhouettes + bars */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* LEFT — Tall silhouette */}
          <div style={{
            position: "absolute", left: ML + 60 + 60, top: 580 + 60,
            opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0.7, 1])})`,
          }}>
            <SilhouetteTall frame={fl} size={120} />
          </div>

          {/* LEFT — High confidence bar */}
          <div style={{
            position: "absolute", left: ML + 60 + 220, top: 650 + 60,
          }}>
            <ConfidenceBar
              frame={fl} delay={12} height={280}
              color={GOLD} label="CONFIANCE" maxH={350}
            />
          </div>

          {/* RIGHT — Hunched silhouette */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 80, top: 620 + 60,
            opacity: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0.7, 1])})`,
          }}>
            <SilhouetteHunched frame={fl} size={110} />
          </div>

          {/* RIGHT — Low confidence bar */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 240, top: 650 + 60,
          }}>
            <ConfidenceBar
              frame={fl} delay={18} height={90}
              color={TX_MUTED} label="CONFIANCE" maxH={350}
            />
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* LEFT label */}
          <div style={{
            position: "absolute", left: ML + 60, top: MT + 60,
            width: halfW,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 28, fontWeight: 300,
              color: TX_MUTED, lineHeight: 1.4,
              opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}>
              les incompetents
            </div>
            <div style={{
              fontFamily: inter, fontSize: 48, fontWeight: 900,
              color: GOLD, lineHeight: 1.1, marginTop: 8,
              opacity: interpolate(accentLP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              textShadow: `0 0 40px ${GOLD}40`,
            }}>
              SE SURESTIMENT
            </div>
          </div>

          {/* RIGHT label */}
          <div style={{
            position: "absolute", left: W / 2 + 40 + 60, top: MT + 60,
            width: halfW,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 28, fontWeight: 300,
              color: TX_MUTED, lineHeight: 1.4,
              opacity: interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}>
              les experts
            </div>
            <div style={{ position: "relative", marginTop: 8 }}>
              <ChromaticAberration intensity={chromaI2}>
                <span style={{
                  fontFamily: inter, fontSize: 44, fontWeight: 900,
                  color: GLOW, lineHeight: 1.1,
                  textShadow: `0 0 40px ${GLOW}40`,
                  opacity: interpolate(accentRP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  display: "inline-block",
                }}>
                  SE SOUS-ESTIMENT
                </span>
              </ChromaticAberration>
            </div>
          </div>

          {/* "vs" center */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 500 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 36, fontWeight: 700,
            color: RED_ACCENT,
            opacity: interpolate(sp(fl, 16, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.65], {
              extrapolateRight: "clamp",
            }),
          }}>
            VS
          </div>
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: H - MB + 60 - 30,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          COGNITIVE BIAS
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni9bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni9dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Globe center + knowledge rays + "DOUTE"
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160;
  const END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i9s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Globe entrance
  const globeP = sp(fl, 3, FPS, SPRINGS.snappy);
  const globeScale = interpolate(globeP, [0, 1], [0.5, 1]);

  // Knowledge rays expanding outward
  const rayP = interpolate(fl, [8, 50], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // "DOUTE" accent
  const accentP = sp(fl, 16, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur3 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI3 = interpolate(fl, [20, 24, 32], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake
  const shakeF = 22;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  const globeCX = W / 2 + 60;
  const globeCY = 800 + 60;
  const globeSize = 600;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="DOUBT" f={fl} s="cni9g3" fs={240} x={-40} y={500}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni9-lr3" />
        </div>

        {/* Z1 — Knowledge rays from globe center */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            const rayLen = interpolate(rayP, [0, 1], [0, 280 + random(`ray${i}`) * 120]);
            const rx = globeCX + Math.cos(angle) * rayLen;
            const ry = globeCY + Math.sin(angle) * rayLen;
            const rayOp = interpolate(rayP, [0, 0.2, 0.8, 1], [0, 0.3, 0.3, 0.1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            return (
              <div key={i} style={{
                position: "absolute",
                left: globeCX, top: globeCY,
                width: Math.sqrt((rx - globeCX) ** 2 + (ry - globeCY) ** 2),
                height: 2,
                background: `linear-gradient(to right, ${GLOW}60, transparent)`,
                opacity: rayOp,
                transform: `rotate(${angle * 180 / Math.PI}deg)`,
                transformOrigin: "0 50%",
              }} />
            );
          })}
          {/* Glow behind globe */}
          <div style={{
            position: "absolute", left: globeCX - globeSize / 2, top: globeCY - globeSize / 2,
            width: globeSize, height: globeSize, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}30, transparent 70%)`,
            opacity: 0.25, filter: "blur(30px)",
          }} />
        </div>

        {/* Z2 — Globe center */}
        <div style={{
          position: "absolute",
          left: globeCX - globeSize / 2,
          top: globeCY - globeSize / 2,
          transform: pxZ(2, cam, `scale(${globeScale})`),
          opacity: interpolate(globeP, [0, 0.2], [0.5, 1], { extrapolateRight: "clamp" }),
        }}>
          <Globe frame={fl} size={globeSize} />
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "DOUTE" accent gold — top center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: MT + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 84, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur3}px)`,
                display: "inline-block",
              }}>
                DOUTE
              </div>
            </ChromaticAberration>
          </div>

          {/* Subtitle: "La connaissance engendre" */}
          <FlexWords
            words={[
              { text: "La" }, { text: "connaissance", emphasis: true },
              { text: "engendre", gold: true },
            ]}
            frame={fl} delay={22}
            x={ML + 60} y={H - MB + 60 - 140}
            maxW={W - ML - MR} align="center"
          />

          {/* Flash */}
          {fl >= 20 && fl <= 23 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(200,168,50,${interpolate(fl, [20, 23], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Dashed circle around globe */}
        <svg style={{
          position: "absolute",
          left: globeCX - globeSize / 2 - 30,
          top: globeCY - globeSize / 2 - 30,
          width: globeSize + 60, height: globeSize + 60,
          transform: pxZ(2, cam),
        }} viewBox="0 0 660 660">
          <circle cx="330" cy="330" r="310" fill="none"
            stroke={GOLD} strokeWidth="2.5" strokeDasharray="14 9"
            opacity={0.35}
            style={{ transform: `rotate(${-fl * 0.4}deg)`, transformOrigin: "center" }}
          />
        </svg>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          PSYCHOLOGY
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni9bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni9dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter9: React.FC = () => {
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
