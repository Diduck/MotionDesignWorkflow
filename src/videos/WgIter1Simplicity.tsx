/**
 * WgIter1Simplicity — "The Art of Simplicity" (White Gallery template)
 * Iteration 1: minimalist architecture, 2 scenes, 144 frames @ 24fps
 * Palette: white gallery bg, navy accent (S1), gold accent (S2)
 * Font: Playfair Display only (900, 700, 400 italic)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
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
import { CharStagger, SplitReveal, StaggerGrid, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#0a0a0a";
const NAVY = "#1a1a5e";
const GOLD = "#c9a84c";
const GRID_COLOR = "#c8c8c8";

const FPS = 24;

// ─── CAMERA (BIBLE: always noise2D wander) ──────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX (BIBLE: 5 Z-layers) ──────────────────────────────────────────
const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── ISOMETRIC 3D CUBE (navy, S1 hero) ──────────────────────────────────────
const IsoCube: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.114) * 5;
  return (
    <svg
      width={500}
      height={500}
      viewBox="0 0 500 500"
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        <linearGradient id="cube-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b2b8a" />
          <stop offset="100%" stopColor="#1a1a5e" />
        </linearGradient>
        <linearGradient id="cube-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1a1a5e" />
          <stop offset="100%" stopColor="#12124a" />
        </linearGradient>
        <linearGradient id="cube-left" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#12124a" />
          <stop offset="100%" stopColor="#0e0e3a" />
        </linearGradient>
        <filter id="cube-shadow">
          <feDropShadow
            dx="8"
            dy="20"
            stdDeviation="18"
            floodColor="rgba(0,0,0,0.18)"
          />
        </filter>
      </defs>

      {/* Contact shadow — ellipse beneath cube */}
      <ellipse
        cx="250"
        cy="430"
        rx="130"
        ry="25"
        fill="rgba(0,0,0,0.10)"
        filter="url(#cube-shadow)"
      />

      {/* Left face */}
      <polygon
        points="250,190 250,370 120,300 120,120"
        fill="url(#cube-left)"
      />
      {/* Right face */}
      <polygon
        points="250,190 250,370 380,300 380,120"
        fill="url(#cube-right)"
      />
      {/* Top face */}
      <polygon
        points="120,120 250,50 380,120 250,190"
        fill="url(#cube-top)"
      />

      {/* Beveled edges — thin white lines */}
      <polyline
        points="120,120 250,190 380,120"
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth={1.5}
      />
      <line
        x1="250"
        y1="190"
        x2="250"
        y2="370"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={1.5}
      />
      <polyline
        points="120,120 250,50 380,120"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1.5}
      />
      <line
        x1="120"
        y1="120"
        x2="120"
        y2="300"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={1}
      />
      <line
        x1="380"
        y1="120"
        x2="380"
        y2="300"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={1}
      />
    </svg>
  );
};

