/**
 * VtIter10Typo — "La typographie porte 95% du design web"
 * velvet-throne — Iteration 10 (typographie/design/lettres)
 * 144f @ 24fps
 *
 * S1: Giant letter "A" with anatomical labels — centré. Text left "95%"
 * S2: Grid of typefaces morphing — center. Text center "NÉGLIGÉE"
 * S3: Figure at screen with typography — left. Text right "DESIGN"
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";
const MARGIN = 200;

const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

const HERO_SCALE = 1.3;

const GroundPlane: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: -120, right: -120, top: 1100, bottom: -120, opacity }}>
    <div style={{ position: "absolute", inset: 0,
      background: `linear-gradient(180deg, transparent 0%, ${ACCENT}15 20%, ${BG}80 60%, ${BG} 100%)` }} />
    <div style={{ position: "absolute", left: 100, right: 100, top: 0, height: 12,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}30, transparent)` }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 80, height: 10,
      background: `linear-gradient(90deg, transparent, ${ACCENT}25, transparent)` }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 160, height: 8,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}18, transparent)` }} />
  </div>
);

const FigureGlow: React.FC<{ x: number; y: number; rx?: number; ry?: number }> = ({
  x, y, rx = 250, ry = 350,
}) => (
  <div style={{
    position: "absolute", left: x - rx, top: y - ry,
    width: rx * 2, height: ry * 2,
    background: `radial-gradient(ellipse, ${BG_MID}B0 0%, ${BG_MID}40 50%, transparent 100%)`,
    pointerEvents: "none",
  }} />
);

// ═══ SVG: Giant Letter A with anatomy (S1) ═══════════════════════════════
const LetterAnatomy: React.FC<{ fl: number }> = ({ fl }) => {
  const labelOp = (delay: number) => interpolate(fl, [delay, delay + 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <svg viewBox="0 0 500 700" width={540} height={756}>
      <defs>
        <linearGradient id="vt10-letter-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.6" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.9" />
        </linearGradient>
        <filter id="vt10-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="18" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#vt10-glow)">
        {/* Giant letter A */}
        <path d="M250 80 L80 600 L140 600 L185 460 L315 460 L360 600 L420 600 L250 80Z"
          fill="url(#vt10-letter-grad)" stroke={HIGHLIGHT} strokeWidth="2" opacity={0.7} />
        {/* Counter (hole in A) */}
        <path d="M250 220 L200 400 L300 400 Z"
          fill={BG} opacity={0.8} />
        {/* Crossbar */}
        <rect x="185" y="400" width="130" height="14" rx="2" fill={ACCENT} opacity={0.4} />

        {/* Baseline */}
        <line x1="60" y1="600" x2="440" y2="600" stroke={HIGHLIGHT} strokeWidth="1"
          opacity={0.15} strokeDasharray="6 4" />

        {/* Anatomy labels */}
        {/* Apex */}
        <g opacity={labelOp(5)}>
          <line x1="250" y1="85" x2="350" y2="50" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.3} />
          <text x="355" y="55" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.4}>APEX</text>
        </g>

        {/* Stem */}
        <g opacity={labelOp(10)}>
          <line x1="160" y1="350" x2="70" y2="320" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.3} />
          <text x="25" y="325" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.4}>STEM</text>
        </g>

        {/* Counter */}
        <g opacity={labelOp(15)}>
          <line x1="250" y1="320" x2="380" y2="290" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.3} />
          <text x="385" y="295" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.4}>COUNTER</text>
        </g>

        {/* Crossbar */}
        <g opacity={labelOp(20)}>
          <line x1="250" y1="410" x2="400" y2="440" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.3} />
          <text x="405" y="445" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.4}>CROSSBAR</text>
        </g>

        {/* Baseline label */}
        <g opacity={labelOp(25)}>
          <text x="445" y="605" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.4}>BASELINE</text>
        </g>

        {/* Cap height line */}
        <line x1="60" y1="80" x2="440" y2="80" stroke={HIGHLIGHT} strokeWidth="0.8"
          opacity={labelOp(8) * 0.12} strokeDasharray="4 4" />
        <g opacity={labelOp(8)}>
          <text x="445" y="85" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="700"
            fill={HIGHLIGHT} opacity={0.35}>CAP HEIGHT</text>
        </g>
      </g>

      <ellipse cx="250" cy="650" rx="130" ry="14" fill="#12082a" opacity={0.4} />
    </svg>
  );
};

