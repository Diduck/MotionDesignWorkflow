/**
 * WgIter4Invisible — "Design Is Invisible" (White Gallery template)
 * Iteration 4: industrial design, 2 scenes, 144 frames @ 24fps
 * ITER-4 IMPROVEMENTS APPLIED:
 * - Layout B (text-centered) for S1, Layout C (diagonal balance) for S2
 * - Starburst 800px (up from 500)
 * - Grid 750x750px (70%+ coverage)
 * - Minimal effects (grain 0.012, vignette 0.08, edgeBlur 3)
 * - Subtle light beam (directional shadow, not white wash)
 * - Starburst-object compositional link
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
  weights: ["400", "700"],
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

// ─── SVG LINE GRID (ITER-3: 750x750px, 70%+ coverage) ──────────────────────
const SvgLineGrid: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
}> = ({ x, y, w, h, opacity: op }) => {
  const spacing = 25;
  const cols = Math.ceil(w / spacing);
  const rows = Math.ceil(h / spacing);
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line
          key={`h${i}`}
          x1={x}
          y1={y + i * spacing}
          x2={x + w}
          y2={y + i * spacing}
          stroke="#c8c8c8"
          strokeWidth={1}
          opacity={op}
        />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={x + i * spacing}
          y1={y}
          x2={x + i * spacing}
          y2={y + h}
          stroke="#c8c8c8"
          strokeWidth={1}
          opacity={op}
        />
      ))}
    </svg>
  );
};

// ─── DIAGONAL LIGHT BEAM (ITER-3: subtle directional, NOT white wash) ───────
const DiagonalLightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`,
      pointerEvents: "none",
    }}
  />
);

// ─── DECORATIVE ARC LINE ────────────────────────────────────────────────────
const DecorativeArc: React.FC<{
  frame: number;
  delay: number;
  path: string;
  x: number;
  y: number;
}> = ({ frame, delay, path, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], {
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
        left: x,
        top: y,
        opacity: 0.6 * p,
        pointerEvents: "none",
      }}
    >
      <path
        d={path}
        fill="none"
        stroke="#c8c8c8"
        strokeWidth={2}
        strokeDasharray={`${p * 900}`}
        strokeDashoffset={0}
      />
    </svg>
  );
};

// ─── STARBURST SHAPE (ITER-3: 700-900px, compositionally linked) ────────────
const Starburst: React.FC<{
  color: string;
  size: number;
  x: number;
  y: number;
}> = ({ color, size, x, y }) => {
  const outerR = size / 2;
  const innerR = outerR * 0.38;
  const points: string[] = [];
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

// ─── GLASSES SVG (S1 hero — invisible design = transparent glasses) ─────────
const GlassesSvg: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.114) * 4;
  return (
    <svg
      width={550}
      height={350}
      viewBox="0 0 550 350"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        <linearGradient id="gl-frame" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#1a1a5e" />
          <stop offset="50%" stopColor="#2b2b8a" />
          <stop offset="100%" stopColor="#1a1a5e" />
        </linearGradient>
        <linearGradient id="gl-lens" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="rgba(200,220,255,0.15)" />
          <stop offset="50%" stopColor="rgba(180,200,240,0.08)" />
          <stop offset="100%" stopColor="rgba(200,220,255,0.12)" />
        </linearGradient>
      </defs>

      {/* Left lens */}
      <ellipse cx={175} cy={170} rx={100} ry={90} fill="url(#gl-lens)" />
      <ellipse cx={175} cy={170} rx={100} ry={90} fill="none" stroke="url(#gl-frame)" strokeWidth={5} />
      {/* Lens reflection */}
      <path d="M110,130 Q150,100 190,120" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />

      {/* Right lens */}
      <ellipse cx={375} cy={170} rx={100} ry={90} fill="url(#gl-lens)" />
      <ellipse cx={375} cy={170} rx={100} ry={90} fill="none" stroke="url(#gl-frame)" strokeWidth={5} />
      {/* Lens reflection */}
      <path d="M310,130 Q350,100 390,120" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />

      {/* Bridge */}
      <path d="M275,170 C280,140 290,135 300,170" fill="none" stroke="url(#gl-frame)" strokeWidth={4} />

      {/* Left temple */}
      <path d="M75,155 L0,130" fill="none" stroke="url(#gl-frame)" strokeWidth={4} strokeLinecap="round" />

      {/* Right temple */}
      <path d="M475,155 L550,130" fill="none" stroke="url(#gl-frame)" strokeWidth={4} strokeLinecap="round" />

      {/* Nose pads */}
      <circle cx={260} cy={200} r={4} fill="#1a1a5e" opacity={0.5} />
      <circle cx={290} cy={200} r={4} fill="#1a1a5e" opacity={0.5} />
    </svg>
  );
};

