/**
 * WgIter3Silence — "Silence Speaks Volumes" (White Gallery template)
 * Iteration 3: meditation/zen, 2 scenes, 144 frames @ 24fps
 * ITER-3 IMPROVEMENTS: Bold starburst accent shape, SVG line grid (not text chars),
 * stronger diagonal light beam, thicker thread element, text closer to object,
 * connector text visible early.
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
import { CharStagger, SplitReveal, sp, SPRINGS } from "../lib/toolkit";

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

const FPS = 24;

// ─── DOUBLE DROP SHADOW ─────────────────────────────────────────────────────
const DOUBLE_SHADOW =
  "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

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

// ─── SVG LINE GRID (ITER-2 FIX: SVG lines, NOT text chars) ─────────────────
const SvgLineGrid: React.FC<{
  cx: number;
  cy: number;
  opacity: number;
}> = ({ cx, cy, opacity: op }) => {
  const halfW = 250; // 500/2
  const spacing = 25;
  const count = 20;
  const x0 = cx - halfW;
  const y0 = cy - halfW;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Horizontal lines */}
      {Array.from({ length: count + 1 }, (_, i) => (
        <line
          key={`h${i}`}
          x1={x0}
          y1={y0 + i * spacing}
          x2={x0 + count * spacing}
          y2={y0 + i * spacing}
          stroke="#c8c8c8"
          strokeWidth={1}
          opacity={op}
        />
      ))}
      {/* Vertical lines */}
      {Array.from({ length: count + 1 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={x0 + i * spacing}
          y1={y0}
          x2={x0 + i * spacing}
          y2={y0 + count * spacing}
          stroke="#c8c8c8"
          strokeWidth={1}
          opacity={op}
        />
      ))}
    </svg>
  );
};

// ─── DIAGONAL LIGHT BEAM (ITER-2: stronger gradient) ────────────────────────
const DiagonalLightBeam: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(135deg, transparent 15%, rgba(255,255,255,0.5) 30%, rgba(255,255,255,0.85) 45%, rgba(255,255,255,0.5) 60%, transparent 75%)",
      pointerEvents: "none",
    }}
  />
);

// ─── DECORATIVE ARC LINE ────────────────────────────────────────────────────
const DecorativeArc: React.FC<{ frame: number; delay: number }> = ({
  frame,
  delay,
}) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg
      width={500}
      height={400}
      viewBox="0 0 500 400"
      style={{
        position: "absolute",
        left: 290,
        top: 780,
        opacity: 0.6 * p,
        pointerEvents: "none",
      }}
    >
      <path
        d="M0,350 Q120,50 350,180 Q480,260 500,100"
        fill="none"
        stroke="#c8c8c8"
        strokeWidth={2}
        strokeDasharray={`${p * 900}`}
        strokeDashoffset={0}
      />
    </svg>
  );
};

// ─── STARBURST SHAPE (ITER-2 FIX: bold graphic punch) ───────────────────────
const Starburst: React.FC<{
  color: string;
  size: number;
  x: number;
  y: number;
}> = ({ color, size, x, y }) => {
  // Generate 10-pointed star polygon
  const points: string[] = [];
  const outerR = size / 2;
  const innerR = outerR * 0.4;
  for (let i = 0; i < 20; i++) {
    const angle = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    points.push(`${outerR + Math.cos(angle) * r},${outerR + Math.sin(angle) * r}`);
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
      }}
    >
      <polygon points={points.join(" ")} fill={color} />
    </svg>
  );
};

