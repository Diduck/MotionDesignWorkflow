/**
 * LeatherIrisIter4 — "Le biais de confirmation"
 * Design: leather-iris | Iteration 4
 * 10s = 240 frames @ 24fps, 4 scenes
 *
 * ITER3 FIXES:
 * - S1 dark: BIG eye (400px) as hero (was 130px)
 * - S3: DIAGONAL beam variant (not center-vertical)
 * - S2 light: LARGE ProgressRing (400px) hero
 * - Varied text reveals: KineticLine (new), TextScramble, GlitchSlice+stamp, SplitReveal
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
  KineticLine, TextScramble, CharStagger, SplitReveal,
  GlitchSlice, sp, SPRINGS, MaskExpand,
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

const LeatherTexture: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 101 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`li10-lth-${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={seed} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter={`url(#li10-lth-${seed})`} opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number; fid?: string;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0, fid = "li10-eg" }) => {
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
      <pattern id="li10-dg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
      </pattern></defs><rect width="100%" height="100%" fill="url(#li10-dg)" /></svg>
  </div>
);

const FacelessFigureSVG: React.FC<{ frame: number; opacity?: number; height?: number }> = ({
  frame, opacity = 0.25, height = 750,
}) => {
  const breathe = 1 + Math.sin(frame * 0.04) * 0.005;
  const w = height * 0.45;
  return (
    <svg width={w} height={height} viewBox="0 0 200 440" style={{ overflow: "visible", opacity }}>
      <defs>
        <linearGradient id="li10-fg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TEXT_ON_DARK} stopOpacity="0.2" />
          <stop offset="50%" stopColor={TEXT_ON_DARK} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <radialGradient id="li10-fm" cx="0.5" cy="0.2" r="0.6">
          <stop offset="0%" stopColor={EYE_SCLERA} stopOpacity="0.3" />
          <stop offset="100%" stopColor={EYE_SCLERA} stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <g transform={`scale(${breathe}) translate(${(1 - breathe) * 100}, ${(1 - breathe) * 220})`}>
        <ellipse cx="100" cy="50" rx="38" ry="48" fill="url(#li10-fm)" />
        <path d="M40 100 Q100 85 160 100 L155 280 Q100 290 45 280 Z" fill="url(#li10-fg)" />
        <path d="M55 280 L50 420 L70 420 L80 290" fill="url(#li10-fg)" opacity="0.6" />
        <path d="M125 280 L130 420 L150 420 L140 290" fill="url(#li10-fg)" opacity="0.6" />
        <ellipse cx="100" cy="50" rx="40" ry="50" fill="none" stroke={ACCENT} strokeWidth="1.5" opacity="0.2" />
      </g>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK (2.5s=60f): BIG EYE 400px hero + "BIAIS" KineticLine
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 60; const fl = frame;
  if (fl < 0 || fl > END + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [60, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li10s1");
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = cam.wX + openX + exitP * -400 + skX;
  const camY = cam.wY + exitP * 250 + skY;
  const camB = Math.max(openBlur, exitP * 8);
  const spotCx = 540 + noise2D("li10sp1x", frame * 0.005, 0) * 5;
  const spotCy = 650 + noise2D("li10sp1y", frame * 0.004, 0.5) * 4;

  // BIG eye opens
  const eyeOpenP = sp(fl, 3, FPS, { stiffness: 50, damping: 14, mass: 1.5 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.1, 0.7], { extrapolateRight: "clamp" });
  const irisP = sp(fl, 6, FPS, SPRINGS.elastic);

  // Keyword "BIAIS" slam
  const kP = sp(fl, 14, FPS, SPRINGS.slam);
  const kScale = interpolate(kP, [0, 1], [0, 1]);
  const kBlur = interpolate(kP, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
  const kChroma = interpolate(fl, [14, 18, 26], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kFlash = interpolate(fl, [16, 19], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow = kFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture seed={101} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.07) 0%, transparent 45%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 600px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.25 }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="BLIND" f={fl} s="li10g1a" fs={300} x={-40} y={150} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="ECHO" f={fl} s="li10g1b" fs={230} x={300} y={1380} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 100, y: 300, size: 185, phase: 0 },
            { x: 820, y: 500, size: 160, phase: 1.5 },
            { x: 150, y: 1200, size: 170, phase: 2.8 },
          ].map((m, i) => {
            const dx = noise2D(`li10q1x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li10q1y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={480} frame={fl} color={TEXT_ON_DARK} width={500} left={100} />
          <DecoLine y={1530} frame={fl} color={ACCENT} width={400} left={580} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        {/* Z2 — BIG EYE 400px hero + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li10d1" />
          <div style={{ position: "absolute", left: 540 - 200, top: 450 }}>
            <MaskExpand delay={3} shape="horizontal" springConfig={{ stiffness: 50, damping: 14, mass: 1.5 }} id="li10-iw1">
              <EyeIcon openAmount={eyeOpen} size={400} irisScale={irisP} pulseFrame={fl} fid="li10-eg1" />
            </MaskExpand>
          </div>
        </div>

        {/* Z3 — Text right-aligned (variation from iter3's left) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", right: 100, top: 750 }}>
            <KineticLine
              words={[
                { text: "le", speed: 0.8, color: TEXT_ON_DARK },
                { text: "biais", speed: 1.5, color: ACCENT, bold: true },
                { text: "de", speed: 1.0, color: TEXT_ON_DARK },
              ]}
              delay={8} fontSize={36} fontFamily={inter} baseColor={TEXT_ON_DARK} direction="left"
            />
          </div>
          <div style={{ position: "absolute", right: 100, top: 800 }}>
            <ChromaticAberration intensity={kChroma}>
              <div style={{
                fontFamily: inter, fontSize: 140, fontWeight: 900,
                color: kFlash < 1 ? "#ffffff" : ACCENT,
                transform: `scale(${kScale})`, transformOrigin: "right center",
                filter: kBlur > 0.1 ? `blur(${kBlur}px)` : undefined,
                textShadow: kGlow, letterSpacing: "-0.02em", textAlign: "right" as const,
              }}>confirmation</div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", right: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const, textAlign: "right" as const,
          }}>you only see what you want</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="li10bk1" />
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
//  SCENE 2 — LIGHT (2.6s=62f): LARGE ProgressRing + "VÉRITÉ" CharStagger
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 58; const END = 120; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li10s2");
  const IMPACT2 = 16;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 10);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 4.2) * 7 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.5) * 5 * skD2 : 0;
  const camX = cam.wX + exitP * 380 + skX2;
  const camY = cam.wY + interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp" }) + skY2;
  const camB = Math.max(openBlur, exitP * 8);
  const spotCx = 540 + noise2D("li10sp2x", frame * 0.005, 0) * 4;
  const spotCy = 750 + noise2D("li10sp2y", frame * 0.004, 0.5) * 3;

  // LARGE ProgressRing — visual hero
  const ringR = 190;
  const ringCirc = 2 * Math.PI * ringR;
  // Empty ring that NEVER fills — visual metaphor for searching but never finding
  const ringP = interpolate(fl, [6, 40], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const ringPulse = 1 + Math.sin(fl * 0.1) * 0.02;

  const llP2 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
          <Ghost t="TRUTH" f={fl} s="li10g2a" fs={280} x={30} y={200} c="rgba(26,26,26,0.05)" fontFamily={inter} />
          <Ghost t="LIES" f={fl} s="li10g2b" fs={200} x={-20} y={1300} c="rgba(26,26,26,0.035)" fontFamily={inter} />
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
          <DecoLine y={600} frame={fl} color={TEXT_ON_LIGHT} width={450} left={315} />
          <DecoLine y={1450} frame={fl} color={ACCENT} width={350} left={365} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_LIGHT} sp={0.25} sd="li10d2" />
          {/* LARGE ProgressRing — barely fills (searching metaphor) */}
          <svg width={ringR * 2 + 40} height={ringR * 2 + 40} style={{
            position: "absolute", left: 540 - ringR - 20, top: 500,
            transform: `scale(${ringPulse})`,
          }}>
            <circle cx={ringR + 20} cy={ringR + 20} r={ringR} fill="none" stroke={TEXT_ON_LIGHT} strokeWidth={5} opacity={0.12} />
            <circle cx={ringR + 20} cy={ringR + 20} r={ringR} fill="none" stroke={ACCENT} strokeWidth={8}
              strokeDasharray={ringCirc} strokeDashoffset={ringCirc * (1 - ringP)}
              strokeLinecap="round" transform={`rotate(-90 ${ringR + 20} ${ringR + 20})`}
              opacity={0.7} filter={`drop-shadow(0 0 8px ${ACCENT})`} />
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, right: 100, top: 730, textAlign: "center" as const,
            opacity: interpolate(sp(fl, 8, FPS, { stiffness: 100, damping: 24, mass: 1 }), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_LIGHT }}>tu ne cherches pas la</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 780, textAlign: "center" as const }}>
            <CharStagger
              text="vérité"
              delay={16} charGap={2} fontSize={130} fontWeight={900}
              fontFamily={inter} color={ACCENT} from="bottom"
              springConfig={SPRINGS.slam}
            />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={TEXT_ON_LIGHT} sd="li10bk2" />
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
//  SCENE 3 — DARK STAMP+BEAM (2.8s=67f): "VALIDATION" GlitchSlice
//  DIAGONAL beam, FacelessFigure 0.25
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 118; const END = 185; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 70, damping: 15, mass: 1.3 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.2, 1]);
  const openY = interpolate(openP, [0, 1], [80, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li10s3");
  const IMPACT3 = 14;
  const skD3 = Math.max(0, 1 - (fl - IMPACT3) / 12);
  const skX3 = fl >= IMPACT3 ? Math.sin(fl * 4.2) * 10 * skD3 : 0;
  const skY3 = fl >= IMPACT3 ? Math.cos(fl * 5.5) * 7 * skD3 : 0;
  const camX = cam.wX + skX3;
  const camY = cam.wY + openY + exitP * -300 + skY3;
  const camB = Math.max(openBlur, exitP * 8);
  const spotCx = 540 + noise2D("li10sp3x", frame * 0.005, 0) * 4;
  const spotCy = 600 + noise2D("li10sp3y", frame * 0.004, 0.5) * 3;

  // Eye + DIAGONAL beam
  const eyeOpenP = sp(fl, 4, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.05, 1], { extrapolateRight: "clamp" });
  const irisScaleP = sp(fl, 8, FPS, SPRINGS.elastic);
  const beamP = sp(fl, 10, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  // STAMP "VALIDATION" GlitchSlice
  const stampP = sp(fl, 14, FPS, SPRINGS.slam);
  const stampScale = interpolate(stampP, [0, 1], [0, 1]);
  const glitchInt = interpolate(fl, [14, 18, 28, 34], [0, 0.7, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampChroma = interpolate(fl, [14, 18, 26], [0, 3.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red bar
  const barW = interpolate(fl, [8, 18], [0, 750], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });

  const llP3 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.15)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture seed={103} /></div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.05) 0%, transparent 35%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 400px 500px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.35 }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="SEEK" f={fl} s="li10g3a" fs={280} x={-20} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="TRAP" f={fl} s="li10g3b" fs={220} x={200} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 540 - 170, top: 200 }}>
            <FacelessFigureSVG frame={fl} opacity={0.25} height={750} />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 820, y: 300, size: 190, phase: 0.5 },
            { x: 100, y: 1150, size: 165, phase: 2.2 },
          ].map((m, i) => {
            const dx = noise2D(`li10q3x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li10q3y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.25 + (m.size / 220) * 0.3 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={500} frame={fl} color={TEXT_ON_DARK} width={400} left={80} />
          <DecoLine y={1520} frame={fl} color={ACCENT} width={500} left={480} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={14} c={TEXT_ON_DARK} sp={0.3} sd="li10d3" />
          {/* Eye centered */}
          <div style={{ position: "absolute", left: 540 - 175, top: 350 }}>
            <MaskExpand delay={4} shape="horizontal" springConfig={{ stiffness: 60, damping: 14, mass: 1.5 }} id="li10-iw3">
              <EyeIcon openAmount={eyeOpen} size={350} irisScale={irisScaleP} pulseFrame={fl} fid="li10-eg3" />
            </MaskExpand>
          </div>
          {/* DIAGONAL beam — from eye center toward bottom-right */}
          <div style={{
            position: "absolute", left: 540, top: 510,
            width: 60, height: 1600,
            backgroundColor: ACCENT,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            transformOrigin: "top left",
            transform: `scaleY(${interpolate(beamP, [0, 1], [0, 1])}) rotate(15deg)`,
            opacity: interpolate(beamP, [0, 0.1], [0, 0.8], { extrapolateRight: "clamp" }),
          }} />
          {/* Red bar behind stamp */}
          <div style={{
            position: "absolute", left: 540 - barW / 2, top: 830, width: barW, height: 100,
            backgroundColor: ACCENT, opacity: 0.15, borderRadius: 4,
          }} />
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          {/* STAMP "VALIDATION" GlitchSlice */}
          <div style={{ position: "absolute", left: 80, right: 80, top: 810, textAlign: "center" as const }}>
            <ChromaticAberration intensity={stampChroma}>
              <GlitchSlice intensity={glitchInt} slices={6}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900,
                  color: ACCENT, letterSpacing: "0.05em",
                  textTransform: "uppercase" as const,
                  transform: `scale(${stampScale})`, transformOrigin: "center center",
                  textShadow: `0 0 40px ${DARK_RED_GLOW}, 0 0 80px ${ACCENT}30`,
                }}>validation</div>
              </GlitchSlice>
            </ChromaticAberration>
          </div>
          {/* Connector below */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 960, textAlign: "center" as const,
            opacity: interpolate(sp(fl, 22, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_DARK }}>tu cherches la</span>
          </div>
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(sp(fl, 35, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>wake up</div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li10bk3" />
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
//  SCENE 4 — LIGHT SOFT (2.4s=57f): "bulle" in accent_soft, eye closing
// ═════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 183; const END = 240; const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 80, damping: 18, mass: 1 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [END - START - 14, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const cam = useCamera(frame, "li10s4");
  const camX = cam.wX + interpolate(openP, [0, 1], [-40, 0]);
  const camB = Math.max(openBlur, exitP * 5);
  const spotCx = 540 + noise2D("li10sp4x", frame * 0.005, 0) * 4;
  const spotCy = 850 + noise2D("li10sp4y", frame * 0.004, 0.5) * 3;
  const eyeClose = interpolate(fl, [4, 25], [0.5, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kP4 = sp(fl, 8, FPS, { stiffness: 60, damping: 16, mass: 1 });
  const llP4 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${cam.wY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 - exitP * 0.04)})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 60%)` }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="BUBBLE" f={fl} s="li10g4a" fs={240} x={50} y={300} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <DotGrid opacity={0.04} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          <div style={{ position: "absolute", right: 50, top: 85 }}>
            <svg width={130} height={130} viewBox="0 0 130 130">
              <g transform={`rotate(${(frame / FPS) * 45} 65 65)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="65" y1="10" x2="65" y2="120" /><line x1="10" y1="65" x2="120" y2="65" />
                <line x1="25" y1="25" x2="105" y2="105" /><line x1="105" y1="25" x2="25" y2="105" />
              </g>
            </svg>
          </div>
          <DecoLine y={850} frame={fl} color={ACCENT_SOFT} width={600} left={240} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={8} c={TEXT_ON_LIGHT} sp={0.2} sd="li10d4" />
          <div style={{
            position: "absolute", left: 540 - 55, top: 700,
            opacity: interpolate(fl, [4, 8], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <EyeIcon openAmount={eyeClose} size={110} pulseFrame={fl} fid="li10-eg4" />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 80, right: 80, top: 830, textAlign: "center" as const,
            opacity: interpolate(kP4, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(kP4, [0, 1], [25, 0])}px)`,
          }}>
            <SplitReveal
              text="bulle"
              delay={8} fontSize={120} fontFamily={inter} color={ACCENT_SOFT}
              springConfig={{ stiffness: 60, damping: 16, mass: 1 }}
              style={{ display: "inline-block" }}
            />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={TEXT_ON_LIGHT} sd="li10bk4" />
        </div>
      </div>
      <LightLeak progress={llP4} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP4} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.35)" />
      <Grain opacity={0.1} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
export const LeatherIrisIter4: React.FC = () => {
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