// ─── DOOR HANDLE SVG (S2 hero — good design you never notice) ───────────────
const DoorHandle: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.105) * 5;
  return (
    <svg
      width={450}
      height={500}
      viewBox="0 0 450 500"
      style={{
        transform: `translateY(${breathe}px)`,
        filter: DOUBLE_SHADOW,
      }}
    >
      <defs>
        <linearGradient id="dh-body" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#a08040" />
          <stop offset="30%" stopColor="#c9a84c" />
          <stop offset="60%" stopColor="#e8d38a" />
          <stop offset="80%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#a08040" />
        </linearGradient>
        <linearGradient id="dh-plate" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#d4b86a" />
          <stop offset="50%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#a08040" />
        </linearGradient>
        <radialGradient id="dh-lock" cx="0.5" cy="0.4" r="0.5">
          <stop offset="0%" stopColor="#2b2b2b" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </radialGradient>
      </defs>

      {/* Back plate — rounded rectangle */}
      <rect x={165} y={30} width={120} height={440} rx={60} fill="url(#dh-plate)" />
      {/* Plate highlight */}
      <rect x={180} y={40} width={30} height={420} rx={15} fill="rgba(255,255,255,0.15)" />

      {/* Lock cylinder */}
      <circle cx={225} cy={380} r={18} fill="url(#dh-lock)" />
      <rect x={221} y={368} width={8} height={24} rx={2} fill="#444" />

      {/* Handle lever */}
      <path
        d="M225,180 L225,200 Q225,220 245,220 L380,220 Q400,220 400,200 L400,180 Q400,160 380,160 L245,160 Q225,160 225,180 Z"
        fill="url(#dh-body)"
      />
      {/* Handle highlight */}
      <path
        d="M240,168 L370,168"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Handle underside shadow */}
      <path
        d="M240,215 L370,215"
        fill="none"
        stroke="rgba(0,0,0,0.1)"
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Handle end — rounded cap */}
      <ellipse cx={390} cy={190} rx={15} ry={35} fill="url(#dh-body)" />
      <ellipse cx={387} cy={185} rx={5} ry={20} fill="rgba(255,255,255,0.2)" />
    </svg>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; delay: number; color: string; y: number }> = ({
  frame,
  delay,
  color,
  y,
}) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ position: "absolute", left: 140, top: y, right: 140, opacity: p }}>
      <div style={{ width: `${p * 100}%`, height: 1, backgroundColor: color, opacity: 0.3 }} />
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

