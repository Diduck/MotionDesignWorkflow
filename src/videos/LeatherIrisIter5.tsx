/**
 * LeatherIrisIter5 — "La première impression se forme en 50 millisecondes"
 * Design: leather-iris | Iteration 5 FINALE
 * 10s = 240 frames @ 24fps, 4 scenes
 *
 * ITER4 FIXES:
 * - D→D→L→D pattern (two dark consecutive before light release)
 * - Eye as IrisWipe TRANSITION device (S2 entry)
 * - DIFFERENT finale: full phrase assembly, beam as bg, text bleeds — NOT eye-closing+accent_soft
 * - CounterRoll 0→50 as hook hero
 * - "MILLISECONDES" GlitchSlice stamp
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
  CounterRoll, GlitchSlice, CharStagger, TextScramble,
  sp, SPRINGS, MaskExpand,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

const DARK_BG = "#0a0a0a";
const LIGHT_BG = "#d8d4ce";
const SPOTLIGHT = "#f0ece6";
const ACCENT = "#e03028";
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

const LeatherTexture: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 111 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`li11-lth-${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={seed} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter={`url(#li11-lth-${seed})`} opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number; fid?: string;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0, fid = "li11-eg" }) => {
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
      <pattern id="li11-dg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
      </pattern></defs><rect width="100%" height="100%" fill="url(#li11-dg)" /></svg>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK (2.3s=55f): "50" massive CounterRoll + eye half-open
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 55; const fl = frame;
  if (fl < 0 || fl > END + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openY = interpolate(openP, [0, 1], [60, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li11s1");
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;
  const camX = cam.wX + exitP * 350 + skX;
  const camY = cam.wY + openY + exitP * -200 + skY;
  const camB = Math.max(openBlur, exitP * 8);
  const spotCx = 540 + noise2D("li11sp1x", frame * 0.005, 0) * 5;
  const spotCy = 700 + noise2D("li11sp1y", frame * 0.004, 0.5) * 4;

  // Eye half-open
  const eyeOpenP = sp(fl, 2, FPS, { stiffness: 80, damping: 14, mass: 1.2 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.1, 0.5], { extrapolateRight: "clamp" });

  // "50" CounterRoll — massive
  const accP = sp(fl, 12, FPS, SPRINGS.slam);
  const accScale = interpolate(accP, [0, 1], [2.5, 1]);
  const accOp = interpolate(accP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accBlur = interpolate(accP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accChroma = interpolate(fl, [12, 16, 24], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accGlow = accFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const connP = sp(fl, 6, FPS, { stiffness: 100, damping: 24, mass: 1 });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture seed={111} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.07) 0%, transparent 45%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 700px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.25 }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="BLINK" f={fl} s="li11g1a" fs={300} x={-40} y={150} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="SPEED" f={fl} s="li11g1b" fs={220} x={300} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[{ x: 130, y: 250, size: 180, phase: 0 }, { x: 800, y: 400, size: 160, phase: 1.5 }, { x: 200, y: 1200, size: 170, phase: 3.0 }].map((m, i) => {
            const dx = noise2D(`li11q1x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li11q1y${i}`, fl * 0.012, i * 0.5) * 10;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`,
                opacity: 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08,
              }}>?</div>
            );
          })}
          <DecoLine y={500} frame={fl} color={TEXT_ON_DARK} width={400} left={100} />
          <DecoLine y={1530} frame={fl} color={ACCENT} width={350} left={630} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li11d1" />
          <div style={{ position: "absolute", left: 540 - 175, top: 500 }}>
            <EyeIcon openAmount={eyeOpen} size={350} pulseFrame={fl} fid="li11-eg1" />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 680, textAlign: "center" as const,
            opacity: interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_DARK }}>première impression</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 730, textAlign: "center" as const }}>
            <ChromaticAberration intensity={accChroma}>
              <div style={{
                transform: `scale(${accScale})`, transformOrigin: "center center",
                opacity: accOp, filter: accBlur > 0.1 ? `blur(${accBlur}px)` : undefined,
              }}>
                <CounterRoll
                  from={0} to={50} delay={12} duration={14}
                  fontSize={200} fontWeight={900} fontFamily={inter}
                  color={accFlash < 1 ? "#ffffff" : ACCENT} suffix="ms"
                  style={{ textShadow: accGlow, letterSpacing: "-0.03em", textAlign: "center" as const }}
                />
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 25, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>faster than thought</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="li11bk1" />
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
//  SCENE 2 — DARK (2.4s=57f): "MILLISECONDES" GlitchSlice
//  Eye IrisWipe as TRANSITION on entry (iter4 fix)
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 53; const END = 110; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // No flash — smooth dark-to-dark with IrisWipe
  const openP = sp(fl, 0, FPS, { stiffness: 80, damping: 16, mass: 1.2 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.18, 1]);
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li11s2");
  const IMPACT2 = 16;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 12);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 4.2) * 10 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.5) * 7 * skD2 : 0;
  const camX = cam.wX + skX2;
  const camY = cam.wY + interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp" }) + exitP * 300 + skY2;
  const camB = Math.max(openBlur, exitP * 10);
  const spotCx = 540 + noise2D("li11sp2x", frame * 0.005, 0) * 4;
  const spotCy = 650 + noise2D("li11sp2y", frame * 0.004, 0.5) * 3;

  // IrisWipe entry — eye opens as transition
  const irisWipeP = sp(fl, 0, FPS, { stiffness: 40, damping: 14, mass: 1.5 });
  const eyeTransOpen = interpolate(irisWipeP, [0, 1], [0.05, 0.8], { extrapolateRight: "clamp" });

  // STAMP "MILLISECONDES" GlitchSlice
  const stampP = sp(fl, 10, FPS, SPRINGS.slam);
  const stampScale = interpolate(stampP, [0, 1], [0, 1]);
  const glitchInt = interpolate(fl, [16, 20, 30, 36], [0, 0.8, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampChroma = interpolate(fl, [16, 20, 28], [0, 4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const barW = interpolate(fl, [6, 16], [0, 800], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const connP2 = sp(fl, 24, FPS, SPRINGS.snappy);
  const llP2 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {/* IrisWipe clip on entire scene */}
      <MaskExpand delay={0} shape="horizontal" springConfig={{ stiffness: 40, damping: 14, mass: 1.5 }} id="li11-trans-iw">
        <div style={{
          position: "absolute", inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
        }}>
          <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture seed={113} /></div>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.05) 0%, transparent 35%)` }} />
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 700px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.3 }} />

          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
            <Ghost t="FLASH" f={fl} s="li11g2a" fs={280} x={-20} y={180} c="rgba(255,255,255,0.04)" fontFamily={inter} />
            <Ghost t="SNAP" f={fl} s="li11g2b" fs={220} x={250} y={1380} c="rgba(255,255,255,0.035)" fontFamily={inter} />
          </div>

          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
            {[{ x: 100, y: 280, size: 190, phase: 0 }, { x: 830, y: 1100, size: 165, phase: 2.0 }].map((m, i) => {
              const dx = noise2D(`li11q2x${i}`, fl * 0.015, i * 0.7) * 12;
              const dy = noise2D(`li11q2y${i}`, fl * 0.012, i * 0.5) * 10;
              return (
                <div key={i} style={{
                  position: "absolute", left: m.x + dx, top: m.y + dy,
                  fontSize: m.size, fontFamily: inter, fontWeight: 900,
                  color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`,
                  opacity: 0.25 + (m.size / 220) * 0.3 + Math.sin(fl * 0.1 + m.phase) * 0.08,
                }}>?</div>
              );
            })}
            <DecoLine y={550} frame={fl} color={TEXT_ON_DARK} width={400} left={80} />
            <DecoLine y={1510} frame={fl} color={ACCENT} width={500} left={480} />
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
              {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
            <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li11d2" />
            {/* Eye as transition motif — centered, opens with scene */}
            <div style={{ position: "absolute", left: 540 - 150, top: 450 }}>
              <EyeIcon openAmount={eyeTransOpen} size={300} pulseFrame={fl} fid="li11-eg2" />
            </div>
            <div style={{
              position: "absolute", left: 540 - barW / 2, top: 760, width: barW, height: 100,
              backgroundColor: ACCENT, opacity: 0.15, borderRadius: 4,
            }} />
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 80, right: 80, top: 740, textAlign: "center" as const }}>
              <ChromaticAberration intensity={stampChroma}>
                <GlitchSlice intensity={glitchInt} slices={8}>
                  <div style={{
                    fontFamily: inter, fontSize: 100, fontWeight: 900,
                    color: ACCENT, letterSpacing: "0.03em",
                    textTransform: "uppercase" as const,
                    transform: `scale(${stampScale})`, transformOrigin: "center center",
                    textShadow: `0 0 40px ${DARK_RED_GLOW}, 0 0 80px ${ACCENT}30`,
                  }}>millisecondes</div>
                </GlitchSlice>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 100, right: 100, top: 870, textAlign: "center" as const,
              opacity: interpolate(connP2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 34, fontWeight: 400, color: TEXT_ON_DARK }}>pas secondes</span>
            </div>
            <div style={{
              position: "absolute", left: 100, top: 1650,
              fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
              letterSpacing: "0.2em", textTransform: "uppercase" as const,
            }}>tick tock</div>
          </div>

          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={ACCENT} sd="li11bk2" />
          </div>
        </div>
      </MaskExpand>
      <LightLeak progress={llP2} color={ACCENT} />
      <ScanLineFlash progress={llP2} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.15} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT (2.8s=67f): "DESIGN" CharStagger, asterisk constellation
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 108; const END = 175; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li11s3");
  const IMPACT3 = 14;
  const skD3 = Math.max(0, 1 - (fl - IMPACT3) / 10);
  const skX3 = fl >= IMPACT3 ? Math.sin(fl * 4.2) * 7 * skD3 : 0;
  const skY3 = fl >= IMPACT3 ? Math.cos(fl * 5.5) * 5 * skD3 : 0;
  const camX = cam.wX + exitP * -380 + skX3;
  const camY = cam.wY + interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp" }) + skY3;
  const camB = Math.max(openBlur, exitP * 8);
  const spotCx = 540 + noise2D("li11sp3x", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li11sp3y", frame * 0.004, 0.5) * 3;
  const connP3 = sp(fl, 8, FPS, { stiffness: 100, damping: 24, mass: 1 });
  const supP3 = sp(fl, 22, FPS, SPRINGS.snappy);
  const llP3 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.1)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="SPEAK" f={fl} s="li11g3a" fs={280} x={30} y={200} c="rgba(26,26,26,0.05)" fontFamily={inter} />
          <Ghost t="FIRST" f={fl} s="li11g3b" fs={200} x={-10} y={1300} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <DotGrid opacity={0.06} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {/* 4 asterisks — constellation pattern */}
          {[
            { x: 900, y: 80, size: 120 },
            { x: 60, y: 1720, size: 120 },
            { x: 850, y: 600, size: 80 },
            { x: 100, y: 500, size: 80 },
          ].map((a, i) => (
            <div key={i} style={{ position: "absolute", left: a.x, top: a.y }}>
              <svg width={a.size} height={a.size} viewBox="0 0 120 120">
                <g transform={`rotate(${(i % 2 === 0 ? 1 : -1) * (frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                  <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                  <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
                </g>
              </svg>
            </div>
          ))}
          <DecoLine y={650} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
          <DecoLine y={1150} frame={fl} color={TEXT_ON_LIGHT} width={350} left={365} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_LIGHT} sp={0.25} sd="li11d3" />
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 740, textAlign: "center" as const,
            opacity: interpolate(connP3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_LIGHT }}>ton</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 790, textAlign: "center" as const }}>
            <CharStagger
              text="design"
              delay={14} charGap={2} fontSize={150} fontWeight={900}
              fontFamily={inter} color={ACCENT} from="scale"
              springConfig={SPRINGS.slam}
            />
          </div>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 970, textAlign: "center" as const,
            opacity: interpolate(supP3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP3, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_LIGHT }}>doit parler avant le texte</span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={TEXT_ON_LIGHT} sd="li11bk3" />
        </div>
      </div>
      <LightLeak progress={llP3} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP3} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.12} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 4 — DARK FINALE (2.8s=67f): Full phrase assembly, beam as bg
//  DIFFERENT finale — NOT eye-closing+accent_soft
// ═════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 173; const END = 240; const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 70, damping: 15, mass: 1.3 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.2, 1]);
  const exitP = interpolate(fl, [END - START - 14, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li11s4");
  const camX = cam.wX;
  const camY = cam.wY + interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp" });
  const camB = Math.max(openBlur, exitP * 6);
  const spotCx = 540 + noise2D("li11sp4x", frame * 0.005, 0) * 4;
  const spotCy = 700 + noise2D("li11sp4y", frame * 0.004, 0.5) * 3;

  // Beam ALREADY PRESENT as background (not a reveal — variation)
  const beamOp = interpolate(fl, [2, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  // Full phrase assembly
  const w1 = sp(fl, 8, FPS, SPRINGS.snappy);
  const w2 = sp(fl, 14, FPS, SPRINGS.slam);
  const w3 = sp(fl, 22, FPS, SPRINGS.snappy);
  const w2Chroma = interpolate(fl, [14, 18, 26], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2Flash = interpolate(fl, [16, 19], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2Glow = w2Flash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP4 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 - exitP * 0.06)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture seed={115} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.06) 0%, transparent 40%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 600px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.3 }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="NOW" f={fl} s="li11g4a" fs={350} x={-50} y={150} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="ACT" f={fl} s="li11g4b" fs={250} x={300} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <DecoLine y={600} frame={fl} color={TEXT_ON_DARK} width={400} left={340} />
          <DecoLine y={1520} frame={fl} color={ACCENT} width={500} left={290} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li11d4" />
          {/* Beam ALREADY present as background element */}
          <div style={{
            position: "absolute", left: 540 - 40, top: 200,
            width: 80, height: 1720, backgroundColor: ACCENT,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            opacity: beamOp,
          }} />
          {/* Eye at top — already open */}
          <div style={{ position: "absolute", left: 540 - 150, top: 250, opacity: interpolate(fl, [2, 8], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <EyeIcon openAmount={0.8} size={300} pulseFrame={fl} fid="li11-eg4" />
          </div>
        </div>

        {/* Z3 — FULL PHRASE ASSEMBLY */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Line 1: "ton design" */}
          <div style={{
            position: "absolute", left: 80, right: 80, top: 700, textAlign: "center" as const,
            opacity: interpolate(w1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(w1, [0, 1], [30, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 40, fontWeight: 400, color: TEXT_ON_DARK }}>ton design</span>
          </div>
          {/* Line 2: "PARLE" — hero word */}
          <div style={{ position: "absolute", left: 80, right: 80, top: 760, textAlign: "center" as const }}>
            <ChromaticAberration intensity={w2Chroma}>
              <div style={{
                transform: `scale(${interpolate(w2, [0, 1], [2.2, 1])})`,
                transformOrigin: "center center",
                opacity: interpolate(w2, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }),
                filter: interpolate(w2, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" }) > 0.1
                  ? `blur(${interpolate(w2, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" })}px)` : undefined,
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900,
                  color: w2Flash < 1 ? "#ffffff" : ACCENT,
                  textShadow: w2Glow, letterSpacing: "-0.02em",
                }}>parle</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Line 3: "avant le texte" — bleeds right edge intentionally */}
          <div style={{
            position: "absolute", left: 80, top: 950, textAlign: "center" as const,
            width: 1100, // intentional overflow
            opacity: interpolate(w3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(w3, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: TEXT_ON_DARK }}>avant le texte</span>
          </div>

          <div style={{
            position: "absolute", left: 100, right: 100, top: 1650, textAlign: "center" as const,
            fontFamily: inter, fontSize: 24, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 35, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.15em", textTransform: "uppercase" as const,
          }}>start creating</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li11bk4" />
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
export const LeatherIrisIter5: React.FC = () => {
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
