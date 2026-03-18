/**
 * ClinicalScanIter9 — "L'effet Dunning-Kruger"
 * Clinical-scan template, iteration 9 — Dunning-Kruger / confidence vs competence
 *
 * SYSTEMIC FIX iter9: camera wrapper has inset=-120, so internal coords
 * are offset by 120px from viewport. All positions MUST compensate:
 *   code_left ≥ 240  → viewport 120px (10% of 1080)
 *   code_top ≥ 320   → viewport 200px (10% of 1920)
 *   code_right ≥ 240  → viewport right margin 120px
 *   barcode: left=300,top=320 / right=240,top=320
 *   watermark: top=1820 → viewport 1700
 *   lower-third zone: top=1520-1780 → viewport 1400-1660
 *
 * Accumulated fixes: contentOp 0.6, grid independent, ghost 0.10,
 *   CharStagger labels, flowing curves opacity 0.5 strokeWidth 3.5,
 *   hero SVG min 600px, lower-third pill labels opacity≥0.4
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

// ─── SAFE ZONE CONSTANTS (compensate for inset=-120 wrapper) ────────────────
const SL = 240;   // safe left in wrapper coords → viewport 120px
const SR = 240;   // safe right in wrapper coords → viewport right 120px
const ST = 320;   // safe top in wrapper coords → viewport 200px
const TW = W + 240 - SL - SR; // text max width = 1320-240-240 = 840px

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

// ─── FLOWING CURVES (opacity 0.5, strokeWidth 3.5) ─────────────────────────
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

// ─── BARCODE (SAFE ZONE FIXED) ──────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  // Compensate for inset=-120 wrapper:
  // top-left: left=300→viewport 180, top=320→viewport 200
  // top-right: right=240→viewport right 120, top=320→viewport 200
  // bottom-right: right=240→viewport right 120, bottom=320→viewport bottom 200
  const pos: React.CSSProperties = corner === "top-left"
    ? { left: 300, top: 320 }
    : corner === "top-right"
      ? { right: 240, top: 320 }
      : { right: 240, bottom: 320 };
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

// ─── LOWER-THIRD PILL LABELS (opacity ≥ 0.4) ───────────────────────────────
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
    {/* Progress dots — all opacity ≥ 0.4 */}
    <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: i === 0 ? 24 : 10, height: 10, borderRadius: 5,
          backgroundColor: i === 0 ? ACCENT : TX,
          opacity: 0.45,
        }} />
      ))}
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// HERO COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ─── S1: DUNNING-KRUGER CURVE (700px) ───────────────────────────────────────
// Classic DK curve: confidence (Y) vs competence (X)
// Peak = "Mt. Stupid", Valley = "Despair", Slope = "Enlightenment"
const DKCurveHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Animated dot traveling along the curve
  const dotProgress = (frame * 0.015) % 1;

  // DK curve control points (viewBox 700x700, curve fills 80% of space)
  // x: 60→640 (580px span), y: 100→600 (500px span, inverted: high=low y)
  const curvePoints = [
    { x: 60, y: 500 },   // Start: low confidence, low competence
    { x: 140, y: 130 },  // Peak: Mt. Stupid (high confidence, low competence)
    { x: 300, y: 520 },  // Valley of Despair
    { x: 500, y: 220 },  // Slope of Enlightenment
    { x: 640, y: 180 },  // Plateau of Sustainability
  ];

  // Build smooth path
  const curvePath = `M${curvePoints[0].x},${curvePoints[0].y} C${curvePoints[0].x + 40},${curvePoints[0].y - 200} ${curvePoints[1].x - 30},${curvePoints[1].y} ${curvePoints[1].x},${curvePoints[1].y} C${curvePoints[1].x + 50},${curvePoints[1].y + 60} ${curvePoints[2].x - 60},${curvePoints[2].y} ${curvePoints[2].x},${curvePoints[2].y} C${curvePoints[2].x + 80},${curvePoints[2].y - 120} ${curvePoints[3].x - 60},${curvePoints[3].y + 40} ${curvePoints[3].x},${curvePoints[3].y} C${curvePoints[3].x + 50},${curvePoints[3].y - 15} ${curvePoints[4].x - 40},${curvePoints[4].y} ${curvePoints[4].x},${curvePoints[4].y}`;

  // Animated dot position (simplified — lerp between points)
  const idx = Math.floor(dotProgress * (curvePoints.length - 1));
  const t = (dotProgress * (curvePoints.length - 1)) - idx;
  const p1 = curvePoints[Math.min(idx, curvePoints.length - 1)];
  const p2 = curvePoints[Math.min(idx + 1, curvePoints.length - 1)];
  const dotX = p1.x + (p2.x - p1.x) * t;
  const dotY = p1.y + (p2.y - p1.y) * t;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="dkHalo" cx="50%" cy="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="dkGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={350} cy={350} rx={300} ry={260} fill="url(#dkHalo)" />

        {/* Axes */}
        <line x1={50} y1={580} x2={660} y2={580} stroke={TX} strokeWidth={2.5} opacity={0.5} />
        <line x1={50} y1={580} x2={50} y2={90} stroke={TX} strokeWidth={2.5} opacity={0.5} />
        {/* Axis labels */}
        <text x={340} y={640} fontSize={20} fontFamily="sans-serif" fill={TX} opacity={0.5} textAnchor="middle" fontStyle="italic">compétence →</text>
        <text x={30} y={340} fontSize={20} fontFamily="sans-serif" fill={TX} opacity={0.5} textAnchor="middle" fontStyle="italic" transform="rotate(-90, 30, 340)">confiance →</text>

        {/* Grid dashes on axes */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={`xg${i}`} x1={50 + i * 150} y1={576} x2={50 + i * 150} y2={584} stroke={TX} strokeWidth={1.5} opacity={0.35} />
        ))}

        {/* ─── The DK Curve ─── */}
        <path d={curvePath} fill="none" stroke={TX} strokeWidth={5} opacity={0.75} strokeLinecap="round" />
        {/* Accent glow underneath */}
        <path d={curvePath} fill="none" stroke={ACCENT} strokeWidth={8} opacity={0.2} filter="url(#dkGlow)" />

        {/* ─── Labels on curve ─── */}
        {/* Mt. Stupid peak */}
        <line x1={140} y1={130} x2={140} y2={80} stroke={ACCENT} strokeWidth={1.5} opacity={0.6} />
        <text x={140} y={70} fontSize={16} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.7} textAnchor="middle">Mt. Stupid</text>

        {/* Valley of Despair */}
        <line x1={300} y1={520} x2={300} y2={560} stroke={TX} strokeWidth={1.5} opacity={0.4} strokeDasharray="4 3" />
        <text x={300} y={570} fontSize={14} fontFamily="sans-serif" fill={TX} opacity={0.45} textAnchor="middle" fontStyle="italic">vallée du désespoir</text>

        {/* Slope of Enlightenment */}
        <text x={490} y={200} fontSize={14} fontFamily="sans-serif" fill={ACCENT} opacity={0.55} textAnchor="middle" fontStyle="italic">plateau</text>

        {/* ─── Animated signal dot ─── */}
        <circle cx={dotX} cy={dotY} r={12} fill={ACCENT} opacity={0.85} filter="url(#dkGlow)" />
        <circle cx={dotX} cy={dotY} r={5} fill="#fff" opacity={0.7} />

        {/* Rotating dashed orbit */}
        <circle cx={350} cy={350} r={280} fill="none" stroke={HIGHLIGHT} strokeWidth={2}
          strokeDasharray="18 14" opacity={0.15}
          transform={`rotate(${frame * 0.3}, 350, 350)`} />
      </svg>
    </div>
  );
};

