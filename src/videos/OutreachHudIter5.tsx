/**
 * OutreachHudIter5 — "La soie d'araignée est cinq fois plus résistante"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 * ITERATION 5/5 (FINAL)
 *
 * ALL ITER LEARNINGS APPLIED:
 *  - ITER-OH5: headline overflow check (fontSize * 0.6 * charCount <= 880)
 *  - ITER-OH4: S1 enterOp=1, parent bg sync via interpolateColors
 *  - ITER-OH3: camera open scale max 1.12, blur 3px, last frame residual 0.15
 *  - ITER-OH2: interpolateColors text sync during palette inversion
 *  - ITER-OH1: HUD strokes >=3px, cursors 80-120px
 *  - Frame 0 BRIGHT visible content at 0.8+ opacity
 *  - Left margin >=180px, right margin >=160px
 *  - No TextScramble — CharStagger (S1), SplitReveal (S2), Typewriter (S3)
 *  - Scene exit BEFORE next scene enter — max 1-2 frame overlap
 *  - SVG solid cores >=8-10px radius, stroke widths >=2.5px
 *  - Lower-third filler at y=1400-1700
 *  - Ghost text opacity 0.06+, cursor opacity >=0.25
 *  - Circle mask expand from fl=2
 *
 * Layouts (UNIQUE from iter1-4):
 *  S1: right-aligned MEDIANE (y=800-1000) — spider silk web SVG + swoosh + HUD
 *  S2: left-aligned BASSE (y=1200-1400) — silk vs steel bar + cursors + bokeh
 *  S3: center-aligned HAUTE (y=400-600) — leaf icon circle mask + palette inversion
 *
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
        SILK-5x / bio.ok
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

// ─── SPIDER SILK WEB SVG ───────────────────────────────────────────────────
const SilkWebVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const drawP = interpolate(fl, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strandCount = 8;
  const ringCount = 4;
  const pulse = 1 + Math.sin(fl * 0.06) * 0.02;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity }}>
      <defs>
        <radialGradient id="silkGlow5">
          <stop offset="0%" stopColor={CYAN} stopOpacity={0.25} />
          <stop offset="60%" stopColor={CYAN} stopOpacity={0.08} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Background glow */}
      <circle cx={r} cy={r} r={r * 0.85} fill="url(#silkGlow5)" />
      {/* Radial strands — bezier curves from center outward */}
      {Array.from({ length: strandCount }, (_, i) => {
        const angle = (i / strandCount) * Math.PI * 2;
        const endX = r + Math.cos(angle) * r * 0.9 * pulse;
        const endY = r + Math.sin(angle) * r * 0.9 * pulse;
        const cpX = r + Math.cos(angle + 0.15) * r * 0.5;
        const cpY = r + Math.sin(angle - 0.1) * r * 0.5;
        const len = 600;
        const dashOff = len * (1 - drawP);
        return (
          <path key={`s${i}`}
            d={`M ${r} ${r} Q ${cpX} ${cpY} ${endX} ${endY}`}
            fill="none" stroke={CYAN} strokeWidth={2.5} strokeLinecap="round"
            strokeDasharray={len} strokeDashoffset={dashOff}
            opacity={0.6 + Math.sin(fl * 0.03 + i) * 0.1} />
        );
      })}
      {/* Concentric ring connections (spiral web) */}
      {Array.from({ length: ringCount }, (_, ri) => {
        const ringR = r * 0.25 * (ri + 1) * pulse;
        const ringDrawP = interpolate(fl, [4 + ri * 3, 14 + ri * 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const circumference = 2 * Math.PI * ringR;
        const ringDashOff = circumference * (1 - ringDrawP);
        return (
          <circle key={`r${ri}`}
            cx={r} cy={r} r={ringR}
            fill="none" stroke={CYAN} strokeWidth={1.5}
            strokeDasharray={circumference} strokeDashoffset={ringDashOff}
            opacity={0.2 + ri * 0.05}
            transform={`rotate(${fl * 0.3 + ri * 15} ${r} ${r})`} />
        );
      })}
      {/* Center node — solid core */}
      <circle cx={r} cy={r} r={12} fill={CYAN} opacity={0.7} />
      <circle cx={r} cy={r} r={7} fill="#ffffff" opacity={0.9} />
      {/* Intersection nodes on strands */}
      {Array.from({ length: strandCount }, (_, i) => {
        const angle = (i / strandCount) * Math.PI * 2;
        const nodeR = r * 0.45 * pulse;
        const nx = r + Math.cos(angle) * nodeR;
        const ny = r + Math.sin(angle) * nodeR;
        const nodeOp = interpolate(fl, [6 + i, 10 + i], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <g key={`n${i}`}>
            <circle cx={nx} cy={ny} r={4} fill={CYAN} opacity={nodeOp * 0.4} />
            <circle cx={nx} cy={ny} r={2} fill="#ffffff" opacity={nodeOp * 0.9} />
          </g>
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "5× plus RÉSISTANTE" + spider web SVG RIGHT-ALIGNED MÉDIANE
// Signature: swoosh + HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Camera wander — unique seeds for iter5 S1
  const wX = noise2D("i5s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("i5s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i5s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open from LEFT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-UP
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 300; const eY = eP * -180; const eS = 1 + eP * 0.12; const eRot = eP * -1.5; const eB = eP * 18;

  // Screen shake at impact
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: Scene 1 always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Spider web hero — visible from frame 0 at 0.8 (ITER FIX: bright f0)
  const webOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const webScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.75, 1]);

  // "5× plus" setup text — CharStagger (right-aligned)
  const setupP = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "RÉSISTANTE" accent — 10 chars * 0.6 * 88 = 528px < 880px OK
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // Red swoosh — draw-on from bottom-right to top-left
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="5×" f={fl} s="i5g1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 400, top: 350, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Spider web hero + Dots + Swoosh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="i5s1d" />
          {/* Spider silk web — center of frame */}
          <div style={{ transform: `scale(${webScale})`, transformOrigin: "540px 500px" }}>
            <SilkWebVisual fl={fl} size={550} cx={540} cy={480} opacity={webOp} />
          </div>
          {/* Red swoosh — top-left to bottom-right diagonal */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 -50 C 200 400, 400 800, 540 960 S 800 1400, 1130 1970" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.6} />
          </svg>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 720]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 180, top: 1560, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            material.silk / tensile: 1.75GPa
          </div>
        </div>

        {/* Z3 — Text RIGHT-ALIGNED MÉDIANE (y=800-1000) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "5× plus" setup */}
          <div style={{ position: "absolute", top: 800, left: 100, right: 160, textAlign: "right", transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb`, letterSpacing: "0em" }}>
              5× plus
            </span>
          </div>
          {/* "RÉSISTANTE" accent — right-aligned */}
          <div style={{ position: "absolute", top: 860, left: 100, right: 160, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "right center",
                display: "inline-block", width: "100%" }}>
                <span style={{ fontFamily: inter, fontSize: 88, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  résistante
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="i5bk1" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={CYAN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — BUILD: "BIODÉGRADABLE" + silk vs steel bar comparison
// Layout: LEFT-ALIGNED BASSE (y=1200-1400)
// Signature: cursor icons + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("i5s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("i5s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i5s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-LEFT
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -250; const eY = eP * 280; const eS = 1 + eP * 0.1; const eRot = eP * 1.5; const eB = eP * 20;

  // Screen shake at impact
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Strength comparison bars
  const barP = sp(fl, 3, fps, { stiffness: 80, damping: 16, mass: 1.2 });
  const steelBarH = interpolate(barP, [0, 1], [0, 120]);
  const silkBarH = interpolate(barP, [0, 1], [0, 600]);

  // "×5" multiplier pop
  const multP = sp(fl, 10, fps, SPRINGS.elastic);
  const multScale = interpolate(multP, [0, 1], [3, 1]);
  const multOp = interpolate(multP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });

  // "elle est" setup — SplitReveal
  const splitP = sp(fl, 4, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "BIODÉGRADABLE" accent — 14 chars * 0.6 * 62 = 521px < 880px OK
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Cursor rain
  const cursors = Array.from({ length: 5 }, (_, i) => ({
    baseX: 100 + random(`i5c2x${i}`) * 880,
    baseY: -100 - random(`i5c2y${i}`) * 200,
    size: 80 + random(`i5c2s${i}`) * 40,
    rot: -25 + random(`i5c2r${i}`) * 50,
    speed: 4 + random(`i5c2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="BIO" f={fl} s="i5g2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 400, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Bar comparison + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="i5s2d" />
          {/* Strength comparison: silk vs steel bars — positioned center-right */}
          <svg width={500} height={700} viewBox="0 0 500 700" style={{ position: "absolute", left: 480, top: 300 }}>
            {/* Steel bar — short gray */}
            <rect x={80} y={700 - steelBarH} width={120} height={steelBarH} fill={HUD_GRAY} opacity={0.6} rx={4} />
            <text x={140} y={690} textAnchor="middle" fontSize={20} fill={`${TX_LIGHT}99`} fontFamily={jetbrains}>acier</text>
            <text x={140} y={700 - steelBarH - 15} textAnchor="middle" fontSize={22} fill={`${TX_LIGHT}cc`} fontFamily={inter} fontWeight={900}>1×</text>
            {/* Silk bar — tall cyan */}
            <rect x={280} y={700 - silkBarH} width={120} height={silkBarH} fill={CYAN} opacity={0.7} rx={4} />
            <text x={340} y={690} textAnchor="middle" fontSize={20} fill={`${TX_LIGHT}99`} fontFamily={jetbrains}>soie</text>
            {/* ×5 multiplier */}
            <g style={{ opacity: multOp }} transform={`translate(340, ${700 - silkBarH - 30}) scale(${multScale})`}>
              <text x={0} y={0} textAnchor="middle" fontSize={36} fill={CYAN} fontFamily={inter} fontWeight={900}>×5</text>
            </g>
          </svg>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`i5cx2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.25 + random(`i5co2${i}`) * 0.12} />;
          })}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1500, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            biodegrade.rate: 100% / synthetic: 0%
          </div>
        </div>

        {/* Z3 — Text LEFT-ALIGNED BASSE (y=1200-1400) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "elle est" split reveal */}
          <div style={{ position: "absolute", top: 1200, left: 180, right: 160, overflow: "hidden", height: 65 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb` }}>elle est</span>
            </div>
          </div>
          {/* "BIODÉGRADABLE" accent */}
          <div style={{ position: "absolute", top: 1270, left: 180, right: 160 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 62, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  biodégradable
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="i5bk2" />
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
// SCENE 3 — PAYOFF: "bat TOUT." + palette inversion + leaf circle mask
// Layout: CENTER HAUTE (y=400-600)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("i5s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("i5s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i5s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene) — ITER-OH3: residual 0.15
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  const camX = wX + fl * 0.3;
  const camY = wY + fl * 0.15 + openY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion — ITER-OH2: interpolateColors sync
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — starts at fl=2 (ITER FIX: not fl=8)
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // Leaf/nature icon inside circle — Typewriter labels
  const typeText = "bat tout.";
  const typeStart = INV_START + 8;
  const typeElapsed = Math.max(0, fl - typeStart);
  const typeChars = Math.min(Math.floor(typeElapsed / 1.5), typeText.length);

  // "bat TOUT." accent — 4 chars * 0.6 * 160 = 384px < 880px OK
  const accentP = sp(fl, 18, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="♻" f={fl} s="i5g3" fs={450} x={-30} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.05)"} fontFamily={inter} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask portal + leaf icon */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="i5s3d" />
          {/* Circle mask portal — positioned at center, y=700-1300 */}
          <div style={{
            position: "absolute", left: 540 - 297, top: 700, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Leaf / nature icon inside circle */}
            <svg width={594} height={594} viewBox="0 0 594 594" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <radialGradient id="leafGlow5">
                  <stop offset="0%" stopColor="#22cc66" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#22cc66" stopOpacity={0} />
                </radialGradient>
              </defs>
              {/* Leaf glow */}
              <circle cx={297} cy={260} r={180} fill="url(#leafGlow5)" />
              {/* Leaf shape — curved path */}
              <path d={`M 297 140 C 340 180, 420 220, 430 300 C 440 380, 380 420, 297 440 C 214 420, 154 380, 164 300 C 174 220, 254 180, 297 140 Z`}
                fill="none" stroke="#44dd88" strokeWidth={3.5} opacity={0.7} />
              {/* Leaf vein center */}
              <line x1={297} y1={160} x2={297} y2={420} stroke="#44dd88" strokeWidth={2.5} opacity={0.5} />
              {/* Leaf veins — side branches */}
              {[-1, 1].map((dir) =>
                [0, 1, 2].map((j) => {
                  const sy = 220 + j * 60;
                  const ex = 297 + dir * (60 - j * 10);
                  const ey = sy - 20 + j * 5;
                  return <line key={`v${dir}${j}`} x1={297} y1={sy} x2={ex} y2={ey} stroke="#44dd88" strokeWidth={2} opacity={0.35} />;
                })
              )}
              {/* Center node */}
              <circle cx={297} cy={290} r={10} fill="#44dd88" opacity={0.7} />
              <circle cx={297} cy={290} r={5} fill="#ffffff" opacity={0.9} />
              {/* "nature" label */}
              <text x={297} y={480} textAnchor="middle" fontSize={22} fill={isLight ? BG_LIGHT : BG_DARK} fontFamily={jetbrains} opacity={0.8}>
                ingénierie naturelle
              </text>
            </svg>
            {/* Typed text inside circle */}
            <div style={{ position: "absolute", left: 50, top: 520, fontFamily: jetbrains, fontSize: 18, color: isLight ? `${BG_LIGHT}cc` : `${BG_DARK}cc` }}>
              {typeText.slice(0, typeChars)}{typeChars < typeText.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
          </div>
        </div>

        {/* Z3 — Text CENTER HAUTE (y=400-600) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 440, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${RED}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  bat tout.
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1450, fontFamily: jetbrains, fontSize: 16, color: isLight ? `${TX_DARK}50` : `${HUD_GRAY}70` }}>
            verdict: nature.engineering {">"} synthetic
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="i5bk3" />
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
export const OutreachHudIter5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: parent bg syncs to cream when S3 inverts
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
