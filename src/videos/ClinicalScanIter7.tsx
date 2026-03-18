/**
 * ClinicalScanIter7 — "Le storytelling active cinq zones du cerveau"
 * Clinical-scan template, iteration 7 — storytelling/brain zones theme
 * ALL ACCUMULATED FIXES applied:
 * - contentOp 0.6, grid independent, ghost 0.10
 * - CharStagger for labels (iter3+)
 * - S1 hero = CONCRETE OBJECT (open book, not abstraction)
 * - SVG heroes: minimum 500px visible (S1=700px, S2=650px, S3=600px)
 * - TEXT MARGINS STRICTLY: left≥120px, right≥120px, top≥200px, bottom≥200px
 * - FlowingCurves: opacity={0.5} strokeWidth={3.5}
 * - Layouts ALL DIFFERENT from iter6: hero-right-crop / hero-center / hero-left
 * - Camera seeds: i7c1, i7c2, i7c3
 * - Ghosts: RÉCIT, ZONES, HISTOIRE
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

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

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

// iter6 confirmed fix: opacity=0.5, strokeWidth=3.5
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

// ─── OPEN BOOK HERO (700px) — S1 CONCRETE OBJECT ─────────────────────────────
const OpenBookHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Page turn animation — left page text lines appear
  const pageP = interpolate(frame, [4, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <linearGradient id="bookCover" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c8c0b0" />
            <stop offset="50%" stopColor="#a89880" />
            <stop offset="100%" stopColor="#786858" />
          </linearGradient>
          <linearGradient id="pageLeft" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f0ede8" />
            <stop offset="100%" stopColor="#e8e4dc" />
          </linearGradient>
          <linearGradient id="pageRight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e8e4dc" />
            <stop offset="100%" stopColor="#d8d4cc" />
          </linearGradient>
          <radialGradient id="bookHalo" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.06" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="bookShadow">
            <feDropShadow dx="0" dy="20" stdDeviation="28" floodColor="rgba(0,0,0,0.16)" />
          </filter>
          <filter id="pageShadow">
            <feDropShadow dx="4" dy="0" stdDeviation="8" floodColor="rgba(0,0,0,0.08)" />
          </filter>
          <clipPath id="leftPageClip">
            <rect x={80} y={140} width={260} height={390} />
          </clipPath>
          <clipPath id="rightPageClip">
            <rect x={360} y={140} width={260} height={390} />
          </clipPath>
        </defs>

        {/* Halo */}
        <ellipse cx={350} cy={440} rx={240} ry={140} fill="url(#bookHalo)" />

        {/* Book body shadow */}
        <rect x={80} y={140} width={540} height={400} rx={8} fill="url(#bookCover)" filter="url(#bookShadow)" opacity={0.3} />

        {/* Left page */}
        <rect x={82} y={142} width={256} height={388} rx={4} fill="url(#pageLeft)" filter="url(#pageShadow)" />

        {/* Right page */}
        <rect x={362} y={142} width={256} height={388} rx={4} fill="url(#pageRight)" />

        {/* Spine center */}
        <rect x={340} y={138} width={20} height={396} rx={4} fill="#8a7860" />
        <rect x={347} y={140} width={6} height={392} rx={3} fill="rgba(255,255,255,0.08)" />

        {/* LEFT PAGE — text lines reveal with pageP */}
        <g clipPath="url(#leftPageClip)" opacity={pageP}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const w = i === 0 ? 180 : i === 4 ? 160 : 210 - (i % 3) * 20;
            return (
              <rect key={`lt${i}`} x={100} y={172 + i * 36} width={w} height={10}
                rx={3} fill={TX} opacity={0.14 + (i === 2 ? 0.1 : 0)} />
            );
          })}
          {/* Accent highlight line */}
          <rect x={100} y={244} width={220} height={10} rx={3} fill={ACCENT} opacity={0.35} />
          {/* Small illustration mark — "5" on left page */}
          <text x={210} y={440} fontSize={72} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold" opacity={0.12}>5</text>
        </g>

        {/* RIGHT PAGE — text lines */}
        <g clipPath="url(#rightPageClip)">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const lineOp = interpolate(pageP, [Math.max(0, i * 0.08), Math.min(1, i * 0.08 + 0.3)], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            const w = i === 0 ? 190 : 200 - (i % 4) * 15;
            return (
              <rect key={`rt${i}`} x={380} y={172 + i * 34} width={w} height={9}
                rx={3} fill={TX} opacity={lineOp * 0.12} />
            );
          })}
          {/* Chapter heading line */}
          <rect x={380} y={172} width={220} height={13} rx={3} fill={TX}
            opacity={interpolate(pageP, [0, 0.2], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          {/* Paragraph break mark */}
          <rect x={380} y={310} width={80} height={4} rx={2} fill={ACCENT} opacity={pageP * 0.4} />
        </g>

        {/* Top book cover arch */}
        <rect x={80} y={138} width={540} height={12} rx={6} fill="#8a7860" opacity={0.7} />

        {/* Bottom book edge */}
        <rect x={80} y={528} width={540} height={14} rx={4} fill="#6a5840" opacity={0.5} />

        {/* Accent: dashed circle around "5" zone */}
        <circle cx={210} cy={430} r={48} fill="none" stroke={ACCENT} strokeWidth={2}
          strokeDasharray="8 5" opacity={pageP * (0.4 + Math.sin(frame * 0.07) * 0.1)}
          transform={`rotate(${frame * 0.3}, 210, 430)`}
        />

        {/* Spine label */}
        <text x={344} y={350} fontSize={11} fontFamily="sans-serif" fill="rgba(255,255,255,0.18)"
          transform="rotate(-90, 350, 340)" style={{ fontStyle: "italic" }}>histoire</text>
      </svg>
    </div>
  );
};

