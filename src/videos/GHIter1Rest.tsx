/**
 * GHIter1Rest — 3 Signs Your Body Needs Rest (Golden Hustle template)
 * Golden Hustle iteration loop — iteration 1
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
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
} from "../lib/effects";
import { CharStagger, SplitReveal, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: bebas } = loadBebas("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "800", "900"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED_DANGER = "#D43030";
const SUBTLE_DARK = "rgba(26,21,0,0.6)";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ──────────────────────────────────────────
const useCamera = (frame: number) => {
  const wX = noise2D("gh1cX", frame * 0.012, 0) * 10;
  const wY = noise2D("gh1cY", frame * 0.01, 0.5) * 7;
  const wR = noise2D("gh1cR", frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

const parallaxStyle = (
  z: number,
  cam: { wX: number; wY: number }
) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};

const pxTransform = (
  z: number,
  cam: { wX: number; wY: number },
  extra: string
) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── SILHOUETTE — EXHAUSTED THINKER (SVG) ───────────────────────────────────
const ExhaustedFigure: React.FC<{
  width: number;
  height: number;
  frame: number;
}> = ({ width, height, frame }) => {
  const breathe = Math.sin(frame * 0.06) * 3;

  return (
    <svg width={width} height={height} viewBox="0 0 400 750" fill="none">
      <defs>
        <filter id="gh1-neon-glow">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="12"
            floodColor={NEON}
            floodOpacity="0.6"
          />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="24"
            floodColor={NEON}
            floodOpacity="0.25"
          />
        </filter>
      </defs>
      {/* Chair */}
      <path
        d="M100 500 L120 400 L280 400 L300 500 L320 650 L300 660 L290 520 L110 520 L100 660 L80 650 Z"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={3}
      />
      {/* Body — slumped forward */}
      <path
        d={`M200 120 C240 120, 280 150, 290 200 L300 300 L280 380 L270 400 L130 400 L120 380 L100 300 L110 200 C120 150, 160 120, 200 120Z`}
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={4}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      {/* Head — drooped forward */}
      <ellipse
        cx="220"
        cy={95 + breathe}
        rx="45"
        ry="50"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={4}
      />
      {/* Arms hanging */}
      <path
        d="M120 250 L80 350 L70 420 L90 425 L100 360 L130 280"
        fill="none"
        stroke={NEON}
        strokeWidth={4}
        style={{ transform: `translateY(${breathe * 0.5}px)` }}
      />
      <path
        d="M280 250 L320 350 L330 420 L310 425 L300 360 L270 280"
        fill="none"
        stroke={NEON}
        strokeWidth={4}
        style={{ transform: `translateY(${breathe * 0.5}px)` }}
      />
      {/* Collar/tie */}
      <path
        d="M185 170 L200 210 L215 170"
        fill="none"
        stroke={TX_WHITE}
        strokeWidth={2}
        opacity={0.5}
      />
      {/* Legs */}
      <path
        d="M150 400 L140 550 L130 650 L160 655 L170 560 L200 450"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={3}
      />
      <path
        d="M250 400 L260 550 L270 650 L240 655 L230 560 L200 450"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={3}
      />
      {/* Neon glow overlay */}
      <path
        d="M200 120 C240 120, 280 150, 290 200 L300 300 L280 380 L270 400 L130 400 L120 380 L100 300 L110 200 C120 150, 160 120, 200 120Z"
        fill="none"
        stroke={NEON}
        strokeWidth={2}
        filter="url(#gh1-neon-glow)"
        opacity={0.6}
      />
    </svg>
  );
};

