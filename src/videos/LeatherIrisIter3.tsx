/**
 * LeatherIrisIter3 — "Le perfectionnisme n'est pas un avantage"
 * Design: leather-iris | Iteration 3
 * 10s = 240 frames @ 24fps, 5 scenes (asymmetric durations)
 *
 * ITER2 FIXES:
 * - STAMP/GlitchSlice moment in S2 ("PEUR" classified)
 * - FacelessFigure at opacity 0.25 (was 0.1)
 * - Asymmetric durations: 2.1s / 2.8s / 1s / 2.9s / 1.5s
 * - White-transition flash scene (S3)
 * - STARTS LIGHT (variation from iter1+2 which started dark)
 *
 * CHOREOGRAPHY:
 * - S1 (LIGHT, 2.1s): "PERFECTION" slam center, asterisks, ProgressRing empty (0%)
 * - S2 (DARK, 2.8s): STAMP "PEUR" with GlitchSlice, FacelessFigure at 0.25
 *   Red bar behind stamp, question marks, leather
 * - S3 (FLASH, 1s): Overblown white, ghost figure, palette inversion
 * - S4 (DARK, 2.9s): Eye FULL OPEN + BEAM APEX, "JUGÉ" left-aligned
 * - S5 (LIGHT, 1.5s): "imparfait" in accent_soft, eye closing, short finale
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
  CharStagger, SplitReveal, GlitchSlice, Typewriter,
  sp, SPRINGS, MaskExpand,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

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

const LeatherTexture: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 91 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`li9-lth-${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={seed} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter={`url(#li9-lth-${seed})`} opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number; fid?: string;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0, fid = "li9-eg" }) => {
  const w = size; const h = Math.max(size * 0.47 * openAmount, 4);
  const irisR = size * 0.18 * irisScale; const pupilR = size * 0.08;
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.03;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs><filter id={fid}>
        <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
        <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
      </filter></defs>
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
    <svg width="100%" height="100%"><defs>
      <pattern id="li9-dg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
      </pattern></defs><rect width="100%" height="100%" fill="url(#li9-dg)" /></svg>
  </div>
);

const RedDotArray: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({ frame, delay, cx, cy }) => (
  <>{Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const p = sp(frame, delay + i * 2, FPS, SPRINGS.snappy);
    const pulse = 1 + Math.sin(frame * 0.13 + i * 0.8) * 0.04;
    return (
      <div key={i} style={{
        position: "absolute", left: cx + Math.cos(angle) * 150 - 15, top: cy + Math.sin(angle) * 150 - 15,
        width: 30, height: 30, borderRadius: "50%", backgroundColor: ACCENT,
        boxShadow: `0 0 15px ${ACCENT}, 0 0 30px ${DARK_RED_GLOW}`, opacity: p, transform: `scale(${p * pulse})`,
      }} />
    );
  })}</>
);

// FacelessFigure — now at 0.25 opacity (iter2 fix)
const FacelessFigureSVG: React.FC<{ frame: number; opacity?: number; height?: number }> = ({
  frame, opacity = 0.25, height = 750,
}) => {
  const breathe = 1 + Math.sin(frame * 0.04) * 0.005;
  const w = height * 0.45;
  return (
    <svg width={w} height={height} viewBox="0 0 200 440" style={{ overflow: "visible", opacity }}>
      <defs>
        <linearGradient id="li9-fg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TEXT_ON_DARK} stopOpacity="0.2" />
          <stop offset="50%" stopColor={TEXT_ON_DARK} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <radialGradient id="li9-fm" cx="0.5" cy="0.2" r="0.6">
          <stop offset="0%" stopColor={EYE_SCLERA} stopOpacity="0.3" />
          <stop offset="100%" stopColor={EYE_SCLERA} stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <g transform={`scale(${breathe}) translate(${(1 - breathe) * 100}, ${(1 - breathe) * 220})`}>
        <ellipse cx="100" cy="50" rx="38" ry="48" fill="url(#li9-fm)" />
        <path d="M40 100 Q100 85 160 100 L155 280 Q100 290 45 280 Z" fill="url(#li9-fg)" />
        <path d="M55 280 L50 420 L70 420 L80 290" fill="url(#li9-fg)" opacity="0.6" />
        <path d="M125 280 L130 420 L150 420 L140 290" fill="url(#li9-fg)" opacity="0.6" />
        <ellipse cx="100" cy="50" rx="40" ry="50" fill="none" stroke={ACCENT} strokeWidth="1.5" opacity="0.2" />
        <path d="M38 100 Q100 83 162 100" fill="none" stroke={TEXT_ON_DARK} strokeWidth="1" opacity="0.1" />
      </g>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT HOOK (2.1s = 50f): "PERFECTION" center, asterisks
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 50; const fl = frame;
  if (fl < 0 || fl > END + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openY = interpolate(openP, [0, 1], [-50, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8; const exitX = exitP * -350;
  const cam = useCamera(frame, "li9s1");
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = cam.wX + exitX + skX; const camY = cam.wY + openY + skY;
  const camB = Math.max(openBlur, exitBlur);
  const spotCx = 540 + noise2D("li9sp1x", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li9sp1y", frame * 0.004, 0.5) * 3;

  // Keyword "PERFECTION" slam
  const kP = sp(fl, 10, FPS, SPRINGS.slam);
  const kScale = interpolate(kP, [0, 1], [2.2, 1]);
  const kOp = interpolate(kP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const kBlur = interpolate(kP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const kChroma = interpolate(fl, [10, 14, 22], [0, 2.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow = kFlash >= 1 ? `0 0 50px ${ACCENT}40, 0 0 100px ${ACCENT}20` : "none";

  // Support
  const supP = sp(fl, 18, FPS, SPRINGS.snappy);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.1)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="PERFECT" f={fl} s="li9g1a" fs={280} x={20} y={200} c="rgba(26,26,26,0.05)" fontFamily={inter} />
          <Ghost t="FLAW" f={fl} s="li9g1b" fs={220} x={350} y={1300} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <DotGrid opacity={0.06} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <div style={{ position: "absolute", right: 55, top: 90 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          <div style={{ position: "absolute", left: 55, bottom: 90 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${-(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          <DecoLine y={600} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
          <DecoLine y={1400} frame={fl} color={ACCENT} width={400} left={340} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_LIGHT} sp={0.25} sd="li9d1" />
          {/* Small eye motif */}
          <div style={{ position: "absolute", left: 540 - 65, top: 550, opacity: interpolate(fl, [4, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <EyeIcon openAmount={0.5} size={130} pulseFrame={fl} fid="li9-eg1" />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 80, right: 80, top: 740, textAlign: "center" as const }}>
            <ChromaticAberration intensity={kChroma}>
              <div style={{
                transform: `scale(${kScale})`, transformOrigin: "center center",
                opacity: kOp, filter: kBlur > 0.1 ? `blur(${kBlur}px)` : undefined,
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900,
                  color: kFlash < 1 ? TEXT_ON_LIGHT : ACCENT,
                  textShadow: kGlow, letterSpacing: "-0.02em",
                }}>perfection</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 890, textAlign: "center" as const,
            opacity: interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_LIGHT }}>n'est pas un avantage</span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={TEXT_ON_LIGHT} sd="li9bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.12} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK STAMP (2.8s = 67f): "PEUR" GlitchSlice + FacelessFigure
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 48; const END = 115; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 80, damping: 16, mass: 1.2 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.18, 1]);
  const openX = interpolate(openP, [0, 1], [80, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 10; const exitY = exitP * 300;
  const cam = useCamera(frame, "li9s2");
  const IMPACT2 = 16;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 12);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 4.2) * 10 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.5) * 7 * skD2 : 0;
  const camX = cam.wX + openX + skX2; const camY = cam.wY + exitY + skY2;
  const camB = Math.max(openBlur, exitBlur);
  const spotCx = 540 + noise2D("li9sp2x", frame * 0.005, 0) * 4;
  const spotCy = 700 + noise2D("li9sp2y", frame * 0.004, 0.5) * 3;

  // STAMP "PEUR" — GlitchSlice
  const stampP = sp(fl, 8, FPS, SPRINGS.slam);
  const stampScale = interpolate(stampP, [0, 1], [0, 1]);
  const stampBlur = interpolate(stampP, [0, 0.3], [8, 0], { extrapolateRight: "clamp" });
  const glitchInt = interpolate(fl, [16, 20, 30, 35], [0, 0.8, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampChroma = interpolate(fl, [16, 20, 28], [0, 4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red bar behind stamp
  const barW = interpolate(fl, [6, 18], [0, 700], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });

  // Connector
  const connP = sp(fl, 24, FPS, SPRINGS.snappy);

  const llP2 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} seed={93} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.05) 0%, transparent 35%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 800px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.3 }} />

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="HIDE" f={fl} s="li9g2a" fs={300} x={-30} y={180} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="RUN" f={fl} s="li9g2b" fs={240} x={300} y={1380} c="rgba(255,255,255,0.035)" fontFamily={inter} />
          {/* FacelessFigure at 0.25 opacity — ITER2 FIX */}
          <div style={{ position: "absolute", left: 540 - 170, top: 250 }}>
            <FacelessFigureSVG frame={fl} opacity={0.25} height={750} />
          </div>
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 100, y: 250, size: 180, phase: 0 },
            { x: 830, y: 450, size: 155, phase: 1.5 },
            { x: 150, y: 1200, size: 195, phase: 2.8 },
            { x: 780, y: 1350, size: 140, phase: 4.0 },
          ].map((m, i) => {
            const dx = noise2D(`li9q2x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li9q2y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={600} frame={fl} color={TEXT_ON_DARK} width={400} left={100} />
          <DecoLine y={1500} frame={fl} color={ACCENT} width={500} left={480} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        {/* Z2 — Dots + red bar */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li9d2" />
          {/* Red bar behind PEUR stamp */}
          <div style={{
            position: "absolute", left: 540 - barW / 2, top: 760, width: barW, height: 120,
            backgroundColor: ACCENT, opacity: 0.15, borderRadius: 4,
          }} />
        </div>

        {/* Z3 — STAMP "PEUR" with GlitchSlice */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "une forme de" */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 700, textAlign: "center" as const,
            opacity: interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_DARK }}>une forme de</span>
          </div>

          {/* STAMP "PEUR" — GlitchSlice, outlined, large */}
          <div style={{ position: "absolute", left: 80, right: 80, top: 750, textAlign: "center" as const }}>
            <ChromaticAberration intensity={stampChroma}>
              <GlitchSlice intensity={glitchInt} slices={6}>
                <div style={{
                  fontFamily: inter, fontSize: 180, fontWeight: 900,
                  color: ACCENT, letterSpacing: "0.1em",
                  textTransform: "uppercase" as const,
                  transform: `scale(${stampScale})`, transformOrigin: "center center",
                  filter: stampBlur > 0.1 ? `blur(${stampBlur}px)` : undefined,
                  textShadow: `0 0 40px ${DARK_RED_GLOW}, 0 0 80px ${ACCENT}30`,
                }}>PEUR</div>
              </GlitchSlice>
            </ChromaticAberration>
          </div>

          {/* Stamp footer */}
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>classified</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li9bk2" />
        </div>
      </div>
      <LightLeak progress={llP2} color={ACCENT} />
      <ScanLineFlash progress={llP2} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.15} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 3 — WHITE TRANSITION FLASH (1s = 24f)
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 113; const END = 137; const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  const whiteOp = interpolate(fl, [0, 3, 8, 24], [1, 0.95, 0.85, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cam = useCamera(frame, "li9s3");

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: whiteOp }} />
      {/* Faint leather texture bleeding through */}
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(fl, [8, 20], [0, 0.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <LeatherTexture opacity={0.3} seed={95} />
      </div>
      {/* Ghost figure barely visible */}
      <div style={{
        position: "absolute", left: 540 - 120, top: 500,
        opacity: interpolate(fl, [6, 16], [0, 0.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <FacelessFigureSVG frame={fl} opacity={0.15} height={600} />
      </div>
      <Grain opacity={0.08} />
      <Vignette i={0.15} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 4 — DARK APEX (2.9s = 70f): Eye + beam, "JUGÉ" left-aligned
// ═════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 135; const END = 205; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 70, damping: 15, mass: 1.3 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.2, 1]);
  const openX = interpolate(openP, [0, 1], [-100, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8; const exitScale = 1 - exitP * 0.06;
  const cam = useCamera(frame, "li9s4");
  const IMPACT4 = 20;
  const skD4 = Math.max(0, 1 - (fl - IMPACT4) / 12);
  const skX4 = fl >= IMPACT4 ? Math.sin(fl * 4.2) * 10 * skD4 : 0;
  const skY4 = fl >= IMPACT4 ? Math.cos(fl * 5.5) * 7 * skD4 : 0;
  const camX = cam.wX + openX + skX4; const camY = cam.wY + skY4;
  const camB = Math.max(openBlur, exitBlur);
  const spotCx = 540 + noise2D("li9sp4x", frame * 0.005, 0) * 4;
  const spotCy = 500 + noise2D("li9sp4y", frame * 0.004, 0.5) * 3;

  // Eye
  const eyeOpenP = sp(fl, 4, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.05, 1], { extrapolateRight: "clamp" });
  const irisScaleP = sp(fl, 8, FPS, SPRINGS.elastic);

  // Beam
  const beamScaleY = sp(fl, 12, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  // Keyword "JUGÉ"
  const kP4 = sp(fl, 20, FPS, SPRINGS.slam);
  const kScale4 = interpolate(kP4, [0, 1], [0, 1]);
  const kBlur4 = interpolate(kP4, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
  const kChroma4 = interpolate(fl, [20, 24, 34], [0, 3.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kFlash4 = interpolate(fl, [22, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow4 = kFlash4 >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";
  const connP4 = sp(fl, 14, FPS, { stiffness: 100, damping: 24, mass: 1 });
  // "imparfait" support
  const supP4 = sp(fl, 28, FPS, SPRINGS.snappy);
  const llP4 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * exitScale})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} seed={97} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.06) 0%, transparent 40%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 400px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.35 + Math.sin(fl * 0.06) * 0.08 }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="EXPOSED" f={fl} s="li9g4a" fs={280} x={-20} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="SHAME" f={fl} s="li9g4b" fs={220} x={200} y={1420} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 80, y: 280, size: 170, phase: 0.3 },
            { x: 800, y: 1150, size: 190, phase: 2.1 },
          ].map((m, i) => {
            const dx = noise2D(`li9q4x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li9q4y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.25 + (m.size / 220) * 0.3 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={450} frame={fl} color={TEXT_ON_DARK} width={350} left={80} />
          <DecoLine y={1520} frame={fl} color={ACCENT} width={500} left={100} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li9d4" />
          <div style={{ position: "absolute", left: 540 - 175, top: 350 }}>
            <MaskExpand delay={4} shape="horizontal" springConfig={{ stiffness: 60, damping: 14, mass: 1.5 }} id="li9-iw4">
              <EyeIcon openAmount={eyeOpen} size={350} irisScale={irisScaleP} pulseFrame={fl} fid="li9-eg4" />
            </MaskExpand>
          </div>
          <div style={{
            position: "absolute", left: 540 - 40, top: 510,
            width: 80, height: 1410, backgroundColor: ACCENT,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            transformOrigin: "top center",
            transform: `scaleY(${interpolate(beamScaleY, [0, 1], [0, 1])})`,
            opacity: interpolate(beamScaleY, [0, 0.1], [0, 0.85], { extrapolateRight: "clamp" }),
          }} />
          <RedDotArray frame={fl} delay={6} cx={540} cy={300} />
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, top: 800,
            opacity: interpolate(connP4, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(connP4, [0, 1], [20, 0])}px)`,
          }}>
            <Typewriter text="la peur d'être" delay={14} speed={1.3} fontSize={36} fontFamily={inter} color={TEXT_ON_DARK} cursorColor={ACCENT} />
          </div>
          <div style={{ position: "absolute", left: 100, top: 855 }}>
            <ChromaticAberration intensity={kChroma4}>
              <div style={{
                fontFamily: inter, fontSize: 150, fontWeight: 900, color: kFlash4 < 1 ? "#ffffff" : ACCENT,
                transform: `scale(${kScale4})`, transformOrigin: "left center",
                filter: kBlur4 > 0.1 ? `blur(${kBlur4}px)` : undefined,
                textShadow: kGlow4, letterSpacing: "-0.02em",
              }}>jugé</div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", left: 100, top: 1030,
            opacity: interpolate(supP4, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP4, [0, 1], [15, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_DARK }}>imparfait</span>
          </div>
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 40, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>no exceptions</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li9bk4" />
        </div>
      </div>
      <LightLeak progress={llP4} color={ACCENT} />
      <ScanLineFlash progress={llP4} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.15} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 5 — LIGHT SOFT CLOSE (1.5s = 37f): "imparfait" accent_soft
// ═════════════════════════════════════════════════════════════════════════
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 203; const END = 240; const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 80, damping: 18, mass: 1 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [END - START - 12, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 5; const exitScale = 1 - exitP * 0.04;
  const cam = useCamera(frame, "li9s5");
  const camX = cam.wX; const camY = cam.wY;
  const camB = Math.max(openBlur, exitBlur);

  const spotCx = 540 + noise2D("li9sp5x", frame * 0.005, 0) * 4;
  const spotCy = 850 + noise2D("li9sp5y", frame * 0.004, 0.5) * 3;

  const kP5 = sp(fl, 6, FPS, { stiffness: 60, damping: 16, mass: 1 });
  const eyeClose = interpolate(fl, [4, 20], [0.4, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP5 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * exitScale})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 60%)` }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="ACCEPT" f={fl} s="li9g5a" fs={240} x={50} y={300} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <DotGrid opacity={0.04} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <div style={{ position: "absolute", right: 50, top: 85 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${(frame / FPS) * 45} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          <DecoLine y={850} frame={fl} color={ACCENT_SOFT} width={600} left={240} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={8} c={TEXT_ON_LIGHT} sp={0.2} sd="li9d5" />
          <div style={{
            position: "absolute", left: 540 - 50, top: 700,
            opacity: interpolate(fl, [4, 8], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <EyeIcon openAmount={eyeClose} size={100} pulseFrame={fl} fid="li9-eg5" />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 80, right: 80, top: 830, textAlign: "center" as const,
            opacity: interpolate(kP5, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(kP5, [0, 1], [25, 0])}px)`,
          }}>
            <SplitReveal
              text="imparfait"
              delay={6} fontSize={110} fontFamily={inter} color={ACCENT_SOFT}
              springConfig={{ stiffness: 60, damping: 16, mass: 1 }}
              style={{ display: "inline-block" }}
            />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={TEXT_ON_LIGHT} sd="li9bk5" />
        </div>
      </div>
      <LightLeak progress={llP5} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP5} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.35)" />
      <Grain opacity={0.1} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
export const LeatherIrisIter3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
