/**
 * LeatherIrisIter1 — "Ta voix change quand tu mens"
 * Design: leather-iris | Iteration 1 — voice/vibration/detection
 * 10s = 240 frames @ 24fps
 *
 * CHOREOGRAPHY:
 * - S1 (dark): Eye PEEKS from right edge, SoundWave SVG hero, "CHANGE" left-aligned
 *   QuestionMarks drift, RedDotArray above waveform
 * - S2 (light): WaveformBars spectrum, "TREMBLEMENT" CharStagger center
 *   Asterisks rotate, diagonal accent line
 * - S3 (dark): Eye FULL OPEN + LaserBeam DROPS = APEX
 *   "94%" CounterRoll + ProgressRing, right-aligned, stamp "NO ESCAPE"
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
  CharStagger, TextScramble, Typewriter, SplitReveal,
  CounterRoll, sp, SPRINGS, MaskExpand,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

// ─── LEATHER-IRIS PALETTE ───────────────────────────────────────────────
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

// ─── SHARED COMPONENTS ──────────────────────────────────────────────────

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

const LeatherTexture: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 71 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`li7-leather-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={seed} stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#li7-leather-${seed})`} opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number; filterId?: string;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0, filterId = "li7-eye-glow" }) => {
  const w = size;
  const h = Math.max(size * 0.47 * openAmount, 4);
  const irisR = size * 0.18 * irisScale;
  const pupilR = size * 0.08;
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.03;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id={filterId}>
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter={`url(#${filterId})`} />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

const DecoLine: React.FC<{ y: number; frame: number; color?: string; width?: number; left?: number }> = ({
  y, frame, color = TEXT_ON_DARK, width = 600, left = 180,
}) => {
  const drawP = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  return (
    <div style={{ position: "absolute", left, top: y, width: width * drawP, height: 1.5, backgroundColor: color, opacity: 0.12 }} />
  );
};

const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li7-dotgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li7-dotgrid)" />
    </svg>
  </div>
);

// ─── SOUND WAVE HERO (voice/vibration subject) ─────────────────────────

const SoundWaveSVG: React.FC<{ frame: number; delay: number; width?: number; height?: number }> = ({
  frame, delay, width = 600, height = 120,
}) => {
  const drawP = sp(frame, delay, FPS, SPRINGS.snappy);
  const points: string[] = [];
  const segments = 60;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = t * width;
    const amp = 40 + Math.sin(frame * 0.12 + t * 4) * 15 + noise2D("sw", frame * 0.02, t * 2) * 10;
    const y = height / 2 + Math.sin(t * Math.PI * 4 + frame * 0.15) * amp * drawP;
    points.push(`${x},${y}`);
  }
  const pathD = `M ${points.join(" L ")}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id="li7-wave-glow">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feFlood floodColor={ACCENT} floodOpacity="0.5" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={pathD} fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round"
        filter="url(#li7-wave-glow)" opacity={interpolate(drawP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })} />
      {/* Secondary softer wave offset */}
      <path d={pathD} fill="none" stroke={ACCENT_SOFT} strokeWidth={1.5} strokeLinecap="round"
        opacity={0.3 * drawP} transform="translate(0, 8)" />
    </svg>
  );
};

// ─── WAVEFORM BARS (spectrum visualizer) ────────────────────────────────

