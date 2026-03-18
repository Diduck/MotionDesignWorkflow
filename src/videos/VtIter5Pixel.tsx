/**
 * VtIter5Pixel — "Un pixel mort sur ton écran est un transistor grillé"
 * velvet-throne template — Iteration 5 FINAL (pixel/attention/perfection)
 * 6s / 144f @ 24fps
 *
 * ALL FIXES FROM ITER1-4:
 * - Text safe zone ≥180px both sides ✓
 * - SVG hero ≥50% viewport, scale x1.2 ✓
 * - Rect-based thick limbs (arms + legs) ✓
 * - GroundPlane separate component ✓
 * - Objects POSÉ on ground (no floating) ✓
 * - Iconic shapes ✓
 * - 4-frame scene overlap ✓
 *
 * S1: Giant monitor with pixel grid — centré monumental
 * S2: Figure staring at screen close-up — figure+objet
 * S3: Single glowing dead pixel — minimalist center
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

const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

const GroundPlane: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: -120, right: -120, top: 1100, bottom: -120, opacity }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, transparent 0%, ${ACCENT}15 20%, ${BG}80 60%, ${BG} 100%)` }} />
    <div style={{ position: "absolute", left: 100, right: 100, top: 0, height: 12, background: `linear-gradient(90deg, transparent, ${SECONDARY}30, transparent)` }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 80, height: 10, background: `linear-gradient(90deg, transparent, ${ACCENT}25, transparent)` }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 160, height: 8, background: `linear-gradient(90deg, transparent, ${SECONDARY}18, transparent)` }} />
  </div>
);

// ═══ S1: Giant monitor with pixel grid ══════════════════════════════════════
const MonitorWithPixels: React.FC<{ fl: number }> = ({ fl }) => {
  const screenGlow = 0.15 + Math.sin(fl * 0.1) * 0.05;
  return (
    <svg viewBox="0 0 700 850" width={840} height={1020}>
      <defs>
        <radialGradient id="vt5-monitor-glow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.8" /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="vt5-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity={screenGlow + 0.05} />
          <stop offset="100%" stopColor={BG_LIGHT} stopOpacity={screenGlow} />
        </linearGradient>
        <filter id="vt5-monitor-shadow">
          <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>
      <ellipse cx="350" cy="350" rx="380" ry="400" fill="url(#vt5-monitor-glow)" />
      <g filter="url(#vt5-monitor-shadow)">
        {/* Monitor bezel */}
        <rect x="80" y="60" width="540" height="420" rx="12" fill={SILHOUETTE} />
        {/* Screen */}
        <rect x="100" y="80" width="500" height="380" rx="4" fill="url(#vt5-screen)" />
        {/* Pixel grid inside screen */}
        {Array.from({ length: 15 }, (_, r) => Array.from({ length: 20 }, (_, c) => {
          const isDeadPixel = r === 7 && c === 12;
          const pixelGlow = isDeadPixel ? 0 : 0.06 + noise2D(`px${r}_${c}`, fl * 0.03, 0) * 0.03;
          return (
            <rect key={`${r}_${c}`} x={105 + c * 24.5} y={85 + r * 25}
              width={22} height={23} rx={1}
              fill={isDeadPixel ? SILHOUETTE : ACCENT}
              opacity={isDeadPixel ? 0.9 : pixelGlow}
              stroke={isDeadPixel ? FG : "none"} strokeWidth={isDeadPixel ? 1.5 : 0}
            />
          );
        }))}
        {/* Dead pixel marker — bright dot */}
        <circle cx={105 + 12 * 24.5 + 11} cy={85 + 7 * 25 + 11.5} r={4}
          fill={FG} opacity={0.6 + Math.sin(fl * 0.3) * 0.3} />
        {/* Monitor chin */}
        <rect x="80" y="480" width="540" height="30" rx="0" fill={SILHOUETTE} />
        <rect x="315" y="480" width="70" height="8" rx="3" fill={ACCENT} opacity={0.3} />
        {/* Stand */}
        <path d="M310 510 L300 620 L400 620 L390 510 Z" fill={SILHOUETTE} />
        {/* Base */}
        <ellipse cx="350" cy="630" rx="130" ry="20" fill={SILHOUETTE} />
        <ellipse cx="350" cy="625" rx="120" ry="15" fill={ACCENT} opacity={0.2} />
        {/* Bezel edge highlight */}
        <rect x="80" y="60" width="540" height="420" rx="12" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
      </g>
      {/* Floor shadow */}
      <ellipse cx="350" cy="660" rx="180" ry="20" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═══ S2: Figure staring at screen ═══════════════════════════════════════════
const StaringFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const edgeGlow = 0.35 + Math.sin(fl * 0.06) * 0.06;
  return (
    <svg viewBox="0 0 600 950" width={660} height={1050}>
      <defs>
        <radialGradient id="vt5-fig-glow" cx="50%" cy="30%" r="55%">
          <stop offset="0%" stopColor={BG_MID} stopOpacity="0.7" /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="vt5-fig-shadow"><feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.35" /></filter>
      </defs>
      <ellipse cx="280" cy="350" rx="320" ry="420" fill="url(#vt5-fig-glow)" />
      <g filter="url(#vt5-fig-shadow)">
        {/* Head */}
        <ellipse cx="280" cy="75" rx="38" ry="44" fill={SILHOUETTE} />
        <rect x="264" y="115" width="32" height="26" fill={SILHOUETTE} />
        {/* Torso */}
        <path d="M280 141 C240 145, 190 168, 175 205 L165 285 L170 365 L185 395 C205 415, 240 425, 280 428 L310 426 C345 424, 380 415, 395 395 L410 365 L415 285 L405 205 C390 168, 340 145, 280 141Z" fill={SILHOUETTE} />
        {/* Right arm — reaching toward screen (rect-based, thick) */}
        <rect x="395" y="195" width="35" height="160" rx="10" fill={SILHOUETTE} style={{ transform: "rotate(-20deg)", transformOrigin: "395px 195px" }} />
        <ellipse cx="440" cy="345" rx="14" ry="16" fill={SILHOUETTE} />
        {/* Left arm — at side (rect-based) */}
        <rect x="130" y="200" width="35" height="165" rx="10" fill={SILHOUETTE} style={{ transform: "rotate(8deg)", transformOrigin: "147px 200px" }} />
        <ellipse cx="125" cy="370" rx="14" ry="16" fill={SILHOUETTE} />
        {/* Legs — THICK RECTS */}
        <rect x="220" y="420" width="55" height="290" rx="14" fill={SILHOUETTE} />
        <path d="M215 700 L220 715 L280 715 L285 700 L275 695 L225 695Z" fill={SILHOUETTE} />
        <rect x="305" y="420" width="55" height="290" rx="14" fill={SILHOUETTE} />
        <path d="M300 700 L305 715 L365 715 L370 700 L360 695 L310 695Z" fill={SILHOUETTE} />
        {/* Suit details */}
        <path d="M258 148 L280 183 L302 148" fill="none" stroke={HIGHLIGHT} strokeWidth="1.8" opacity={edgeGlow + 0.15} />
        <path d="M280 158 L277 200 L280 215 L283 200 Z" fill={ACCENT} opacity="0.35" />
        <rect x="225" y="415" width="130" height="8" rx="3" fill={ACCENT} opacity={0.25} />
      </g>
      {/* Small screen in front of figure */}
      <rect x="420" y="200" width="140" height="110" rx="6" fill={SILHOUETTE} />
      <rect x="428" y="208" width="124" height="94" rx="2" fill={ACCENT} opacity={0.1} />
      {/* Dead pixel on small screen */}
      <circle cx="500" cy="260" r="3" fill={FG} opacity={0.7 + Math.sin(fl * 0.3) * 0.3} />
      <ellipse cx="280" cy="725" rx="140" ry="16" fill="#12082a" opacity={0.5} />
    </svg>
  );
};

