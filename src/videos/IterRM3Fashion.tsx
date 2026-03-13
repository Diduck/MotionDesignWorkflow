/**
 * IterRM3Fashion — Rose Mask Template: "Fashion isn't what you wear."
 * 6 seconds (144 frames @ 24fps), 3 scenes with 4-frame overlaps
 * Iteration RM3: All RM1+RM2 improvements applied
 *
 * Key features:
 * - SVG volumetric masks with anatomical detail (15+ control points)
 * - Text-behind-visual composition
 * - Per-scene darkening overlay
 * - 3 different text reveal techniques per scene
 * - Volumetric eye in Scene 3
 * - Diagonal light streaks, fragments, bokeh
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
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";
const BG_TOP = "#b8b8b8";
const BG_BOTTOM = "#888888";

const FPS = 24;

// ─── CAMERA (always-on wander) ──────────────────────────────────────────────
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
const DiagonalStreaks: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {[0, 1, 2].map((i) => {
      const baseX = 200 + i * 350;
      const driftX = noise2D(`strk-x-${i}`, frame * 0.006, i * 0.3) * 40;
      const driftY = noise2D(`strk-y-${i}`, frame * 0.005, i * 0.7) * 30;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX + driftX,
            top: -200 + driftY,
            width: 2 + i,
            height: 2400,
            background: `linear-gradient(180deg, transparent 0%, ${ROSE} 30%, ${ROSE} 70%, transparent 100%)`,
            opacity: 0.06 + i * 0.02,
            transform: "rotate(35deg)",
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        />
      );
    })}
  </>
);

// ─── SVG VOLUMETRIC MASK (anatomical detail, 15+ control points) ────────────
const VolumetricMask: React.FC<{
  width: number;
  height: number;
  frame: number;
  id: string;
}> = ({ width, height, frame, id }) => {
  const breathe = Math.sin(frame * 0.06) * 1.2;
  const rimPulse = 0.5 + Math.sin(frame * 0.1) * 0.15;

  return (
    <svg
      viewBox="0 0 300 500"
      width={width}
      height={height}
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        {/* Base gradient — 3 layers */}
        <radialGradient id={`${id}-base`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f0d0d8" />
          <stop offset="50%" stopColor={ROSE} />
          <stop offset="100%" stopColor={BURGUNDY} />
        </radialGradient>
        {/* Highlight ellipse */}
        <radialGradient id={`${id}-hi`} cx="40%" cy="30%" r="35%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        {/* Shadow ellipse */}
        <radialGradient id={`${id}-sh`} cx="60%" cy="70%" r="40%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.3)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        {/* Rim-light double drop-shadow */}
        <filter id={`${id}-rim`}>
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={ROSE} floodOpacity="0.6" />
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ROSE} floodOpacity="0.25" />
        </filter>
        {/* Subsurface glow */}
        <filter id={`${id}-sss`}>
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      {/* Subsurface glow layer */}
      <path
        d="M150 30 C180 30, 230 60, 245 110 L255 170 C260 210, 255 260, 245 290 L230 330 C220 355, 205 380, 190 400 L170 420 C160 430, 150 435, 150 435 C150 435, 140 430, 130 420 L110 400 C95 380, 80 355, 70 330 L55 290 C45 260, 40 210, 45 170 L55 110 C70 60, 120 30, 150 30Z"
        fill={ROSE}
        opacity={0.12}
        filter={`url(#${id}-sss)`}
      />

      {/* Base face shape — anatomical contour with 20+ control points */}
      {/* Forehead ridge, temple indents, cheekbones, jaw line, chin V-point */}
      <path
        d={[
          "M150 28",                   // Top of forehead
          "C165 26, 195 35, 215 55",   // Forehead ridge right
          "C230 70, 242 90, 248 115",  // Right temple indent
          "L253 145",                  // Temple to cheek
          "C256 175, 258 200, 255 225",// Right cheekbone
          "L248 260",                  // Cheek to jaw
          "C242 285, 230 310, 218 330",// Jaw line right
          "L200 355",                  // Lower jaw
          "C190 370, 175 390, 165 405",// Chin approach right
          "L155 418",                  // Chin V-point right
          "C152 422, 150 423, 150 423",// Chin bottom
          "C150 423, 148 422, 145 418",// Chin V-point left
          "L135 405",                  // Chin approach left
          "C125 390, 110 370, 100 355",// Lower jaw left
          "L82 330",                   // Jaw line left
          "C70 310, 58 285, 52 260",   // Jaw line left cont.
          "L45 225",                   // Left cheekbone
          "C42 200, 44 175, 47 145",   // Left cheek
          "L52 115",                   // Left temple
          "C58 90, 70 70, 85 55",      // Left temple indent
          "C105 35, 135 26, 150 28Z",  // Forehead ridge left
        ].join(" ")}
        fill={`url(#${id}-base)`}
      />

      {/* Highlight overlay */}
      <ellipse cx="130" cy="140" rx="70" ry="90" fill={`url(#${id}-hi)`} />
      {/* Shadow overlay */}
      <ellipse cx="170" cy="300" rx="60" ry="80" fill={`url(#${id}-sh)`} />

      {/* Rim-light stroke */}
      <path
        d="M150 28 C165 26, 195 35, 215 55 C230 70, 242 90, 248 115 L253 145 C256 175, 258 200, 255 225 L248 260 C242 285, 230 310, 218 330 L200 355 C190 370, 175 390, 165 405 L155 418 C152 422, 150 423, 150 423 C150 423, 148 422, 145 418 L135 405 C125 390, 110 370, 100 355 L82 330 C70 310, 58 285, 52 260 L45 225 C42 200, 44 175, 47 145 L52 115 C58 90, 70 70, 85 55 C105 35, 135 26, 150 28Z"
        fill="none"
        stroke={ROSE}
        strokeWidth={2.5}
        opacity={rimPulse}
        filter={`url(#${id}-rim)`}
      />

      {/* Nose bridge + nostrils */}
      <path
        d="M148 170 L145 230 C143 248, 140 258, 135 265 C140 270, 145 272, 150 273 C155 272, 160 270, 165 265 C160 258, 157 248, 155 230 L152 170"
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={1.2}
      />
      {/* Nostrils */}
      <ellipse cx="140" cy="268" rx="8" ry="4" fill="rgba(0,0,0,0.15)" />
      <ellipse cx="160" cy="268" rx="8" ry="4" fill="rgba(0,0,0,0.15)" />

      {/* Philtrum */}
      <path d="M148 273 L150 290 L152 273" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={0.8} />

      {/* Lips — cupid's bow */}
      <path
        d="M125 300 C130 295, 140 290, 145 295 C148 298, 150 296, 150 296 C150 296, 152 298, 155 295 C160 290, 170 295, 175 300 C170 308, 160 315, 150 316 C140 315, 130 308, 125 300Z"
        fill={ROSE}
        opacity={0.5}
      />
      <path
        d="M125 300 C140 290, 148 296, 150 296 C152 296, 160 290, 175 300"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={1}
      />

      {/* Eye sockets (closed/mask-like) */}
      <path d="M110 155 C120 145, 140 145, 148 155 C140 160, 120 160, 110 155Z" fill="rgba(0,0,0,0.2)" />
      <path d="M152 155 C160 145, 180 145, 190 155 C180 160, 160 160, 152 155Z" fill="rgba(0,0,0,0.2)" />
    </svg>
  );
};

