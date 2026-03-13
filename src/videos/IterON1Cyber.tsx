/**
 * IterON1Cyber — "Your data is exposed" (olive-network template)
 * Iteration 1 of olive-network workflow improvement loop
 * 6s = 144 frames @ 24fps, 3 scenes
 * Vectorial template: SVG shields, locks, bar charts, connector lines
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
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
  SplitReveal,
  CharStagger,
  TextScramble,
  CounterRoll,
  sp,
  SPRINGS,
} from "../lib/toolkit";

const { fontFamily: montserrat } = loadMontserrat("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});
const { fontFamily: poppins } = loadPoppins("normal", {
  weights: ["600"],
  subsets: ["latin"],
});

// ─── PALETTE (olive-network) ─────────────────────────────────────────────────
const BG_CENTER = "#4a6b0f";
const BG_MID = "#2a3d08";
const BG_EDGE = "#0d1400";
const PRIMARY = "#e8a012"; // orange headlines
const SECONDARY = "#ffffff"; // white body
const ACCENT_BLUE = "#4a9edb"; // hub circle
const ACCENT_CYAN = "#3dd8d8"; // chart bars
const ACCENT_GREEN = "#5cb338"; // connectors
const PILL_BG = "#ffffff";
const PILL_TEXT = "#1a2600";

const FPS = 24;
const TEXT_SHADOW = "2px 3px 6px rgba(0,0,0,0.5)";

// ─── CAMERA (BIBLE: always wander + open + exit) ─────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// Z-layer parallax transform
const pxT = (
  z: number,
  cam: { wX: number; wY: number },
  extra = "",
) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SHIELD SVG (cracked) ────────────────────────────────────────────────────
const ShieldSVG: React.FC<{
  frame: number;
  crackProgress: number;
  width: number;
  height: number;
}> = ({ frame, crackProgress, width, height }) => {
  const breathe = Math.sin(frame * 0.06) * 1.5;
  // Shield outline stroke-dashoffset animation
  const totalLength = 800;
  const drawProgress = Math.min(1, frame / 18);
  const dashOffset = totalLength * (1 - drawProgress);

  return (
    <svg
      viewBox="0 0 300 360"
      width={width}
      height={height}
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        <filter id="shield-glow">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="10"
            floodColor={SECONDARY}
            floodOpacity="0.4"
          />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="22"
            floodColor={SECONDARY}
            floodOpacity="0.15"
          />
        </filter>
      </defs>

      {/* Shield body */}
      <path
        d="M150 20 L270 80 L260 220 C250 290, 200 340, 150 350 C100 340, 50 290, 40 220 L30 80 Z"
        fill="none"
        stroke={SECONDARY}
        strokeWidth={4}
        strokeDasharray={totalLength}
        strokeDashoffset={dashOffset}
        filter="url(#shield-glow)"
      />

      {/* Inner shield fill (subtle) */}
      <path
        d="M150 20 L270 80 L260 220 C250 290, 200 340, 150 350 C100 340, 50 290, 40 220 L30 80 Z"
        fill={BG_CENTER}
        opacity={0.3 * drawProgress}
      />

      {/* Crack line */}
      {crackProgress > 0 && (
        <path
          d="M150 60 L140 120 L160 160 L135 210 L155 260 L145 310"
          fill="none"
          stroke={PRIMARY}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={300}
          strokeDashoffset={300 * (1 - crackProgress)}
          filter="url(#shield-glow)"
        />
      )}

      {/* Keyhole */}
      <circle
        cx="150"
        cy="160"
        r="20"
        fill="none"
        stroke={ACCENT_CYAN}
        strokeWidth={2}
        opacity={0.6 * drawProgress}
      />
      <rect
        x="145"
        y="170"
        width="10"
        height="30"
        rx="3"
        fill="none"
        stroke={ACCENT_CYAN}
        strokeWidth={2}
        opacity={0.6 * drawProgress}
      />
    </svg>
  );
};