// ─── S2: TWO FIGURES COMPARISON (650px) ────────────────────────────────────
const TwoFiguresHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 2;
  // Confident figure bounces slightly
  const confBounce = Math.sin(frame * 0.12) * 4;
  // Expert figure subtly nods
  const expertNod = Math.sin(frame * 0.06) * 2;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="figHalo" cx="50%" cy="50%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="figGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <ellipse cx={325} cy={325} rx={280} ry={260} fill="url(#figHalo)" />

        {/* ─── Left: INCOMPETENT CONFIDENT figure (small but bold) ─── */}
        <g transform={`translate(0, ${confBounce})`}>
          {/* Small body */}
          <circle cx={180} cy={260} r={40} fill={TX} opacity={0.65} /> {/* Head */}
          <rect x={155} y={305} width={50} height={100} rx={12} fill={TX} opacity={0.55} /> {/* Torso */}
          {/* Arms raised UP (confident) */}
          <line x1={155} y1={320} x2={100} y2={240} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          <line x1={205} y1={320} x2={260} y2={240} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          {/* Legs */}
          <line x1={165} y1={405} x2={148} y2={490} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <line x1={190} y1={405} x2={210} y2={490} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          {/* Confidence star burst */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + frame * 0.05;
            return (
              <line key={`star${i}`}
                x1={180 + 55 * Math.cos(a)} y1={260 + 55 * Math.sin(a)}
                x2={180 + 72 * Math.cos(a)} y2={260 + 72 * Math.sin(a)}
                stroke={ACCENT} strokeWidth={2.5} opacity={0.5} />
            );
          })}
          {/* Label */}
          <text x={180} y={530} fontSize={18} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.65} textAnchor="middle">sûr de lui</text>
        </g>

        {/* VS divider */}
        <line x1={325} y1={200} x2={325} y2={500} stroke={TX} strokeWidth={1.5} strokeDasharray="10 8" opacity={0.25} />
        <text x={325} y={555} fontSize={28} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={0.35} textAnchor="middle">VS</text>

        {/* ─── Right: EXPERT HUMBLE figure (tall but reserved) ─── */}
        <g transform={`translate(0, ${expertNod})`}>
          {/* Larger body */}
          <circle cx={470} cy={210} r={45} fill={TX} opacity={0.65} /> {/* Head — higher = taller */}
          <rect x={440} y={260} width={60} height={140} rx={14} fill={TX} opacity={0.55} /> {/* Torso */}
          {/* Arms down (humble) */}
          <line x1={440} y1={280} x2={400} y2={380} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          <line x1={500} y1={280} x2={540} y2={380} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          {/* Legs */}
          <line x1={455} y1={400} x2={435} y2={500} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <line x1={485} y1={400} x2={505} y2={500} stroke={TX} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          {/* Subtle question marks floating */}
          <text x={520} y={240} fontSize={24} fontFamily="sans-serif" fill={ACCENT} opacity={0.4 + Math.sin(frame * 0.1) * 0.15}>?</text>
          <text x={410} y={210} fontSize={18} fontFamily="sans-serif" fill={ACCENT} opacity={0.3 + Math.sin(frame * 0.08 + 1) * 0.1}>?</text>
          {/* Label */}
          <text x={470} y={530} fontSize={18} fontFamily="sans-serif" fill={TX} fontWeight="bold" opacity={0.55} textAnchor="middle" fontStyle="italic">expert humble</text>
        </g>

        {/* Dashed frame */}
        <rect x={40} y={140} width={570} height={430} rx={20} fill="none" stroke={HIGHLIGHT} strokeWidth={2} strokeDasharray="14 10" opacity={0.2} />
      </svg>
    </div>
  );
};

