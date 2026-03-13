/**
 * IterRM2Architecture — "Spaces That Breathe" (Rose Mask template)
 * Iteration 2: Applies RM1 improvements:
 * - Darker silver bg (#b0b0b0 → #808080 progression)
 * - Text-behind-visual composition (text y=400-700, NOT lower-third)
 * - SVG volumetric (3 gradient layers + rim-light + subsurface glow)
 * - Transition max scale=2.5, blur=6
 * - Debris fragments 20-50px with volume
 * 6 seconds, 144 frames @ 24fps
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
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600"], subsets: ["latin"] });

// ─── PALETTE (rose-mask, darker silver per RM1 lesson) ──────────────────────
const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("cX", frame * 0.012, 0) * 10,
  wY: noise2D("cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── DIAGONAL LIGHT STREAKS ─────────────────────────────────────────────────
const DiagonalStreaks: React.FC<{ frame: number; seed: string }> = ({ frame, seed }) => (
  <>
    {[0, 1, 2].map((i) => {
      const baseX = -200 + i * 400;
      const drift = noise2D(`${seed}${i}`, frame * 0.005, 0) * 30;
      return (
        <div key={i} style={{
          position: "absolute", left: baseX + drift, top: -200,
          width: 180, height: 2400, transform: "rotate(35deg)",
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.07), transparent)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ─── VOLUMETRIC MASK (RM1 improvement: 3 gradient layers + rim-light) ───────
const VolumetricMask: React.FC<{
  width: number; height: number; frame: number; variant: "whole" | "fragment" | "profile";
}> = ({ width, height, frame, variant }) => {
  const breathe = Math.sin(frame * 0.05) * 2;
  const rimPulse = 0.35 + Math.sin(frame * 0.08) * 0.1;

  return (
    <svg viewBox="0 0 400 500" width={width} height={height}
      style={{ transform: `translateY(${breathe}px)`, filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.25))" }}>
      <defs>
        {/* Base gradient */}
        <radialGradient id={`mask-base-${variant}`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8c0d0" stopOpacity={0.95} />
          <stop offset="50%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.6} />
        </radialGradient>
        {/* Highlight layer */}
        <radialGradient id={`mask-hl-${variant}`} cx="30%" cy="25%" r="40%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.25} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        {/* Subsurface glow */}
        <filter id={`sss-${variant}`}>
          <feGaussianBlur stdDeviation="18" />
        </filter>
        {/* Rim-light glow */}
        <filter id={`rim-${variant}`}>
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={ROSE} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={ROSE} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Subsurface glow behind main shape */}
      <ellipse cx="200" cy="250" rx="140" ry="190"
        fill={ROSE} opacity={0.12} filter={`url(#sss-${variant})`} />

      {/* Shadow layer (bottom) */}
      <ellipse cx="210" cy="320" rx="120" ry="60"
        fill="rgba(0,0,0,0.2)" filter={`url(#sss-${variant})`} />

      {variant === "whole" && (
        <>
          {/* Base mask shape */}
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 C250 490, 305 460, 330 400 C355 340, 365 240, 350 160 C340 90, 260 30, 200 30Z"
            fill={`url(#mask-base-${variant})`} />
          {/* Highlight overlay */}
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 C250 490, 305 460, 330 400 C355 340, 365 240, 350 160 C340 90, 260 30, 200 30Z"
            fill={`url(#mask-hl-${variant})`} />
          {/* Rim-light stroke */}
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 C250 490, 305 460, 330 400 C355 340, 365 240, 350 160 C340 90, 260 30, 200 30Z"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse}
            filter={`url(#rim-${variant})`} />
          {/* Eye sockets */}
          <ellipse cx="150" cy="190" rx="32" ry="20" fill="rgba(0,0,0,0.35)" />
          <ellipse cx="250" cy="190" rx="32" ry="20" fill="rgba(0,0,0,0.35)" />
          {/* Nose ridge */}
          <path d="M200 200 L195 280 L200 300 L205 280 Z" fill="rgba(0,0,0,0.08)" />
          {/* Lips */}
          <path d="M170 340 Q200 360, 230 340" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={2} />
        </>
      )}

      {variant === "fragment" && (
        <>
          {/* Left half intact */}
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 L200 30Z"
            fill={`url(#mask-base-${variant})`} />
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 L200 30Z"
            fill={`url(#mask-hl-${variant})`} />
          <path d="M200 30 C140 30, 60 90, 50 160 C35 240, 45 340, 70 400 C95 460, 150 490, 200 495 L200 30Z"
            fill="none" stroke={WHITE} strokeWidth={2} opacity={rimPulse}
            filter={`url(#rim-${variant})`} />
          {/* Left eye */}
          <ellipse cx="140" cy="190" rx="30" ry="18" fill="rgba(0,0,0,0.35)" />
          {/* Right half — volumetric fragments */}
          {Array.from({ length: 20 }, (_, i) => {
            const bx = 210 + random(`vf-x${i}`) * 160;
            const by = 50 + random(`vf-y${i}`) * 400;
            const sz = 18 + random(`vf-s${i}`) * 35;
            const drift = frame > 3 ? noise2D(`vf-d${i}`, frame * 0.012, i) * 25 * Math.min(1, (frame - 3) / 12) : 0;
            const rot = random(`vf-r${i}`) * 360 + frame * (0.5 + random(`vf-rs${i}`) * 2);
            return (
              <g key={i} transform={`translate(${bx + drift}, ${by + drift * 0.4}) rotate(${rot})`}>
                {/* Fragment with volume: dark face + light face */}
                <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={2}
                  fill={i % 3 === 0 ? ROSE : i % 3 === 1 ? BURGUNDY : "#d4a0b0"} opacity={0.6 + random(`vf-o${i}`) * 0.25} />
                {/* Light edge for volume */}
                <rect x={-sz / 2} y={-sz / 2} width={sz * 0.4} height={sz} rx={2}
                  fill="rgba(255,255,255,0.15)" />
              </g>
            );
          })}
        </>
      )}

      {variant === "profile" && (
        <>
          {/* Profile silhouette — facing left */}
          <path d="M280 60 C260 40, 220 30, 200 50 C170 75, 150 110, 140 160 C125 220, 120 290, 130 350 C140 410, 170 450, 210 480 L220 480 C200 440, 185 390, 180 330 C175 270, 180 210, 200 160 C220 120, 250 100, 280 90 Z"
            fill={`url(#mask-base-${variant})`} />
          <path d="M280 60 C260 40, 220 30, 200 50 C170 75, 150 110, 140 160 C125 220, 120 290, 130 350 C140 410, 170 450, 210 480 L220 480 C200 440, 185 390, 180 330 C175 270, 180 210, 200 160 C220 120, 250 100, 280 90 Z"
            fill={`url(#mask-hl-${variant})`} />
          <path d="M280 60 C260 40, 220 30, 200 50 C170 75, 150 110, 140 160 C125 220, 120 290, 130 350 C140 410, 170 450, 210 480"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse}
            filter={`url(#rim-${variant})`} />
          {/* Voxel texture on surface */}
          {Array.from({ length: 30 }, (_, i) => {
            const vx = 150 + random(`vx-x${i}`) * 120;
            const vy = 80 + random(`vx-y${i}`) * 380;
            const vs = 6 + random(`vx-s${i}`) * 10;
            return (
              <rect key={i} x={vx} y={vy} width={vs} height={vs} rx={1}
                fill={BURGUNDY} opacity={0.2 + random(`vx-o${i}`) * 0.3} />
            );
          })}
        </>
      )}
    </svg>
  );
};

