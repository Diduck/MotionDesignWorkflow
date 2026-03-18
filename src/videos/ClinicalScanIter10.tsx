/**
 * ClinicalScanIter10 — "Le cerveau traite les images 60 000× plus vite"
 * FINAL iteration — all systemic fixes applied:
 *
 * SAFE ZONES (inset=-120 compensated):
 *   SL=240 (viewport 120px), SR=240, ST=320 (viewport 200px)
 *   Hero bounding: hero_x - size/2 ≥ SL (240 wrapper)
 *   Watermark: top=1820 → viewport 1700
 *   Lower-third pills: top=1640, opacity≥0.4
 *
 * NO human figure SVGs (BIBLE rule 11)
 * Hero mass: thick strokes 6-8px, filled shapes, strong gradients
 * No dead zones > 500px
 * contentOp 0.6, flowing curves 0.5/3.5, ghost 0.10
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

// Safe zone constants (compensate inset=-120)
const SL = 240;
const SR = 240;
const ST = 320;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

// ─── GRID ───────────────────────────────────────────────────────────────────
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

// ─── FLOWING CURVES ─────────────────────────────────────────────────────────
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
            fill="none" stroke={ACCENT} strokeWidth={3.5} opacity={0.5}
            strokeDasharray="800 400" strokeDashoffset={-offset + i * 230}
          />
        );
      })}
    </svg>
  );
};

// ─── BARCODE (SAFE ZONE) ────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left"
    ? { left: 300, top: ST }
    : corner === "top-right"
      ? { right: SR, top: ST }
      : { right: SR, bottom: 320 };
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

// ─── DASHED CIRCLE ──────────────────────────────────────────────────────────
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

// ─── MINT GLOW ──────────────────────────────────────────────────────────────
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

// ─── DASHED ARC ─────────────────────────────────────────────────────────────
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

// ─── LOWER-THIRD PILLS ──────────────────────────────────────────────────────
const LowerThirdPills: React.FC<{ labels: string[]; frame: number; delay: number }> = ({ labels, frame, delay }) => (
  <div style={{
    position: "absolute", left: SL, right: SR, top: 1640,
    display: "flex", gap: 16, alignItems: "center",
  }}>
    {labels.map((label, i) => {
      const p = interpolate(frame, [delay + i * 4, delay + i * 4 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <div key={i} style={{
          padding: "4px 14px", borderRadius: 20,
          border: `1.5px solid ${ACCENT}`,
          opacity: p * 0.5,
          transform: `translateY(${(1 - p) * 8}px)`,
          fontFamily: interIt, fontSize: 14, fontWeight: 600,
          color: ACCENT, fontStyle: "italic", whiteSpace: "nowrap",
        }}>{label}</div>
      );
    })}
    <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: i === 0 ? 24 : 10, height: 10, borderRadius: 5,
          backgroundColor: i === 0 ? ACCENT : TX, opacity: 0.45,
        }} />
      ))}
    </div>
  </div>
);

// ─── MID-ZONE FILLER (prevents dead zones) ──────────────────────────────────
const MidZoneFiller: React.FC<{ frame: number; y: number }> = ({ frame, y }) => (
  <div style={{ position: "absolute", left: SL, right: SR, top: y }}>
    {/* Thin accent line */}
    <div style={{
      height: 1.5,
      background: `linear-gradient(90deg, transparent, ${ACCENT}30, transparent)`,
      opacity: 0.4,
      marginBottom: 12,
    }} />
    {/* Small data indicators */}
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      {["cortex", "rétine", "synapse"].map((t, i) => (
        <span key={i} style={{
          fontFamily: interIt, fontSize: 12, fontWeight: 600,
          color: ACCENT, opacity: 0.35, fontStyle: "italic",
          letterSpacing: 2,
        }}>{t.toUpperCase()}</span>
      ))}
      <div style={{
        marginLeft: "auto", width: 80, height: 4, borderRadius: 2,
        background: `linear-gradient(90deg, ${ACCENT}, transparent)`,
        opacity: 0.3,
      }} />
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// HERO COMPONENTS (no human figures — geometric/object only)
// ═════════════════════════════════════════════════════════════════════════════

