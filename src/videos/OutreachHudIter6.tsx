/**
 * OutreachHudIter6 — "Le sommeil profond restructure ta mémoire"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080x1920 vertical
 *
 * Subject: sleep/memory/brain restructuring
 * Recognizable shapes: crescent moon, brain outline, key icon
 *
 * ALL ITER FIXES APPLIED:
 *  - FIX1: Frame 0 BRIGHT text (fontSize>=80, opacity 0.8+, accent color)
 *  - FIX2: 10% margins (left>=120, right>=120, top>=200, bottom<1720)
 *  - FIX3: No TextScramble — CharStagger, SplitReveal, Typewriter only
 *  - FIX4: Scene exit before enter — max 1-2 frame overlap. S3 circle mask fl=2
 *  - FIX5: SVG solid cores >=10px radius, strokes >=4px
 *  - FIX6: Ghost text opacity 0.08
 *  - FIX7: Cursor opacity >=0.25
 *  - FIX8: Headline overflow: fontSize*0.6*charCount <= 840px
 *  - FIX9: Recognizable SVG shapes (moon, brain, key)
 *  - FIX10: Scene exit blur <= 15px
 *  - ITER-OH4: S1 enterOp=1, parent bg sync
 *  - ITER-OH3: camera max 1.15/3px, last residual 0.15
 *  - ITER-OH2: interpolateColors
 *  - ITER-OH1: HUD >=3px, cursors 80-120px
 *
 * Signature: S1=HUD+bokeh, S2=swoosh+cursors, S3=inversion+circleMask+HUD
 * Layouts: S1=center HAUTE, S2=left MEDIANE, S3=center BASSE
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
        SLEEP / MEM / REM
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

// ─── CRESCENT MOON SVG ─────────────────────────────────────────────────────
const MoonVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const glow = 0.3 + Math.sin(fl * 0.06) * 0.1;
  const starPulse = 0.5 + Math.sin(fl * 0.1) * 0.3;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity }}>
      <defs>
        <radialGradient id="moonGlow6">
          <stop offset="0%" stopColor={CYAN} stopOpacity={glow} />
          <stop offset="50%" stopColor={CYAN} stopOpacity={glow * 0.3} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={r} cy={r} r={r * 0.9} fill="url(#moonGlow6)" />
      {/* Crescent moon — main circle minus inner circle offset */}
      <circle cx={r} cy={r} r={r * 0.45} fill={CYAN} opacity={0.6} />
      <circle cx={r + r * 0.2} cy={r - r * 0.1} r={r * 0.35} fill={BG_DARK} />
      {/* Solid core for blur resistance (>=10px radius) */}
      <circle cx={r - r * 0.08} cy={r + r * 0.05} r={14} fill={CYAN} opacity={0.9} />
      {/* Small stars around moon */}
      {[
        [r * 0.25, r * 0.3, 4], [r * 1.6, r * 0.5, 3], [r * 1.5, r * 1.5, 5],
        [r * 0.3, r * 1.6, 3], [r * 1.7, r * 0.2, 2.5],
      ].map(([sx, sy, sr], i) => (
        <circle key={i} cx={sx} cy={sy} r={sr} fill="#ffffff" opacity={starPulse * (0.4 + i * 0.1)} />
      ))}
      {/* Zzz text */}
      <text x={r * 1.4} y={r * 0.35} fontSize={28} fill={CYAN} opacity={0.4 + Math.sin(fl * 0.15) * 0.2}
        fontFamily={jetbrains} fontWeight={400}>
        z
      </text>
      <text x={r * 1.55} y={r * 0.2} fontSize={22} fill={CYAN} opacity={0.3 + Math.sin(fl * 0.15 + 0.5) * 0.15}
        fontFamily={jetbrains} fontWeight={400}>
        z
      </text>
    </svg>
  );
};