// ─── BRAIN MAP HERO (650px) — S2 ─────────────────────────────────────────────
const BrainMapHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 3;

  // 5 zones light up in sequence
  const zones = [
    { cx: 325, cy: 220, r: 52, delay: 3, label: "imagination" },
    { cx: 220, cy: 310, r: 44, delay: 8, label: "émotion" },
    { cx: 430, cy: 290, r: 48, delay: 13, label: "mémoire" },
    { cx: 260, cy: 420, r: 40, delay: 18, label: "sens" },
    { cx: 390, cy: 410, r: 36, delay: 22, label: "langage" },
  ];

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="brainHalo" cx="50%" cy="45%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="brainGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="brainShadow">
            <feDropShadow dx="0" dy="12" stdDeviation="20" floodColor="rgba(0,0,0,0.12)" />
          </filter>
        </defs>

        {/* Halo */}
        <ellipse cx={325} cy={330} rx={250} ry={230} fill="url(#brainHalo)" />

        {/* Brain outline — left hemisphere */}
        <path
          d="M325,120 C360,100 420,105 450,130 C490,160 510,200 505,250 C500,300 480,340 460,370 C440,400 420,430 400,460 C380,490 360,510 325,520"
          fill="none" stroke={TX} strokeWidth={3.5} opacity={0.55}
        />
        {/* Brain outline — right hemisphere */}
        <path
          d="M325,120 C290,100 230,105 200,130 C160,160 140,200 145,250 C150,300 170,340 190,370 C210,400 230,430 250,460 C270,490 290,510 325,520"
          fill="none" stroke={TX} strokeWidth={3.5} opacity={0.55}
        />

        {/* Brain inner folds — left */}
        <path d="M380,160 C400,200 410,260 395,310" fill="none" stroke={TX} strokeWidth={2} opacity={0.25} strokeDasharray="8 5" />
        <path d="M440,210 C450,250 445,300 425,340" fill="none" stroke={TX} strokeWidth={2} opacity={0.2} strokeDasharray="6 4" />
        {/* Brain inner folds — right */}
        <path d="M270,160 C250,200 240,260 255,310" fill="none" stroke={TX} strokeWidth={2} opacity={0.25} strokeDasharray="8 5" />
        <path d="M210,210 C200,250 205,300 225,340" fill="none" stroke={TX} strokeWidth={2} opacity={0.2} strokeDasharray="6 4" />

        {/* Center division line */}
        <line x1={325} y1={120} x2={325} y2={520} stroke={TX} strokeWidth={1.5} opacity={0.15} strokeDasharray="10 8" />

        {/* Brain stem */}
        <rect x={305} y={515} width={40} height={60} rx={12} fill={TX} opacity={0.25} />

        {/* 5 lit-up zones */}
        {zones.map((z) => {
          const zP = interpolate(frame, [z.delay, z.delay + 16], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          const pulse = Math.sin(frame * 0.09 + z.delay) * 0.15;
          return (
            <g key={z.label}>
              <circle cx={z.cx} cy={z.cy} r={z.r}
                fill={ACCENT_BRIGHT} opacity={zP * (0.18 + pulse)}
                filter="url(#brainGlow)"
              />
              <circle cx={z.cx} cy={z.cy} r={z.r * 0.55}
                fill={ACCENT} opacity={zP * (0.45 + pulse * 0.5)}
              />
              <circle cx={z.cx} cy={z.cy} r={z.r * 0.22}
                fill="#fff" opacity={zP * 0.65}
              />
            </g>
          );
        })}

        {/* Zone count badge */}
        <circle cx={480} cy={160} r={42} fill={HIGHLIGHT} opacity={0.85} />
        <text x={480} y={152} fontSize={38} fontFamily="sans-serif" fill={ACCENT} fontWeight="bold"
          textAnchor="middle">5</text>
        <text x={480} y={174} fontSize={12} fontFamily="sans-serif" fill={ACCENT} opacity={0.75}
          textAnchor="middle" style={{ fontStyle: "italic" }}>zones</text>

        {/* Rotating dashed ring around badge */}
        <circle cx={480} cy={160} r={56} fill="none" stroke={ACCENT} strokeWidth={1.5}
          strokeDasharray="10 6" opacity={0.4}
          transform={`rotate(${frame * 0.6}, 480, 160)`}
        />
      </svg>
    </div>
  );
};

