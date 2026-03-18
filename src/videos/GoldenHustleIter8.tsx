/**
 * GoldenHustleIter8 — "Les fractales sont partout"
 * Golden Hustle iteration 8/10 — fractales/patterns/nature
 *
 * SAFE MARGINS 10%: left≥130, right≥108, top≥192, bottom≥192
 * SVG heroes UNIQUE per scene (FractalTree, KochSnowflake, FibonacciSpiral)
 * Blob opacity 0.85 (semi-transparent)
 * Frame 0 hero visible 0.4+, contentOp=0.8
 * Camera blur MAX 2px
 * Accent entrances: CharStagger S1, SplitReveal S2, scale-explode S3
 * Layouts: S1=hero-left-offset+text-right, S2=hero-fullbleed-bg+text-center, S3=hero-bottom-peek+text-top
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const W = 1080;
const H = 1920;
// 10% safe margins (left≥130 per spec)
const SL = 130; // safe left
const SR = 108; // safe right
const ST = 192; // safe top
const SB = 192; // safe bottom

// ═════════════════════════════════════════════════════════════════════════════
// SVG — FRACTAL TREE (branching recursive pattern) — UNIQUE to S1
// ═════════════════════════════════════════════════════════════════════════════
const FractalTreeSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;
  const sway = Math.sin(frame * 0.03) * 2;

  // Recursive branch generator
  const branches: Array<{ x1: number; y1: number; x2: number; y2: number; w: number; op: number; depth: number }> = [];
  const generateBranches = (
    x: number, y: number, angle: number, length: number, width: number, depth: number
  ) => {
    if (depth > 7 || length < 8) return;
    const swayAngle = sway * depth * 0.008;
    const endX = x + Math.cos(angle + swayAngle) * length;
    const endY = y + Math.sin(angle + swayAngle) * length;
    const noiseVal = noise2D("ftree", depth * 0.3, frame * 0.008);
    branches.push({
      x1: x, y1: y, x2: endX, y2: endY,
      w: width, op: 0.4 + (1 - depth / 8) * 0.5, depth,
    });
    const branchAngle = 0.45 + noiseVal * 0.12;
    const shrink = 0.68 + noiseVal * 0.06;
    generateBranches(endX, endY, angle - branchAngle, length * shrink, width * 0.72, depth + 1);
    generateBranches(endX, endY, angle + branchAngle, length * shrink, width * 0.72, depth + 1);
  };

  const trunkLen = size * 0.2;
  generateBranches(cx, size * 0.88, -Math.PI / 2, trunkLen, 6, 0);

  // Leaf nodes at branch tips (depth >= 5)
  const leaves = branches.filter(b => b.depth >= 5);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="tree-glow8"><feGaussianBlur stdDeviation="8" /></filter>
        <radialGradient id="tree-halo8">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={size * 0.5} r={size * 0.42} fill="url(#tree-halo8)" />

      {/* Glow branches */}
      {branches.map((b, i) => (
        <line key={`g${i}`} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2}
          stroke={NEON} strokeWidth={b.w + 3} opacity={b.op * 0.15}
          filter="url(#tree-glow8)" strokeLinecap="round" />
      ))}

      {/* Main branches */}
      {branches.map((b, i) => (
        <line key={i} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2}
          stroke={NEON} strokeWidth={b.w} opacity={b.op}
          strokeLinecap="round" />
      ))}

      {/* Leaf circles at tips */}
      {leaves.map((l, i) => {
        const pulse = Math.sin(frame * 0.08 + i * 1.3) * 0.2 + 0.4;
        return (
          <circle key={`leaf${i}`} cx={l.x2} cy={l.y2} r={3 + Math.sin(frame * 0.06 + i) * 1.5}
            fill={NEON} opacity={pulse} />
        );
      })}

      {/* Root base */}
      <ellipse cx={cx} cy={size * 0.9} rx={size * 0.12} ry={size * 0.02}
        fill={NEON} opacity={0.08} />

      {/* Deco ring */}
      <circle cx={cx} cy={size * 0.48} r={size * 0.4} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08}
        strokeDasharray="6 10" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — KOCH SNOWFLAKE (geometric fractal) — UNIQUE to S2
