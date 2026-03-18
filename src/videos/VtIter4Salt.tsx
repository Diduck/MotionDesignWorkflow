/**
 * VtIter4Salt — "Le sel renforce les saveurs sans en être une"
 * velvet-throne template — Iteration 4 (subtlety/invisible/enhancer)
 * 6 seconds / 144 frames @ 24fps
 *
 * ALL ITER1-3 FIXES:
 * - Text safe zone ≥180px both sides
 * - Standalone objects ≥55% viewport (BIGGER)
 * - Rect-based thick limbs (legs AND arms ≥30px)
 * - SEPARATE ground plane component y=1100-1920
 * - Iconic shapes, varied text positions
 *
 * Layouts: S1=giant-salt-crystal-center, S2=figure-pouring-salt-left, S3=magnifying-glass-right
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700", "900"], subsets: ["latin"],
});

const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";

const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

// ─── SEPARATE GROUND PLANE (always present, positioned at bottom) ───────────
const GroundPlane: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{
    position: "absolute", left: -120, right: -120, top: 1100, bottom: -120,
    opacity,
  }}>
    <div style={{
      position: "absolute", inset: 0,
      background: `linear-gradient(180deg, transparent 0%, ${ACCENT}15 20%, ${BG}80 60%, ${BG} 100%)`,
    }} />
    {/* Horizontal step bars */}
    <div style={{ position: "absolute", left: 100, right: 100, top: 0, height: 12,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}30, transparent)` }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 80, height: 10,
      background: `linear-gradient(90deg, transparent, ${ACCENT}25, transparent)` }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 160, height: 8,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}18, transparent)` }} />
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Giant salt crystal (S1) — 55%+ viewport = 1050px
// ═════════════════════════════════════════════════════════════════════════════
const GiantSaltCrystal: React.FC<{ fl: number }> = ({ fl }) => {
  const shimmer = 0.3 + Math.sin(fl * 0.1) * 0.1;
  const microRotate = Math.sin(fl * 0.06) * 0.5;

  return (
    <svg viewBox="0 0 700 900" width={750} height={960} style={{ transform: `rotate(${microRotate}deg)` }}>
      <defs>
        <radialGradient id="vt4-crystal-glow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.8" />
          <stop offset="60%" stopColor={BG_MID} stopOpacity="0.3" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt4-crystal-face1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.5" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="vt4-crystal-face2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BG_LIGHT} stopOpacity="0.35" />
          <stop offset="100%" stopColor={SILHOUETTE} stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="vt4-crystal-face3" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.45" />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity="0.2" />
        </linearGradient>
        <filter id="vt4-crystal-shadow">
          <feDropShadow dx="0" dy="10" stdDeviation="25" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <ellipse cx="350" cy="400" rx="370" ry="420" fill="url(#vt4-crystal-glow)" />

      <g filter="url(#vt4-crystal-shadow)">
        {/* Main crystal body — irregular hexagonal prism */}
        {/* Front face */}
        <path d="M250 100 L180 350 L220 700 L350 750 L480 700 L520 350 L450 100 Z"
          fill="url(#vt4-crystal-face1)" />
        {/* Left face */}
        <path d="M250 100 L180 350 L220 700 L150 650 L100 300 L170 80 Z"
          fill="url(#vt4-crystal-face2)" />
        {/* Right face */}
        <path d="M450 100 L520 350 L480 700 L550 650 L600 300 L530 80 Z"
          fill="url(#vt4-crystal-face3)" />
        {/* Top facet */}
        <path d="M250 100 L170 80 L350 30 L530 80 L450 100 L350 85 Z"
          fill={HIGHLIGHT} opacity={0.25} />

        {/* Edge highlights */}
        <path d="M250 100 L180 350 L220 700" fill="none" stroke={SECONDARY} strokeWidth="1.5" opacity={shimmer} />
        <path d="M450 100 L520 350 L480 700" fill="none" stroke={SECONDARY} strokeWidth="1.5" opacity={shimmer * 0.8} />
        <path d="M250 100 L450 100" fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={shimmer + 0.1} />
        <path d="M220 700 L350 750 L480 700" fill="none" stroke={SECONDARY} strokeWidth="1" opacity={shimmer * 0.6} />

        {/* Internal facet lines */}
        <path d="M350 85 L350 750" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.15} />
        <path d="M200 400 L500 400" fill="none" stroke={HIGHLIGHT} strokeWidth="0.5" opacity={0.1} />

        {/* Sparkle points on crystal */}
        {[
          { x: 300, y: 200 }, { x: 420, y: 300 }, { x: 250, y: 500 },
          { x: 400, y: 600 }, { x: 350, y: 150 },
        ].map((p, i) => {
          const sparkOp = Math.max(0, Math.sin(fl * 0.2 + i * 1.5)) * 0.5;
          return (
            <g key={i} opacity={sparkOp}>
              <line x1={p.x - 6} y1={p.y} x2={p.x + 6} y2={p.y} stroke={SECONDARY} strokeWidth="1.5" />
              <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.y + 6} stroke={SECONDARY} strokeWidth="1.5" />
            </g>
          );
        })}
      </g>

      {/* Falling salt particles */}
      {Array.from({ length: 8 }, (_, i) => {
        const px = 250 + random(`salt-x-${i}`) * 200;
        const baseY = 750;
        const fallY = ((fl * (1 + random(`salt-sp-${i}`)) * 2 + i * 30) % 200);
        const pOp = interpolate(fallY, [0, 20, 150, 200], [0, 0.5, 0.3, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <rect key={i} x={px} y={baseY + fallY} width={3} height={3} rx={1}
            fill={SECONDARY} opacity={pOp * 0.6} />
        );
      })}

      <ellipse cx="350" cy="770" rx="160" ry="18" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Figure pouring salt (S2) — thick arms AND legs
// ═════════════════════════════════════════════════════════════════════════════
const SaltPourerFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  const pourAngle = Math.sin(fl * 0.15) * 3;

  return (
    <svg viewBox="0 0 550 1000" width={580} height={1060}>
      <defs>
        <radialGradient id="vt4-fig-glow" cx="45%" cy="30%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt4-fig-shadow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="250" cy="380" rx="300" ry="420" fill="url(#vt4-fig-glow)" />

      <g filter="url(#vt4-fig-shadow)">
        <ellipse cx="230" cy="80" rx="38" ry="44" fill={SILHOUETTE} />
        <rect x="214" y="120" width="32" height="28" rx="6" fill={SILHOUETTE} />
        {/* Torso */}
        <path d="M230 148 C190 152, 145 175, 130 210 L120 290 L125 370 L140 400 C160 418, 195 430, 230 432 L260 430 C295 428, 325 418, 340 400 L355 370 L360 290 L350 210 C335 175, 290 152, 230 148Z" fill={SILHOUETTE} />

        {/* Right arm — THICK, holding salt shaker tilted */}
        <rect x="340" y="190" width="35" height="180" rx="10" fill={SILHOUETTE}
          style={{ transform: `rotate(-25deg)`, transformOrigin: "340px 190px" }} />
        <ellipse cx="395" cy="360" rx="14" ry="16" fill={SILHOUETTE} />
        {/* Salt shaker */}
        <g transform={`translate(380, 310) rotate(${-30 + pourAngle})`}>
          <rect x="-15" y="-50" width="30" height="50" rx="6" fill={ACCENT} opacity={0.6} />
          <rect x="-18" y="-55" width="36" height="10" rx="4" fill={HIGHLIGHT} opacity={0.4} />
          {/* Salt pouring dots */}
          <circle cx="0" cy={55 + fl * 0.5 % 20} r="1.5" fill={SECONDARY} opacity={0.5} />
          <circle cx="5" cy={60 + fl * 0.6 % 25} r="1" fill={SECONDARY} opacity={0.4} />
          <circle cx="-3" cy={65 + fl * 0.4 % 22} r="1.5" fill={SECONDARY} opacity={0.45} />
        </g>

        {/* Left arm — THICK rect, at side */}
        <rect x="90" y="200" width="35" height="170" rx="10" fill={SILHOUETTE}
          style={{ transform: `rotate(10deg)`, transformOrigin: "107px 200px" }} />
        <ellipse cx="85" cy="375" rx="14" ry="16" fill={SILHOUETTE} />

        {/* Legs — THICK RECTS */}
        <rect x="170" y="425" width="55" height="300" rx="14" fill={SILHOUETTE} />
        <path d="M165 715 L170 730 L230 730 L235 715 L225 710 L175 710Z" fill={SILHOUETTE} />
        <rect x="255" y="425" width="55" height="300" rx="14" fill={SILHOUETTE} />
        <path d="M250 715 L255 730 L315 730 L320 715 L310 710 L260 710Z" fill={SILHOUETTE} />

        {/* Suit details */}
        <path d="M210 155 L230 190 L250 155" fill="none" stroke={HIGHLIGHT} strokeWidth="1.8" opacity={edgeGlow + 0.15} />
        <path d="M230 165 L227 210 L230 225 L233 210 Z" fill={ACCENT} opacity="0.35" />
        <rect x="175" y="420" width="135" height="8" rx="3" fill={ACCENT} opacity={0.25} />
      </g>

      {/* Salt pile on ground */}
      <ellipse cx="400" cy="740" rx="80" ry="15" fill={SECONDARY} opacity={0.2} />
      <ellipse cx="400" cy="735" rx="60" ry="10" fill={HIGHLIGHT} opacity={0.15} />

      <ellipse cx="260" cy="745" rx="140" ry="18" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SVG: Magnifying glass revealing details (S3) — 55% viewport
// ═════════════════════════════════════════════════════════════════════════════
const MagnifyingGlass: React.FC<{ fl: number }> = ({ fl }) => {
  const lensPulse = 0.15 + Math.sin(fl * 0.1) * 0.05;

  return (
    <svg viewBox="0 0 600 900" width={650} height={970}>
      <defs>
        <radialGradient id="vt4-lens-glow" cx="50%" cy="35%" r="50%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id="vt4-lens-surface" cx="40%" cy="35%" r="50%">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity={lensPulse + 0.1} />
          <stop offset="60%" stopColor={ACCENT} stopOpacity="0.08" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt4-glass-shadow">
          <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <ellipse cx="280" cy="350" rx="320" ry="380" fill="url(#vt4-lens-glow)" />

      <g filter="url(#vt4-glass-shadow)">
        {/* Lens circle — large */}
        <circle cx="280" cy="320" r="220" fill="url(#vt4-lens-surface)" />
        <circle cx="280" cy="320" r="220" fill="none" stroke={ACCENT} strokeWidth="14" opacity={0.5} />
        <circle cx="280" cy="320" r="208" fill="none" stroke={HIGHLIGHT} strokeWidth="2" opacity={0.3} />

        {/* Internal lens reflection */}
        <path d="M180 200 C200 180, 240 170, 280 180" fill="none" stroke={SECONDARY} strokeWidth="3" opacity={lensPulse + 0.1} />
        <ellipse cx="220" cy="240" rx="30" ry="20" fill={SECONDARY} opacity={lensPulse * 0.4} />

        {/* Handle */}
        <rect x="430" y="480" width="30" height="250" rx="10" fill={ACCENT} opacity={0.6}
          style={{ transform: "rotate(35deg)", transformOrigin: "445px 480px" }} />
        <rect x="428" y="475" width="34" height="30" rx="8" fill={HIGHLIGHT} opacity={0.3}
          style={{ transform: "rotate(35deg)", transformOrigin: "445px 480px" }} />

        {/* "Revealed" details inside lens — tiny grid pattern */}
        <g opacity={0.3} clipPath="circle(200px at 280px 320px)">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`vh${i}`} x1={120 + i * 40} y1={140} x2={120 + i * 40} y2={500}
              stroke={SECONDARY} strokeWidth="0.5" opacity={0.5} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`hh${i}`} x1={80} y1={160 + i * 40} x2={480} y2={160 + i * 40}
              stroke={SECONDARY} strokeWidth="0.5" opacity={0.5} />
          ))}
          {/* Small detail dots at intersections */}
          {[
            { x: 200, y: 240 }, { x: 280, y: 280 }, { x: 320, y: 360 },
            { x: 240, y: 400 }, { x: 360, y: 240 },
          ].map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={4} fill={HIGHLIGHT} opacity={0.4 + Math.sin(fl * 0.15 + i) * 0.2} />
          ))}
        </g>
      </g>

      <ellipse cx="300" cy="800" rx="180" ry="18" fill="#12082a" opacity={0.4} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Giant salt crystal
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(fl, "vt4c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * -400;
  const eScale = interpolate(exitP, [0, 1], [1, 2.5]);
  const eBlur = exitP * 12;
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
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
  const textExitOp = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 8, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [10, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_MID}, ${BG}, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="SEL" f={fl} s="vt4g1" fs={400} x={-30} y={200} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt4d1" />
            <div style={{ position: "absolute", left: 540 - 375, top: 300, transform: `scale(${heroScale})`, opacity: heroOp, transformOrigin: "center center" }}>
              <GiantSaltCrystal fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 180, opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Le sel renforce</span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 235, opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "left center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>SAVEURS</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt4b1" />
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Figure pouring salt
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt4c2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * 350;
  const eScale = interpolate(exitP, [0, 1], [1, 2.2]);
  const eBlur = exitP * 12;
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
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
  const textExitOp = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 10, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 40% 45%, #3d1566, #1a0a3d, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DESIGN" f={fl} s="vt4g2" fs={320} x={-60} y={350} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt4d2" />
            <div style={{ position: "absolute", left: 180, top: 330, transform: `scale(${figScale})`, opacity: figOp, transformOrigin: "center center" }}>
              <SaltPourerFigure fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          {/* Text: center-top (varied from S1 left) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, right: 180, top: 200, textAlign: "center", opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Les détails invisibles</span>
            </div>
            <div style={{ position: "absolute", left: 180, right: 180, top: 255, textAlign: "center", opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "center center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>INVISIBLE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt4b2" />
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Magnifying glass
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt4c3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eScale = interpolate(exitP, [0, 1], [1, 1.3]);
  const eBlur = exitP * 8;
  const eOp = 1 - exitP;
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glassP = sp(fl, 2, fps, SPRINGS.snappy);
  const glassScale = interpolate(glassP, [0, 1], [0.8, 1]);
  const glassOp = interpolate(glassP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 12, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 45%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DÉTAIL" f={fl} s="vt4g3" fs={360} x={-30} y={250} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt4d3" />
            <div style={{ position: "absolute", left: 540 - 325, top: 340, transform: `scale(${glassScale})`, opacity: glassOp, transformOrigin: "center center" }}>
              <MagnifyingGlass fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          {/* Text: left-aligned top (different from S1 left, S2 center) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 200, opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>L'ensemble tient par</span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 252, opacity: accentOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "left center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 54, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>DÉTAILS</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt4b3" />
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

export const VtIter4Salt: React.FC = () => {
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