// ─── S1: SPEED GAUGE / TACHOMETER (700px) ───────────────────────────────────
// Geometric gauge with needle pointing to max — thick strokes, filled shapes
const SpeedGaugeHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Needle sweeps from 0 to max position
  const needleAngle = interpolate(frame, [0, 20], [-130, 40], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const glowPulse = 0.5 + Math.sin(frame * 0.1) * 0.15;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="gaugeHalo" cx="50%" cy="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.12" />
            <stop offset="60%" stopColor={ACCENT} stopOpacity="0.04" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <linearGradient id="gaugeFace" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8f0ec" />
            <stop offset="100%" stopColor="#c0d4cc" />
          </linearGradient>
          <filter id="gaugeGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Large halo */}
        <ellipse cx={350} cy={380} rx={300} ry={280} fill="url(#gaugeHalo)" opacity={glowPulse} />

        {/* Gauge face — large filled circle */}
        <circle cx={350} cy={380} r={250} fill="url(#gaugeFace)" stroke={TX} strokeWidth={6} opacity={0.8} />
        {/* Inner ring */}
        <circle cx={350} cy={380} r={220} fill="none" stroke={TX} strokeWidth={2} opacity={0.3} />

        {/* Scale markings — thick arc segments */}
        {Array.from({ length: 11 }, (_, i) => {
          const angle = (-130 + i * 26) * (Math.PI / 180);
          const r1 = 205;
          const r2 = i % 2 === 0 ? 235 : 225;
          const sw = i % 2 === 0 ? 5 : 3;
          return (
            <line key={`sc${i}`}
              x1={350 + r1 * Math.cos(angle)} y1={380 + r1 * Math.sin(angle)}
              x2={350 + r2 * Math.cos(angle)} y2={380 + r2 * Math.sin(angle)}
              stroke={i >= 8 ? ACCENT : TX} strokeWidth={sw} strokeLinecap="round"
              opacity={i >= 8 ? 0.8 : 0.5}
            />
          );
        })}

        {/* Speed labels */}
        <text x={165} y={490} fontSize={22} fontFamily="sans-serif" fill={TX} opacity={0.45} fontWeight="bold">0</text>
        <text x={340} y={175} fontSize={22} fontFamily="sans-serif" fill={TX} opacity={0.45} fontWeight="bold" textAnchor="middle">30K</text>
        <text x={510} y={490} fontSize={24} fontFamily="sans-serif" fill={ACCENT} opacity={0.75} fontWeight="900">60K</text>

        {/* Accent arc for high zone */}
        <path
          d={`M${350 + 240 * Math.cos((-130 + 8 * 26) * Math.PI / 180)},${380 + 240 * Math.sin((-130 + 8 * 26) * Math.PI / 180)} A240,240 0 0,1 ${350 + 240 * Math.cos(40 * Math.PI / 180)},${380 + 240 * Math.sin(40 * Math.PI / 180)}`}
          fill="none" stroke={ACCENT} strokeWidth={10} strokeLinecap="round" opacity={0.6}
          filter="url(#gaugeGlow)"
        />

        {/* ─── Needle ─── */}
        <g transform={`rotate(${needleAngle}, 350, 380)`}>
          {/* Needle body — thick, tapered */}
          <polygon points="350,180 344,370 350,385 356,370" fill={TX} opacity={0.8} />
          {/* Needle tip glow */}
          <circle cx={350} cy={190} r={8} fill={ACCENT} opacity={0.7} filter="url(#gaugeGlow)" />
        </g>

        {/* Center hub */}
        <circle cx={350} cy={380} r={28} fill={TX} opacity={0.75} />
        <circle cx={350} cy={380} r={16} fill={ACCENT} opacity={0.6} />

        {/* Unit label */}
        <text x={350} y={450} fontSize={18} fontFamily="sans-serif" fill={TX} opacity={0.4} textAnchor="middle" fontStyle="italic">×/sec</text>

        {/* Rotating outer dashed ring */}
        <circle cx={350} cy={380} r={280} fill="none" stroke={HIGHLIGHT} strokeWidth={2}
          strokeDasharray="16 12" opacity={0.15}
          transform={`rotate(${frame * 0.3}, 350, 380)`} />
      </svg>
    </div>
  );
};

