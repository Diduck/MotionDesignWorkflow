/**
 * LeatherIrisIter2 — "Le syndrome de l'imposteur"
 * Design: leather-iris | Iteration 2
 * 10s = 240 frames @ 24fps, 4 scenes (faster D/L alternation)
 *
 * ITER1 FIXES APPLIED:
 * - Grain: 0.15 (was 0.06)
 * - FacelessFigure: included as SVG silhouette in S2
 * - 4 scenes (was 3) for faster D→L→D→L rhythm
 * - accent_soft (#d86070) used in S4 finale
 * - Giant single "?" in S1 (not scattered)
 *
 * CHOREOGRAPHY:
 * - S1 (dark, 2.3s): ONE GIANT "?" center + closed-slit eye watermark
 *   "IMPOSTEUR" TextScramble, center-aligned
 * - S2 (light, 2.4s): ProgressRing 70% + FacelessFigure silhouette behind
 *   "70%" CounterRoll full-screen stat, asterisks
 * - S3 (dark, 2.8s): Eye FULL OPEN + BEAM = APEX
 *   "DOUTES" slam right-aligned, RedDotArray
 * - S4 (light, 2.8s): "paradoxe" in accent_soft, contemplative
 *   Small eye closing motif, wide spotlight, finale hold
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  TextScramble, CounterRoll, CharStagger, SplitReveal,
  sp, SPRINGS, MaskExpand,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────
const DARK_BG = "#0a0a0a";
const LIGHT_BG = "#d8d4ce";
const SPOTLIGHT = "#f0ece6";
const ACCENT = "#e03028";
const ACCENT_SOFT = "#d86070";
const DARK_RED_GLOW = "#8b1a1a";
const TEXT_ON_DARK = "#f0ece6";
const TEXT_ON_LIGHT = "#1a1a1a";
const ORNAMENT_STROKE = "#2a2a2a";
const QUESTION_GRAY = "#4a4a4a";
const EYE_SCLERA = "#f5f5f0";
const EYE_PUPIL = "#1a0808";
const FPS = 24;
const W = 1080;
const H = 1920;
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── SHARED ─────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PX[z] ?? 0)}px, ${cam.wY * (PX[z] ?? 0)}px)`,
});

const LeatherTexture: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 82 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`li8-lth-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={seed} stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#li8-lth-${seed})`} opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number; fid?: string;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0, fid = "li8-eg" }) => {
  const w = size;
  const h = Math.max(size * 0.47 * openAmount, 4);
  const irisR = size * 0.18 * irisScale;
  const pupilR = size * 0.08;
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.03;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id={fid}>
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter={`url(#${fid})`} />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

const DecoLine: React.FC<{ y: number; frame: number; color?: string; width?: number; left?: number }> = ({
  y, frame, color = TEXT_ON_DARK, width = 600, left = 180,
}) => {
  const drawP = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  return <div style={{ position: "absolute", left, top: y, width: width * drawP, height: 1.5, backgroundColor: color, opacity: 0.12 }} />;
};

const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li8-dg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li8-dg)" />
    </svg>
  </div>
);

const RedDotArray: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({ frame, delay, cx, cy }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const p = sp(frame, delay + i * 2, FPS, SPRINGS.snappy);
      const pulse = 1 + Math.sin(frame * 0.13 + i * 0.8) * 0.04;
      return (
        <div key={i} style={{
          position: "absolute",
          left: cx + Math.cos(angle) * 150 - 15, top: cy + Math.sin(angle) * 150 - 15,
          width: 30, height: 30, borderRadius: "50%", backgroundColor: ACCENT,
          boxShadow: `0 0 15px ${ACCENT}, 0 0 30px ${DARK_RED_GLOW}`,
          opacity: p, transform: `scale(${p * pulse})`,
        }} />
      );
    })}
  </>
);

// ─── FACELESS FIGURE SVG (silhouette, iter1 fix) ────────────────────────
const FacelessFigureSVG: React.FC<{ frame: number; opacity?: number; height?: number }> = ({
  frame, opacity = 0.12, height = 700,
}) => {
  const breathe = 1 + Math.sin(frame * 0.04) * 0.005;
  const w = height * 0.45;
  return (
    <svg width={w} height={height} viewBox="0 0 200 440" style={{ overflow: "visible", opacity }}>
      <defs>
        <linearGradient id="li8-fig-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TEXT_ON_DARK} stopOpacity="0.15" />
          <stop offset="40%" stopColor={TEXT_ON_DARK} stopOpacity="0.1" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <radialGradient id="li8-fig-mask" cx="0.5" cy="0.2" r="0.6">
          <stop offset="0%" stopColor={EYE_SCLERA} stopOpacity="0.25" />
          <stop offset="100%" stopColor={EYE_SCLERA} stopOpacity="0.05" />
        </radialGradient>
      </defs>
      <g transform={`scale(${breathe}) translate(${(1 - breathe) * 100}, ${(1 - breathe) * 220})`}>
        {/* Head — featureless oval mask */}
        <ellipse cx="100" cy="50" rx="38" ry="48" fill="url(#li8-fig-mask)" />
        {/* Shoulders + torso */}
        <path d="M40 100 Q100 85 160 100 L155 280 Q100 290 45 280 Z" fill="url(#li8-fig-grad)" />
        {/* Legs hint */}
        <path d="M55 280 L50 420 L70 420 L80 290" fill="url(#li8-fig-grad)" opacity="0.5" />
        <path d="M125 280 L130 420 L150 420 L140 290" fill="url(#li8-fig-grad)" opacity="0.5" />
        {/* Rim light */}
        <ellipse cx="100" cy="50" rx="40" ry="50" fill="none" stroke={ACCENT} strokeWidth="1" opacity="0.15" />
        <path d="M38 100 Q100 83 162 100 L157 282 Q100 292 43 282 Z" fill="none" stroke={TEXT_ON_DARK} strokeWidth="0.8" opacity="0.08" />
      </g>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: ONE GIANT "?" center + closed-slit eye watermark