// ─── BRAIN OUTLINE SVG ─────────────────────────────────────────────────────
const BrainVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const pulse = 1 + Math.sin(fl * 0.08) * 0.015;
  const arrowRot = fl * 3;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity, transform: `scale(${pulse})`, transformOrigin: "center" }}>
      <defs>
        <radialGradient id="brainGlow6">
          <stop offset="0%" stopColor={RED} stopOpacity={0.2} />
          <stop offset="100%" stopColor={RED} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow */}
      <circle cx={r} cy={r} r={r * 0.8} fill="url(#brainGlow6)" />
      {/* Brain outline — simplified recognizable shape */}
      {/* Left hemisphere */}
      <path d={`M ${r} ${r * 0.3} C ${r * 0.4} ${r * 0.3}, ${r * 0.2} ${r * 0.6}, ${r * 0.25} ${r * 0.9}
        C ${r * 0.15} ${r * 1.1}, ${r * 0.3} ${r * 1.4}, ${r * 0.45} ${r * 1.5}
        C ${r * 0.6} ${r * 1.6}, ${r * 0.85} ${r * 1.65}, ${r} ${r * 1.6}`}
        fill="none" stroke={RED} strokeWidth={5} opacity={0.7} strokeLinecap="round" />
      {/* Right hemisphere */}
      <path d={`M ${r} ${r * 0.3} C ${r * 1.6} ${r * 0.3}, ${r * 1.8} ${r * 0.6}, ${r * 1.75} ${r * 0.9}
        C ${r * 1.85} ${r * 1.1}, ${r * 1.7} ${r * 1.4}, ${r * 1.55} ${r * 1.5}
        C ${r * 1.4} ${r * 1.6}, ${r * 1.15} ${r * 1.65}, ${r} ${r * 1.6}`}
        fill="none" stroke={RED} strokeWidth={5} opacity={0.7} strokeLinecap="round" />
      {/* Center dividing line */}
      <line x1={r} y1={r * 0.35} x2={r} y2={r * 1.55} stroke={RED} strokeWidth={3} opacity={0.3} />
      {/* Wrinkle lines on left */}
      <path d={`M ${r * 0.35} ${r * 0.7} Q ${r * 0.55} ${r * 0.65}, ${r * 0.7} ${r * 0.75}`}
        fill="none" stroke={RED} strokeWidth={3} opacity={0.35} />
      <path d={`M ${r * 0.3} ${r * 1.0} Q ${r * 0.5} ${r * 0.95}, ${r * 0.65} ${r * 1.05}`}
        fill="none" stroke={RED} strokeWidth={3} opacity={0.35} />
      {/* Wrinkle lines on right */}
      <path d={`M ${r * 1.65} ${r * 0.7} Q ${r * 1.45} ${r * 0.65}, ${r * 1.3} ${r * 0.75}`}
        fill="none" stroke={RED} strokeWidth={3} opacity={0.35} />
      <path d={`M ${r * 1.7} ${r * 1.0} Q ${r * 1.5} ${r * 0.95}, ${r * 1.35} ${r * 1.05}`}
        fill="none" stroke={RED} strokeWidth={3} opacity={0.35} />
      {/* Solid core for blur resistance */}
      <circle cx={r} cy={r * 0.95} r={12} fill={RED} opacity={0.6} />
      {/* Replay arrows — circular arrow around brain */}
      <g transform={`rotate(${arrowRot} ${r} ${r * 0.95})`} opacity={0.4}>
        <path d={`M ${r + r * 0.6} ${r * 0.95} A ${r * 0.6} ${r * 0.6} 0 1 1 ${r + r * 0.55} ${r * 0.7}`}
          fill="none" stroke={CYAN} strokeWidth={4} strokeLinecap="round" />
        <polygon points={`${r + r * 0.55},${r * 0.6} ${r + r * 0.55},${r * 0.8} ${r + r * 0.7},${r * 0.7}`}
          fill={CYAN} opacity={0.6} />
      </g>
    </svg>
  );
};

