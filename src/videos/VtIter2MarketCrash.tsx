/**
 * VtIter2MarketCrash — "Your portfolio just crashed 40%" (velvet-throne)
 * Iteration 2: Applies VT-ITER1 lessons — bigger SVGs, 3D volume, top-quarter text
 * 6 seconds / 144 frames @ 24fps
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

// ─── PALETTE (velvet-throne) ────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const SIL_MID = "#1a1030"; // 30% lighter than silhouette for volume
const SIL_LIGHT = "#2a1845"; // highlight face
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const ACCENT_DARK = "#3d1566"; // darker accent for shadow faces
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── ISOMETRIC THRONE (large, with 3D volume) ──────────────────────────────
const IsometricThrone: React.FC<{ frame: number }> = ({ frame }) => {
  const edgeGlow = 0.35 + Math.sin(frame * 0.06) * 0.05;
  const floatY = Math.sin(frame * 0.13) * 2;

  return (
    <svg viewBox="0 0 600 1000" width={600} height={1000}
      style={{ transform: `translateY(${floatY}px)` }}>
      <defs>
        <linearGradient id="vt2-throne-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.8" />
          <stop offset="100%" stopColor={ACCENT_DARK} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="vt2-step-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SECONDARY} />
          <stop offset="100%" stopColor="#c8c0d8" />
        </linearGradient>
        <linearGradient id="vt2-step-dark" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor={ACCENT} />
          <stop offset="100%" stopColor={ACCENT_DARK} />
        </linearGradient>
        <filter id="vt2-sil-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={HIGHLIGHT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={HIGHLIGHT} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* ── ISOMETRIC PEDESTAL (4 steps, 3D) ── */}
      {/* Step 4 (bottom, widest) — top face */}
      <polygon points="100,850 300,900 500,850 300,800" fill="url(#vt2-step-light)" />
      {/* Step 4 — front face (riser) */}
      <polygon points="100,850 300,900 300,930 100,880" fill="url(#vt2-step-dark)" />
      <polygon points="300,900 500,850 500,880 300,930" fill={ACCENT} opacity="0.5" />

      {/* Step 3 */}
      <polygon points="140,800 300,840 460,800 300,760" fill="url(#vt2-step-light)" />
      <polygon points="140,800 300,840 300,865 140,825" fill="url(#vt2-step-dark)" />
      <polygon points="300,840 460,800 460,825 300,865" fill={ACCENT} opacity="0.5" />

      {/* Step 2 */}
      <polygon points="175,755 300,790 425,755 300,720" fill="url(#vt2-step-light)" />
      <polygon points="175,755 300,790 300,812 175,777" fill="url(#vt2-step-dark)" />
      <polygon points="300,790 425,755 425,777 300,812" fill={ACCENT} opacity="0.5" />

      {/* Step 1 (top, smallest) — platform */}
      <polygon points="205,715 300,745 395,715 300,685" fill="url(#vt2-step-light)" />
      <polygon points="205,715 300,745 300,762 205,732" fill="url(#vt2-step-dark)" />
      <polygon points="300,745 395,715 395,732 300,762" fill={ACCENT} opacity="0.5" />

      {/* ── THRONE CHAIR (3D isometric) ── */}
      {/* Chair back — left face */}
      <path d="M220 400 L220 680 L260 700 L260 420 Z" fill={ACCENT_DARK} />
      {/* Chair back — front face */}
      <path d="M220 400 L300 370 L380 400 L380 680 L340 700 L260 700 L220 680 Z" fill="url(#vt2-throne-grad)" />
      {/* Chair back — right face */}
      <path d="M380 400 L380 680 L340 700 L340 420 Z" fill={ACCENT} opacity="0.4" />
      {/* Chair back — top edge */}
      <path d="M220 400 L300 370 L380 400 L300 430 Z" fill={BG_LIGHT} opacity="0.5" />

      {/* Left armrest — 3D block */}
      <path d="M195 530 L195 570 L235 590 L235 680 L220 680 L220 590 L180 570 L180 530 Z" fill={ACCENT_DARK} />
      <path d="M195 530 L235 510 L250 530 L235 550 Z" fill={BG_LIGHT} opacity="0.4" />
      {/* Right armrest */}
      <path d="M405 530 L405 570 L365 590 L365 680 L380 680 L380 590 L420 570 L420 530 Z" fill={ACCENT} opacity="0.5" />
      <path d="M405 530 L365 510 L350 530 L365 550 Z" fill={BG_LIGHT} opacity="0.4" />

      {/* ── SEATED FIGURE (volumetric) ── */}
      {/* Torso — trapezoid, wider at shoulders */}
      <path
        d="M255 440 C240 440, 210 460, 200 490
           L195 550 L200 600 L210 640 L230 670
           L270 690 L300 695 L330 690 L370 670
           L390 640 L400 600 L405 550 L400 490
           C390 460, 360 440, 345 440 Z"
        fill={SILHOUETTE}
      />
      {/* Torso volume — lighter left face */}
      <path
        d="M255 440 C240 440, 210 460, 200 490 L195 550 L200 580
           L270 580 L270 440 Z"
        fill={SIL_MID}
        opacity="0.3"
      />

      {/* Head */}
      <ellipse cx="300" cy="400" rx="42" ry="48" fill={SILHOUETTE} />
      {/* Head highlight */}
      <ellipse cx="290" cy="390" rx="20" ry="25" fill={SIL_MID} opacity="0.15" />

      {/* Flat-top hair */}
      <path d="M258 370 L342 370 L335 355 L265 355 Z" fill={SILHOUETTE} />

      {/* Suit collar V-neck */}
      <path d="M275 450 L300 490 L325 450" fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={edgeGlow + 0.15} />
      {/* Lapels */}
      <path d="M275 450 L260 475 L280 500" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      <path d="M325 450 L340 475 L320 500" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      {/* Tie */}
      <path d="M300 458 L295 500 L300 520 L305 500 Z" fill={ACCENT} opacity="0.4" />

      {/* Left arm resting on armrest */}
      <path d="M210 520 L200 550 L210 560 L230 555" fill={SILHOUETTE} />
      <path d="M210 560 L200 555" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.8} />
      {/* Right arm */}
      <path d="M390 520 L400 550 L390 560 L370 555" fill={SILHOUETTE} />
      <path d="M390 560 L400 555" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.8} />

      {/* Crossed legs */}
      <path d="M280 690 L310 720 L340 760 L370 790" fill="none" stroke={SILHOUETTE} strokeWidth="25" strokeLinecap="round" />
      <path d="M320 690 L290 730 L260 770 L230 800" fill="none" stroke={SILHOUETTE} strokeWidth="25" strokeLinecap="round" />
      {/* Leg highlights */}
      <path d="M280 690 L310 720 L340 760" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.6} />
      <path d="M320 690 L290 730 L260 770" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.6} />

      {/* Full figure edge glow */}
      <path
        d="M255 440 C240 440, 210 460, 200 490 L195 550 L200 600 L210 640 L230 670 L270 690 L300 695 L330 690 L370 670 L390 640 L400 600 L405 550 L400 490 C390 460, 360 440, 345 440 Z"
        fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow * 0.7}
        filter="url(#vt2-sil-glow)"
      />

      {/* Floor shadow */}
      <ellipse cx="300" cy="920" rx="180" ry="25" fill="#12082a" opacity="0.6" />
    </svg>
  );
};

