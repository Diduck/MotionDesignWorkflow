/**
 * WgIter5Less — "Less But Better" (White Gallery template)
 * Iteration 5: Dieter Rams philosophy, 2 scenes, 144 frames @ 24fps
 * ALL CUMULATIVE IMPROVEMENTS:
 * - Layout D (full-width statement) for S1, Layout E (asymmetric wrap) for S2
 * - Starburst 780-800px with compositional link to hero
 * - Grid 800x800px with INTERSECTION DOTS (graph-paper look)
 * - Minimal effects (grain 0.012, vignette 0.08, edgeBlur 3)
 * - Subtle directional light beam
 * - Typography: secondary 80px, connector 60px (not too small vs 140px hero)
 * - Clean scene transition (no bleed-through)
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

const DOUBLE_SHADOW =
  "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG LINE GRID WITH INTERSECTION DOTS (ITER-4/5) ────────────────────────
const SvgLineGridDots: React.FC<{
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
      {/* Horizontal lines */}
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
      {/* Vertical lines */}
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
      {/* Intersection dots — graph-paper richness */}
      {Array.from({ length: rows + 1 }, (_, r) =>
        Array.from({ length: cols + 1 }, (_, c) => (
          <circle
            key={`d${r}_${c}`}
            cx={x + c * spacing}
            cy={y + r * spacing}
            r={1.5}
            fill="#c8c8c8"
            opacity={op}
          />
        )),
      )}
    </svg>
  );
};

// ─── DIAGONAL LIGHT BEAM ────────────────────────────────────────────────────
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

// ─── DECORATIVE ARC ─────────────────────────────────────────────────────────
const DecorativeArc: React.FC<{
  frame: number;
  delay: number;
  d: string;
  x: number;
  y: number;
}> = ({ frame, delay, d, x, y }) => {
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
      style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}
    >
      <path d={d} fill="none" stroke="#c8c8c8" strokeWidth={2} strokeDasharray={`${p * 900}`} />
    </svg>
  );
};

