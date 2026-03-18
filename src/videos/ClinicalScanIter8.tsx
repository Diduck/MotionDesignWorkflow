/**
 * ClinicalScanIter8 — "Ton intestin produit 95% de ta sérotonine"
 * Clinical-scan template, iteration 8 — serotonin/gut-brain theme
 * ALL ACCUMULATED FIXES applied:
 * - contentOp 0.6, grid independent, ghost 0.10, CharStagger for labels
 * - Flowing curves: opacity 0.5, strokeWidth 3.5
 * - SVG heroes: minimum 600px visible
 * - Concrete objects for S1 hook
 * MARGIN FIX (iter7→iter8): camera wander + open translate shifts up to 45px LEFT
 *   left: 180px in code (gives effective ~135px after shift)
 *   right: 120px in code
 *   top: 200px in code
 *   watermark at top: 1700 max
 * SCENE LAYOUTS (different from iter6/7):
 *   S1: hero-left-large (x=350, y=650, 700px), text right (left:580, top:500)
 *   S2: hero-bottom-center (x=540, y=900, 650px), text top (left:180, top:250)
 *   S3: hero-center (x=540, y=650, 600px), text below (left:180, top:1050)
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, Typewriter, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const interIt = loadInter("italic", { weights: ["400", "600", "700", "900"], subsets: ["latin"] }).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const W = 1080;
const H = 1920;

// ─── CAMERA HOOK ────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

// ─── GRID OVERLAY ────────────────────────────────────────────────────────────
const GridOverlay: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#96b4aa" />
      )),
    )}
  </svg>
);

// ─── FLOWING CURVES ──────────────────────────────────────────────────────────
// iter6 fix: opacity=0.5, strokeWidth=3.5
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const bx = 220 + i * 280;
        return (
          <path
            key={i}
            d={`M${bx},0 C${bx + Math.sin(i * 2.2) * 200},480 ${bx - Math.sin(i * 2.2 + 1) * 190},960 ${bx + Math.sin(i * 2.2 + 2) * 170},1920`}
            fill="none"
            stroke={ACCENT}
            strokeWidth={3.5}
            opacity={0.5}
            strokeDasharray="800 400"
            strokeDashoffset={-offset + i * 230}
          />
        );
      })}
    </svg>
  );
};

// ─── BARCODE ─────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left" ? { left: 60, top: 60 }
    : corner === "top-right" ? { right: 60, top: 60 } : { right: 60, bottom: 120 };
  return (
    <div style={{ position: "absolute", ...pos }}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35} fill="#2a2a2a" opacity={0.7} />
        ))}
      </svg>
    </div>
  );
};

// ─── DASHED CIRCLE ───────────────────────────────────────────────────────────
const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circ, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={drawP} />
    </svg>
  );
};

// ─── MINT GLOW ───────────────────────────────────────────────────────────────
const MintGlow: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const showP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: showP * (0.7 + Math.sin(frame * 0.13) * 0.15),
      transform: `scale(${showP * (1 + Math.sin(frame * 0.13) * 0.03)})`,
      pointerEvents: "none", mixBlendMode: "screen",
    }} />
  );
};

// ─── DASHED ARC ──────────────────────────────────────────────────────────────
const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40} style={{
      position: "absolute", left: cx - r - 20, top: cy - r - 20,
      transform: `rotate(${frame * 0.5}deg)`, transformOrigin: "center", pointerEvents: "none",
    }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={2.5} strokeDasharray="16 12" opacity={drawP * 0.8} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// HERO COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ─── S1: SEROTONIN MOLECULE HERO (700px) — CONCRETE OBJECT ───────────────────
// Serotonin molecule: indole ring + ethylamine chain + hydroxyl + amine groups
const SerotoninMoleculeHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Electron dot orbiting
  const orbitAngle = frame * 0.06;
  const orbitDotX = 300 + Math.cos(orbitAngle) * 55;
  const orbitDotY = 290 + Math.sin(orbitAngle) * 30;
  // Glow pulse
  const glowPulse = 0.55 + Math.sin(frame * 0.1) * 0.15;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="moHalo" cx="50%" cy="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.09" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="moGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="moBondGlow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={350} cy={340} rx={240} ry={200} fill="url(#moHalo)" opacity={glowPulse} />

        {/* ─── Serotonin molecule skeleton ─── */}
        {/* Benzene ring (6-membered, left side) — center ~(230, 330) */}
        {/* Hexagon vertices at r=70 */}
        {(() => {
          const bcx = 230; const bcy = 330; const br = 68;
          const pts = Array.from({ length: 6 }, (_, i) => {
            const a = (i * 60 - 30) * (Math.PI / 180);
            return [bcx + br * Math.cos(a), bcy + br * Math.sin(a)];
          });
          return (
            <g>
              {pts.map((p, i) => {
                const next = pts[(i + 1) % 6];
                return (
                  <line key={`b${i}`}
                    x1={p[0]} y1={p[1]} x2={next[0]} y2={next[1]}
                    stroke={TX} strokeWidth={4} opacity={0.7}
                  />
                );
              })}
              {/* Alternating double bonds — dashed accent lines inside */}
              {[0, 2, 4].map((i) => {
                const a1 = ((i * 60 - 30) * Math.PI) / 180;
                const a2 = (((i + 1) * 60 - 30) * Math.PI) / 180;
                const off = 8;
                return (
                  <line key={`bd${i}`}
                    x1={bcx + (br - off) * Math.cos(a1)} y1={bcy + (br - off) * Math.sin(a1)}
                    x2={bcx + (br - off) * Math.cos(a2)} y2={bcy + (br - off) * Math.sin(a2)}
                    stroke={ACCENT} strokeWidth={2.5} opacity={0.6}
                  />
                );
              })}
              {/* OH group — top-right of benzene ring */}
              <line x1={bcx + br * Math.cos(30 * Math.PI / 180)} y1={bcy + br * Math.sin(30 * Math.PI / 180)}
                x2={bcx + (br + 52) * Math.cos(30 * Math.PI / 180)} y2={bcy + (br + 52) * Math.sin(30 * Math.PI / 180)}
                stroke={TX} strokeWidth={3.5} opacity={0.6} />
              <circle cx={bcx + (br + 60) * Math.cos(30 * Math.PI / 180)} cy={bcy + (br + 60) * Math.sin(30 * Math.PI / 180)}
                r={18} fill={BG} stroke={TX} strokeWidth={3} opacity={0.85} />
              <text x={bcx + (br + 60) * Math.cos(30 * Math.PI / 180) - 14}
                y={bcy + (br + 60) * Math.sin(30 * Math.PI / 180) + 7}
                fontSize={18} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={0.7}>OH</text>
            </g>
          );
        })()}

        {/* ─── Pyrrole ring (5-membered, right side) — fused with benzene */}
        {/* Pyrrole center ~(370, 298) — shared bond with benzene */}
        {(() => {
          // Pentagon vertices: center (370, 298), r=60
          const pcx = 362; const pcy = 305; const pr = 60;
          const angles = [-90, -18, 54, 126, 198].map((a) => a * (Math.PI / 180));
          const pts = angles.map((a) => [pcx + pr * Math.cos(a), pcy + pr * Math.sin(a)]);
          return (
            <g>
              {pts.map((p, i) => {
                const next = pts[(i + 1) % 5];
                return (
                  <line key={`p${i}`}
                    x1={p[0]} y1={p[1]} x2={next[0]} y2={next[1]}
                    stroke={TX} strokeWidth={4} opacity={0.7}
                  />
                );
              })}
              {/* NH group at top of pyrrole */}
              <line x1={pcx} y1={pcy - pr}
                x2={pcx} y2={pcy - pr - 44}
                stroke={TX} strokeWidth={3.5} opacity={0.6} />
              <circle cx={pcx} cy={pcy - pr - 54} r={20} fill={BG} stroke={TX} strokeWidth={3} opacity={0.85} />
              <text x={pcx - 15} y={pcy - pr - 47} fontSize={18} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={0.7}>NH</text>
            </g>
          );
        })()}

        {/* ─── Ethylamine chain — from C3 of indole rightward */}
        {/* C3 position approx (430, 270), chain goes right then down to NH2 */}
        <line x1={428} y1={272} x2={500} y2={242} stroke={TX} strokeWidth={3.5} opacity={0.65} />
        <circle cx={510} cy={238} r={12} fill={BG} stroke={TX} strokeWidth={2.5} opacity={0.7} />
        <line x1={522} y1={238} x2={584} y2={272} stroke={TX} strokeWidth={3.5} opacity={0.65} />
        <circle cx={592} cy={278} r={12} fill={BG} stroke={TX} strokeWidth={2.5} opacity={0.7} />
        {/* NH2 terminal */}
        <line x1={600} y1={278} x2={644} y2={256} stroke={TX} strokeWidth={3.5} opacity={0.6} />
        <circle cx={654} cy={252} r={22} fill={BG} stroke={ACCENT} strokeWidth={3} opacity={0.9} />
        <text x={638} y={260} fontSize={18} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.85}>NH₂</text>

        {/* ─── Glow accent bonds ─── */}
        <line x1={230} y1={262} x2={362} y2={245} stroke={ACCENT} strokeWidth={2.5} opacity={0.5} filter="url(#moBondGlow)" />

        {/* ─── Orbiting electron dot ─── */}
        <ellipse cx={300} cy={290} rx={55} ry={30} fill="none" stroke={ACCENT} strokeWidth={1.5} opacity={0.3} strokeDasharray="6 5" />
        <circle cx={orbitDotX} cy={orbitDotY} r={7} fill={ACCENT} opacity={0.85} filter="url(#moGlow)" />
        <circle cx={orbitDotX} cy={orbitDotY} r={3.5} fill="#fff" opacity={0.7} />

        {/* ─── Molecule label ─── */}
        <text x={190} y={520} fontSize={22} fontFamily="sans-serif" fill={ACCENT} opacity={0.55} fontStyle="italic" fontWeight="bold">sérotonine</text>
        <text x={190} y={548} fontSize={16} fontFamily="sans-serif" fill={TX} opacity={0.35}>C₁₀H₁₂N₂O</text>

        {/* ─── Accent ring around molecule ─── */}
        <circle cx={350} cy={340} r={220} fill="none" stroke={ACCENT} strokeWidth={2}
          strokeDasharray="18 12" opacity={0.2}
          transform={`rotate(${frame * 0.3}, 350, 340)`} />
      </svg>
    </div>
  );
};