const WaveformBars: React.FC<{ frame: number; delay: number; barCount?: number; width?: number; height?: number }> = ({
  frame, delay, barCount = 24, width = 400, height = 200,
}) => {
  const barW = (width / barCount) * 0.7;
  const gap = (width / barCount) * 0.3;
  return (
    <div style={{ position: "relative", width, height }}>
      {Array.from({ length: barCount }, (_, i) => {
        const entryP = sp(frame, delay + i * 0.8, FPS, SPRINGS.snappy);
        const amp = 0.3 + Math.abs(Math.sin(i * 0.8 + frame * 0.08)) * 0.7;
        const pulse = amp + noise2D(`bar${i}`, frame * 0.02, i * 0.3) * 0.15;
        const barH = height * pulse * entryP;
        return (
          <div key={i} style={{
            position: "absolute",
            left: i * (barW + gap),
            bottom: 0,
            width: barW,
            height: barH,
            backgroundColor: i % 3 === 0 ? ACCENT : TEXT_ON_LIGHT,
            opacity: interpolate(entryP, [0, 0.3], [0, i % 3 === 0 ? 0.9 : 0.4], { extrapolateRight: "clamp" }),
            borderRadius: "2px 2px 0 0",
          }} />
        );
      })}
    </div>
  );
};