//  "IMPOSTEUR" TextScramble center-aligned
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 55;
  const fl = frame;
  if (fl < 0 || fl > END + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [-60, 0], { easing: eOut, extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [40, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8;
  const exitX = exitP * 350;
  const exitY = exitP * -200;
  const cam = useCamera(frame, "li8s1");

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camB = Math.max(openBlur, exitBlur);

  const spotCx = 540 + noise2D("li8sp1x", frame * 0.005, 0) * 5;
  const spotCy = 750 + noise2D("li8sp1y", frame * 0.004, 0.5) * 4;

  // Giant "?" entrance — scale from 0
  const qP = sp(fl, 2, FPS, { stiffness: 80, damping: 14, mass: 1.2 });
  const qScale = interpolate(qP, [0, 1], [0.3, 1]);
  const qOp = interpolate(qP, [0, 0.2], [0, 0.55], { extrapolateRight: "clamp" });
  const qRot = noise2D("li8qr", fl * 0.01, 0) * 2;

  // Connector "le syndrome"
  const connP = sp(fl, 6, FPS, { stiffness: 100, damping: 24, mass: 1 });
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Keyword "IMPOSTEUR" TextScramble
  const kDelay = 12;
  const kChroma = interpolate(fl, [kDelay, kDelay + 4, kDelay + 14], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kFlash = interpolate(fl, [kDelay + 2, kDelay + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow = kFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} seed={82} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.06) 0%, transparent 40%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 750px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.25 }} />

        {/* Z0 — Closed-slit eye watermark + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <svg width="800" height="20" viewBox="0 0 800 20" style={{ position: "absolute", left: 140, top: 350, opacity: 0.08, overflow: "visible" }}>
            <defs><filter id="li8-slit-glow"><feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={ACCENT} floodOpacity="0.4" /></filter></defs>
            <ellipse cx="400" cy="10" rx="400" ry="10" fill={EYE_SCLERA} filter="url(#li8-slit-glow)" />
            <circle cx="400" cy="10" r="8" fill={ACCENT} />
          </svg>
          <Ghost t="FRAUD" f={fl} s="li8g1a" fs={300} x={-30} y={180} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="DOUBT" f={fl} s="li8g1b" fs={220} x={250} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        {/* Z1 — deco + grid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
          <DecoLine y={530} frame={fl} color={TEXT_ON_DARK} width={500} left={100} />
          <DecoLine y={1520} frame={fl} color={ACCENT} width={400} left={580} />
        </div>

        {/* Z2 — GIANT "?" as composition element + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_DARK} sp={0.3} sd="li8d1" />
          {/* Giant question mark — THE hero visual of this scene */}
          <div style={{
            position: "absolute", left: 540 - 200, top: 500,
            fontSize: 500, fontFamily: inter, fontWeight: 900,
            color: "transparent", WebkitTextStroke: `4px ${QUESTION_GRAY}`,
            transform: `scale(${qScale}) rotate(${qRot}deg)`, opacity: qOp,
            transformOrigin: "center center",
          }}>?</div>
        </div>

        {/* Z3 — Text center */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 680, textAlign: "center" as const,
            opacity: connOp,
          }}>
            <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_DARK }}>le syndrome</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 740, textAlign: "center" as const }}>
            <ChromaticAberration intensity={kChroma}>
              <TextScramble
                text="imposteur"
                delay={kDelay} duration={16} fontSize={130} fontWeight={900}
                fontFamily={inter} color={kFlash < 1 ? "#ffffff" : ACCENT}
                scrambleColor={ACCENT}
                style={{ textShadow: kGlow, letterSpacing: "-0.02em" }}
              />
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 25, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>you are not enough</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="li8bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.15} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: ProgressRing 70% + FacelessFigure silhouette
//  "70%" CounterRoll stat, asterisks
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 53;
  const END = 110;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openY = interpolate(openP, [0, 1], [-70, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8;
  const exitX = exitP * -400;
  const cam = useCamera(frame, "li8s2");

  const IMPACT2 = 14;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 10);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 4.2) * 8 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.5) * 5 * skD2 : 0;
  const camX = cam.wX + exitX + skX2;
  const camY = cam.wY + openY + skY2;

  const spotCx = 540 + noise2D("li8sp2x", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li8sp2y", frame * 0.004, 0.5) * 3;

  // ProgressRing 70%
  const ringR = 160;
  const ringCirc = 2 * Math.PI * ringR;
  const ringP = interpolate(fl, [8, 35], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const ringOffset = ringCirc * (1 - ringP);

  // "70%" CounterRoll
  const accP = sp(fl, 14, FPS, SPRINGS.slam);
  const accScale = interpolate(accP, [0, 1], [2.2, 1]);
  const accOp = interpolate(accP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accBlur = interpolate(accP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accChroma = interpolate(fl, [14, 18, 28], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accFlash = interpolate(fl, [16, 19], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accGlow = accFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Connector
  const connP2 = sp(fl, 8, FPS, { stiffness: 100, damping: 24, mass: 1 });
  // Support
  const supP2 = sp(fl, 24, FPS, SPRINGS.snappy);

  const llP2 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.1)})`,
        filter: (openBlur + exitBlur) > 0.1 ? `blur(${openBlur + exitBlur}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

        {/* Z0 — Ghost + DotGrid + FacelessFigure silhouette */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="MASK" f={fl} s="li8g2a" fs={280} x={30} y={200} c="rgba(26,26,26,0.05)" fontFamily={inter} />
          <Ghost t="FAKE" f={fl} s="li8g2b" fs={200} x={-20} y={1350} c="rgba(26,26,26,0.035)" fontFamily={inter} />
          <DotGrid opacity={0.06} />
          {/* FacelessFigure — large silhouette behind ring */}
          <div style={{ position: "absolute", left: 540 - 160, top: 350 }}>
            <FacelessFigureSVG frame={fl} opacity={0.1} height={700} />
          </div>
        </div>

        {/* Z1 — Asterisks + deco */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <div style={{ position: "absolute", right: 55, top: 95 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          <div style={{ position: "absolute", left: 55, bottom: 95 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${-(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          <DecoLine y={600} frame={fl} color={TEXT_ON_LIGHT} width={450} left={315} />
          <DecoLine y={1200} frame={fl} color={TEXT_ON_LIGHT} width={350} left={365} />
          <DecoLine y={1530} frame={fl} color={ACCENT} width={400} left={340} />
        </div>

        {/* Z2 — ProgressRing + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_LIGHT} sp={0.25} sd="li8d2" />
          {/* ProgressRing 70% — centered */}
          <svg width={ringR * 2 + 40} height={ringR * 2 + 40} style={{ position: "absolute", left: 540 - ringR - 20, top: 550 }}>
            <circle cx={ringR + 20} cy={ringR + 20} r={ringR} fill="none" stroke={TEXT_ON_LIGHT} strokeWidth={5} opacity={0.1} />
            <circle cx={ringR + 20} cy={ringR + 20} r={ringR} fill="none" stroke={ACCENT} strokeWidth={8}
              strokeDasharray={ringCirc} strokeDashoffset={ringOffset}
              strokeLinecap="round" transform={`rotate(-90 ${ringR + 20} ${ringR + 20})`}
              opacity={0.8} filter={`drop-shadow(0 0 8px ${ACCENT})`} />
          </svg>
        </div>

        {/* Z3 — Text center */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 700, textAlign: "center" as const,
            opacity: interpolate(connP2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_LIGHT }}>touche</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 740, textAlign: "center" as const }}>
            <ChromaticAberration intensity={accChroma}>
              <div style={{
                transform: `scale(${accScale})`, transformOrigin: "center center",
                opacity: accOp, filter: accBlur > 0.1 ? `blur(${accBlur}px)` : undefined,
              }}>
                <CounterRoll
                  from={0} to={70} delay={14} duration={18}
                  fontSize={170} fontWeight={900} fontFamily={inter}
                  color={accFlash < 1 ? TEXT_ON_LIGHT : ACCENT} suffix="%"
                  style={{ textShadow: accGlow, letterSpacing: "-0.03em", textAlign: "center" as const }}
                />
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 940, textAlign: "center" as const,
            opacity: interpolate(supP2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP2, [0, 1], [25, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_LIGHT }}>des performants</span>
          </div>
          {/* Mid-basse ghost word */}
          <div style={{
            position: "absolute", left: 250, top: 1250,
            fontFamily: inter, fontSize: 55, fontWeight: 900, color: "rgba(26,26,26,0.04)",
          }}>SYNDROME</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={TEXT_ON_LIGHT} sd="li8bk2" />
        </div>
      </div>
      <LightLeak progress={llP2} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP2} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.12} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 3 — DARK APEX: Eye opens + beam drops, "DOUTES" right-aligned
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 108;
  const END = 175;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 80, damping: 16, mass: 1.2 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.2, 1]);
  const openY = interpolate(openP, [0, 1], [80, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8;
  const exitY = exitP * 300;
  const cam = useCamera(frame, "li8s3");

  const IMPACT3 = 18;
  const skD3 = Math.max(0, 1 - (fl - IMPACT3) / 12);
  const skX3 = fl >= IMPACT3 ? Math.sin(fl * 4.2) * 10 * skD3 : 0;
  const skY3 = fl >= IMPACT3 ? Math.cos(fl * 5.5) * 7 * skD3 : 0;
  const camX = cam.wX + skX3;
  const camY = cam.wY + openY + exitY + skY3;

  const spotCx = 540 + noise2D("li8sp3x", frame * 0.005, 0) * 4;
  const spotCy = 550 + noise2D("li8sp3y", frame * 0.004, 0.5) * 3;

  // Eye opens
  const eyeOpenP = sp(fl, 4, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.05, 1], { extrapolateRight: "clamp" });
  const irisScaleP = sp(fl, 8, FPS, SPRINGS.elastic);

  // Beam
  const beamScaleY = sp(fl, 10, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  // Keyword "DOUTES" slam
  const kP3 = sp(fl, 18, FPS, SPRINGS.slam);
  const kScale3 = interpolate(kP3, [0, 1], [0, 1]);
  const kBlur3 = interpolate(kP3, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
  const kChroma3 = interpolate(fl, [18, 22, 32], [0, 3.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kFlash3 = interpolate(fl, [20, 23], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow3 = kFlash3 >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Connector
  const connP3 = sp(fl, 12, FPS, { stiffness: 100, damping: 24, mass: 1 });

  const llP3 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: (openBlur + exitBlur) > 0.1 ? `blur(${openBlur + exitBlur}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} seed={85} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.06) 0%, transparent 40%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 450px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.35 + Math.sin(fl * 0.06) * 0.08 }} />

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="FEAR" f={fl} s="li8g3a" fs={300} x={-30} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="WEAK" f={fl} s="li8g3b" fs={200} x={300} y={1430} c="rgba(255,255,255,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — question marks (3, varied) + deco */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 100, y: 300, size: 190, phase: 0 },
            { x: 830, y: 900, size: 160, phase: 1.8 },
            { x: 200, y: 1350, size: 145, phase: 3.2 },
          ].map((m, i) => {
            const dx = noise2D(`li8q3x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li8q3y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={430} frame={fl} color={TEXT_ON_DARK} width={350} left={630} />
          <DecoLine y={1510} frame={fl} color={ACCENT} width={500} left={80} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        {/* Z2 — Eye + Beam + RedDots + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li8d3" />
          <div style={{ position: "absolute", left: 540 - 175, top: 380 }}>
            <MaskExpand delay={4} shape="horizontal" springConfig={{ stiffness: 60, damping: 14, mass: 1.5 }} id="li8-iris3">
              <EyeIcon openAmount={eyeOpen} size={350} irisScale={irisScaleP} pulseFrame={fl} fid="li8-eg3" />
            </MaskExpand>
          </div>
          {/* Beam */}
          <div style={{
            position: "absolute", left: 540 - 40, top: 540,
            width: 80, height: 1380,
            backgroundColor: ACCENT,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            transformOrigin: "top center",
            transform: `scaleY(${interpolate(beamScaleY, [0, 1], [0, 1])})`,
            opacity: interpolate(beamScaleY, [0, 0.1], [0, 0.85], { extrapolateRight: "clamp" }),
          }} />
          <RedDotArray frame={fl} delay={6} cx={540} cy={330} />
        </div>

        {/* Z3 — Text right-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", right: 100, top: 800, textAlign: "right" as const,
            opacity: interpolate(connP3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(connP3, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_DARK }}>plus compétent</span>
          </div>
          <div style={{ position: "absolute", right: 100, top: 860 }}>
            <ChromaticAberration intensity={kChroma3}>
              <div style={{
                fontFamily: inter, fontSize: 140, fontWeight: 900,
                color: kFlash3 < 1 ? "#ffffff" : ACCENT,
                transform: `scale(${kScale3})`, transformOrigin: "right center",
                filter: kBlur3 > 0.1 ? `blur(${kBlur3}px)` : undefined,
                textShadow: kGlow3, letterSpacing: "-0.02em",
                textAlign: "right" as const,
              }}>doutes</div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", right: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 35, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
            textAlign: "right" as const,
          }}>the more you know</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li8bk3" />
        </div>
      </div>
      <LightLeak progress={llP3} color={ACCENT} />
      <ScanLineFlash progress={llP3} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.15} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 4 — LIGHT SOFT: "paradoxe" in accent_soft, contemplative finale
//  Small eye closing motif, wide spotlight
// ═════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 173;
  const END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 18, mass: 1.2 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [50, 0], { easing: eOut, extrapolateRight: "clamp" });
  // Gentle exit — scale + fade
  const exitP = interpolate(fl, [END - START - 14, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 6;
  const exitScale = 1 - exitP * 0.04;
  const cam = useCamera(frame, "li8s4");
  const camX = cam.wX + openX;
  const camY = cam.wY;
  const camB = Math.max(openBlur, exitBlur);

  const spotCx = 540 + noise2D("li8sp4x", frame * 0.005, 0) * 4;
  const spotCy = 850 + noise2D("li8sp4y", frame * 0.004, 0.5) * 3;

  // Keyword "paradoxe" in accent_soft
  const kP4 = sp(fl, 10, FPS, { stiffness: 60, damping: 16, mass: 1 });
  const kOp4 = interpolate(kP4, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const kY4 = interpolate(kP4, [0, 1], [30, 0]);

  // "cruel" after
  const supP4 = sp(fl, 18, FPS, SPRINGS.snappy);

  // Small eye motif — closing
  const eyeClose = interpolate(fl, [5, 25], [0.5, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const llP4 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * exitScale})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 60%)` }} />

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="TRUTH" f={fl} s="li8g4a" fs={260} x={40} y={250} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <Ghost t="CRUEL" f={fl} s="li8g4b" fs={200} x={-20} y={1350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
          <DotGrid opacity={0.04} />
        </div>

        {/* Z1 — Asterisks at max rotation + rule line */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <div style={{ position: "absolute", right: 50, top: 90 }}>
            <svg width={130} height={130} viewBox="0 0 130 130">
              <g transform={`rotate(${(frame / FPS) * 45} 65 65)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="65" y1="10" x2="65" y2="120" /><line x1="10" y1="65" x2="120" y2="65" />
                <line x1="25" y1="25" x2="105" y2="105" /><line x1="105" y1="25" x2="25" y2="105" />
              </g>
            </svg>
          </div>
          <div style={{ position: "absolute", left: 50, bottom: 90 }}>
            <svg width={130} height={130} viewBox="0 0 130 130">
              <g transform={`rotate(${-(frame / FPS) * 45} 65 65)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="65" y1="10" x2="65" y2="120" /><line x1="10" y1="65" x2="120" y2="65" />
                <line x1="25" y1="25" x2="105" y2="105" /><line x1="105" y1="25" x2="25" y2="105" />
              </g>
            </svg>
          </div>
          {/* Horizontal rule at mid */}
          <DecoLine y={850} frame={fl} color={TEXT_ON_LIGHT} width={700} left={190} />
          <DecoLine y={1100} frame={fl} color={ACCENT_SOFT} width={500} left={290} />
          <DecoLine y={1500} frame={fl} color={TEXT_ON_LIGHT} width={400} left={340} />
        </div>

        {/* Z2 — Small eye closing + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={10} c={TEXT_ON_LIGHT} sp={0.2} sd="li8d4" />
          <div style={{
            position: "absolute", left: 540 - 55, top: 700,
            opacity: interpolate(fl, [5, 10], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <EyeIcon openAmount={eyeClose} size={110} pulseFrame={fl} fid="li8-eg4" />
          </div>
        </div>

        {/* Z3 — Text center, contemplative */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 80, right: 80, top: 870, textAlign: "center" as const,
            transform: `translateY(${kY4}px)`, opacity: kOp4,
          }}>
            <CharStagger
              text="paradoxe"
              delay={10} charGap={2} fontSize={120} fontWeight={900}
              fontFamily={inter} color={ACCENT_SOFT} from="scale"
              springConfig={{ stiffness: 80, damping: 14, mass: 0.8 }}
            />
          </div>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 1010, textAlign: "center" as const,
            opacity: interpolate(supP4, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP4, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: TEXT_ON_LIGHT }}>cruel</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={TEXT_ON_LIGHT} sd="li8bk4" />
        </div>
      </div>
      <LightLeak progress={llP4} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP4} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.35)" />
      <Grain opacity={0.12} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════
export const LeatherIrisIter2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
    </AbsoluteFill>
  );
};