// ─── S2: EYE vs TEXT-LINES COMPARISON (650px) ───────────────────────────────
// Split comparison: eye icon (visual) vs text-lines icon — data bars
const EyeVsTextHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 2;
  // Bar animation — image bar grows fast, text bar stays tiny
  const barP = interpolate(frame, [0, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const imageBarW = barP * 420; // Full width
  const textBarW = barP * 7; // Tiny

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="eyeHalo" cx="50%" cy="45%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.09" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="eyeGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <ellipse cx={325} cy={325} rx={280} ry={260} fill="url(#eyeHalo)" />

        {/* ─── TOP: Eye icon (image/visual) ─── */}
        <g>
          {/* Large eye shape */}
          <path
            d="M120,200 Q325,80 530,200 Q325,320 120,200 Z"
            fill="#e0f0e8" stroke={TX} strokeWidth={5} opacity={0.75}
          />
          {/* Iris */}
          <circle cx={325} cy={200} r={55} fill={BG} stroke={TX} strokeWidth={4} opacity={0.8} />
          <circle cx={325} cy={200} r={35} fill={TX} opacity={0.65} />
          <circle cx={325} cy={200} r={18} fill={ACCENT} opacity={0.7} />
          <circle cx={335} cy={190} r={8} fill="#fff" opacity={0.5} />
          {/* Label */}
          <text x={560} y={210} fontSize={20} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.65}>IMAGE</text>
        </g>

        {/* VS divider */}
        <line x1={100} y1={310} x2={550} y2={310} stroke={TX} strokeWidth={1.5} strokeDasharray="8 6" opacity={0.25} />
        <text x={325} y={340} fontSize={20} fontFamily="sans-serif" fill={TX} opacity={0.35} textAnchor="middle" fontWeight="bold">VS</text>

        {/* ─── BOTTOM: Text-lines icon ─── */}
        <g>
          {/* Text block representation — horizontal lines */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`tl${i}`}
              x={120} y={370 + i * 22}
              width={i === 4 ? 180 : 260 + (i % 3) * 40}
              height={10} rx={3}
              fill={TX} opacity={0.35}
            />
          ))}
          {/* Label */}
          <text x={560} y={410} fontSize={20} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={0.45} fontStyle="italic">TEXTE</text>
        </g>

        {/* ─── DATA BARS (comparison) ─── */}
        <text x={100} y={540} fontSize={16} fontFamily="sans-serif" fill={TX} opacity={0.45} fontStyle="italic">vitesse de traitement :</text>
        {/* Image bar — very long */}
        <rect x={100} y={555} width={imageBarW} height={22} rx={6} fill={ACCENT} opacity={0.7} />
        <text x={100 + imageBarW + 10} y={572} fontSize={16} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={barP * 0.7}>60 000×</text>
        {/* Text bar — tiny */}
        <rect x={100} y={590} width={textBarW} height={22} rx={6} fill={TX} opacity={0.5} />
        <text x={100 + textBarW + 10} y={607} fontSize={16} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={barP * 0.5}>1×</text>

        {/* Dashed frame */}
        <rect x={60} y={100} width={530} height={540} rx={16} fill="none" stroke={HIGHLIGHT} strokeWidth={2} strokeDasharray="14 10" opacity={0.18} />
      </svg>
    </div>
  );
};