// ─── THINKER ON BROKEN CHART ────────────────────────────────────────────────
const ThinkerOnChart: React.FC<{ frame: number }> = ({ frame }) => {
  const edgeGlow = 0.3 + Math.sin(frame * 0.07) * 0.05;

  return (
    <svg viewBox="0 0 550 960" width={550} height={960}>
      <defs>
        <filter id="vt2-think-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HIGHLIGHT} floodOpacity="0.15" />
        </filter>
        <linearGradient id="vt2-chart-grad" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} />
          <stop offset="100%" stopColor={ACCENT_DARK} />
        </linearGradient>
      </defs>

      {/* ── BROKEN BAR CHART (3D isometric, fallen) ── */}
      {/* Fallen bar 1 — tilted */}
      <g transform="rotate(-15 200 650)">
        <rect x="140" y="550" width="60" height="200" rx="4" fill="url(#vt2-chart-grad)" opacity="0.5" />
        <rect x="140" y="550" width="60" height="200" rx="4" fill="none" stroke={BG_LIGHT} strokeWidth="1" opacity="0.3" />
      </g>
      {/* Fallen bar 2 */}
      <g transform="rotate(-25 300 700)">
        <rect x="230" y="600" width="60" height="160" rx="4" fill="url(#vt2-chart-grad)" opacity="0.4" />
      </g>
      {/* Standing bar (cracked) */}
      <rect x="350" y="500" width="60" height="250" rx="4" fill="url(#vt2-chart-grad)" opacity="0.5" />
      <path d="M355 580 L390 620 L365 650 L400 680" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity="0.3" />

      {/* Downward arrow */}
      <path d="M430 400 L470 500 L450 500 L480 560 L420 560 L440 500 L420 500 Z"
        fill={BG_LIGHT} opacity="0.35" />

      {/* ── THINKER FIGURE (large, volumetric) ── */}
      {/* Body seated */}
      <path
        d="M275 300
           C245 300, 210 325, 200 360
           L195 420 L200 480 L210 530
           L230 570 L250 590 L280 610
           L300 615 L320 610 L350 590
           L370 570 L390 530 L400 480
           L405 420 L400 360
           C390 325, 355 300, 325 300Z"
        fill={SILHOUETTE}
      />
      {/* Volume layer */}
      <path
        d="M275 300 C245 300, 210 325, 200 360 L195 420 L200 460
           L290 460 L290 300 Z"
        fill={SIL_MID} opacity="0.2"
      />

      {/* Head */}
      <ellipse cx="300" cy="260" rx="40" ry="46" fill={SILHOUETTE} />
      <ellipse cx="292" cy="252" rx="18" ry="22" fill={SIL_MID} opacity="0.12" />

      {/* Chin on hand (Thinker pose) */}
      <path d="M320 290 L345 310 L355 305 L348 290" fill={SILHOUETTE} />
      <path d="M345 310 L355 305" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />

      {/* Arm supporting chin */}
      <path d="M340 310 L360 380 L370 440" fill="none" stroke={SILHOUETTE} strokeWidth="18" strokeLinecap="round" />
      <path d="M340 310 L360 380" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.6} />

      {/* Other arm resting on knee */}
      <path d="M220 440 L200 510 L210 560" fill="none" stroke={SILHOUETTE} strokeWidth="16" strokeLinecap="round" />

      {/* Legs (seated) */}
      <path d="M270 610 L250 700 L240 780 L220 820" fill="none" stroke={SILHOUETTE} strokeWidth="24" strokeLinecap="round" />
      <path d="M330 610 L350 700 L360 780 L380 810" fill="none" stroke={SILHOUETTE} strokeWidth="24" strokeLinecap="round" />

      {/* Edge glow */}
      <path
        d="M275 300 C245 300, 210 325, 200 360 L195 420 L200 480 L210 530 L230 570 L250 590 L280 610 L300 615 L320 610 L350 590 L370 570 L390 530 L400 480 L405 420 L400 360 C390 325, 355 300, 325 300Z"
        fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow}
        filter="url(#vt2-think-glow)"
      />

      {/* Suit details */}
      <path d="M280 305 L300 350 L320 305" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />

      {/* Floor shadow */}
      <ellipse cx="300" cy="850" rx="160" ry="20" fill="#12082a" opacity="0.5" />
    </svg>
  );
};