// ─── MASK FRAGMENTS ─────────────────────────────────────────────────────────
const Fragments: React.FC<{ frame: number; count: number; startFrame: number }> = ({
  frame,
  count,
  startFrame,
}) => {
  const fl = frame - startFrame;
  if (fl < 0) return null;

  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const size = 20 + random(`frag-s-${i}`) * 30;
        const startX = 540 + (random(`frag-ox-${i}`) - 0.5) * 200;
        const startY = 400 + (random(`frag-oy-${i}`) - 0.5) * 300;
        const angle = random(`frag-a-${i}`) * 360;
        const speed = 0.6 + random(`frag-sp-${i}`) * 0.8;
        const dispersion = 400 + random(`frag-d-${i}`) * 200;

        const dispX = Math.cos((angle * Math.PI) / 180) * fl * speed * (dispersion / 50);
        const dispY = Math.sin((angle * Math.PI) / 180) * fl * speed * (dispersion / 50);
        const rot = fl * (2 + random(`frag-r-${i}`) * 4) * (i % 2 === 0 ? 1 : -1);
        const op = interpolate(fl, [0, 5, 30, 50], [0, 0.7, 0.5, 0], {
          extrapolateRight: "clamp",
        });

        if (op < 0.01) return null;

        const gradId = `frag-g-${i}`;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: startX + dispX,
              top: startY + dispY,
              width: size,
              height: size,
              opacity: op,
              transform: `rotate(${rot}deg)`,
            }}
          >
            <svg width={size} height={size} viewBox="0 0 40 40">
              <defs>
                <radialGradient id={gradId} cx="40%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#f0d0d8" />
                  <stop offset="100%" stopColor={BURGUNDY} />
                </radialGradient>
                <filter id={`frag-sh-${i}`}>
                  <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor={ROSE} floodOpacity="0.4" />
                  <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={ROSE} floodOpacity="0.15" />
                </filter>
              </defs>
              <rect
                x="2"
                y="2"
                width="36"
                height="36"
                rx="3"
                fill={`url(#${gradId})`}
                filter={`url(#frag-sh-${i})`}
              />
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ─── VOLUMETRIC EYE (Scene 3) ───────────────────────────────────────────────
const VolumetricEye: React.FC<{
  frame: number;
  width: number;
  height: number;
  id: string;
}> = ({ frame, width, height, id }) => {
  const pupilDrift = noise2D(`${id}-pupil`, frame * 0.02, 0) * 3;
  const irisScale = 1 + Math.sin(frame * 0.08) * 0.03;

  return (
    <svg viewBox="0 0 400 200" width={width} height={height}>
      <defs>
        {/* Sclera gradient */}
        <radialGradient id={`${id}-sclera`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#faf5f0" />
          <stop offset="70%" stopColor="#e8ddd5" />
          <stop offset="100%" stopColor="#c8b8aa" />
        </radialGradient>
        {/* Iris gradient */}
        <radialGradient id={`${id}-iris`} cx="45%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#d8a0b0" />
          <stop offset="40%" stopColor={ROSE} />
          <stop offset="80%" stopColor={BURGUNDY} />
          <stop offset="100%" stopColor="#3a0815" />
        </radialGradient>
        {/* Double drop-shadow */}
        <filter id={`${id}-shadow`}>
          <feDropShadow dx="0" dy="2" stdDeviation="6" floodColor="rgba(0,0,0,0.4)" floodOpacity="1" />
          <feDropShadow dx="0" dy="4" stdDeviation="15" floodColor="rgba(0,0,0,0.2)" floodOpacity="1" />
        </filter>
      </defs>

      {/* Eye shape */}
      <g filter={`url(#${id}-shadow)`}>
        {/* Sclera */}
        <path
          d="M40 100 C80 40, 160 10, 200 10 C240 10, 320 40, 360 100 C320 160, 240 190, 200 190 C160 190, 80 160, 40 100Z"
          fill={`url(#${id}-sclera)`}
        />

        {/* Veins */}
        <path d="M60 95 C80 90, 100 92, 120 95" fill="none" stroke="rgba(180,60,60,0.15)" strokeWidth={0.6} />
        <path d="M70 105 C90 108, 110 106, 125 100" fill="none" stroke="rgba(180,60,60,0.1)" strokeWidth={0.5} />
        <path d="M280 90 C300 88, 320 92, 340 97" fill="none" stroke="rgba(180,60,60,0.12)" strokeWidth={0.5} />

        {/* Iris */}
        <g transform={`translate(${pupilDrift}, 0) scale(${irisScale})`} style={{ transformOrigin: "200px 100px" }}>
          <circle cx="200" cy="100" r="55" fill={`url(#${id}-iris)`} />
          {/* Iris texture rings */}
          <circle cx="200" cy="100" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={0.5} />
          <circle cx="200" cy="100" r="35" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={0.5} />

          {/* Pupil */}
          <circle cx="200" cy="100" r="22" fill="#0a0005" />

          {/* Catchlights */}
          <ellipse cx="185" cy="85" rx="8" ry="10" fill="rgba(255,255,255,0.8)" />
          <ellipse cx="210" cy="92" rx="4" ry="5" fill="rgba(255,255,255,0.4)" />
        </g>

        {/* Rim highlight */}
        <path
          d="M40 100 C80 40, 160 10, 200 10 C240 10, 320 40, 360 100"
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={1.5}
        />
      </g>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1: "Fashion isn't what you wear."
//  Text LEFT (180px), mask RIGHT (right:40px)
//  S1=0-50, CharStagger reveal
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Open animation
  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [30, 0]);

  // Exit animation (last 8 frames)
  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 2.5]);

  const cam = useCamera(frame);
  const maskP = sp(fl, 4, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* No darkening overlay for Scene 1 */}

      {/* Z0 — Ghost + glow */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="FASHION" f={fl} s="g1" fs={280} x={-60} y={350} c="rgba(184,80,112,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 — Diagonal streaks + dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} />
        <Dots f={fl} n={8} c="rgba(184,80,112,0.1)" sd="dt1" />
      </div>

      {/* Z2 — Mask RIGHT side */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 100,
          transform: pxT(
            2,
            cam,
            `scale(${interpolate(maskP, [0, 1], [0.85, 1])})`,
          ),
          opacity: interpolate(maskP, [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <VolumetricMask width={420} height={700} frame={fl} id="mask1" />
      </div>

      {/* Z3 — Text LEFT, y=350-600 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 80, top: 350 }}>
          <CharStagger
            text="FASHION"
            delay={5}
            fontSize={82}
            fontWeight={900}
            fontFamily={playfair}
            color={WHITE}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.5)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 80, top: 445 }}>
          <CharStagger
            text="ISN'T WHAT"
            delay={10}
            fontSize={52}
            fontWeight={600}
            fontFamily={inter}
            color="rgba(255,255,255,0.85)"
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 80, top: 520 }}>
          <CharStagger
            text="YOU WEAR."
            delay={16}
            fontSize={72}
            fontWeight={900}
            fontFamily={playfair}
            color={ROSE}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: `0 2px 18px rgba(107,21,48,0.5)` }}
          />
        </div>
      </div>

      {/* Z4 — Bokeh foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2: "It's what you become."
//  Text LEFT, fragmenting mask center-right, text y=400-600
//  S2=46-100, SplitReveal
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46;
  const E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 2.5]);

  const cam = useCamera(frame);
  const maskP = sp(fl, 3, FPS, SPRINGS.heavy);

  // Mask starts solid, then fragments start dispersing at frame 20
  const fragStart = 20;
  const maskFade = interpolate(fl, [fragStart, fragStart + 15], [1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Per-scene darkening: rgba(0,0,0,0.04) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.04)",
          pointerEvents: "none",
        }}
      />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BECOME" f={fl} s="g2" fs={300} x={40} y={500} c="rgba(184,80,112,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 — Diagonal streaks + dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} />
        <Dots f={fl} n={10} c="rgba(184,80,112,0.08)" sd="dt2" />
      </div>

      {/* Z2 — Fragmenting mask center-right */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 80,
            transform: `scale(${interpolate(maskP, [0, 1], [0.8, 1])})`,
            opacity: interpolate(maskP, [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }) * maskFade,
          }}
        >
          <VolumetricMask width={380} height={630} frame={fl} id="mask2" />
        </div>
        <Fragments frame={fl} count={18} startFrame={fragStart} />
      </div>

      {/* Z3 — Text LEFT, y=400-600 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 80, top: 400 }}>
          <SplitReveal
            text="IT'S WHAT"
            delay={5}
            fontSize={56}
            fontWeight={600}
            fontFamily={inter}
            color="rgba(255,255,255,0.85)"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 80, top: 480 }}>
          <SplitReveal
            text="YOU"
            delay={10}
            fontSize={56}
            fontWeight={600}
            fontFamily={inter}
            color="rgba(255,255,255,0.85)"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 80, top: 540 }}>
          <ChromaticAberration intensity={interpolate(fl, [12, 18], [0, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <SplitReveal
              text="BECOME."
              delay={12}
              fontSize={82}
              fontWeight={900}
              fontFamily={playfair}
              color={ROSE}
              springConfig={SPRINGS.elastic}
              style={{ textShadow: `0 2px 18px rgba(107,21,48,0.5)` }}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3: "Identity, redefined."
//  Eye centered y=300-600, text below eye y=800-950
//  S3=96-144, TextScramble
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  // Exit: slower fade (last 6 frames for final scene)
  const xP = interpolate(fl, [E - S - 6, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 4]);

  const cam = useCamera(frame);
  const zoom = interpolate(fl, [0, E - S], [1, 1.12], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const eyeP = sp(fl, 3, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Per-scene darkening: rgba(0,0,0,0.08) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.08)",
          pointerEvents: "none",
        }}
      />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="IDENTITY" f={fl} s="g3" fs={260} x={-40} y={400} c="rgba(184,80,112,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 — Diagonal streaks + dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} />
        <Dots f={fl} n={10} c="rgba(184,80,112,0.1)" sd="dt3" />
      </div>

      {/* Z2 — Volumetric eye, centered y=300-600 */}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 320,
          transform: pxT(
            2,
            cam,
            `scale(${interpolate(eyeP, [0, 1], [0.7, 1])})`,
          ),
          opacity: interpolate(eyeP, [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <VolumetricEye frame={fl} width={900} height={450} id="eye3" />
      </div>

      {/* Z3 — Text below eye, y=800-950 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}>
          <TextScramble
            text="IDENTITY,"
            delay={6}
            duration={18}
            fontSize={78}
            fontWeight={900}
            fontFamily={playfair}
            color={WHITE}
            scrambleColor="rgba(255,255,255,0.4)"
            style={{
              textShadow: "0 2px 18px rgba(0,0,0,0.5)",
              display: "inline-block",
            }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 920, textAlign: "center" }}>
          <TextScramble
            text="REDEFINED."
            delay={14}
            duration={20}
            fontSize={68}
            fontWeight={700}
            fontFamily={playfair}
            color={ROSE}
            scrambleColor="rgba(184,80,112,0.4)"
            style={{
              textShadow: `0 2px 18px rgba(107,21,48,0.5)`,
              display: "inline-block",
            }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c={ROSE} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const IterRM3Fashion: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
        overflow: "hidden",
      }}
    >
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* ScanLineFlash at transitions */}
      <ScanLineFlash
        progress={interpolate(frame, [44, 52], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [94, 102], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />

      {/* LightLeak (ROSE) */}
      <LightLeak
        progress={interpolate(frame, [0, 25, 50], [0, 0.4, 0], {
          extrapolateRight: "clamp",
        })}
        color={ROSE}
      />
      <LightLeak
        progress={interpolate(frame, [96, 110, 130], [0, 0.3, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color={ROSE}
      />

      {/* Global effects */}
      <Grain opacity={0.03} />
      <Vignette i={0.45} />
      <EdgeBlur intensity={40} color="rgba(42,42,42,0.6)" />
    </AbsoluteFill>
  );
};