// ═════════════════════════════════════════════════════════════════════════════
const KochSnowflakeSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = 1 + Math.sin(frame * 0.035) * 0.01;
  const rot = frame * 0.15;

  // Koch curve subdivision
  const kochSubdivide = (
    ax: number, ay: number, bx: number, by: number, depth: number
  ): Array<[number, number]> => {
    if (depth === 0) return [[bx, by]];
    const dx = bx - ax;
    const dy = by - ay;
    const p1x = ax + dx / 3;
    const p1y = ay + dy / 3;
    const p2x = ax + 2 * dx / 3;
    const p2y = ay + 2 * dy / 3;
    // Peak point (equilateral triangle outward)
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const h = Math.sqrt(3) / 6;
    const peakX = mx - dy * h * 2;
    const peakY = my + dx * h * 2;
    return [
      ...kochSubdivide(ax, ay, p1x, p1y, depth - 1),
      ...kochSubdivide(p1x, p1y, peakX, peakY, depth - 1),
      ...kochSubdivide(peakX, peakY, p2x, p2y, depth - 1),
      ...kochSubdivide(p2x, p2y, bx, by, depth - 1),
    ];
  };

  // Start with equilateral triangle
  const r = size * 0.35;
  const tri: Array<[number, number]> = [0, 1, 2].map(i => {
    const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

  // Generate Koch snowflake (depth 4)
  const kochDepth = 4;
  let kochPoints: Array<[number, number]> = [tri[0]];
  for (let i = 0; i < 3; i++) {
    const next = (i + 1) % 3;
    kochPoints = kochPoints.concat(
      kochSubdivide(tri[i][0], tri[i][1], tri[next][0], tri[next][1], kochDepth)
    );
  }

  const pathD = kochPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";

  // Inner Koch at smaller scale (depth 3)
  const r2 = size * 0.18;
  const tri2: Array<[number, number]> = [0, 1, 2].map(i => {
    const a = (i * 2 * Math.PI) / 3 - Math.PI / 2 + Math.PI;
    return [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2] as [number, number];
  });
  let innerPoints: Array<[number, number]> = [tri2[0]];
  for (let i = 0; i < 3; i++) {
    const next = (i + 1) % 3;
    innerPoints = innerPoints.concat(
      kochSubdivide(tri2[i][0], tri2[i][1], tri2[next][0], tri2[next][1], 3)
    );
  }
  const innerPathD = innerPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";

  // Sparkle vertices
  const sparkles = kochPoints.filter((_, i) => i % 32 === 0);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe}) rotate(${rot}deg)`, transformOrigin: "center center" }}>
      <defs>
        <filter id="koch-glow8"><feGaussianBlur stdDeviation="12" /></filter>
        <radialGradient id="koch-halo8">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.1" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={size * 0.44} fill="url(#koch-halo8)" />

      {/* Glow */}
      <path d={pathD} fill="none" stroke={NEON} strokeWidth={4}
        filter="url(#koch-glow8)" opacity={0.2} />

      {/* Main snowflake */}
      <path d={pathD} fill="rgba(10,8,0,0.35)" stroke={NEON} strokeWidth={2.5} opacity={0.7} />

      {/* Inner inverted snowflake */}
      <path d={innerPathD} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.3}
        strokeDasharray="3 5" />

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={6} fill={NEON}
        opacity={0.4 + Math.sin(frame * 0.07) * 0.15} />

      {/* Sparkle vertices */}
      {sparkles.map((s, i) => (
        <circle key={i} cx={s[0]} cy={s[1]} r={2.5}
          fill={NEON} opacity={Math.max(0, Math.sin(frame * 0.1 + i * 2)) * 0.5} />
      ))}

      {/* Outer deco ring */}
      <circle cx={cx} cy={cy} r={r * 1.3} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08} strokeDasharray="4 12" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — FIBONACCI SPIRAL (golden ratio spiral) — UNIQUE to S3
// ═════════════════════════════════════════════════════════════════════════════
const FibonacciSpiralSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;
  const rot = frame * 0.25;

  // Golden spiral — parametric
  const phi = 1.618033988749;
  const spiralPoints: Array<[number, number]> = [];
  const totalTurns = 4;
  const steps = 200;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * totalTurns * Math.PI * 2;
    const r = 8 * Math.pow(phi, t / (Math.PI * 2));
    const maxR = size * 0.4;
    const clampedR = Math.min(r, maxR);
    if (r > maxR) break;
    spiralPoints.push([
      cx + Math.cos(t) * clampedR,
      cy + Math.sin(t) * clampedR,
    ]);
  }

  const spiralD = spiralPoints.length > 1
    ? spiralPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ")
    : "";

  // Fibonacci rectangles (golden rectangles)
  const fibs = [1, 1, 2, 3, 5, 8, 13, 21];
  const scale = size * 0.015;
  const rects: Array<{ x: number; y: number; w: number; h: number; a: number }> = [];
  let rx = cx;
  let ry = cy;
  let dir = 0;
  for (let i = 0; i < Math.min(fibs.length, 6); i++) {
    const s = fibs[i] * scale;
    rects.push({ x: rx, y: ry, w: s, h: s, a: dir * 90 });
    // Move to next position based on direction
    const directions = [
      [s, 0], [0, s], [-s, 0], [0, -s],
    ];
    rx += directions[dir % 4][0] * 0.5;
    ry += directions[dir % 4][1] * 0.5;
    dir++;
  }

  // Seed dots along spiral
  const seedDots = spiralPoints.filter((_, i) => i % 12 === 0);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe}) rotate(${rot}deg)`, transformOrigin: "center center" }}>
      <defs>
        <filter id="spiral-glow8"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="spiral-halo8">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={size * 0.44} fill="url(#spiral-halo8)" />

      {/* Golden rectangles */}
      {rects.map((r, i) => (
        <rect key={`r${i}`} x={r.x - r.w / 2} y={r.y - r.h / 2}
          width={r.w} height={r.h}
          fill="none" stroke={NEON} strokeWidth={1} opacity={0.12 + i * 0.03}
          transform={`rotate(${r.a} ${r.x} ${r.y})`} />
      ))}

      {/* Spiral glow */}
      {spiralD && (
        <path d={spiralD} fill="none" stroke={NEON} strokeWidth={5}
          filter="url(#spiral-glow8)" opacity={0.2} />
      )}

      {/* Main spiral */}
      {spiralD && (
        <path d={spiralD} fill="none" stroke={NEON} strokeWidth={3} opacity={0.65}
          strokeLinecap="round" />
      )}

      {/* Seed dots along spiral */}
      {seedDots.map((s, i) => {
        const pulse = Math.sin(frame * 0.09 + i * 1.5) * 0.3 + 0.4;
        return (
          <circle key={i} cx={s[0]} cy={s[1]} r={3}
            fill={NEON} opacity={pulse} />
        );
      })}

      {/* Center phi symbol area */}
      <circle cx={cx} cy={cy} r={12} fill="rgba(10,8,0,0.6)"
        stroke={NEON} strokeWidth={2} opacity={0.5} />
      <circle cx={cx} cy={cy} r={4} fill={NEON}
        opacity={0.4 + Math.sin(frame * 0.06) * 0.15} />

      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08} strokeDasharray="5 10" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION — semi-transparent (0.85)