// ─── S3: LENS / APERTURE HERO (600px) ───────────────────────────────────────
const LensApertureHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.06) * 4;
  // Aperture blades opening
  const openP = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const bladeAngle = interpolate(openP, [0, 1], [25, 5]); // degrees — more closed → more open
  const innerR = interpolate(openP, [0, 1], [40, 140]); // aperture opening radius

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="lensHalo" cx="50%" cy="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.14" />
            <stop offset="60%" stopColor={ACCENT} stopOpacity="0.05" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="lensGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="lensClip">
            <circle cx={300} cy={300} r={240} />
          </clipPath>
        </defs>

        {/* Halo */}
        <ellipse cx={300} cy={300} rx={260} ry={250} fill="url(#lensHalo)" />

        {/* Lens body — large filled circle */}
        <circle cx={300} cy={300} r={240} fill="#c8dcd4" stroke={TX} strokeWidth={6} opacity={0.7} />
        <circle cx={300} cy={300} r={220} fill="none" stroke={TX} strokeWidth={2} opacity={0.25} />

        {/* ─── Aperture blades ─── */}
        <g clipPath="url(#lensClip)">
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * 360;
            const rad = (angle + bladeAngle) * (Math.PI / 180);
            // Each blade is a curved trapezoid from edge toward center
            const outerR = 240;
            const cos1 = Math.cos(rad);
            const sin1 = Math.sin(rad);
            const cos2 = Math.cos(rad + 0.4);
            const sin2 = Math.sin(rad + 0.4);
            return (
              <path key={`blade${i}`}
                d={`M${300 + outerR * cos1},${300 + outerR * sin1} L${300 + innerR * Math.cos(rad + 0.2)},${300 + innerR * Math.sin(rad + 0.2)} L${300 + innerR * Math.cos(rad + 0.5)},${300 + innerR * Math.sin(rad + 0.5)} L${300 + outerR * cos2},${300 + outerR * sin2} Z`}
                fill={TX} opacity={0.55} stroke={TX} strokeWidth={1}
              />
            );
          })}
        </g>

        {/* Inner glow through aperture */}
        <circle cx={300} cy={300} r={innerR * 0.8} fill={ACCENT_BRIGHT} opacity={openP * 0.3} filter="url(#lensGlow)" />
        <circle cx={300} cy={300} r={innerR * 0.5} fill="#fff" opacity={openP * 0.15} />

        {/* Glass reflections */}
        <ellipse cx={260} cy={240} rx={60} ry={30} fill="rgba(255,255,255,0.15)" transform="rotate(-20, 260, 240)" />

        {/* Focus marks */}
        {[0, 90, 180, 270].map((a) => {
          const r = (a * Math.PI) / 180;
          return (
            <g key={`fm${a}`}>
              <line
                x1={300 + 200 * Math.cos(r)} y1={300 + 200 * Math.sin(r)}
                x2={300 + 215 * Math.cos(r)} y2={300 + 215 * Math.sin(r)}
                stroke={ACCENT} strokeWidth={3} opacity={0.5}
              />
            </g>
          );
        })}

        {/* Outer ring — thick */}
        <circle cx={300} cy={300} r={240} fill="none" stroke={TX} strokeWidth={8} opacity={0.5} />

        {/* Rotating dashed ring */}
        <circle cx={300} cy={300} r={265} fill="none" stroke={HIGHLIGHT} strokeWidth={2}
          strokeDasharray="18 12" opacity={0.18}
          transform={`rotate(${frame * -0.4}, 300, 300)`} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — hero upper-center, text below
