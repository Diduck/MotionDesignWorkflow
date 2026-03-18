/**
 * GoldenHustleIter3 — "La vitamine D est une hormone"
 * Golden Hustle iteration 3/5 — soleil/hormone/santé
 *
 * CORRECTIONS ITER1+2:
 * - SVG complex heroes (no AI images — 512px source too small)
 * - Scenes OVERLAP 8-10 frames (blob reveals already-composed scene)
 * - Safe zone left ≥ 180px for left-aligned text
 * - Varied accent entrances: CharStagger (S1), fade-rotate (S2), scale-explode (S3)
 * - Varied layouts: S1=hero-bottom-peek+text-top, S2=split-horizontal, S3=hero-bg+text-over
 * - Blob directions varied: right (blob1), top (blob2)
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
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ChromaticAberration,
  ScanLineFlash,
} from "../lib/effects";
import { CharStagger, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

// ─── PALETTE ───────────────────────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const W = 1080;
const H = 1920;

// ═════════════════════════════════════════════════════════════════════════════
// SVG HERO — GEOMETRIC SUN (900px, fills frame bottom)
// ═════════════════════════════════════════════════════════════════════════════
const GeometricSun: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const coreR = size * 0.18;
  const breathe = 1 + Math.sin(frame * 0.04) * 0.015;
  const glowPulse = 0.5 + Math.sin(frame * 0.06) * 0.15;
  const rayCount = 16;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${breathe})` }}>
      <defs>
        <filter id="sun-glow3">
          <feGaussianBlur stdDeviation="15" />
        </filter>
        <radialGradient id="sun-halo3" cx="50%" cy="50%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.35" />
          <stop offset="40%" stopColor={NEON} stopOpacity="0.12" />
          <stop offset="70%" stopColor={TX_PRIMARY} stopOpacity="0.04" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="sun-core3" cx="50%" cy="50%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.9" />
          <stop offset="50%" stopColor={TX_PRIMARY} stopOpacity="0.6" />
          <stop offset="100%" stopColor="#1A1500" stopOpacity="0.3" />
        </radialGradient>
        <linearGradient id="ray-grad3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.6" />
          <stop offset="100%" stopColor={NEON} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer halo */}
      <circle cx={cx} cy={cy} r={size * 0.45} fill="url(#sun-halo3)" />

      {/* Rays — alternating long/short */}
      {Array.from({ length: rayCount }, (_, i) => {
        const angle = (i / rayCount) * Math.PI * 2 + frame * 0.003;
        const isLong = i % 2 === 0;
        const innerR = coreR * 1.2;
        const outerR = isLong ? size * 0.42 : size * 0.3;
        const rayWidth = isLong ? 3 : 2;
        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * outerR;
        const y2 = cy + Math.sin(angle) * outerR;
        const noiseOp = 0.3 + noise2D("ray", i, frame * 0.02) * 0.15;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={NEON} strokeWidth={rayWidth} opacity={noiseOp}
            strokeLinecap="round" />
        );
      })}

      {/* Glow ring */}
      <circle cx={cx} cy={cy} r={coreR * 1.5} fill="none"
        stroke={NEON} strokeWidth={2} opacity={glowPulse * 0.3}
        filter="url(#sun-glow3)" />

      {/* Core */}
      <circle cx={cx} cy={cy} r={coreR} fill="url(#sun-core3)"
        stroke={NEON} strokeWidth={4} />

      {/* Inner ring deco */}
      <circle cx={cx} cy={cy} r={coreR * 0.6} fill="none"
        stroke={TX_WHITE} strokeWidth={1} opacity={0.15} />

      {/* Outer deco ring */}
      <circle cx={cx} cy={cy} r={coreR * 2.2} fill="none"
        stroke={NEON} strokeWidth={1} opacity={0.12}
        strokeDasharray="6 10" />

      {/* Neon outer glow */}
      <circle cx={cx} cy={cy} r={coreR * 1.1} fill="none"
        stroke={NEON} strokeWidth={6} opacity={glowPulse * 0.4}
        filter="url(#sun-glow3)" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG HERO — MOLECULE/HORMONE SHAPE
