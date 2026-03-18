/**
 * MonoBlobIter1 — Blue Light Tricks Your Clock
 * mono-blob template · iteration 1/5
 * Transcription: « La lumière bleue de ton écran trompe ton horloge interne.
 *   Ton corps pense qu'il fait jour à minuit. »
 * Subject: lumière bleue / horloge biologique / rythme circadien
 *
 * Layouts: S1=hero-center, S2=split-horizontal, S3=hero-bottom+text-top, S4=hero-peek-top
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Dots,
  Bokeh,
  ChromaticAberration,
  Ghost,
  LightLeak,
  ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

const { fontFamily: outfit } = loadOutfit("normal", {
  weights: ["300", "400", "800"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE (mono-blob monochrome) ─────────────────────────────────────────
const BG = "#f2f2f2";
const TX = "#1a1a1a";
const TX2 = "#888888";
const TX3 = "#b0b0b0";
const BLOB = "#0a0a0a";
const GRID_D = "#c8c8c8";
const GRID_L = "#e0e0e0";

// ─── SPRINGS ────────────────────────────────────────────────────────────────
const SP: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
  camOpen: { mass: 0.8, damping: 18, stiffness: 120 },
};
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number, seed: string) => ({
  wX: noise2D(`${seed}X`, f * 0.012, 0) * 3,
  wY: noise2D(`${seed}Y`, f * 0.01, 0.5) * 2,
  wR: noise2D(`${seed}R`, f * 0.008, 0.2) * 0.15,
  wZ: 1 + Math.sin(f * 0.05) * 0.001,
});
const prlx = (z: number, cx: number, cy: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const fac = factors[z] ?? 0;
  return { x: cx * fac, y: cy * fac };
};

// ─── ORGANIC BLOB (asymmetric, noise-modulated) ─────────────────────────────
const Blob: React.FC<{
  size: number;
  f: number;
  seed: string;
  blur?: number;
}> = ({ size, f, seed, blur = 20 }) => {
  const r = size / 2;
  const n = (s: string, off: number) =>
    noise2D(`${seed}${s}`, f * 0.015, off);
  const d = [
    n("a", 0) * 25,
    n("b", 1) * 20,
    n("c", 2) * 30,
    n("d", 3) * 18,
    n("e", 4) * 22,
    n("f", 5) * 28,
  ];
  const path = `M ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} C ${r * 1.7 + d[2]} ${r * 0.05}, ${r * 2.1 + d[3]} ${r * 0.55}, ${r * 1.85 + d[0]} ${r * 1.15} C ${r * 2.05} ${r * 1.55 + d[4]}, ${r * 1.6 + d[5]} ${r * 2.05}, ${r * 0.95 + d[1]} ${r * 1.95 + d[2]} C ${r * 0.35 + d[3]} ${r * 2.1 + d[0]}, ${r * 0.05} ${r * 1.55 + d[5]}, ${r * 0.12 + d[4]} ${r * 1.0} C ${r * 0.02 + d[2]} ${r * 0.5 + d[1]}, ${r * 0.35 + d[5]} ${r * 0.1}, ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} Z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={path} fill={BLOB} style={{ filter: `blur(${blur}px)` }} />
    </svg>
  );
};

// ─── SVG LINE GRID (with intersection dots — BIBLE MB3 lesson) ──────────────
const LineGrid: React.FC<{
  w: number;
  h: number;
  opacity: number;
  spacing?: number;
}> = ({ w, h, opacity, spacing = 40 }) => {
  const lines: React.ReactNode[] = [];
  const dots: React.ReactNode[] = [];
  for (let x = 0; x <= w; x += spacing)
    lines.push(
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} stroke={GRID_D} strokeWidth={0.5} />
    );
  for (let y = 0; y <= h; y += spacing)
    lines.push(
      <line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} stroke={GRID_D} strokeWidth={0.5} />
    );
  for (let x = 0; x <= w; x += spacing)
    for (let y = 0; y <= h; y += spacing)
      dots.push(
        <circle key={`d${x}_${y}`} cx={x} cy={y} r={1.5} fill={GRID_D} />
      );
  return (
    <svg width={w} height={h} style={{ opacity, position: "absolute" }}>
      {lines}
      {dots}
    </svg>
  );
};

// ─── DOT GRID CIRCLE ────────────────────────────────────────────────────────
const DotGrid: React.FC<{ diameter: number; opacity: number }> = ({
  diameter,
  opacity,
}) => {
  const r = diameter / 2;
  const dots: React.ReactNode[] = [];
  for (let x = -r; x <= r; x += 12)
    for (let y = -r; y <= r; y += 12)
      if (x * x + y * y <= r * r)
        dots.push(
          <circle key={`${x}${y}`} cx={r + x} cy={r + y} r={3} fill={GRID_D} />
        );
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

// ─── DASHED SELECTION BOX ───────────────────────────────────────────────────
const DashedBox: React.FC<{
  w: number;
  h: number;
  f: number;
  delay: number;
  children?: React.ReactNode;
}> = ({ w, h, f, delay, children }) => {
  const p = sp(f, delay, FPS, SP.elastic);
  const perim = 2 * (w + h);
  const off = interpolate(p, [0, 1], [perim, 0]);
  const cp = sp(f, delay + 12, FPS, SP.elastic);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <rect
          x={1}
          y={1}
          width={w - 2}
          height={h - 2}
          fill="none"
          stroke={TX}
          strokeWidth={2}
          strokeDasharray="8 6"
          strokeDashoffset={off}
        />
      </svg>
      {children && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {children}
        </div>
      )}
      <svg
        width={16}
        height={22}
        viewBox="0 0 12 20"
        style={{
          position: "absolute",
          right: -8,
          bottom: -11,
          transform: `scale(${interpolate(cp, [0, 1], [0, 1])})`,
          opacity: interpolate(cp, [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} />
      </svg>
    </div>
  );
};

// ─── BEZIER CURVE STROKE ────────────────────────────────────────────────────
const Curve: React.FC<{
  f: number;
  delay: number;
  y1: number;
  y2: number;
}> = ({ f, delay, y1, y2 }) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const off = interpolate(p, [0, 1], [1400, 0]);
  return (
    <svg width={1080} height={400} style={{ position: "absolute", left: 0 }}>
      <path
        d={`M 0 ${y1} C 300 ${y1 + 80}, 780 ${y2 - 60}, 1080 ${y2}`}
        fill="none"
        stroke={TX}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={1400}
        strokeDashoffset={off}
      />
    </svg>
  );
};

// ─── WORD CASCADE ───────────────────────────────────────────────────────────
const Words: React.FC<{
  words: Array<{ text: string; kw: boolean; size?: number }>;
  f: number;
  delay: number;
  x: number;
  y: number;
  align?: "center" | "left";
  fromDir?: "top" | "left" | "right" | "bottom" | "scale";
}> = ({ words, f, delay, x, y, align = "center", fromDir = "top" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: align === "center" ? "translateX(-50%)" : undefined,
      textAlign: align,
      display: "flex",
      flexDirection: "column",
      alignItems: align === "center" ? "center" : "flex-start",
    }}
  >
    {words.map((w, i) => {
      const d = delay + i * 4;
      const p = sp(f, d, FPS, SP.snappy);
      const sc = interpolate(p, [0, 1], [0.3, 1]);
      const op = interpolate(p, [0, 0.3], [0, 1], {
        extrapolateRight: "clamp",
      });
      const sz = w.size || (w.kw ? 88 : 48);
      const dirOff =
        fromDir === "left"
          ? interpolate(p, [0, 1], [-80, 0])
          : fromDir === "right"
            ? interpolate(p, [0, 1], [80, 0])
            : fromDir === "bottom"
              ? interpolate(p, [0, 1], [60, 0])
              : 0;
      const dirProp =
        fromDir === "left" || fromDir === "right"
          ? "translateX"
          : "translateY";
      let pulse = 1;
      if (w.kw) {
        const pp = sp(f, d + 8, FPS, SP.wobbly);
        pulse = interpolate(pp, [0, 0.5, 1], [1, 1.12, 1]);
      }
      return (
        <div
          key={i}
          style={{
            fontFamily: outfit,
            fontSize: sz,
            fontWeight: w.kw ? 800 : 300,
            color: w.kw ? TX : TX2,
            transform: `scale(${sc * pulse}) ${dirProp}(${dirOff}px)`,
            opacity: op,
            lineHeight: 0.95,
          }}
        >
          {w.text}
        </div>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  HERO SVG — Glowing Screen (S1)
// ═══════════════════════════════════════════════════════════════════════════════
const GlowingScreen: React.FC<{ f: number; delay: number }> = ({
  f,
  delay,
}) => {
  const p = sp(f, delay, FPS, SP.snappy);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg
      width={450}
      height={500}
      viewBox="0 0 450 500"
      style={{
        transform: `scale(${sc})`,
        opacity: op,
        transformOrigin: "center bottom",
      }}
    >
      <defs>
        <radialGradient id="screenGlow" cx="50%" cy="30%" r="60%">
          <stop offset="0%" stopColor={BLOB} stopOpacity={0.05} />
          <stop offset="50%" stopColor={BLOB} stopOpacity={0.12} />
          <stop offset="100%" stopColor={BLOB} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="screenBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BLOB} />
          <stop offset="80%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#333333" />
        </linearGradient>
      </defs>
      {/* Glow aura */}
      <ellipse cx={225} cy={160} rx={200} ry={180} fill="url(#screenGlow)" />
      {/* Phone body */}
      <rect
        x={135}
        y={120}
        width={180}
        height={320}
        rx={18}
        fill="url(#screenBody)"
      />
      {/* Screen inset */}
      <rect x={147} y={140} width={156} height={270} rx={6} fill={BG} opacity={0.15} />
      {/* Screen content lines */}
      <rect x={165} y={200} width={100} height={4} rx={2} fill={BG} opacity={0.08} />
      <rect x={165} y={220} width={70} height={4} rx={2} fill={BG} opacity={0.06} />
      <rect x={165} y={240} width={85} height={4} rx={2} fill={BG} opacity={0.07} />
      {/* Light rays emanating upward */}
      {[
        { angle: -35, len: 130 },
        { angle: -15, len: 150 },
        { angle: 0, len: 160 },
        { angle: 15, len: 150 },
        { angle: 35, len: 130 },
      ].map((ray, i) => {
        const rp = sp(f, delay + 4 + i * 3, FPS, SP.gentle);
        const rayOp = interpolate(rp, [0, 1], [0, 0.25 - i * 0.03]);
        const rad = (ray.angle * Math.PI) / 180;
        const x2 = 225 + Math.sin(rad) * ray.len;
        const y2 = 130 - Math.cos(rad) * ray.len;
        return (
          <line
            key={i}
            x1={225}
            y1={130}
            x2={x2}
            y2={y2}
            stroke={BLOB}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={rayOp}
          />
        );
      })}
      {/* Stand/base */}
      <rect x={195} y={440} width={60} height={8} rx={4} fill={BLOB} opacity={0.6} />
      <rect x={210} y={420} width={30} height={25} rx={2} fill={BLOB} opacity={0.4} />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  HERO SVG — Broken Clock (S2)