// Hero bounding check: x=580, size=700 → left edge = 580-350=230 < SL(240). FIX: x=600
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i10c1");

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * 280;
  const eY = eP * -160;
  const eB = eP * 12;

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + eY + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [5, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 50px ${ACCENT}50, 0 0 100px ${ACCENT}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="VISUEL" f={fl} s="i10g1" fs={340} x={100} y={300} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i10d1" />
        </div>
        {/* Z2 — Hero: x=600 (600-350=250 ≥ SL=240 ✓), y=600, 700px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={600} cy={600} r={140} frame={fl} delay={2} />
          <SpeedGaugeHero frame={fl} x={600} y={600} size={700} />
          <DashedCircle cx={600} cy={600} r={190} frame={fl} delay={3} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "60 000×" */}
          <div style={{ position: "absolute", left: SL, top: 1100, right: SR }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 120, fontWeight: 900, fontStyle: "italic",
                  color: colorFlash < 1 ? TX : ACCENT,
                  textShadow: accentGlow, lineHeight: 1, display: "block",
                }}>60 000×</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: SL, top: 1240 }}>
            <Typewriter text="plus vite." delay={10} speed={1.5} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          <MidZoneFiller frame={fl} y={1360} />
          <LowerThirdPills labels={["S1", "vitesse"]} frame={fl} delay={8} />
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: SR, top: ST, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="top-right" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i10b1" />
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
// SCENE 2 — hero right, text left
// Hero bounding: x=680, size=650 → left=680-325=355 ≥ SL=240 ✓, right=680+325=1005 ≤ 1320 ✓
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i10c2");

  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * -280;
  const eY = eP * 180;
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CORTEX" f={fl} s="i10g2" fs={300} x={50} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i10d2" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={680} cy={650} r={130} frame={fl} delay={3} />
          <EyeVsTextHero frame={fl} x={680} y={650} size={650} />
          <DashedArc cx={680} cy={650} r={170} frame={fl} delay={4} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: SL, top: 450 }}>
            <CharStagger text="neurologique" delay={3} charGap={1} fontSize={48} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {[
            { text: "> traitement visuel", delay: 10 },
            { text: "> 60ms par image", delay: 22 },
            { text: "> réflexe cortical", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: SL, top: 550 + i * 62 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={26} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          <div style={{
            position: "absolute", left: SL, width: 280, top: 750, height: 1.5,
            background: `linear-gradient(90deg, ${ACCENT}60, transparent)`, opacity: 0.4,
          }} />
          <MidZoneFiller frame={fl} y={1300} />
          <LowerThirdPills labels={["S2", "comparaison"]} frame={fl} delay={6} />
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <Barcode corner="top-left" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i10b2" />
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
// SCENE 3 — hero bottom, text top
// Hero bounding: x=610, size=600 → left=610-300=310 ≥ SL=240 ✓
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i10c3");

  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [100, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camZ = cam.wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const montreP = sp(fl, 4, fps, { stiffness: 180, damping: 12, mass: 0.9 });
  const montreScale = interpolate(montreP, [0, 1], [1.8, 1]);
  const montreOp = interpolate(montreP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const montreBlur = interpolate(montreP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const montreChroma = interpolate(montreP, [0, 0.15, 0.5, 1], [0.7, 0.25, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: exitOp }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="VOIR" f={fl} s="i10g3" fs={380} x={120} y={500} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i10d3" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={610} cy={1050} r={140} frame={fl} delay={2} />
          <LensApertureHero frame={fl} x={610} y={1050} size={600} />
          <DashedArc cx={610} cy={1030} r={160} frame={fl} delay={3} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: SL, top: 420, right: SR }}>
            <ChromaticAberration intensity={montreChroma}>
              <div style={{
                transform: `scale(${montreScale})`, opacity: montreOp,
                filter: montreBlur > 0.1 ? `blur(${montreBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <TextScramble
                  text="MONTRE"
                  delay={4}
                  duration={18}
                  fontSize={130}
                  fontWeight={900}
                  fontFamily={interIt}
                  color={ACCENT}
                  scrambleColor={TX}
                  style={{ fontStyle: "italic" }}
                />
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: SL, top: 570 }}>
            <Typewriter text="ne dis pas." delay={16} speed={1.3} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          <MidZoneFiller frame={fl} y={1400} />
          <LowerThirdPills labels={["S3", "conclusion"]} frame={fl} delay={8} />
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: SR, top: ST, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="bottom-right" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i10b3" />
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
export const ClinicalScanIter10: React.FC = () => {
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
