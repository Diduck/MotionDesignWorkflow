/**
 * IterOH2Portfolio — "Your portfolio is invisible"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * FIXES from iter1:
 *  - Text positions in BASSE zone (y=1300-1560)
 *  - enterOp/exitOp crossfade on every scene
 *  - Cursor SVGs 80-100px (not 36px)
 *  - HUD strokes 3px with drop-shadow
 *  - ChromaticAberration max 0.8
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
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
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
import {
  CharStagger,
  TextScramble,
  SplitReveal,
  Typewriter,
  sp,
  SPRINGS,
} from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "900"],
  subsets: ["latin"],
});
const { fontFamily: jetbrains } = loadJetBrains("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE (outreach-hud) ─────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const HUD_GRAY = "#555555";
const SUBTLE_DARK = "rgba(10,10,15,0.6)";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS, unique seeds per scene) ──────────────────
const useCameraScene = (frame: number, seedX: string, seedY: string, seedR: string) => ({
  wX: noise2D(seedX, frame * 0.012, 0) * 10,
  wY: noise2D(seedY, frame * 0.01, 0.5) * 7,
  wR: noise2D(seedR, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PARALLAX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3] as const;

const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PARALLAX_FACTORS[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── CURSOR ARROW SVG (80-100px, NOT 36px) ──────────────────────────────────
const CursorArrow: React.FC<{ size: number; rotation: number; opacity?: number }> = ({
  size,
  rotation,
  opacity = 1,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="white"
    style={{
      transform: `rotate(${rotation}deg)`,
      opacity,
      filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
    }}
  >
    <path d="M5 3l14 9-6 2-4 7-1-8-6-2z" />
  </svg>
);

// ─── HUD OVERLAY (3px strokes, drop-shadow, opacity ≥0.15) ─────────────────
const HudLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 0.15 + Math.sin(frame * 0.06) * 0.03;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      {/* Corner brackets top-left */}
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
        }}
      >
        <path d="M5 40 L5 5 L40 5" fill="none" stroke={HUD_GRAY} strokeWidth={3} />
        <path d="M80 5 L115 5 L115 40" fill="none" stroke={HUD_GRAY} strokeWidth={3} />
      </svg>
      {/* Hatching top-right */}
      <svg
        width={80}
        height={160}
        viewBox="0 0 80 160"
        style={{
          position: "absolute",
          right: 60,
          top: 60,
          filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
        }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1={0}
            y1={i * 20}
            x2={80}
            y2={i * 20 + 10}
            stroke={HUD_GRAY}
            strokeWidth={1.5}
            opacity={0.6}
          />
        ))}
      </svg>
      {/* Vertical code text right edge */}
      <div
        style={{
          position: "absolute",
          right: 20,
          top: 300,
          writingMode: "vertical-rl",
          fontFamily: jetbrains,
          fontSize: 11,
          color: HUD_GRAY,
          letterSpacing: "0.15em",
          opacity: 0.6,
        }}
      >
        0xPFO2 PORTFOLIO::VOID
      </div>
      {/* Corner brackets bottom-right */}
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{
          position: "absolute",
          right: 40,
          bottom: 40,
          filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
        }}
      >
        <path d="M80 115 L115 115 L115 80" fill="none" stroke={HUD_GRAY} strokeWidth={3} />
      </svg>
      {/* Corner brackets bottom-left */}
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{
          position: "absolute",
          left: 40,
          bottom: 40,
          filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
        }}
      >
        <path d="M5 80 L5 115 L40 115" fill="none" stroke={HUD_GRAY} strokeWidth={3} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: "your portfolio" (f0–48)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  // ── enterOp / exitOp crossfade ──
  const enterOp = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera open: zoom 1.12→1.0, blur 8→0
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  // Camera exit: accelerate f42-48
  const exitP = interpolate(fl, [42, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  const cam = useCameraScene(frame, "c2aX", "c2aY", "c2aR");

  // "portfolio" slam spring
  const slamP = sp(fl, 12, FPS, SPRINGS.slam);
  const slamScale = interpolate(slamP, [0, 0.6, 1], [0, 1.05, 1]);
  const slamOp = interpolate(slamP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const slamBlur = interpolate(slamP, [0, 1], [12, 0], { extrapolateRight: "clamp" });

  // Chromatic aberration on "portfolio" (max 0.8, ramp 0→0.8→0 over 8 frames)
  const chromaI = interpolate(fl, [12, 16, 20], [0, 0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — warm amber bokeh + ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        {[0, 1, 2].map((i) => {
          const bx = 200 + i * 300;
          const by = 400 + i * 200;
          const sz = 120 + i * 40;
          const pulse = 0.06 + Math.sin(fl * 0.08 + i * 2) * 0.02;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: bx,
                top: by,
                width: sz,
                height: sz,
                borderRadius: "50%",
                backgroundColor: AMBER,
                opacity: pulse,
                filter: "blur(45px)",
              }}
            />
          );
        })}
        <Ghost t="WORK" f={fl} s="gh2a" fs={350} x={-60} y={300} c="rgba(244,240,234,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(244,240,234,0.08)" sd="dt2a" />
      </div>

      {/* Z2 — 5 cursor arrows scattered mid-frame (80-100px) */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const curP = sp(fl, 4 + i * 5, FPS, SPRINGS.gentle);
          const cx = 180 + i * 160;
          const cy = 350 + i * 90 + fl * 1.2;
          const rot = -20 + i * 12;
          const sz = 80 + i * 5; // 80-100px range
          const op = interpolate(curP, [0, 0.3], [0, 0.65], { extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cx,
                top: cy,
                opacity: op,
                transform: `scale(${interpolate(curP, [0, 1], [0.3, 1])})`,
              }}
            >
              <CursorArrow size={sz} rotation={rot} />
            </div>
          );
        })}
      </div>

      {/* Z3 — text BASSE zone (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "your" */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center" }}>
          <SplitReveal
            text="your"
            delay={6}
            fontSize={52}
            fontWeight={400}
            fontFamily={inter}
            color="#a0a0a0"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* "portfolio" — slam */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1400,
            textAlign: "center",
            transform: `scale(${slamScale})`,
            transformOrigin: "center center",
            filter: `blur(${slamBlur}px)`,
            opacity: slamOp,
          }}
        >
          <ChromaticAberration intensity={chromaI}>
            <span
              style={{
                fontFamily: inter,
                fontWeight: 900,
                fontSize: 160,
                color: TX_LIGHT,
                letterSpacing: "-0.02em",
                textTransform: "lowercase",
              }}
            >
              portfolio
            </span>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — HUD overlay + cyan bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={5} c={CYAN} sd="bk2a" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — BUILD: "is invisible" + red swoosh (f44–96)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Build: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  // ── enterOp / exitOp crossfade ──
  const enterOp = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera open: lateral slide -40→0 + blur 6→0
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0]);
  const openScale = interpolate(openP, [0, 1], [1.02, 1]);

  // Slow push-in 1.0→1.03
  const pushIn = interpolate(fl, [0, dur], [1, 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Camera exit: f90-96 → relative f46-52
  const exitP = interpolate(fl, [46, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCameraScene(frame, "c2bX", "c2bY", "c2bR");

  // Red swoosh S-curve draw-on: starts fl=6, 20 frames
  const swooshP = interpolate(fl, [6, 26], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const swooshLen = 800;

  // Chromatic on "invisible" (max 0.8)
  const chromaI = interpolate(fl, [14, 18, 22], [0, 0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // "is" clip-reveal
  const clipP = interpolate(fl, [8, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * pushIn * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="GONE" f={fl} s="gh2b" fs={400} x={-40} y={350} c="rgba(224,68,40,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — red swoosh S-curve + dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <svg
          width={900}
          height={1400}
          viewBox="0 0 900 1400"
          style={{ position: "absolute", left: 90, top: 200 }}
        >
          <path
            d="M100 100 C400 200, 200 500, 700 600 C300 700, 500 1000, 200 1200"
            fill="none"
            stroke={RED}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={swooshLen}
            strokeDashoffset={swooshLen * swooshP}
            style={{ filter: "drop-shadow(0 0 4px rgba(224,68,40,0.4))" }}
          />
        </svg>
        <Dots f={fl} n={8} c="rgba(224,68,40,0.1)" sd="dt2b" />
      </div>

      {/* Z2 — 2 frozen cursors from S1 (causality: portfolio stopped being seen) */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 320 + i * 280,
              top: 480 + i * 140,
              opacity: 0.35,
            }}
          >
            <CursorArrow size={85} rotation={-10 + i * 25} />
          </div>
        ))}
      </div>

      {/* Z3 — text BASSE zone (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "is" — clip reveal */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1300,
            textAlign: "center",
            clipPath: `inset(0 ${(1 - clipP) * 100}% 0 0)`,
          }}
        >
          <span
            style={{
              fontFamily: inter,
              fontWeight: 400,
              fontSize: 48,
              color: "#a0a0a0",
            }}
          >
            is
          </span>
        </div>
        {/* "invisible." — TextScramble */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <TextScramble
              text="invisible."
              delay={14}
              duration={14}
              fontSize={130}
              fontWeight={900}
              fontFamily={inter}
              color={RED}
              style={{
                letterSpacing: "-0.02em",
                textAlign: "center",
              }}
            />
          </ChromaticAberration>
        </div>
        {/* "buried under 10,000 others." — Typewriter */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center" }}>
          <Typewriter
            text="buried under 10,000 others."
            delay={26}
            speed={1.2}
            fontSize={26}
            fontWeight={400}
            fontFamily={jetbrains}
            color={HUD_GRAY}
            style={{ textAlign: "center" }}
          />
        </div>
      </div>

      {/* Z4 — HUD + red bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={4} c={RED} sd="bk2b" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — SHOCK: Palette inversion + portfolio mockup (f92–144)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Shock: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  // ── enterOp / exitOp crossfade ──
  const enterOp = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Background interpolation: #0a0a0f → #f4f0ea over 12f starting fl=4
  const bgP = interpolate(fl, [4, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgR = Math.round(interpolate(bgP, [0, 1], [10, 244]));
  const bgG = Math.round(interpolate(bgP, [0, 1], [10, 240]));
  const bgB = Math.round(interpolate(bgP, [0, 1], [15, 234]));
  const bgColor = `rgb(${bgR},${bgG},${bgB})`;

  // Camera: zoom-settle 1.03→1.0, wander, exit f138-144 (fl=46-52)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.03, 1]);
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(fl, [46, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCameraScene(frame, "c2cX", "c2cY", "c2cR");

  // Circle mask portal: elastic spring at fl=6
  const circleP = sp(fl, 6, FPS, SPRINGS.elastic);
  const circleDiam = interpolate(circleP, [0, 1], [0, 550]);

  // Portfolio card data
  const cards = [
    { label: "#1 VIDEO EDIT", delay: 16 },
    { label: "#2 BRAND DESIGN", delay: 24 },
    { label: "#3 WEB PROJECT", delay: 32 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="SHOW"
          f={fl}
          s="gh2c"
          fs={350}
          x={-60}
          y={300}
          c={bgP > 0.5 ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.04)"}
          fontFamily={inter}
        />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots
          f={fl}
          n={8}
          c={bgP > 0.5 ? "rgba(26,26,26,0.08)" : "rgba(244,240,234,0.08)"}
          sd="dt2c"
        />
      </div>

      {/* Z2 — circle mask with portfolio cards */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - circleDiam / 2,
            top: 700 - circleDiam / 2,
            width: circleDiam,
            height: circleDiam,
            borderRadius: "50%",
            overflow: "hidden",
            backgroundColor: bgP > 0.5 ? "rgba(26,26,26,0.9)" : "rgba(244,240,234,0.9)",
            boxShadow: "0 0 40px rgba(0,0,0,0.3)",
          }}
        >
          {/* Portfolio cards inside circle */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: circleDiam * 0.7,
              display: "flex",
              flexDirection: "column",
              gap: 14,
              alignItems: "center",
              perspective: "800px",
            }}
          >
            {cards.map((card, i) => {
              const cP = sp(fl, card.delay, FPS, SPRINGS.snappy);
              const cScale = interpolate(cP, [0, 1], [0.3, 1]);
              const cOp = interpolate(cP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
              const cRotX = interpolate(cP, [0, 1], [15, 0]);
              const cY = interpolate(cP, [0, 1], [30, 0]);
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: bgP > 0.5 ? "#ffffff" : "#f4f0ea",
                    borderRadius: 12,
                    padding: "14px 24px",
                    width: "85%",
                    transform: `scale(${cScale}) rotateX(${cRotX}deg) translateY(${cY}px)`,
                    transformOrigin: "center bottom",
                    opacity: cOp,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: inter,
                      fontWeight: 900,
                      fontSize: 22,
                      color: TX_DARK,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {card.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Z3 — text BASSE zone (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "SHOW UP." — CharStagger */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1350, textAlign: "center" }}>
          <div style={{ display: "inline-block" }}>
            <CharStagger
              text="SHOW UP."
              delay={20}
              fontSize={170}
              fontWeight={900}
              fontFamily={inter}
              color={TX_DARK}
              from="bottom"
              springConfig={SPRINGS.slam}
              style={{ letterSpacing: "-0.02em" }}
            />
          </div>
        </div>
        {/* "or stay invisible." — SplitReveal */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1520, textAlign: "center" }}>
          <SplitReveal
            text="or stay invisible."
            delay={30}
            fontSize={44}
            fontWeight={400}
            fontFamily={inter}
            color={HUD_GRAY}
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 — bokeh (adaptive color) */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={bgP > 0.5 ? TX_DARK : CYAN} sd="bk2c" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  VIEWS COUNTER THREAD ELEMENT
// ═════════════════════════════════════════════════════════════════════════════
const ViewsCounter: React.FC<{ frame: number }> = ({ frame }) => {
  // S1: rolls 0→3, S2: stays 3, S3: stays 3
  let views: number;
  if (frame < 48) {
    views = Math.round(
      interpolate(frame, [8, 40], [0, 3], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      }),
    );
  } else {
    views = 3;
  }

  // Text color: light on dark (S1-S2), dark on light (S3)
  const colorP =
    frame >= 108
      ? interpolate(frame, [108, 120], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const r = Math.round(interpolate(colorP, [0, 1], [244, 26]));
  const g = Math.round(interpolate(colorP, [0, 1], [240, 26]));
  const b = Math.round(interpolate(colorP, [0, 1], [234, 26]));
  const color = `rgb(${r},${g},${b})`;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 130,
        textAlign: "center",
        zIndex: 15,
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          fontFamily: jetbrains,
          fontWeight: 400,
          fontSize: 28,
          color,
          letterSpacing: "0.05em",
        }}
      >
        VIEWS: {views}
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterOH2Portfolio: React.FC = () => {
  const frame = useCurrentFrame();

  // LightLeak on slam (S1 f12-24) and palette inversion (S3 f96-108)
  const llSlam = interpolate(frame, [12, 18, 26], [0, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const llInvert = interpolate(frame, [96, 104, 112], [0, 0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ScanLineFlash active during S2
  const scanP = interpolate(frame, [50, 56, 90, 96], [0, 0.35, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_DARK,
        overflow: "hidden",
      }}
    >
      {/* Scenes with 4-frame overlaps */}
      <Scene1Hook frame={frame} />
      <Scene2Build frame={frame} />
      <Scene3Shock frame={frame} />

      {/* Thread element: views counter */}
      <ViewsCounter frame={frame} />

      {/* Global effects stack */}
      <LightLeak progress={Math.max(llSlam, llInvert)} color={TX_LIGHT} />
      <ScanLineFlash progress={scanP} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
