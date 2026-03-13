/**
 * WgIter2Details — "Every Detail Matters" (White Gallery template)
 * Iteration 2: luxury watchmaking, 2 scenes, 144 frames @ 24fps
 * ITER-2 IMPROVEMENTS: diagonal light beam, larger grid, 120-140px hero text,
 * accent color on hero, 600px+ SVG objects, decorative arc, filled medium band,
 * double drop shadows.
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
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
import { CharStagger, SplitReveal, StaggerGrid, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#0a0a0a";
const NAVY = "#1a1a5e";
const GOLD = "#c9a84c";
const GRID_COLOR = "#c8c8c8";

const FPS = 24;

// ─── DOUBLE DROP SHADOW (ITER-2) ────────────────────────────────────────────
const DOUBLE_SHADOW =
  "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── CAMERA (BIBLE: always noise2D wander) ──────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX (BIBLE: 5 Z-layers) ──────────────────────────────────────────
const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── DIAGONAL LIGHT BEAM (ITER-2: required every scene) ─────────────────────
const DiagonalLightBeam: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(135deg, transparent 20%, rgba(255,255,255,0.4) 35%, rgba(255,255,255,0.7) 45%, rgba(255,255,255,0.4) 55%, transparent 70%)",
      pointerEvents: "none",
    }}
  />
);

// ─── DECORATIVE ARC LINE (ITER-2) ───────────────────────────────────────────
const DecorativeArc: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg
      width={500}
      height={400}
      viewBox="0 0 500 400"
      style={{
        position: "absolute",
        left: 290,
        top: 780,
        opacity: 0.6 * p,
        pointerEvents: "none",
      }}
    >
      <path
        d="M0,350 Q120,50 350,180 Q480,260 500,100"
        fill="none"
        stroke={GRID_COLOR}
        strokeWidth={2}
        strokeDasharray={`${p * 900}`}
        strokeDashoffset={0}
      />
    </svg>
  );
};

// ─── LUXURY WATCH FACE SVG (S1 hero, 600px) ────────────────────────────────
const WatchFace: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.114) * 5;
  // Hour and minute hand angles — slight tick animation
  const minuteAngle = -30 + frame * 0.3;
  const hourAngle = 60 + frame * 0.05;

  return (
    <svg
      width={600}
      height={600}
      viewBox="0 0 600 600"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        {/* Watch face radial gradient */}
        <radialGradient id="wf-face" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#fafafa" />
          <stop offset="85%" stopColor="#f0f0f0" />
          <stop offset="100%" stopColor="#e8e8e8" />
        </radialGradient>
        {/* Navy bezel gradient */}
        <linearGradient id="wf-bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2b2b8a" />
          <stop offset="30%" stopColor="#1a1a5e" />
          <stop offset="70%" stopColor="#12124a" />
          <stop offset="100%" stopColor="#0e0e3a" />
        </linearGradient>
        {/* Inner ring gradient */}
        <linearGradient id="wf-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1a5e" />
          <stop offset="100%" stopColor="#2b2b8a" />
        </linearGradient>
      </defs>

      {/* Outer bezel — thick circle */}
      <circle
        cx={300}
        cy={300}
        r={280}
        fill="none"
        stroke="url(#wf-bezel)"
        strokeWidth={8}
      />
      {/* Second ring */}
      <circle
        cx={300}
        cy={300}
        r={272}
        fill="none"
        stroke="url(#wf-inner)"
        strokeWidth={2}
      />
      {/* Watch face */}
      <circle cx={300} cy={300} r={268} fill="url(#wf-face)" />

      {/* Concentric decorative rings */}
      <circle
        cx={300}
        cy={300}
        r={240}
        fill="none"
        stroke="rgba(26,26,94,0.12)"
        strokeWidth={0.5}
      />
      <circle
        cx={300}
        cy={300}
        r={200}
        fill="none"
        stroke="rgba(26,26,94,0.08)"
        strokeWidth={0.5}
      />
      <circle
        cx={300}
        cy={300}
        r={100}
        fill="none"
        stroke="rgba(26,26,94,0.06)"
        strokeWidth={0.5}
      />

      {/* 12 hour markers */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const outerR = 255;
        const innerR = i % 3 === 0 ? 230 : 240;
        const width = i % 3 === 0 ? 3 : 1.5;
        return (
          <line
            key={i}
            x1={300 + Math.cos(angle) * innerR}
            y1={300 + Math.sin(angle) * innerR}
            x2={300 + Math.cos(angle) * outerR}
            y2={300 + Math.sin(angle) * outerR}
            stroke={NAVY}
            strokeWidth={width}
            strokeLinecap="round"
          />
        );
      })}

      {/* 60 minute ticks */}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const angle = (i * 6 - 90) * (Math.PI / 180);
        return (
          <line
            key={`m${i}`}
            x1={300 + Math.cos(angle) * 250}
            y1={300 + Math.sin(angle) * 250}
            x2={300 + Math.cos(angle) * 258}
            y2={300 + Math.sin(angle) * 258}
            stroke="rgba(26,26,94,0.3)"
            strokeWidth={0.8}
            strokeLinecap="round"
          />
        );
      })}

      {/* Hour hand */}
      <line
        x1={300}
        y1={300}
        x2={300 + Math.cos((hourAngle - 90) * (Math.PI / 180)) * 140}
        y2={300 + Math.sin((hourAngle - 90) * (Math.PI / 180)) * 140}
        stroke={NAVY}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Minute hand */}
      <line
        x1={300}
        y1={300}
        x2={300 + Math.cos((minuteAngle - 90) * (Math.PI / 180)) * 190}
        y2={300 + Math.sin((minuteAngle - 90) * (Math.PI / 180)) * 190}
        stroke={NAVY}
        strokeWidth={3}
        strokeLinecap="round"
      />

      {/* Center pivot — gold dot */}
      <circle cx={300} cy={300} r={8} fill={GOLD} />
      <circle cx={300} cy={300} r={4} fill="#e8d38a" />

      {/* Crown/stem on right side */}
      <rect
        x={580}
        y={290}
        width={18}
        height={20}
        rx={3}
        fill="url(#wf-bezel)"
      />
      <rect
        x={584}
        y={293}
        width={10}
        height={14}
        rx={2}
        fill="rgba(255,255,255,0.15)"
      />

      {/* Edge highlight — top arc */}
      <path
        d="M120,180 A220,220 0 0,1 480,180"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1.5}
      />
    </svg>
  );
};

