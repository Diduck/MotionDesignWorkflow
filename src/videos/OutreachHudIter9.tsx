/**
 * OutreachHudIter9 — "La temperature de couleur change ta perception"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080x1920 vertical
 *
 * Subject: color temperature / light / warm vs cold
 * Recognizable shapes: light bulb, sun, snowflake, building silhouette
 *
 * ALL ITER FIXES APPLIED (iter1-8 + iter9 critical):
 *  - FIX1: Frame 0 BRIGHT text (fontSize>=82, opacity 0.85+, accent color)
 *  - FIX2: 10% margins with inset+wander compensation: left/right>=246, top>=330
 *  - FIX3: No TextScramble — CharStagger, SplitReveal, Typewriter only
 *  - FIX4: Scene exit before enter — max 1-2 frame overlap. S3 circle mask fl=2
 *  - FIX5: SVG solid cores >=10px radius, strokes >=4px
 *  - FIX6: Ghost text opacity >=0.08 (dark), >=0.10 (light)
 *  - FIX7: Cursor opacity >=0.25
 *  - FIX8: Headline overflow: fontSize*0.6*charCount <= 840px
 *  - FIX9: Recognizable SVG shapes (bulb, sun, snowflake, building)
 *  - FIX10: Scene exit blur <= 15px (was 14)
 *  - FIX11: Camera drift BOUNDED: Math.sin(fl*freq)*amp — NO fl*N
 *  - FIX12: Lower-third decorative filler in ALL scenes (y=1500-1700 CSS)
 *  - FIX13: Headlines accent >= 140px fontSize
 *  - FIX14: Content distributed across 3 vertical bands — no dead zone >400px
 *  - FIX15: Hero centered at viewport x≈540 (CSS cx≈660)
 *  - FIX16: No human SVG silhouettes
 *  - ITER-OH4: S1 enterOp=1, parent bg sync
 *  - ITER-OH3: camera max 1.15/3px, last residual 0.15
 *  - ITER-OH2: interpolateColors
 *  - ITER-OH1: HUD >=3px, cursors 80-120px
 *
 * Signature: S1=HUD+swoosh, S2=cursors+bokeh, S3=inversion+circleMask+HUD
 * Layouts: S1=left MÉDIANE, S2=center HAUTE, S3=right BASSE
 * Text reveals: S1=CharStagger, S2=SplitReveal, S3=Typewriter
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });
const { fontFamily: jetbrains } = loadJetBrains("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ───────────────────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const PINK = "#cc4488";
const HUD_GRAY = "#555555";

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;

// ─── HUD OVERLAY ───────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean }> = ({ frame, light = false }) => {
  const pulse = (light ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const c = light ? "#999999" : HUD_GRAY;
  const ds = "drop-shadow(0 0 3px rgba(85,85,85,0.3))";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: "absolute", left: 30, top: 30, filter: ds }}>
        <path d="M 5 40 L 5 5 L 40 5" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: "absolute", right: 30, top: 30, filter: ds }}>
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={i * 18} y1={0} x2={i * 18 + 30} y2={80} stroke={c} strokeWidth={3} opacity={0.6} />
        ))}
      </svg>
      <div style={{ position: "absolute", right: 15, top: 400, fontFamily: jetbrains, fontSize: 24, color: c, transform: "rotate(90deg)", transformOrigin: "right top", whiteSpace: "nowrap", filter: ds }}>
        CCT / 2700K-6500K
      </div>
      <div style={{ position: "absolute", left: 15, top: 300, width: 3, height: 200 * (0.3 + Math.sin(frame * 0.04) * 0.2), backgroundColor: c, borderRadius: 2, filter: ds }} />
      {[[80, 180], [950, 250], [200, 1700], [900, 1600]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 6, height: 6, borderRadius: "50%", backgroundColor: c, filter: ds }} />
      ))}
    </div>
  );
};

// ─── CURSOR ICON ───────────────────────────────────────────────────────────
const CursorIcon: React.FC<{ x: number; y: number; size: number; rot: number; opacity: number }> = ({ x, y, size, rot, opacity }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, opacity }}>
    <path d="M5 3l14 9-7 2-4 7z" fill="#ffffff" stroke="#ffffff" strokeWidth={0.5} />
  </svg>
);

// ─── LIGHT BULB SVG ───────────────────────────────────────────────────────
const LightBulbVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const glow = 0.25 + Math.sin(fl * 0.06) * 0.08;
  const filamentPulse = 0.7 + Math.sin(fl * 0.12) * 0.15;
  return (
    <svg width={size * 0.7} height={size} viewBox="0 0 280 400"
      style={{ position: "absolute", left: cx - size * 0.35, top: cy - r, opacity }}>
      <defs>
        <radialGradient id="bulbGlow9">
          <stop offset="0%" stopColor={AMBER} stopOpacity={glow} />
          <stop offset="40%" stopColor={AMBER} stopOpacity={glow * 0.4} />
          <stop offset="100%" stopColor={AMBER} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Warm glow halo */}
      <circle cx={140} cy={160} r={180} fill="url(#bulbGlow9)" />
      {/* Bulb glass — top rounded */}
      <path d="M 90 220 Q 90 60, 140 50 Q 190 60, 190 220" fill="none" stroke={AMBER} strokeWidth={5} opacity={0.8} />
      {/* Bulb bottom curve */}
      <path d="M 90 220 Q 90 260, 110 270 L 170 270 Q 190 260, 190 220" fill="none" stroke={AMBER} strokeWidth={5} opacity={0.7} />
      {/* Base/screw threads */}
      <rect x={110} y={270} width={60} height={8} rx={2} fill={AMBER} opacity={0.5} />
      <rect x={115} y={282} width={50} height={6} rx={2} fill={AMBER} opacity={0.45} />
      <rect x={120} y={292} width={40} height={6} rx={2} fill={AMBER} opacity={0.4} />
      <rect x={125} y={302} width={30} height={10} rx={4} fill={AMBER} opacity={0.35} />
      {/* Filament — glowing center */}
      <path d="M 125 200 Q 130 170, 140 160 Q 150 170, 155 200" fill="none" stroke="#ffffff" strokeWidth={4} opacity={filamentPulse} />
      <path d="M 130 195 L 130 165 Q 140 150, 150 165 L 150 195" fill="none" stroke="#ffffff" strokeWidth={3} opacity={filamentPulse * 0.7} />
      {/* Solid core for blur resistance (>=10px) */}
      <circle cx={140} cy={170} r={14} fill={AMBER} opacity={0.8} />
      <circle cx={140} cy={170} r={8} fill="#ffffff" opacity={filamentPulse * 0.9} />
    </svg>
  );
};

