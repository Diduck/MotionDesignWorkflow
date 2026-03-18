/**
 * GoldenHustleIter6 — "Le jeûne intermittent active l'autophagie"
 * Golden Hustle iteration 6/10 — autophagie/cellules/recyclage
 *
 * SAFE MARGINS 10%: left≥108, right≥108, top≥192, bottom≥192
 * SVG heroes UNIQUE per scene (Cell, RecycleCycle, BodyGlow)
 * Blob opacity 0.85 (semi-transparent)
 * Frame 0 hero visible 0.4+, contentOp=0.8
 * Camera blur MAX 2px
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
import { Typewriter, sp } from "../lib/toolkit";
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
// 10% safe margins
const SL = 108; // safe left
const SR = 108; // safe right
const ST = 192; // safe top
const SB = 192; // safe bottom

// ═════════════════════════════════════════════════════════════════════════════
// SVG — CELL with membrane & organelles (UNIQUE to S1)
// ═════════════════════════════════════════════════════════════════════════════
const CellSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const membraneR = size * 0.38;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.012;
  const pulseOp = 0.5 + Math.sin(frame * 0.07) * 0.15;

  // Organic membrane path (irregular circle with noise)
  const membranePts = 20;
  const membranePath = Array.from({ length: membranePts + 1 }, (_, i) => {
    const angle = (i / membranePts) * Math.PI * 2;
    const noiseVal = noise2D("cell", i * 0.4, frame * 0.015);
    const r = membraneR * (1 + noiseVal * 0.12);
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    return `${i === 0 ? "M" : "L"} ${px} ${py}`;
  }).join(" ") + " Z";

  // Organelles (mitochondria, lysosomes)
  const organelles = [
    { x: cx - size * 0.12, y: cy - size * 0.08, rx: 35, ry: 18, rot: 30, type: "mito" },
    { x: cx + size * 0.15, y: cy + size * 0.05, rx: 28, ry: 14, rot: -20, type: "mito" },
    { x: cx - size * 0.05, y: cy + size * 0.18, rx: 15, ry: 15, rot: 0, type: "lyso" },
    { x: cx + size * 0.08, y: cy - size * 0.15, rx: 12, ry: 12, rot: 0, type: "lyso" },
    { x: cx + size * 0.2, y: cy - size * 0.12, rx: 10, ry: 10, rot: 0, type: "lyso" },
  ];

  // Debris particles being consumed
  const debris = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + frame * 0.02;
    const dist = membraneR * (0.5 + Math.sin(frame * 0.05 + i) * 0.15);
    const fadePhase = Math.sin(frame * 0.08 + i * 1.2);
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      r: 4 + fadePhase * 2,
      op: fadePhase > 0 ? fadePhase * 0.4 : 0,
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="cell-glow6"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="cell-halo6">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="nucleus-grad6">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.7" />
          <stop offset="60%" stopColor={TX_PRIMARY} stopOpacity="0.3" />
          <stop offset="100%" stopColor="#1A1500" stopOpacity="0.1" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.44} fill="url(#cell-halo6)" />

      {/* Membrane */}
      <path d={membranePath} fill="rgba(10,8,0,0.5)" stroke={NEON} strokeWidth={3} />
      <path d={membranePath} fill="none" stroke={NEON} strokeWidth={2}
        filter="url(#cell-glow6)" opacity={0.35} />

      {/* Nucleus */}
      <circle cx={cx} cy={cy} r={size * 0.1} fill="url(#nucleus-grad6)"
        stroke={NEON} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={size * 0.04} fill="#0a0804"
        stroke={TX_PRIMARY} strokeWidth={1} opacity={0.6} />

      {/* Organelles */}
      {organelles.map((o, i) => (
        <g key={i} transform={`rotate(${o.rot} ${o.x} ${o.y})`}>
          <ellipse cx={o.x} cy={o.y} rx={o.rx} ry={o.ry}
            fill={o.type === "mito" ? "rgba(255,228,77,0.12)" : "rgba(212,56,44,0.15)"}
            stroke={o.type === "mito" ? NEON : "#D43030"} strokeWidth={1.5} opacity={0.6} />
          {o.type === "mito" && (
            <line x1={o.x - o.rx * 0.5} y1={o.y} x2={o.x + o.rx * 0.5} y2={o.y}
              stroke={NEON} strokeWidth={0.8} opacity={0.3}
              strokeDasharray="3 4" />
          )}
        </g>
      ))}

      {/* Debris being consumed (autophagy) */}
      {debris.map((d, i) => (
        <circle key={`deb${i}`} cx={d.x} cy={d.y} r={d.r}
          fill={i % 2 === 0 ? "#D43030" : TX_PRIMARY} opacity={d.op} />
      ))}

      {/* Deco ring */}
      <circle cx={cx} cy={cy} r={membraneR * 1.15} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.1}
        strokeDasharray="5 8" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — RECYCLE CYCLE (circular arrows + debris) — UNIQUE to S2
