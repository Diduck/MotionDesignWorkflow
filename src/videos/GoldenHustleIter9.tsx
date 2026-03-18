/**
 * GoldenHustleIter9 — "La fibre optique transporte des données à la vitesse de la lumière"
 * Golden Hustle iteration 9/10 — fibre optique/vitesse/données
 *
 * SAFE MARGINS 10%: left≥130, right≥108, top≥192, bottom≥192
 * SVG heroes UNIQUE per scene (FiberOpticCable, GlobeUnderseaCable, PhotonStream)
 * Blob opacity 0.85 (semi-transparent)
 * Frame 0 hero visible 0.4+, contentOp=0.8
 * Camera blur MAX 2px
 * Accent entrances: CounterRoll "60" S1, Typewriter S2, CharStagger S3
 * Layouts: S1=hero-top+text-bottom, S2=hero-diagonal, S3=hero-right+text-left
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
import { CounterRoll, Typewriter, CharStagger, sp } from "../lib/toolkit";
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
const SL = 130;
const SR = 108;
const ST = 192;
const SB = 192;

// ═════════════════════════════════════════════════════════════════════════════
// SVG — FIBER OPTIC CABLE (luminous strands carrying data pulses) — UNIQUE S1
// ═════════════════════════════════════════════════════════════════════════════
const FiberOpticSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;

  // Cable sheath — outer cylinder shape
  const sheathW = size * 0.12;
  const sheathH = size * 0.75;
  const sheathTop = cy - sheathH / 2;

  // Inner fibers — 7 strands bundled
  const fiberCount = 7;
  const fibers = Array.from({ length: fiberCount }, (_, i) => {
    const angle = (i / fiberCount) * Math.PI * 2;
    const offsetX = Math.cos(angle) * sheathW * 0.25;
    const sway = noise2D("fib9", i * 0.5, frame * 0.015) * 8;
    const pulsePhase = (frame * 0.15 + i * 3) % sheathH;
    return { offsetX: offsetX + sway, pulseY: sheathTop + pulsePhase, i };
  });

  // Data pulses traveling through fibers
  const pulses = Array.from({ length: 12 }, (_, i) => {
    const fiberIdx = i % fiberCount;
    const angle = (fiberIdx / fiberCount) * Math.PI * 2;
    const baseX = cx + Math.cos(angle) * sheathW * 0.25;
    const speed = 4 + (i % 3) * 1.5;
    const yPos = ((frame * speed + i * 60) % (sheathH + 40)) + sheathTop - 20;
    const fadeEdge = Math.min(
      interpolate(yPos, [sheathTop, sheathTop + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      interpolate(yPos, [sheathTop + sheathH - 40, sheathTop + sheathH], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    );
    return {
      x: baseX + noise2D("pulse9", i * 0.3, frame * 0.02) * 4,
      y: yPos,
      r: 3 + Math.sin(frame * 0.1 + i) * 1.5,
      op: fadeEdge * (0.5 + Math.sin(frame * 0.12 + i * 1.7) * 0.3),
    };
  });

  // Light emission at cable ends
  const topGlow = 0.3 + Math.sin(frame * 0.08) * 0.15;
  const bottomGlow = 0.3 + Math.cos(frame * 0.06) * 0.15;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="fiber-glow9"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="fiber-halo9">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="sheath-grad9" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#333" />
          <stop offset="30%" stopColor="#555" />
          <stop offset="70%" stopColor="#444" />
          <stop offset="100%" stopColor="#222" />
        </linearGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#fiber-halo9)" />

      {/* Cable sheath */}
      <rect x={cx - sheathW / 2} y={sheathTop} width={sheathW} height={sheathH}
        rx={sheathW / 2} fill="url(#sheath-grad9)" stroke={NEON} strokeWidth={2} opacity={0.7} />
      <rect x={cx - sheathW / 2} y={sheathTop} width={sheathW} height={sheathH}
        rx={sheathW / 2} fill="none" stroke={NEON} strokeWidth={3}
        filter="url(#fiber-glow9)" opacity={0.2} />

      {/* Inner fiber strands */}
      {fibers.map((f) => (
        <line key={`fib${f.i}`}
          x1={cx + f.offsetX} y1={sheathTop + 15}
          x2={cx + f.offsetX} y2={sheathTop + sheathH - 15}
          stroke={NEON} strokeWidth={1.5} opacity={0.25}
          strokeDasharray="6 4" />
      ))}

      {/* Data pulses */}
      {pulses.map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={p.x} cy={p.y} r={p.r * 2.5} fill={NEON}
            filter="url(#fiber-glow9)" opacity={p.op * 0.3} />
          <circle cx={p.x} cy={p.y} r={p.r} fill={NEON} opacity={p.op} />
        </g>
      ))}

      {/* Top emission glow */}
      <ellipse cx={cx} cy={sheathTop - 5} rx={sheathW * 0.8} ry={15}
        fill={NEON} opacity={topGlow} filter="url(#fiber-glow9)" />
      {/* Bottom emission glow */}
      <ellipse cx={cx} cy={sheathTop + sheathH + 5} rx={sheathW * 0.8} ry={15}
        fill={NEON} opacity={bottomGlow} filter="url(#fiber-glow9)" />

      {/* Cross-section rings */}
      {[0.15, 0.5, 0.85].map((t, i) => (
        <ellipse key={`ring${i}`} cx={cx} cy={sheathTop + sheathH * t}
          rx={sheathW / 2 + 2} ry={4}
          fill="none" stroke={NEON} strokeWidth={1} opacity={0.15} />
      ))}

      {/* Deco ring */}
      <circle cx={cx} cy={cy} r={size * 0.4} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.08} strokeDasharray="6 10" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — GLOBE with undersea cable route — UNIQUE to S2