// ─── SUN ICON SVG ─────────────────────────────────────────────────────────
const SunVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const rayPulse = 1 + Math.sin(fl * 0.08) * 0.08;
  const rotSlow = Math.sin(fl * 0.03) * 15;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity, transform: `rotate(${rotSlow}deg)`, transformOrigin: "center" }}>
      <defs>
        <radialGradient id="sunGlow9">
          <stop offset="0%" stopColor={AMBER} stopOpacity={0.3} />
          <stop offset="60%" stopColor={AMBER} stopOpacity={0.08} />
          <stop offset="100%" stopColor={AMBER} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={r} cy={r} r={r * 0.8} fill="url(#sunGlow9)" />
      {/* Core circle */}
      <circle cx={r} cy={r} r={r * 0.28} fill={AMBER} opacity={0.6} />
      <circle cx={r} cy={r} r={r * 0.18} fill="#ffffff" opacity={0.8} />
      {/* Sun rays — 8 rays */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i * 45) * Math.PI / 180;
        const innerR = r * 0.35;
        const outerR = r * 0.35 + r * 0.2 * rayPulse;
        return (
          <line key={i}
            x1={r + Math.cos(angle) * innerR} y1={r + Math.sin(angle) * innerR}
            x2={r + Math.cos(angle) * outerR} y2={r + Math.sin(angle) * outerR}
            stroke={AMBER} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        );
      })}
      {/* Solid core */}
      <circle cx={r} cy={r} r={12} fill={AMBER} opacity={0.9} />
    </svg>
  );
};

