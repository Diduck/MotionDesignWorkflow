/**
 * IterRM1Perfume — "Scent That Speaks" (Rose Mask template)
 * Iteration 1: Baseline test of rose-mask workflow
 * 6 seconds, 144 frames @ 24fps
 * Script: "Your scent speaks before you do. It defines. Elegance, bottled."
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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { CharStagger, SplitReveal, TextScramble, sp, SPRINGS } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

// ─── PALETTE (from rose-mask template) ──────────────────────────────────────
const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const SILVER = "#d0d0d0";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";
const RED = "#e82020";

const FPS = 24;

// ─── CAMERA (BIBLE mandatory) ───────────────────────────────────────────────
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

// ─── DIAGONAL LIGHT STREAKS (rose-mask signature) ───────────────────────────
const DiagonalStreaks: React.FC<{ frame: number; seed: string }> = ({
  frame,
  seed,
}) => (
  <>
    {[0, 1, 2].map((i) => {
      const baseX = -200 + i * 400;
      const drift = noise2D(`${seed}${i}`, frame * 0.005, 0) * 30;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX + drift,
            top: -200,
            width: 180,
            height: 2400,
            transform: "rotate(35deg)",
            background:
              "linear-gradient(180deg, transparent, rgba(255,255,255,0.07), transparent)",
            pointerEvents: "none",
          }}
        />
      );
    })}
  </>
);

// ─── DEBRIS PARTICLES (thread element — persists across scenes) ─────────────
const DebrisParticles: React.FC<{
  frame: number;
  count: number;
  seed: string;
}> = ({ frame, count, seed }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const baseX = random(`${seed}x${i}`) * 1080;
      const baseY = random(`${seed}y${i}`) * 1920;
      const size = 8 + random(`${seed}s${i}`) * 20;
      const driftX = noise2D(`${seed}dx${i}`, frame * 0.008, 0) * 40;
      const driftY = noise2D(`${seed}dy${i}`, frame * 0.006, 1) * 30;
      const rot = frame * (1 + random(`${seed}r${i}`) * 2);
      const op = 0.15 + random(`${seed}o${i}`) * 0.25;

      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX + driftX,
            top: baseY + driftY,
            width: size,
            height: size,
            backgroundColor: i % 3 === 0 ? ROSE : BURGUNDY,
            opacity: op,
            transform: `rotate(${rot}deg)`,
            borderRadius: i % 4 === 0 ? "50%" : "2px",
          }}
        />
      );
    })}
  </>
);

// ─── RADIAL DIAGRAM LINES (eye scene signature) ────────────────────────────
const RadialLines: React.FC<{
  cx: number;
  cy: number;
  frame: number;
  delay: number;
}> = ({ cx, cy, frame, delay }) => {
  const fl = frame - delay;
  if (fl < 0) return null;
  const drawP = interpolate(fl, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <svg
      width={800}
      height={800}
      style={{
        position: "absolute",
        left: cx - 400,
        top: cy - 400,
        pointerEvents: "none",
      }}
    >
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const len = 350 * drawP;
        return (
          <line
            key={i}
            x1={400}
            y1={400}
            x2={400 + Math.cos(angle) * len}
            y2={400 + Math.sin(angle) * len}
            stroke={CHARCOAL}
            strokeWidth={1}
            opacity={0.4 * drawP}
          />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Your SCENT speaks before you do" + perfume bottle
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0,
    E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open
  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.15, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit
  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 12]);
  const xScale = interpolate(xP, [0, 1], [1, 4]);

  const cam = useCamera(frame);

  // Slow push-in
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.08], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * pushIn * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "65% 45%",
      }}
    >
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="SCENT"
          f={fl}
          s="g1"
          fs={350}
          x={-60}
          y={350}
          c="rgba(107,21,48,0.04)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Diagonal light streaks */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls1" />
      </div>

      {/* Z2 — Perfume bottle hero (AI image placeholder — large SVG) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Placeholder: elegant bottle shape */}
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 280,
            transform: `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.elastic), [0, 1], [0.4, 1])})`,
            opacity: interpolate(
              sp(fl, 3, FPS, SPRINGS.elastic),
              [0, 0.15],
              [0, 1],
              { extrapolateRight: "clamp" }
            ),
          }}
        >
          <svg width={420} height={800} viewBox="0 0 210 400">
            <defs>
              <linearGradient
                id="bottle-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={ROSE} stopOpacity={0.9} />
                <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.7} />
              </linearGradient>
              <filter id="bottle-glow">
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="8"
                  floodColor={ROSE}
                  floodOpacity="0.4"
                />
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="20"
                  floodColor={ROSE}
                  floodOpacity="0.15"
                />
              </filter>
            </defs>
            {/* Cap */}
            <rect
              x="85"
              y="20"
              width="40"
              height="60"
              rx="6"
              fill={BURGUNDY}
              stroke={ROSE}
              strokeWidth={1.5}
              filter="url(#bottle-glow)"
            />
            {/* Neck */}
            <path
              d="M90 80 L90 120 Q90 140, 60 160 L60 340 Q60 370, 105 370 Q150 370, 150 340 L150 160 Q120 140, 120 120 L120 80"
              fill="url(#bottle-grad)"
              stroke={ROSE}
              strokeWidth={2}
              filter="url(#bottle-glow)"
            />
            {/* Glass highlight */}
            <path
              d="M80 160 L80 320"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth={8}
              strokeLinecap="round"
            />
            {/* Label area */}
            <rect
              x="70"
              y="220"
              width="70"
              height="50"
              rx="4"
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={1}
            />
          </svg>
        </div>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Setup: "Your" */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          {(() => {
            const p = sp(fl, 6, FPS, SPRINGS.gentle);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 42,
                  fontWeight: 400,
                  color: CHARCOAL,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
                  display: "inline-block",
                }}
              >
                Your
              </span>
            );
          })()}
        </div>

        {/* Accent: "SCENT" */}
        <div style={{ position: "absolute", left: 180, top: 1360 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [10, 14, 20], [0, 0.6, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="SCENT"
              delay={8}
              fontSize={110}
              fontWeight={900}
              fontFamily={playfair}
              color={BURGUNDY}
              from="bottom"
              springConfig={SPRINGS.elastic}
              style={{
                textShadow: "0 2px 12px rgba(107,21,48,0.3)",
              }}
            />
          </ChromaticAberration>
        </div>

        {/* Support: "speaks before you do" */}
        <div style={{ position: "absolute", left: 180, top: 1500 }}>
          {(() => {
            const p = sp(fl, 16, FPS, SPRINGS.gentle);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 38,
                  fontWeight: 400,
                  color: CHARCOAL,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [15, 0])}px)`,
                  display: "inline-block",
                }}
              >
                speaks before you do
              </span>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "it DEFINES" + fragmenting mask
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46,
    E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 15]);
  const xScale = interpolate(xP, [0, 1], [1, 5]);

  const cam = useCamera(frame);

  // Deep push-in
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.12], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * pushIn * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "50% 40%",
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="DEFINE"
          f={fl}
          s="g2"
          fs={320}
          x={40}
          y={400}
          c="rgba(107,21,48,0.04)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Diagonal streaks */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls2" />
        <Dots f={fl} n={12} c="rgba(184,80,112,0.1)" sd="dt2" />
      </div>

      {/* Z2 — Fragmenting mask placeholder (large SVG) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 200,
            top: 200,
            transform: `scale(${interpolate(sp(fl, 2, FPS, SPRINGS.heavy), [0, 1], [0.7, 1])})`,
            opacity: interpolate(
              sp(fl, 2, FPS, SPRINGS.heavy),
              [0, 0.2],
              [0, 1],
              { extrapolateRight: "clamp" }
            ),
          }}
        >
          <svg width={680} height={900} viewBox="0 0 340 450">
            <defs>
              <linearGradient
                id="mask-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={ROSE} stopOpacity={0.85} />
                <stop offset="50%" stopColor="#d4a0b0" stopOpacity={0.6} />
                <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.4} />
              </linearGradient>
              <filter id="mask-glow">
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="12"
                  floodColor={ROSE}
                  floodOpacity="0.5"
                />
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="28"
                  floodColor={ROSE}
                  floodOpacity="0.2"
                />
              </filter>
            </defs>
            {/* Left half — intact mask */}
            <path
              d="M170 40 C130 40, 70 80, 55 130 C40 180, 45 250, 60 300 C75 350, 120 400, 170 420 L170 40Z"
              fill="url(#mask-grad)"
              filter="url(#mask-glow)"
            />
            {/* Eye socket left */}
            <ellipse
              cx="120"
              cy="170"
              rx="28"
              ry="18"
              fill="rgba(0,0,0,0.3)"
            />
            {/* Nose ridge */}
            <path
              d="M170 160 L165 230 L170 250"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={2}
              fill="none"
            />
            {/* Right half — fragments */}
            {Array.from({ length: 12 }, (_, i) => {
              const bx = 180 + random(`frag-x${i}`) * 120;
              const by = 60 + random(`frag-y${i}`) * 340;
              const sz = 15 + random(`frag-s${i}`) * 35;
              const drift =
                fl > 5
                  ? noise2D(`frag-d${i}`, fl * 0.015, i) *
                    20 *
                    Math.min(1, (fl - 5) / 15)
                  : 0;
              const rot = random(`frag-r${i}`) * 360 + fl * (0.5 + random(`frag-rs${i}`) * 1.5);
              return (
                <rect
                  key={i}
                  x={bx + drift}
                  y={by + drift * 0.5}
                  width={sz}
                  height={sz}
                  rx={2}
                  fill={i % 2 === 0 ? ROSE : BURGUNDY}
                  opacity={0.4 + random(`frag-o${i}`) * 0.3}
                  transform={`rotate(${rot} ${bx + sz / 2} ${by + sz / 2})`}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          {(() => {
            const p = sp(fl, 8, FPS, SPRINGS.gentle);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 42,
                  fontWeight: 400,
                  color: CHARCOAL,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  display: "inline-block",
                }}
              >
                it
              </span>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 1370 }}>
          <SplitReveal
            text="DEFINES"
            delay={10}
            fontSize={110}
            fontWeight={900}
            fontFamily={playfair}
            color={BURGUNDY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "ELEGANCE bottled." + eye sculpture
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96,
    E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="ELEGANT"
          f={fl}
          s="g3"
          fs={300}
          x={-40}
          y={350}
          c="rgba(107,21,48,0.04)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Light streaks */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="ls3" />
        <Dots f={fl} n={10} c="rgba(184,80,112,0.08)" sd="dt3" />
      </div>

      {/* Z2 — Eye sculpture placeholder + radial lines */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Main eye */}
        <div
          style={{
            position: "absolute",
            left: 300,
            top: 400,
            transform: `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(
              sp(fl, 3, FPS, SPRINGS.elastic),
              [0, 0.15],
              [0, 1],
              { extrapolateRight: "clamp" }
            ),
          }}
        >
          <svg width={480} height={480} viewBox="0 0 240 240">
            <defs>
              <radialGradient id="iris-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1a0510" />
                <stop offset="40%" stopColor={ROSE} />
                <stop offset="70%" stopColor={BURGUNDY} />
                <stop offset="100%" stopColor="#d0a0b0" />
              </radialGradient>
              <filter id="eye-glow">
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="10"
                  floodColor={ROSE}
                  floodOpacity="0.5"
                />
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="25"
                  floodColor={ROSE}
                  floodOpacity="0.2"
                />
              </filter>
            </defs>
            {/* Sclera */}
            <circle
              cx="120"
              cy="120"
              r="100"
              fill="#e8d8d8"
              filter="url(#eye-glow)"
            />
            {/* Veins */}
            {[30, 75, 150, 210, 270, 320].map((angle, i) => {
              const a = (angle * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={120 + Math.cos(a) * 50}
                  y1={120 + Math.sin(a) * 50}
                  x2={120 + Math.cos(a) * 95}
                  y2={120 + Math.sin(a) * 95}
                  stroke={ROSE}
                  strokeWidth={0.8}
                  opacity={0.3}
                />
              );
            })}
            {/* Iris */}
            <circle cx="120" cy="120" r="55" fill="url(#iris-grad)" />
            {/* Pupil */}
            <circle cx="120" cy="120" r="22" fill="#0a0508" />
            {/* Catchlight */}
            <circle cx="135" cy="108" r="12" fill="rgba(255,255,255,0.5)" />
            <circle cx="108" cy="128" r="6" fill="rgba(255,255,255,0.25)" />
          </svg>
        </div>

        {/* Radial diagram lines */}
        <RadialLines cx={540} cy={640} frame={fl} delay={6} />

        {/* Secondary eyes at corners (bokeh depth) */}
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 150,
            filter: "blur(6px)",
            opacity: 0.25,
          }}
        >
          <svg width={180} height={180} viewBox="0 0 240 240">
            <circle cx="120" cy="120" r="100" fill="#e0d0d0" />
            <circle cx="120" cy="120" r="55" fill={ROSE} opacity={0.5} />
            <circle cx="120" cy="120" r="22" fill="#0a0508" />
          </svg>
        </div>
        <div
          style={{
            position: "absolute",
            right: 30,
            bottom: 400,
            filter: "blur(8px)",
            opacity: 0.2,
          }}
        >
          <svg width={140} height={140} viewBox="0 0 240 240">
            <circle cx="120" cy="120" r="100" fill="#e0d0d0" />
            <circle cx="120" cy="120" r="55" fill={BURGUNDY} opacity={0.4} />
            <circle cx="120" cy="120" r="22" fill="#0a0508" />
          </svg>
        </div>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 12, 18], [0, 0.5, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <TextScramble
              text="ELEGANCE"
              delay={6}
              duration={18}
              fontSize={100}
              fontWeight={900}
              fontFamily={playfair}
              color={BURGUNDY}
              scrambleColor={ROSE}
              style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 1480 }}>
          {(() => {
            const p = sp(fl, 18, FPS, SPRINGS.gentle);
            return (
              <span
                style={{
                  fontFamily: inter,
                  fontSize: 44,
                  fontWeight: 600,
                  color: CHARCOAL,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  display: "inline-block",
                }}
              >
                bottled.
              </span>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const IterRM1Perfume: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #e0e0e0 0%, ${SILVER} 40%, #a8a8a8 100%)`,
        overflow: "hidden",
      }}
    >
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread element — debris particles across all scenes */}
      <div style={{ position: "absolute", inset: 0, zIndex: 15, pointerEvents: "none" }}>
        <DebrisParticles
          frame={frame}
          count={interpolate(frame, [0, 50, 100, 144], [5, 8, 15, 10], {
            extrapolateRight: "clamp",
          })}
          seed="debris"
        />
      </div>

      {/* Global effects (BIBLE mandatory) */}
      <LightLeak
        progress={interpolate(frame, [0, 25, 50], [0, 0.4, 0], {
          extrapolateRight: "clamp",
        })}
        color={ROSE}
      />
      <LightLeak
        progress={interpolate(frame, [46, 65, 85], [0, 0.3, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color={ROSE}
      />
      <ScanLineFlash
        progress={interpolate(frame, [44, 52], [0, 0.35], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [94, 102], [0, 0.35], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={35} color="rgba(80,60,70,0.4)" />
    </AbsoluteFill>
  );
};