// ═════════════════════════════════════════════════════════════════════════════
const BlobTransition: React.FC<{
  frame: number; startFrame: number; duration: number;
  fromDirection?: "left" | "right" | "top";
}> = ({ frame, startFrame, duration, fromDirection = "left" }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;
  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);
  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut })
    : fl <= holdEnd ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  if (coverage < 0.01) return null;
  const ox = fromDirection === "left" ? -300 : fromDirection === "right" ? 300 : 0;
  const oy = fromDirection === "top" ? -400 : 0;
  const bx = 540 + ox * (1 - coverage);
  const by = 960 + oy * (1 - coverage);
  const baseR = 1400 * coverage;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const n = noise2D("b8", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf8"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf8)" opacity={0.5} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Fractal Tree LEFT-OFFSET + text RIGHT (CharStagger accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g8s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g8s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g8s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -300; const eYv = eP * -200; const eS = 1 + eP * 0.12; const eRot = eP * -2; const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Tree hero entrance
  const treeP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const treeScale = interpolate(treeP, [0, 1], [0.9, 1], { extrapolateRight: "clamp" });
  const treeOp = interpolate(treeP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "FRACTALES" label
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "PARTOUT" — CharStagger accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 180, damping: 16, mass: 1 });
  const accentOp = interpolate(accentP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.15, 0.5, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="FRACTAL" f={fl} s="g8g1" fs={300} x={-80} y={250} r={-4} c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>
        {/* Z1 — grid deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Fractal Tree hero LEFT-OFFSET */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g8d1" />
          <div style={{
            position: "absolute", left: -60, top: 350,
            transform: `scale(${treeScale})`, opacity: treeOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <FractalTreeSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — RIGHT side */}
        <div style={{
          position: "absolute", left: 500, top: 500, width: W - 500, height: 800,
          background: "linear-gradient(270deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.5) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text RIGHT (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "FRACTALES" */}
          <div style={{ position: "absolute", top: 700, left: 540, right: SR, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              FRACTALES
            </span>
          </div>
          {/* "PARTOUT" — CharStagger */}
          <div style={{ position: "absolute", top: 790, left: 530, right: SR, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <CharStagger
                text="PARTOUT"
                delay={IMPACT}
                fontSize={110}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g8bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — Koch Snowflake FULLBLEED BG + text CENTER (SplitReveal accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76; const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g8s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g8s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g8s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 250; const eB = eP * 12; const eS = 1 + eP * 0.08;
  const exitOp = interpolate(eP, [0, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Koch hero BG — low opacity for fullbleed
  const kochBgOp = interpolate(fl, [0, 10], [0.1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "UN SEUL" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "PATTERN" — SplitReveal accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScaleY = interpolate(accentP, [0, 1], [0, 1]);
  const accentScaleX = interpolate(accentP, [0, 1], [1.3, 1]);
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Koch as BG (low opacity 0.15) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="KOCH" f={fl} s="g8g2" fs={350} x={-60} y={200} r={-3} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{ position: "absolute", left: 540 - 475, top: 200, opacity: kochBgOp }}>
            <KochSnowflakeSVG frame={fl} size={950} />
          </div>
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g8d2" />
        </div>

        {/* Text scrim — center band */}
        <div style={{
          position: "absolute", left: 0, top: 750, width: W, height: 700,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.6) 20%, rgba(10,8,0,0.65) 80%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text CENTER (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 900, left: SL, right: SR, textAlign: "center",
            opacity: t1op,
          }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              UN SEUL
            </span>
          </div>
          <div style={{ position: "absolute", top: 1000, left: SL, right: SR, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scaleY(${accentScaleY}) scaleX(${accentScaleX})`,
                opacity: accentOp, transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 140,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>PATTERN</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g8bk2" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — Fibonacci Spiral BOTTOM-PEEK + text TOP (scale-explode accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g8s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g8s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g8s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.06; const eB = eP * 8; const exitOp = 1 - eP;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Spiral hero — BOTTOM-PEEK (partially visible at bottom)
  const spiralP = sp(fl, 0, fps, { stiffness: 100, damping: 18, mass: 0.9 });
  const spiralScale = interpolate(spiralP, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });
  const spiralOp = interpolate(spiralP, [0, 0.05], [0.4, 0.85], { extrapolateRight: "clamp" });
  const spiralY = interpolate(spiralP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });

  // "À L'INFINI" text — TOP position
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "RÉPÉTÉ" — scale-explode accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="INFINI" f={fl} s="g8g3" fs={380} x={-100} y={200} r={-5} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Spiral hero BOTTOM-PEEK */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g8d3" />
          <div style={{
            position: "absolute", left: 540 - 475, top: 1000 + spiralY,
            transform: `scale(${spiralScale})`, opacity: spiralOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center top",
          }}>
            <FibonacciSpiralSVG frame={fl} size={950} />
          </div>
        </div>

        {/* Text scrim — TOP band for text */}
        <div style={{
          position: "absolute", left: 0, top: ST - 40, width: W, height: 600,
          background: "linear-gradient(180deg, rgba(10,8,0,0.55) 0%, rgba(10,8,0,0.65) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text TOP (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: ST + 180, left: SL, right: SR, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
              À L'INFINI
            </span>
          </div>
          <div style={{ position: "absolute", top: ST + 280, left: SL, right: SR, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 150,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.9)`,
                  letterSpacing: "-0.01em",
                }}>RÉPÉTÉ</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g8bk3" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={18} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={158} duration={18} fromDirection="left" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