// ─── NUMBER COMPARISON HERO (600px) — S3 ─────────────────────────────────────
const NumberComparisonHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;

  const fiveP = interpolate(frame, [3, 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const twoP = interpolate(frame, [15, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="numHaloFive" cx="35%" cy="40%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.12" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="numHaloTwo" cx="65%" cy="40%">
            <stop offset="0%" stopColor="#aaaaaa" stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="numGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="numShadow">
            <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="rgba(0,0,0,0.10)" />
          </filter>
        </defs>

        {/* Halos */}
        <ellipse cx={185} cy={260} rx={150} ry={180} fill="url(#numHaloFive)" />
        <ellipse cx={415} cy={260} rx={140} ry={170} fill="url(#numHaloTwo)" />

        {/* Left card — STORY (5 zones) */}
        <rect x={40} y={120} width={230} height={300} rx={16} fill={ACCENT} opacity={fiveP * 0.15} filter="url(#numShadow)" />
        <rect x={40} y={120} width={230} height={300} rx={16} fill="none" stroke={ACCENT} strokeWidth={3} opacity={fiveP * 0.6} />

        {/* Big "5" */}
        <text x={155} y={290} fontSize={180} fontFamily="sans-serif" fill={ACCENT} fontWeight="900"
          textAnchor="middle"
          opacity={fiveP}
          filter="url(#numGlow)"
          style={{ transform: `scale(${0.7 + fiveP * 0.3})`, transformOrigin: "155px 260px" }}
        >5</text>

        {/* Label below 5 */}
        <text x={155} y={368} fontSize={18} fontFamily="sans-serif" fill={ACCENT} fontWeight="600"
          textAnchor="middle" opacity={fiveP * 0.85} style={{ fontStyle: "italic" }}>storytelling</text>

        {/* Dots under 5 label */}
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={108 + i * 24} cy={395} r={6}
            fill={ACCENT} opacity={fiveP * (0.7 + Math.sin(frame * 0.08 + i) * 0.15)}
          />
        ))}

        {/* Divider */}
        <line x1={300} y1={140} x2={300} y2={400} stroke={TX} strokeWidth={2} opacity={0.2} strokeDasharray="8 6" />
        <text x={300} y={285} fontSize={28} fontFamily="sans-serif" fill={TX} textAnchor="middle" opacity={0.3}>vs</text>

        {/* Right card — FACTS (2 zones) */}
        <rect x={330} y={140} width={220} height={270} rx={16} fill={TX} opacity={twoP * 0.06} filter="url(#numShadow)" />
        <rect x={330} y={140} width={220} height={270} rx={16} fill="none" stroke={TX} strokeWidth={2} opacity={twoP * 0.3} />

        {/* Big "2" */}
        <text x={440} y={300} fontSize={160} fontFamily="sans-serif" fill={TX} fontWeight="900"
          textAnchor="middle"
          opacity={twoP * 0.45}
        >2</text>

        {/* Label below 2 */}
        <text x={440} y={368} fontSize={18} fontFamily="sans-serif" fill={TX} fontWeight="600"
          textAnchor="middle" opacity={twoP * 0.5} style={{ fontStyle: "italic" }}>faits</text>

        {/* Dots under 2 label */}
        {[0, 1].map((i) => (
          <circle key={i} cx={428 + i * 24} cy={395} r={6}
            fill={TX} opacity={twoP * 0.25}
          />
        ))}

        {/* Bottom annotation */}
        <text x={300} y={490} fontSize={20} fontFamily="sans-serif" fill={ACCENT} fontWeight="700"
          textAnchor="middle" opacity={fiveP * 0.6} style={{ fontStyle: "italic" }}>+3 zones activées</text>

        {/* Accent arc around the 5 card */}
        <path d="M40,120 Q155,60 270,120" fill="none" stroke={ACCENT} strokeWidth={2.5}
          opacity={fiveP * 0.35} strokeDasharray="12 6"
          strokeDashoffset={-interpolate(frame, [0, 24], [200, 0], { extrapolateRight: "clamp" })}
        />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — hero-right-crop (x=780, y=600), text LEFT (left:120, top:500)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i7c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + openX + eP * 300;
  const camY = cam.wY + eP * -200;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eP * 12);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-(camX + skX)}px, ${-(camY + skY)}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background ghost */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="RÉCIT" f={fl} s="i7g1" fs={380} x={140} y={280} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i7d1" />
        </div>
        {/* Z2 — Hero: hero-right-crop (x=780, y=600, size=700px) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <OpenBookHero frame={fl} x={780} y={600} size={700} />
        </div>
        {/* Z3 — Text LEFT (left:120, top:500) — margins: left=120≥120, top=500≥200 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "5 ZONES" — left:120, top:500, right:120 */}
          <div style={{ position: "absolute", left: 120, top: 500, right: 120 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 140, fontWeight: 900, fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`,
                }}>5 ZONES</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle "activées." — left:120, top:680 */}
          <div style={{ position: "absolute", left: 120, top: 680 }}>
            <Typewriter text="activées." delay={10} speed={1.5} fontSize={30} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler — top:1680 ≤ 1720 (bottom≥200) */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 1680, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <Barcode corner="top-right" />
          {/* EM mark — right:120, top:200 ≥ 200 */}
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          {/* editmastery watermark — bottom:200 means top=1720 ≤ 1720 */}
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i7b1" />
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
// SCENE 2 — hero-center (x=540, y=650), text overlay LEFT (left:120, top:350)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i7c2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const zoom = interpolate(fl, [0, END - START], [1.0, 1.04], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + eP * -350;
  const camY = cam.wY + eP * 200;
  const camZ = cam.wZ * openScale * zoom;
  const camB = Math.max(openBlur, eP * 12);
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
          <Ghost t="ZONES" f={fl} s="i7g2" fs={350} x={-10} y={520} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i7d2" />
        </div>
        {/* Z2 — Hero: hero-center (x=540, y=650, size=650px) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={650} r={130} frame={fl} delay={4} />
          <BrainMapHero frame={fl} x={540} y={650} size={650} />
          <DashedCircle cx={540} cy={650} r={160} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text overlay LEFT (left:120, top:350) — margins: left=120≥120, top=350≥200 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Label "storytelling" via CharStagger — left:120, top:350 */}
          <div style={{ position: "absolute", left: 120, top: 350 }}>
            <CharStagger text="storytelling" delay={3} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {/* Bullets — left:120, top:460/520/580 */}
          {[
            { text: "> imagination", delay: 10 },
            { text: "> émotion", delay: 22 },
            { text: "> mémoire", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 120, top: 460 + i * 60 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={30} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          {/* Lower-third filler — top:1680 ≤ 1720 */}
          <div style={{ position: "absolute", left: 120, top: 1680, display: "flex", gap: 16 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{
                width: i === 2 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 2 ? ACCENT : TX, opacity: i === 2 ? 0.5 : 0.15,
              }} />
            ))}
          </div>
          <Barcode corner="top-left" />
          {/* editmastery — bottom:200 */}
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i7b2" />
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
// SCENE 3 — hero-left (x=350, y=600), text RIGHT (left:550, top:400)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i7c3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = cam.wX + openX + skX;
  const camY = cam.wY + skY;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glitchOp = interpolate(fl, [END - START - 8, END - START], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
          <Ghost t="HISTOIRE" f={fl} s="i7g3" fs={310} x={60} y={620} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Grid/deco */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i7d3" />
        </div>
        {/* Z2 — Hero: hero-left (x=350, y=600, size=600px) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <NumberComparisonHero frame={fl} x={350} y={600} size={600} />
          <DashedArc cx={350} cy={600} r={180} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text RIGHT (left:550, top:400) — margins: left=550≥120, top=400≥200, right-edge=550+490=1040 ≤ 1080-40 ok for text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "RETENIR" via TextScramble — left:550, top:400, right:120 */}
          <div style={{ position: "absolute", left: 550, top: 400, right: 120 }}>
            <TextScramble text="RETENIR" delay={4} duration={18} fontSize={110} fontWeight={900}
              fontFamily={interIt} color={ACCENT} scrambleColor={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Subtitle "raconte une histoire." — left:550, top:560 */}
          <div style={{ position: "absolute", left: 550, top: 560, right: 120 }}>
            <Typewriter text="raconte une histoire." delay={14} speed={1.5} fontSize={26} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler — top:1680 ≤ 1720 */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 1680, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5,
          }} />
          <Barcode corner="bottom-right" />
          {/* EM mark — right:120, top:200 */}
          <div style={{ position: "absolute", right: 120, top: 200, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          {/* editmastery — bottom:200 */}
          <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i7b3" />
        </div>
      </div>
      {glitchOp > 0.01 && (
        <div style={{
          position: "absolute", inset: 0,
          background: "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(46,232,165,0.03) 4px, rgba(46,232,165,0.03) 6px)",
          opacity: glitchOp, pointerEvents: "none",
        }} />
      )}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

export const ClinicalScanIter7: React.FC = () => {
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