// ─── DESK WORKER WITH CLOCK ─────────────────────────────────────────────────
const DeskWorkerLarge: React.FC<{ frame: number }> = ({ frame }) => {
  const edgeGlow = 0.3 + Math.sin(frame * 0.06) * 0.05;
  const typingBob = Math.sin(frame * 0.3) * 1.5;

  return (
    <svg viewBox="0 0 600 1000" width={600} height={1000}>
      <defs>
        <filter id="vt2-desk-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HIGHLIGHT} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HIGHLIGHT} floodOpacity="0.15" />
        </filter>
        <linearGradient id="vt2-desk-grad" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={SIL_MID} />
          <stop offset="100%" stopColor={SILHOUETTE} />
        </linearGradient>
      </defs>

      {/* ── DESK (isometric 3D) ── */}
      {/* Desktop surface — isometric top */}
      <polygon points="80,580 300,640 520,580 300,520" fill={SIL_MID} />
      {/* Desktop front face */}
      <polygon points="80,580 300,640 300,660 80,600" fill={SILHOUETTE} />
      {/* Desktop right face */}
      <polygon points="300,640 520,580 520,600 300,660" fill="url(#vt2-desk-grad)" />
      {/* Desk legs */}
      <rect x="110" y="600" width="12" height="200" fill={SILHOUETTE} />
      <rect x="478" y="590" width="12" height="210" fill={SILHOUETTE} />

      {/* Monitor (isometric) */}
      <rect x="140" y="420" width="120" height="90" rx="4" fill={SILHOUETTE} />
      <rect x="148" y="428" width="104" height="74" rx="2" fill={ACCENT_DARK} opacity="0.4" />
      {/* Monitor stand */}
      <rect x="190" y="510" width="20" height="70" fill={SILHOUETTE} />
      {/* Monitor screen glow line (falling chart) */}
      <path d="M160 470 L180 460 L200 475 L220 450 L240 480"
        fill="none" stroke="#ff4444" strokeWidth="2" opacity="0.5" />

      {/* Paper stack (3D) */}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={310 + i * 2} y={490 - i * 10} width={60} height={8} rx={1}
            fill={i % 2 === 0 ? SECONDARY : HIGHLIGHT} opacity={0.3 + i * 0.05} />
        </g>
      ))}

      {/* Coffee mug */}
      <rect x="95" y="545" width="22" height="30" rx="3" fill={SILHOUETTE} />
      <path d="M117 550 Q128 558, 117 566" fill="none" stroke={SILHOUETTE} strokeWidth="2.5" />

      {/* ── FIGURE (hunched, typing) ── */}
      <g transform={`translate(0, ${typingBob})`}>
        {/* Torso */}
        <path
          d="M380 280
             C350 280, 320 300, 310 335
             L305 390 L310 440 L320 490
             L340 530 L360 550 L390 565
             L420 570 L450 565 L470 550
             L490 530 L500 490 L505 440
             L510 390 L505 335
             C495 300, 465 280, 435 280Z"
          fill={SILHOUETTE}
        />
        {/* Volume */}
        <path
          d="M380 280 C350 280, 320 300, 310 335 L305 390 L310 420
             L410 420 L410 280 Z"
          fill={SIL_MID} opacity="0.2"
        />

        {/* Head */}
        <ellipse cx="405" cy="245" rx="38" ry="42" fill={SILHOUETTE} />
        <ellipse cx="398" cy="238" rx="16" ry="20" fill={SIL_MID} opacity="0.12" />

        {/* Hair */}
        <path d="M367 220 L443 220 L438 205 L372 205 Z" fill={SILHOUETTE} />

        {/* Arms reaching to keyboard */}
        <path d="M325 440 L290 520 L300 560" fill="none" stroke={SILHOUETTE} strokeWidth="18" strokeLinecap="round" />
        <path d="M500 440 L520 510 L500 550" fill="none" stroke={SILHOUETTE} strokeWidth="18" strokeLinecap="round" />
        {/* Arm highlights */}
        <path d="M325 440 L290 520" stroke={HIGHLIGHT} strokeWidth="1" opacity={edgeGlow * 0.6} />

        {/* Edge glow */}
        <path
          d="M380 280 C350 280, 320 300, 310 335 L305 390 L310 440 L320 490 L340 530 L360 550 L390 565 L420 570 L450 565 L470 550 L490 530 L500 490 L505 440 L510 390 L505 335 C495 300, 465 280, 435 280Z"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow}
          filter="url(#vt2-desk-glow)"
        />

        {/* Suit details */}
        <path d="M395 285 L405 325 L415 285" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      </g>

      {/* Chair (isometric) */}
      <path d="M350 590 L420 620 L490 590 L420 560 Z" fill={SILHOUETTE} />
      <rect x="415" y="620" width="10" height="140" fill={SILHOUETTE} />
      {/* Chair wheels */}
      <circle cx="390" cy="770" r="10" fill={SILHOUETTE} />
      <circle cx="450" cy="770" r="10" fill={SILHOUETTE} />
      <path d="M390 770 L420 760 L450 770" fill="none" stroke={SILHOUETTE} strokeWidth="3" />

      {/* Floor shadow */}
      <ellipse cx="350" cy="810" rx="200" ry="25" fill="#12082a" opacity="0.5" />
    </svg>
  );
};