// ─── KEY ICON SVG ──────────────────────────────────────────────────────────
const KeyVisual: React.FC<{ fl: number; size: number; opacity: number }> = ({ fl, size, opacity }) => {
  const wiggle = Math.sin(fl * 0.12) * 3;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ opacity }}>
      {/* Key head (circle) */}
      <circle cx={45} cy={40} r={22} fill="none" stroke={AMBER} strokeWidth={5} opacity={0.8} />
      <circle cx={45} cy={40} r={12} fill={AMBER} opacity={0.5} />
      {/* Key shaft */}
      <line x1={67} y1={40} x2={105} y2={40} stroke={AMBER} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      {/* Key teeth */}
      <line x1={90} y1={40} x2={90} y2={55} stroke={AMBER} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      <line x1={100} y1={40} x2={100} y2={50} stroke={AMBER} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      {/* Glow on key head */}
      <circle cx={45} cy={40} r={30} fill={AMBER} opacity={0.1 + Math.sin(fl * 0.1) * 0.05} />
      {/* Small lock icon */}
      <g transform={`translate(${45 + wiggle}, 75)`} opacity={0.5}>
        <rect x={-8} y={0} width={16} height={14} rx={2} fill={AMBER} opacity={0.6} />
        <path d="M -5 0 L -5 -5 A 5 5 0 0 1 5 -5 L 5 0" fill="none" stroke={AMBER} strokeWidth={3} />
      </g>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "chaque NUIT" + crescent moon center
