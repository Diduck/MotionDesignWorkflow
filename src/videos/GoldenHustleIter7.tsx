/**
 * GoldenHustleIter7 — "L'acier est plus résistant que le diamant en flexion"
 * Golden Hustle iteration 7 — matériaux/force/flexibilité — acier vs diamant
 *
 * SAFE MARGINS 10%: left≥130, right≥108, top≥192, bottom≥192
 * SVG heroes UNIQUE per scene (SteelBar, DiamondShatter, ShieldArmor)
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
import { KineticLine, TextScramble, sp } from "../lib/toolkit";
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
const SL = 130; // safe left (10% = 108, bumped to 130 per spec)
const SR = 108; // safe right
const ST = 192; // safe top
const SB = 192; // safe bottom

// ═════════════════════════════════════════════════════════════════════════════
// SVG — STEEL BAR bending under force (flexion concept) — UNIQUE to S1
// ═════════════════════════════════════════════════════════════════════════════
const SteelBarSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = Math.sin(frame * 0.04) * 2;

  // Bending amplitude — oscillates to show flexion
  const bendAmp = Math.sin(frame * 0.06) * size * 0.08 + size * 0.02;
  const barW = size * 0.06;
  const barH = size * 0.7;
  const barTop = cy - barH / 2;

  // Bar as a curved path (bending)
  const barPath = `M ${cx - barW / 2} ${barTop}
    C ${cx - barW / 2} ${cy - barH * 0.1}, ${cx - barW / 2 + bendAmp} ${cy}, ${cx - barW / 2} ${barTop + barH}
    L ${cx + barW / 2} ${barTop + barH}
    C ${cx + barW / 2 + bendAmp} ${cy}, ${cx + barW / 2} ${cy - barH * 0.1}, ${cx + barW / 2} ${barTop}
    Z`;

  // Force arrows pressing down
  const arrowOp = 0.4 + Math.sin(frame * 0.08) * 0.2;
  const forceY = cy + breathe;

  // Stress lines radiating from bend point
  const stressLines = Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2;
    const len = 20 + Math.sin(frame * 0.1 + i * 1.2) * 10;
    const bpX = cx + bendAmp * 0.7;
    const bpY = cy;
    return {
      x1: bpX + Math.cos(angle) * 15,
      y1: bpY + Math.sin(angle) * 15,
      x2: bpX + Math.cos(angle) * (15 + len),
      y2: bpY + Math.sin(angle) * (15 + len),
      op: 0.15 + Math.sin(frame * 0.12 + i) * 0.1,
    };
  });

  // Molecular grid pattern on bar surface
  const gridDots = Array.from({ length: 12 }, (_, i) => {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const gx = cx - barW * 0.3 + col * barW * 0.3;
    const gy = barTop + barH * 0.15 + row * barH * 0.2;
    // Apply bend offset
    const bendOffset = bendAmp * Math.sin(((gy - barTop) / barH) * Math.PI);
    return { x: gx + bendOffset, y: gy, r: 3, op: 0.3 + Math.sin(frame * 0.05 + i) * 0.1 };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="steel-glow7"><feGaussianBlur stdDeviation="12" /></filter>
        <radialGradient id="steel-halo7">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="steel-grad7" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#888888" />
          <stop offset="40%" stopColor="#C0C0C0" />
          <stop offset="60%" stopColor="#E0E0E0" />
          <stop offset="100%" stopColor="#999999" />
        </linearGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#steel-halo7)" />

      {/* Steel bar — metallic gradient + bend */}
      <path d={barPath} fill="url(#steel-grad7)" stroke={NEON} strokeWidth={2} opacity={0.85} />
      <path d={barPath} fill="none" stroke={NEON} strokeWidth={3} filter="url(#steel-glow7)" opacity={0.25} />

      {/* Force arrows */}
      <g opacity={arrowOp}>
        <line x1={cx + bendAmp * 0.5} y1={forceY - size * 0.2} x2={cx + bendAmp * 0.7} y2={forceY - size * 0.05}
          stroke={NEON} strokeWidth={3} />
        <polygon points={`${cx + bendAmp * 0.7 - 8},${forceY - size * 0.08} ${cx + bendAmp * 0.7 + 8},${forceY - size * 0.08} ${cx + bendAmp * 0.7},${forceY - size * 0.02}`}
          fill={NEON} />
      </g>

      {/* Stress lines */}
      {stressLines.map((l, i) => (
        <line key={`sl${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
          stroke={NEON} strokeWidth={1} opacity={l.op} />
      ))}

      {/* Molecular grid dots */}
      {gridDots.map((d, i) => (
        <circle key={`gd${i}`} cx={d.x} cy={d.y} r={d.r} fill={NEON} opacity={d.op} />
      ))}

      {/* Support brackets at top and bottom */}
      <rect x={cx - barW * 1.5} y={barTop - 8} width={barW * 3} height={12} rx={3}
        fill="#555" stroke={NEON} strokeWidth={1} opacity={0.5} />
      <rect x={cx - barW * 1.5} y={barTop + barH - 4} width={barW * 3} height={12} rx={3}
        fill="#555" stroke={NEON} strokeWidth={1} opacity={0.5} />

      {/* Deco ring */}
      <circle cx={cx} cy={cy} r={size * 0.4} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08} strokeDasharray="6 10" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — DIAMOND shattering/cracking (dureté ≠ résistance) — UNIQUE to S2
// ═════════════════════════════════════════════════════════════════════════════
const DiamondShatterSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.28;
  const crackPhase = Math.min(1, frame * 0.02);

  // Diamond shape (octagonal faceted)
  const facets = 8;
  const outerPts = Array.from({ length: facets }, (_, i) => {
    const angle = (i / facets) * Math.PI * 2 - Math.PI / 2;
    const wobble = noise2D("dia7", i * 0.3, frame * 0.01) * 5;
    return {
      x: cx + Math.cos(angle) * (r + wobble),
      y: cy + Math.sin(angle) * (r + wobble),
    };
  });
  const diamondPath = outerPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  // Internal facet lines (from center to vertices)
  const innerLines = outerPts.map((p) => ({
    x1: cx + (p.x - cx) * 0.15,
    y1: cy + (p.y - cy) * 0.15,
    x2: p.x,
    y2: p.y,
  }));

  // Crack lines spreading from center
  const cracks = Array.from({ length: 5 }, (_, i) => {
    const angle = (i / 5) * Math.PI * 2 + 0.3;
    const len = r * crackPhase * (0.6 + Math.sin(i * 2.1) * 0.3);
    const jitterX = noise2D("crk7x", i * 0.5, frame * 0.02) * 15 * crackPhase;
    const jitterY = noise2D("crk7y", i * 0.5, frame * 0.02) * 15 * crackPhase;
    const midX = cx + Math.cos(angle) * len * 0.5 + jitterX;
    const midY = cy + Math.sin(angle) * len * 0.5 + jitterY;
    const endX = cx + Math.cos(angle) * len;
    const endY = cy + Math.sin(angle) * len;
    return `M ${cx} ${cy} L ${midX} ${midY} L ${endX} ${endY}`;
  });

  // Shatter fragments flying off
  const fragments = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + frame * 0.005;
    const dist = r * 1.2 + crackPhase * 40 + Math.sin(frame * 0.06 + i) * 15;
    const fragSize = 8 + Math.sin(i * 1.7) * 4;
    const fragOp = Math.max(0, crackPhase * 0.5 - i * 0.04);
    const fragRot = frame * (2 + i) * 0.5;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      size: fragSize,
      op: fragOp,
      rot: fragRot,
    };
  });

  const pulseOp = 0.4 + Math.sin(frame * 0.07) * 0.15;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="diamond-glow7"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="diamond-halo7">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="diamond-fill7">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
          <stop offset="40%" stopColor="#C8E8FF" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#1A1500" stopOpacity="0.4" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#diamond-halo7)" />

      {/* Diamond body */}
      <path d={diamondPath} fill="url(#diamond-fill7)" stroke={NEON} strokeWidth={2.5} />
      <path d={diamondPath} fill="none" stroke={NEON} strokeWidth={3}
        filter="url(#diamond-glow7)" opacity={0.3} />

      {/* Internal facet lines */}
      {innerLines.map((l, i) => (
        <line key={`fl${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
          stroke={NEON} strokeWidth={0.8} opacity={0.15} />
      ))}

      {/* Crack lines */}
      {cracks.map((d, i) => (
        <path key={`cr${i}`} d={d} fill="none" stroke="#FF4444" strokeWidth={2.5}
          opacity={crackPhase * 0.7} strokeLinecap="round" />
      ))}

      {/* Shatter fragments */}
      {fragments.map((f, i) => (
        <g key={`fr${i}`} transform={`rotate(${f.rot} ${f.x} ${f.y})`}>
          <polygon
            points={`${f.x},${f.y - f.size} ${f.x + f.size * 0.7},${f.y + f.size * 0.5} ${f.x - f.size * 0.7},${f.y + f.size * 0.5}`}
            fill="#C8E8FF" stroke={NEON} strokeWidth={0.5} opacity={f.op}
          />
        </g>
      ))}

      {/* Central pulse */}
      <circle cx={cx} cy={cy} r={12} fill={NEON} opacity={pulseOp} />

      {/* Deco ring */}
      <circle cx={cx} cy={cy} r={r * 1.5} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08} strokeDasharray="4 12" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — SHIELD/ARMOR (résistance concept) — UNIQUE to S3
// ═════════════════════════════════════════════════════════════════════════════
const ShieldArmorSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size * 0.45;
  const shW = size * 0.38;
  const shH = size * 0.48;
  const breathe = Math.sin(frame * 0.04) * 3;

  // Shield outer shape
  const shieldPath = `M ${cx} ${cy - shH / 2 + breathe}
    C ${cx + shW * 0.6} ${cy - shH / 2 + breathe}, ${cx + shW} ${cy - shH * 0.2}, ${cx + shW} ${cy + shH * 0.05}
    C ${cx + shW * 0.8} ${cy + shH * 0.35}, ${cx + shW * 0.3} ${cy + shH * 0.45}, ${cx} ${cy + shH / 2 + breathe}
    C ${cx - shW * 0.3} ${cy + shH * 0.45}, ${cx - shW * 0.8} ${cy + shH * 0.35}, ${cx - shW} ${cy + shH * 0.05}
    C ${cx - shW} ${cy - shH * 0.2}, ${cx - shW * 0.6} ${cy - shH / 2 + breathe}, ${cx} ${cy - shH / 2 + breathe} Z`;

  // Inner chevron pattern
  const chevronY = cy - shH * 0.05 + breathe;
  const chevronW = shW * 0.5;
  const chevronPath = `M ${cx - chevronW} ${chevronY} L ${cx} ${chevronY + shH * 0.18} L ${cx + chevronW} ${chevronY} L ${cx} ${chevronY - shH * 0.12} Z`;

  // Energy waves radiating outward
  const waves = Array.from({ length: 3 }, (_, i) => {
    const waveR = shW * (1.3 + i * 0.25) + Math.sin(frame * 0.05 + i) * 10;
    const waveOp = Math.max(0, 0.15 - i * 0.04 + Math.sin(frame * 0.07 + i * 1.5) * 0.05);
    return { r: waveR, op: waveOp };
  });

  // Impact sparks
  const sparks = Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * Math.PI * 2 + frame * 0.03;
    const dist = shW * 0.7 + Math.sin(frame * 0.08 + i * 1.3) * 20;
    const sparkOp = Math.max(0, Math.sin(frame * 0.1 + i * 0.7)) * 0.5;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist * 0.8 + breathe,
      op: sparkOp,
    };
  });

  const glowPulse = 0.3 + Math.sin(frame * 0.06) * 0.15;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="shield-glow7"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="shield-halo7">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.14" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="shield-fill7" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.25" />
          <stop offset="50%" stopColor="#1A1500" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0a0804" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* Halo */}
      <ellipse cx={cx} cy={cy + breathe} rx={size * 0.44} ry={size * 0.4} fill="url(#shield-halo7)" />

      {/* Energy waves */}
      {waves.map((w, i) => (
        <ellipse key={`ew${i}`} cx={cx} cy={cy + breathe} rx={w.r} ry={w.r * 0.8}
          fill="none" stroke={NEON} strokeWidth={1.5} opacity={w.op}
          strokeDasharray="8 6" />
      ))}

      {/* Shield body */}
      <path d={shieldPath} fill="url(#shield-fill7)" stroke={NEON} strokeWidth={3} />
      <path d={shieldPath} fill="none" stroke={NEON} strokeWidth={4}
        filter="url(#shield-glow7)" opacity={0.3} />

      {/* Inner chevron */}
      <path d={chevronPath} fill="none" stroke={NEON} strokeWidth={2} opacity={0.35} />

      {/* Center emblem */}
      <circle cx={cx} cy={cy + breathe} r={size * 0.05} fill="rgba(10,8,0,0.6)"
        stroke={NEON} strokeWidth={2} />
      <circle cx={cx} cy={cy + breathe} r={size * 0.025} fill={NEON} opacity={glowPulse} />

      {/* Impact sparks */}
      {sparks.map((s, i) => (
        <g key={`sp${i}`}>
          <line x1={s.x - 6} y1={s.y} x2={s.x + 6} y2={s.y}
            stroke={NEON} strokeWidth={1.5} opacity={s.op} />
          <line x1={s.x} y1={s.y - 6} x2={s.x} y2={s.y + 6}
            stroke={NEON} strokeWidth={1.5} opacity={s.op} />
        </g>
      ))}

      {/* Deco ring */}
      <circle cx={cx} cy={cy + breathe} r={size * 0.43} fill="none"
        stroke={NEON} strokeWidth={0.6} opacity={0.06} strokeDasharray="5 12" />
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
    const n = noise2D("b7", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf7"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf7)" opacity={0.5} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Steel bar CENTER + text OVERLAY (KineticLine accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g7s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g7s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g7s1r", fl * 0.008, 0.2) * 0.35;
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

  // Steel hero entrance
  const heroP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const heroScale = interpolate(heroP, [0, 1], [0.9, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "L'ACIER" support text
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "FLEXION" — KineticLine accent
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
          <Ghost t="ACIER" f={fl} s="g7g1" fs={350} x={-80} y={250} r={-4} c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Steel hero CENTER */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g7d1" />
          <div style={{
            position: "absolute", left: 90, top: 350,
            transform: `scale(${heroScale})`, opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <SteelBarSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — overlay band on lower portion */}
        <div style={{
          position: "absolute", left: 0, top: 1100, width: W, height: 650,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 25%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text OVERLAY bottom (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "L'ACIER" — upper half → TX_WHITE */}
          <div style={{ position: "absolute", top: 1200, left: SL, right: SR, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              L&apos;ACIER
            </span>
          </div>
          {/* "FLEXION" — KineticLine accent (dark lower zone → TX_PRIMARY) */}
          <div style={{ position: "absolute", top: 1310, left: SL, right: SR, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <KineticLine
                words={[
                  { text: "PLUS", speed: 1.2, bold: true },
                  { text: "RÉSISTANT", speed: 0.8, color: TX_PRIMARY, bold: true },
                  { text: "EN", speed: 1.5 },
                ]}
                delay={IMPACT}
                fontSize={52}
                fontFamily={bebas}
                baseColor={TX_WHITE}
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 4px 24px rgba(0,0,0,0.8)` }}
              />
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 1400, left: SL, right: SR, opacity: accentOp }}>
            <span style={{
              fontFamily: bebas, fontWeight: 400, fontSize: 120,
              color: TX_PRIMARY,
              textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
              letterSpacing: "-0.01em",
            }}>FLEXION</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g7bk1" />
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
// SCENE 2 — Diamond split-diagonal + DURETÉ (scale-explode accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76; const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g7s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g7s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g7s2r", fl * 0.008, 0.2) * 0.35;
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

  // Diamond hero — diagonal layout: hero top-left, text bottom-right
  const diaP = sp(fl, 2, fps, { stiffness: 100, damping: 18, mass: 0.8 });
  const diaScale = interpolate(diaP, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
  const diaOp = interpolate(diaP, [0, 0.1], [0.5, 1], { extrapolateRight: "clamp" });
  const diaRot = interpolate(diaP, [0, 1], [-15, 0]);

  // "LA DURETÉ" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "≠ RÉSISTANCE" — scale-explode accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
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
          <Ghost t="DIAMANT" f={fl} s="g7g2" fs={280} x={-60} y={200} r={-3} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Diamond TOP-LEFT (diagonal split) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g7d2" />
          <div style={{
            position: "absolute", left: -20, top: 200,
            transform: `scale(${diaScale}) rotate(${diaRot}deg)`, opacity: diaOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <DiamondShatterSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Diagonal scrim — bottom-right triangle */}
        <div style={{
          position: "absolute", left: 0, top: 0, width: W, height: H,
          background: "linear-gradient(135deg, transparent 40%, rgba(10,8,0,0.65) 60%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text BOTTOM-RIGHT (SAFE 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1250, left: 380, right: SR, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 44, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              LA DURETÉ
            </span>
          </div>
          <div style={{ position: "absolute", top: 1350, left: 350, right: SR }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 110,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>≠ RÉSISTANCE</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g7bk2" />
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
// SCENE 3 — Shield BOTTOM + text TOP (TextScramble accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g7s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g7s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g7s3r", fl * 0.008, 0.2) * 0.35;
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

  // Shield hero entrance — from bottom
  const shieldP = sp(fl, 0, fps, { stiffness: 80, damping: 16, mass: 1 });
  const shieldY = interpolate(shieldP, [0, 1], [120, 0], { extrapolateRight: "clamp", easing: eOut });
  const shieldScale = interpolate(shieldP, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });
  const shieldOp = interpolate(shieldP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "DEUX CHOSES" text
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "RÉSISTANCE" — TextScramble accent
  const accentOp = interpolate(fl, [IMPACT, IMPACT + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(fl, [IMPACT, IMPACT + 4, IMPACT + 12, IMPACT + 20], [0.7, 0.3, 0, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
          <Ghost t="FORCE" f={fl} s="g7g3" fs={380} x={-100} y={200} r={-5} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Shield hero BOTTOM */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g7d3" />
          <div style={{
            position: "absolute", left: 90, top: 850 + shieldY,
            transform: `scale(${shieldScale})`, opacity: shieldOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <ShieldArmorSVG frame={fl} size={920} />
          </div>
        </div>

        {/* Text scrim — top band */}
        <div style={{
          position: "absolute", left: 0, top: 0, width: W, height: 900,
          background: "linear-gradient(180deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.6) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text TOP (SAFE 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 350, left: SL, right: SR, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
              DEUX CHOSES DIFFÉRENTES
            </span>
          </div>
          <div style={{ position: "absolute", top: 460, left: SL, right: SR, textAlign: "center", opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <TextScramble
                text="RÉSISTANCE"
                delay={IMPACT}
                duration={18}
                fontSize={140}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_WHITE}
                scrambleColor={TX_PRIMARY}
                style={{ textShadow: `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30, 0 4px 24px rgba(0,0,0,0.9)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g7bk3" />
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
export const GoldenHustleIter7: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={18} fromDirection="left" />
      <Scene2 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={158} duration={16} fromDirection="top" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
