/**
 * IterOH1ColdDms — "Stop sending cold DMs"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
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

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const PINK = "#cc4488";
const HUD_GRAY = "#555555";
const SUBTLE_DARK = "rgba(10,10,15,0.6)";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ──────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("camX", frame * 0.012, 0) * 10,
  wY: noise2D("camY", frame * 0.01, 0.5) * 7,
  wR: noise2D("camR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  return { x: camX * (factors[z] ?? 0), y: camY * (factors[z] ?? 0) };
};

const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};

const pxTransform = (
  z: number,
  cam: { wX: number; wY: number },
  extra: string,
) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── CURSOR ARROW SVG ───────────────────────────────────────────────────────
const CursorArrow: React.FC<{ size: number; rotation: number }> = ({
  size,
  rotation,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="white"
    style={{ transform: `rotate(${rotation}deg)` }}
  >
    <path d="M5 3l14 9-6 2-4 7-1-8-6-2z" />
  </svg>
);

// ─── HUD OVERLAY ────────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 0.1 + Math.sin(frame * 0.06) * 0.02;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      {/* Corner brackets top-left */}
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{ position: "absolute", left: 40, top: 40 }}
      >
        <path
          d="M5 40 L5 5 L40 5"
          fill="none"
          stroke={HUD_GRAY}
          strokeWidth={2}
        />
        <path
          d="M80 5 L115 5 L115 40"
          fill="none"
          stroke={HUD_GRAY}
          strokeWidth={2}
        />
      </svg>
      {/* Hatching top-right */}
      <svg
        width={80}
        height={160}
        viewBox="0 0 80 160"
        style={{ position: "absolute", right: 60, top: 60 }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1={0}
            y1={i * 20}
            x2={80}
            y2={i * 20 + 10}
            stroke={HUD_GRAY}
            strokeWidth={1}
            opacity={0.5}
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
        0x4F55 OUTREACH::NULL
      </div>
      {/* Corner brackets bottom-right */}
      <svg
        width={120}
        height={120}
        viewBox="0 0 120 120"
        style={{ position: "absolute", right: 40, bottom: 40 }}
      >
        <path
          d="M80 115 L115 115 L115 80"
          fill="none"
          stroke={HUD_GRAY}
          strokeWidth={2}
        />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — SURVEILLANCE HOOK (f0–48)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open: zoom 1.15→1, blur 8→0
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  // Camera exit: accelerate f42-48
  const exitP = interpolate(fl, [42, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame);

  // "cold DMs" slam spring
  const slamP = sp(fl, 12, FPS, SPRINGS.slam);
  const slamScale = interpolate(slamP, [0, 0.6, 1], [0, 1.05, 1]);
  const slamOp = interpolate(slamP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const slamBlur = interpolate(slamP, [0, 1], [12, 0], { extrapolateRight: "clamp" });

  // Chromatic aberration on "DMs"
  const chromaI = interpolate(fl, [12, 18, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — warm amber bokeh */}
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
        <Ghost t="DMS" f={fl} s="gh1" fs={350} x={-60} y={300} c="rgba(244,240,234,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(244,240,234,0.08)" sd="dt1" />
      </div>

      {/* Z2 — 5 cursor arrows drifting down */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const curP = sp(fl, 4 + i * 6, FPS, SPRINGS.gentle);
          const cx = 180 + i * 160;
          const cy = 300 + i * 80 + fl * 1.5;
          const rot = -15 + i * 10;
          const op = interpolate(curP, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" });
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
              <CursorArrow size={36} rotation={rot} />
            </div>
          );
        })}
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "sending" */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center" }}>
          <SplitReveal
            text="sending"
            delay={6}
            fontSize={56}
            fontWeight={400}
            fontFamily={inter}
            color="#a0a0a0"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* "cold DMs" — slam */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 790,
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
              cold DMs
            </span>
          </ChromaticAberration>
        </div>
        {/* "every. single. day." — opacity stagger */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 980, textAlign: "center" }}>
          {["every.", "single.", "day."].map((word, i) => {
            const wOp = interpolate(fl, [20 + i * 4, 24 + i * 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <span
                key={i}
                style={{
                  fontFamily: inter,
                  fontWeight: 400,
                  fontSize: 42,
                  color: "#a0a0a0",
                  opacity: wOp,
                  marginRight: 16,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Z4 — HUD overlay + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={5} c={CYAN} sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DEATH VERDICT (f44–96)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Verdict: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open: lateral slide + blur
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0]);
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  // Slow push-in 1.0→1.04
  const pushIn = interpolate(fl, [0, END - START], [1, 1.04], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Camera exit: f90-96 (relative: f46-52)
  const exitP = interpolate(fl, [46, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  // Red swoosh draw-on: starts at f50 global = fl 6, 20 frames
  const swooshP = interpolate(fl, [6, 26], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const swooshLen = 800;

  // Chromatic on "dead"
  const chromaD = interpolate(fl, [16, 22, 36], [0, 1.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * pushIn * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost t="DEAD" f={fl} s="gh2" fs={400} x={-40} y={350} c="rgba(224,68,40,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — red swoosh S-curve */}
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
          />
        </svg>
        <Dots f={fl} n={8} c="rgba(224,68,40,0.1)" sd="dt2" />
      </div>

      {/* Z2 — frozen cursors from S1 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 350 + i * 250,
              top: 500 + i * 150,
              opacity: 0.4,
            }}
          >
            <CursorArrow size={32} rotation={-10 + i * 20} />
          </div>
        ))}
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "they" */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center" }}>
          <SplitReveal
            text="they"
            delay={10}
            fontSize={52}
            fontWeight={400}
            fontFamily={inter}
            color="#a0a0a0"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* "are dead." — TextScramble */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaD}>
            <TextScramble
              text="are dead."
              delay={16}
              duration={14}
              fontSize={140}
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
        {/* "zero replies. zero leads." — Typewriter */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center" }}>
          <Typewriter
            text="zero replies. zero leads."
            delay={28}
            speed={1.2}
            fontSize={28}
            fontWeight={400}
            fontFamily={jetbrains}
            color={HUD_GRAY}
            style={{ textAlign: "center" }}
          />
        </div>
      </div>

      {/* Z4 — HUD + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={4} c={RED} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — PALETTE INVERSION + CHAT BUBBLES (f92–144)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Inversion: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Background interpolation: dark → light over 12f starting f96 (fl=4)
  const bgP = interpolate(fl, [4, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgR = interpolate(bgP, [0, 1], [10, 244]);
  const bgG = interpolate(bgP, [0, 1], [10, 240]);
  const bgB = interpolate(bgP, [0, 1], [15, 234]);
  const bgColor = `rgb(${Math.round(bgR)},${Math.round(bgG)},${Math.round(bgB)})`;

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

  const cam = useCamera(frame);

  // Circle mask portal: elastic spring at fl=6 (f98)
  const circleP = sp(fl, 6, FPS, SPRINGS.elastic);
  const circleDiam = interpolate(circleP, [0, 1], [0, 594]);

  // Chat bubbles inside circle, scaleY stagger starting fl=16 (f108)
  const bubbles = [
    { text: "hey, saw your profile 👋", color: CYAN, delay: 16 },
    { text: "want to make $10k/mo?", color: "#4488cc", delay: 24 },
    { text: "just need 5 mins of your time", color: CYAN, delay: 32 },
  ];

  // "Seen ✓✓" at fl=38 (f130)
  const seenOp = interpolate(fl, [38, 41], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="STOP"
          f={fl}
          s="gh3"
          fs={350}
          x={-60}
          y={300}
          c={bgP > 0.5 ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.03)"}
          fontFamily={inter}
        />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots
          f={fl}
          n={8}
          c={bgP > 0.5 ? "rgba(26,26,26,0.08)" : "rgba(244,240,234,0.08)"}
          sd="dt3"
        />
      </div>

      {/* Z2 — circle mask portal with chat bubbles */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - circleDiam / 2,
            top: 750 - circleDiam / 2,
            width: circleDiam,
            height: circleDiam,
            borderRadius: "50%",
            overflow: "hidden",
            backgroundColor: "rgba(10,10,15,0.85)",
          }}
        >
          {/* Chat bubbles inside */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: circleDiam * 0.75,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "flex-start",
            }}
          >
            {bubbles.map((b, i) => {
              const bP = sp(fl, b.delay, FPS, SPRINGS.snappy);
              const bScaleY = interpolate(bP, [0, 1], [0, 1]);
              const bOp = interpolate(bP, [0, 0.2], [0, 1], {
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: b.color,
                    borderRadius: 18,
                    padding: "10px 18px",
                    maxWidth: "85%",
                    transform: `scaleY(${bScaleY})`,
                    transformOrigin: "bottom center",
                    opacity: bOp,
                  }}
                >
                  <span
                    style={{
                      fontFamily: inter,
                      fontWeight: 400,
                      fontSize: 18,
                      color: "#ffffff",
                    }}
                  >
                    {b.text}
                  </span>
                </div>
              );
            })}
            {/* "Seen ✓✓" */}
            <div
              style={{
                alignSelf: "flex-end",
                opacity: seenOp,
                fontFamily: inter,
                fontSize: 14,
                color: "#a0a0a0",
              }}
            >
              Seen ✓✓
            </div>
          </div>
        </div>
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "STOP." — CharStagger */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center" }}>
          <div style={{ display: "inline-block" }}>
            <CharStagger
              text="STOP."
              delay={20}
              fontSize={180}
              fontWeight={900}
              fontFamily={inter}
              color="#1a1a1a"
              from="bottom"
              springConfig={SPRINGS.slam}
              style={{ letterSpacing: "-0.02em" }}
            />
          </div>
        </div>
        {/* "this doesn't work." — SplitReveal */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}>
          <SplitReveal
            text="this doesn't work."
            delay={30}
            fontSize={48}
            fontWeight={400}
            fontFamily={inter}
            color={HUD_GRAY}
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={bgP > 0.5 ? "#1a1a1a" : CYAN} sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MESSAGE COUNTER THREAD ELEMENT
// ═════════════════════════════════════════════════════════════════════════════
const MessageCounter: React.FC<{ frame: number }> = ({ frame }) => {
  // Sent count rolls up across scenes
  let sent: number;
  if (frame < 48) {
    sent = Math.round(
      interpolate(frame, [0, 48], [0, 47], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      }),
    );
  } else if (frame < 96) {
    sent = Math.round(
      interpolate(frame, [48, 96], [47, 200], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      }),
    );
  } else {
    sent = 200;
  }

  // Text color adapts: light on dark bg, dark on light bg (S3)
  const textColor =
    frame >= 108
      ? interpolate(frame, [108, 120], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const r = Math.round(interpolate(textColor, [0, 1], [244, 26]));
  const g = Math.round(interpolate(textColor, [0, 1], [240, 26]));
  const b = Math.round(interpolate(textColor, [0, 1], [234, 26]));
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
        SENT: {sent} | REPLIES: 0
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterOH1ColdDms: React.FC = () => {
  const frame = useCurrentFrame();

  // LightLeak on slam (S1 f12-24) and palette inversion (S3 f96-108)
  const llSlam = interpolate(frame, [12, 20, 28], [0, 0.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const llInvert = interpolate(frame, [96, 104, 112], [0, 0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ScanLineFlash active during S2
  const scanP = interpolate(frame, [50, 56, 90, 96], [0, 0.4, 0.4, 0], {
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
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Verdict frame={frame} />
      <Scene3Inversion frame={frame} />

      {/* Thread element: message counter */}
      <MessageCounter frame={frame} />

      {/* Global effects stack */}
      <LightLeak progress={Math.max(llSlam, llInvert)} color={TX_LIGHT} />
      <ScanLineFlash progress={scanP} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