// ═══ SVG: Typeface grid (S2) ════════════════════════════════════════════
const TypeGrid: React.FC<{ fl: number }> = ({ fl }) => {
  const letters = ["Aa", "Rg", "Ty", "Bb", "Hh", "Kk", "Gg", "Qq", "Ss"];
  const weights = [100, 300, 400, 500, 700, 900];

  return (
    <svg viewBox="0 0 600 700" width={650} height={756}>
      <defs>
        <filter id="vt10-grid-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={BG_MID} floodOpacity="0.4" />
        </filter>
      </defs>

      <g filter="url(#vt10-grid-glow)">
        {/* 3x3 grid of letter pairs */}
        {letters.map((letter, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 80 + col * 180;
          const y = 120 + row * 200;
          const revealDelay = 3 + i * 2;
          const letterOp = interpolate(fl, [revealDelay, revealDelay + 5], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const weightIndex = Math.floor(interpolate(fl, [revealDelay + 5, revealDelay + 30], [0, weights.length - 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          }));
          const currentWeight = weights[Math.min(weightIndex, weights.length - 1)];

          return (
            <g key={i} opacity={letterOp}>
              {/* Cell border */}
              <rect x={x - 5} y={y - 5} width={160} height={170} rx={6}
                fill="none" stroke={HIGHLIGHT} strokeWidth="0.5" opacity={0.08} />
              {/* Letter */}
              <text x={x + 75} y={y + 110} textAnchor="middle"
                fontFamily="Inter, sans-serif"
                fontSize="72" fontWeight={currentWeight}
                fill={HIGHLIGHT} opacity={0.3 + (currentWeight / 900) * 0.3}>
                {letter}
              </text>
              {/* Weight label */}
              <text x={x + 75} y={y + 150} textAnchor="middle"
                fontFamily="Inter, sans-serif" fontSize="11" fontWeight="400"
                fill={HIGHLIGHT} opacity={0.15}>
                {currentWeight}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ═══ SVG: Figure at screen (S3) ═════════════════════════════════════════
const DesignerFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const cursorBlink = Math.sin(fl * 0.3) > 0 ? 0.4 : 0;

  return (
    <svg viewBox="0 0 650 800" width={700} height={860}>
      <defs>
        <filter id="vt10-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.3" />
        </filter>
      </defs>

      <g filter="url(#vt10-fig-glow)">
        {/* Monitor */}
        <rect x="200" y="180" width="300" height="200" rx="8" fill={SILHOUETTE}
          stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.5} />
        {/* Screen content */}
        <rect x="210" y="190" width="280" height="175" rx="4" fill="#0a0318" />
        {/* Typography on screen */}
        <text x="230" y="230" fontFamily="Inter, sans-serif" fontSize="28" fontWeight="900"
          fill={HIGHLIGHT} opacity={0.3}>Heading</text>
        <rect x="230" y="245" width="180" height="4" rx="2" fill={HIGHLIGHT} opacity={0.1} />
        <rect x="230" y="258" width="150" height="4" rx="2" fill={HIGHLIGHT} opacity={0.07} />
        <rect x="230" y="271" width="200" height="4" rx="2" fill={HIGHLIGHT} opacity={0.07} />
        <text x="230" y="310" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="700"
          fill={HIGHLIGHT} opacity={0.2}>Subhead</text>
        <rect x="230" y="320" width="160" height="3" rx="1.5" fill={HIGHLIGHT} opacity={0.06} />
        <rect x="230" y="330" width="140" height="3" rx="1.5" fill={HIGHLIGHT} opacity={0.06} />
        {/* Cursor */}
        <rect x="395" y="318" width="2" height="16" fill={HIGHLIGHT} opacity={cursorBlink} />
        {/* Monitor stand */}
        <rect x="330" y="380" width="40" height="50" rx="3" fill={SILHOUETTE} />
        <rect x="300" y="425" width="100" height="10" rx="4" fill={ACCENT} opacity={0.3} />

        {/* Figure sitting */}
        {/* Head */}
        <ellipse cx="350" cy="280" rx="30" ry="34" fill={SILHOUETTE} />
        {/* Torso */}
        <path d="M350 312 C325 315, 305 335, 300 365 L295 440 L405 440 L400 365 C395 335, 375 315, 350 312Z"
          fill={SILHOUETTE} />
        {/* Arms on keyboard */}
        <rect x="260" y="410" width="35" height="100" rx="12" fill={SILHOUETTE}
          transform="rotate(50, 260, 410)" />
        <rect x="405" y="410" width="35" height="100" rx="12" fill={SILHOUETTE}
          transform="rotate(-50, 405, 410)" />
        {/* Keyboard */}
        <rect x="260" y="445" width="180" height="12" rx="4" fill={ACCENT} opacity={0.25} />
        {/* Chair */}
        <rect x="310" y="440" width="80" height="15" rx="4" fill={SILHOUETTE} />
        <rect x="315" y="455" width="70" height="120" rx="4" fill={ACCENT} opacity={0.15} />
        {/* Chair back */}
        <rect x="320" y="300" width="60" height="140" rx="8" fill={ACCENT} opacity={0.12} />
        {/* Legs */}
        <rect x="315" y="575" width="50" height="120" rx="14" fill={SILHOUETTE} />
        <rect x="355" y="575" width="50" height="120" rx="14" fill={SILHOUETTE} />
        {/* Chair wheels */}
        <circle cx="325" cy="700" r="8" fill={SILHOUETTE} />
        <circle cx="375" cy="700" r="8" fill={SILHOUETTE} />

        {/* Suit lapel detail */}
        <path d="M335 318 L350 340 L365 318" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.25} />
      </g>

      <ellipse cx="350" cy="720" rx="150" ry="14" fill="#12082a" opacity={0.35} />
    </svg>
  );
};

const useAccent = (fl: number, fps: number, delay: number) => {
  const p = sp(fl, delay, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const scale = interpolate(p, [0, 1], [1.8, 1]);
  const op = interpolate(p, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const blur = interpolate(p, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const chroma = interpolate(p, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const flash = interpolate(fl, [delay + 2, delay + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = flash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";
  return { scale, op, blur, chroma, flash, glow };
};

const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vtAc1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * -400; const eScale = interpolate(exitP, [0, 1], [1, 2.5]); const eBlur = exitP * 12;
  const IMPACT = 8; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = cam.wX + openX + eX + skX; const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot; const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const heroP = sp(fl, 1, fps, { stiffness: 100, damping: 16, mass: 1 });
  const heroScale = interpolate(heroP, [0, 1], [0.85, 1]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExit = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 8);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_MID}, ${BG}, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="TYPO" f={fl} s="vtAg1" fs={400} x={-30} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vtAd1" />
            <FigureGlow x={540} y={560} rx={300} ry={400} />
            <div style={{ position: "absolute", left: 540 - 350, top: 230, transform: `scale(${heroScale * HERO_SCALE})`, opacity: heroOp, transformOrigin: "center top" }}>
              <LetterAnatomy fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>La typo porte</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 50, opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 60, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>95%</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vtAb1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vtAc2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * 350; const eScale = interpolate(exitP, [0, 1], [1, 2.2]); const eBlur = exitP * 12;
  const IMPACT = 10; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = cam.wX + openX + eX + skX; const camY = cam.wY + skY;
  const camR = cam.wR + openRot; const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figP = sp(fl, 2, fps, { stiffness: 90, damping: 14, mass: 1.1 });
  const figScale = interpolate(figP, [0, 1], [0.85, 1]);
  const figOp = interpolate(figP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExit = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 10);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, #3d1566, #1a0a3d, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="FONT" f={fl} s="vtAg2" fs={380} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vtAd2" />
            <FigureGlow x={540} y={520} rx={320} ry={380} />
            <div style={{ position: "absolute", left: 540 - 420, top: 260, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <TypeGrid fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN, textAlign: "center", opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Compétence la plus</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN + 50, textAlign: "center", opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "center center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>NÉGLIGÉE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vtAb2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={BG_LIGHT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vtAc3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.6, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eScale = interpolate(exitP, [0, 1], [1, 1.3]); const eBlur = exitP * 8; const eOp = 1 - exitP;
  const IMPACT = 12; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = cam.wX + skX; const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot; const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figP = sp(fl, 2, fps, SPRINGS.snappy);
  const figScale = interpolate(figP, [0, 1], [0.7, 1]);
  const figOp = interpolate(figP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 12);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="WEB" f={fl} s="vtAg3" fs={400} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vtAd3" />
            <FigureGlow x={540} y={500} rx={320} ry={380} />
            <div style={{ position: "absolute", left: 540 - 455, top: 220, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <DesignerFigure fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN, opacity: setupOp, textAlign: "right" }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>C'est du</span>
            </div>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN + 48, opacity: accent.op, textAlign: "right" }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "right center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>DESIGN</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vtAb3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

export const VtIter10Typo: React.FC = () => {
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
