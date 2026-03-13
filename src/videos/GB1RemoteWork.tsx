/**
 * GB1RemoteWork — "Remote work didn't kill offices" (Grid Burst template)
 * Iteration 1: Baseline quality test for grid-burst design
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Img,
  staticFile,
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
import { sp, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (grid-burst) ──────────────────────────────────────────────────
const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const ACCENT = "#e8192c";
const TX_DARK = "#2d2d2d";
const TX_LIGHT = "#6b6560";
const TX_ON_DARK = "#f4f0ea";
const GRID_LINE = "#e8e4e0";
const GRID_LINE_INV = "#7a1525";
const SUBTLE_WARM = "rgba(139,26,43,0.3)";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ─────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ──────────────────────────────────────────────────────
const PARALLAX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3];
const parallax = (z: number, camX: number, camY: number) => {
  const f = PARALLAX_FACTORS[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── GRID BACKGROUND ───────────────────────────────────────────────────────
const GridBackground: React.FC<{ inverted?: boolean }> = ({ inverted = false }) => {
  const lineColor = inverted ? GRID_LINE_INV : GRID_LINE;
  const bgColor = inverted ? BG_ALT : BG;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: bgColor,
        backgroundImage: `repeating-linear-gradient(${lineColor} 0 1px, transparent 1px 90px),
                          repeating-linear-gradient(90deg, ${lineColor} 0 1px, transparent 1px 90px)`,
        backgroundSize: "90px 90px",
      }}
    />
  );
};

// ─── DIAGONAL LIGHT OVERLAY ────────────────────────────────────────────────
const DiagonalLight: React.FC<{ frame: number; duration: number; inverted?: boolean }> = ({
  frame,
  duration,
  inverted = false,
}) => {
  const drift = interpolate(frame, [0, duration], [0, 15]);
  const baseOpacity = inverted ? 0.08 : 0.15;
  return (
    <div
      style={{
        position: "absolute",
        inset: -40,
        background: `linear-gradient(135deg,
          transparent 20%, rgba(255,255,255,${baseOpacity}) 25%,
          rgba(255,255,255,${baseOpacity}) 35%, transparent 40%,
          transparent 55%, rgba(255,255,255,${baseOpacity * 0.8}) 60%,
          rgba(255,255,255,${baseOpacity * 0.8}) 68%, transparent 73%)`,
        filter: "blur(12px)",
        transform: `translateX(${drift}px)`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── STAR BURST SHAPE ──────────────────────────────────────────────────────
const StarBurst: React.FC<{
  frame: number;
  delay: number;
  size: number;
  color: string;
  position: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}> = ({ frame, delay, size, color, position }) => {
  const scaleP = sp(frame, delay, FPS, { stiffness: 200, damping: 8, mass: 0.6 });
  const scale = interpolate(scaleP, [0, 1], [0, 1]);
  const rotation = Math.sin(frame * 0.03) * 2;

  const posStyle: React.CSSProperties = {};
  if (position.includes("top")) posStyle.top = -size * 0.4;
  if (position.includes("bottom")) posStyle.bottom = -size * 0.4;
  if (position.includes("right")) posStyle.right = -size * 0.4;
  if (position.includes("left")) posStyle.left = -size * 0.4;

  // 8-pointed irregular star via clip-path
  const clipPath = `polygon(
    50% 0%, 62% 28%, 100% 18%, 72% 45%,
    95% 75%, 60% 62%, 50% 100%, 40% 62%,
    5% 75%, 28% 45%, 0% 18%, 38% 28%
  )`;

  return (
    <div
      style={{
        position: "absolute",
        ...posStyle,
        width: size,
        height: size,
        backgroundColor: color,
        clipPath,
        transform: `scale(${scale}) rotate(${rotation}deg)`,
        transformOrigin: "center center",
      }}
    />
  );
};

// ─── CURVED S-LINE ─────────────────────────────────────────────────────────
const CurvedSLine: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const totalLength = 1200;

  return (
    <svg
      width={200}
      height={1400}
      viewBox="0 0 200 1400"
      style={{ position: "absolute", right: 120, top: 100 }}
    >
      <path
        d="M100 50 C150 200, 50 400, 100 600 C150 800, 50 1000, 100 1200"
        fill="none"
        stroke="#c0bbb5"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray={totalLength}
        strokeDashoffset={totalLength * (1 - drawP)}
      />
    </svg>
  );
};

// ─── STAIRCASE TEXT REVEAL ─────────────────────────────────────────────────
const StaircaseText: React.FC<{
  lines: Array<{
    text: string;
    size: number;
    weight: number;
    color: string;
    isAccent?: boolean;
  }>;
  frame: number;
  baseLeft: number;
  baseTop: number;
  indentStep?: number;
}> = ({ lines, frame, baseLeft, baseTop, indentStep = 50 }) => {
  return (
    <div style={{ position: "absolute", left: baseLeft, top: baseTop }}>
      {lines.map((line, i) => {
        const lineDelay = i * 7;
        const opacity = interpolate(frame - lineDelay, [0, 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const translateY = interpolate(frame - lineDelay, [0, 6], [20, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const marginLeft = i * indentStep;

        const textElement = (
          <div
            key={i}
            style={{
              fontFamily: playfair,
              fontSize: line.size,
              fontWeight: line.weight,
              fontStyle: "italic",
              color: line.color,
              opacity,
              transform: `translateY(${translateY}px)`,
              marginLeft,
              lineHeight: 1.05,
              letterSpacing: line.size > 80 ? "-0.02em" : "-0.01em",
            }}
          >
            {line.text}
          </div>
        );

        // BIBLE: ChromaticAberration on accent words
        if (line.isAccent && opacity > 0.5) {
          return (
            <ChromaticAberration key={i} intensity={opacity * 1.2}>
              {textElement}
            </ChromaticAberration>
          );
        }

        return textElement;
      })}
    </div>
  );
};

// ─── WHITE FLASH TRANSITION ────────────────────────────────────────────────
const WhiteFlash: React.FC<{ frame: number; center: number }> = ({ frame, center }) => {
  const op = interpolate(frame, [center - 4, center, center + 4], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#ffffff", opacity: op, pointerEvents: "none", zIndex: 50 }}
    />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: "Remote work didn't kill offices."
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open spring (BIBLE: ALWAYS)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit (BIBLE: ALWAYS)
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s1");

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Deep background */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <GridBackground />
        <Ghost t="REMOTE" f={fl} s="gb1gh1" fs={350} x={-60} y={300} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Diagonal light + decorative */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} duration={END - START} />
        <Dots f={fl} n={8} c="rgba(168,25,46,0.06)" sd="gb1dt1" />
      </div>

      {/* Z2 — Star burst */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={2} size={400} color={PRIMARY} position="top-right" />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <StaircaseText
          frame={fl}
          baseLeft={180}
          baseTop={320}
          lines={[
            { text: "Remote work", size: 96, weight: 800, color: PRIMARY },
            { text: "didn't kill", size: 72, weight: 500, color: TX_DARK },
            { text: "offices.", size: 120, weight: 800, color: TX_DARK, isAccent: true },
          ]}
        />
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(168,25,46,0.15)" sd="gb1bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inversion: "It killed the commute."
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Inversion: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 48;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open (BIBLE: ALWAYS)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "s2");

  // Emphasis shake on "the commute."
  const shakeActive = fl > 10 && fl < 20;
  const shakeX = shakeActive ? Math.sin(fl * 1.5) * 3.5 : 0;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Inverted grid */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <GridBackground inverted />
        <Ghost t="KILLED" f={fl} s="gb1gh2" fs={300} x={50} y={400} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 — Light overlay */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} duration={END - START} inverted />
        <Dots f={fl} n={6} c="rgba(244,240,234,0.06)" sd="gb1dt2" />
      </div>

      {/* Z2 — Star bursts (cream on inverted) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={0} size={350} color={TX_ON_DARK} position="top-left" />
        <StarBurst frame={fl} delay={3} size={300} color={TX_ON_DARK} position="bottom-right" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 700 }}>
          <div
            style={{
              fontFamily: playfair,
              fontSize: 78,
              fontWeight: 700,
              fontStyle: "italic",
              color: TX_ON_DARK,
              opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            It killed
          </div>
          <ChromaticAberration intensity={fl > 7 ? 1.5 : 0}>
            <div
              style={{
                fontFamily: playfair,
                fontSize: 108,
                fontWeight: 800,
                fontStyle: "italic",
                color: TX_ON_DARK,
                marginLeft: 60,
                opacity: interpolate(fl - 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(fl - 7, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px) translateX(${shakeX}px)`,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              the commute.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(244,240,234,0.1)" sd="gb1bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Conclusion: "And nobody wants it back."
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Conclusion: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  // Fade out exit
  const fadeOut = interpolate(fl, [END - START - 12, END - START], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "s3");

  // "back." scale punch
  const backDelay = 14;
  const backPunchP = sp(fl, backDelay, FPS, SPRINGS.elastic);
  const backScale = interpolate(backPunchP, [0, 0.5, 1], [2.2, 1.05, 1]);
  const backBlur = interpolate(backPunchP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const backOp = interpolate(backPunchP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        opacity: fadeOut,
      }}
    >
      {/* Z0 — Grid background */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <GridBackground />
        <Ghost t="NOBODY" f={fl} s="gb1gh3" fs={300} x={-40} y={500} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Light + S-line */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} duration={END - START} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={8} c="rgba(168,25,46,0.06)" sd="gb1dt3" />
      </div>

      {/* Z2 — Star burst */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={2} size={380} color={TX_DARK} position="bottom-left" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 400 }}>
          {/* Line 1 */}
          <div
            style={{
              fontFamily: playfair,
              fontSize: 72,
              fontWeight: 500,
              fontStyle: "italic",
              color: TX_LIGHT,
              opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              lineHeight: 1.05,
              letterSpacing: "-0.01em",
            }}
          >
            And nobody
          </div>
          {/* Line 2 */}
          <div
            style={{
              fontFamily: playfair,
              fontSize: 84,
              fontWeight: 700,
              fontStyle: "italic",
              color: TX_DARK,
              marginLeft: 50,
              opacity: interpolate(fl - 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(fl - 7, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            wants it
          </div>
          {/* Line 3 — "back." with scale punch */}
          <ChromaticAberration intensity={backOp * 1.5}>
            <div
              style={{
                fontFamily: playfair,
                fontSize: 132,
                fontWeight: 800,
                fontStyle: "italic",
                color: PRIMARY,
                marginLeft: 100,
                opacity: backOp,
                transform: `scale(${backScale})`,
                transformOrigin: "left center",
                filter: `blur(${backBlur}px)`,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              back.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(168,25,46,0.12)" sd="gb1bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GB1RemoteWork: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Inversion frame={frame} />
      <Scene3Conclusion frame={frame} />

      {/* White flash transitions */}
      <WhiteFlash frame={frame} center={48} />
      <WhiteFlash frame={frame} center={96} />

      {/* Global effects stack (BIBLE: ALWAYS) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })}
        color={PRIMARY}
      />
      <LightLeak
        progress={interpolate(frame, [96, 110, 130], [0, 0.25, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color={PRIMARY}
      />
      <ScanLineFlash
        progress={interpolate(frame, [44, 52], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [92, 100], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={30} color="rgba(45,45,45,0.25)" />
    </AbsoluteFill>
  );
};