// ─── VOLUMETRIC EYE ─────────────────────────────────────────────────────────
const VolumetricEye: React.FC<{ size: number; frame: number }> = ({ size, frame }) => {
  const irisShift = Math.sin(frame * 0.04) * 3;
  return (
    <svg viewBox="0 0 240 240" width={size} height={size}
      style={{ filter: "drop-shadow(0 6px 15px rgba(0,0,0,0.3)) drop-shadow(0 12px 35px rgba(184,80,112,0.15))" }}>
      <defs>
        <radialGradient id="eye-iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a0510" />
          <stop offset="30%" stopColor={ROSE} />
          <stop offset="60%" stopColor={BURGUNDY} />
          <stop offset="100%" stopColor="#d0a0b0" />
        </radialGradient>
        <radialGradient id="eye-sclera" cx="40%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#f0e8e8" />
          <stop offset="100%" stopColor="#d8c8c8" />
        </radialGradient>
        <filter id="eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ROSE} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="25" floodColor={ROSE} floodOpacity="0.15" />
        </filter>
      </defs>
      {/* Subsurface glow */}
      <circle cx="120" cy="120" r="110" fill={ROSE} opacity={0.08} filter="url(#eye-glow)" />
      {/* Sclera with gradient */}
      <circle cx="120" cy="120" r="100" fill="url(#eye-sclera)" filter="url(#eye-glow)" />
      {/* Veins */}
      {[20, 65, 110, 160, 220, 290, 340].map((angle, i) => {
        const a = (angle * Math.PI) / 180;
        return (
          <line key={i} x1={120 + Math.cos(a) * 50} y1={120 + Math.sin(a) * 50}
            x2={120 + Math.cos(a) * 95} y2={120 + Math.sin(a) * 95}
            stroke={ROSE} strokeWidth={0.8} opacity={0.35} />
        );
      })}
      {/* Iris */}
      <circle cx={120 + irisShift} cy={120} r="55" fill="url(#eye-iris)" />
      {/* Pupil */}
      <circle cx={120 + irisShift} cy={120} r="22" fill="#0a0508" />
      {/* Catchlights */}
      <circle cx={133 + irisShift} cy={108} r="12" fill="rgba(255,255,255,0.55)" />
      <circle cx={108 + irisShift} cy={128} r="6" fill="rgba(255,255,255,0.3)" />
      {/* Rim highlight */}
      <circle cx="120" cy="120" r="100" fill="none" stroke={WHITE} strokeWidth={1.5}
        opacity={0.2 + Math.sin(frame * 0.06) * 0.08} />
    </svg>
  );
};

