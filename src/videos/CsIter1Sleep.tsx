/**
 * CsIter1Sleep — "Sleep destroys memory" (Clinical Scan template)
 * Iteration 1: Baseline quality test — 6s / 144 frames
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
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
import {
  CharStagger,
  SplitReveal,
  Typewriter,
  sp,
  SPRINGS,
} from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "400", "600", "700", "900"],
  subsets: ["latin"],
});
const interIt = loadInter("italic", {
  weights: ["400", "600", "700", "900"],
  subsets: ["latin"],
}).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#d8ece6";
const BG_ALT = "#e4f0ec";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const GRID_COLOR = "rgba(150,180,170,0.08)";
const BARCODE_COLOR = "#2a2a2a";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ──────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}X`, frame * 0.012, 0) * 5;
  const wY = noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4;
  const wR = noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.002;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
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

// ─── GRID BACKGROUND ────────────────────────────────────────────────────────
const GridOverlay: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: "15%",
      top: "10%",
      width: "70%",
      height: "80%",
      backgroundImage: `
        linear-gradient(${GRID_COLOR} 1px, transparent 1px),
        linear-gradient(90deg, ${GRID_COLOR} 1px, transparent 1px)
      `,
      backgroundSize: "40px 40px",
      pointerEvents: "none",
    }}
  />
);

// ─── FLOWING ENERGY CURVES ──────────────────────────────────────────────────
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {[0, 1, 2].map((i) => {
        const baseX = 300 + i * 250;
        const d = `M${baseX},0 C${baseX + Math.sin(i * 2) * 200},480 ${baseX - Math.sin(i * 2 + 1) * 200},960 ${baseX + Math.sin(i * 2 + 2) * 150},1920`;
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={ACCENT}
            strokeWidth={2}
            opacity={0.35}
            strokeDasharray="800 400"
            strokeDashoffset={-offset + i * 200}
          />
        );
      })}
    </svg>
  );
};

// ─── DASHED CIRCLE SCAN ─────────────────────────────────────────────────────
const DashedCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  frame: number;
  delay: number;
}> = ({ cx, cy, r, frame, delay }) => {
  const circumference = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circumference, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <svg
      width={r * 2 + 20}
      height={r * 2 + 20}
      style={{
        position: "absolute",
        left: cx - r - 10,
        top: cy - r - 10,
        pointerEvents: "none",
      }}
    >
      <circle
        cx={r + 10}
        cy={r + 10}
        r={r}
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth={3}
        strokeDasharray="12 8"
        strokeDashoffset={drawP}
      />
    </svg>
  );
};

// ─── MINT GLOW ──────────────────────────────────────────────────────────────
const MintGlow: React.FC<{
  cx: number;
  cy: number;
  r: number;
  frame: number;
  delay: number;
}> = ({ cx, cy, r, frame, delay }) => {
  const showP = interpolate(frame, [delay, delay + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulseScale = 1 + Math.sin(frame * 0.13) * 0.03;
  const pulseOp = 0.7 + Math.sin(frame * 0.13) * 0.15;

  return (
    <div
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
        opacity: showP * pulseOp,
        transform: `scale(${showP * pulseScale})`,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    />
  );
};

// ─── BRAIN PLACEHOLDER (grey 3D render placeholder) ─────────────────────────
const BrainHero: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  frame: number;
}> = ({ x, y, w, h, frame }) => {
  const breathe = Math.sin(frame * 0.06) * 3;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2 + breathe,
        width: w,
        height: h,
      }}
    >
      {/* Brain SVG silhouette */}
      <svg width={w} height={h} viewBox="0 0 500 500">
        <defs>
          <radialGradient id="brainGrad" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#a0a0a0" />
            <stop offset="100%" stopColor="#6a6a6a" />
          </radialGradient>
          <filter id="brainShadow">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="12"
              floodColor="rgba(0,0,0,0.2)"
            />
          </filter>
        </defs>
        {/* Brain shape - stylized */}
        <path
          d="M250 60 C320 60, 400 100, 420 180 C440 260, 420 320, 380 360 C360 380, 370 420, 350 440 C330 460, 280 460, 250 450 C220 460, 170 460, 150 440 C130 420, 140 380, 120 360 C80 320, 60 260, 80 180 C100 100, 180 60, 250 60Z"
          fill="url(#brainGrad)"
          filter="url(#brainShadow)"
        />
        {/* Sulci lines */}
        <path
          d="M250 80 C250 150, 200 200, 180 280"
          fill="none"
          stroke="#888"
          strokeWidth={2}
          opacity={0.5}
        />
        <path
          d="M280 100 C300 180, 350 220, 360 300"
          fill="none"
          stroke="#888"
          strokeWidth={2}
          opacity={0.5}
        />
        <path
          d="M200 120 C180 160, 130 200, 120 260"
          fill="none"
          stroke="#888"
          strokeWidth={2}
          opacity={0.4}
        />
        <path
          d="M310 140 C340 180, 380 240, 370 320"
          fill="none"
          stroke="#888"
          strokeWidth={1.5}
          opacity={0.4}
        />
        {/* Central fissure */}
        <path
          d="M250 70 L250 440"
          fill="none"
          stroke="#7a7a7a"
          strokeWidth={2}
          opacity={0.6}
          strokeDasharray="8 6"
        />
      </svg>
    </div>
  );
};