// ═════════════════════════════════════════════════════════════════════════════
const RecycleCycleSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.3;
  const rot = frame * 0.8;
  const pulseOp = 0.5 + Math.sin(frame * 0.06) * 0.15;

  // 3 arrows in a circle
  const arrows = [0, 120, 240].map((baseAngle) => {
    const a1 = ((baseAngle + rot) * Math.PI) / 180;
    const a2 = (((baseAngle + 100) + rot) * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * r;
    const y2 = cy + Math.sin(a2) * r;
    // Control point for arc
    const aMid = (a1 + a2) / 2;
    const cpx = cx + Math.cos(aMid) * r * 1.3;
    const cpy = cy + Math.sin(aMid) * r * 1.3;
    return { x1, y1, x2, y2, cpx, cpy, a2 };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="cycle-glow6"><feGaussianBlur stdDeviation="8" /></filter>
        <radialGradient id="cycle-halo6">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <marker id="arrowhead6" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <polygon points="0 0, 10 4, 0 8" fill={NEON} />
        </marker>
      </defs>

      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#cycle-halo6)" />

      {/* 3 curved arrows */}
      {arrows.map((a, i) => (
        <path key={i}
          d={`M ${a.x1} ${a.y1} Q ${a.cpx} ${a.cpy} ${a.x2} ${a.y2}`}
          fill="none" stroke={NEON} strokeWidth={4}
          markerEnd="url(#arrowhead6)" opacity={0.7}
        />
      ))}

      {/* Glow version */}
      {arrows.map((a, i) => (
        <path key={`g${i}`}
          d={`M ${a.x1} ${a.y1} Q ${a.cpx} ${a.cpy} ${a.x2} ${a.y2}`}
          fill="none" stroke={NEON} strokeWidth={6}
          filter="url(#cycle-glow6)" opacity={0.2}
        />
      ))}

      {/* Center icon — recycled cell */}
      <circle cx={cx} cy={cy} r={size * 0.08} fill="rgba(10,8,0,0.6)"
        stroke={NEON} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={size * 0.04} fill={NEON} opacity={pulseOp} />

      {/* Debris dots around */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2 + frame * 0.015;
        const dist = r * (1.3 + Math.sin(frame * 0.04 + i) * 0.1);
        const fadeP = Math.max(0, Math.sin(frame * 0.06 + i * 0.8));
        return (
          <circle key={`rd${i}`}
            cx={cx + Math.cos(angle) * dist}
            cy={cy + Math.sin(angle) * dist}
            r={5} fill="#D43030" opacity={fadeP * 0.35}
          />
        );
      })}

      {/* Outer deco ring */}
      <circle cx={cx} cy={cy} r={r * 1.4} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.1} strokeDasharray="4 10" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — BODY GLOW (abstract torso silhouette with internal glow) — UNIQUE to S3