// ─── VICTORY FIGURE (SVG) ───────────────────────────────────────────────────
const VictoryFigure: React.FC<{
  width: number;
  height: number;
  frame: number;
}> = ({ width, height, frame }) => {
  const breathe = Math.sin(frame * 0.08) * 2;
  const armWave = Math.sin(frame * 0.15) * 5;

  return (
    <svg width={width} height={height} viewBox="0 0 400 800" fill="none">
      <defs>
        <filter id="gh1-victory-glow">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="12"
            floodColor={NEON}
            floodOpacity="0.6"
          />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="24"
            floodColor={NEON}
            floodOpacity="0.25"
          />
        </filter>
      </defs>
      {/* Body — upright, powerful */}
      <path
        d="M200 100 C240 100, 280 130, 290 180 L285 320 L270 400 L260 450 L270 600 L260 750 L230 750 L215 560 L200 450 L185 560 L170 750 L140 750 L130 600 L140 450 L130 400 L115 320 L110 180 C120 130, 160 100, 200 100Z"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={4}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      {/* Head */}
      <circle
        cx="200"
        cy={70 + breathe}
        r="40"
        fill="#0a0804"
        stroke={NEON}
        strokeWidth={4}
      />
      {/* Arms raised — victory pose */}
      <path
        d={`M120 200 L80 140 L60 ${60 + armWave} L80 ${55 + armWave} L95 130 L130 190`}
        fill="none"
        stroke={NEON}
        strokeWidth={4}
      />
      <path
        d={`M280 200 L320 140 L340 ${60 - armWave} L320 ${55 - armWave} L305 130 L270 190`}
        fill="none"
        stroke={NEON}
        strokeWidth={4}
      />
      {/* Collar/tie */}
      <path
        d="M185 150 L200 190 L215 150"
        fill="none"
        stroke={TX_WHITE}
        strokeWidth={2}
        opacity={0.5}
      />
      {/* Glow overlay */}
      <path
        d="M200 100 C240 100, 280 130, 290 180 L285 320 L270 400 L260 450 L270 600 L260 750 L230 750 L215 560 L200 450 L185 560 L170 750 L140 750 L130 600 L140 450 L130 400 L115 320 L110 180 C120 130, 160 100, 200 100Z"
        fill="none"
        stroke={NEON}
        strokeWidth={2}
        filter="url(#gh1-victory-glow)"
        opacity={0.7 + Math.sin(frame * 0.1) * 0.1}
      />
    </svg>
  );
};

// ─── HEARTBEAT LINE (ECG) — Thread element ──────────────────────────────────
const HeartbeatLine: React.FC<{ frame: number }> = ({ frame }) => {
  const progress = interpolate(frame, [0, 144], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ECG pattern morphs across time
  const erratic = frame < 48;
  const flat = frame >= 44 && frame < 96;
  const steady = frame >= 92;

  let pathD: string;
  const baseY = 960;
  const amplitude = erratic ? 80 : steady ? 40 : 5;
  const freq = erratic ? 0.3 : steady ? 0.15 : 0.01;

  // Build path from left to right
  const points: string[] = [`M -50 ${baseY}`];
  for (let x = -50; x <= 1130; x += 10) {
    const noise = noise2D("ecg", x * 0.01, frame * 0.05) * (erratic ? 30 : 5);
    const heartbeat =
      Math.sin(x * freq + frame * 0.1) * amplitude +
      (erratic ? Math.sin(x * 0.5 + frame * 0.3) * 20 : 0);
    points.push(`L ${x} ${baseY + heartbeat + noise}`);
  }
  pathD = points.join(" ");

  const drawProgress = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const color = erratic ? RED_DANGER : steady ? NEON : "rgba(255,228,77,0.3)";
  const opacity = flat && !steady ? 0.3 : 0.8;

  return (
    <svg
      width={1080}
      height={200}
      viewBox="0 860 1080 200"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 15,
        pointerEvents: "none",
      }}
    >
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={3}
        opacity={opacity * drawProgress}
        strokeLinecap="round"
      />
      {/* Glow */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={8}
        opacity={opacity * 0.2 * drawProgress}
        strokeLinecap="round"
        filter="url(#gh1-ecg-blur)"
      />
      <defs>
        <filter id="gh1-ecg-blur">
          <feGaussianBlur stdDeviation="6" />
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
  const opacity = interpolate(p, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });
  const slideX = interpolate(p, [0, 1], [num % 2 === 0 ? 160 : -160, 0]);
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
          textShadow: "0 2px 18px rgba(0,0,0,0.65)",
        }}
      >
        {num}
      </span>
    </div>
  );
};

// ─── RED ECG LINE (for scene 1 background) ──────────────────────────────────
const RedECGLine: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = interpolate(frame, [delay, delay + 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const dashLen = 2500;

  return (
    <svg
      width={900}
      height={600}
      viewBox="0 0 900 600"
      style={{ position: "absolute", left: 50, top: 350 }}
    >
      <path
        d="M0 300 L80 300 L100 300 L120 200 L140 400 L160 100 L180 500 L200 250 L220 350 L240 300 L350 300 L370 300 L390 200 L410 400 L430 150 L450 450 L470 280 L490 320 L510 300 L620 300 L640 300 L660 180 L680 420 L700 120 L720 480 L740 260 L760 340 L780 300 L900 300"
        fill="none"
        stroke={RED_DANGER}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashLen}
        strokeDashoffset={dashLen * (1 - p)}
        opacity={0.6}
      />
    </svg>
  );
};

