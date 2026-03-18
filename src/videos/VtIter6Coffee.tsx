/**
 * VtIter6Coffee — "Le café stimule ta dopamine pendant 45 minutes"
 * velvet-throne — Iteration 6 (café/dopamine/boucle)
 * 144f @ 24fps
 *
 * ALL ITER1-5 FIXES + 10% MARGIN RULE:
 * - Text margins: left/right ≥ 200px, top ≥ 200px (10% + camera buffer)
 * - SVG hero ≥55% viewport via scale(1.3)
 * - Rect-based limbs (legs ≥50px, arms ≥35px)
 * - GroundPlane separate component ALWAYS
 * - FigureGlow backlight behind figures
 * - Camera openX max ±30px, direction compatible with text alignment
 * - 4-frame scene overlap
 * - Iconic shapes
 *
 * S1: Giant coffee cup with steam — centré-monumental. "DOPAMINE" left
 * S2: Figure slumping at desk (crash) — figure+objet. "CRASH" center
 * S3: Circular arrows loop — tiers-center. "INFINIE" left
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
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

// 10% margins: 200px left/right (1080*0.185), 200px top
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

// ═══ SVG: Giant Coffee Cup (S1) ═══════════════════════════════════════════
const CoffeeCup: React.FC<{ fl: number }> = ({ fl }) => {
  const steamWave = Math.sin(fl * 0.12) * 5;
  const liquidWave = Math.sin(fl * 0.08) * 2;

  return (
    <svg viewBox="0 0 500 750" width={540} height={810}>
      <defs>
        <linearGradient id="vt6-cup-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.7" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="vt6-cup-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity="0.25" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.7" />
        </linearGradient>
        <filter id="vt6-cup-glow">
          <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      {/* Steam wisps */}
      {[0, 1, 2].map(i => {
        const baseX = 200 + i * 60;
        const wispY = 80 - fl * 1.5 % 80;
        const wobble = noise2D(`stm${i}`, fl * 0.04, i) * 15;
        const opacity = interpolate(wispY, [0, 30, 70, 80], [0, 0.3, 0.15, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <path key={i}
            d={`M${baseX + wobble} ${180 - wispY} C${baseX + wobble + 10} ${160 - wispY + steamWave}, ${baseX + wobble - 10} ${140 - wispY - steamWave}, ${baseX + wobble + 5} ${120 - wispY}`}
            fill="none" stroke={SECONDARY} strokeWidth="3" opacity={opacity}
            strokeLinecap="round"
          />
        );
      })}

      <g filter="url(#vt6-cup-glow)">
        {/* Cup body — trapezoidal with rounded bottom */}
        <path
          d="M120 200 L105 550 C105 600, 140 640, 250 650 C360 640, 395 600, 395 550 L380 200 Z"
          fill="url(#vt6-cup-body)"
        />
        {/* Cup rim */}
        <ellipse cx="250" cy="200" rx="135" ry="25" fill={ACCENT} opacity={0.6} />
        <ellipse cx="250" cy="200" rx="130" ry="22" fill={BG_LIGHT} opacity={0.15} />
        {/* Cup right side highlight */}
        <path d="M380 200 L395 550 C395 600, 360 640, 250 650"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.25} />
        {/* Coffee liquid surface */}
        <ellipse cx="250" cy={220 + liquidWave} rx="120" ry="18"
          fill={SILHOUETTE} opacity={0.7} />
        <ellipse cx="240" cy={218 + liquidWave} rx="40" ry="6"
          fill={BG_LIGHT} opacity={0.1} />

        {/* Handle */}
        <path
          d="M380 280 C430 290, 460 340, 460 400 C460 460, 430 510, 380 520"
          fill="none" stroke={ACCENT} strokeWidth="22" strokeLinecap="round" opacity={0.6}
        />
        <path
          d="M380 290 C420 298, 448 340, 448 400 C448 460, 420 502, 380 510"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2}
        />

        {/* Saucer */}
        <ellipse cx="250" cy="660" rx="180" ry="25" fill={ACCENT} opacity={0.4} />
        <ellipse cx="250" cy="655" rx="170" ry="20" fill={SILHOUETTE} opacity={0.5} />
        <ellipse cx="250" cy="655" rx="170" ry="20" fill="none"
          stroke={HIGHLIGHT} strokeWidth="1" opacity={0.2} />
      </g>

      {/* "45 min" label on cup */}
      <text x="250" y="400" textAnchor="middle" fontFamily="Inter, sans-serif"
        fontSize="36" fontWeight="700" fill={HIGHLIGHT} opacity={0.25}>
        45 min
      </text>

      <ellipse cx="250" cy="690" rx="150" ry="16" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═══ SVG: Slumping figure at desk (S2) ═══════════════════════════════════
const SlumpingFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const slumpBob = Math.sin(fl * 0.15) * 2;
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;

  return (
    <svg viewBox="0 0 650 800" width={700} height={860}>
      <defs>
        <filter id="vt6-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Desk */}
      <rect x="50" y="420" width="550" height="18" rx="4" fill={ACCENT} opacity={0.5} />
      <rect x="60" y="438" width="12" height="250" rx="3" fill={SILHOUETTE} />
      <rect x="578" y="438" width="12" height="250" rx="3" fill={SILHOUETTE} />
      {/* Desk edge highlight */}
      <line x1="50" y1="420" x2="600" y2="420" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />

      {/* Coffee cup on desk (small) */}
      <path d="M450 385 L445 415 C445 418, 455 420, 470 420 C485 420, 495 418, 495 415 L490 385 Z"
        fill={ACCENT} opacity={0.5} />
      <ellipse cx="470" cy="385" rx="22" ry="5" fill={ACCENT} opacity={0.4} />

      {/* FIGURE — slumped forward */}
      <g filter="url(#vt6-fig-glow)" transform={`translate(0, ${slumpBob})`}>
        {/* Head — drooped forward */}
        <ellipse cx="300" cy="280" rx="35" ry="40" fill={SILHOUETTE} />
        {/* Torso — hunched */}
        <path d="M300 315 C265 320, 225 340, 215 370 L210 400 L215 420 L280 425 L300 427 L320 425 L385 420 L390 400 L385 370 C375 340, 335 320, 300 315Z"
          fill={SILHOUETTE} />
        {/* Arms on desk — RECT based */}
        <rect x="180" y="395" width="120" height="30" rx="10" fill={SILHOUETTE} />
        <rect x="350" y="395" width="120" height="30" rx="10" fill={SILHOUETTE} />
        {/* Hands */}
        <ellipse cx="175" cy="410" rx="14" ry="12" fill={SILHOUETTE} />
        <ellipse cx="475" cy="410" rx="14" ry="12" fill={SILHOUETTE} />

        {/* Suit detail */}
        <path d="M280 320 L300 345 L320 320" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={edgeGlow} />
      </g>

      {/* Chair (behind figure) */}
      <path d="M230 430 L230 650 M370 430 L370 650" stroke={SILHOUETTE} strokeWidth="8" />
      {/* Chair seat */}
      <rect x="220" y="430" width="160" height="15" rx="4" fill={SILHOUETTE} />
      {/* Chair back */}
      <rect x="235" y="300" width="130" height="130" rx="8" fill={ACCENT} opacity={0.2} />
      {/* Chair wheels */}
      <circle cx="235" cy="660" r="8" fill={SILHOUETTE} />
      <circle cx="365" cy="660" r="8" fill={SILHOUETTE} />
      <circle cx="300" cy="665" r="8" fill={SILHOUETTE} />

      {/* Graph going DOWN on imaginary screen */}
      <path d="M140 340 L170 335 L210 355 L250 350 L290 370 L330 365 L370 390"
        fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={0.2} strokeDasharray="4 3" />

      <ellipse cx="300" cy="680" rx="140" ry="14" fill="#12082a" opacity={0.4} />
    </svg>
  );
};