// ─── RED DOT ARRAY ──────────────────────────────────────────────────────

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

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: Eye peeks right, SoundWave hero, "CHANGE" left-aligned
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 80;
  const fl = frame - START;
  if (fl < 0 || fl > END + 8) return null;

  // Camera
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [-80, 0], { easing: eOut, extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8;
  const exitX = exitP * 400;
  const exitY = exitP * -250;
  const cam = useCamera(frame, "li7s1");

  // Shake on CHANGE
  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * (1 + exitP * 0.15);
  const camB = Math.max(openBlur, exitBlur);

  // Spotlight wander
  const spotCx = 600 + noise2D("li7sp1x", frame * 0.005, 0) * 5;
  const spotCy = 800 + noise2D("li7sp1y", frame * 0.004, 0.5) * 4;

  // Eye peek from right edge
  const eyeOpenP = interpolate(fl, [3, 18], [0.1, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Connector "ta voix"
  const connP = sp(fl, 10, FPS, { stiffness: 100, damping: 24, mass: 1 });
  const connY = interpolate(connP, [0, 1], [-30, 0], { easing: eOut, extrapolateRight: "clamp" });
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Keyword "CHANGE" slam
  const kP = sp(fl, 16, FPS, SPRINGS.slam);
  const kScale = interpolate(kP, [0, 1], [0, 1]);
  const kBlur = interpolate(kP, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
  const kChroma = interpolate(fl, [16, 20, 28], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kColorFlash = interpolate(fl, [18, 21], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kGlow = kColorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Support "quand tu mens" typewriter
  const twDelay = 22;

  // LightLeak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Background — leather + spotlight + red glow */}
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}>
          <LeatherTexture opacity={0.7} seed={71} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.07) 0%, transparent 45%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 800px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.25 }} />

        {/* Z0 — Ghost + glow */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="VOICE" f={fl} s="li7g1a" fs={350} x={-60} y={150} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="LIES" f={fl} s="li7g1b" fs={250} x={280} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        {/* Z1 — QuestionMarks + deco lines */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 80, y: 250, size: 200, phase: 0 },
            { x: 850, y: 300, size: 160, phase: 1.2 },
            { x: 130, y: 1100, size: 180, phase: 2.4 },
            { x: 780, y: 1250, size: 140, phase: 3.6 },
            { x: 400, y: 1500, size: 170, phase: 0.8 },
          ].map((m, i) => {
            const dx = noise2D(`li7q1x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li7q1y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={480} frame={fl} color={TEXT_ON_DARK} width={500} left={80} />
          <DecoLine y={1550} frame={fl} color={ACCENT} width={300} left={680} />
          {/* Subtle grid */}
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
        </div>

        {/* Z2 — SoundWave hero + Dots + Eye peeks + RedDots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={15} c={TEXT_ON_DARK} sp={0.3} sd="li7d1" />

          {/* Sound wave — hero visual */}
          <div style={{ position: "absolute", left: 200, top: 750 }}>
            <SoundWaveSVG frame={fl} delay={6} width={650} height={140} />
          </div>

          {/* RedDotArray above waveform */}
          <RedDotArray frame={fl} delay={28} cx={540} cy={680} />

          {/* Eye peeking from right edge */}
          <div style={{
            position: "absolute", right: -120, top: 380,
            opacity: interpolate(fl, [3, 8], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <EyeIcon openAmount={eyeOpenP} size={350} pulseFrame={fl} filterId="li7-eye-s1" />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "ta voix" */}
          <div style={{
            position: "absolute", left: 100, top: 580,
            transform: `translateY(${connY}px)`, opacity: connOp,
          }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: TEXT_ON_DARK }}>ta voix</span>
          </div>

          {/* Keyword "CHANGE" */}
          <div style={{ position: "absolute", left: 100, top: 630 }}>
            <ChromaticAberration intensity={kChroma}>
              <div style={{
                fontFamily: inter, fontSize: 150, fontWeight: 900, color: kColorFlash < 1 ? "#ffffff" : ACCENT,
                transform: `scale(${kScale})`, transformOrigin: "left center",
                filter: kBlur > 0.1 ? `blur(${kBlur}px)` : undefined,
                textShadow: kGlow, letterSpacing: "-0.02em",
              }}>change</div>
            </ChromaticAberration>
          </div>

          {/* Support "quand tu mens" */}
          <div style={{ position: "absolute", left: 100, top: 800 }}>
            <Typewriter
              text="quand tu mens"
              delay={twDelay} speed={1.2} fontSize={38} fontFamily={inter}
              color={TEXT_ON_DARK} cursorColor={ACCENT}
            />
          </div>

          {/* Stamp BASSE zone */}
          <div style={{ position: "absolute", left: 100, top: 1650 }}>
            {(() => {
              const p = sp(fl, 35, FPS, SPRINGS.snappy);
              return (
                <div style={{
                  fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
                  opacity: interpolate(p, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
                  letterSpacing: "0.2em", textTransform: "uppercase" as const,
                }}>your voice betrays you</div>
              );
            })()}
          </div>
        </div>

        {/* Z4 — Bokeh foreground */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="li7bk1" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.06} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: WaveformBars spectrum, "TREMBLEMENT" center
//  Asterisks rotate, diagonal accent line, DotGrid
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 78;
  const END = 160;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // White flash on entry
  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const openP = sp(fl, 2, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [100, 0], { easing: eOut, extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-60, 0], { easing: eOut, extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 8;
  const exitX = exitP * -380;
  const exitY = exitP * 300;
  const cam = useCamera(frame, "li7s2");

  // Shake on TREMBLEMENT
  const IMPACT2 = 14;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 10);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 4.2) * 7 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.5) * 5 * skD2 : 0;

  const camX = cam.wX + openX + exitX + skX2;
  const camY = cam.wY + openY + exitY + skY2;

  // Spotlight
  const spotCx = 540 + noise2D("li7sp2x", frame * 0.005, 0) * 4;
  const spotCy = 850 + noise2D("li7sp2y", frame * 0.004, 0.5) * 3;

  // Connector "le micro-"
  const connP2 = sp(fl, 8, FPS, { stiffness: 100, damping: 24, mass: 1 });
  const connX2 = interpolate(connP2, [0, 1], [60, 0], { easing: eOut, extrapolateRight: "clamp" });
  const connOp2 = interpolate(connP2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Support "augmente"
  const supP = sp(fl, 20, FPS, SPRINGS.snappy);

  // LightLeak
  const llP2 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      {/* White flash */}
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp, zIndex: 10 }} />}

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${cam.wZ * openScale * (1 + exitP * 0.1)})`,
        filter: (openBlur + exitBlur) > 0.1 ? `blur(${openBlur + exitBlur}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Background — spotlight */}
        <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

        {/* Z0 — Ghosts + DotGrid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="DETECT" f={fl} s="li7g2a" fs={300} x={20} y={200} c="rgba(26,26,26,0.05)" fontFamily={inter} />
          <Ghost t="LIES" f={fl} s="li7g2b" fs={220} x={350} y={1150} c="rgba(26,26,26,0.04)" fontFamily={inter} />
          <Ghost t="SCAN" f={fl} s="li7g2c" fs={260} x={-30} y={1450} c="rgba(26,26,26,0.035)" fontFamily={inter} />
          <DotGrid opacity={0.06} />
        </div>

        {/* Z1 — Asterisks + deco */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {/* Asterisk top-right */}
          <div style={{ position: "absolute", right: 60, top: 100 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          {/* Asterisk bottom-left */}
          <div style={{ position: "absolute", left: 60, bottom: 100 }}>
            <svg width={120} height={120} viewBox="0 0 120 120">
              <g transform={`rotate(${-(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
                <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
              </g>
            </svg>
          </div>
          {/* Diagonal accent line */}
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.06 }}>
            <line x1="150" y1="100" x2="930" y2="1820" stroke={ACCENT} strokeWidth={1.5} />
          </svg>
          <DecoLine y={550} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
          <DecoLine y={1200} frame={fl} color={TEXT_ON_LIGHT} width={350} left={365} />
          <DecoLine y={1550} frame={fl} color={ACCENT} width={450} left={315} />
        </div>

        {/* Z2 — WaveformBars hero + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={12} c={TEXT_ON_LIGHT} sp={0.25} sd="li7d2" />

          {/* WaveformBars spectrum — hero visual */}
          <div style={{ position: "absolute", left: 340, top: 600 }}>
            <WaveformBars frame={fl} delay={4} barCount={24} width={400} height={200} />
          </div>

          {/* Small eye as motif (not hero) */}
          <div style={{
            position: "absolute", left: 480, top: 480,
            opacity: interpolate(fl, [10, 16], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <EyeIcon openAmount={0.4} size={120} pulseFrame={fl} filterId="li7-eye-s2-sm" />
          </div>
        </div>

        {/* Z3 — Text center-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "le micro-" */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 850, textAlign: "center" as const,
            transform: `translateX(${connX2}px)`, opacity: connOp2,
          }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: TEXT_ON_LIGHT }}>le micro-</span>
          </div>

          {/* Keyword "TREMBLEMENT" — CharStagger */}
          <div style={{ position: "absolute", left: 80, right: 80, top: 900, textAlign: "center" as const }}>
            <CharStagger
              text="tremblement"
              delay={14} charGap={1} fontSize={110} fontWeight={900}
              fontFamily={inter} color={ACCENT} from="bottom"
              springConfig={SPRINGS.slam}
            />
          </div>

          {/* Support "augmente" — SplitReveal */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 1040, textAlign: "center" as const }}>
            <SplitReveal
              text="augmente"
              delay={20} fontSize={48} fontFamily={inter} color={TEXT_ON_LIGHT}
              springConfig={SPRINGS.snappy}
              style={{ display: "inline-block" }}
            />
          </div>

          {/* Mid-basse ghost word */}
          <div style={{
            position: "absolute", left: 200, top: 1300,
            fontFamily: inter, fontSize: 60, fontWeight: 900,
            color: "rgba(26,26,26,0.04)",
          }}>FREQUENCY</div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={TEXT_ON_LIGHT} sd="li7bk2" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP2} color={SPOTLIGHT} />
      <ScanLineFlash progress={llP2} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.05} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  SCENE 3 — DARK APEX: Eye full open + LaserBeam, "94%" CounterRoll right
//  ProgressRing behind number, stamp "NO ESCAPE"
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 158;
  const END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 4) return null;

  // Black flash on entry
  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const openP = sp(fl, 2, FPS, { stiffness: 80, damping: 16, mass: 1.2 });
  const openBlur = interpolate(openP, [0, 0.15, 1], [6, 2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.2, 1]);
  const openY = interpolate(openP, [0, 1], [100, 0], { easing: eOut, extrapolateRight: "clamp" });
  // Gentle fade exit
  const exitP = interpolate(fl, [END - START - 12, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exitBlur = exitP * 6;
  const exitScale = 1 - exitP * 0.06;
  const cam = useCamera(frame, "li7s3");

  // Shake on 94%
  const IMPACT3 = 22;
  const skD3 = Math.max(0, 1 - (fl - IMPACT3) / 12);
  const skX3 = fl >= IMPACT3 ? Math.sin(fl * 4.2) * 10 * skD3 : 0;
  const skY3 = fl >= IMPACT3 ? Math.cos(fl * 5.5) * 7 * skD3 : 0;

  const camX = cam.wX + skX3;
  const camY = cam.wY + openY + skY3;
  const camR = cam.wR - exitP * 2;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // Spotlight
  const spotCx = 540 + noise2D("li7sp3x", frame * 0.005, 0) * 4;
  const spotCy = 600 + noise2D("li7sp3y", frame * 0.004, 0.5) * 3;

  // Eye opens — IrisWipe
  const eyeOpenP = sp(fl, 4, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const eyeOpen = interpolate(eyeOpenP, [0, 1], [0.05, 1], { extrapolateRight: "clamp" });
  const irisScaleP = sp(fl, 8, FPS, SPRINGS.elastic);

  // LaserBeam
  const beamScaleY = sp(fl, 12, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  // Connector "l'IA détecte" TextScramble
  const scrDelay = 16;

  // Accent "94%" CounterRoll
  const accP = sp(fl, 22, FPS, SPRINGS.slam);
  const accScale = interpolate(accP, [0, 1], [2.2, 1]);
  const accOp = interpolate(accP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accBlur = interpolate(accP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accChroma = interpolate(fl, [22, 26, 34], [0, 3.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accFlash = interpolate(fl, [24, 27], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accGlow = accFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // ProgressRing
  const ringP = interpolate(fl, [28, 50], [0, 0.94], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const ringR = 120;
  const ringCircumference = 2 * Math.PI * ringR;
  const ringOffset = ringCircumference * (1 - ringP);

  // Support
  const supP3 = sp(fl, 28, FPS, SPRINGS.snappy);

  // Stamp
  const stampP = sp(fl, 55, FPS, SPRINGS.snappy);

  // LightLeak
  const llP3 = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      {/* Black flash */}
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp, zIndex: 10 }} />}

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Background */}
        <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}>
          <LeatherTexture opacity={0.7} seed={73} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.06) 0%, transparent 40%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 500px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.3 + Math.sin(fl * 0.06) * 0.08 }} />

        {/* Z0 — Ghost + glow */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam), filter: "blur(4px)" }}>
          <Ghost t="TRUTH" f={fl} s="li7g3a" fs={320} x={-40} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
          <Ghost t="EXPOSED" f={fl} s="li7g3b" fs={230} x={150} y={1420} c="rgba(255,255,255,0.035)" fontFamily={inter} />
        </div>

        {/* Z1 — QuestionMarks + deco + grid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam), filter: "blur(1.5px)" }}>
          {[
            { x: 100, y: 280, size: 180, phase: 0.5 },
            { x: 820, y: 1100, size: 200, phase: 2.0 },
            { x: 200, y: 1350, size: 155, phase: 3.5 },
          ].map((m, i) => {
            const dx = noise2D(`li7q3x${i}`, fl * 0.015, i * 0.7) * 12;
            const dy = noise2D(`li7q3y${i}`, fl * 0.012, i * 0.5) * 10;
            const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
            return (
              <div key={i} style={{
                position: "absolute", left: m.x + dx, top: m.y + dy,
                fontSize: m.size, fontFamily: inter, fontWeight: 900,
                color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
              }}>?</div>
            );
          })}
          <DecoLine y={400} frame={fl} color={TEXT_ON_DARK} width={400} left={580} />
          <DecoLine y={1530} frame={fl} color={ACCENT} width={500} left={80} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TEXT_ON_DARK} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
        </div>

        {/* Z2 — Eye centered + beam + ProgressRing + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <Dots f={fl} n={15} c={TEXT_ON_DARK} sp={0.3} sd="li7d3" />

          {/* Eye icon — centered, opens with IrisWipe */}
          <div style={{ position: "absolute", left: 540 - 175, top: 420 }}>
            <MaskExpand delay={4} shape="horizontal" springConfig={{ stiffness: 60, damping: 14, mass: 1.5 }} id="li7-iris-wipe">
              <EyeIcon openAmount={eyeOpen} size={350} irisScale={irisScaleP} pulseFrame={fl} filterId="li7-eye-s3" />
            </MaskExpand>
          </div>

          {/* LaserBeam — vertical from eye center */}
          <div style={{
            position: "absolute", left: 540 - 40, top: 580,
            width: 80, height: 1340,
            backgroundColor: ACCENT,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            transformOrigin: "top center",
            transform: `scaleY(${interpolate(beamScaleY, [0, 1], [0, 1])})`,
            opacity: interpolate(beamScaleY, [0, 0.1], [0, 0.85], { extrapolateRight: "clamp" }),
          }} />

          {/* ProgressRing — behind the 94% text */}
          <svg width={ringR * 2 + 20} height={ringR * 2 + 20} style={{
            position: "absolute", left: 540 + 80, top: 900,
          }}>
            <circle cx={ringR + 10} cy={ringR + 10} r={ringR} fill="none" stroke={TEXT_ON_DARK} strokeWidth={4} opacity={0.1} />
            <circle cx={ringR + 10} cy={ringR + 10} r={ringR} fill="none" stroke={ACCENT} strokeWidth={6}
              strokeDasharray={ringCircumference} strokeDashoffset={ringOffset}
              strokeLinecap="round" transform={`rotate(-90 ${ringR + 10} ${ringR + 10})`}
              opacity={0.7} filter={`drop-shadow(0 0 6px ${ACCENT})`} />
          </svg>
        </div>

        {/* Z3 — Text right-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "l'IA détecte" — TextScramble */}
          <div style={{ position: "absolute", right: 100, top: 880, textAlign: "right" as const }}>
            <TextScramble
              text="l'IA détecte"
              delay={scrDelay} duration={18} fontSize={40} fontFamily={inter}
              color={TEXT_ON_DARK} scrambleColor={ACCENT}
            />
          </div>

          {/* Accent "94%" — CounterRoll + scale slam */}
          <div style={{ position: "absolute", right: 100, top: 940, textAlign: "right" as const }}>
            <ChromaticAberration intensity={accChroma}>
              <div style={{
                transform: `scale(${accScale})`, transformOrigin: "right center",
                opacity: accOp, filter: accBlur > 0.1 ? `blur(${accBlur}px)` : undefined,
              }}>
                <CounterRoll
                  from={0} to={94} delay={22} duration={20}
                  fontSize={160} fontWeight={900} fontFamily={inter}
                  color={accFlash < 1 ? "#ffffff" : ACCENT} suffix="%"
                  style={{ textShadow: accGlow, letterSpacing: "-0.03em" }}
                />
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "de précision" */}
          <div style={{
            position: "absolute", right: 100, top: 1130, textAlign: "right" as const,
            opacity: interpolate(supP3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP3, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_DARK }}>de précision</span>
          </div>

          {/* Stamp "NO ESCAPE" */}
          <div style={{
            position: "absolute", left: 100, top: 1650,
            fontFamily: inter, fontSize: 22, fontWeight: 400, color: TEXT_ON_DARK,
            opacity: interpolate(stampP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
            letterSpacing: "0.2em", textTransform: "uppercase" as const,
          }}>no escape</div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="li7bk3" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP3} color={ACCENT} />
      <ScanLineFlash progress={llP3} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
      <Grain opacity={0.06} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════
export const LeatherIrisIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