// ─── CLASSICAL ARCH (gold, S2 hero) ─────────────────────────────────────────
const ClassicalArch: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.105) * 4;
  return (
    <svg
      width={480}
      height={580}
      viewBox="0 0 480 580"
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        <linearGradient id="arch-col-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a08040" />
          <stop offset="40%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#e8d38a" />
        </linearGradient>
        <linearGradient id="arch-col-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#a08040" />
          <stop offset="40%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#e8d38a" />
        </linearGradient>
        <linearGradient id="arch-top" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#e8d38a" />
        </linearGradient>
        <filter id="arch-shadow">
          <feDropShadow
            dx="6"
            dy="18"
            stdDeviation="15"
            floodColor="rgba(0,0,0,0.15)"
          />
        </filter>
      </defs>

      {/* Contact shadow */}
      <ellipse
        cx="240"
        cy="555"
        rx="160"
        ry="20"
        fill="rgba(0,0,0,0.10)"
        filter="url(#arch-shadow)"
      />

      {/* Pedestal base — stepped */}
      <rect
        x="80"
        y="510"
        width="320"
        height="25"
        rx="3"
        fill="#a08040"
      />
      <rect
        x="100"
        y="495"
        width="280"
        height="18"
        rx="2"
        fill="#c9a84c"
      />

      {/* Left column */}
      <rect
        x="110"
        y="215"
        width="60"
        height="280"
        fill="url(#arch-col-l)"
      />
      {/* Left fluted details */}
      <line x1="120" y1="220" x2="120" y2="495" stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
      <line x1="130" y1="220" x2="130" y2="495" stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      <line x1="140" y1="220" x2="140" y2="495" stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
      <line x1="150" y1="220" x2="150" y2="495" stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
      <line x1="160" y1="220" x2="160" y2="495" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />

      {/* Right column */}
      <rect
        x="310"
        y="215"
        width="60"
        height="280"
        fill="url(#arch-col-r)"
      />
      {/* Right fluted details */}
      <line x1="320" y1="220" x2="320" y2="495" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
      <line x1="330" y1="220" x2="330" y2="495" stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
      <line x1="340" y1="220" x2="340" y2="495" stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
      <line x1="350" y1="220" x2="350" y2="495" stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      <line x1="360" y1="220" x2="360" y2="495" stroke="rgba(255,255,255,0.2)" strokeWidth={1} />

      {/* Column capitals — decorative rects */}
      <rect x="105" y="210" width="70" height="12" rx="2" fill="#e8d38a" />
      <rect x="105" y="200" width="70" height="12" rx="2" fill="#c9a84c" />
      <rect x="305" y="210" width="70" height="12" rx="2" fill="#e8d38a" />
      <rect x="305" y="200" width="70" height="12" rx="2" fill="#c9a84c" />

      {/* Semicircular arch */}
      <path
        d="M110,200 A130,130 0 0,1 370,200"
        fill="url(#arch-top)"
      />
      {/* Inner arch cutout */}
      <path
        d="M140,200 A100,100 0 0,1 340,200 L340,215 L140,215 Z"
        fill={BG}
      />
      {/* Arch keystone */}
      <polygon
        points="230,75 250,75 245,105 235,105"
        fill="#e8d38a"
      />
      {/* Arch rim highlight */}
      <path
        d="M115,200 A125,125 0 0,1 365,200"
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth={1.5}
      />
    </svg>
  );
};