// ─── ZEN STONES SVG (S1 hero) ───────────────────────────────────────────────
const ZenStones: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.114) * 5;
  return (
    <svg
      width={600}
      height={600}
      viewBox="0 0 600 600"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        {/* Stone gradient — navy multi-stop */}
        <linearGradient id="zs-stone1" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#1a1a5e" />
          <stop offset="40%" stopColor="#2b2b8a" />
          <stop offset="70%" stopColor="#2b2b8a" />
          <stop offset="100%" stopColor="#1a1a5e" />
        </linearGradient>
        <linearGradient id="zs-stone2" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0%" stopColor="#12124a" />
          <stop offset="35%" stopColor="#1a1a5e" />
          <stop offset="65%" stopColor="#2b2b8a" />
          <stop offset="100%" stopColor="#12124a" />
        </linearGradient>
        <linearGradient id="zs-stone3" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#1a1a5e" />
          <stop offset="50%" stopColor="#2b2b8a" />
          <stop offset="100%" stopColor="#1a1a5e" />
        </linearGradient>
      </defs>

      {/* Contact shadow beneath bottom stone */}
      <ellipse cx={300} cy={470} rx={110} ry={15} fill="rgba(0,0,0,0.08)" />

      {/* Bottom stone (largest ~200x80) */}
      <ellipse cx={300} cy={420} rx={100} ry={40} fill="url(#zs-stone1)" />
      {/* Highlight arc top */}
      <path
        d="M220,405 Q300,370 380,405"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1.5}
      />

      {/* Middle stone (~160x65) */}
      <ellipse cx={300} cy={345} rx={80} ry={32} fill="url(#zs-stone2)" />
      {/* Highlight arc */}
      <path
        d="M235,333 Q300,305 365,333"
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth={1.2}
      />

      {/* Top stone (smallest ~120x50) */}
      <ellipse cx={300} cy={280} rx={60} ry={25} fill="url(#zs-stone3)" />
      {/* Highlight arc */}
      <path
        d="M252,270 Q300,250 348,270"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1}
      />
    </svg>
  );
};

// ─── LOTUS FLOWER SVG (S2 hero) ─────────────────────────────────────────────
const LotusFlower: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.105) * 4;
  return (
    <svg
      width={600}
      height={600}
      viewBox="0 0 600 600"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        <linearGradient id="lf-petal" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#e8d38a" />
          <stop offset="50%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#a08040" />
        </linearGradient>
        <linearGradient id="lf-petal-hi" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* 8 petals arranged radially */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = i * 45;
        return (
          <g
            key={i}
            transform={`rotate(${angle}, 300, 300)`}
          >
            {/* Main petal shape — teardrop */}
            <path
              d="M300,300 C270,240 260,170 300,100 C340,170 330,240 300,300"
              fill="url(#lf-petal)"
            />
            {/* Highlight edge */}
            <path
              d="M300,300 C270,240 260,170 300,100"
              fill="none"
              stroke="url(#lf-petal-hi)"
              strokeWidth={1.5}
            />
          </g>
        );
      })}

      {/* Center circle */}
      <circle cx={300} cy={300} r={22} fill="#a08040" />
      <circle cx={300} cy={300} r={14} fill="#c9a84c" />
      <circle cx={300} cy={300} r={6} fill="#e8d38a" />
    </svg>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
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
    <div
      style={{
        position: "absolute",
        left: 180,
        top: 1350,
        right: 180,
        opacity: p,
      }}
    >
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