// ─── CLOCK BACKGROUND (large) ───────────────────────────────────────────────
const ClockBg: React.FC<{ frame: number }> = ({ frame }) => {
  const handRot = frame * (2 / FPS) * 6;

  return (
    <svg viewBox="0 0 700 700" width={700} height={700} style={{ opacity: 0.4 }}>
      <circle cx="350" cy="350" r="320" fill="none" stroke={HIGHLIGHT} strokeWidth="4" opacity="0.5" />
      <circle cx="350" cy="350" r="310" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity="0.2" />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x1 = 350 + 280 * Math.cos(angle);
        const y1 = 350 + 280 * Math.sin(angle);
        const x2 = 350 + 305 * Math.cos(angle);
        const y2 = 350 + 305 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={HIGHLIGHT} strokeWidth="3" opacity="0.6" />;
      })}
      {/* Minor ticks */}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const angle = (i * 6 - 90) * (Math.PI / 180);
        const x1 = 350 + 295 * Math.cos(angle);
        const y1 = 350 + 295 * Math.sin(angle);
        const x2 = 350 + 305 * Math.cos(angle);
        const y2 = 350 + 305 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={HIGHLIGHT} strokeWidth="1" opacity="0.3" />;
      })}
      <line x1="350" y1="350" x2="350" y2="180" stroke={HIGHLIGHT} strokeWidth="4" strokeLinecap="round"
        transform={`rotate(${300 + handRot * 0.08} 350 350)`} />
      <line x1="350" y1="350" x2="350" y2="120" stroke={HIGHLIGHT} strokeWidth="2.5" strokeLinecap="round"
        transform={`rotate(${60 + handRot} 350 350)`} />
      <circle cx="350" cy="350" r="8" fill={HIGHLIGHT} />
    </svg>
  );
};