// ─── LOWER DECORATION (gallery style) ───────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; delay: number; color: string }> = ({
  frame,
  delay,
  color,
}) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div style={{ position: "absolute", left: 180, bottom: 200, right: 180, opacity: p }}>
      {/* Thin line */}
      <div
        style={{
          width: `${p * 100}%`,
          height: 1,
          backgroundColor: color,
          opacity: 0.3,
        }}
      />
      {/* 3 small dots */}
      <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              backgroundColor: color,
              opacity: i <= Math.ceil(p * 3) ? 0.35 : 0.1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Simplicity is the ultimate" (frames 0-72)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: always)
  const op = sp(fl, 0, FPS, SPRINGS.heavy);
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit accelerate (BIBLE: always)
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "c1");

  // Hero cube entrance — slide from right
  const cubeP = sp(fl, 0, FPS, SPRINGS.heavy);
  const cubeX = interpolate(cubeP, [0, 1], [600, 0]);
  const cubeOp = interpolate(cubeP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost text + parallax 0.15 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="SIMPLE"
          f={fl}
          s="g1"
          fs={320}
          x={-80}
          y={300}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Cross-hatch grid + Dots + parallax 0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <div style={{ position: "absolute", left: 340, top: 400 }}>
          <StaggerGrid
            cols={20}
            rows={20}
            delay={0}
            cellGap={0.5}
            cellSize={17}
            gap={2}
            waveDirection="diagonal"
            renderCell={() => (
              <span
                style={{
                  fontFamily: playfair,
                  fontSize: 10,
                  color: GRID_COLOR,
                  opacity: 0.4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                }}
              >
                +
              </span>
            )}
          />
        </div>
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Navy 3D cube hero + parallax 0.55 */}
      <div
        style={{
          position: "absolute",
          left: 540 - 250,
          top: 550 - 250,
          transform: pxT(
            2,
            cam,
            `translateX(${cubeX}px)`
          ),
          opacity: cubeOp,
        }}
      >
        <IsoCube frame={fl} />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Simplicity" — hero keyword */}
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [6, 12, 24], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <SplitReveal
              text="Simplicity"
              delay={6}
              fontSize={100}
              fontWeight={900}
              fontFamily={playfair}
              color={TX}
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>

        {/* "is the ultimate" — connector */}
        <div style={{ position: "absolute", left: 200, top: 1440 }}>
          <SplitReveal
            text="is the ultimate"
            delay={12}
            fontSize={54}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={18} color={NAVY} />
      </div>

      {/* Z4 — Bokeh + parallax -0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(10,10,10,0.05)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Sophistication in every form" (frames 68-144)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring
  const op = sp(fl, 0, FPS, SPRINGS.heavy);
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [-40, 0]);

  const cam = useCamera(frame, "c2");

  // Hero arch entrance — slide from bottom
  const archP = sp(fl, 3, FPS, SPRINGS.heavy);
  const archY = interpolate(archP, [0, 1], [700, 0]);
  const archOp = interpolate(archP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost text */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="FORM"
          f={fl}
          s="g2"
          fs={300}
          x={100}
          y={450}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Cross-hatch grid (radial) + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <div style={{ position: "absolute", left: 200, top: 350 }}>
          <StaggerGrid
            cols={20}
            rows={20}
            delay={0}
            cellGap={0.5}
            cellSize={17}
            gap={2}
            waveDirection="radial"
            renderCell={() => (
              <span
                style={{
                  fontFamily: playfair,
                  fontSize: 10,
                  color: GRID_COLOR,
                  opacity: 0.4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                }}
              >
                +
              </span>
            )}
          />
        </div>
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Gold classical arch hero + parallax 0.55 */}
      <div
        style={{
          position: "absolute",
          left: 540 - 240,
          top: 500 - 290,
          transform: pxT(
            2,
            cam,
            `translateY(${archY}px)`
          ),
          opacity: archOp,
        }}
      >
        <ClassicalArch frame={fl} />
      </div>

      {/* Z3 — Text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Sophistication" — CharStagger from bottom */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 14, 26], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="Sophistication"
              delay={8}
              charGap={2}
              fontSize={82}
              fontWeight={900}
              fontFamily={playfair}
              color={TX}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        {/* "in every form" — connector */}
        <div style={{ position: "absolute", left: 200, top: 1420 }}>
          <SplitReveal
            text="in every form"
            delay={16}
            fontSize={52}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={20} color={GOLD} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(10,10,10,0.05)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const WgIter1Simplicity: React.FC = () => {
  const frame = useCurrentFrame();

  // Thread element — expanding ring across both scenes
  const ringR = interpolate(frame, [0, 144], [0, 300], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        overflow: "hidden",
      }}
    >
      {/* Scene layers */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      {/* Thread — expanding ring (above scenes, below effects) */}
      {ringR > 1 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          <svg
            width={1080}
            height={1920}
            style={{ position: "absolute", inset: 0 }}
          >
            <circle
              cx={540}
              cy={800}
              r={ringR}
              fill="none"
              stroke={GRID_COLOR}
              strokeWidth={2}
              opacity={0.25}
            />
          </svg>
        </div>
      )}

      {/* Effects stack (BIBLE: always) */}
      <LightLeak
        progress={interpolate(frame, [0, 15, 30], [0, 0.35, 0], {
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 83, 98], [0, 0.35, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.03} />
      <Vignette i={0.3} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.25)" />
    </AbsoluteFill>
  );
};