// ─── THREAD: MEDITATION RIPPLE ──────────────────────────────────────────────
const MeditationRipple: React.FC<{ frame: number }> = ({ frame }) => {
  const maxRadius = 150;
  const dotCount = 8;
  const expand = interpolate(frame, [0, 144], [0, 1], {
    extrapolateRight: "clamp",
  });
  const currentRadius = expand * maxRadius;
  const currentDots = Math.min(dotCount, Math.floor(expand * dotCount * 1.5) + 1);

  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {Array.from({ length: currentDots }, (_, i) => {
        const angle = (i * 2 * Math.PI) / dotCount;
        const cx = 540 + Math.cos(angle) * currentRadius;
        const cy = 700 + Math.sin(angle) * currentRadius;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={4}
            fill="#999"
            opacity={0.4}
          />
        );
      })}
      {/* Center dot always visible */}
      <circle cx={540} cy={700} r={4} fill="#999" opacity={0.4} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Silence speaks" (frames 0-72)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: fast — stiffness 120, damping 18, mass 0.8)
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.10, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit accelerate
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "c1");

  // Hero zen stones entrance — slide from right with spring heavy
  const stoneP = sp(fl, 0, FPS, SPRINGS.heavy);
  const stoneX = interpolate(stoneP, [0, 1], [600, 0]);
  const stoneOp = interpolate(stoneP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Grid opacity reveal
  const gridOp = interpolate(fl, [0, 15], [0, 0.5], {
    extrapolateLeft: "clamp",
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
          t="CALM"
          f={fl}
          s="g1"
          fs={300}
          x={-80}
          y={300}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — SVG line grid + Diagonal Light Beam + Dots + parallax 0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGrid cx={540} cy={500} opacity={gridOp} />
        <DiagonalLightBeam />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Zen stones hero + Starburst (navy, bottom-right) + parallax 0.55 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 500 - 300,
            transform: `translateX(${stoneX}px)`,
            opacity: stoneOp,
          }}
        >
          <ZenStones frame={fl} />
        </div>
        <Starburst color={NAVY} size={500} x={780} y={1520} />
        <DecorativeArc frame={fl} delay={8} />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Silence" — hero keyword (130px, accent color NAVY) */}
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [6, 12, 24], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <SplitReveal
              text="Silence"
              delay={6}
              fontSize={130}
              fontWeight={900}
              fontFamily={playfair}
              color={NAVY}
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>

        {/* "speaks with power" — connector (delay ≤ 16, 54px) */}
        <div style={{ position: "absolute", left: 200, top: 1190 }}>
          <SplitReveal
            text="speaks with power"
            delay={10}
            fontSize={54}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={16} color={NAVY} />
      </div>

      {/* Z4 — Bokeh (gray tones) + parallax -0.3 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(10,10,10,0.05)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Volumes beyond words" (frames 68-144)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open spring (BIBLE: fast spring)
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.10, 1]);
  const oX = interpolate(op, [0, 1], [-40, 0]);

  // No exit — video ends on this scene
  const cam = useCamera(frame, "c2");

  // Hero lotus entrance — slide from bottom with spring heavy
  const lotusP = sp(fl, 3, FPS, SPRINGS.heavy);
  const lotusY = interpolate(lotusP, [0, 1], [600, 0]);
  const lotusOp = interpolate(lotusP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Grid opacity reveal
  const gridOp = interpolate(fl, [0, 15], [0, 0.5], {
    extrapolateLeft: "clamp",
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
          t="PEACE"
          f={fl}
          s="g2"
          fs={300}
          x={100}
          y={350}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — SVG line grid (different position) + Diagonal Light Beam + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGrid cx={400} cy={450} opacity={gridOp} />
        <DiagonalLightBeam />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Lotus flower hero + Starburst (gold, top-left) + parallax 0.55 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 500 - 300,
            transform: `translateY(${lotusY}px)`,
            opacity: lotusOp,
          }}
        >
          <LotusFlower frame={fl} />
        </div>
        <Starburst color={GOLD} size={450} x={-150} y={-150} />
      </div>

      {/* Z3 — Text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Volumes" — hero keyword (140px, accent color GOLD, CharStagger) */}
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [8, 14, 26], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="Volumes"
              delay={8}
              charGap={2}
              fontSize={140}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        {/* "beyond every word" — connector (delay ≤ 16, 52px) */}
        <div style={{ position: "absolute", left: 200, top: 1200 }}>
          <SplitReveal
            text="beyond every word"
            delay={12}
            fontSize={52}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={18} color={GOLD} />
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
export const WgIter3Silence: React.FC = () => {
  const frame = useCurrentFrame();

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

      {/* Thread — meditation ripple (above scenes, below effects) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <MeditationRipple frame={frame} />
      </div>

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