// ─── SNOWFLAKE ICON SVG ───────────────────────────────────────────────────
const SnowflakeVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const rotSlow = Math.sin(fl * 0.04) * 20;
  const armLen = r * 0.38;
  const branchLen = r * 0.14;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity, transform: `rotate(${rotSlow}deg)`, transformOrigin: "center" }}>
      <defs>
        <radialGradient id="snowGlow9">
          <stop offset="0%" stopColor={CYAN} stopOpacity={0.25} />
          <stop offset="60%" stopColor={CYAN} stopOpacity={0.06} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={r} cy={r} r={r * 0.8} fill="url(#snowGlow9)" />
      {/* 6 arms with branches */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i * 60) * Math.PI / 180;
        const ex = r + Math.cos(angle) * armLen;
        const ey = r + Math.sin(angle) * armLen;
        // branch angles at 60 degrees from arm
        const brA1 = angle + Math.PI / 4;
        const brA2 = angle - Math.PI / 4;
        const midX = r + Math.cos(angle) * armLen * 0.6;
        const midY = r + Math.sin(angle) * armLen * 0.6;
        return (
          <g key={i}>
            {/* Main arm */}
            <line x1={r} y1={r} x2={ex} y2={ey} stroke={CYAN} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
            {/* Branches */}
            <line x1={midX} y1={midY} x2={midX + Math.cos(brA1) * branchLen} y2={midY + Math.sin(brA1) * branchLen}
              stroke={CYAN} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
            <line x1={midX} y1={midY} x2={midX + Math.cos(brA2) * branchLen} y2={midY + Math.sin(brA2) * branchLen}
              stroke={CYAN} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
            {/* Tip dots */}
            <circle cx={ex} cy={ey} r={4} fill={CYAN} opacity={0.7} />
          </g>
        );
      })}
      {/* Solid core */}
      <circle cx={r} cy={r} r={12} fill={CYAN} opacity={0.85} />
      <circle cx={r} cy={r} r={6} fill="#ffffff" opacity={0.9} />
    </svg>
  );
};

// ─── BUILDING ICON SVG ────────────────────────────────────────────────────
const BuildingVisual: React.FC<{ fl: number; size: number; opacity: number }> = ({ fl, size, opacity }) => {
  const w = size * 0.8;
  const h = size;
  const windowPulse = 0.5 + Math.sin(fl * 0.1) * 0.15;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ opacity }}>
      {/* Main building body */}
      <rect x={w * 0.15} y={h * 0.15} width={w * 0.35} height={h * 0.8} fill={AMBER} opacity={0.15} stroke={AMBER} strokeWidth={4} rx={4} />
      {/* Taller building */}
      <rect x={w * 0.5} y={h * 0.05} width={w * 0.35} height={h * 0.9} fill={AMBER} opacity={0.12} stroke={AMBER} strokeWidth={4} rx={4} />
      {/* Windows — left building */}
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 2 }, (_, col) => (
          <rect key={`l${row}${col}`}
            x={w * 0.2 + col * w * 0.13} y={h * 0.22 + row * h * 0.17}
            width={w * 0.08} height={h * 0.08} rx={2}
            fill={AMBER} opacity={windowPulse * (0.6 + random(`w9l${row}${col}`) * 0.4)} />
        ))
      ).flat()}
      {/* Windows — right building */}
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 2 }, (_, col) => (
          <rect key={`r${row}${col}`}
            x={w * 0.55 + col * w * 0.13} y={h * 0.12 + row * h * 0.15}
            width={w * 0.08} height={h * 0.08} rx={2}
            fill={AMBER} opacity={windowPulse * (0.5 + random(`w9r${row}${col}`) * 0.5)} />
        ))
      ).flat()}
      {/* Solid core for blur resistance */}
      <circle cx={w * 0.5} cy={h * 0.5} r={12} fill={AMBER} opacity={0.6} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "2700K" + light bulb hero center
