/**
 * IterMB1Sleep — Two Sleep Modes (minimal-brain template)
 * Iteration 1: Baseline quality test for minimal-brain design
 * Script: "Your body has two distinct modes" — Deep vs Light sleep
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

// ─── PALETTE (minimal-brain) ────────────────────────────────────────────────
const BG = "#f5f5f5";
const SURFACE = "#ffffff";
const TX_PRIMARY = "#1a1a1a";
const TX_GHOST = "#d5d5d5";
const ACCENT = "#d4382c";
const DECORATIVE = "#c8c8c8";
const HERO_COLOR = "#e8706a";
const HERO_SHADOW = "#c94f4a";
const HERO_HIGHLIGHT = "#f0918b";
const HERO_GREY = "#7a7a7a";
const PIN_COLOR = "#b0b0b0";
const ZIGZAG_COLOR = "#2a2a2a";
const SWOOSH_START = "#e0e0e0";
const SWOOSH_END = "#d0d0d0";

// ─── CONSTANTS ──────────────────────────────────────────────────────────────
const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ─────────────────────────────────────────
const useCamera = (frame: number) => {
  const wX = noise2D("cMBx", frame * 0.012, 0) * 5;
  const wY = noise2D("cMBy", frame * 0.01, 0.5) * 4;
  const wR = noise2D("cMBr", frame * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.002;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── MOON SVG (hero 3D object replacement) ──────────────────────────────────
const MoonSVG: React.FC<{
  size: number;
  colorMode: "grey" | "color";
  frame: number;
}> = ({ size, colorMode, frame }) => {
  const breatheY = Math.sin(frame * 0.1) * 3;
  const breatheR = Math.sin(frame * 0.07) * 1.5;
  const baseColor = colorMode === "grey" ? HERO_GREY : HERO_COLOR;
  const shadowColor = colorMode === "grey" ? "#5a5a5a" : HERO_SHADOW;
  const highlightColor = colorMode === "grey" ? "#999999" : HERO_HIGHLIGHT;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{
        transform: `translateY(${breatheY}px) rotate(${breatheR}deg)`,
        filter: `drop-shadow(0px 8px 8px rgba(0,0,0,0.05))`,
      }}
    >
      <defs>
        <radialGradient id={`moon-grad-${colorMode}`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor={highlightColor} />
          <stop offset="50%" stopColor={baseColor} />
          <stop offset="100%" stopColor={shadowColor} />
        </radialGradient>
        <radialGradient id={`moon-inner-${colorMode}`} cx="65%" cy="45%" r="45%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="100%" stopColor={shadowColor} stopOpacity="0.3" />
        </radialGradient>
      </defs>
      {/* Main moon body */}
      <circle cx="100" cy="100" r="85" fill={`url(#moon-grad-${colorMode})`} />
      {/* Crescent shadow for depth */}
      <circle cx="100" cy="100" r="85" fill={`url(#moon-inner-${colorMode})`} />
      {/* Craters/texture */}
      <circle cx="70" cy="75" r="15" fill={shadowColor} opacity="0.15" />
      <circle cx="120" cy="110" r="22" fill={shadowColor} opacity="0.1" />
      <circle cx="85" cy="130" r="10" fill={shadowColor} opacity="0.12" />
      <circle cx="130" cy="70" r="8" fill={shadowColor} opacity="0.08" />
      {/* Highlight rim */}
      <circle cx="100" cy="100" r="84" fill="none" stroke={highlightColor} strokeWidth="1" opacity="0.3" />
    </svg>
  );
};

// ─── PIN NEEDLE ─────────────────────────────────────────────────────────────
const PinNeedle: React.FC<{ height: number; opacity: number }> = ({ height, opacity }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
    {/* Inverted triangle */}
    <div style={{
      width: 0, height: 0,
      borderLeft: "8px solid transparent",
      borderRight: "8px solid transparent",
      borderTop: `12px solid ${PIN_COLOR}`,
    }} />
    {/* Vertical line */}
    <div style={{ width: 2, height, backgroundColor: PIN_COLOR }} />
  </div>
);