// ═════════════════════════════════════════════════════════════════════════════
const MoleculeShape: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const breathe = Math.sin(frame * 0.05) * 2;

  // Hexagonal ring (steroid backbone)
  const hexR = size * 0.25;
  const hexPoints = Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    return [cx + Math.cos(angle) * hexR, cy + Math.sin(angle) * hexR];
  });
  const hexPath = hexPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";

  // Second hex (offset)
  const hex2cx = cx + hexR * 1.5;
  const hex2cy = cy + hexR * 0.3;
  const hex2Points = Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    return [hex2cx + Math.cos(angle) * hexR * 0.8, hex2cy + Math.sin(angle) * hexR * 0.8];
  });
  const hex2Path = hex2Points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";

  // Bond lines
  const bonds = [
    [hexPoints[1], hex2Points[4]],
    [hexPoints[2], [cx - hexR * 1.3, cy + hexR * 0.5]],
    [hexPoints[5], [cx - hexR * 0.3, cy - hexR * 1.4]],
    [hex2Points[0], [hex2cx + hexR * 0.6, hex2cy - hexR * 1.2]],
  ];

  // Atom nodes at bond ends
  const atoms = [
    { x: cx - hexR * 1.3, y: cy + hexR * 0.5, r: 12, label: "OH" },
    { x: cx - hexR * 0.3, y: cy - hexR * 1.4, r: 10, label: "" },
    { x: hex2cx + hexR * 0.6, y: hex2cy - hexR * 1.2, r: 14, label: "D" },
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `translateY(${breathe}px)` }}>
      <defs>
        <filter id="mol-glow3">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={NEON} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor={NEON} floodOpacity="0.15" />
        </filter>
        <radialGradient id="mol-halo3">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.15" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.4} fill="url(#mol-halo3)" />

      {/* Hex 1 */}
      <path d={hexPath} fill="rgba(10,8,0,0.6)" stroke={NEON} strokeWidth={3} />
      <path d={hexPath} fill="none" stroke={NEON} strokeWidth={2}
        filter="url(#mol-glow3)" opacity={0.5} />

      {/* Hex 2 */}
      <path d={hex2Path} fill="rgba(10,8,0,0.5)" stroke={NEON} strokeWidth={3} />

      {/* Bond lines */}
      {bonds.map((b, i) => (
        <line key={i} x1={b[0][0]} y1={b[0][1]} x2={b[1][0]} y2={b[1][1]}
          stroke={NEON} strokeWidth={2} opacity={0.6} />
      ))}

      {/* Atom nodes */}
      {atoms.map((a, i) => (
        <g key={i}>
          <circle cx={a.x} cy={a.y} r={a.r} fill="#0a0804" stroke={NEON} strokeWidth={2} />
          {a.label && (
            <text x={a.x} y={a.y + 5} textAnchor="middle"
              fill={TX_PRIMARY} fontSize={14} fontFamily={inter} fontWeight={700}>
              {a.label}
            </text>
          )}
        </g>
      ))}

      {/* Double bond indicator */}
      <line x1={hexPoints[0][0] + 5} y1={hexPoints[0][1] + 3}
        x2={hexPoints[1][0] + 5} y2={hexPoints[1][1] + 3}
        stroke={NEON} strokeWidth={1} opacity={0.4} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION (improved — varied direction)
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

  const pts = 24;
  const parts: string[] = [];
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const n = noise2D("b3", i * 0.35, (fl + startFrame) * 0.025);
    const r = baseR * (1 + n * 0.4);
    parts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * r} ${by + Math.sin(a) * r}`);
  }
  parts.push("Z");
  const d = parts.join(" ");

  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf3"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf3)" opacity={0.6} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.92} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: Sun peek from bottom + "VITAMINE D" top
// Layout: hero-bottom-peek + text-top (VARIED from iter1/2)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g3s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g3s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g3s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from BOTTOM (sun rises)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit — UP-RIGHT
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 250;
  const eYv = eP * -300;
  const eS = 1 + eP * 0.12;
  const eRot = eP * 1.5;
  const eB = eP * 20;

  // Shake on accent (fl=12)
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Sun hero — rise from bottom
  const sunP = sp(fl, 0, fps, { stiffness: 80, damping: 20, mass: 1 });
  const sunY = interpolate(sunP, [0, 1], [200, 0], { extrapolateRight: "clamp", easing: eOut });
  const sunOp = interpolate(sunP, [0, 0.1], [0.7, 1], { extrapolateRight: "clamp" });

  // "PAS UNE" text — fade-down from top
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "VITAMINE D" — CharStagger (VARIED from scale-explode)
  const accentDelay = IMPACT;
  // For ChromaticAberration on the container
  const accentP = sp(fl, accentDelay, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="SUN" f={fl} s="g3g1" fs={400} x={-80} y={150} r={-4}
            c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Sun hero BOTTOM-PEEK (900px, partially off-screen) */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g3d1" />
          <div style={{
            position: "absolute", left: 540 - 450, top: 900 + sunY,
            opacity: sunOp,
            filter: `drop-shadow(0 0 20px ${NEON}) drop-shadow(0 0 40px rgba(255,228,77,0.2))`,
          }}>
            <GeometricSun frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — TOP zone for this layout */}
        <div style={{
          position: "absolute", left: 0, top: 0, width: W, height: 600,
          background: "linear-gradient(180deg, rgba(10,8,0,0.55) 0%, rgba(10,8,0,0.65) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text TOP (VARIED layout) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "PAS UNE VITAMINE" */}
          <div style={{
            position: "absolute", top: 250, left: 180, right: 100,
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 54,
              color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}>
              PAS UNE VITAMINE
            </span>
          </div>

          {/* "VITAMINE D" — CharStagger */}
          <div style={{
            position: "absolute", top: 350, left: 180, right: 100,
            opacity: accentOp,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <CharStagger
                text="VITAMINE D"
                delay={accentDelay}
                charGap={2}
                fontSize={130}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                from="bottom"
                style={{
                  textShadow: `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}
              />
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g3bk1" />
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
// SCENE 2 — Molecule LEFT + "HORMONE" RIGHT (split-horizontal)
// Starts at 76 (overlaps S1 by 8 frames)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76;
  const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g3s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g3s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g3s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from LEFT
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Exit — DOWN-RIGHT
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 300;
  const eYv = eP * 250;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 2;
  const eB = eP * 20;

  // Shake on "HORMONE" (fl=16)
  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * 0.15 + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Molecule entrance — slide from left
  const molP = sp(fl, 2, fps, { stiffness: 100, damping: 20, mass: 1 });
  const molX = interpolate(molP, [0, 1], [-200, 0], { extrapolateRight: "clamp", easing: eOut });
  const molOp = interpolate(molP, [0, 0.15], [0.5, 1], { extrapolateRight: "clamp" });

  // "C'EST UNE" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1rot = interpolate(t1, [0, 1], [5, 0], { extrapolateRight: "clamp" });

  // "HORMONE" — fade + rotate entrance (VARIED)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 180, damping: 15, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.5, 1]);
  const accentOp = interpolate(accentP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const accentRot = interpolate(accentP, [0, 1], [-8, 0]);
  const accentBlur = interpolate(accentP, [0, 0.1, 0.4, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.15, 0.5, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="HORMONE" f={fl} s="g3g2" fs={280} x={-60} y={200} r={-3}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Molecule LEFT (split-horizontal layout) */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g3d2" />
          <div style={{
            position: "absolute", left: -50 + molX, top: 450,
            opacity: molOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
          }}>
            <MoleculeShape frame={fl} size={650} />
          </div>
        </div>

        {/* Text scrim — RIGHT side */}
        <div style={{
          position: "absolute", left: 400, top: 500, width: 680, height: 900,
          background: "linear-gradient(270deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.55) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text RIGHT (split-horizontal) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 750, left: 500, right: 80,
            opacity: t1op,
            transform: `rotate(${t1rot}deg)`,
            transformOrigin: "left center",
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 50,
              color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}>
              C'EST UNE
            </span>
          </div>

          <div style={{
            position: "absolute", top: 850, left: 480, right: 80,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale}) rotate(${accentRot}deg)`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 130,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  HORMONE
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g3bk2" />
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
// SCENE 3 — Sun radiant BG (low opacity) + "SOLEIL" overlay
// Starts at 162 (overlaps S2 by 8 frames)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g3s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g3s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g3s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit — fade-zoom
  const eP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 8;
  const exitOp = 1 - eP;

  // Shake on "SOLEIL" (fl=14)
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Sun BG — large, low opacity
  const sunBgOp = interpolate(fl, [0, 12], [0.15, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "TON MEILLEUR" text
  const t1 = sp(fl, 6, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "SOLEIL" — scale-explode (allowed once per video, S3 only)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 — Sun as BG (large, low opacity) */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="SOLEIL" f={fl} s="g3g3" fs={350} x={-100} y={200} r={-5}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{
            position: "absolute", left: 540 - 550, top: 250,
            opacity: sunBgOp,
          }}>
            <GeometricSun frame={fl} size={1100} />
          </div>
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g3d3" />
        </div>

        {/* Text scrim — center band */}
        <div style={{
          position: "absolute", left: 0, top: 750, width: W, height: 700,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 25%, rgba(10,8,0,0.7) 75%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text centered-over */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 900, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 54,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
            }}>
              TON MEILLEUR
            </span>
          </div>

          <div style={{
            position: "absolute", top: 1010, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 180,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  SOLEIL
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g3bk3" />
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
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      {/* Blob from RIGHT, duration 20f (shorter than iter1/2's 24f) */}
      <BlobTransition frame={frame} startFrame={72} duration={20} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      {/* Blob from TOP (varied direction) */}
      <BlobTransition frame={frame} startFrame={158} duration={20} fromDirection="top" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
