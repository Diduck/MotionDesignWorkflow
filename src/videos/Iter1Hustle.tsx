/**
 * Iter1Hustle — 3 Money Habits (Golden Hustle template)
 * Iteration 1: Baseline quality test
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Sequence,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash } from "../lib/effects";
import { CharStagger, SplitReveal, CounterRoll, sp, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED_DANGER = "#D43030";
const SUBTLE_DARK = "rgba(26,21,0,0.6)";

// ─── SPRING HELPER ──────────────────────────────────────────────────────────
const FPS = 24;

// ─── CAMERA WANDER (BIBLE RULE: ALWAYS) ─────────────────────────────────────
const useCamera = (frame: number) => {
  const wX = noise2D("camX", frame * 0.012, 0) * 10;
  const wY = noise2D("camY", frame * 0.01, 0.5) * 7;
  const wR = noise2D("camR", frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3]; // Z0..Z4
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

// ─── SILHOUETTE BUSINESSMAN SVG ─────────────────────────────────────────────
const BusinessmanSilhouette: React.FC<{
  pose: "thinker" | "standing";
  width: number;
  height: number;
  frame: number;
}> = ({ pose, width, height, frame }) => {
  const breathe = Math.sin(frame * 0.08) * 2;
  
  if (pose === "thinker") {
    return (
      <svg width={width} height={height} viewBox="0 0 400 700" fill="none">
        {/* Pedestal */}
        <rect x="140" y="580" width="120" height="120" fill={NEON} opacity={0.9} />
        {/* Body - thinker pose */}
        <path
          d="M200 80 C200 80, 250 90, 260 120 L270 200 L300 280 L280 350 L260 400 L300 500 L280 580 L220 580 L200 480 L180 580 L120 580 L140 450 L120 350 L140 280 L130 200 L140 120 C150 90, 200 80, 200 80Z"
          fill="#0a0804"
          stroke={NEON}
          strokeWidth={4}
        />
        {/* Head */}
        <circle cx="200" cy="60" r="40" fill="#0a0804" stroke={NEON} strokeWidth={4} />
        {/* Arm - chin rest pose */}
        <path
          d="M260 200 L280 160 L250 140 L230 170"
          fill="none"
          stroke={NEON}
          strokeWidth={4}
        />
        {/* Collar/tie detail */}
        <path d="M185 120 L200 150 L215 120" fill="none" stroke={TX_WHITE} strokeWidth={2} opacity={0.6} />
        {/* Neon glow filter */}
        <defs>
          <filter id="neon-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={NEON} floodOpacity="0.6" />
            <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor={NEON} floodOpacity="0.3" />
          </filter>
        </defs>
        <path
          d="M200 80 C200 80, 250 90, 260 120 L270 200 L300 280 L280 350 L260 400 L300 500 L280 580 L220 580 L200 480 L180 580 L120 580 L140 450 L120 350 L140 280 L130 200 L140 120 C150 90, 200 80, 200 80Z"
          fill="none"
          stroke={NEON}
          strokeWidth={3}
          filter="url(#neon-glow)"
          opacity={0.8}
          style={{ transform: `translateY(${breathe}px)` }}
        />
      </svg>
    );
  }

  // Standing pose
  return (
    <svg width={width} height={height} viewBox="0 0 400 800" fill="none">
      {/* Body */}
      <path
        d="M200 60 C220 60, 260 80, 270 120 L280 250 L310 350 L340 300 L350 310 L300 400 L280 350 L270 450 L290 650 L280 750 L240 750 L220 550 L200 750 L160 750 L170 650 L130 450 L120 350 L100 400 L50 310 L60 300 L90 350 L120 250 L130 120 C140 80, 180 60, 200 60Z"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={4}
      />
      {/* Head */}
      <circle cx="200" cy="40" r="35" fill="#0a0804" stroke={NEON} strokeWidth={4} />
      {/* Suit details - lapels */}
      <path d="M175 120 L200 180 L225 120" fill="none" stroke={TX_WHITE} strokeWidth={2} opacity={0.5} />
      {/* Neon glow */}
      <path
        d="M200 60 C220 60, 260 80, 270 120 L280 250 L310 350 L340 300 L350 310 L300 400 L280 350 L270 450 L290 650 L280 750 L240 750 L220 550 L200 750 L160 750 L170 650 L130 450 L120 350 L100 400 L50 310 L60 300 L90 350 L120 250 L130 120 C140 80, 180 60, 200 60Z"
        fill="none"
        stroke={NEON}
        strokeWidth={3}
        filter="url(#neon-glow)"
        opacity={0.7 + Math.sin(frame * 0.1) * 0.1}
      />
      <defs>
        <filter id="neon-glow-s">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.25" />
        </filter>
      </defs>
    </svg>
  );
};