// ═════════════════════════════════════════════════════════════════════════════
const BodyGlowSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const breathe = Math.sin(frame * 0.04) * 3;
  const glowPulse = 0.3 + Math.sin(frame * 0.06) * 0.15;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="body-glow6"><feGaussianBlur stdDeviation="15" /></filter>
        <radialGradient id="body-inner6" cx="50%" cy="40%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.5" />
          <stop offset="50%" stopColor={TX_PRIMARY} stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="body-fill6" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0804" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1A1500" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* Inner glow (purification) */}
      <ellipse cx={cx} cy={size * 0.38 + breathe} rx={size * 0.18} ry={size * 0.25}
        fill="url(#body-inner6)" opacity={glowPulse} />

      {/* Abstract torso — smooth curves */}
      <path
        d={`M ${cx} ${size * 0.08 + breathe}
            C ${cx + size * 0.08} ${size * 0.05 + breathe} ${cx + size * 0.12} ${size * 0.08 + breathe} ${cx + size * 0.12} ${size * 0.15 + breathe}
            C ${cx + size * 0.18} ${size * 0.18 + breathe} ${cx + size * 0.25} ${size * 0.22} ${cx + size * 0.22} ${size * 0.35}
            L ${cx + size * 0.2} ${size * 0.55}
            C ${cx + size * 0.18} ${size * 0.7} ${cx + size * 0.15} ${size * 0.85} ${cx + size * 0.1} ${size * 0.92}
            L ${cx - size * 0.1} ${size * 0.92}
            C ${cx - size * 0.15} ${size * 0.85} ${cx - size * 0.18} ${size * 0.7} ${cx - size * 0.2} ${size * 0.55}
            L ${cx - size * 0.22} ${size * 0.35}
            C ${cx - size * 0.25} ${size * 0.22} ${cx - size * 0.18} ${size * 0.18 + breathe} ${cx - size * 0.12} ${size * 0.15 + breathe}
            C ${cx - size * 0.12} ${size * 0.08 + breathe} ${cx - size * 0.08} ${size * 0.05 + breathe} ${cx} ${size * 0.08 + breathe} Z`}
        fill="url(#body-fill6)" stroke={NEON} strokeWidth={3}
      />

      {/* Glow outline */}
      <path
        d={`M ${cx} ${size * 0.08 + breathe}
            C ${cx + size * 0.08} ${size * 0.05 + breathe} ${cx + size * 0.12} ${size * 0.08 + breathe} ${cx + size * 0.12} ${size * 0.15 + breathe}
            C ${cx + size * 0.18} ${size * 0.18 + breathe} ${cx + size * 0.25} ${size * 0.22} ${cx + size * 0.22} ${size * 0.35}`}
        fill="none" stroke={NEON} strokeWidth={2}
        filter="url(#body-glow6)" opacity={0.3}
      />

      {/* Head */}
      <circle cx={cx} cy={size * 0.06 + breathe} r={size * 0.055}
        fill="#0a0804" stroke={NEON} strokeWidth={2.5} />

      {/* Internal sparkles (cleansing) */}
      {Array.from({ length: 5 }, (_, i) => {
        const sparkY = size * 0.25 + i * size * 0.1 + breathe;
        const sparkX = cx + Math.sin(frame * 0.1 + i * 1.5) * size * 0.08;
        const sparkOp = Math.max(0, Math.sin(frame * 0.12 + i * 0.9)) * 0.6;
        return (
          <circle key={i} cx={sparkX} cy={sparkY} r={3}
            fill={NEON} opacity={sparkOp} />
        );
      })}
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
    const n = noise2D("b6", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf6"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf6)" opacity={0.5} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Cell RIGHT + text LEFT-stacked
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g6s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g6s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g6s1r", fl * 0.008, 0.2) * 0.35;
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

  // Cell hero entrance
  const cellP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const cellScale = interpolate(cellP, [0, 1], [0.9, 1], { extrapolateRight: "clamp" });
  const cellOp = interpolate(cellP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "JEÛNE" small text
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "AUTOPHAGIE" — Typewriter accent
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
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CELL" f={fl} s="g6g1" fs={350} x={-80} y={250} r={-4} c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Cell hero RIGHT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g6d1" />
          <div style={{
            position: "absolute", left: 280, top: 350,
            transform: `scale(${cellScale})`, opacity: cellOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <CellSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — LEFT side for stacked text */}
        <div style={{
          position: "absolute", left: 0, top: 500, width: 550, height: 800,
          background: "linear-gradient(90deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.5) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text LEFT-stacked (SAFE MARGINS 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "JEÛNE" */}
          <div style={{ position: "absolute", top: 700, left: SL, right: W - 500, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              JEÛNE
            </span>
          </div>
          {/* "AUTOPHAGIE" — Typewriter */}
          <div style={{ position: "absolute", top: 800, left: SL, right: W - 550, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <Typewriter
                text="AUTOPHAGIE"
                delay={IMPACT}
                fontSize={100}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g6bk1" />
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
// SCENE 2 — RecycleCycle top-offset + text bottom-right
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76; const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g6s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g6s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g6s2r", fl * 0.008, 0.2) * 0.35;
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

  // Recycle hero
  const cycleP = sp(fl, 2, fps, { stiffness: 100, damping: 18, mass: 0.8 });
  const cycleScale = interpolate(cycleP, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
  const cycleOp = interpolate(cycleP, [0, 0.1], [0.5, 1], { extrapolateRight: "clamp" });
  const cycleRot = interpolate(cycleP, [0, 1], [-20, 0]);

  // "TES CELLULES" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "RECYCLENT" — SplitReveal style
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CYCLE" f={fl} s="g6g2" fs={300} x={-60} y={200} r={-3} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — RecycleCycle TOP-OFFSET */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g6d2" />
          <div style={{
            position: "absolute", left: 140, top: 250,
            transform: `scale(${cycleScale}) rotate(${cycleRot}deg)`, opacity: cycleOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <RecycleCycleSVG frame={fl} size={800} />
          </div>
        </div>

        {/* Text scrim bottom-right */}
        <div style={{
          position: "absolute", left: 350, top: 1050, width: W - 350, height: 600,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 30%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text BOTTOM-RIGHT (SAFE 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1200, left: 400, right: SR, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 44, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              TES CELLULES
            </span>
          </div>
          <div style={{ position: "absolute", top: 1300, left: 380, right: SR }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scaleY(${accentScaleY}) scaleX(${accentScaleX})`,
                opacity: accentOp, transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 130,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>RECYCLENT</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g6bk2" />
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
// SCENE 3 — BodyGlow BG fullbleed + text CENTER
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g6s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g6s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g6s3r", fl * 0.008, 0.2) * 0.35;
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

  // Body glow BG — low opacity (CORRECTION: max 0.15 for bg)
  const bodyBgOp = interpolate(fl, [0, 10], [0.1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "DE TON CORPS" text
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "NETTOYAGE" — scale-explode accent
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
        {/* Z0 — BodyGlow as BG (low opacity 0.15) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CLEAN" f={fl} s="g6g3" fs={380} x={-100} y={200} r={-5} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{ position: "absolute", left: 540 - 400, top: 200, opacity: bodyBgOp }}>
            <BodyGlowSVG frame={fl} size={800} />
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
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g6d3" />
        </div>

        {/* Text scrim — center band */}
        <div style={{
          position: "absolute", left: 0, top: 700, width: W, height: 800,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.6) 20%, rgba(10,8,0,0.65) 80%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text CENTER (SAFE 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 880, left: SL, right: SR, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
              DE TON CORPS
            </span>
          </div>
          <div style={{ position: "absolute", top: 980, left: SL, right: SR, textAlign: "center" }}>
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
                }}>NETTOYAGE</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g6bk3" />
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
export const GoldenHustleIter6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={18} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      {/* Overlap-clean S2→S3 */}
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