// Layout: Center-aligned, HAUTE zone (y=300-500)
// Signature: HUD + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander — unique seeds for this scene
  const wX = noise2D("s6_1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s6_1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s6_1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — zoom-out reveal
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit LEFT-UP (different direction)
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -280;
  const eY = eP * -180;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 1.5;
  const eB = eP * 14; // FIX10: exit blur <=15

  // Screen shake on accent
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  // Compose camera — ITER-OH3: max 1.15/3px
  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Moon hero — visible from frame 0 at 60%
  const moonOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const moonScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // FIX1: Bright accent text at frame 0
  const brightTextOp = interpolate(fl, [0, 3], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "chaque" setup — CharStagger
  const setupP = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "NUIT" accent — scale explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="Z" f={fl} s="g6_1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 250, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Moon hero + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s6_1d" />
          <div style={{ transform: `scale(${moonScale})`, transformOrigin: "540px 420px" }}>
            <MoonVisual fl={fl} size={400} cx={540} cy={420} opacity={moonOp} />
          </div>
          {/* Lower-third filler — thin progress line */}
          <div style={{ position: "absolute", left: 120, top: 1500, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 840]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 120, top: 1550, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            phase.REM / deep_sleep
          </div>
        </div>

        {/* Z3 — Text HAUTE (y=300-500), center-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* FIX1: Bright accent text at frame 0 */}
          <div style={{ position: "absolute", top: 300, left: 120, right: 120, textAlign: "center", opacity: brightTextOp }}>
            <span style={{ fontFamily: inter, fontSize: 82, fontWeight: 900, color: CYAN,
              textShadow: `0 0 30px ${CYAN}60, 0 0 60px ${CYAN}30` }}>
              chaque nuit
            </span>
          </div>
          {/* "chaque" subtitle */}
          <div style={{ position: "absolute", top: 400, left: 120, right: 120, textAlign: "center", transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              chaque
            </span>
          </div>
          {/* "NUIT" accent — FIX8: 4 chars * 0.6 * 130 = 312 <= 840 OK */}
          <div style={{ position: "absolute", top: 450, left: 120, right: 120, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 130, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "uppercase" as const }}>
                  NUIT
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="bk6_1" />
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
// SCENE 2 — BUILD: "ton cerveau REJOUE" + brain outline + swoosh
// Layout: Left-aligned, MEDIANE zone (y=800-1000)
// Signature: swoosh + cursor icons
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s6_2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s6_2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s6_2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-RIGHT — FIX10: blur <= 15
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 260;
  const eY = eP * 230;
  const eS = 1 + eP * 0.1;
  const eRot = eP * -1.5;
  const eB = eP * 14;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red swoosh — top-left to bottom-right diagonal
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // Brain hero
  const brainP = sp(fl, 2, fps, SPRINGS.snappy);
  const brainOp = interpolate(brainP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const brainScale = interpolate(brainP, [0, 1], [0.5, 1]);

  // "ton cerveau" SplitReveal
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "REJOUE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Cursor icons — ITER-OH1: 80-120px, opacity >= 0.25
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c6_2x${i}`) * 780,
    baseY: -100 - random(`c6_2y${i}`) * 200,
    size: 80 + random(`c6_2s${i}`) * 40,
    rot: -25 + random(`c6_2r${i}`) * 50,
    speed: 4 + random(`c6_2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="REM" f={fl} s="g6_2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 500, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Swoosh + Brain + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s6_2d" />
          {/* Red swoosh */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 -50 C 200 300, 400 700, 540 960 S 800 1500, 1130 1970" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* Brain hero — right-center area */}
          <div style={{ transform: `scale(${brainScale})`, transformOrigin: "640px 550px" }}>
            <BrainVisual fl={fl} size={500} cx={640} cy={550} opacity={brainOp} />
          </div>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx6_2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.25 + random(`co6_2${i}`) * 0.1} />;
          })}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 120, top: 1450, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            cortex.replay / memory.consolidation
          </div>
        </div>

        {/* Z3 — Text MEDIANE (y=800-1000), left-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "ton cerveau" split reveal */}
          <div style={{ position: "absolute", top: 820, left: 120, right: 120, overflow: "hidden", height: 60 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>ton cerveau</span>
            </div>
          </div>
          {/* "REJOUE" accent — FIX8: 6 chars * 0.6 * 120 = 432 <= 840 OK */}
          <div style={{ position: "absolute", top: 880, left: 120, right: 120 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 120, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "uppercase" as const }}>
                  REJOUE
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="bk6_2" />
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
// SCENE 3 — PAYOFF: "pour ANCRER." + palette inversion + circle mask + key
// Layout: Center-aligned, BASSE zone (y=1300-1500)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s6_3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s6_3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s6_3cr", fl * 0.008, 0.2) * 0.35;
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

  const camX = wX + fl * 0.3;
  const camY = wY + fl * 0.15 + openY;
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

  // "mémoire" + "ancrage" Typewriter inside circle
  const typeText1 = "memoire";
  const typeText2 = "ancrage";
  const type1Start = INV_START + 6;
  const type2Start = INV_START + 12;
  const type1Elapsed = Math.max(0, fl - type1Start);
  const type2Elapsed = Math.max(0, fl - type2Start);
  const type1Chars = Math.min(Math.floor(type1Elapsed / 1.5), typeText1.length);
  const type2Chars = Math.min(Math.floor(type2Elapsed / 1.5), typeText2.length);

  // "ANCRER." accent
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
          <Ghost t="REM" f={fl} s="g6_3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.05)"} fontFamily={inter} />
        </div>

        {/* Z1 — Grid */}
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

        {/* Z2 — Circle mask + Key icon + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s6_3d" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 297, top: 400, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Key icon inside circle — centered */}
            <div style={{ position: "absolute", left: 237, top: 200, transform: `rotate(${Math.sin(fl * 0.08) * 8}deg)`, transformOrigin: "center" }}>
              <KeyVisual fl={fl} size={120} opacity={0.9} />
            </div>
            {/* Typed labels inside circle */}
            <div style={{ position: "absolute", left: 50, top: 480, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeText1.slice(0, type1Chars)}{type1Chars < typeText1.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            <div style={{ position: "absolute", right: 50, top: 480, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK, textAlign: "right" }}>
              {typeText2.slice(0, type2Chars)}{type2Chars < typeText2.length && type2Chars > 0 && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            {/* Small moon echo inside circle for thematic continuity */}
            <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 30, top: 30, opacity: 0.3 }}>
              <circle cx={20} cy={20} r={12} fill={CYAN} opacity={0.5} />
              <circle cx={25} cy={17} r={9} fill={isLight ? BG_DARK : BG_LIGHT} />
            </svg>
          </div>
        </div>

        {/* Z3 — Text BASSE (y=1300-1500), center */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "pour" setup */}
          <div style={{ position: "absolute", top: 1300, left: 120, right: 120, textAlign: "center" }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: txtColor, opacity: interpolate(accentP, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }) }}>
              pour
            </span>
          </div>
          {/* "ANCRER." accent — FIX8: 7 chars * 0.6 * 110 = 462 <= 840 OK */}
          <div style={{ position: "absolute", top: 1360, left: 120, right: 120, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 110, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${RED}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  ancrer.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="bk6_3" />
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
export const OutreachHudIter6: React.FC = () => {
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
