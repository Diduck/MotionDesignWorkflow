/**
 * MBLoop1Remote — Why Remote Work Fails (Mono Blob template)
 * Iteration Loop 1: Baseline quality test for mono-blob design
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
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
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
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: outfit } = loadOutfit("normal", {
  weights: ["300", "400", "800"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE (mono-blob: strictly monochrome) ───────────────────────────────
const BG = "#f2f2f2";
const TX_PRIMARY = "#1a1a1a";
const TX_SECONDARY = "#888888";
const TX_TERTIARY = "#b0b0b0";
const BLOB_FILL = "#0a0a0a";
const GRID_DOTS = "#c8c8c8";
const GRID_LINES = "#e0e0e0";

// ─── SPRING CONFIGS (from mono-blob template) ──────────────────────────────
const MONO_SPRINGS: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
};

const FPS = 24;

// ─── CAMERA WANDER (BIBLE RULE: ALWAYS) ─────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}X`, frame * 0.012, 0) * 5;
  const wY = noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4;
  const wR = noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.2;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.002;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

// ─── ORGANIC BLOB SVG ───────────────────────────────────────────────────────
const OrganicBlob: React.FC<{
  size: number;
  frame: number;
  seed: string;
  blur?: number;
}> = ({ size, frame, seed, blur = 20 }) => {
  // Animate blob shape slightly with noise
  const d1 = noise2D(`${seed}a`, frame * 0.015, 0) * 15;
  const d2 = noise2D(`${seed}b`, frame * 0.012, 1) * 12;
  const d3 = noise2D(`${seed}c`, frame * 0.018, 2) * 18;
  const r = size / 2;

  const path = `
    M ${r + d1} ${r * 0.2}
    C ${r * 1.6 + d2} ${r * 0.1}, ${r * 2 + d3} ${r * 0.6}, ${r * 1.8 + d1} ${r * 1.1}
    C ${r * 2 + d2} ${r * 1.5}, ${r * 1.7 + d3} ${r * 2}, ${r * 1.1} ${r * 1.9 + d1}
    C ${r * 0.5 + d2} ${r * 2 + d3}, ${r * 0.1} ${r * 1.6}, ${r * 0.15 + d3} ${r * 1.1}
    C ${r * 0.05} ${r * 0.6 + d1}, ${r * 0.4 + d2} ${r * 0.15}, ${r + d1} ${r * 0.2}
    Z
  `;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={path} fill={BLOB_FILL} filter={`blur(${blur}px)`} />
    </svg>
  );
};

// ─── DOT GRID CIRCLE ────────────────────────────────────────────────────────
const DotGridCircle: React.FC<{
  diameter: number;
  opacity: number;
}> = ({ diameter, opacity }) => {
  const r = diameter / 2;
  const spacing = 12;
  const dots: React.ReactNode[] = [];
  for (let x = -r; x <= r; x += spacing) {
    for (let y = -r; y <= r; y += spacing) {
      if (x * x + y * y <= r * r) {
        dots.push(
          <circle
            key={`${x}-${y}`}
            cx={r + x}
            cy={r + y}
            r={3}
            fill={GRID_DOTS}
          />
        );
      }
    }
  }
  return (
    <svg
      width={diameter}
      height={diameter}
      style={{ opacity, position: "absolute" }}
    >
      {dots}
    </svg>
  );
};

// ─── FINE LINE GRID ─────────────────────────────────────────────────────────
const FineLineGrid: React.FC<{
  width: number;
  height: number;
  opacity: number;
}> = ({ width, height, opacity }) => {
  const spacing = 20;
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= width; x += spacing) {
    lines.push(
      <line
        key={`v${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={height}
        stroke={GRID_LINES}
        strokeWidth={0.5}
      />
    );
  }
  for (let y = 0; y <= height; y += spacing) {
    lines.push(
      <line
        key={`h${y}`}
        x1={0}
        y1={y}
        x2={width}
        y2={y}
        stroke={GRID_LINES}
        strokeWidth={0.5}
      />
    );
  }
  return (
    <svg
      width={width}
      height={height}
      style={{ opacity, position: "absolute" }}
    >
      {lines}
    </svg>
  );
};

// ─── DASHED SELECTION BOX ───────────────────────────────────────────────────
const DashedBox: React.FC<{
  width: number;
  height: number;
  frame: number;
  delay: number;
}> = ({ width, height, frame, delay }) => {
  const drawProgress = sp(frame, delay, FPS, MONO_SPRINGS.elastic);
  const perimeter = 2 * (width + height);
  const dashOffset = interpolate(drawProgress, [0, 1], [perimeter, 0]);

  // Cursor arrow
  const cursorP = sp(frame, delay + 12, FPS, MONO_SPRINGS.elastic);
  const cursorScale = interpolate(cursorP, [0, 1], [0, 1]);
  const cursorOpacity = interpolate(cursorP, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <rect
          x={1}
          y={1}
          width={width - 2}
          height={height - 2}
          fill="none"
          stroke={TX_PRIMARY}
          strokeWidth={2}
          strokeDasharray="8 6"
          strokeDashoffset={dashOffset}
        />
      </svg>
      {/* Cursor arrow */}
      <svg
        width={16}
        height={22}
        viewBox="0 0 12 20"
        style={{
          position: "absolute",
          right: -8,
          bottom: -11,
          transform: `scale(${cursorScale})`,
          opacity: cursorOpacity,
          transformOrigin: "center center",
        }}
      >
        <path
          d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z"
          fill={TX_PRIMARY}
        />
      </svg>
    </div>
  );
};