// ═════════════════════════════════════════════════════════════════════════════
const GlobeUnderseaSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.34;
  const rot = frame * 0.2;
  const breathe = 1 + Math.sin(frame * 0.035) * 0.008;

  // Latitude lines
  const latLines = [-60, -30, 0, 30, 60].map((lat) => {
    const latRad = (lat * Math.PI) / 180;
    const lineR = r * Math.cos(latRad);
    const lineY = cy - r * Math.sin(latRad);
    return { r: lineR, y: lineY };
  });

  // Longitude lines (meridians)
  const lonCount = 8;
  const lonLines = Array.from({ length: lonCount }, (_, i) => {
    const lonAngle = (i / lonCount) * Math.PI + (rot * Math.PI) / 180;
    const visible = Math.cos(lonAngle);
    return {
      rx: Math.abs(r * Math.sin(lonAngle)),
      visible: visible > -0.3,
      op: Math.max(0, 0.15 + visible * 0.1),
    };
  });

  // Undersea cable path (curved arc from left to right across globe)
  const cableStartX = cx - r * 0.75;
  const cableStartY = cy - r * 0.15;
  const cableEndX = cx + r * 0.7;
  const cableEndY = cy - r * 0.25;
  const cableMidX = cx + noise2D("cable9", 0, frame * 0.01) * 10;
  const cableMidY = cy + r * 0.2 + noise2D("cable9y", 0.5, frame * 0.008) * 8;
  const cablePath = `M ${cableStartX} ${cableStartY} Q ${cableMidX} ${cableMidY} ${cableEndX} ${cableEndY}`;

  // Cable pulse traveling along path
  const pulseT = (frame * 0.02) % 1;
  const pX = cableStartX + (cableEndX - cableStartX) * pulseT + Math.sin(pulseT * Math.PI) * (cableMidX - cx) * 0.5;
  const pY = cableStartY + (cableEndY - cableStartY) * pulseT + Math.sin(pulseT * Math.PI) * (cableMidY - cy);

  // City dots (NY and London)
  const nyX = cx - r * 0.65;
  const nyY = cy - r * 0.2;
  const londonX = cx + r * 0.55;
  const londonY = cy - r * 0.35;
  const cityPulse = 0.5 + Math.sin(frame * 0.08) * 0.3;

  // Continental shapes (simplified)
  const continentShapes = [
    // North America (rough blob)
    `M ${cx - r * 0.8} ${cy - r * 0.35} C ${cx - r * 0.6} ${cy - r * 0.6}, ${cx - r * 0.2} ${cy - r * 0.55}, ${cx - r * 0.15} ${cy - r * 0.1} C ${cx - r * 0.3} ${cy + r * 0.05}, ${cx - r * 0.7} ${cy - r * 0.1}, ${cx - r * 0.8} ${cy - r * 0.35} Z`,
    // Europe (rough blob)
    `M ${cx + r * 0.3} ${cy - r * 0.5} C ${cx + r * 0.5} ${cy - r * 0.55}, ${cx + r * 0.6} ${cy - r * 0.4}, ${cx + r * 0.55} ${cy - r * 0.15} C ${cx + r * 0.4} ${cy - r * 0.1}, ${cx + r * 0.25} ${cy - r * 0.3}, ${cx + r * 0.3} ${cy - r * 0.5} Z`,
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})`, transformOrigin: "center center" }}>
      <defs>
        <filter id="globe-glow9"><feGaussianBlur stdDeviation="12" /></filter>
        <radialGradient id="globe-halo9">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="globe-fill9" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#1A1500" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0a0804" stopOpacity="0.7" />
        </radialGradient>
        <clipPath id="globe-clip9"><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>

      <circle cx={cx} cy={cy} r={size * 0.44} fill="url(#globe-halo9)" />

      {/* Globe body */}
      <circle cx={cx} cy={cy} r={r} fill="url(#globe-fill9)" stroke={NEON} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={NEON} strokeWidth={4}
        filter="url(#globe-glow9)" opacity={0.2} />

      <g clipPath="url(#globe-clip9)">
        {/* Latitude lines */}
        {latLines.map((l, i) => (
          <ellipse key={`lat${i}`} cx={cx} cy={l.y} rx={l.r} ry={4}
            fill="none" stroke={NEON} strokeWidth={0.8} opacity={0.12} />
        ))}

        {/* Longitude lines */}
        {lonLines.filter(l => l.visible).map((l, i) => (
          <ellipse key={`lon${i}`} cx={cx} cy={cy} rx={l.rx} ry={r}
            fill="none" stroke={NEON} strokeWidth={0.8} opacity={l.op} />
        ))}

        {/* Continental shapes */}
        {continentShapes.map((d, i) => (
          <path key={`cont${i}`} d={d} fill={NEON} opacity={0.08} stroke={NEON}
            strokeWidth={1} />
        ))}

        {/* Undersea cable */}
        <path d={cablePath} fill="none" stroke="#FF6644" strokeWidth={3}
          opacity={0.7} strokeDasharray="8 4" />
        <path d={cablePath} fill="none" stroke={NEON} strokeWidth={5}
          filter="url(#globe-glow9)" opacity={0.15} />

        {/* Cable pulse */}
        <circle cx={pX} cy={pY} r={8} fill={NEON} opacity={0.6} />
        <circle cx={pX} cy={pY} r={16} fill={NEON}
          filter="url(#globe-glow9)" opacity={0.2} />
      </g>

      {/* City markers — NY */}
      <circle cx={nyX} cy={nyY} r={6} fill={NEON} opacity={cityPulse} />
      <circle cx={nyX} cy={nyY} r={14} fill="none" stroke={NEON}
        strokeWidth={1.5} opacity={cityPulse * 0.4} />

      {/* City markers — London */}
      <circle cx={londonX} cy={londonY} r={6} fill={NEON} opacity={cityPulse} />
      <circle cx={londonX} cy={londonY} r={14} fill="none" stroke={NEON}
        strokeWidth={1.5} opacity={cityPulse * 0.4} />

      {/* Deco ring */}
      <circle cx={cx} cy={cy} r={r * 1.25} fill="none"
        stroke={NEON} strokeWidth={0.8} opacity={0.06} strokeDasharray="5 12" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — PHOTON STREAM (light particles flowing) — UNIQUE to S3
// ═════════════════════════════════════════════════════════════════════════════
const PhotonStreamSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.008;

  // Central beam of light
  const beamW = size * 0.04;
  const beamH = size * 0.7;
  const beamTop = cy - beamH / 2;
  const beamSway = noise2D("beam9", 0, frame * 0.015) * 6;

  // Wave pattern along beam
  const wavePoints: string[] = [];
  const waveSteps = 40;
  for (let i = 0; i <= waveSteps; i++) {
    const t = i / waveSteps;
    const y = beamTop + beamH * t;
    const waveAmp = 15 + Math.sin(t * Math.PI) * 10;
    const x = cx + Math.sin(t * 12 + frame * 0.15) * waveAmp + beamSway;
    wavePoints.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
  }
  const wavePath = wavePoints.join(" ");

  // Second wave (phase shifted)
  const wave2Points: string[] = [];
  for (let i = 0; i <= waveSteps; i++) {
    const t = i / waveSteps;
    const y = beamTop + beamH * t;
    const waveAmp = 15 + Math.sin(t * Math.PI) * 10;
    const x = cx + Math.sin(t * 12 + frame * 0.15 + Math.PI) * waveAmp + beamSway;
    wave2Points.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
  }
  const wave2Path = wave2Points.join(" ");

  // Photon particles flowing along stream
  const photons = Array.from({ length: 20 }, (_, i) => {
    const speed = 3 + (i % 4) * 1.2;
    const t = ((frame * speed + i * 30) % (beamH + 60)) / (beamH + 60);
    const y = beamTop - 30 + (beamH + 60) * t;
    const waveAmp = 15 + Math.sin(t * Math.PI) * 10;
    const x = cx + Math.sin(t * 12 + frame * 0.15 + i * 0.5) * waveAmp * 0.6 + beamSway;
    const fadeEdge = Math.min(
      interpolate(y, [beamTop, beamTop + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      interpolate(y, [beamTop + beamH - 30, beamTop + beamH], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    );
    return {
      x, y,
      r: 2 + Math.sin(frame * 0.08 + i * 1.3) * 1.5,
      op: fadeEdge * (0.4 + Math.sin(frame * 0.1 + i * 0.9) * 0.2),
    };
  });

  // Spectrum rings (wavelength visualization)
  const spectrumColors = ["#FF4444", "#FF8844", "#FFEE44", "#44FF88", "#4488FF", "#8844FF"];
  const spectrumRings = spectrumColors.map((col, i) => {
    const ringY = cy + (i - 2.5) * 25;
    const ringR = size * 0.08 + i * 3;
    const ringOp = 0.08 + Math.sin(frame * 0.06 + i * 1.2) * 0.04;
    return { y: ringY, r: ringR, color: col, op: ringOp };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="photon-glow9"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="photon-halo9">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.14" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={size * 0.44} fill="url(#photon-halo9)" />

      {/* Spectrum rings */}
      {spectrumRings.map((sr, i) => (
        <ellipse key={`sr${i}`} cx={cx + beamSway} cy={sr.y} rx={sr.r} ry={sr.r * 0.3}
          fill="none" stroke={sr.color} strokeWidth={1.5} opacity={sr.op} />
      ))}

      {/* Central beam glow */}
      <rect x={cx - beamW + beamSway} y={beamTop} width={beamW * 2} height={beamH}
        fill={NEON} opacity={0.06} rx={beamW} />

      {/* Wave patterns */}
      <path d={wavePath} fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.5}
        strokeLinecap="round" />
      <path d={wavePath} fill="none" stroke={NEON} strokeWidth={5}
        filter="url(#photon-glow9)" opacity={0.15} />
      <path d={wave2Path} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.3}
        strokeLinecap="round" />

      {/* Photon particles */}
      {photons.map((p, i) => (
        <g key={`ph${i}`}>
          <circle cx={p.x} cy={p.y} r={p.r * 3} fill={NEON}
            filter="url(#photon-glow9)" opacity={p.op * 0.25} />
          <circle cx={p.x} cy={p.y} r={p.r} fill="#FFFFFF" opacity={p.op} />
        </g>
      ))}

      {/* Emission sources at ends */}
      <circle cx={cx + beamSway} cy={beamTop - 10} r={12}
        fill={NEON} opacity={0.3 + Math.sin(frame * 0.08) * 0.1}
        filter="url(#photon-glow9)" />
      <circle cx={cx + beamSway} cy={beamTop + beamH + 10} r={12}
        fill={NEON} opacity={0.3 + Math.cos(frame * 0.06) * 0.1}
        filter="url(#photon-glow9)" />

      {/* Deco ring */}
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
    const n = noise2D("b9", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf9"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf9)" opacity={0.5} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Fiber Optic TOP + text BOTTOM (CounterRoll "60" accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g9s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g9s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g9s1r", fl * 0.008, 0.2) * 0.35;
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

  // Fiber hero entrance — from top
  const heroP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const heroScale = interpolate(heroP, [0, 1], [0.9, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });
  const heroY = interpolate(heroP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });

  // "FIBRE OPTIQUE" label
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "60 ms" — CounterRoll accent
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
          <Ghost t="FIBRE" f={fl} s="g9g1" fs={350} x={-80} y={250} r={-4} c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Fiber hero TOP */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g9d1" />
          <div style={{
            position: "absolute", left: 90, top: 100 + heroY,
            transform: `scale(${heroScale})`, opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <FiberOpticSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — bottom band */}
        <div style={{
          position: "absolute", left: 0, top: 1150, width: W, height: H - 1150,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 25%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text BOTTOM (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1280, left: SL, right: SR, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 44, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              FIBRE OPTIQUE
            </span>
          </div>
          {/* CounterRoll "60" + "ms" */}
          <div style={{ position: "absolute", top: 1370, left: SL, right: SR, opacity: accentOp, display: "flex", alignItems: "baseline", gap: 12 }}>
            <ChromaticAberration intensity={accentChroma}>
              <CounterRoll
                from={0}
                to={60}
                delay={IMPACT}
                duration={20}
                fontSize={130}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                suffix=" ms"
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g9bk1" />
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
// SCENE 2 — Globe DIAGONAL + text (Typewriter accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76; const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g9s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g9s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g9s2r", fl * 0.008, 0.2) * 0.35;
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

  // Globe hero — diagonal position (top-right offset)
  const globeP = sp(fl, 2, fps, { stiffness: 100, damping: 18, mass: 0.8 });
  const globeScale = interpolate(globeP, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
  const globeOp = interpolate(globeP, [0, 0.1], [0.5, 1], { extrapolateRight: "clamp" });
  const globeRot = interpolate(globeP, [0, 1], [-10, 0]);

  // "CÂBLE SOUS-MARIN" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "NY → LONDRES" — Typewriter accent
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="GLOBE" f={fl} s="g9g2" fs={300} x={-60} y={200} r={-3} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Globe hero DIAGONAL (top-right) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g9d2" />
          <div style={{
            position: "absolute", left: 180, top: 200,
            transform: `scale(${globeScale}) rotate(${globeRot}deg)`, opacity: globeOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <GlobeUnderseaSVG frame={fl} size={900} />
          </div>
        </div>

        {/* Diagonal scrim — bottom-left */}
        <div style={{
          position: "absolute", left: 0, top: 0, width: W, height: H,
          background: "linear-gradient(135deg, transparent 35%, rgba(10,8,0,0.65) 55%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text BOTTOM-LEFT (SAFE 10%) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1250, left: SL, right: 400, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 40, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              CÂBLE SOUS-MARIN
            </span>
          </div>
          <div style={{ position: "absolute", top: 1340, left: SL, right: SR, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <Typewriter
                text="NY → LONDRES"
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

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g9bk2" />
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
// SCENE 3 — Photon stream RIGHT + text LEFT (CharStagger accent)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g9s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g9s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g9s3r", fl * 0.008, 0.2) * 0.35;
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

  // Photon hero — RIGHT side entrance
  const photonP = sp(fl, 0, fps, { stiffness: 100, damping: 18, mass: 0.9 });
  const photonScale = interpolate(photonP, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });
  const photonOp = interpolate(photonP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });
  const photonX = interpolate(photonP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });

  // "VITESSE" text — LEFT
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "LUMIÈRE" — CharStagger accent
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
          <Ghost t="PHOTON" f={fl} s="g9g3" fs={350} x={-100} y={200} r={-5} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Photon hero RIGHT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g9d3" />
          <div style={{
            position: "absolute", left: 280 + photonX, top: 350,
            transform: `scale(${photonScale})`, opacity: photonOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <PhotonStreamSVG frame={fl} size={920} />
          </div>
        </div>

        {/* Text scrim — LEFT side */}
        <div style={{
          position: "absolute", left: 0, top: 500, width: 550, height: 800,
          background: "linear-gradient(90deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.5) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text LEFT (SAFE MARGINS) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 700, left: SL, right: W - 520,
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
              VITESSE DE LA
            </span>
          </div>
          <div style={{ position: "absolute", top: 790, left: SL, right: W - 550, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <CharStagger
                text="LUMIÈRE"
                delay={IMPACT}
                fontSize={120}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                style={{ textShadow: `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30, 0 4px 24px rgba(0,0,0,0.9)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g9bk3" />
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
export const GoldenHustleIter9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={18} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={158} duration={16} fromDirection="top" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