// ─── ZIGZAG ARROW ───────────────────────────────────────────────────────────
const ZigzagArrow: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <svg viewBox="0 0 250 400" width={250} height={400}
      style={{ clipPath: `inset(${100 - p * 100}% 0 0 0)`, opacity: p * 0.6 }}>
      <path
        d="M30 380 L80 300 L50 270 L130 190 L100 160 L180 80 L150 50 L230 10"
        fill="none" stroke={BG_LIGHT} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
      />
      <polygon points="230,10 200,35 215,15" fill={BG_LIGHT} />
    </svg>
  );
};

// ─── THREAD: Growing crack ──────────────────────────────────────────────────
const GrowingCrack: React.FC<{ frame: number }> = ({ frame }) => {
  const crackLength = interpolate(frame, [10, 100, 144], [0, 0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const crackOp = interpolate(frame, [10, 20, 130, 144], [0, 0.35, 0.35, 0.1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  if (crackLength < 0.01) return null;

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}>
      <path
        d="M540 0 L535 200 L550 350 L530 500 L560 650 L520 800 L555 950 L525 1100 L550 1250 L530 1400 L555 1550 L535 1700 L545 1920"
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth="2"
        opacity={crackOp}
        strokeDasharray={1920}
        strokeDashoffset={1920 * (1 - crackLength)}
        filter={`drop-shadow(0 0 6px ${HIGHLIGHT}) drop-shadow(0 0 15px rgba(184,160,212,0.3))`}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitScale = interpolate(exitP, [0, 1], [1, 2.5]);
  const exitPanX = interpolate(exitP, [0, 1], [0, -400]);
  const exitOp = interpolate(exitP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "vt2c1");

  // Hero enter
  const heroP = sp(fl, 2, FPS, SPRINGS.heavy);
  const heroScale = interpolate(heroP, [0, 1], [0.85, 1]);
  const heroOp = interpolate(heroP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Caption (TOP QUARTER per VT-ITER1 lesson)
  const capOp = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capExitOp = interpolate(fl, [END - START - 12, END - START - 4], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const capExitScale = interpolate(fl, [END - START - 12, END - START - 4], [1, 1.3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX + exitPanX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="CRASH" f={fl} s="vt2g1" fs={350} x={-40} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z2 — hero throne (LARGE, centered) */}
      <div style={{
        position: "absolute",
        left: 540 - 300,
        top: 400,
        transform: pxTransform(2, cam, `scale(${heroScale})`),
        opacity: heroOp,
      }}>
        <IsometricThrone frame={fl} />
      </div>

      {/* Z3 — text TOP QUARTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 86,
          top: 280,
          maxWidth: 800,
          opacity: Math.min(capOp, capExitOp),
          transform: `scale(${capExitScale})`,
          transformOrigin: "center center",
        }}>
          <CharStagger
            text="Your portfolio just"
            delay={4}
            charGap={1}
            fontSize={50}
            fontWeight={700}
            fontFamily={inter}
            color={FG}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
          <div style={{ height: 6 }} />
          <ChromaticAberration intensity={interpolate(fl, [8, 14, 20], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger
              text="crashed 40%"
              delay={10}
              charGap={1}
              fontSize={50}
              fontWeight={700}
              fontFamily={inter}
              color={FG}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt2bk1" />
        <Dots f={fl} n={8} c={HIGHLIGHT} sd="vt2dt1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [0.8, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitScale = interpolate(exitP, [0, 1], [1, 2.2]);
  const exitPanX = interpolate(exitP, [0, 1], [0, -300]);
  const exitOp = interpolate(exitP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "vt2c2");

  const figP = sp(fl, 3, FPS, SPRINGS.heavy);
  const figScale = interpolate(figP, [0, 1], [0.7, 1]);
  const figOp = interpolate(figP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const capOp = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capExitOp = interpolate(fl, [END - START - 12, END - START - 4], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 45% 62%, #3d1566, #1a0a3d, #0d0520)",
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + exitPanX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="WARNED" f={fl} s="vt2g2" fs={220} x={-30} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — zigzag arrow */}
      <div style={{ position: "absolute", left: 720, top: 350, transform: pxTransform(1, cam) }}>
        <ZigzagArrow frame={fl} delay={6} />
      </div>

      {/* Z2 — thinker (LARGE) */}
      <div style={{
        position: "absolute",
        left: 540 - 275,
        top: 400,
        transform: pxTransform(2, cam, `scale(${figScale})`),
        opacity: figOp,
      }}>
        <ThinkerOnChart frame={fl} />
      </div>

      {/* Z3 — text TOP QUARTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 86,
          top: 300,
          maxWidth: 800,
          opacity: Math.min(capOp, capExitOp),
        }}>
          <CharStagger
            text="Nobody warned you"
            delay={4}
            charGap={1}
            fontSize={50}
            fontWeight={700}
            fontFamily={inter}
            color={FG}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt2bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [0.8, 1]);

  const cam = useCamera(frame, "vt2c3");

  const clockP = sp(fl, 2, FPS, SPRINGS.heavy);
  const clockScale = interpolate(clockP, [0, 1], [0.8, 1]);
  const clockOp = interpolate(clockP, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  const deskP = sp(fl, 4, FPS, SPRINGS.heavy);
  const deskY = interpolate(deskP, [0, 1], [60, 0]);
  const deskOp = interpolate(deskP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const capOp = interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 55% 48%, #4a1a6b, #2a0845, #1a0530)",
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(0, cam) }}>
        <Ghost t="NOW?" f={fl} s="vt2g3" fs={250} x={-20} y={480} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — clock (LARGE, 700px) */}
      <div style={{
        position: "absolute",
        left: 540 - 350,
        top: 350,
        transform: pxTransform(1, cam, `scale(${clockScale})`),
        opacity: clockOp,
      }}>
        <ClockBg frame={fl} />
      </div>

      {/* Z2 — desk worker (LARGE) */}
      <div style={{
        position: "absolute",
        left: 540 - 300,
        top: 380,
        transform: pxTransform(2, cam, `translateY(${deskY}px)`),
        opacity: deskOp,
      }}>
        <DeskWorkerLarge frame={fl} />
      </div>

      {/* Z3 — text TOP QUARTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute",
          left: 86,
          top: 280,
          maxWidth: 800,
          opacity: capOp,
        }}>
          <ChromaticAberration intensity={interpolate(fl, [10, 16, 22], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger
              text="Now what?"
              delay={6}
              charGap={2}
              fontSize={54}
              fontWeight={700}
              fontFamily={inter}
              color={FG}
              from="bottom"
              springConfig={SPRINGS.snappy}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c={HIGHLIGHT} sd="vt2bk3" />
        <Dots f={fl} n={6} c={HIGHLIGHT} sd="vt2dt3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const VtIter2MarketCrash: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 58%, ${BG_MID}, #2a0845, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread — growing crack across viewport */}
      <GrowingCrack frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.12, 0], { extrapolateRight: "clamp" })} color={HIGHLIGHT} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