// ─── NUMBERED CARD ──────────────────────────────────────────────────────────
const NumberedCard: React.FC<{
  num: number;
  x: number;
  y: number;
  frame: number;
  delay: number;
}> = ({ num, x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const slideX = interpolate(p, [0, 1], [num % 2 === 0 ? 160 : -160, 0]);
  
  // Glow pulse
  const glowOp = 0.3 + Math.sin(frame * 0.13 + num) * 0.15;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 135,
        top: y - 135,
        width: 270,
        height: 270,
        border: `6px solid ${NEON}`,
        borderRadius: 18,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale}) translateX(${slideX}px)`,
        opacity,
        boxShadow: `0 0 27px 9px rgba(255,228,77,${glowOp})`,
      }}
    >
      <span
        style={{
          fontFamily: inter,
          fontWeight: 800,
          fontSize: 162,
          color: TX_WHITE,
          textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
        }}
      >
        {num}
      </span>
    </div>
  );
};

// ─── RED CHART LINE ─────────────────────────────────────────────────────────
const RedChartLine: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const dashLen = 2000;

  return (
    <svg
      width={800}
      height={1200}
      viewBox="0 0 800 1200"
      style={{ position: "absolute", left: 50, top: 100 }}
    >
      <path
        d="M50 100 L200 250 L150 400 L350 300 L300 550 L500 450 L450 700 L650 600 L600 900 L750 1100"
        fill="none"
        stroke={RED_DANGER}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashLen}
        strokeDashoffset={dashLen * (1 - p)}
      />
    </svg>
  );
};

// ─── NEON SPIRAL ────────────────────────────────────────────────────────────
const NeonSpiral: React.FC<{ frame: number; cx: number; cy: number }> = ({ frame, cx, cy }) => {
  const angle = (frame * 3 * Math.PI) / 180;
  const r = 80 + Math.sin(frame * 0.05) * 20;

  return (
    <div
      style={{
        position: "absolute",
        left: cx + Math.cos(angle) * r - 4,
        top: cy + Math.sin(angle) * r - 4,
        width: 8,
        height: 8,
        borderRadius: "50%",
        backgroundColor: NEON,
        filter: `drop-shadow(0 0 8px ${NEON})`,
      }}
    />
  );
};

// ─── SMOKE WISPS ────────────────────────────────────────────────────────────
const SmokeWisps: React.FC<{ frame: number; baseX: number; baseY: number }> = ({ frame, baseX, baseY }) => {
  return (
    <>
      {Array.from({ length: 4 }, (_, i) => {
        const offsetX = Math.sin(frame * 0.06 + i * 1.8) * 30;
        const yPos = baseY - (frame * 1.5 + i * 40) % 400;
        const op = interpolate(
          (frame * 1.5 + i * 40) % 400,
          [0, 100, 400],
          [0, 0.3, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: baseX + offsetX + i * 20 - 30,
              top: yPos,
              width: 2,
              height: 60,
              background: `linear-gradient(to top, rgba(255,255,255,${op}), transparent)`,
              borderRadius: 1,
            }}
          />
        );
      })}
    </>
  );
};

// ─── BLOB TRANSITION ────────────────────────────────────────────────────────
const BlobTransition: React.FC<{
  frame: number;
  start: number;
  duration?: number;
  label?: string;
}> = ({ frame, start, duration = 24, label }) => {
  const localF = frame - start;
  if (localF < 0 || localF > duration) return null;

  const expandPhase = duration * 0.4;
  const holdPhase = duration * 0.25;
  const recedePhase = duration * 0.35;

  let coverage: number;
  if (localF < expandPhase) {
    coverage = interpolate(localF, [0, expandPhase], [0, 1], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (localF < expandPhase + holdPhase) {
    coverage = 1;
  } else {
    coverage = interpolate(
      localF,
      [expandPhase + holdPhase, duration],
      [1, 0],
      { extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) }
    );
  }

  if (coverage < 0.01) return null;

  // Organic blob shape via noise
  const blobR = coverage * 1200;
  const cx = 540;
  const cy = 960;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        clipPath: `circle(${blobR}px at ${cx}px ${cy}px)`,
        backgroundColor: BLOB_COLOR,
      }}
    >
      {label && coverage > 0.5 && (
        <div
          style={{
            position: "absolute",
            top: "45%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
          }}
        >
          <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 80, color: TX_WHITE }}>
            {label.split(" ")[0]}{" "}
          </span>
          <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 80, color: TX_PRIMARY }}>
            {label.split(" ").slice(1).join(" ")}
          </span>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame);

  // Silhouette entrance
  const silP = sp(fl, 2, FPS, SPRINGS.heavy);
  const silScale = interpolate(silP, [0, 1], [0.8, 1]);
  const silOpacity = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="MONEY" f={fl} s="gh1" fs={350} x={-60} y={300} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z1 — chart line */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <RedChartLine frame={fl} delay={4} />
      </div>

      {/* Z2 — silhouette */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 150,
          transform: pxTransform(2, cam, `scale(${silScale})`),
          opacity: silOpacity,
        }}
      >
        <BusinessmanSilhouette pose="thinker" width={600} height={1050} frame={fl} />
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <SplitReveal
            text="STOP LOSING"
            delay={6}
            fontSize={120}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
      </div>

      {/* Z4 — bokeh foreground */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Cards: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="HABITS" f={fl} s="gh2" fs={300} x={50} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z1 — hourglass hint */}
      <div
        style={{
          position: "absolute",
          left: 340,
          top: 400,
          width: 400,
          height: 600,
          opacity: 0.3 + Math.sin(fl * 0.06) * 0.1,
          ...parallaxStyle(1, cam),
        }}
      >
        <svg viewBox="0 0 200 300" width={400} height={600}>
          <path
            d="M40 20 L160 20 L120 140 L160 280 L40 280 L80 140 Z"
            fill="none"
            stroke={NEON}
            strokeWidth={3}
            opacity={0.5}
          />
          {/* Sand */}
          <path d="M80 140 L100 200 L120 140 Z" fill={TX_PRIMARY} opacity={0.3} />
        </svg>
      </div>

      {/* Z2 — numbered cards zigzag */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <NumberedCard num={1} x={290} y={350} frame={fl} delay={4} />
        <NumberedCard num={2} x={700} y={680} frame={fl} delay={7} />
        <NumberedCard num={3} x={350} y={1010} frame={fl} delay={10} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1400 }}>
          <CharStagger
            text="MONEY HABITS"
            delay={12}
            fontSize={110}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={NEON} sd="bk2" />
        <Dots f={fl} n={10} c="rgba(255,228,77,0.15)" sd="dt2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Habit1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 148;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.15], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const silP = sp(fl, 3, FPS, SPRINGS.heavy);
  const silScale = interpolate(silP, [0, 1], [0.7, 1]);
  const silOp = interpolate(silP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="PAY" f={fl} s="gh3" fs={400} x={-40} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z1 — decorative lines */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="dt3" />
      </div>

      {/* Z2 — standing silhouette */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 100,
          transform: pxTransform(2, cam, `scale(${silScale})`),
          opacity: silOp,
        }}
      >
        <BusinessmanSilhouette pose="standing" width={500} height={1050} frame={fl} />
        {/* Neon spiral */}
        <NeonSpiral frame={fl} cx={300} cy={200} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1340 }}>
          <SplitReveal
            text="PAY YOURSELF"
            delay={8}
            fontSize={110}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1480 }}>
          {(() => {
            const acP = sp(fl, 14, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <div
                style={{
                  fontFamily: bebas,
                  fontSize: 150,
                  fontWeight: 900,
                  color: TX_WHITE,
                  transform: `scale(${acScale})`,
                  transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`,
                  opacity: acOp,
                  textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
                }}
              >
                FIRST
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