// ─── S2: GUT CROSS-SECTION HERO (650px) ──────────────────────────────────────
const GutCrossSectionHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 2;
  // Serotonin dots releasing — cycle
  const dotCount = 8;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="gutHalo" cx="50%" cy="45%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="gutLumen" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f0f8f4" />
            <stop offset="100%" stopColor="#d8ece6" />
          </radialGradient>
          <filter id="dotGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={325} cy={305} rx={240} ry={220} fill="url(#gutHalo)" />

        {/* Outer muscle wall — gray ring */}
        <circle cx={325} cy={305} r={220} fill="#c8c8c8" opacity={0.55} />
        {/* Submucosa — lighter ring */}
        <circle cx={325} cy={305} r={188} fill="#b4d0c4" opacity={0.6} />
        {/* Mucosa — tinted ring */}
        <circle cx={325} cy={305} r={155} fill="#96b4aa" opacity={0.55} />
        {/* Lumen (inner cavity) */}
        <circle cx={325} cy={305} r={115} fill="url(#gutLumen)" opacity={0.92} />

        {/* Enteroendocrine cells on inner mucosa — small bumps */}
        {Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const cx2 = 325 + 145 * Math.cos(angle);
          const cy2 = 305 + 145 * Math.sin(angle);
          return (
            <ellipse key={`cell${i}`}
              cx={cx2} cy={cy2}
              rx={10} ry={14}
              transform={`rotate(${(angle * 180) / Math.PI + 90}, ${cx2}, ${cy2})`}
              fill={ACCENT} opacity={0.45 + (i % 3) * 0.1}
            />
          );
        })}

        {/* ─── Serotonin dots releasing into lumen ─── */}
        {Array.from({ length: dotCount }, (_, i) => {
          const baseAngle = (i / dotCount) * Math.PI * 2;
          // Each dot has its own phase cycle
          const phase = (frame * 1.1 + i * 8) % 48;
          const progress = phase / 48;
          // Start at mucosa wall (r=148), travel inward to lumen center
          const startR = 148;
          const endR = 60 + (i % 3) * 18;
          const currentR = startR - (startR - endR) * progress;
          const cx2 = 325 + currentR * Math.cos(baseAngle);
          const cy2 = 305 + currentR * Math.sin(baseAngle);
          const dotOp = interpolate(progress, [0, 0.15, 0.8, 1], [0, 0.9, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const dotR = interpolate(progress, [0, 0.3, 1], [4, 8, 5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <g key={`sdot${i}`}>
              <circle cx={cx2} cy={cy2} r={dotR + 4} fill={ACCENT_BRIGHT} opacity={dotOp * 0.35} />
              <circle cx={cx2} cy={cy2} r={dotR} fill={ACCENT} opacity={dotOp} filter="url(#dotGlow)" />
              <circle cx={cx2} cy={cy2} r={dotR * 0.4} fill="#fff" opacity={dotOp * 0.6} />
            </g>
          );
        })}

        {/* Wall labels */}
        <text x={50} y={180} fontSize={15} fontFamily="sans-serif" fill={TX} opacity={0.5} fontStyle="italic">muscle</text>
        <line x1={105} y1={176} x2={130} y2={180} stroke={TX} strokeWidth={1} opacity={0.35} />
        <text x={50} y={215} fontSize={15} fontFamily="sans-serif" fill={TX} opacity={0.5} fontStyle="italic">muqueuse</text>
        <line x1={120} y1={211} x2={175} y2={200} stroke={TX} strokeWidth={1} opacity={0.35} />

        {/* Axis dashed rings */}
        <circle cx={325} cy={305} r={220} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" opacity={0.2} />
        <circle cx={325} cy={305} r={115} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="6 5" opacity={0.25}
          transform={`rotate(${frame * -0.4}, 325, 305)`} />

        {/* Center "5HT" label */}
        <text x={302} y={312} fontSize={20} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.6}>5-HT</text>
      </svg>
    </div>
  );
};