// ═══════════════════════════════════════════════════════════════════════════════
const BrokenClock: React.FC<{ f: number; delay: number }> = ({
  f,
  delay,
}) => {
  const p = sp(f, delay, FPS, SP.elastic);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  // Hands spin erratically
  const handAngle = noise2D("clkH", f * 0.04, 0) * 60 + f * 3;
  const minAngle = noise2D("clkM", f * 0.025, 1) * 45 - f * 1.5;
  return (
    <svg
      width={380}
      height={380}
      viewBox="0 0 380 380"
      style={{
        transform: `scale(${sc})`,
        opacity: op,
        transformOrigin: "center center",
      }}
    >
      <defs>
        <radialGradient id="clockFace" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="70%" stopColor={BLOB} />
          <stop offset="100%" stopColor={BLOB} />
        </radialGradient>
        <filter id="clockShadow">
          <feGaussianBlur stdDeviation="8" />
          <feOffset dy="4" />
          <feComposite in="SourceGraphic" />
        </filter>
      </defs>
      {/* Drop shadow */}
      <circle cx={190} cy={194} r={160} fill={BLOB} opacity={0.08} filter="url(#clockShadow)" />
      {/* Clock body */}
      <circle cx={190} cy={190} r={155} fill="url(#clockFace)" />
      {/* Inner ring */}
      <circle cx={190} cy={190} r={140} fill="none" stroke={BG} strokeWidth={1} opacity={0.12} />
      {/* Hour markers */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const inner = 125;
        const outer = 140;
        return (
          <line
            key={i}
            x1={190 + Math.sin(angle) * inner}
            y1={190 - Math.cos(angle) * inner}
            x2={190 + Math.sin(angle) * outer}
            y2={190 - Math.cos(angle) * outer}
            stroke={BG}
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            opacity={0.25}
            strokeLinecap="round"
          />
        );
      })}
      {/* Hour hand — spinning erratically */}
      <line
        x1={190}
        y1={190}
        x2={190 + Math.sin((handAngle * Math.PI) / 180) * 70}
        y2={190 - Math.cos((handAngle * Math.PI) / 180) * 70}
        stroke={BG}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.4}
      />
      {/* Minute hand — opposing direction */}
      <line
        x1={190}
        y1={190}
        x2={190 + Math.sin((minAngle * Math.PI) / 180) * 100}
        y2={190 - Math.cos((minAngle * Math.PI) / 180) * 100}
        stroke={BG}
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.35}
      />
      {/* Center dot */}
      <circle cx={190} cy={190} r={6} fill={BG} opacity={0.3} />
      {/* Crack lines */}
      <path
        d="M 230 80 L 245 130 L 260 115 L 275 155"
        fill="none"
        stroke={BG}
        strokeWidth={1.5}
        opacity={0.15}
        strokeLinecap="round"
      />
      <path
        d="M 100 260 L 115 240 L 105 225"
        fill="none"
        stroke={BG}
        strokeWidth={1}
        opacity={0.1}
        strokeLinecap="round"
      />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  HERO SVG — Sun/Moon Split (S3)