const Scene4Habit2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 144;
  const END = 192;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  // Drill illustration entrance
  const drillP = sp(fl, 4, FPS, SPRINGS.snappy);
  const drillScale = interpolate(drillP, [0, 1], [0.4, 1]);
  const drillOp = interpolate(drillP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const drillVibrate = fl > 12 ? Math.sin(fl * 0.8) * 4 : 0;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="GRIND" f={fl} s="gh4" fs={350} x={-80} y={400} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={12} c="rgba(255,228,77,0.08)" sd="dt4" />
      </div>

      {/* Z2 — drill illustration */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 250,
          transform: pxTransform(2, cam, `scale(${drillScale}) translateX(${drillVibrate}px)`),
          opacity: drillOp,
        }}
      >
        <svg width={600} height={600} viewBox="0 0 300 300">
          {/* Drill body */}
          <rect x="60" y="100" width="180" height="80" rx="10" fill="#0a0804" stroke={NEON} strokeWidth={3} />
          {/* Drill bit */}
          <polygon points="240,120 300,140 240,160" fill={NEON} opacity={0.8} />
          {/* Handle */}
          <rect x="60" y="180" width="60" height="60" rx="8" fill="#0a0804" stroke={NEON} strokeWidth={2} />
          {/* Trigger */}
          <path d="M90 180 L90 160 L110 160" fill="none" stroke={TX_WHITE} strokeWidth={1.5} opacity={0.4} />
          {/* Glow */}
          <circle cx="280" cy="140" r="20" fill={NEON} opacity={0.15} filter="url(#blur20)" />
          <defs>
            <filter id="blur20">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>
        </svg>
        <SmokeWisps frame={fl} baseX={350} baseY={120} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <CharStagger
            text="STAY CONSISTENT"
            delay={10}
            fontSize={100}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk4" />
      </div>
    </AbsoluteFill>
  );
};