// ─── RADIAL DIAGRAM LINES ───────────────────────────────────────────────────
const RadialLines: React.FC<{ cx: number; cy: number; frame: number; delay: number }> = ({ cx, cy, frame, delay }) => {
  const fl = frame - delay;
  if (fl < 0) return null;
  const drawP = interpolate(fl, [0, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={700} height={700} style={{ position: "absolute", left: cx - 350, top: cy - 350, pointerEvents: "none" }}>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const len = 320 * drawP;
        return (
          <line key={i} x1={350} y1={350} x2={350 + Math.cos(angle) * len} y2={350 + Math.sin(angle) * len}
            stroke={CHARCOAL} strokeWidth={1} opacity={0.35 * drawP} />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Great SPACES don't happen by accident"
//  COMPOSITION: text-behind-visual (text y=400-700, mask overlay y=150-850)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [35, 0]);

  // RM1 fix: max scale=2.5, blur=6
  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 2.5]);

  const cam = useCamera(frame);
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.06], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const maskP = sp(fl, 2, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * pushIn * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "60% 40%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SPACES" f={fl} s="g1" fs={320} x={-80} y={300}
          c="rgba(107,21,48,0.05)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls1" />
      </div>

      {/* Z3 TEXT — BEHIND the visual (lower zIndex) — RM1 composition fix */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 180, top: 400 }}>
          {(() => {
            const p = sp(fl, 5, FPS, SPRINGS.gentle);
            return (
              <span style={{
                fontFamily: inter, fontSize: 44, fontWeight: 400, color: CHARCOAL,
                opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                display: "inline-block",
              }}>Great</span>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 460 }}>
          <ChromaticAberration intensity={interpolate(fl, [8, 12, 18], [0, 0.5, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
            <CharStagger text="SPACES" delay={7} fontSize={110} fontWeight={900}
              fontFamily={playfair} color={BURGUNDY} from="bottom"
              springConfig={SPRINGS.elastic}
              style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 600 }}>
          {(() => {
            const p = sp(fl, 15, FPS, SPRINGS.gentle);
            return (
              <span style={{
                fontFamily: inter, fontSize: 36, fontWeight: 400, color: CHARCOAL,
                opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                display: "inline-block",
              }}>don't happen by accident</span>
            );
          })()}
        </div>
      </div>

      {/* Z2 VISUAL — ON TOP of text (higher zIndex) — 60% right */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", right: 40, top: 150,
          transform: `scale(${interpolate(maskP, [0, 1], [0.6, 1])})`,
          opacity: interpolate(maskP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={600} height={750} frame={fl} variant="whole" />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "They're SCULPTED" + fragmenting mask
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 2.5]);

  const cam = useCamera(frame);
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.1], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const maskP = sp(fl, 2, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * pushIn * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "55% 40%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SCULPT" f={fl} s="g2" fs={300} x={30} y={350}
          c="rgba(107,21,48,0.05)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls2" />
        <Dots f={fl} n={10} c="rgba(184,80,112,0.08)" sd="dt2" />
      </div>

      {/* Z3 TEXT — behind visual, left side */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 180, top: 450 }}>
          {(() => {
            const p = sp(fl, 8, FPS, SPRINGS.gentle);
            return (
              <span style={{
                fontFamily: inter, fontSize: 44, fontWeight: 400, color: CHARCOAL,
                opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                display: "inline-block",
              }}>They're</span>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 520 }}>
          <SplitReveal text="SCULPTED" delay={10} fontSize={105} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z2 VISUAL — fragmenting mask, filling right 60% */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: 280, top: 100,
          transform: `scale(${interpolate(maskP, [0, 1], [0.65, 1])})`,
          opacity: interpolate(maskP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={700} height={875} frame={fl} variant="fragment" />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Every line, every shadow — INTENTIONAL" + eye
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const cam = useCamera(frame);
  const eyeP = sp(fl, 3, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="INTENT" f={fl} s="g3" fs={280} x={-40} y={320}
          c="rgba(107,21,48,0.05)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls3" />
        <Dots f={fl} n={8} c="rgba(184,80,112,0.06)" sd="dt3" />
      </div>

      {/* Z2 — Eye centered + radial lines + secondary blurred eyes */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam), zIndex: 3 }}>
        {/* Main eye */}
        <div style={{
          position: "absolute", left: 300, top: 350,
          transform: `scale(${interpolate(eyeP, [0, 1], [0.3, 1])})`,
          opacity: interpolate(eyeP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricEye size={480} frame={fl} />
        </div>
        <RadialLines cx={540} cy={590} frame={fl} delay={6} />
        {/* Secondary eye top-left (blurred) */}
        <div style={{ position: "absolute", left: 30, top: 100, filter: "blur(8px)", opacity: 0.2 }}>
          <VolumetricEye size={160} frame={fl} />
        </div>
        {/* Secondary eye bottom-right (blurred) */}
        <div style={{ position: "absolute", right: 20, bottom: 350, filter: "blur(6px)", opacity: 0.18 }}>
          <VolumetricEye size={130} frame={fl} />
        </div>
      </div>

      {/* Z3 TEXT — integrated with eye scene */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 180, top: 850 }}>
          {(() => {
            const p = sp(fl, 8, FPS, SPRINGS.gentle);
            return (
              <span style={{
                fontFamily: inter, fontSize: 36, fontWeight: 400, color: CHARCOAL,
                opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                display: "inline-block",
              }}>Every line, every shadow —</span>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 910 }}>
          <ChromaticAberration intensity={interpolate(fl, [10, 14, 20], [0, 0.4, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
            <TextScramble text="INTENTIONAL" delay={10} duration={16}
              fontSize={90} fontWeight={900} fontFamily={playfair}
              color={BURGUNDY} scrambleColor={ROSE}
              style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterRM2Architecture: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      // RM1 fix: darker silver progression
      background: `linear-gradient(180deg, #b8b8b8 0%, #a0a0a0 40%, #888888 100%)`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 45], [0, 0.35, 0], { extrapolateRight: "clamp" })} color={ROSE} />
      <LightLeak progress={interpolate(frame, [46, 60, 80], [0, 0.25, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} color={ROSE} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <Grain opacity={0.03} />
      <Vignette i={0.45} />
      <EdgeBlur intensity={40} color="rgba(60,40,50,0.5)" />
    </AbsoluteFill>
  );
};