// ═══ S3: Single dead pixel — glowing, center ═══════════════════════════════
const DeadPixel: React.FC<{ fl: number }> = ({ fl }) => {
  const pulseSize = 200 + Math.sin(fl * 0.15) * 30;
  const ringSize = 350 + Math.sin(fl * 0.08) * 20;
  const outerRing = 500 + Math.sin(fl * 0.05) * 15;

  return (
    <svg viewBox="0 0 800 800" width={900} height={900}>
      <defs>
        <radialGradient id="vt5-dead-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={FG} stopOpacity="0.15" />
          <stop offset="30%" stopColor={HIGHLIGHT} stopOpacity="0.08" />
          <stop offset="60%" stopColor={BG_MID} stopOpacity="0.05" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      {/* Concentric glow rings */}
      <circle cx="400" cy="400" r={outerRing / 2} fill="none" stroke={ACCENT} strokeWidth="1" opacity={0.1} />
      <circle cx="400" cy="400" r={ringSize / 2} fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.15} />
      <circle cx="400" cy="400" r={pulseSize / 2} fill="url(#vt5-dead-glow)" />
      {/* The pixel itself — a perfect bright square */}
      <rect x="385" y="385" width="30" height="30" rx="2" fill={FG} opacity={0.8 + Math.sin(fl * 0.25) * 0.2} />
      {/* Pixel glow */}
      <rect x="380" y="380" width="40" height="40" rx="4" fill="none" stroke={FG} strokeWidth="1" opacity={0.3} />
      {/* Surrounding "normal" pixels (dimmer) */}
      {[-1, 0, 1].map(r => [-1, 0, 1].map(c => {
        if (r === 0 && c === 0) return null;
        return (
          <rect key={`${r}_${c}`} x={385 + c * 35} y={385 + r * 35}
            width={28} height={28} rx={2}
            fill={ACCENT} opacity={0.06 + noise2D(`np${r}${c}`, fl * 0.02, 0) * 0.02} />
        );
      }))}
      {/* "8 MILLIONS" text arc suggestion — small dots representing pixel count */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const x = 400 + Math.cos(angle) * 280;
        const y = 400 + Math.sin(angle) * 280;
        return <circle key={i} cx={x} cy={y} r={1.5} fill={SECONDARY} opacity={0.15} />;
      })}
    </svg>
  );
};

// ═══ SCENE 1 ═══════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt5c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * -400; const eScale = interpolate(exitP, [0, 1], [1, 2.5]); const eBlur = exitP * 12;
  const IMPACT = 8; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = cam.wX + openX + eX + skX; const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot; const camZ = cam.wZ * openScale * eScale;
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
            <Ghost t="PIXEL" f={fl} s="vt5g1" fs={380} x={-30} y={200} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt5d1" />
            {/* Monitor POSÉ on ground (top = 1100 - 1020 = 80) */}
            <div style={{ position: "absolute", left: 540 - 420, top: 200, transform: `scale(${heroScale})`, opacity: heroOp, transformOrigin: "center center" }}>
              <MonitorWithPixels fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 180, opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>8 millions de pixels</span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 230, opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "left center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>PIXEL MORT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt5b1" />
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

// ═══ SCENE 2 — Figure staring at screen (overlap: START=44) ════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt5c2");
  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * 350; const eScale = interpolate(exitP, [0, 1], [1, 2.2]); const eBlur = exitP * 12;
  const IMPACT = 10; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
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
            <Ghost t="DÉFAUT" f={fl} s="vt5g2" fs={320} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt5d2" />
            <div style={{ position: "absolute", left: 120, top: 250, transform: `scale(${figScale})`, opacity: figOp, transformOrigin: "center center" }}>
              <StaringFigure fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, right: 180, top: 180, textAlign: "center", opacity: Math.min(setupOp, textExitOp) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Un seul meurt</span>
            </div>
            <div style={{ position: "absolute", left: 180, right: 180, top: 230, textAlign: "center", opacity: Math.min(accentOp, textExitOp) }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "center center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>TRANSISTOR</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt5b2" />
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

// ═══ SCENE 3 — Single dead pixel (overlap: START=92) ═══════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt5c3");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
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
  const pixelP = sp(fl, 2, fps, SPRINGS.snappy);
  const pixelScale = interpolate(pixelP, [0, 1], [0.5, 1]);
  const pixelOp = interpolate(pixelP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 12, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="SEUL" f={fl} s="vt5g3" fs={400} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt5d3" />
            <div style={{ position: "absolute", left: 540 - 450, top: 400, transform: `scale(${pixelScale})`, opacity: pixelOp, transformOrigin: "center center" }}>
              <DeadPixel fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 180, top: 200, opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Tu ne vois que</span>
            </div>
            <div style={{ position: "absolute", left: 180, top: 252, opacity: accentOp }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{ transform: `scale(${accentScale})`, transformOrigin: "left center", filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: colorFlash < 1 ? FG : HIGHLIGHT, textShadow: accentGlow, letterSpacing: "-0.5px" }}>LUI</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt5b3" />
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

export const VtIter5Pixel: React.FC = () => {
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