// ─── STARBURST ──────────────────────────────────────────────────────────────
const Starburst: React.FC<{
  color: string;
  size: number;
  x: number;
  y: number;
}> = ({ color, size, x, y }) => {
  const outerR = size / 2;
  const innerR = outerR * 0.38;
  const pts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${outerR + Math.cos(a) * r},${outerR + Math.sin(a) * r}`);
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}
    >
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
};

// ─── BRAUN RADIO SVG (S1 hero — Dieter Rams iconic radio) ──────────────────
const BraunRadio: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.114) * 4;
  return (
    <svg
      width={600}
      height={600}
      viewBox="0 0 600 600"
      style={{ transform: `translateY(${breathe}px)`, filter: DOUBLE_SHADOW }}
    >
      <defs>
        <linearGradient id="br-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8f6f2" />
          <stop offset="40%" stopColor="#f0ede7" />
          <stop offset="100%" stopColor="#e8e4dc" />
        </linearGradient>
        <linearGradient id="br-dial" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8d38a" />
          <stop offset="50%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#a08040" />
        </linearGradient>
        <linearGradient id="br-speaker" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#d8d4cc" />
          <stop offset="100%" stopColor="#c8c4bc" />
        </linearGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse cx={300} cy={530} rx={200} ry={20} fill="rgba(0,0,0,0.06)" />

      {/* Body — rounded rectangle */}
      <rect x={100} y={100} width={400} height={400} rx={20} fill="url(#br-body)" />
      {/* Body edge highlight */}
      <rect x={100} y={100} width={400} height={400} rx={20} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={1} />

      {/* Speaker grille — horizontal lines */}
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={`sp${i}`}
          x1={140}
          y1={140 + i * 16}
          x2={460}
          y2={140 + i * 16}
          stroke="url(#br-speaker)"
          strokeWidth={3}
        />
      ))}

      {/* Divider line */}
      <line x1={130} y1={345} x2={470} y2={345} stroke="#d0ccc4" strokeWidth={1} />

      {/* Gold dial — large circle */}
      <circle cx={220} cy={420} r={45} fill="url(#br-dial)" />
      <circle cx={220} cy={420} r={38} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
      {/* Dial marker */}
      <line x1={220} y1={385} x2={220} y2={395} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />

      {/* Small dial */}
      <circle cx={350} cy={420} r={25} fill="url(#br-dial)" />
      <circle cx={350} cy={420} r={20} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={0.5} />

      {/* Frequency window */}
      <rect x={400} y={400} width={50} height={40} rx={4} fill="#f0f0e8" />
      <text x={410} y={425} fontSize={10} fill="#666" fontFamily="sans-serif">MHz</text>

      {/* Brand text */}
      <text x={140} y={380} fontSize={14} fill="#999" fontFamily="sans-serif" fontWeight={300} letterSpacing={3}>BRAUN</text>
    </svg>
  );
};

// ─── CALCULATOR SVG (S2 hero — Braun ET66) ──────────────────────────────────
const BraunCalculator: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.105) * 5;
  const btnColors = ["#1a1a5e", "#2b2b8a", "#3b3ba0", "#c9a84c", "#333"];
  return (
    <svg
      width={380}
      height={520}
      viewBox="0 0 380 520"
      style={{ transform: `translateY(${breathe}px)`, filter: DOUBLE_SHADOW }}
    >
      <defs>
        <linearGradient id="calc-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="50%" stopColor="#222" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </linearGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse cx={190} cy={500} rx={140} ry={12} fill="rgba(0,0,0,0.06)" />

      {/* Body */}
      <rect x={30} y={20} width={320} height={460} rx={16} fill="url(#calc-body)" />
      <rect x={30} y={20} width={320} height={460} rx={16} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />

      {/* Display */}
      <rect x={60} y={50} width={260} height={60} rx={4} fill="#3a4a3a" />
      <text x={280} y={95} fontSize={32} fill="#8aba8a" fontFamily="monospace" textAnchor="end">10</text>

      {/* Button grid — 5 rows x 4 cols */}
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => {
          const bx = 70 + c * 68;
          const by = 140 + r * 65;
          const ci = (r * 4 + c) % btnColors.length;
          return (
            <g key={`b${r}${c}`}>
              <circle cx={bx} cy={by} r={22} fill={btnColors[ci]} />
              <circle cx={bx} cy={by} r={19} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={0.5} />
              {/* Button highlight */}
              <circle cx={bx - 5} cy={by - 6} r={8} fill="rgba(255,255,255,0.08)" />
            </g>
          );
        }),
      )}

      {/* Brand */}
      <text x={60} y={480} fontSize={11} fill="#666" fontFamily="sans-serif" fontWeight={300} letterSpacing={2}>BRAUN</text>
    </svg>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; delay: number; color: string; x: number; y: number }> = ({
  frame, delay, color, x, y,
}) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, opacity: p }}>
      <div style={{ width: `${p * 100}%`, height: 1, backgroundColor: color, opacity: 0.3 }} />
      <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 5, height: 5, borderRadius: "50%",
              backgroundColor: color, opacity: i <= Math.ceil(p * 3) ? 0.35 : 0.1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ─── THREAD RING ────────────────────────────────────────────────────────────
const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 260], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <circle cx={540} cy={850} r={r} fill="none" stroke="#c8c8c8" strokeWidth={3} opacity={0.35} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Less, but better." (frames 0-72) — LAYOUT D: Full-Width Statement
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [30, 0]);

  // Exit: blur + scale + opacity fade (ITER-4: clean transition)
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });

  const cam = useCamera(frame, "c1");

  // Hero radio — slide from bottom
  const heroP = sp(fl, 6, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [600, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        opacity: xOp,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="LESS" f={fl} s="g1" fs={350} x={100} y={120} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid with dots + Light beam + Dots particles */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={80} y={60} w={850} h={800} opacity={gridOp} />
        <DiagonalLightBeam angle={130} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Starburst (top-left, 800px) + Arc + Hero radio (center-bottom) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Starburst color={GOLD} size={800} x={-200} y={-250} />
        <DecorativeArc frame={fl} delay={8} d="M0,100 Q200,0 400,150 Q480,250 450,380" x={550} y={400} />

        {/* Radio — Layout D: center-bottom y=900-1300 */}
        <div
          style={{
            position: "absolute",
            left: 540 - 300,
            top: 820,
            transform: `translateY(${heroY}px)`,
            opacity: heroOp,
          }}
        >
          <BraunRadio frame={fl} />
        </div>
      </div>

      {/* Z3 — Text upper-third (Layout D: y=300-600, LARGE) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Less," — hero keyword 150px, accent GOLD */}
        <div style={{ position: "absolute", left: 180, top: 320 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [4, 10, 22], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <SplitReveal
              text="Less,"
              delay={4}
              fontSize={150}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>

        {/* "but better." — secondary 82px, italic */}
        <div style={{ position: "absolute", left: 200, top: 490 }}>
          <SplitReveal
            text="but better."
            delay={10}
            fontSize={82}
            fontWeight={700}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        <LowerDeco frame={fl} delay={18} color={GOLD} x={180} y={1550} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Every detail serves a purpose." (frames 68-144) — LAYOUT E
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);
  const oX = interpolate(op, [0, 1], [-25, 0]);

  const cam = useCamera(frame, "c2");

  // Hero calculator — slide from left (Layout E: object left side)
  const heroP = sp(fl, 4, FPS, SPRINGS.heavy);
  const heroX = interpolate(heroP, [0, 1], [-500, 0]);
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
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="PURPOSE" f={fl} s="g2" fs={260} x={-40} y={250} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid with dots + Light beam (different angle) + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={120} y={150} w={800} h={780} opacity={gridOp} />
        <DiagonalLightBeam angle={142} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Starburst (right edge, 780px) + Arc + Hero calculator (left side) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Starburst color={NAVY} size={780} x={680} y={450} />
        <DecorativeArc frame={fl} delay={10} d="M500,300 Q300,50 100,200 Q30,300 80,380" x={50} y={300} />

        {/* Calculator — Layout E: left side y=400-700 */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 380,
            transform: `translateX(${heroX}px)`,
            opacity: heroOp,
          }}
        >
          <BraunCalculator frame={fl} />
        </div>
      </div>

      {/* Z3 — Text wraps right of object (Layout E: y=500-900, right-aligned) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Every detail" — connector 60px */}
        <div style={{ position: "absolute", left: 500, top: 480 }}>
          <SplitReveal
            text="Every detail"
            delay={8}
            fontSize={60}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "serves a" — secondary 76px */}
        <div style={{ position: "absolute", left: 520, top: 570 }}>
          <SplitReveal
            text="serves a"
            delay={12}
            fontSize={76}
            fontWeight={700}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "purpose." — hero keyword 120px, accent NAVY */}
        <div style={{ position: "absolute", left: 480, top: 680 }}>
          <ChromaticAberration
            intensity={interpolate(fl, [16, 22, 34], [0, 1.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            <CharStagger
              text="purpose."
              delay={16}
              charGap={2}
              fontSize={120}
              fontWeight={900}
              fontFamily={playfair}
              color={NAVY}
              from="bottom"
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>

        <LowerDeco frame={fl} delay={22} color={NAVY} x={500} y={840} />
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
export const WgIter5Less: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
        <ThreadRing frame={frame} />
      </div>

      {/* Effects — MINIMAL per white-gallery template */}
      <LightLeak
        progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.012} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