// ─── GEAR MECHANISM SVG (S2 hero, 600px) ────────────────────────────────────
const GearMechanism: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.105) * 4;
  // Slow rotation during hold phase
  const mainRotation = frame * 0.4;
  const smallRotation = -(frame * 0.65);

  return (
    <svg
      width={600}
      height={600}
      viewBox="0 0 600 600"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        {/* Gold gradient — multi-stop */}
        <linearGradient id="gr-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8d38a" />
          <stop offset="35%" stopColor="#c9a84c" />
          <stop offset="70%" stopColor="#a08040" />
          <stop offset="100%" stopColor="#c9a84c" />
        </linearGradient>
        <radialGradient id="gr-gold-r" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#e8d38a" />
          <stop offset="50%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#a08040" />
        </radialGradient>
        {/* Bevel highlight */}
        <linearGradient id="gr-bevel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
        </linearGradient>
      </defs>

      {/* Main large gear — rotates */}
      <g
        transform={`rotate(${mainRotation}, 260, 280)`}
        style={{ transformOrigin: "260px 280px" }}
      >
        {/* Gear body */}
        <circle cx={260} cy={280} r={170} fill="url(#gr-gold-r)" />

        {/* 22 teeth around the perimeter */}
        {Array.from({ length: 22 }, (_, i) => {
          const angle = (i * (360 / 22)) * (Math.PI / 180);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const r1 = 165;
          const r2 = 195;
          const halfTooth = (Math.PI / 22) * 0.6;
          const a1 = angle - halfTooth;
          const a2 = angle + halfTooth;
          return (
            <polygon
              key={i}
              points={[
                `${260 + Math.cos(a1) * r1},${280 + Math.sin(a1) * r1}`,
                `${260 + Math.cos(a1) * r2},${280 + Math.sin(a1) * r2}`,
                `${260 + cos * (r2 + 5)},${280 + sin * (r2 + 5)}`,
                `${260 + Math.cos(a2) * r2},${280 + Math.sin(a2) * r2}`,
                `${260 + Math.cos(a2) * r1},${280 + Math.sin(a2) * r1}`,
              ].join(" ")}
              fill="url(#gr-gold)"
            />
          );
        })}

        {/* Inner concentric rings */}
        <circle
          cx={260}
          cy={280}
          r={130}
          fill="none"
          stroke="rgba(160,128,64,0.4)"
          strokeWidth={1}
        />
        <circle
          cx={260}
          cy={280}
          r={100}
          fill="none"
          stroke="rgba(160,128,64,0.3)"
          strokeWidth={0.8}
        />

        {/* 6 spokes */}
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i * 60) * (Math.PI / 180);
          return (
            <line
              key={`sp${i}`}
              x1={260 + Math.cos(angle) * 40}
              y1={280 + Math.sin(angle) * 40}
              x2={260 + Math.cos(angle) * 120}
              y2={280 + Math.sin(angle) * 120}
              stroke="rgba(160,128,64,0.35)"
              strokeWidth={2}
            />
          );
        })}

        {/* Center hole */}
        <circle cx={260} cy={280} r={35} fill={BG} />
        <circle
          cx={260}
          cy={280}
          r={35}
          fill="none"
          stroke="#c9a84c"
          strokeWidth={2}
        />
        <circle cx={260} cy={280} r={15} fill="#c9a84c" />
        <circle cx={260} cy={280} r={8} fill="#e8d38a" />
      </g>

      {/* Smaller interlocking gear — counter-rotates */}
      <g
        transform={`rotate(${smallRotation}, 440, 180)`}
        style={{ transformOrigin: "440px 180px" }}
      >
        <circle cx={440} cy={180} r={90} fill="url(#gr-gold-r)" />

        {/* 14 teeth */}
        {Array.from({ length: 14 }, (_, i) => {
          const angle = (i * (360 / 14)) * (Math.PI / 180);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const r1 = 86;
          const r2 = 108;
          const halfTooth = (Math.PI / 14) * 0.6;
          const a1 = angle - halfTooth;
          const a2 = angle + halfTooth;
          return (
            <polygon
              key={i}
              points={[
                `${440 + Math.cos(a1) * r1},${180 + Math.sin(a1) * r1}`,
                `${440 + Math.cos(a1) * r2},${180 + Math.sin(a1) * r2}`,
                `${440 + cos * (r2 + 4)},${180 + sin * (r2 + 4)}`,
                `${440 + Math.cos(a2) * r2},${180 + Math.sin(a2) * r2}`,
                `${440 + Math.cos(a2) * r1},${180 + Math.sin(a2) * r1}`,
              ].join(" ")}
              fill="url(#gr-gold)"
            />
          );
        })}

        {/* Inner details */}
        <circle
          cx={440}
          cy={180}
          r={65}
          fill="none"
          stroke="rgba(160,128,64,0.3)"
          strokeWidth={0.8}
        />
        {Array.from({ length: 4 }, (_, i) => {
          const angle = (i * 90) * (Math.PI / 180);
          return (
            <line
              key={`ssp${i}`}
              x1={440 + Math.cos(angle) * 20}
              y1={180 + Math.sin(angle) * 20}
              x2={440 + Math.cos(angle) * 60}
              y2={180 + Math.sin(angle) * 60}
              stroke="rgba(160,128,64,0.3)"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Center hole */}
        <circle cx={440} cy={180} r={18} fill={BG} />
        <circle
          cx={440}
          cy={180}
          r={18}
          fill="none"
          stroke="#c9a84c"
          strokeWidth={1.5}
        />
        <circle cx={440} cy={180} r={7} fill="#c9a84c" />
      </g>

      {/* Bevel highlight on main gear */}
      <circle
        cx={260}
        cy={250}
        r={160}
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={1}
        strokeDasharray="80 400"
      />
    </svg>
  );
};

// ─── LOWER DECORATION (gallery style) ───────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; delay: number; color: string }> = ({
  frame,
  delay,
  color,
}) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 180,
        bottom: 200,
        right: 180,
        opacity: p,
      }}
    >
      {/* Thin line */}
      <div
        style={{
          width: `${p * 100}%`,
          height: 1,
          backgroundColor: color,
          opacity: 0.3,
        }}
      />
      {/* 3 small dots */}
      <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              backgroundColor: color,
              opacity: i <= Math.ceil(p * 3) ? 0.35 : 0.1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Precision crafts perfection" (frames 0-72)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: fast — stiffness 120, damping 18, mass 0.8)
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.10, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit accelerate (BIBLE: always)
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "c1");

  // Hero watch entrance — slide from right with spring heavy
  const watchP = sp(fl, 0, FPS, SPRINGS.heavy);
  const watchX = interpolate(watchP, [0, 1], [600, 0]);
  const watchOp = interpolate(watchP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost text + parallax 0.15 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="TIME"
          f={fl}
          s="g1"
          fs={320}
          x={-80}
          y={300}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Cross-hatch grid (ITER-2: 25px cells, 500px, opacity 0.5) + Diagonal Light Beam + Dots + parallax 0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <div style={{ position: "absolute", left: 300, top: 380 }}>
          <StaggerGrid
            cols={20}
            rows={20}
            delay={0}
            cellGap={0.5}
            cellSize={25}
            gap={0}
            waveDirection="diagonal"
            renderCell={() => (
              <span
                style={{
                  fontFamily: playfair,
                  fontSize: 14,
                  color: GRID_COLOR,
                  opacity: 0.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                }}
              >
                +
              </span>
            )}
          />
        </div>
        <DiagonalLightBeam />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Watch face hero (600px, center ~y=550) + decorative arc + parallax 0.55 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 550 - 300,
            transform: `translateX(${watchX}px)`,
            opacity: watchOp,
          }}
        >
          <WatchFace frame={fl} />
        </div>
        <DecorativeArc frame={fl} delay={8} />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Precision" — hero keyword (ITER-2: 130px, accent color NAVY) */}
        <div style={{ position: "absolute", left: 180, top: 1150 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [6, 12, 24], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <SplitReveal
              text="Precision"
              delay={6}
              fontSize={130}
              fontWeight={900}
              fontFamily={playfair}
              color={NAVY}
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>

        {/* "crafts perfection" — connector */}
        <div style={{ position: "absolute", left: 200, top: 1300 }}>
          <SplitReveal
            text="crafts perfection"
            delay={12}
            fontSize={54}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={18} color={NAVY} />
      </div>

      {/* Z4 — Bokeh (gray tones) + parallax -0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(10,10,10,0.05)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Every detail matters" (frames 68-144)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: fast spring)
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.10, 1]);
  const oX = interpolate(op, [0, 1], [-40, 0]);

  // No exit — video ends on this scene
  const cam = useCamera(frame, "c2");

  // Hero gear entrance — slide from left with spring heavy
  const gearP = sp(fl, 3, FPS, SPRINGS.heavy);
  const gearX = interpolate(gearP, [0, 1], [-600, 0]);
  const gearOp = interpolate(gearP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost text */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="CRAFT"
          f={fl}
          s="g2"
          fs={300}
          x={100}
          y={350}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Cross-hatch grid (different position) + Diagonal Light Beam + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <div style={{ position: "absolute", left: 180, top: 420 }}>
          <StaggerGrid
            cols={20}
            rows={20}
            delay={0}
            cellGap={0.5}
            cellSize={25}
            gap={0}
            waveDirection="radial"
            renderCell={() => (
              <span
                style={{
                  fontFamily: playfair,
                  fontSize: 14,
                  color: GRID_COLOR,
                  opacity: 0.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                }}
              >
                +
              </span>
            )}
          />
        </div>
        <DiagonalLightBeam />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Gear mechanism hero (600px) + parallax 0.55 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 500 - 300,
            transform: `translateX(${gearX}px)`,
            opacity: gearOp,
          }}
        >
          <GearMechanism frame={fl} />
        </div>
      </div>

      {/* Z3 — Text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Detail" — hero keyword (ITER-2: 140px, accent color GOLD, CharStagger) */}
        <div style={{ position: "absolute", left: 180, top: 1100 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 14, 26], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="Detail"
              delay={8}
              charGap={2}
              fontSize={140}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        {/* "matters in every way" — connector */}
        <div style={{ position: "absolute", left: 200, top: 1260 }}>
          <SplitReveal
            text="matters in every way"
            delay={16}
            fontSize={52}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={20} color={GOLD} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(10,10,10,0.05)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const WgIter2Details: React.FC = () => {
  const frame = useCurrentFrame();

  // Thread element — thin clock hand rotating 360° across both scenes
  const handAngle = interpolate(frame, [0, 144], [0, 360], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        overflow: "hidden",
      }}
    >
      {/* Scene layers */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      {/* Thread — rotating clock hand (above scenes, below effects) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <svg
          width={1080}
          height={1920}
          style={{ position: "absolute", inset: 0 }}
        >
          <line
            x1={540}
            y1={750}
            x2={
              540 +
              Math.cos((handAngle - 90) * (Math.PI / 180)) * 200
            }
            y2={
              750 +
              Math.sin((handAngle - 90) * (Math.PI / 180)) * 200
            }
            stroke={GRID_COLOR}
            strokeWidth={2}
            opacity={0.25}
            strokeLinecap="round"
          />
          {/* Small center dot */}
          <circle
            cx={540}
            cy={750}
            r={3}
            fill={GRID_COLOR}
            opacity={0.2}
          />
        </svg>
      </div>

      {/* Effects stack (BIBLE: always) */}
      <LightLeak
        progress={interpolate(frame, [0, 15, 30], [0, 0.35, 0], {
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 83, 98], [0, 0.35, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.03} />
      <Vignette i={0.3} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.25)" />
    </AbsoluteFill>
  );
};