// ─── ZIGZAG DECORATION ──────────────────────────────────────────────────────
const ZigzagDecor: React.FC<{
  corner: "top-left" | "bottom-right";
  progress: number;
}> = ({ corner, progress }) => {
  const isTopLeft = corner === "top-left";
  const slideX = interpolate(progress, [0, 1], [isTopLeft ? -60 : 60, 0]);
  const slideY = interpolate(progress, [0, 1], [isTopLeft ? -60 : 60, 0]);

  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 40 40"
      style={{
        position: "absolute",
        left: isTopLeft ? 80 : undefined,
        right: isTopLeft ? undefined : 80,
        top: isTopLeft ? 180 : undefined,
        bottom: isTopLeft ? undefined : 180,
        transform: `translate(${slideX}px, ${slideY}px)`,
        opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      <polyline
        points="0,0 10,15 0,30 10,40"
        fill="none"
        stroke={ZIGZAG_COLOR}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <polyline
        points="15,0 25,15 15,30 25,40"
        fill="none"
        stroke={ZIGZAG_COLOR}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
};

// ─── DOT GRID ───────────────────────────────────────────────────────────────
const DotGrid: React.FC<{
  side: "left" | "right";
  opacity: number;
}> = ({ side, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: side === "left" ? 0 : W * 0.4,
      top: 0,
      width: W * 0.6,
      height: H,
      opacity,
      background: `radial-gradient(circle, ${DECORATIVE} 1px, transparent 1px)`,
      backgroundSize: "20px 20px",
    }}
  />
);

// ─── SWOOSH ARC ─────────────────────────────────────────────────────────────
const SwooshArc: React.FC<{ side: "right" | "left"; opacity: number }> = ({ side, opacity }) => (
  <svg
    width={200}
    height={H}
    style={{
      position: "absolute",
      [side]: 0,
      top: 0,
      opacity,
      transform: side === "left" ? "scaleX(-1)" : undefined,
    }}
  >
    <defs>
      <linearGradient id={`swoosh-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={SWOOSH_START} />
        <stop offset="100%" stopColor="transparent" />
      </linearGradient>
    </defs>
    <path
      d={`M0,0 C80,400 120,800 60,1200 C20,1500 100,1700 0,1920`}
      fill={`url(#swoosh-${side})`}
      stroke="none"
    />
  </svg>
);

// ─── STAGGERED BULLET LIST ──────────────────────────────────────────────────
const BulletList: React.FC<{
  items: string[];
  x: number;
  y: number;
  frame: number;
  delay: number;
}> = ({ items, x, y, frame, delay }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    {items.map((item, i) => {
      const itemDelay = delay + i * 7;
      const progress = interpolate(frame - itemDelay, [0, 6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.quad),
      });
      return (
        <div
          key={i}
          style={{
            fontFamily: playfair,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 42,
            color: TX_PRIMARY,
            opacity: progress,
            transform: `translateY(${(1 - progress) * 20}px)`,
            marginBottom: 16,
          }}
        >
          {"\u2022 " + item}
        </div>
      );
    })}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Title: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 36;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const cam = useCamera(frame);

  // Camera open spring
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  // Element animations
  const ourOpacity = interpolate(fl, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleOpacity = interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zigzagP = sp(fl, 8, FPS, SPRINGS.snappy);
  const pinOpacity = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "modes" spring scale
  const modesP = sp(fl, 12, FPS, SPRINGS.snappy);
  const modesScale = interpolate(modesP, [0, 1], [0, 1]);
  const modesOpacity = interpolate(modesP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost watermark */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="sleep" f={fl} s="mbGh1" fs={140} x={180} y={720} c="rgba(213,213,213,0.8)" fontFamily={inter} r={0} />
      </div>

      {/* Z1 — decorative */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={6} c="rgba(200,200,200,0.12)" sd="mbDt1" />
      </div>

      {/* Z2 — Moon + pin + zigzag */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        {/* Pin needle */}
        <div style={{ position: "absolute", left: 540 - 8, top: 840, opacity: pinOpacity }}>
          <PinNeedle height={350} opacity={1} />
        </div>
        {/* Moon (small grey) */}
        <div style={{ position: "absolute", left: 540 - 60, top: 710 }}>
          <MoonSVG size={120} colorMode="grey" frame={fl} />
        </div>
        {/* Zigzag corners */}
        <ZigzagDecor corner="top-left" progress={zigzagP} />
        <ZigzagDecor corner="bottom-right" progress={zigzagP} />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "our" label */}
        <div
          style={{
            position: "absolute",
            left: 350,
            top: 690,
            fontFamily: inter,
            fontWeight: 400,
            fontSize: 22,
            color: TX_PRIMARY,
            opacity: ourOpacity,
          }}
        >
          our
        </div>

        {/* "has two distinct" */}
        <div
          style={{
            position: "absolute",
            left: 300,
            top: 1050,
            fontFamily: inter,
            fontWeight: 400,
            fontSize: 22,
            color: TX_PRIMARY,
            opacity: subtitleOpacity,
          }}
        >
          has two distinct
        </div>

        {/* "modes" accent */}
        <ChromaticAberration intensity={modesScale < 0.8 ? (1 - modesScale) * 2 : 0}>
          <div
            style={{
              position: "absolute",
              left: 580,
              top: 1030,
              fontFamily: playfair,
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 48,
              color: ACCENT,
              transform: `scale(${modesScale})`,
              transformOrigin: "center center",
              opacity: modesOpacity,
            }}
          >
            modes
          </div>
        </ChromaticAberration>
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mbBk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2DeepSleep: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 32;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const cam = useCamera(frame);

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);

  // Moon morph: scale up + colorize
  const morphStart = 0;
  const morphDuration = 14;
  const morphP = interpolate(fl, [morphStart, morphStart + morphDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const moonScale = interpolate(morphP, [0, 1], [0.22, 1]);
  const moonGrayscale = interpolate(morphP, [0, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const moonX = interpolate(morphP, [0, 1], [540, 700]);
  const moonY = interpolate(morphP, [0, 1], [710, 600]);

  // Dot grid + swoosh fade in
  const bgFadeP = interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Swoosh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <SwooshArc side="right" opacity={bgFadeP * 0.5} />
        <Ghost t="deep" f={fl} s="mbGh2" fs={300} x={-40} y={300} c="rgba(213,213,213,0.3)" fontFamily={inter} r={-2} />
      </div>

      {/* Z1 — Dot grid */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <DotGrid side="left" opacity={bgFadeP * 0.35} />
        <Dots f={fl} n={8} c="rgba(200,200,200,0.1)" sd="mbDt2" />
      </div>

      {/* Z2 — Moon (morph + float) */}
      <div
        style={{
          position: "absolute",
          left: moonX - 275,
          top: moonY - 275,
          transform: pxTransform(2, cam, `scale(${moonScale})`),
          filter: `grayscale(${moonGrayscale})`,
        }}
      >
        <MoonSVG size={550} colorMode="color" frame={fl} />
      </div>

      {/* Z3 — Bullet list text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList
          items={["Restorative", "Healing", "Slow"]}
          x={180}
          y={700}
          frame={fl}
          delay={8}
        />
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.12)" sd="mbBk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3LightSleep: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const cam = useCamera(frame);

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  // Moon slides from right to left
  const slideP = interpolate(fl, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const moonX = interpolate(slideP, [0, 1], [700, 330]);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Swoosh (mirrored) */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <SwooshArc side="left" opacity={0.5} />
        <Ghost t="light" f={fl} s="mbGh3" fs={280} x={250} y={350} c="rgba(213,213,213,0.3)" fontFamily={inter} r={1} />
      </div>

      {/* Z1 — Dot grid (right) */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <DotGrid side="right" opacity={0.35} />
        <Dots f={fl} n={8} c="rgba(200,200,200,0.1)" sd="mbDt3" />
      </div>

      {/* Z2 — Moon (slid to left) */}
      <div
        style={{
          position: "absolute",
          left: moonX - 275,
          top: 475,
          transform: pxTransform(2, cam, "scale(1)"),
        }}
      >
        <MoonSVG size={550} colorMode="color" frame={fl} />
      </div>

      {/* Z3 — Bullet list text (right-bottom) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList
          items={["Alert", "Dreaming", "Fast"]}
          x={540}
          y={1200}
          frame={fl}
          delay={8}
        />
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.12)" sd="mbBk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterMB1Sleep: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Scenes */}
      <Scene1Title frame={frame} />
      <Scene2DeepSleep frame={frame} />
      <Scene3LightSleep frame={frame} />

      {/* Global effects stack (BIBLE: ALWAYS) */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(232,112,106,0.3)" />
      <ScanLineFlash progress={interpolate(frame, [30, 36], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