// ─── BEZIER CURVE STROKE ────────────────────────────────────────────────────
const BezierCurve: React.FC<{
  frame: number;
  delay: number;
  y1: number;
  y2: number;
  seed: string;
}> = ({ frame, delay, y1, y2, seed }) => {
  const drawP = sp(frame, delay, FPS, MONO_SPRINGS.heavy);
  const pathLength = 1400;
  const dashOffset = interpolate(drawP, [0, 1], [pathLength, 0]);

  const cy1 = y1 + noise2D(`${seed}cy1`, 0.1, 0) * 100;
  const cy2 = y2 + noise2D(`${seed}cy2`, 0.2, 0) * 80;

  return (
    <svg
      width={1080}
      height={400}
      style={{ position: "absolute", left: 0 }}
    >
      <path
        d={`M 0 ${y1} C 300 ${cy1}, 780 ${cy2}, 1080 ${y2}`}
        fill="none"
        stroke={TX_PRIMARY}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
};

// ─── PERSON AT DESK SVG ─────────────────────────────────────────────────────
const PersonAtDesk: React.FC<{
  frame: number;
  delay: number;
}> = ({ frame, delay }) => {
  // Stagger entry: desk → laptop → body → head
  const deskP = sp(frame, delay, FPS, MONO_SPRINGS.snappy);
  const laptopP = sp(frame, delay + 4, FPS, MONO_SPRINGS.snappy);
  const bodyP = sp(frame, delay + 8, FPS, MONO_SPRINGS.snappy);
  const headP = sp(frame, delay + 12, FPS, MONO_SPRINGS.snappy);

  return (
    <svg width={500} height={500} viewBox="0 0 500 500">
      {/* Desk */}
      <g
        style={{
          transform: `scale(${interpolate(deskP, [0, 1], [0, 1])})`,
          transformOrigin: "250px 350px",
          opacity: interpolate(deskP, [0, 0.2], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <rect x="100" y="300" width="300" height="15" rx="3" fill={BLOB_FILL} />
        {/* Desk legs */}
        <rect x="120" y="315" width="8" height="120" fill={BLOB_FILL} />
        <rect x="372" y="315" width="8" height="120" fill={BLOB_FILL} />
      </g>

      {/* Laptop */}
      <g
        style={{
          transform: `scale(${interpolate(laptopP, [0, 1], [0, 1])})`,
          transformOrigin: "280px 280px",
          opacity: interpolate(laptopP, [0, 0.2], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <path d="M220 295 L220 240 L340 240 L340 295" fill={BLOB_FILL} />
        <rect x="200" y="295" width="160" height="5" rx="2" fill={BLOB_FILL} />
      </g>

      {/* Body - slouched */}
      <g
        style={{
          transform: `scale(${interpolate(bodyP, [0, 1], [0, 1])})`,
          transformOrigin: "200px 250px",
          opacity: interpolate(bodyP, [0, 0.2], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <path
          d="M180 180 C180 180, 140 200, 130 260 L120 300 L180 300 L180 260 L220 260 L220 300 L280 300 L260 240 C250 200, 220 180, 200 170Z"
          fill={BLOB_FILL}
        />
        {/* Arms reaching to laptop */}
        <path
          d="M140 240 L180 260 L220 250"
          fill="none"
          stroke={BLOB_FILL}
          strokeWidth={12}
          strokeLinecap="round"
        />
      </g>

      {/* Head */}
      <g
        style={{
          transform: `scale(${interpolate(headP, [0, 1], [0, 1])})`,
          transformOrigin: "190px 140px",
          opacity: interpolate(headP, [0, 0.2], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <circle cx="190" cy="140" r="32" fill={BLOB_FILL} />
      </g>

      {/* Chair (subtle, behind) */}
      <g opacity={0.7}>
        <path
          d="M130 310 C130 310, 120 350, 140 430 L160 430 L150 340 L260 340 L250 430 L270 430 C280 350, 270 310, 270 310"
          fill="none"
          stroke={BLOB_FILL}
          strokeWidth={6}
          strokeLinecap="round"
          style={{
            transform: `scale(${interpolate(deskP, [0, 1], [0, 1])})`,
            transformOrigin: "200px 370px",
          }}
        />
      </g>
    </svg>
  );
};

// ─── WORD CASCADE (mono-blob signature) ─────────────────────────────────────
const WordCascade: React.FC<{
  words: Array<{
    text: string;
    isKeyword: boolean;
    size?: number;
  }>;
  frame: number;
  delay: number;
  x: number;
  y: number;
  lineHeight?: number;
}> = ({ words, frame, delay, x, y, lineHeight = 1.0 }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translateX(-50%)",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {words.map((w, i) => {
        const wordDelay = delay + i * 4;
        const p = sp(frame, wordDelay, FPS, MONO_SPRINGS.snappy);
        const scale = interpolate(p, [0, 1], [0.3, 1]);
        const opacity = interpolate(p, [0, 0.3], [0, 1], {
          extrapolateRight: "clamp",
        });
        const fontSize = w.size || (w.isKeyword ? 88 : 48);

        // Keyword pulse after reveal
        let pulseScale = 1;
        if (w.isKeyword) {
          const pulseP = sp(
            frame,
            wordDelay + 8,
            FPS,
            MONO_SPRINGS.wobbly
          );
          pulseScale = interpolate(pulseP, [0, 0.5, 1], [1, 1.12, 1]);
        }

        return (
          <div
            key={i}
            style={{
              fontFamily: outfit,
              fontSize,
              fontWeight: w.isKeyword ? 800 : 300,
              color: w.isKeyword ? TX_PRIMARY : TX_SECONDARY,
              transform: `scale(${scale * pulseScale})`,
              opacity,
              lineHeight: lineHeight,
              transformOrigin: "center center",
            }}
          >
            {w.text}
          </div>
        );
      })}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═══════════════════════════════════════════════════════════════════════════════

// ─── SCENE 1: Hook — "Remote work sounds PERFECT" ──────────────────────────
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 36;
  const fl = frame - START;
  if (fl < -4 || fl > END + 4) return null;

  const cam = useCamera(fl, "c1");
  const openP = sp(fl, 0, FPS, MONO_SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openBlur = interpolate(openP, [0, 1], [8, 0]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Exit
  const exitP = interpolate(fl, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitY = interpolate(exitP, [0, 1], [0, -200]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  // Grid fade in
  const gridOp = interpolate(fl, [2, 20], [0, 0.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dotOp = interpolate(fl, [2, 20], [0, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Chromatic on PERFECT
  const chromaI = interpolate(fl, [14, 16, 22, 24], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p0 = parallax(0, cam.wX, cam.wY);
  const p1 = parallax(1, cam.wX, cam.wY);
  const p4 = parallax(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX + openX}px, ${cam.wY + exitY}px) rotate(${cam.wR}deg) scale(${openScale * cam.wZ})`,
        filter: `blur(${openBlur}px)`,
        opacity: exitOp,
      }}
    >
      {/* Z0 — Fine line grid */}
      <div
        style={{
          position: "absolute",
          left: 240 + p0.x,
          top: 500 + p0.y,
        }}
      >
        <FineLineGrid width={600} height={800} opacity={gridOp} />
      </div>

      {/* Z1 — Dot grid + Bezier curve */}
      <div
        style={{
          position: "absolute",
          left: 540 - 175 + p1.x,
          top: 700 + p1.y,
        }}
      >
        <DotGridCircle diameter={350} opacity={dotOp} />
      </div>
      <div style={{ position: "absolute", top: 1100 + p1.y, left: p1.x }}>
        <BezierCurve frame={fl} delay={4} y1={100} y2={150} seed="s1" />
      </div>

      {/* Z2 — Text content */}
      <WordCascade
        words={[
          { text: "Remote", isKeyword: true, size: 88 },
          { text: "work sounds", isKeyword: false, size: 48 },
        ]}
        frame={fl}
        delay={6}
        x={540}
        y={750}
      />

      {/* PERFECT with chromatic aberration */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 930,
          transform: "translateX(-50%)",
        }}
      >
        <ChromaticAberration intensity={chromaI * 3}>
          <div
            style={{
              fontFamily: outfit,
              fontSize: 96,
              fontWeight: 800,
              color: TX_PRIMARY,
              transform: `scale(${interpolate(sp(fl, 14, FPS, MONO_SPRINGS.elastic), [0, 1], [0.3, 1])})`,
              opacity: interpolate(
                sp(fl, 14, FPS, MONO_SPRINGS.elastic),
                [0, 0.3],
                [0, 1],
                { extrapolateRight: "clamp" }
              ),
              transformOrigin: "center center",
            }}
          >
            PERFECT
          </div>
        </ChromaticAberration>
      </div>

      {/* Z4 — Foreground blob (thread element: 280px) */}
      <div
        style={{
          position: "absolute",
          left: 750 + p4.x,
          top: 30 + p4.y,
          transform: `rotate(${noise2D("b1r", fl * 0.01, 0) * 10}deg)`,
        }}
      >
        <OrganicBlob size={280} frame={fl} seed="blob1" blur={20} />
      </div>

      {/* Z0 — Background blob */}
      <div
        style={{
          position: "absolute",
          left: -100 + p0.x,
          top: 1500 + p0.y,
          transform: `rotate(${noise2D("b2r", fl * 0.008, 0) * 8}deg)`,
        }}
      >
        <OrganicBlob size={220} frame={fl} seed="blob2" blur={18} />
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 2: Problem — "But ISOLATION kills collaboration" ─────────────────
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 32;
  const END = 72;
  const fl = frame - START;
  if (fl < -4 || fl > END - START + 4) return null;

  const dur = END - START;
  const cam = useCamera(fl, "c2");
  const openP = sp(fl, 0, FPS, MONO_SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.10, 1]);
  const openBlur = interpolate(openP, [0, 1], [6, 0]);
  const openX = interpolate(openP, [0, 1], [-35, 0]);

  const exitP = interpolate(fl, [dur - 10, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitY = interpolate(exitP, [0, 1], [0, -200]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const gridOp = interpolate(fl, [2, 18], [0, 0.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chromaI = interpolate(fl, [10, 12, 20, 22], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p0 = parallax(0, cam.wX, cam.wY);
  const p1 = parallax(1, cam.wX, cam.wY);
  const p4 = parallax(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX + openX}px, ${cam.wY + exitY}px) rotate(${cam.wR}deg) scale(${openScale * cam.wZ})`,
        filter: `blur(${openBlur}px)`,
        opacity: exitOp,
      }}
    >
      {/* Z0 — Fine line grid */}
      <div
        style={{
          position: "absolute",
          left: 200 + p0.x,
          top: 400 + p0.y,
        }}
      >
        <FineLineGrid width={680} height={900} opacity={gridOp} />
      </div>

      {/* Z2 — Text: "But" */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 700,
          transform: "translateX(-50%)",
        }}
      >
        <SplitReveal
          text="But"
          delay={4}
          fontSize={42}
          fontWeight={400}
          fontFamily={outfit}
          color={TX_SECONDARY}
          springConfig={MONO_SPRINGS.snappy}
        />
      </div>

      {/* Z2 — "ISOLATION" with chromatic */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 790,
          transform: "translateX(-50%)",
        }}
      >
        <ChromaticAberration intensity={chromaI * 4}>
          <CharStagger
            text="ISOLATION"
            delay={10}
            charGap={1}
            fontSize={92}
            fontWeight={800}
            fontFamily={outfit}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={MONO_SPRINGS.snappy}
          />
        </ChromaticAberration>
      </div>

      {/* Z2 — Dashed box with "kills collaboration" */}
      <div
        style={{
          position: "absolute",
          left: 540 - 300,
          top: 1020,
        }}
      >
        <DashedBox width={600} height={160} frame={fl} delay={16} />
        <div
          style={{
            position: "absolute",
            left: 300,
            top: 60,
            transform: "translateX(-50%)",
          }}
        >
          <Typewriter
            text="kills collaboration"
            delay={20}
            speed={1.2}
            fontSize={38}
            fontFamily={outfit}
            color={TX_SECONDARY}
          />
        </div>
      </div>

      {/* Z4 — Thread blob: GROWS to 450px + fragment */}
      <div
        style={{
          position: "absolute",
          left: 550 + p4.x,
          top: 80 + p4.y,
          transform: `rotate(${noise2D("b3r", fl * 0.01, 0) * 12}deg)`,
        }}
      >
        <OrganicBlob size={450} frame={fl} seed="blob3" blur={22} />
      </div>
      {/* Fragment blob */}
      <div
        style={{
          position: "absolute",
          left: 200 + p4.x + noise2D("fragX", fl * 0.02, 0) * 20,
          top: 150 + p4.y + noise2D("fragY", fl * 0.015, 1) * 15,
          transform: `rotate(${noise2D("fragR", fl * 0.02, 0) * 20}deg)`,
        }}
      >
        <OrganicBlob size={120} frame={fl} seed="frag1" blur={15} />
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 3: Visual — person alone at desk ─────────────────────────────────
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 68;
  const END = 108;
  const fl = frame - START;
  if (fl < -4 || fl > END - START + 4) return null;

  const dur = END - START;
  const cam = useCamera(fl, "c3");
  const openP = sp(fl, 0, FPS, MONO_SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openBlur = interpolate(openP, [0, 1], [5, 0]);
  const openY = interpolate(openP, [0, 1], [30, 0]);

  const exitP = interpolate(fl, [dur - 10, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitY = interpolate(exitP, [0, 1], [0, -200]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const dotOp = interpolate(fl, [2, 18], [0, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p0 = parallax(0, cam.wX, cam.wY);
  const p1 = parallax(1, cam.wX, cam.wY);
  const p2 = parallax(2, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX}px, ${cam.wY + openY + exitY}px) rotate(${cam.wR}deg) scale(${openScale * cam.wZ})`,
        filter: `blur(${openBlur}px)`,
        opacity: exitOp,
      }}
    >
      {/* Z0 — Thread blob as CAGE (600px, behind figure) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 300 + p0.x,
          top: 300 + p0.y,
        }}
      >
        <OrganicBlob size={600} frame={fl} seed="cage" blur={25} />
      </div>

      {/* Z1 — Dot grid behind figure */}
      <div
        style={{
          position: "absolute",
          left: 540 - 200 + p1.x,
          top: 350 + p1.y,
        }}
      >
        <DotGridCircle diameter={400} opacity={dotOp} />
      </div>

      {/* Z1 — Bezier curve as ground */}
      <div style={{ position: "absolute", top: 850 + p1.y, left: p1.x }}>
        <BezierCurve frame={fl} delay={2} y1={50} y2={80} seed="s3" />
      </div>

      {/* Z2 — Person at desk */}
      <div
        style={{
          position: "absolute",
          left: 540 - 250 + p2.x,
          top: 350 + p2.y,
        }}
      >
        <PersonAtDesk frame={fl} delay={6} />
      </div>

      {/* Z3 — Text (anchored) */}
      <WordCascade
        words={[
          { text: "without Structure", isKeyword: false, size: 44 },
          { text: "productivity Drops", isKeyword: true, size: 72 },
        ]}
        frame={fl}
        delay={20}
        x={540}
        y={1300}
      />
    </AbsoluteFill>
  );
};

// ─── SCENE 4: Conclusion — "Not everyone thrives ALONE" ────────────────────
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 104;
  const END = 144;
  const fl = frame - START;
  if (fl < -4 || fl > END - START + 4) return null;

  const dur = END - START;
  const cam = useCamera(fl, "c4");
  const openP = sp(fl, 0, FPS, MONO_SPRINGS.snappy);
  const openScale = interpolate(openP, [0, 1], [1.10, 1]);
  const openBlur = interpolate(openP, [0, 1], [6, 0]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  // Screen shake on ALONE impact (frame 16)
  const shakeDecay = Math.max(0, 1 - (fl - 16) / 10);
  const shakeX =
    fl >= 16 ? Math.sin(fl * 4.2) * 4 * shakeDecay : 0;
  const shakeY =
    fl >= 16 ? Math.cos(fl * 5.5) * 3 * shakeDecay : 0;

  const exitP = interpolate(fl, [dur - 12, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const dotOp = interpolate(fl, [2, 18], [0, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chromaI = interpolate(fl, [16, 18, 24, 26], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p0 = parallax(0, cam.wX, cam.wY);
  const p1 = parallax(1, cam.wX, cam.wY);
  const p4 = parallax(4, cam.wX, cam.wY);

  // ALONE scale-explode
  const aloneP = sp(fl, 16, FPS, MONO_SPRINGS.elastic);
  const aloneScale = interpolate(aloneP, [0, 1], [2.0, 1]);
  const aloneOp = interpolate(aloneP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX + openX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg) scale(${openScale * cam.wZ})`,
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: exitOp,
      }}
    >
      {/* Z0 — Small accent blob */}
      <div
        style={{
          position: "absolute",
          left: -60 + p0.x,
          top: 150 + p0.y,
          transform: `rotate(${noise2D("b5r", fl * 0.01, 0) * 8}deg)`,
        }}
      >
        <OrganicBlob size={180} frame={fl} seed="blob5" blur={15} />
      </div>

      {/* Z1 — Dot grid + Bezier */}
      <div
        style={{
          position: "absolute",
          left: 540 - 200 + p1.x,
          top: 650 + p1.y,
        }}
      >
        <DotGridCircle diameter={400} opacity={dotOp} />
      </div>
      <div style={{ position: "absolute", top: 600 + p1.y, left: p1.x }}>
        <BezierCurve frame={fl} delay={4} y1={200} y2={50} seed="s4" />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <WordCascade
        words={[
          { text: "Not everyone", isKeyword: false, size: 48 },
          { text: "thrives", isKeyword: true, size: 72 },
        ]}
        frame={fl}
        delay={6}
        x={540}
        y={1150}
      />

      {/* ALONE with chromatic + dashed box */}
      <div
        style={{
          position: "absolute",
          left: 540 - 210,
          top: 1340,
        }}
      >
        <DashedBox width={420} height={140} frame={fl} delay={20} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1370,
          transform: "translateX(-50%)",
        }}
      >
        <ChromaticAberration intensity={chromaI * 5}>
          <div
            style={{
              fontFamily: outfit,
              fontSize: 96,
              fontWeight: 800,
              color: TX_PRIMARY,
              transform: `scale(${aloneScale})`,
              opacity: aloneOp,
              transformOrigin: "center center",
            }}
          >
            ALONE
          </div>
        </ChromaticAberration>
      </div>

      {/* Watermark */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 540,
          transform: "translateX(-50%)",
          fontFamily: inter,
          fontSize: 20,
          fontWeight: 400,
          color: TX_TERTIARY,
          opacity: interpolate(fl, [24, 30], [0, 0.6], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        iteration test
      </div>

      {/* Z4 — Thread blob RECEDES to 350px, bottom-right */}
      <div
        style={{
          position: "absolute",
          left: 750 + p4.x,
          top: 1350 + p4.y,
          transform: `rotate(${noise2D("b4r", fl * 0.01, 0) * 10}deg)`,
        }}
      >
        <OrganicBlob size={350} frame={fl} seed="blob4" blur={20} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═══════════════════════════════════════════════════════════════════════════════

export const MBLoop1Remote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // LightLeak progress (subtle, monochrome-safe)
  const llProgress = interpolate(frame, [20, 50, 90, 120], [0, 0.3, 0.3, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ScanLineFlash progress (every ~72 frames)
  const slProgress =
    frame % 72 < 12
      ? interpolate(frame % 72, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Ghost text (Z0 — very subtle) */}
      <Ghost
        t="REMOTE"
        f={frame}
        s="mb1g"
        fs={280}
        x={-60}
        y={400}
        r={-2}
        c="rgba(26,26,26,0.035)"
        fontFamily={outfit}
      />

      {/* Scenes */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />

      {/* Floating dots (Z2) */}
      <Dots f={frame} n={12} c={GRID_DOTS} sp={0.3} sd="mb1" />

      {/* Bokeh (Z4) */}
      <Bokeh f={frame} n={5} c={TX_SECONDARY} sd="mb1bk" />

      {/* Effects stack */}
      <LightLeak progress={llProgress} color="#d0d0d0" />
      <ScanLineFlash progress={slProgress} />
      <Grain opacity={0.03} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.25)" />
    </AbsoluteFill>
  );
};