// Layout: Bulb hero centered spanning y=300-1000, text LEFT MÉDIANE (y=700-900)
// Content: TOP band=bulb top, MIDDLE band=bulb+text overlap, BOTTOM band=warm bar+lower-third
// Signature: HUD + red swoosh
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander — unique seeds
  const wX = noise2D("s9_1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s9_1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s9_1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — zoom-out reveal
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-DOWN — FIX10: blur <= 14
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 280;
  const eY = eP * 180;
  const eS = 1 + eP * 0.1;
  const eRot = eP * -1.5;
  const eB = eP * 14;

  // Screen shake on accent
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  // FIX11: BOUNDED camera drift — NO fl * N
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Bulb hero — visible from frame 0 at 60%
  const bulbOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bulbScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // FIX1: Bright accent text at frame 0 — "2700K" in CYAN
  const brightTextOp = interpolate(fl, [0, 3], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "lumière" setup — CharStagger
  const setupP = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "CHAUDE" accent — FIX8: 6*0.6*140=504<=840, FIX13: >=140
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // Red swoosh — top-left to bottom-right diagonal
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // Warm gradient bar below bulb
  const barP = sp(fl, 8, fps, SPRINGS.gentle);
  const barW = interpolate(barP, [0, 1], [0, 600]);

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="K" f={fl} s="g9_1" fs={500} x={-40} y={80} r={-5} c="rgba(204,136,51,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 400, top: 200, width: 500, height: 500, background: `radial-gradient(circle, ${AMBER}18 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Light bulb hero + Dots + Swoosh + warm bar + lower-third */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s9_1d" />
          {/* Red swoosh */}
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 -50 C 200 300, 400 700, 660 960 S 900 1500, 1200 1970" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* FIX15: Hero bulb — centered at viewport x=540 → CSS cx=660 */}
          <div style={{ transform: `scale(${bulbScale})`, transformOrigin: "660px 620px" }}>
            <LightBulbVisual fl={fl} size={700} cx={660} cy={620} opacity={bulbOp} />
          </div>
          {/* Warm gradient bar — below bulb, y≈1100 CSS (viewport y≈980) — fills BOTTOM band gap */}
          <div style={{ position: "absolute", left: 280, top: 1100, height: 6, width: barW, borderRadius: 3,
            background: `linear-gradient(90deg, ${AMBER}90, ${RED}60, transparent)` }} />
          <div style={{ position: "absolute", left: 280, top: 1120, fontFamily: inter, fontSize: 28, fontWeight: 400, color: `${AMBER}99` }}>
            chaude
          </div>
          {/* HUD bracket decorations — fills dead zone below warm bar */}
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", left: 260, top: 1170 }}>
            <path d="M 5 50 L 5 5 L 50 5" fill="none" stroke={`${HUD_GRAY}60`} strokeWidth={3} />
          </svg>
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", left: 840, top: 1100 }}>
            <path d="M 55 10 L 55 55 L 10 55" fill="none" stroke={`${HUD_GRAY}60`} strokeWidth={3} />
          </svg>
          {/* FIX12: Lower-third decorative filler */}
          <div style={{ position: "absolute", left: 248, top: 1520, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 600]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 248, top: 1560, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            color.temp / warm_spectrum
          </div>
          {/* Progress dots */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 248 + i * 24, top: 1600, width: 8, height: 8, borderRadius: "50%", backgroundColor: i === 0 ? CYAN : `${HUD_GRAY}50` }} />
          ))}
        </div>

        {/* Z3 — Text MÉDIANE (viewport y=700-900, CSS top=820-1020), left-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* FIX1: Bright "2700K" text at frame 0 — CYAN */}
          <div style={{ position: "absolute", top: 340, left: 248, right: 248, opacity: brightTextOp }}>
            <span style={{ fontFamily: inter, fontSize: 82, fontWeight: 900, color: CYAN,
              textShadow: `0 0 30px ${CYAN}60, 0 0 60px ${CYAN}30` }}>
              2700K
            </span>
          </div>
          {/* "lumière" setup — CharStagger */}
          <div style={{ position: "absolute", top: 820, left: 248, right: 248, transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              lumière
            </span>
          </div>
          {/* "CHAUDE" accent — FIX8: 6*0.6*140=504<=840, FIX13: >=140 */}
          <div style={{ position: "absolute", top: 880, left: 248, right: 248 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  chaude
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="bk9_1" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={AMBER} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — BUILD: "tu te CONCENTRES" + sun vs snowflake split
// Layout: Text CENTER HAUTE (y=300-400, CSS top=420-520), heroes split at y=400-800
// Content: TOP=text, MIDDLE=sun+snowflake, BOTTOM=comparison bar+lower-third
// Signature: cursors + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s9_2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s9_2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s9_2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-LEFT — FIX10: blur <= 14
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -260;
  const eY = eP * 230;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 1.5;
  const eB = eP * 14;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  // FIX11: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Sun hero — left side
  const sunP = sp(fl, 2, fps, SPRINGS.snappy);
  const sunOp = interpolate(sunP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const sunScale = interpolate(sunP, [0, 1], [0.5, 1]);

  // Snowflake hero — right side (staggered 3f)
  const snowP = sp(fl, 5, fps, SPRINGS.snappy);
  const snowOp = interpolate(snowP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const snowScale = interpolate(snowP, [0, 1], [0.5, 1]);

  // "tu te" SplitReveal
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "CONCENTRES" accent — FIX8: 10*0.6*140=840<=840 OK! FIX13: >=140
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Comparison gradient bar
  const compBarP = sp(fl, 6, fps, SPRINGS.gentle);
  const compBarW = interpolate(compBarP, [0, 1], [0, 500]);

  // Cursor icons — FIX7: opacity >= 0.25
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c9_2x${i}`) * 780,
    baseY: -100 - random(`c9_2y${i}`) * 200,
    size: 80 + random(`c9_2s${i}`) * 40,
    rot: -25 + random(`c9_2r${i}`) * 50,
    speed: 4 + random(`c9_2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="°K" f={fl} s="g9_2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 500, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Sun + Snowflake + Dots + Cursors + comparison bar + lower-third */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s9_2d" />
          {/* Sun hero — left side, viewport y=500 → CSS top≈620, x≈380 → CSS left≈380 */}
          <div style={{ transform: `scale(${sunScale})`, transformOrigin: "420px 720px" }}>
            <SunVisual fl={fl} size={320} cx={420} cy={720} opacity={sunOp} />
          </div>
          {/* Snowflake hero — right side, viewport y=500 → CSS top≈620, x≈700 → CSS left≈820 */}
          <div style={{ transform: `scale(${snowScale})`, transformOrigin: "900px 720px" }}>
            <SnowflakeVisual fl={fl} size={320} cx={900} cy={720} opacity={snowOp} />
          </div>
          {/* "VS" divider between icons */}
          <div style={{ position: "absolute", left: 620, top: 700, fontFamily: inter, fontSize: 36, fontWeight: 900, color: `${TX_LIGHT}40`, textAlign: "center", width: 80 }}>
            vs
          </div>
          {/* Comparison gradient bar — MIDDLE-BOTTOM zone */}
          <div style={{ position: "absolute", left: 410, top: 960, height: 8, width: compBarW, borderRadius: 4,
            background: `linear-gradient(90deg, ${AMBER}90, ${HUD_GRAY}40, ${CYAN}90)` }} />
          <div style={{ position: "absolute", left: 370, top: 980, fontFamily: jetbrains, fontSize: 16, color: `${AMBER}80` }}>warm</div>
          <div style={{ position: "absolute", left: 870, top: 980, fontFamily: jetbrains, fontSize: 16, color: `${CYAN}80` }}>cold</div>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx9_2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.25 + random(`co9_2${i}`) * 0.20} />;
          })}
          {/* FIX12: Lower-third filler */}
          <div style={{ position: "absolute", left: 248, top: 1520, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            perception.shift / warm_vs_cold
          </div>
          {/* Pill labels */}
          {["2700K", "6500K"].map((label, i) => (
            <div key={i} style={{ position: "absolute", left: 248 + i * 110, top: 1570, padding: "3px 12px", borderRadius: 12, border: `1px solid ${HUD_GRAY}50`, fontFamily: jetbrains, fontSize: 14, color: `${HUD_GRAY}70` }}>
              {label}
            </div>
          ))}
        </div>

        {/* Z3 — Text HAUTE (viewport y=300-400, CSS top=420-520), center-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "tu te" split reveal */}
          <div style={{ position: "absolute", top: 420, left: 248, right: 248, textAlign: "center", overflow: "hidden", height: 60 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>tu te</span>
            </div>
          </div>
          {/* "CONCENTRES" accent — FIX8: 10*0.6*140=840<=840 OK */}
          <div style={{ position: "absolute", top: 490, left: 248, right: 248, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.03em", textTransform: "lowercase" as const }}>
                  concentres
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="bk9_2" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PAYOFF: "le SAVENT." + palette inversion + circle mask + building
// Layout: Building inside circle mask, text RIGHT BASSE (y=1200-1400, CSS top=1320-1520)
// Content: TOP=dashed circle accent, MIDDLE=circle mask+building, BOTTOM=text+lower-third
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s9_3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s9_3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s9_3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene) — ITER-OH3: last residual 0.15
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  // FIX11: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY;
  const camR = wR;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion — ITER-OH2: interpolateColors
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — FIX4: fl=2
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // Typewriter inside circle
  const typeText1 = "design";
  const typeText2 = "lumière";
  const type1Start = INV_START + 6;
  const type2Start = INV_START + 12;
  const type1Elapsed = Math.max(0, fl - type1Start);
  const type2Elapsed = Math.max(0, fl - type2Start);
  const type1Chars = Math.min(Math.floor(type1Elapsed / 1.5), typeText1.length);
  const type2Chars = Math.min(Math.floor(type2Elapsed / 1.5), typeText2.length);

  // "SAVENT." accent — FIX8: 7*0.6*140=588<=840, FIX13: >=140
  const accentP = sp(fl, 18, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  // Dashed circle accent — decorative, above text
  const dashRotate = Math.sin(fl * 0.04) * 30;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="LUX" f={fl} s="g9_3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.10)" : "rgba(244,240,234,0.08)"} fontFamily={inter} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask + Building + Dots + dashed accent circle */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s9_3d" />
          {/* Circle mask portal — FIX15: centered viewport x=540 → CSS left=540-297+120=363 */}
          <div style={{
            position: "absolute", left: 363, top: 480, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Building icon inside circle — centered */}
            <div style={{ position: "absolute", left: 147, top: 50, transform: `rotate(${Math.sin(fl * 0.05) * 3}deg)`, transformOrigin: "center" }}>
              <BuildingVisual fl={fl} size={450} opacity={0.9} />
            </div>
            {/* Typed labels inside circle */}
            <div style={{ position: "absolute", left: 50, top: 520, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeText1.slice(0, type1Chars)}{type1Chars < typeText1.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            <div style={{ position: "absolute", right: 50, top: 520, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK, textAlign: "right" }}>
              {typeText2.slice(0, type2Chars)}{type2Chars < typeText2.length && type2Chars > 0 && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            {/* Small thermometer echo inside circle */}
            <svg width={30} height={50} viewBox="0 0 30 50" style={{ position: "absolute", left: 30, top: 30, opacity: 0.35 }}>
              <rect x={10} y={5} width={10} height={30} rx={5} fill="none" stroke={AMBER} strokeWidth={2} />
              <circle cx={15} cy={40} r={8} fill={AMBER} opacity={0.5} />
            </svg>
          </div>
          {/* Dashed circle accent — TOP band, decorative */}
          <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: "absolute", left: 560, top: 350, transform: `rotate(${dashRotate}deg)`, opacity: 0.2 }}>
            <circle cx={100} cy={100} r={90} fill="none" stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={2} strokeDasharray="12 8" />
          </svg>
          {/* FIX12: Lower-third filler */}
          <div style={{ position: "absolute", left: 248, top: 1620, width: interpolate(sp(fl, 4, fps, SPRINGS.gentle), [0, 1], [0, 500]), height: 2, backgroundColor: isLight ? `${TX_DARK}30` : `${AMBER}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", right: 248, top: 1660, fontFamily: jetbrains, fontSize: 16, color: isLight ? `${TX_DARK}60` : `${HUD_GRAY}70`, textAlign: "right" }}>
            architecture / perception.design
          </div>
        </div>

        {/* Z3 — Text BASSE (viewport y=1200-1400, CSS top=1320-1520), right-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "les architectes" setup */}
          <div style={{ position: "absolute", top: 1320, left: 248, right: 248, textAlign: "right" }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: txtColor, opacity: interpolate(accentP, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }) }}>
              les architectes le
            </span>
          </div>
          {/* "SAVENT." accent — FIX8: 7*0.6*140=588<=840, FIX13: >=140 */}
          <div style={{ position: "absolute", top: 1380, left: 248, right: 248, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "right center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: isLight ? AMBER : txtColor,
                  textShadow: isLight ? `0 0 40px ${AMBER}40` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  savent.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="bk9_3" />
        </div>
      </div>

      <HudLayer frame={fl} light={isLight} />
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={isLight ? 0.3 : 0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const OutreachHudIter9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: parent bg syncs with S3 inversion
  const INV_GLOBAL = 95 + 8;
  const mainBg = frame >= INV_GLOBAL
    ? interpolateColors(frame, [INV_GLOBAL, INV_GLOBAL + 12], [BG_DARK, BG_LIGHT])
    : BG_DARK;

  return (
    <AbsoluteFill style={{ backgroundColor: mainBg }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