// ═══════════════════════════════════════════════════════════════════════════════
const SunMoonSplit: React.FC<{ f: number; delay: number }> = ({
  f,
  delay,
}) => {
  const p = sp(f, delay, FPS, SP.snappy);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  // Sun rays rotate slowly
  const sunRot = f * 0.5;
  return (
    <svg
      width={420}
      height={420}
      viewBox="0 0 420 420"
      style={{
        transform: `scale(${sc})`,
        opacity: op,
        transformOrigin: "center top",
      }}
    >
      <defs>
        <clipPath id="leftHalf">
          <rect x={0} y={0} width={210} height={420} />
        </clipPath>
        <clipPath id="rightHalf">
          <rect x={210} y={0} width={210} height={420} />
        </clipPath>
        <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#333" />
          <stop offset="60%" stopColor={BLOB} />
          <stop offset="100%" stopColor={BLOB} />
        </radialGradient>
      </defs>
      {/* Shadow */}
      <circle cx={210} cy={214} r={170} fill={BLOB} opacity={0.06} />
      {/* Left half — SUN */}
      <g clipPath="url(#leftHalf)">
        <circle cx={210} cy={210} r={150} fill="url(#sunGrad)" />
        {/* Sun rays */}
        {Array.from({ length: 8 }, (_, i) => {
          const angle = ((i * 45 + sunRot) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={210 + Math.cos(angle) * 115}
              y1={210 + Math.sin(angle) * 115}
              x2={210 + Math.cos(angle) * 155}
              y2={210 + Math.sin(angle) * 155}
              stroke={BG}
              strokeWidth={3}
              opacity={0.2}
              strokeLinecap="round"
            />
          );
        })}
        {/* Inner detail */}
        <circle cx={190} cy={195} r={20} fill={BG} opacity={0.05} />
      </g>
      {/* Right half — MOON */}
      <g clipPath="url(#rightHalf)">
        <circle cx={210} cy={210} r={150} fill={BLOB} />
        {/* Crescent cutout */}
        <circle cx={260} cy={190} r={110} fill={BG} opacity={0.08} />
        {/* Crater details */}
        <circle cx={270} cy={250} r={12} fill={BG} opacity={0.04} />
        <circle cx={300} cy={200} r={8} fill={BG} opacity={0.03} />
        <circle cx={250} cy={300} r={15} fill={BG} opacity={0.035} />
        {/* Stars */}
        <circle cx={340} cy={100} r={2} fill={BG} opacity={0.15} />
        <circle cx={370} cy={160} r={1.5} fill={BG} opacity={0.12} />
        <circle cx={350} cy={310} r={2} fill={BG} opacity={0.1} />
      </g>
      {/* Center dividing line */}
      <line
        x1={210}
        y1={60}
        x2={210}
        y2={360}
        stroke={BG}
        strokeWidth={2}
        opacity={0.15}
      />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  HERO SVG — Wave Rhythm (S4)
// ═══════════════════════════════════════════════════════════════════════════════
const WaveRhythm: React.FC<{ f: number; delay: number }> = ({
  f,
  delay,
}) => {
  const p = sp(f, delay, FPS, SP.gentle);
  const drawP = interpolate(p, [0, 1], [2200, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  // Generate path: regular left, chaotic right
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 4) {
    const norm = x / 1080;
    const regular = Math.sin(x * 0.025) * 50;
    const chaos = noise2D("wave", x * 0.008, f * 0.02) * 80 * norm;
    const y = 150 + regular * (1 - norm) + chaos;
    pts.push(`${x === 0 ? "M" : "L"} ${x} ${y}`);
  }
  return (
    <svg
      width={1080}
      height={300}
      style={{ position: "absolute", opacity: op }}
    >
      <path
        d={pts.join(" ")}
        fill="none"
        stroke={BLOB}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={2200}
        strokeDashoffset={drawP}
      />
      {/* Secondary thinner wave */}
      <path
        d={pts.join(" ")}
        fill="none"
        stroke={BLOB}
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.3}
        strokeDasharray={2200}
        strokeDashoffset={drawP + 200}
        transform="translate(0, 20)"
      />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: Screen Glow (hero-center layout)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 36;
  const fl = frame - S;
  if (fl < -4 || fl > E + 4) return null;

  const cam = useCam(fl, "i1s1");
  const oP = sp(fl, 0, FPS, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const contentOp = interpolate(fl, [1, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exit
  const eP = interpolate(fl, [E - 4, E], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eY = eP * -180;
  const eO = 1 - eP;

  const dotOp = interpolate(fl, [0, 12], [0, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p0 = prlx(0, cam.wX, cam.wY);
  const p1 = prlx(1, cam.wX, cam.wY);
  const p2 = prlx(2, cam.wX, cam.wY);
  const p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`,
        filter: `blur(${oB}px)`,
        opacity: eO * contentOp,
      }}
    >
      {/* Z0 — Ghost text */}
      <Ghost
        t="ÉCRAN"
        f={fl}
        s="g1i1"
        fs={260}
        x={-60}
        y={300}
        r={-4}
        c="rgba(0,0,0,0.025)"
        fontFamily={outfit}
      />
      {/* Z1 — Dot grid behind hero */}
      <div
        style={{
          position: "absolute",
          left: 540 - 200 + p1.x,
          top: 200 + p1.y,
        }}
      >
        <DotGrid diameter={400} opacity={dotOp} />
      </div>
      {/* Z1 — Bezier curve */}
      <div style={{ position: "absolute", top: 850 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={6} y1={80} y2={120} />
      </div>
      {/* Z2 — Screen hero, centered */}
      <div
        style={{
          position: "absolute",
          left: 540 - 225 + p2.x,
          top: 280 + p2.y,
        }}
      >
        <GlowingScreen f={fl} delay={0} />
      </div>
      {/* Z3 — Text below hero */}
      <Words
        words={[
          { text: "LUMIÈRE", kw: true, size: 96 },
          { text: "bleue", kw: false, size: 48 },
        ]}
        f={fl}
        delay={6}
        x={540}
        y={870}
        fromDir="bottom"
      />
      {/* Z4 — Foreground blobs */}
      <div
        style={{
          position: "absolute",
          left: -50 + p4.x,
          top: -40 + p4.y,
        }}
      >
        <Blob size={240} f={fl} seed="i1b1" blur={22} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 870 + p0.x,
          top: 1550 + p0.y,
        }}
      >
        <Blob size={200} f={fl} seed="i1b2" blur={18} />
      </div>
      {/* Lower filler — progress line */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 1500,
          width: 680,
          height: 3,
          background: GRID_D,
          opacity: interpolate(fl, [10, 16], [0, 0.4], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          borderRadius: 2,
        }}
      />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Problem: Clock Tricked (split-horizontal layout)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 34;
  const E = 72;
  const fl = frame - S;
  const dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;

  const cam = useCam(fl, "i1s2");
  const oP = sp(fl, 0, FPS, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [20, 0]);
  const contentOp = interpolate(fl, [1, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const eP = interpolate(fl, [dur - 4, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eY = eP * -180;
  const eO = 1 - eP;

  const gridOp = interpolate(fl, [0, 14], [0, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p0 = prlx(0, cam.wX, cam.wY);
  const p1 = prlx(1, cam.wX, cam.wY);
  const p2 = prlx(2, cam.wX, cam.wY);
  const p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`,
        filter: `blur(${oB}px)`,
        opacity: eO * contentOp,
      }}
    >
      {/* Z0 — Ghost */}
      <Ghost
        t="CLOCK"
        f={fl}
        s="g2i1"
        fs={280}
        x={400}
        y={200}
        r={3}
        c="rgba(0,0,0,0.02)"
        fontFamily={outfit}
      />
      {/* Z0 — Line grid */}
      <div
        style={{
          position: "absolute",
          left: 100 + p0.x,
          top: 400 + p0.y,
        }}
      >
        <LineGrid w={400} h={500} opacity={gridOp} />
      </div>
      {/* Z2 — Clock hero, right side */}
      <div
        style={{
          position: "absolute",
          left: 600 + p2.x,
          top: 480 + p2.y,
        }}
      >
        <BrokenClock f={fl} delay={2} />
      </div>
      {/* Z2 — Dashed box with text, left side */}
      <div
        style={{
          position: "absolute",
          left: 100 + p2.x,
          top: 550 + p2.y,
        }}
      >
        <DashedBox w={420} h={280} f={fl} delay={4}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontFamily: outfit,
                fontSize: 40,
                fontWeight: 300,
                color: TX2,
                opacity: interpolate(
                  sp(fl, 10, FPS, SP.snappy),
                  [0, 0.3],
                  [0, 1],
                  { extrapolateRight: "clamp" }
                ),
                transform: `scale(${interpolate(
                  sp(fl, 10, FPS, SP.snappy),
                  [0, 1],
                  [0.3, 1]
                )})`,
              }}
            >
              ton
            </div>
            <div
              style={{
                fontFamily: outfit,
                fontSize: 80,
                fontWeight: 800,
                color: TX,
                opacity: interpolate(
                  sp(fl, 12, FPS, SP.snappy),
                  [0, 0.3],
                  [0, 1],
                  { extrapolateRight: "clamp" }
                ),
                transform: `scale(${interpolate(
                  sp(fl, 12, FPS, SP.snappy),
                  [0, 1],
                  [0.3, 1]
                )})`,
                lineHeight: 0.95,
              }}
            >
              HORLOGE
            </div>
            <div
              style={{
                fontFamily: outfit,
                fontSize: 44,
                fontWeight: 300,
                color: TX2,
                opacity: interpolate(
                  sp(fl, 16, FPS, SP.snappy),
                  [0, 0.3],
                  [0, 1],
                  { extrapolateRight: "clamp" }
                ),
                transform: `scale(${interpolate(
                  sp(fl, 16, FPS, SP.snappy),
                  [0, 1],
                  [0.3, 1]
                )})`,
              }}
            >
              trompée
            </div>
          </div>
        </DashedBox>
      </div>
      {/* Z4 — Blobs */}
      <div
        style={{
          position: "absolute",
          left: 860 + p4.x,
          top: -50 + p4.y,
        }}
      >
        <Blob size={260} f={fl} seed="i1b3" blur={20} />
      </div>
      <div
        style={{
          position: "absolute",
          left: -60 + p0.x,
          top: 1500 + p0.y,
        }}
      >
        <Blob size={190} f={fl} seed="i1b4" blur={16} />
      </div>
      {/* Lower filler — dots separator */}
      <div
        style={{
          position: "absolute",
          top: 1450 + p1.y,
          left: 200 + p1.x,
        }}
      >
        <DotGrid
          diameter={250}
          opacity={interpolate(fl, [8, 16], [0, 0.18], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Detail: Day at Midnight (hero-bottom, text-top)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 70;
  const E = 108;
  const fl = frame - S;
  const dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;

  const cam = useCam(fl, "i1s3");
  const oP = sp(fl, 0, FPS, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const contentOp = interpolate(fl, [1, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Screen shake on "MINUIT" accent (frame ~14)
  const skD = Math.max(0, 1 - (fl - 14) / 10);
  const skX = fl >= 14 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 14 ? Math.cos(fl * 5.5) * 3 * skD : 0;

  const eP = interpolate(fl, [dur - 4, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eY = eP * -180;
  const eO = 1 - eP;

  const dotOp = interpolate(fl, [0, 14], [0, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chrI = interpolate(fl, [12, 14, 24, 26], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p0 = prlx(0, cam.wX, cam.wY);
  const p1 = prlx(1, cam.wX, cam.wY);
  const p2 = prlx(2, cam.wX, cam.wY);
  const p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`,
        filter: `blur(${oB}px)`,
        opacity: eO * contentOp,
      }}
    >
      {/* Z0 — Ghost */}
      <Ghost
        t="MINUIT"
        f={fl}
        s="g3i1"
        fs={240}
        x={50}
        y={600}
        r={-2}
        c="rgba(0,0,0,0.02)"
        fontFamily={outfit}
      />
      {/* Z1 — Dot grid behind illustration */}
      <div
        style={{
          position: "absolute",
          left: 540 - 250 + p1.x,
          top: 900 + p1.y,
        }}
      >
        <DotGrid diameter={500} opacity={dotOp} />
      </div>
      {/* Z1 — Bezier curve divider */}
      <div style={{ position: "absolute", top: 750 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={2} y1={100} y2={60} />
      </div>
      {/* Z3 — Text top area */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 350,
          transform: "translateX(-50%)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: outfit,
            fontSize: 36,
            fontWeight: 300,
            color: TX2,
            transform: `scale(${interpolate(
              sp(fl, 2, FPS, SP.snappy),
              [0, 1],
              [0.3, 1]
            )})`,
            opacity: interpolate(sp(fl, 2, FPS, SP.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          ton corps pense
        </div>
        <div
          style={{
            fontFamily: outfit,
            fontSize: 110,
            fontWeight: 800,
            color: TX,
            transform: `scale(${interpolate(
              sp(fl, 6, FPS, SP.elastic),
              [0, 1],
              [0.3, 1]
            )})`,
            opacity: interpolate(sp(fl, 6, FPS, SP.elastic), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            lineHeight: 0.95,
          }}
        >
          JOUR
        </div>
        <div
          style={{
            fontFamily: outfit,
            fontSize: 36,
            fontWeight: 300,
            color: TX2,
            transform: `scale(${interpolate(
              sp(fl, 10, FPS, SP.snappy),
              [0, 1],
              [0.3, 1]
            )})`,
            opacity: interpolate(
              sp(fl, 10, FPS, SP.snappy),
              [0, 0.3],
              [0, 1],
              { extrapolateRight: "clamp" }
            ),
          }}
        >
          à
        </div>
        <ChromaticAberration intensity={chrI * 5}>
          <div
            style={{
              fontFamily: outfit,
              fontSize: 110,
              fontWeight: 800,
              color: TX,
              transform: `scale(${interpolate(
                sp(fl, 14, FPS, SP.elastic),
                [0, 1],
                [0.3, 1]
              )})`,
              opacity: interpolate(
                sp(fl, 14, FPS, SP.elastic),
                [0, 0.3],
                [0, 1],
                { extrapolateRight: "clamp" }
              ),
              lineHeight: 0.95,
              textShadow: `0 0 60px rgba(26,26,26,0.2), 0 0 120px rgba(26,26,26,0.1)`,
            }}
          >
            MINUIT
          </div>
        </ChromaticAberration>
      </div>
      {/* Z2 — Sun/Moon split, bottom */}
      <div
        style={{
          position: "absolute",
          left: 540 - 210 + p2.x,
          top: 1100 + p2.y,
        }}
      >
        <SunMoonSplit f={fl} delay={4} />
      </div>
      {/* Z4 — Blobs */}
      <div
        style={{
          position: "absolute",
          left: -70 + p4.x,
          top: 800 + p4.y,
        }}
      >
        <Blob size={270} f={fl} seed="i1b5" blur={22} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 900 + p0.x,
          top: 1300 + p0.y,
        }}
      >
        <Blob size={210} f={fl} seed="i1b6" blur={18} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 4 — CTA: Internal Rhythm (hero-peek-top layout)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 106;
  const E = 144;
  const fl = frame - S;
  const dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;

  const cam = useCam(fl, "i1s4");
  const oP = sp(fl, 0, FPS, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const contentOp = interpolate(fl, [1, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final scene: fade to blur instead of hard exit
  const eP = interpolate(fl, [dur - 10, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eB = eP * 4;
  const eO = 1 - eP;

  const dotOp = interpolate(fl, [0, 14], [0, 0.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chrI = interpolate(fl, [10, 12, 22, 24], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p0 = prlx(0, cam.wX, cam.wY);
  const p1 = prlx(1, cam.wX, cam.wY);
  const p2 = prlx(2, cam.wX, cam.wY);
  const p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`,
        filter: `blur(${oB + eB}px)`,
        opacity: eO * contentOp,
      }}
    >
      {/* Z0 — Ghost */}
      <Ghost
        t="RYTHME"
        f={fl}
        s="g4i1"
        fs={220}
        x={200}
        y={450}
        r={2}
        c="rgba(0,0,0,0.02)"
        fontFamily={outfit}
      />
      {/* Z2 — Wave rhythm peeking from top */}
      <div
        style={{
          position: "absolute",
          left: 0 + p2.x,
          top: -50 + p2.y,
        }}
      >
        <WaveRhythm f={fl} delay={0} />
      </div>
      {/* Z1 — Dot grid bottom-right */}
      <div
        style={{
          position: "absolute",
          left: 600 + p1.x,
          top: 1300 + p1.y,
        }}
      >
        <DotGrid diameter={350} opacity={dotOp} />
      </div>
      {/* Z2 — Dashed box framing keyword */}
      <div
        style={{
          position: "absolute",
          left: 540 - 300 + p2.x,
          top: 750 + p2.y,
        }}
      >
        <DashedBox w={600} h={250} f={fl} delay={4}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontFamily: outfit,
                fontSize: 44,
                fontWeight: 300,
                color: TX2,
                opacity: interpolate(
                  sp(fl, 8, FPS, SP.snappy),
                  [0, 0.3],
                  [0, 1],
                  { extrapolateRight: "clamp" }
                ),
                transform: `scale(${interpolate(
                  sp(fl, 8, FPS, SP.snappy),
                  [0, 1],
                  [0.3, 1]
                )})`,
              }}
            >
              rythme
            </div>
            <ChromaticAberration intensity={chrI * 5}>
              <div
                style={{
                  fontFamily: outfit,
                  fontSize: 80,
                  fontWeight: 800,
                  color: TX,
                  opacity: interpolate(
                    sp(fl, 10, FPS, SP.elastic),
                    [0, 0.3],
                    [0, 1],
                    { extrapolateRight: "clamp" }
                  ),
                  transform: `scale(${interpolate(
                    sp(fl, 10, FPS, SP.elastic),
                    [0, 1],
                    [0.3, 1]
                  )})`,
                  lineHeight: 0.95,
                  textShadow: `0 0 60px rgba(26,26,26,0.15), 0 0 120px rgba(26,26,26,0.08)`,
                }}
              >
                CIRCADIEN
              </div>
            </ChromaticAberration>
          </div>
        </DashedBox>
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
          color: TX3,
          opacity: interpolate(fl, [18, 24], [0, 0.6], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        iteration test
      </div>
      {/* Z4 — Blobs */}
      <div
        style={{
          position: "absolute",
          left: -60 + p4.x,
          top: 400 + p4.y,
        }}
      >
        <Blob size={220} f={fl} seed="i1b7" blur={18} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 880 + p0.x,
          top: 1500 + p0.y,
        }}
      >
        <Blob size={250} f={fl} seed="i1b8" blur={22} />
      </div>
      {/* Lower filler — thin line */}
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 1600,
          width: 480,
          height: 2,
          background: GRID_L,
          opacity: interpolate(fl, [12, 18], [0, 0.45], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          borderRadius: 1,
        }}
      />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
export const MonoBlobIter1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      {/* Global effects */}
      <Dots f={frame} n={10} c={GRID_D} sp={0.25} sd="mbi1d" />
      <Bokeh f={frame} n={4} c={TX2} sd="mbi1bk" />
      <LightLeak progress={interpolate(frame, [2, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color="rgba(26,26,26,0.08)" />
      <ScanLineFlash progress={interpolate(frame, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.2)" />
    </AbsoluteFill>
  );
};