// ─── S3: QUESTION MARK / BRAIN (600px) ──────────────────────────────────────
const QuestionBrainHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.06) * 4;
  const pulseR = 1 + Math.sin(frame * 0.08) * 0.02;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="qbHalo" cx="50%" cy="45%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.1" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="qbGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <ellipse cx={300} cy={300} rx={250} ry={240} fill="url(#qbHalo)" />

        {/* ─── Large question mark ─── */}
        <g transform={`scale(${pulseR})`} style={{ transformOrigin: "300px 280px" }}>
          {/* Question mark curve — thick, geometric */}
          <path
            d="M220,200 C220,120 280,80 340,80 C420,80 460,140 460,200 C460,260 380,280 340,320 L340,360"
            fill="none" stroke={TX} strokeWidth={36} strokeLinecap="round" opacity={0.7}
          />
          {/* Dot */}
          <circle cx={340} cy={420} r={22} fill={TX} opacity={0.7} />

          {/* Accent inner stroke */}
          <path
            d="M220,200 C220,120 280,80 340,80 C420,80 460,140 460,200 C460,260 380,280 340,320 L340,360"
            fill="none" stroke={ACCENT} strokeWidth={8} strokeLinecap="round" opacity={0.4}
            strokeDasharray="30 20" strokeDashoffset={-frame * 2}
          />
          <circle cx={340} cy={420} r={14} fill={ACCENT} opacity={0.5} />
        </g>

        {/* ─── Brain outline emerging from question mark ─── */}
        {/* Simplified brain silhouette as wavy lines on right side */}
        <path
          d="M380,180 C410,160 440,170 450,200 C460,230 430,250 440,280 C450,310 480,300 470,340 C460,370 420,360 410,390"
          fill="none" stroke={ACCENT} strokeWidth={3.5} opacity={0.35}
          strokeDasharray="12 8" strokeDashoffset={-frame * 1.5}
        />
        {/* Left brain lobe */}
        <path
          d="M260,180 C230,160 200,170 190,200 C180,230 210,250 200,280 C190,310 160,300 170,340 C180,370 220,360 230,390"
          fill="none" stroke={ACCENT} strokeWidth={3.5} opacity={0.35}
          strokeDasharray="12 8" strokeDashoffset={-frame * 1.5 + 20}
        />

        {/* Neural connection dots */}
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i / 5) * Math.PI * 2 + frame * 0.04;
          const r = 200 + (i % 2) * 30;
          return (
            <circle key={`nd${i}`}
              cx={300 + r * Math.cos(angle) * 0.6} cy={300 + r * Math.sin(angle) * 0.5}
              r={5} fill={ACCENT} opacity={0.5} filter="url(#qbGlow)"
            />
          );
        })}

        {/* Rotating dashed ring */}
        <circle cx={300} cy={300} r={250} fill="none" stroke={HIGHLIGHT} strokeWidth={2}
          strokeDasharray="16 12" opacity={0.18}
          transform={`rotate(${frame * 0.35}, 300, 300)`} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — hero-center-high, text below
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i9c1");

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * 300;
  const eY = eP * -180;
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

  // Accent "CONFIANCE"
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
        {/* Z0 — Ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BIAIS" f={fl} s="i9g1" fs={340} x={100} y={300} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i9d1" />
        </div>
        {/* Z2 — Hero: center, y=580, 700px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={580} r={130} frame={fl} delay={2} />
          <DKCurveHero frame={fl} x={540} y={580} size={700} />
          <DashedCircle cx={540} cy={580} r={190} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "CONFIANCE" — below hero */}
          <div style={{ position: "absolute", left: SL, top: 1060, right: SR }}>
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
                }}>CONFIANCE</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle */}
          <div style={{ position: "absolute", left: SL, top: 1200 }}>
            <Typewriter text="vs compétence." delay={10} speed={1.5} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third pills */}
          <LowerThirdPills labels={["S1", "courbe DK"]} frame={fl} delay={8} />
          {/* Filler line */}
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          {/* Watermark — top=1820 → viewport 1700 */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: SR, top: ST, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="top-right" />
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i9b1" />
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
// SCENE 2 — hero-right, text left
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i9c2");

  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eX = eP * -300;
  const eY = eP * 200;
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
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="EXPERT" f={fl} s="i9g2" fs={300} x={50} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i9d2" />
        </div>
        {/* Z2 — Hero: right side, x=700, y=600, 650px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={700} cy={600} r={120} frame={fl} delay={3} />
          <TwoFiguresHero frame={fl} x={700} y={600} size={650} />
          <DashedArc cx={700} cy={600} r={170} frame={fl} delay={4} />
        </div>
        {/* Z3 — Text left side */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Label via CharStagger */}
          <div style={{ position: "absolute", left: SL, top: 420 }}>
            <CharStagger text="Dunning-Kruger" delay={3} charGap={1} fontSize={44} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {/* Bullets */}
          {[
            { text: "> incompétents surestimés", delay: 10 },
            { text: "> experts sous-estimés", delay: 22 },
            { text: "> biais cognitif universel", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: SL, top: 520 + i * 62 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={26} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          {/* Separator */}
          <div style={{
            position: "absolute", left: SL, width: 280, top: 710, height: 1.5,
            background: `linear-gradient(90deg, ${ACCENT}60, transparent)`, opacity: 0.4,
          }} />
          {/* Lower-third pills */}
          <LowerThirdPills labels={["S2", "comparaison"]} frame={fl} delay={6} />
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <Barcode corner="top-left" />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i9b2" />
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
// SCENE 3 — hero-bottom, text top
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i9c3");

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

  // TextScramble "DOUTE"
  const douteP = sp(fl, 4, fps, { stiffness: 180, damping: 12, mass: 0.9 });
  const douteScale = interpolate(douteP, [0, 1], [1.8, 1]);
  const douteOp = interpolate(douteP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const douteBlur = interpolate(douteP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const douteChroma = interpolate(douteP, [0, 0.15, 0.5, 1], [0.7, 0.25, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: exitOp }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="SAVOIR" f={fl} s="i9g3" fs={360} x={120} y={600} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i9d3" />
        </div>
        {/* Z2 — Hero: bottom center, x=540, y=1100, 600px */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={1100} r={130} frame={fl} delay={2} />
          <QuestionBrainHero frame={fl} x={540} y={1100} size={600} />
          <DashedArc cx={540} cy={1080} r={160} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text top area */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "DOUTE" */}
          <div style={{ position: "absolute", left: SL, top: 420, right: SR }}>
            <ChromaticAberration intensity={douteChroma}>
              <div style={{
                transform: `scale(${douteScale})`, opacity: douteOp,
                filter: douteBlur > 0.1 ? `blur(${douteBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <TextScramble
                  text="DOUTE"
                  delay={4}
                  duration={18}
                  fontSize={140}
                  fontWeight={900}
                  fontFamily={interIt}
                  color={ACCENT}
                  scrambleColor={TX}
                  style={{ fontStyle: "italic" }}
                />
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle */}
          <div style={{ position: "absolute", left: SL, top: 580 }}>
            <Typewriter text="la connaissance engendre." delay={16} speed={1.3} fontSize={26} fontWeight={400}
              fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third pills */}
          <LowerThirdPills labels={["S3", "conclusion"]} frame={fl} delay={8} />
          <div style={{
            position: "absolute", left: SL, right: SR, top: 1700, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1820, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
          <div style={{ position: "absolute", right: SR, top: ST, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <Barcode corner="bottom-right" />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACCENT} sd="i9b3" />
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
export const ClinicalScanIter9: React.FC = () => {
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