// ═══ SVG: Infinite loop arrows (S3) ═══════════════════════════════════════
const InfiniteLoop: React.FC<{ fl: number }> = ({ fl }) => {
  const rotation = fl * 0.8;
  const pulseScale = 1 + Math.sin(fl * 0.1) * 0.03;

  return (
    <svg viewBox="0 0 700 700" width={750} height={750}
      style={{ transform: `rotate(${rotation}deg) scale(${pulseScale})`, transformOrigin: "center" }}>
      <defs>
        <linearGradient id="vt6-loop-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.6" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.3" />
        </linearGradient>
        <filter id="vt6-loop-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={BG_MID} floodOpacity="0.4" />
        </filter>
      </defs>

      <g filter="url(#vt6-loop-glow)">
        {/* Outer ring */}
        <circle cx="350" cy="350" r="280" fill="none" stroke={ACCENT} strokeWidth="2" opacity={0.15} />
        <circle cx="350" cy="350" r="240" fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.1} />

        {/* 3 curved arrows forming infinite cycle */}
        {[0, 120, 240].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const r = 200;
          const x1 = 350 + Math.cos(rad) * r;
          const y1 = 350 + Math.sin(rad) * r;
          const rad2 = ((angle + 100) * Math.PI) / 180;
          const x2 = 350 + Math.cos(rad2) * r;
          const y2 = 350 + Math.sin(rad2) * r;
          const cpRad = ((angle + 50) * Math.PI) / 180;
          const cpx = 350 + Math.cos(cpRad) * (r + 40);
          const cpy = 350 + Math.sin(cpRad) * (r + 40);

          return (
            <g key={i}>
              <path
                d={`M${x1} ${y1} Q${cpx} ${cpy} ${x2} ${y2}`}
                fill="none" stroke="url(#vt6-loop-grad)" strokeWidth="8"
                strokeLinecap="round" opacity={0.6}
              />
              {/* Arrowhead */}
              <circle cx={x2} cy={y2} r="8" fill={HIGHLIGHT} opacity={0.5} />
            </g>
          );
        })}

        {/* Center coffee icon */}
        <path d="M330 320 L325 380 C325 395, 340 400, 350 400 C360 400, 375 395, 375 380 L370 320 Z"
          fill={ACCENT} opacity={0.5} />
        <ellipse cx="350" cy="320" rx="24" ry="6" fill={ACCENT} opacity={0.4} />
        {/* Tiny steam */}
        <path d="M345 305 C343 295, 348 290, 345 280" fill="none" stroke={SECONDARY} strokeWidth="1.5" opacity={0.3} />
        <path d="M355 305 C357 295, 352 290, 355 280" fill="none" stroke={SECONDARY} strokeWidth="1.5" opacity={0.3} />

        {/* "∞" symbol around loop */}
        <text x="350" y="470" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="48" fontWeight="900" fill={HIGHLIGHT} opacity={0.12}>
          ∞
        </text>
      </g>
    </svg>
  );
};

// ═══ Camera + accent helper ═══════════════════════════════════════════════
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

// ═══ SCENE 1 — Giant Coffee Cup ═══════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt6c1");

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

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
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
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="CAFÉ" f={fl} s="vt6g1" fs={380} x={-30} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          {/* Z1 grid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          {/* Z2 hero */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt6d1" />
            <FigureGlow x={540} y={600} rx={300} ry={400} />
            <div style={{
              position: "absolute", left: 540 - 350, top: 200,
              transform: `scale(${heroScale * HERO_SCALE})`, opacity: heroOp,
              transformOrigin: "center top",
            }}>
              <CoffeeCup fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          {/* Z3 text — MARGIN 200px */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                45 minutes de
              </span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 50, opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    DOPAMINE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          {/* Z4 bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt6b1" />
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

// ═══ SCENE 2 — Crash / Slumping figure (START=44 for 4-frame overlap) ════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt6c2");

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

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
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
            <Ghost t="CRASH" f={fl} s="vt6g2" fs={340} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt6d2" />
            <FigureGlow x={400} y={550} rx={320} ry={350} />
            <div style={{
              position: "absolute", left: 540 - 455, top: 250,
              transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp,
              transformOrigin: "center top",
            }}>
              <SlumpingFigure fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          {/* Text: center top — 200px margins */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN, textAlign: "center", opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Ensuite le
              </span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN + 50, textAlign: "center", opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "center center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    CRASH
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt6b2" />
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

// ═══ SCENE 3 — Boucle Infinie (START=92) ═════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt6c3");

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

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const loopP = sp(fl, 2, fps, SPRINGS.snappy);
  const loopScale = interpolate(loopP, [0, 1], [0.7, 1]);
  const loopOp = interpolate(loopP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 12);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="BOUCLE" f={fl} s="vt6g3" fs={360} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt6d3" />
            <FigureGlow x={540} y={650} rx={350} ry={350} />
            <div style={{
              position: "absolute", left: 540 - 488, top: 350,
              transform: `scale(${loopScale * HERO_SCALE})`, opacity: loopOp,
              transformOrigin: "center center",
            }}>
              <InfiniteLoop fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          {/* Text: left, 200px margin */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Boucle
              </span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 48, opacity: accent.op }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    INFINIE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt6b3" />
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

export const VtIter6Coffee: React.FC = () => {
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