// ─── S3: HEART/SMILE HERO (600px) ────────────────────────────────────────────
const HeartSmileHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.06) * 4;
  const glowPulse = 0.5 + Math.sin(frame * 0.08) * 0.2;
  // Radiating lines
  const radiateScale = 1 + Math.sin(frame * 0.07) * 0.04;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="heartHalo" cx="50%" cy="45%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.12" />
            <stop offset="70%" stopColor={ACCENT} stopOpacity="0.04" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="heartFill" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#e8f8f2" />
            <stop offset="60%" stopColor="#c8e8dc" />
            <stop offset="100%" stopColor="#a0c8b8" />
          </radialGradient>
          <filter id="heartGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Outer halo */}
        <ellipse cx={300} cy={300} rx={240} ry={230} fill="url(#heartHalo)" opacity={glowPulse} />

        {/* ─── Radiating lines from center ─── */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r1 = 155; const r2 = 200 + (i % 3) * 15;
          return (
            <line key={`ray${i}`}
              x1={300 + r1 * Math.cos(angle) * radiateScale}
              y1={300 + r1 * Math.sin(angle) * radiateScale}
              x2={300 + r2 * Math.cos(angle) * radiateScale}
              y2={300 + r2 * Math.sin(angle) * radiateScale}
              stroke={ACCENT} strokeWidth={2.5} opacity={0.3 + (i % 4) * 0.07}
            />
          );
        })}

        {/* ─── Heart shape ─── */}
        {/* Classic heart path, centered at (300, 290), ~260px wide */}
        <path
          d="M300,400 C200,350 100,280 100,200 C100,140 150,100 200,100 C230,100 260,120 300,155 C340,120 370,100 400,100 C450,100 500,140 500,200 C500,280 400,350 300,400 Z"
          fill="url(#heartFill)"
          stroke={ACCENT}
          strokeWidth={4}
          opacity={0.9}
        />
        {/* Heart highlight */}
        <path
          d="M230,140 C220,160 210,185 215,210"
          fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={8} strokeLinecap="round" opacity={0.4}
        />

        {/* ─── Gut wave pattern inside heart ─── */}
        {[0, 1, 2].map((row) => (
          <path
            key={`wave${row}`}
            d={`M150,${220 + row * 50} C180,${210 + row * 50} 210,${230 + row * 50} 240,${220 + row * 50} C270,${210 + row * 50} 300,${230 + row * 50} 330,${220 + row * 50} C360,${210 + row * 50} 390,${230 + row * 50} 420,${220 + row * 50} C440,${215 + row * 50} 455,${218 + row * 50} 460,${220 + row * 50}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth={3}
            opacity={0.4 - row * 0.08}
            strokeDasharray="20 8"
            strokeDashoffset={-frame * 1.5 + row * 40}
          />
        ))}

        {/* ─── Smile arc at center ─── */}
        <path
          d="M260,310 Q300,345 340,310"
          fill="none" stroke={TX} strokeWidth={5} strokeLinecap="round" opacity={0.6}
        />
        {/* Eyes */}
        <circle cx={272} cy={290} r={7} fill={TX} opacity={0.55} />
        <circle cx={328} cy={290} r={7} fill={TX} opacity={0.55} />

        {/* ─── Mint glow dots ─── */}
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * Math.PI * 2 + frame * 0.04;
          const r = 118;
          return (
            <circle key={`md${i}`}
              cx={300 + r * Math.cos(angle)} cy={280 + r * Math.sin(angle)}
              r={6} fill={ACCENT} opacity={0.6} filter="url(#heartGlow)"
            />
          );
        })}

        {/* Dashed orbit ring */}
        <circle cx={300} cy={280} r={138} fill="none" stroke={HIGHLIGHT} strokeWidth={2}
          strokeDasharray="14 10" opacity={0.25}
          transform={`rotate(${frame * 0.35}, 300, 280)`}
        />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — hero-left-large, text right
// S1: camera from left, exit right-up
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i8c1");

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 12;

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + eY + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "95%"
  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [5, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="VENTRE" f={fl} s="i8g1" fs={340} x={100} y={280} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco — independent of contentOp */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i8d1" />
        </div>
        {/* Z2 — Hero SVG: x=350, y=650, 700px — hero-left-large layout */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={350} cy={650} r={120} frame={fl} delay={2} />
          <SerotoninMoleculeHero frame={fl} x={350} y={650} size={700} />
          <DashedCircle cx={350} cy={650} r={180} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text (anchored, no parallax) */}
        {/* ALL positions: left≥180, right≥120, top≥200, watermark≤1700 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "95%" — left:580, top:500 (right-side text block) */}
          <div style={{ position: "absolute", left: 580, top: 500, right: 120 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 160, fontWeight: 900, fontStyle: "italic",
                  color: colorFlash < 1 ? TX : ACCENT,
                  textShadow: accentGlow,
                  lineHeight: 1,
                  display: "block",
                }}>95%</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle "de sérotonine." — left:580, top:680 */}
          <div style={{ position: "absolute", left: 580, top: 680 }}>
            <Typewriter text="de sérotonine." delay={10} speed={1.5} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler line */}
          <div style={{
            position: "absolute", left: 180, right: 120, top: 1680, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          {/* Watermark — top: 1700 max (not bottom:130 = 1790!) */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="top-right" />
        </div>
        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i8b1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — hero-bottom-center, text top
// S2: camera from right, exit left-down
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i8c2");

  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * -350;
  const eY = eP * 250;
  const eB = eP * 12;

  const camX = cam.wX + openX + eX;
  const camY = cam.wY + eY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="NEURO" f={fl} s="i8g2" fs={320} x={0} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i8d2" />
        </div>
        {/* Z2 — Hero: x=540, y=900, 650px — hero-bottom-center layout */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={900} r={130} frame={fl} delay={3} />
          <GutCrossSectionHero frame={fl} x={540} y={900} size={650} />
          <DashedArc cx={540} cy={900} r={160} frame={fl} delay={4} />
        </div>
        {/* Z3 — Text: top area — all left≥180, top≥200 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Label "sérotonine" via CharStagger — left:180, top:250 */}
          <div style={{ position: "absolute", left: 180, top: 250 }}>
            <CharStagger text="sérotonine" delay={3} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {/* Bullets — left:180, top:360+ */}
          {[
            { text: "> production intestinale", delay: 10 },
            { text: "> neurotransmetteur clé", delay: 22 },
            { text: "> humeur contrôlée", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 180, top: 360 + i * 62 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={28} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          {/* Separator line */}
          <div style={{
            position: "absolute", left: 180, right: 120, top: 548, height: 1.5,
            background: `linear-gradient(90deg, ${ACCENT}60, transparent)`, opacity: 0.4,
          }} />
          {/* Lower-third indicators */}
          <div style={{ position: "absolute", left: 180, top: 1680, display: "flex", gap: 16 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{
                width: i === 2 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 2 ? ACCENT : TX, opacity: i === 2 ? 0.5 : 0.15,
              }} />
            ))}
          </div>
          {/* Watermark top:1700 */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <Barcode corner="top-left" />
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i8b2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — hero-center, text below
// S3: camera from bottom, exit fade-scale
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i8c3");

  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [120, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Exit: soft fade+scale (no harsh translate)
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camZ = cam.wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // TextScramble "BONHEUR" — simulated via CharStagger with scramble feel
  const bonheurP = sp(fl, 4, fps, { stiffness: 180, damping: 12, mass: 0.9 });
  const bonheurScale = interpolate(bonheurP, [0, 1], [1.8, 1]);
  const bonheurOp = interpolate(bonheurP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const bonheurBlur = interpolate(bonheurP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const bonheurChroma = interpolate(bonheurP, [0, 0.15, 0.5, 1], [0.7, 0.25, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: exitOp }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="JOIE" f={fl} s="i8g3" fs={380} x={100} y={600} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i8d3" />
        </div>
        {/* Z2 — Hero: x=540, y=650, 600px — hero-center layout */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={650} r={140} frame={fl} delay={2} />
          <HeartSmileHero frame={fl} x={540} y={650} size={600} />
          <DashedArc cx={540} cy={630} r={170} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text below hero — left:180, top≥1050 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "BONHEUR" via TextScramble — left:180, top:1050 */}
          <div style={{ position: "absolute", left: 180, top: 1050, right: 120 }}>
            <ChromaticAberration intensity={bonheurChroma}>
              <div style={{
                transform: `scale(${bonheurScale})`, opacity: bonheurOp,
                filter: bonheurBlur > 0.1 ? `blur(${bonheurBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <TextScramble
                  text="BONHEUR"
                  delay={4}
                  duration={18}
                  fontSize={120}
                  fontWeight={900}
                  fontFamily={interIt}
                  color={ACCENT}
                  scrambleColor={TX}
                  style={{ fontStyle: "italic" }}
                />
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle — left:180, top:1200 */}
          <div style={{ position: "absolute", left: 180, top: 1200 }}>
            <Typewriter text="commence dans ton ventre." delay={16} speed={1.3} fontSize={26} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler */}
          <div style={{
            position: "absolute", left: 180, right: 120, top: 1660, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          {/* Watermark top:1700 */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="bottom-right" />
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i8b3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const ClinicalScanIter8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