// ─── PARALLAX STYLE HELPER ──────────────────────────────────────────────────
const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};

/** Combine parallax with extra transforms */
const pxTransform = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const Iter1Hustle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Cards frame={frame} />

      {/* Blob transition to habit 1 */}
      <BlobTransition frame={frame} start={88} duration={20} label="1st Habit" />

      <Scene3Habit1 frame={frame} />

      {/* Blob transition to habit 2 */}
      <BlobTransition frame={frame} start={140} duration={20} label="2nd Habit" />

      <Scene4Habit2 frame={frame} />

      {/* Thread element — habit counter */}
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 80,
          zIndex: 15,
        }}
      >
        {(() => {
          let habitNum = 0;
          if (frame < 92) habitNum = 0;
          else if (frame < 144) habitNum = 1;
          else habitNum = 2;

          if (habitNum === 0) return null;

          return (
            <div style={{ textAlign: "center" }}>
              <span
                style={{
                  fontFamily: inter,
                  fontWeight: 800,
                  fontSize: 36,
                  color: TX_WHITE,
                  textShadow: `0 0 12px ${NEON}`,
                }}
              >
                {habitNum}/3
              </span>
            </div>
          );
        })()}
      </div>

      {/* Global effects stack */}
      <LightLeak progress={interpolate(frame, [0, 30, 60], [0, 0.4, 0], { extrapolateRight: "clamp" })} color={NEON} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