// ─── BARCODE CHROME ─────────────────────────────────────────────────────────
const Barcode: React.FC<{
  corner: "top-left" | "bottom-right";
}> = ({ corner }) => {
  const style: React.CSSProperties =
    corner === "top-left"
      ? { position: "absolute", left: 60, top: 60 }
      : { position: "absolute", right: 60, bottom: 120 };

  return (
    <div style={style}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect
            key={i}
            x={i * 4}
            y={0}
            width={i % 3 === 0 ? 3 : 1.5}
            height={35}
            fill={BARCODE_COLOR}
            opacity={0.7}
          />
        ))}
      </svg>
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

  // Camera open spring (BIBLE: ALWAYS)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit (BIBLE: ALWAYS)
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.97]);

  const cam = useCamera(frame, "c1");

  // Zoom push
  const zoom = interpolate(fl, [0, END - START], [1.0, 1.05], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Brain slide from right
  const brainSlide = sp(fl, 2, FPS, SPRINGS.gentle);
  const brainX = interpolate(brainSlide, [0, 1], [900, 650]);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * zoom * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost
          t="SLEEP"
          f={fl}
          s="cs1g"
          fs={320}
          x={-60}
          y={350}
          c="rgba(46,232,165,0.04)"
          fontFamily={interIt}
        />
        <GridOverlay />
      </div>

      {/* Z1 — flowing curves */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={12} c="rgba(46,232,165,0.08)" sd="cs1d" />
      </div>

      {/* Z2 — brain hero */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: pxTransform(2, cam, ""),
        }}
      >
        <BrainHero x={brainX} y={500} w={600} h={600} frame={fl} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 720 }}>
          <SplitReveal
            text="your"
            delay={6}
            fontSize={36}
            fontWeight={600}
            fontFamily={interIt}
            color={TX}
            springConfig={SPRINGS.snappy}
            style={{ fontStyle: "italic" }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 770 }}>
          <ChromaticAberration
            intensity={interpolate(
              sp(fl, 8, FPS, SPRINGS.elastic),
              [0, 0.5, 1],
              [0, 1.2, 0],
            )}
          >
            <CharStagger
              text="Brain"
              delay={8}
              fontSize={120}
              fontWeight={900}
              fontFamily={interIt}
              color={TX}
              from="bottom"
              springConfig={SPRINGS.elastic}
              style={{ fontStyle: "italic" }}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — bokeh foreground */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="cs1b" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Scan: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 100;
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

  const cam = useCamera(frame, "c2");

  // Brain positioned right
  const brainX = 720;
  const brainY = 500;

  // Dashed circle position on brain
  const circleX = brainX - 60;
  const circleY = brainY - 30;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost
          t="MEMORY"
          f={fl}
          s="cs2g"
          fs={280}
          x={-40}
          y={400}
          c="rgba(46,232,165,0.04)"
          fontFamily={interIt}
        />
        <GridOverlay />
      </div>

      {/* Z1 — curves + dots */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={10} c="rgba(46,232,165,0.06)" sd="cs2d" />
      </div>

      {/* Z2 — brain + glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: pxTransform(2, cam, ""),
        }}
      >
        <MintGlow cx={circleX} cy={circleY} r={95} frame={fl} delay={6} />
        <BrainHero x={brainX} y={brainY} w={580} h={580} frame={fl} />
      </div>

      {/* Dashed circle (Z4) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: pxTransform(2, cam, ""),
        }}
      >
        <DashedCircle cx={circleX} cy={circleY} r={100} frame={fl} delay={4} />
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Concept label */}
        <div style={{ position: "absolute", left: 180, top: 550 }}>
          <SplitReveal
            text="without sleep"
            delay={4}
            fontSize={48}
            fontWeight={700}
            fontFamily={interIt}
            color={ACCENT}
            springConfig={SPRINGS.snappy}
            style={{ fontStyle: "italic" }}
          />
        </div>

        {/* Staggered bullets */}
        {[
          { text: "> memory fades", delay: 14 },
          { text: "> focus breaks", delay: 31 },
          { text: "> neurons disconnect", delay: 48 },
        ].map((bullet, i) => (
          <div
            key={i}
            style={{ position: "absolute", left: 180, top: 650 + i * 55 }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <span
                style={{
                  fontFamily: interIt,
                  fontSize: 28,
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: ACCENT,
                  opacity: interpolate(
                    sp(frame - START, bullet.delay, FPS, SPRINGS.snappy),
                    [0, 0.3],
                    [0, 1],
                    { extrapolateRight: "clamp" },
                  ),
                }}
              >
                {">"}
              </span>
              <CharStagger
                text={bullet.text.slice(2)}
                delay={bullet.delay}
                charGap={1}
                fontSize={28}
                fontWeight={400}
                fontFamily={interIt}
                color={TX}
                from="left"
                springConfig={SPRINGS.snappy}
                style={{ fontStyle: "italic" }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={ACCENT} sd="cs2b" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Close: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 8]);

  const cam = useCamera(frame, "c3");

  const zoom = interpolate(fl, [0, END - START], [1.0, 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost
          t="REST"
          f={fl}
          s="cs3g"
          fs={350}
          x={-60}
          y={300}
          c="rgba(46,232,165,0.04)"
          fontFamily={interIt}
        />
        <GridOverlay />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FlowingCurves frame={fl} />
        <Dots f={fl} n={10} c="rgba(46,232,165,0.06)" sd="cs3d" />
      </div>

      {/* Z2 — brain centered */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: pxTransform(2, cam, ""),
        }}
      >
        <BrainHero x={540} y={500} w={650} h={650} frame={fl} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <ChromaticAberration
            intensity={interpolate(
              sp(fl, 6, FPS, SPRINGS.elastic),
              [0, 0.5, 1],
              [0, 1.5, 0],
            )}
          >
            <CharStagger
              text="sleep"
              delay={6}
              fontSize={120}
              fontWeight={900}
              fontFamily={interIt}
              color={ACCENT}
              from="bottom"
              springConfig={SPRINGS.elastic}
              style={{ fontStyle: "italic" }}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 180, top: 1490 }}>
          <Typewriter
            text="protects your mind."
            delay={14}
            speed={1.5}
            fontSize={28}
            fontWeight={400}
            fontFamily={interIt}
            color={TX}
            cursorColor={ACCENT}
            style={{ fontStyle: "italic" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="cs3b" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CsIter1Sleep: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Scan frame={frame} />
      <Scene3Close frame={frame} />

      {/* Thread elements — persistent UI chrome */}
      <div style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
        {/* Logo mark */}
        <div
          style={{
            position: "absolute",
            left: 756,
            top: 154,
            fontFamily: playfairIt,
            fontSize: 40,
            fontWeight: 400,
            fontStyle: "italic",
            color: ACCENT,
          }}
        >
          EM
        </div>

        {/* Watermark */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 1770,
            transform: "translateX(-50%)",
            fontFamily: playfairIt,
            fontSize: 24,
            fontWeight: 400,
            fontStyle: "italic",
            color: ACCENT,
            opacity: 0.7,
          }}
        >
          editmastery
        </div>

        {/* Barcode */}
        <Barcode corner={frame < 44 ? "bottom-right" : "top-left"} />
      </div>

      {/* Global effects stack (BIBLE: ALWAYS) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], {
          extrapolateRight: "clamp",
        })}
        color={ACCENT}
      />
      <ScanLineFlash
        progress={interpolate(frame, [42, 48], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [94, 100], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(180,200,190,0.4)" />
    </AbsoluteFill>
  );
};