// ─── BLOB TRANSITION ────────────────────────────────────────────────────────
const BlobTransition: React.FC<{
  frame: number;
  start: number;
  duration?: number;
  label?: string;
}> = ({ frame, start, duration = 20, label }) => {
  const localF = frame - start;
  if (localF < 0 || localF > duration) return null;

  const expandPhase = duration * 0.4;
  const holdPhase = duration * 0.25;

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

  // Organic blob shape using polygon with noise-modulated points
  const numPoints = 20;
  const cx = 540;
  const cy = 960;
  const baseR = coverage * 1400;
  const points: string[] = [];
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const noiseVal = noise2D("gh1blob", i * 0.3, localF * 0.08) * 0.2;
    const r = baseR * (1 + noiseVal);
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    points.push(`${px},${py}`);
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
      }}
    >
      {/* Feather edge blob */}
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="gh1-blob-feather">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <clipPath id="gh1-blob-clip">
            <polygon points={points.join(" ")} />
          </clipPath>
        </defs>
        {/* Feather layer */}
        <polygon
          points={points.join(" ")}
          fill="#6B5A1A"
          filter="url(#gh1-blob-feather)"
          opacity={0.8}
        />
        {/* Main blob */}
        <rect
          width={1080}
          height={1920}
          fill={BLOB_COLOR}
          clipPath="url(#gh1-blob-clip)"
        />
      </svg>
      {label && coverage > 0.5 && (
        <div
          style={{
            position: "absolute",
            top: "45%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            zIndex: 101,
          }}
        >
          <span
            style={{
              fontFamily: inter,
              fontWeight: 300,
              fontSize: 80,
              color: TX_WHITE,
            }}
          >
            {label.split(" ")[0]}{" "}
          </span>
          <span
            style={{
              fontFamily: inter,
              fontWeight: 700,
              fontSize: 80,
              color: TX_PRIMARY,
            }}
          >
            {label.split(" ").slice(1).join(" ")}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── NEON SPIRAL ────────────────────────────────────────────────────────────
const NeonSpiral: React.FC<{
  frame: number;
  cx: number;
  cy: number;
}> = ({ frame, cx, cy }) => {
  const angle = (frame * 3 * Math.PI) / 180;
  const r = 80 + Math.sin(frame * 0.05) * 20;
  return (
    <div
      style={{
        position: "absolute",
        left: cx + Math.cos(angle) * r - 6,
        top: cy + Math.sin(angle) * r - 6,
        width: 12,
        height: 12,
        borderRadius: "50%",
        backgroundColor: NEON,
        filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.3))`,
      }}
    />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  const fl = frame;
  if (fl < 0 || fl > END + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame);

  const silP = sp(fl, 2, FPS, SPRINGS.heavy);
  const silScale = interpolate(silP, [0, 1], [0.8, 1]);
  const silOpacity = interpolate(silP, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Slow zoom
  const zoomIn = interpolate(fl, [0, END], [1, 1.08], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="REST"
          f={fl}
          s="gh1g1"
          fs={350}
          x={-60}
          y={300}
          c="rgba(255,228,77,0.04)"
          fontFamily={bebas}
        />
      </div>

      {/* Z1 — ECG line bg */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <RedECGLine frame={fl} delay={4} />
      </div>

      {/* Z2 — silhouette */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 120,
          transform: pxTransform(2, cam, `scale(${silScale})`),
          opacity: silOpacity,
        }}
      >
        <ExhaustedFigure width={650} height={1100} frame={fl} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="YOUR BODY"
            delay={6}
            fontSize={130}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1450 }}>
          <CharStagger
            text="IS WARNING YOU"
            delay={14}
            fontSize={100}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_WHITE}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }}
          />
        </div>
      </div>

      {/* Z4 — bokeh foreground */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh1bk1" />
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
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  // Brain illustration entrance
  const brainP = sp(fl, 6, FPS, SPRINGS.gentle);
  const brainScale = interpolate(brainP, [0, 1], [0.6, 1]);
  const brainOp = interpolate(brainP, [0, 0.3], [0, 0.35], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="SIGNS"
          f={fl}
          s="gh1g2"
          fs={300}
          x={50}
          y={500}
          c="rgba(255,228,77,0.04)"
          fontFamily={bebas}
        />
      </div>

      {/* Z1 — brain illustration hint */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 400,
          transform: pxTransform(1, cam, `scale(${brainScale})`),
          opacity: brainOp,
        }}
      >
        <svg width={500} height={500} viewBox="0 0 300 300">
          {/* Simplified brain outline */}
          <path
            d="M150 40 C80 40, 30 90, 30 150 C30 210, 70 260, 130 270 L150 280 L170 270 C230 260, 270 210, 270 150 C270 90, 220 40, 150 40Z"
            fill="none"
            stroke={NEON}
            strokeWidth={2}
            opacity={0.6}
          />
          {/* Brain fold */}
          <path
            d="M150 50 C150 80, 120 100, 100 120 C80 140, 90 170, 110 180 C130 190, 140 210, 140 240"
            fill="none"
            stroke={NEON}
            strokeWidth={1.5}
            opacity={0.4}
          />
          <path
            d="M150 50 C150 80, 180 100, 200 120 C220 140, 210 170, 190 180 C170 190, 160 210, 160 240"
            fill="none"
            stroke={NEON}
            strokeWidth={1.5}
            opacity={0.4}
          />
          {/* Neural nodes */}
          {[
            [100, 120],
            [200, 120],
            [80, 170],
            [220, 170],
            [130, 220],
            [170, 220],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={4}
              fill={NEON}
              opacity={0.5 + Math.sin(fl * 0.15 + i) * 0.2}
            />
          ))}
        </svg>
      </div>

      {/* Z2 — numbered cards zigzag */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <NumberedCard num={1} x={300} y={380} frame={fl} delay={4} />
        <NumberedCard num={2} x={720} y={720} frame={fl} delay={7} />
        <NumberedCard num={3} x={360} y={1060} frame={fl} delay={10} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1400 }}>
          <CharStagger
            text="WARNING SIGNS"
            delay={12}
            fontSize={110}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={NEON} sd="gh1bk2" />
        <Dots f={fl} n={10} c="rgba(255,228,77,0.15)" sd="gh1dt2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Listen: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.12], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const silP = sp(fl, 3, FPS, SPRINGS.heavy);
  const silScale = interpolate(silP, [0, 1], [0.7, 1]);
  const silOp = interpolate(silP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="POWER"
          f={fl}
          s="gh1g3"
          fs={400}
          x={-40}
          y={350}
          c="rgba(255,228,77,0.04)"
          fontFamily={bebas}
        />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh1dt3" />
      </div>

      {/* Z2 — victory figure */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 80,
          transform: pxTransform(2, cam, `scale(${silScale})`),
          opacity: silOp,
        }}
      >
        <VictoryFigure width={580} height={1100} frame={fl} />
        <NeonSpiral frame={fl} cx={280} cy={100} />
        <NeonSpiral frame={fl + 30} cx={300} cy={120} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="LISTEN"
            delay={8}
            fontSize={140}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1470 }}>
          {(() => {
            const acP = sp(fl, 16, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], {
              extrapolateRight: "clamp",
            });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], {
              extrapolateRight: "clamp",
            });
            return (
              <div
                style={{
                  fontFamily: bebas,
                  fontSize: 160,
                  fontWeight: 900,
                  color: TX_WHITE,
                  transform: `scale(${acScale})`,
                  transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`,
                  opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}
              >
                NOW
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={NEON} sd="gh1bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GHIter1Rest: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Scenes */}
      <Scene1Hook frame={frame} />

      {/* Blob transition S1→S2 */}
      <BlobTransition
        frame={frame}
        start={40}
        duration={18}
        label="3 Signs"
      />

      <Scene2Cards frame={frame} />

      {/* Blob transition S2→S3 */}
      <BlobTransition
        frame={frame}
        start={88}
        duration={18}
        label="Listen Up"
      />

      <Scene3Listen frame={frame} />

      {/* Thread element — heartbeat ECG line */}
      <HeartbeatLine frame={frame} />

      {/* Global effects stack */}
      <LightLeak
        progress={interpolate(frame, [0, 30, 60], [0, 0.4, 0], {
          extrapolateRight: "clamp",
        })}
        color={NEON}
      />
      <ScanLineFlash
        progress={interpolate(frame, [38, 44], [0, 0.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [86, 92], [0, 0.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