// ─── BAR CHART SVG ───────────────────────────────────────────────────────────
const BarChart: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const fl = Math.max(0, frame - delay);
  const bars = [
    { h: 180, label: "2022" },
    { h: 260, label: "2023" },
    { h: 320, label: "2024" },
  ];

  return (
    <svg viewBox="0 0 400 300" width={600} height={400}>
      {/* Axes */}
      <line
        x1="50"
        y1="270"
        x2="370"
        y2="270"
        stroke={SECONDARY}
        strokeWidth={2}
        opacity={0.7}
      />
      <line
        x1="50"
        y1="20"
        x2="50"
        y2="270"
        stroke={SECONDARY}
        strokeWidth={2}
        opacity={0.7}
      />

      {/* Bars */}
      {bars.map((bar, i) => {
        const barP = sp(fl, i * 4, FPS, SPRINGS.elastic);
        const barH = bar.h * barP;
        return (
          <g key={i}>
            <rect
              x={90 + i * 100}
              y={270 - barH}
              width={60}
              height={barH}
              fill={ACCENT_CYAN}
              rx={4}
              opacity={0.8}
            />
            {/* Year label */}
            <text
              x={120 + i * 100}
              y={290}
              textAnchor="middle"
              fill={SECONDARY}
              fontSize={14}
              fontFamily={montserrat}
              fontWeight={500}
              opacity={barP}
            >
              {bar.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── LOCK SVG (closes animation) ─────────────────────────────────────────────
const LockSVG: React.FC<{
  frame: number;
  delay: number;
  width: number;
  height: number;
}> = ({ frame, delay, width, height }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = interpolate(fl, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // Shackle closes at frame 15-18
  const closeP = interpolate(fl, [13, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const shackleY = interpolate(closeP, [0, 1], [-30, 0]);
  const breathe = Math.sin(frame * 0.06) * 1;

  return (
    <svg
      viewBox="0 0 200 260"
      width={width}
      height={height}
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        <filter id="lock-glow">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="12"
            floodColor={ACCENT_GREEN}
            floodOpacity="0.5"
          />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="28"
            floodColor={ACCENT_GREEN}
            floodOpacity="0.2"
          />
        </filter>
      </defs>

      {/* Shackle */}
      <path
        d={`M60 ${120 + shackleY} C60 ${60 + shackleY}, 140 ${60 + shackleY}, 140 ${120 + shackleY}`}
        fill="none"
        stroke={SECONDARY}
        strokeWidth={8}
        strokeLinecap="round"
        opacity={drawP}
        filter="url(#lock-glow)"
      />

      {/* Body */}
      <rect
        x="40"
        y="120"
        width="120"
        height="100"
        rx="12"
        fill={BG_CENTER}
        stroke={ACCENT_GREEN}
        strokeWidth={3}
        opacity={drawP}
        filter="url(#lock-glow)"
      />

      {/* Keyhole */}
      <circle
        cx="100"
        cy="160"
        r="14"
        fill={PRIMARY}
        opacity={drawP * 0.8}
      />
      <rect
        x="96"
        y="164"
        width="8"
        height="20"
        rx="3"
        fill={PRIMARY}
        opacity={drawP * 0.8}
      />
    </svg>
  );
};

// ─── CONNECTOR LINES ─────────────────────────────────────────────────────────
const ConnectorLine: React.FC<{
  frame: number;
  delay: number;
  x1: number;
  y1: number;
  midX: number;
  x2: number;
  y2: number;
}> = ({ frame, delay, x1, y1, midX, x2, y2 }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = interpolate(fl, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const totalLen = Math.abs(midX - x1) + Math.abs(y2 - y1) + Math.abs(x2 - midX);
  const dashOff = totalLen * (1 - drawP);

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x1 + (x2 - x1) * drawP}
      y2={y1 + (y2 - y1) * drawP}
      stroke={ACCENT_GREEN}
      strokeWidth={1.5}
      opacity={0.6}
      strokeDasharray={totalLen}
      strokeDashoffset={dashOff}
    />
  );
};

// ─── SERVICE PILL ────────────────────────────────────────────────────────────
const Pill: React.FC<{
  text: string;
  frame: number;
  delay: number;
  x: number;
  y: number;
}> = ({ text, frame, delay, x, y }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        backgroundColor: PILL_BG,
        color: PILL_TEXT,
        fontFamily: montserrat,
        fontWeight: 500,
        fontSize: 28,
        padding: "4px 16px",
        borderRadius: 6,
        border: "1px solid rgba(0,0,0,0.15)",
        transform: `scale(${interpolate(p, [0, 1], [0, 1])}) translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
        opacity: p,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// ─── CONCENTRIC CIRCLES ──────────────────────────────────────────────────────
const ConcentricCircles: React.FC<{
  frame: number;
  delay: number;
  cx: number;
  cy: number;
}> = ({ frame, delay, cx, cy }) => {
  const outerP = sp(frame, delay, FPS, SPRINGS.elastic);
  const innerP = sp(frame, delay + 4, FPS, SPRINGS.elastic);
  const outerR = 180 * outerP;
  const innerR = 130 * innerP;

  return (
    <svg
      style={{ position: "absolute", left: cx - 200, top: cy - 200 }}
      width={400}
      height={400}
      viewBox="0 0 400 400"
    >
      <circle
        cx={200}
        cy={200}
        r={outerR}
        fill="none"
        stroke={SECONDARY}
        strokeWidth={2}
        opacity={0.5}
      />
      <circle
        cx={200}
        cy={200}
        r={innerR}
        fill={ACCENT_BLUE}
        opacity={0.2}
      />
    </svg>
  );
};

// ─── ORGANIC BLOB TRANSITION ─────────────────────────────────────────────────
const OrganicBlob: React.FC<{
  frame: number;
  start: number;
  duration?: number;
}> = ({ frame, start, duration = 20 }) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;

  const expandEnd = duration * 0.4;
  const holdEnd = expandEnd + duration * 0.2;

  let radius: number;
  if (fl < expandEnd) {
    radius = interpolate(fl, [0, expandEnd], [0, 1300], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (fl < holdEnd) {
    radius = 1300;
  } else {
    radius = interpolate(fl, [holdEnd, duration], [1300, 0], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }
  if (radius < 5) return null;

  const cx = 540;
  const cy = 960;
  const points = 20;
  const pathPoints = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const noiseVal = noise2D(`blobON-${i}`, fl * 0.03, i * 0.5);
    const r = radius * (0.85 + noiseVal * 0.2);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  });

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="blob-blur-on">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        {/* Feather layer */}
        <path
          d={(() => {
            const featherPts = Array.from({ length: points }, (_, i) => {
              const angle = (i / points) * Math.PI * 2;
              const noiseVal = noise2D(`blobON-${i}`, fl * 0.03, i * 0.5);
              const r = (radius + 15) * (0.85 + noiseVal * 0.2);
              return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
            });
            return `M${featherPts[0]} ${featherPts.slice(1).map((p) => `L${p}`).join(" ")} Z`;
          })()}
          fill={BG_MID}
          filter="url(#blob-blur-on)"
          opacity={0.6}
        />
        {/* Main blob */}
        <path
          d={`M${pathPoints[0]} ${pathPoints.slice(1).map((p) => `L${p}`).join(" ")} Z`}
          fill={BG_EDGE}
        />
      </svg>
    </div>
  );
};

// ─── SCATTER PARTICLES ───────────────────────────────────────────────────────
const ScatterParticles: React.FC<{
  frame: number;
  delay: number;
  cx: number;
  cy: number;
  n?: number;
}> = ({ frame, delay, cx, cy, n = 12 }) => {
  const fl = Math.max(0, frame - delay);
  if (fl <= 0) return null;

  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * Math.PI * 2 + random(`sp-a-${i}`) * 0.5;
        const speed = 80 + random(`sp-s-${i}`) * 120;
        const dist = fl * speed * 0.05;
        const sz = 3 + random(`sp-sz-${i}`) * 5;
        const op = interpolate(fl, [0, 8, 24], [0, 0.8, 0], {
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx + Math.cos(angle) * dist,
              top: cy + Math.sin(angle) * dist,
              width: sz,
              height: sz,
              borderRadius: "50%",
              backgroundColor: i % 3 === 0 ? PRIMARY : SECONDARY,
              opacity: op,
            }}
          />
        );
      })}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 52;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open
  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit
  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s1");
  const crackP = interpolate(fl, [8, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Accent scale-explode
  const acP = sp(fl, 18, FPS, SPRINGS.elastic);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}
      >
        <Ghost
          t="DATA"
          f={fl}
          s="gON1"
          fs={340}
          x={-60}
          y={380}
          c="rgba(232,160,18,0.04)"
          fontFamily={montserrat}
        />
      </div>

      {/* Z1 — dots */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}
      >
        <Dots f={fl} n={12} c="rgba(232,160,18,0.08)" sd="dtON1" />
      </div>

      {/* Z2 — Shield hero visual */}
      <div
        style={{
          position: "absolute",
          left: 540 - 250,
          top: 200,
          transform: pxT(
            2,
            cam,
            `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 1], [0.8, 1])})`,
          ),
          opacity: interpolate(
            sp(fl, 3, FPS, SPRINGS.heavy),
            [0, 0.3],
            [0, 1],
            { extrapolateRight: "clamp" },
          ),
        }}
      >
        <ShieldSVG
          frame={fl}
          crackProgress={crackP}
          width={500}
          height={600}
        />
      </div>

      {/* Z2 — scatter particles from crack */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}
      >
        <ScatterParticles frame={fl} delay={28} cx={540} cy={480} n={16} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Horizontal rule */}
        {(() => {
          const ruleP = interpolate(fl, [8, 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div
              style={{
                position: "absolute",
                left: 180,
                top: 1310,
                width: 720,
                height: 2,
                backgroundColor: SECONDARY,
                transform: `scaleX(${ruleP})`,
                transformOrigin: "left",
                opacity: 0.6,
              }}
            />
          );
        })()}

        {/* "Your data is" */}
        <div style={{ position: "absolute", left: 180, top: 1330 }}>
          <SplitReveal
            text="Your data is"
            delay={10}
            fontSize={58}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW }}
          />
        </div>

        {/* "EXPOSED" — accent */}
        <div style={{ position: "absolute", left: 180, top: 1420 }}>
          <ChromaticAberration
            intensity={interpolate(acP, [0, 0.3, 1], [0, 1.5, 0], {
              extrapolateRight: "clamp",
            })}
          >
            <div
              style={{
                fontFamily: montserrat,
                fontSize: 100,
                fontWeight: 800,
                color: PRIMARY,
                transform: `scale(${acScale})`,
                transformOrigin: "center center",
                filter: `blur(${acBlur}px)`,
                opacity: interpolate(acP, [0, 0.15], [0, 1], {
                  extrapolateRight: "clamp",
                }),
                textShadow: TEXT_SHADOW,
              }}
            >
              EXPOSED
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}
      >
        <Bokeh f={fl} n={5} c="rgba(232,160,18,0.06)" sd="bkON1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48;
  const E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  // Slow zoom during scene
  const zoom = interpolate(fl, [0, E - S], [1, 1.08], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s2");

  // Counter animation
  const counterP = sp(fl, 20, FPS, SPRINGS.elastic);
  const counterScale = interpolate(counterP, [0, 1], [2.0, 1]);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}
      >
        <Ghost
          t="BREACH"
          f={fl}
          s="gON2"
          fs={300}
          x={30}
          y={420}
          c="rgba(232,160,18,0.04)"
          fontFamily={montserrat}
        />
      </div>

      {/* Z1 */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}
      >
        <Dots f={fl} n={10} c="rgba(61,216,216,0.08)" sd="dtON2" />
      </div>

      {/* Z2 — Bar chart hero */}
      <div
        style={{
          position: "absolute",
          left: 540 - 300,
          top: 280,
          transform: pxT(
            2,
            cam,
            `scale(${interpolate(sp(fl, 4, FPS, SPRINGS.heavy), [0, 1], [0.85, 1])})`,
          ),
          opacity: interpolate(
            sp(fl, 4, FPS, SPRINGS.heavy),
            [0, 0.3],
            [0, 1],
            { extrapolateRight: "clamp" },
          ),
        }}
      >
        <BarChart frame={fl} delay={4} />
      </div>

      {/* Z2 — connector lines from chart */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}
      >
        <svg
          width={1080}
          height={1920}
          style={{ position: "absolute", inset: 0 }}
        >
          {[
            { x1: 420, y1: 520, x2: 600, y2: 730 },
            { x1: 540, y1: 480, x2: 700, y2: 730 },
            { x1: 660, y1: 440, x2: 800, y2: 730 },
          ].map((line, i) => {
            const lP = interpolate(fl, [30 + i * 3, 44 + i * 3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <line
                key={i}
                x1={line.x1}
                y1={line.y1}
                x2={line.x1 + (line.x2 - line.x1) * lP}
                y2={line.y1 + (line.y2 - line.y1) * lP}
                stroke={ACCENT_GREEN}
                strokeWidth={1.5}
                opacity={0.5}
              />
            );
          })}
        </svg>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "records breached" */}
        <div style={{ position: "absolute", left: 180, top: 1200 }}>
          <CharStagger
            text="records breached"
            delay={12}
            fontSize={54}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW }}
          />
        </div>

        {/* "3,000,000,000" — accent counter */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <div
            style={{
              transform: `scale(${counterScale})`,
              transformOrigin: "center center",
              filter: `blur(${interpolate(counterP, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(counterP, [0, 0.15], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}
          >
            <CounterRoll
              from={0}
              to={3000000000}
              delay={20}
              duration={20}
              fontSize={90}
              fontWeight={800}
              fontFamily={montserrat}
              color={PRIMARY}
              style={{ textShadow: TEXT_SHADOW }}
            />
          </div>
        </div>

        {/* "last year" */}
        <div style={{ position: "absolute", left: 180, top: 1430 }}>
          {(() => {
            const lyP = sp(fl, 36, FPS, SPRINGS.gentle);
            return (
              <div
                style={{
                  fontFamily: poppins,
                  fontSize: 42,
                  fontWeight: 600,
                  color: SECONDARY,
                  opacity: lyP,
                  textShadow: TEXT_SHADOW,
                }}
              >
                last year
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}
      >
        <Bokeh f={fl} n={4} c="rgba(61,216,216,0.05)" sd="bkON2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  // Camera zoom in
  const zoom = interpolate(fl, [12, E - S], [1, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}
      >
        <Ghost
          t="SECURE"
          f={fl}
          s="gON3"
          fs={320}
          x={-40}
          y={400}
          c="rgba(92,179,56,0.04)"
          fontFamily={montserrat}
        />
      </div>

      {/* Z1 — dots */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}
      >
        <Dots f={fl} n={10} c="rgba(92,179,56,0.08)" sd="dtON3" />
      </div>

      {/* Z2 — Concentric circles + Lock hero */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}
      >
        <ConcentricCircles
          frame={fl}
          delay={6}
          cx={540}
          cy={500}
        />
        <div
          style={{
            position: "absolute",
            left: 540 - 200,
            top: 300,
            opacity: interpolate(
              sp(fl, 3, FPS, SPRINGS.heavy),
              [0, 0.3],
              [0, 1],
              { extrapolateRight: "clamp" },
            ),
            transform: `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 1], [0.7, 1])})`,
          }}
        >
          <LockSVG frame={fl} delay={3} width={400} height={520} />
        </div>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "ENCRYPT" — TextScramble */}
        <div style={{ position: "absolute", left: 180, top: 1200 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [16, 20, 26], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <TextScramble
              text="ENCRYPT"
              delay={16}
              duration={12}
              fontSize={100}
              fontWeight={800}
              fontFamily={montserrat}
              color={PRIMARY}
              scrambleColor="rgba(232,160,18,0.6)"
              style={{ textShadow: TEXT_SHADOW }}
            />
          </ChromaticAberration>
        </div>

        {/* "everything." */}
        <div style={{ position: "absolute", left: 180, top: 1340 }}>
          <SplitReveal
            text="everything."
            delay={24}
            fontSize={58}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW }}
          />
        </div>

        {/* Pills */}
        <Pill text="AES-256" frame={fl} delay={28} x={180} y={1460} />
        <Pill text="TLS 1.3" frame={fl} delay={32} x={380} y={1460} />
        <Pill text="Zero Trust" frame={fl} delay={36} x={560} y={1460} />
      </div>

      {/* Z4 */}
      <div
        style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}
      >
        <Bokeh f={fl} n={5} c="rgba(92,179,56,0.05)" sd="bkON3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterON1Cyber: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${BG_CENTER} 0%, ${BG_MID} 50%, ${BG_EDGE} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Noise texture (Z0, per template) */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="noise-tex-on">
            <feTurbulence
              baseFrequency={0.65}
              numOctaves={4}
              type="fractalNoise"
            />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: "url(#noise-tex-on)",
          opacity: 0.04,
          pointerEvents: "none",
        }}
      />

      <Scene1 frame={frame} />
      <OrganicBlob frame={frame} start={46} duration={20} />
      <Scene2 frame={frame} />
      <OrganicBlob frame={frame} start={94} duration={20} />
      <Scene3 frame={frame} />

      {/* Thread element — shield integrity indicator (top-right) */}
      <div style={{ position: "absolute", right: 80, top: 100, zIndex: 15 }}>
        {(() => {
          const integrity =
            frame < 48 ? "BREACHED" : frame < 96 ? "SCANNING" : "SECURED";
          const col =
            frame < 48
              ? "#e74c3c"
              : frame < 96
                ? PRIMARY
                : ACCENT_GREEN;
          const p = sp(
            frame < 48 ? frame : frame < 96 ? frame - 48 : frame - 96,
            4,
            FPS,
            SPRINGS.snappy,
          );
          return (
            <div
              style={{
                fontFamily: montserrat,
                fontWeight: 700,
                fontSize: 22,
                color: col,
                opacity: p,
                textShadow: `0 0 10px ${col}, 0 0 20px ${col}40`,
                letterSpacing: "0.1em",
              }}
            >
              {integrity}
            </div>
          );
        })()}
      </div>

      {/* BIBLE mandatory effects */}
      <LightLeak
        progress={interpolate(frame, [0, 25, 50], [0, 0.35, 0], {
          extrapolateRight: "clamp",
        })}
        color="rgba(232,160,18,0.5)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [46, 52], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [94, 100], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(13,20,0,0.6)" />
    </AbsoluteFill>
  );
};