// ─── THREAD: EXPANDING RING ─────────────────────────────────────────────────
const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const maxR = 280;
  const expand = interpolate(frame, [0, 144], [0, 1], { extrapolateRight: "clamp" });
  const r = expand * maxR;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <circle
        cx={540}
        cy={900}
        r={r}
        fill="none"
        stroke="#c8c8c8"
        strokeWidth={3}
        opacity={0.35}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Good design is Invisible" (frames 0-72) — LAYOUT B: Text-Centered
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [30, 0]);

  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);

  const cam = useCamera(frame, "c1");

  // Hero glasses — slide from bottom (Layout B: object at bottom)
  const heroP = sp(fl, 6, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [500, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Grid opacity reveal
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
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
      {/* Z0 — Ghost text */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost
          t="INVISIBLE"
          f={fl}
          s="g1"
          fs={280}
          x={-60}
          y={200}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Grid (750x750 coverage) + Light beam + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGrid x={100} y={80} w={800} h={750} opacity={gridOp} />
        <DiagonalLightBeam angle={135} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Starburst (top-left, 800px, Layout B) + hero object (bottom) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Starburst top-left — 40% cropped */}
        <Starburst color={NAVY} size={800} x={-280} y={-200} />

        {/* Arc from top-right area */}
        <DecorativeArc
          frame={fl}
          delay={8}
          path="M500,50 Q300,200 100,180 Q50,250 120,350"
          x={300}
          y={100}
        />

        {/* Glasses hero — bottom of frame, partially cropped */}
        <div
          style={{
            position: "absolute",
            left: 540 - 275,
            top: 1250,
            transform: `translateY(${heroY}px)`,
            opacity: heroOp,
          }}
        >
          <GlassesSvg frame={fl} />
        </div>
      </div>

      {/* Z3 — Text CENTERED in frame (Layout B: y=600-1000) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Good design" — connector text, centered */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center" }}>
          <SplitReveal
            text="Good design"
            delay={4}
            fontSize={68}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "is Invisible" — hero keyword, accent color, centered, LARGE */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center" }}>
          <ChromaticAberration
            intensity={interpolate(fl, [10, 16, 28], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="is Invisible"
              delay={10}
              charGap={2}
              fontSize={130}
              fontWeight={900}
              fontFamily={playfair}
              color={NAVY}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        <LowerDeco frame={fl} delay={18} color={NAVY} y={1620} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "When it works, you never notice it." (frames 68-144) — LAYOUT C
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);
  const oX = interpolate(op, [0, 1], [-30, 0]);

  const cam = useCamera(frame, "c2");

  // Hero door handle — slide from right (Layout C: object top-right)
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroX = interpolate(heroP, [0, 1], [600, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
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
          t="WORKS"
          f={fl}
          s="g2"
          fs={300}
          x={200}
          y={350}
          c="rgba(10,10,10,0.03)"
          fontFamily={playfair}
        />
      </div>

      {/* Z1 — Grid (780x800 coverage) + Light beam (different angle) + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGrid x={150} y={200} w={780} h={800} opacity={gridOp} />
        <DiagonalLightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Starburst (bottom-left, 850px, Layout C) + hero (top-right) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Starburst bottom-left — 40% cropped */}
        <Starburst color={GOLD} size={850} x={-340} y={1100} />

        {/* Arc from center flowing right */}
        <DecorativeArc
          frame={fl}
          delay={10}
          path="M0,300 Q150,50 350,200 Q450,300 480,100"
          x={200}
          y={650}
        />

        {/* Door handle hero — top-right (Layout C: object y=200-500) */}
        <div
          style={{
            position: "absolute",
            left: 500,
            top: 250,
            transform: `translateX(${heroX}px)`,
            opacity: heroOp,
          }}
        >
          <DoorHandle frame={fl} />
        </div>
      </div>

      {/* Z3 — Text center-left (Layout C: y=800-1100) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "When it works," — connector */}
        <div style={{ position: "absolute", left: 120, top: 850 }}>
          <SplitReveal
            text="When it works,"
            delay={8}
            fontSize={56}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "you never" — secondary phrase */}
        <div style={{ position: "absolute", left: 140, top: 940 }}>
          <SplitReveal
            text="you never"
            delay={12}
            fontSize={72}
            fontWeight={700}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "notice it." — hero keyword, accent GOLD */}
        <div style={{ position: "absolute", left: 160, top: 1040 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [16, 22, 34], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="notice it."
              delay={16}
              charGap={2}
              fontSize={110}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        <LowerDeco frame={fl} delay={22} color={GOLD} y={1200} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const WgIter4Invisible: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      {/* Thread ring (above scenes, below effects) */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
        <ThreadRing frame={frame} />
      </div>

      {/* Effects stack — ITER-3: MINIMAL values for white-gallery */}
      <LightLeak
        progress={interpolate(frame, [0, 10, 20], [0, 0.25, 0], {
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 78, 88], [0, 0.25, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      {/* ITER-3 FIX: minimal effects — NO visible dark edges */}
      <Grain opacity={0.012} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
