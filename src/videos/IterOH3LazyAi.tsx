/**
 * IterOH3LazyAi — "AI won't replace you. Lazy work will."
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER-OH2 FIXES:
 *  - interpolateColors for text sync during palette inversion
 *  - Exit readability: text exits faster than bg
 *  - DIFFERENT choreography: S1=swoosh+HAUTE text, S2=inversion+mask, S3=chatBubbles+cursors
 *  - Varied text animations: SplitReveal, TextScramble, KineticLine, CharStagger
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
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
  KineticLine,
  sp,
  SPRINGS,
} from "../lib/toolkit";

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

// ─── CAMERA WANDER ──────────────────────────────────────────────────────────
const useCam = (frame: number, sx: string, sy: string, sr: string) => ({
  wX: noise2D(sx, frame * 0.012, 0) * 10,
  wY: noise2D(sy, frame * 0.01, 0.5) * 7,
  wR: noise2D(sr, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * PX[z]}px, ${cam.wY * PX[z]}px)`,
});

// ─── HUD OVERLAY (3px strokes, drop-shadow) ─────────────────────────────────
const HudLayer: React.FC<{ frame: number; lightPhase?: boolean }> = ({
  frame,
  lightPhase = false,
}) => {
  const pulse = (lightPhase ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const color = lightPhase ? "#999999" : HUD_GRAY;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{ position: "absolute", left: 40, top: 40, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}
      >
        <path d="M5 40 L5 5 L40 5" fill="none" stroke={color} strokeWidth={3} />
        <path d="M80 5 L115 5 L115 40" fill="none" stroke={color} strokeWidth={3} />
      </svg>
      <svg
        width={80}
        height={160}
        viewBox="0 0 80 160"
        style={{ position: "absolute", right: 60, top: 60, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1={0}
            y1={i * 20}
            x2={80}
            y2={i * 20 + 10}
            stroke={color}
            strokeWidth={1.5}
            opacity={0.6}
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          right: 20,
          top: 300,
          writingMode: "vertical-rl" as const,
          fontFamily: jetbrains,
          fontSize: 11,
          color,
          letterSpacing: "0.15em",
          opacity: 0.6,
        }}
      >
        0xAI03 EFFORT::TRACK
      </div>
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{ position: "absolute", right: 40, bottom: 40, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}
      >
        <path d="M80 115 L115 115 L115 80" fill="none" stroke={color} strokeWidth={3} />
      </svg>
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{ position: "absolute", left: 40, bottom: 40, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}
      >
        <path d="M5 80 L5 115 L40 115" fill="none" stroke={color} strokeWidth={3} />
      </svg>
    </div>
  );
};

// ─── CURSOR ARROW SVG ───────────────────────────────────────────────────────
const CursorArrow: React.FC<{ size: number; rotation: number; opacity?: number; color?: string }> = ({
  size,
  rotation,
  opacity = 1,
  color = "white",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    style={{
      transform: `rotate(${rotation}deg)`,
      opacity,
      filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))",
    }}
  >
    <path d="M5 3l14 9-6 2-4 7-1-8-6-2z" />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: Red swoosh + "AI won't replace you." (HAUTE zone)
//  DIFFERENT from Iter1/Iter2: text in HAUTE (y=500-800), swoosh as hero
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Camera open: zoom-out reveal 1.5→1 + blur
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.5, 1]);

  // Camera exit
  const exitP = interpolate(fl, [42, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  const cam = useCam(frame, "c3aX", "c3aY", "c3aR");

  // Red swoosh S-curve: starts fl=2, 18 frames
  const swooshP = interpolate(fl, [2, 20], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const swooshLen = 900;

  // Chromatic on "you." (max 0.8)
  const chromaI = interpolate(fl, [10, 14, 18], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost + amber bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="LAZY" f={fl} s="gh3a" fs={380} x={-80} y={200} c="rgba(244,240,234,0.04)" fontFamily={inter} />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 150 + i * 350,
              top: 300 + i * 250,
              width: 130 + i * 30,
              height: 130 + i * 30,
              borderRadius: "50%",
              backgroundColor: AMBER,
              opacity: 0.06 + Math.sin(fl * 0.08 + i * 2) * 0.02,
              filter: "blur(45px)",
            }}
          />
        ))}
      </div>

      {/* Z1 — Red swoosh S-curve + dots */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <svg width={900} height={1500} viewBox="0 0 900 1500" style={{ position: "absolute", left: 90, top: 100 }}>
          <path
            d="M800 100 C500 250, 700 500, 200 650 C600 800, 300 1100, 700 1300"
            fill="none"
            stroke={RED}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={swooshLen}
            strokeDashoffset={swooshLen * swooshP}
            style={{ filter: "drop-shadow(0 0 4px rgba(224,68,40,0.4))" }}
          />
        </svg>
        <Dots f={fl} n={10} c="rgba(224,68,40,0.1)" sd="dt3a" />
      </div>

      {/* Z2 — empty (no cursors in S1 this time — variety!) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }} />

      {/* Z3 — text HAUTE zone (y=500-800) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "AI" — big slam */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center" }}>
          <SplitReveal
            text="AI"
            delay={0}
            fontSize={200}
            fontWeight={900}
            fontFamily={inter}
            color={TX_LIGHT}
            springConfig={SPRINGS.slam}
          />
        </div>
        {/* "won't replace" — subtitle */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center" }}>
          <SplitReveal
            text="won't replace"
            delay={6}
            fontSize={56}
            fontWeight={400}
            fontFamily={inter}
            color="#a0a0a0"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* "you." — accent with chromatic */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <KineticLine
              words={[{ text: "you.", speed: 1, color: RED, bold: true }]}
              delay={10}
              fontSize={180}
              fontFamily={inter}
              baseColor={RED}
              style={{ letterSpacing: "-0.02em" }}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — HUD + scan lines */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={4} c={CYAN} sd="bk3a" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — BUILD: Palette inversion + circle mask AI mockup (f44–96)
//  DIFFERENT: palette inversion happens MID-video, circle mask shows AI tools
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Build: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion: dark→light over 12f starting fl=6 (ITER-OH2: sync text color)
  const invP = interpolate(fl, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgColor = interpolateColors(invP, [0, 1], [BG_DARK, BG_LIGHT]);
  const textColor = interpolateColors(invP, [0, 1], [TX_LIGHT, TX_DARK]);

  // Camera: lateral slide + blur
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0]);

  // Slow push-in
  const pushIn = interpolate(fl, [0, dur], [1, 1.03], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  // Camera exit
  const exitP2 = interpolate(fl, [dur - 6, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP2, [0, 1], [0, 6]);

  const cam = useCam(frame, "c3bX", "c3bY", "c3bR");

  // Circle mask: elastic spring at fl=8
  const circleP = sp(fl, 8, FPS, SPRINGS.elastic);
  const circleDiam = interpolate(circleP, [0, 1], [0, 520]);

  // Chromatic on "lazy work"
  const chromaI = interpolate(fl, [16, 20, 24], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // AI mockup items
  const aiTools = [
    { label: "GPT-5", emoji: "\u{1F9E0}", delay: 14 },
    { label: "COPILOT", emoji: "\u{1F4BB}", delay: 20 },
    { label: "MIDJOURNEY", emoji: "\u{1F3A8}", delay: 26 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${pushIn * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost (adapts color) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost
          t="WORK"
          f={fl}
          s="gh3b"
          fs={400}
          x={-40}
          y={280}
          c={invP > 0.5 ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.04)"}
          fontFamily={inter}
        />
      </div>

      {/* Z1 — dots (adapt color) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c={invP > 0.5 ? "rgba(26,26,26,0.08)" : "rgba(244,240,234,0.08)"} sd="dt3b" />
      </div>

      {/* Z2 — circle mask with AI tool mockups */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - circleDiam / 2,
            top: 650 - circleDiam / 2,
            width: circleDiam,
            height: circleDiam,
            borderRadius: "50%",
            overflow: "hidden",
            backgroundColor: invP > 0.5 ? "rgba(26,26,26,0.92)" : "rgba(244,240,234,0.92)",
            boxShadow: "0 0 40px rgba(0,0,0,0.3)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: circleDiam * 0.7,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              alignItems: "center",
            }}
          >
            {aiTools.map((tool, i) => {
              const tP = sp(fl, tool.delay, FPS, SPRINGS.snappy);
              const tScale = interpolate(tP, [0, 1], [0.3, 1]);
              const tOp = interpolate(tP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
              const tY = interpolate(tP, [0, 1], [25, 0]);
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: invP > 0.5 ? "#ffffff" : "#f4f0ea",
                    borderRadius: 12,
                    padding: "12px 22px",
                    width: "85%",
                    transform: `scale(${tScale}) translateY(${tY}px)`,
                    transformOrigin: "center bottom",
                    opacity: tOp,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <span style={{ fontSize: 28 }}>{tool.emoji}</span>
                  <span
                    style={{
                      fontFamily: inter,
                      fontWeight: 900,
                      fontSize: 22,
                      color: TX_DARK,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {tool.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Z3 — text BASSE zone (color synced with bg — ITER-OH2) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <TextScramble
              text="lazy work"
              delay={16}
              duration={14}
              fontSize={140}
              fontWeight={900}
              fontFamily={inter}
              color={textColor}
              style={{ letterSpacing: "-0.02em", textAlign: "center" }}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1460, textAlign: "center" }}>
          <KineticLine
            words={[{ text: "will.", speed: 1, color: RED, bold: true }]}
            delay={22}
            fontSize={160}
            fontFamily={inter}
            baseColor={RED}
            style={{ letterSpacing: "-0.02em" }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center" }}>
          <Typewriter
            text="no tool fixes bad habits."
            delay={30}
            speed={1.2}
            fontSize={26}
            fontWeight={400}
            fontFamily={jetbrains}
            color={HUD_GRAY}
            style={{ textAlign: "center" }}
          />
        </div>
      </div>

      {/* Z4 — HUD + bokeh (adapt) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <HudLayer frame={fl} lightPhase={invP > 0.5} />
        <Bokeh f={fl} n={4} c={invP > 0.5 ? TX_DARK : CYAN} sd="bk3b" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — PAYOFF: Chat bubbles + cursor rain + CTA (f92–144)
//  DIFFERENT: cursors in S3 (not S1), chat bubbles as payoff (not shock)
//  Light phase bg maintained from S2 inversion
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Payoff: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // ITER-OH2: text exits faster than bg to preserve readability
  const exitOp = interpolate(fl, [dur - 8, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExitOp = interpolate(fl, [dur - 12, dur - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Camera: drop-in from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-60, 0]);

  const cam = useCam(frame, "c3cX", "c3cY", "c3cR");

  // Chat bubbles
  const bubbles = [
    { text: "I used AI for everything", color: CYAN, delay: 8 },
    { text: "Still got fired...", color: "#4488cc", delay: 16 },
    { text: "Turns out AI can't fix lazy", color: RED, delay: 24 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur}px)`,
        transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY + openY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="GRIND" f={fl} s="gh3c" fs={350} x={-60} y={250} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(26,26,26,0.08)" sd="dt3c" />
      </div>

      {/* Z2 — chat bubbles + cursors */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        {/* Chat bubbles — stacked vertically at y=300-600 */}
        {bubbles.map((b, i) => {
          const bP = sp(fl, b.delay, FPS, SPRINGS.snappy);
          const bScaleY = interpolate(bP, [0, 1], [0, 1]);
          const bOp = interpolate(bP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 140,
                top: 300 + i * 100,
                backgroundColor: b.color,
                borderRadius: 18,
                padding: "16px 28px",
                transform: `scaleY(${bScaleY})`,
                transformOrigin: "center bottom",
                opacity: bOp * textExitOp,
                boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
              }}
            >
              <span
                style={{
                  fontFamily: inter,
                  fontWeight: 700,
                  fontSize: 28,
                  color: "#ffffff",
                  whiteSpace: "nowrap",
                }}
              >
                {b.text}
              </span>
            </div>
          );
        })}

        {/* 4 cursors drifting down — DARK color for light bg */}
        {[0, 1, 2, 3].map((i) => {
          const cP = sp(fl, 4 + i * 6, FPS, SPRINGS.gentle);
          const cx = 600 + i * 100;
          const cy = 350 + i * 80 + fl * 1.5;
          const rot = -15 + i * 10;
          const sz = 80 + i * 7;
          const op = interpolate(cP, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ position: "absolute", left: cx, top: cy, opacity: op * textExitOp }}>
              <CursorArrow size={sz} rotation={rot} color={TX_DARK} />
            </div>
          );
        })}
      </div>

      {/* Z3 — text MÉDIANE zone (y=900-1100) — varied position! */}
      <div style={{ position: "absolute", inset: 0, opacity: textExitOp }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}>
          <div style={{ display: "inline-block" }}>
            <CharStagger
              text="DO THE WORK."
              delay={14}
              fontSize={150}
              fontWeight={900}
              fontFamily={inter}
              color={TX_DARK}
              from="bottom"
              springConfig={SPRINGS.slam}
              style={{ letterSpacing: "-0.02em" }}
            />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1080, textAlign: "center" }}>
          <SplitReveal
            text="AI is a tool, not a shortcut."
            delay={24}
            fontSize={40}
            fontWeight={400}
            fontFamily={inter}
            color={HUD_GRAY}
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 — HUD (light phase) + dark bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <HudLayer frame={fl} lightPhase />
        <Bokeh f={fl} n={3} c={TX_DARK} sd="bk3c" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  EFFORT COUNTER THREAD ELEMENT
// ═════════════════════════════════════════════════════════════════════════════
const EffortCounter: React.FC<{ frame: number }> = ({ frame }) => {
  let effort: number;
  if (frame < 48) {
    effort = Math.round(interpolate(frame, [4, 40], [12, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  } else if (frame < 96) {
    effort = Math.round(interpolate(frame, [48, 88], [12, 47], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  } else {
    effort = Math.round(interpolate(frame, [96, 136], [47, 99], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }

  // Color adapts: light for dark bg (S1), syncs during inversion (S2), dark for light bg (S3)
  const color = frame < 44
    ? TX_LIGHT
    : frame < 96
      ? interpolateColors(
          interpolate(frame, [50, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          [0, 1],
          [TX_LIGHT, TX_DARK],
        )
      : TX_DARK;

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
      <span style={{ fontFamily: jetbrains, fontWeight: 400, fontSize: 28, color, letterSpacing: "0.05em" }}>
        EFFORT: {effort}%
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterOH3LazyAi: React.FC = () => {
  const frame = useCurrentFrame();

  // LightLeak on "you." slam (S1 f10-22) and palette inversion (S2 f50-62)
  const llSlam = interpolate(frame, [10, 16, 22], [0, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llInvert = interpolate(frame, [50, 58, 66], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ScanLineFlash: S1 dark phase only
  const scanP = interpolate(frame, [4, 10, 40, 48], [0, 0.35, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden" }}>
      <Scene1Hook frame={frame} />
      <Scene2Build frame={frame} />
      <Scene3Payoff frame={frame} />

      <EffortCounter frame={frame} />

      <LightLeak progress={Math.max(llSlam, llInvert)} color={TX_LIGHT} />
      <ScanLineFlash progress={scanP} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
