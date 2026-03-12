import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";

// ─── Shared design system ───────────────────────────────────────────────
import {
  inter, playfairIt,
  DARK, LIGHT, ACCENT, WHITE, TX_DARK, SUBTLE,
  FONT, SPACE,
  eOut, eOutBack, eAccel,
  sp,
} from "../lib/design";

import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";

// ═════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK (DARK) : COMPTEUR CIRCULAIRE + "90%"
// Layout: Composition radiale — cercle central, texte orbitant
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 36;
  if (frame > END) return null;
  const fl = frame;

  // Camera — zoom-out reveal
  const wX = noise2D("c1x", fl * 0.015, 0) * 12;
  const wY = noise2D("c1y", fl * 0.012, 0.5) * 8;
  const wR = noise2D("c1r", fl * 0.01, 0.3) * 0.5;
  const wZ = 1 + Math.sin(fl * 0.06) * 0.004;
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.6, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-150, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [15, 3, 0], { extrapolateRight: "clamp" });
  // Exit RIGHT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 600; const eY = eP * -400; const eS = 1 + eP * 0.3; const eRot = eP * 3; const eB = eP * 25;
  // Shake on 90%
  const skD = Math.max(0, 1 - (fl - 7) / 10);
  const skX = fl >= 7 ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= 7 ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.6 + openX + eX + skX;
  const camY = wY + fl * 0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Chromatic on exit
  const exitChroma = interpolate(eP, [0, 0.5, 1], [0, 0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── ARC COUNTER ──
  const arcProg = sp(fl, 0, fps, { stiffness: 40, damping: 18, mass: 1.2 });
  const arcAngle = interpolate(arcProg, [0, 1], [0, 324], { extrapolateRight: "clamp" });
  const cx = 540; const cy = 780; const r = 180;
  const arcEndX = cx + r * Math.cos(((arcAngle - 90) * Math.PI) / 180);
  const arcEndY = cy + r * Math.sin(((arcAngle - 90) * Math.PI) / 180);
  const largeArc = arcAngle > 180 ? 1 : 0;
  const arcD = arcAngle > 0.1 ? `M ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${arcEndX} ${arcEndY}` : "";
  const arcPulse = fl > 20 ? 1 + Math.sin((fl - 20) * 0.5) * 0.025 : 1;

  // Glow pulsation
  const glowPulse = 0.3 + Math.sin(fl * 0.06) * 0.1;

  // ── "90%" scale-explode ──
  const t2 = sp(fl, 6, fps, { stiffness: 300, damping: 10, mass: 1.3 });
  const t2s = interpolate(t2, [0, 1], [4, 1], { extrapolateRight: "clamp" });
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const t2rot = interpolate(t2, [0, 1], [-8, 0], { extrapolateRight: "clamp" });
  const t2col = interpolate(fl, [8, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  // Text shadow glow for accent word
  const accentGlow = t2col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // ── "L'erreur que" fade-down ──
  const t1 = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // ── "des acheteurs" fade-up ──
  const t3 = sp(fl, 11, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t3y = interpolate(t3, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // ── "FONT" slam-up (impact) ──
  const t4 = sp(fl, 15, fps, { stiffness: 280, damping: 12, mass: 1.1 });
  const t4y = interpolate(t4, [0, 1], [300, 0], { extrapolateRight: "clamp", easing: eOut });
  const t4s = interpolate(t4, [0, 1], [1.4, 1], { extrapolateRight: "clamp" });
  const t4op = interpolate(t4, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });
  const t4bl = interpolate(t4, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });

  // ── Eye-warning icon ──
  const iconP = sp(fl, 1, fps, { stiffness: 45, damping: 16, mass: 1.2 });
  const iconDraw = interpolate(iconP, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });
  const iconScale = interpolate(iconP, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const iconRot = interpolate(iconP, [0, 1], [-15, 0], { extrapolateRight: "clamp", easing: eOutBack });

  // Lines
  const ln1 = sp(fl, 1, fps, { stiffness: 40, damping: 18, mass: 1 });
  const ln2 = sp(fl, 12, fps, { stiffness: 35, damping: 18, mass: 1 });

  // Expanding ring on 90%
  const ringP = sp(fl, 7, fps, { stiffness: 30, damping: 20, mass: 1 });
  const ringOp = interpolate(ringP, [0.1, 0.6, 1], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Light leak on enter
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="90%" f={fl} s="g1" fs={500} x={-80} y={100} r={-5} />
          <div style={{ position: "absolute", left: cx - 450, top: cy - 450, width: 900, height: 900, background: `radial-gradient(circle, ${ACCENT}${Math.round(glowPulse * 255).toString(16).padStart(2, "0")} 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid & decorative lines */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          {/* Subtle grid */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <svg width={1200} height={2040} style={{ position: "absolute", inset: -60, pointerEvents: "none" }}>
            <line x1={0} y1={460} x2={380} y2={460} stroke={ACCENT} strokeWidth={1.5} strokeDasharray={380} strokeDashoffset={380 * (1 - ln1)} strokeLinecap="round" opacity={0.2} />
            <line x1={700} y1={1060} x2={1080} y2={1060} stroke={SUBTLE} strokeWidth={1} strokeDasharray={380} strokeDashoffset={380 * (1 - ln2)} strokeLinecap="round" opacity={0.15} />
          </svg>
          {/* Pulsing circles (background decoration) */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={cx} cy={cy} r={r + 50 + Math.sin(fl * 0.04) * 8} fill="none" stroke={ACCENT} strokeWidth={1} opacity={0.06} />
            <circle cx={cx} cy={cy} r={r + 120 + Math.sin(fl * 0.03) * 12} fill="none" stroke={ACCENT} strokeWidth={0.5} opacity={0.03} />
          </svg>
        </div>

        {/* Z2 — Arc counter + icons + particles */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s1d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g transform={`translate(${cx}, ${cy}) scale(${arcPulse}) translate(${-cx}, ${-cy})`}>
              {/* Track circle */}
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={WHITE} strokeWidth={2} opacity={0.08} />
              {/* Arc progress */}
              {arcAngle > 0.1 && <path d={arcD} fill="none" stroke={ACCENT} strokeWidth={6} strokeLinecap="round" opacity={0.85} />}
              {/* Tick marks */}
              {Array.from({ length: 12 }, (_, i) => {
                const tickP = sp(fl, 2 + i * 0.4, fps, { stiffness: 120, damping: 20, mass: 0.8 });
                const a = ((i / 12) * 360 - 90) * Math.PI / 180;
                return <line key={i} x1={cx + (r - 12) * Math.cos(a)} y1={cy + (r - 12) * Math.sin(a)} x2={cx + (r + 8) * Math.cos(a)} y2={cy + (r + 8) * Math.sin(a)} stroke={WHITE} strokeWidth={1.5} strokeLinecap="round" opacity={interpolate(tickP, [0, 0.5], [0, 0.2], { extrapolateRight: "clamp" })} />;
              })}
              {/* End dot */}
              {arcAngle > 10 && <circle cx={arcEndX} cy={arcEndY} r={5} fill={ACCENT} opacity={interpolate(arcProg, [0.8, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
            </g>
            {/* Expanding ring on impact */}
            <circle cx={cx} cy={cy} r={r * 1.5 * ringP} fill="none" stroke={ACCENT} strokeWidth={2} opacity={ringOp} />
            <circle cx={cx} cy={cy} r={r * 1.8 * ringP} fill="none" stroke={ACCENT} strokeWidth={1} opacity={ringOp * 0.5} />
          </svg>
          {/* Eye-warning icon */}
          <svg width={65} height={65} viewBox="0 0 100 100" style={{ position: "absolute", left: 120, top: 420, color: ACCENT, opacity: 0.5, transform: `rotate(${iconRot}deg) scale(${iconScale})`, transformOrigin: "center" }}>
            <path d="M10 50 Q50 15 90 50 Q50 85 10 50 Z" fill="none" stroke="currentColor" strokeWidth={3.5} strokeDasharray={220} strokeDashoffset={220 * (1 - iconDraw)} strokeLinecap="round" />
            <circle cx={50} cy={50} r={14} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray={88} strokeDashoffset={88 * (1 - interpolate(iconP, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} />
            <path d="M50 40 L56 52 L44 52 Z" fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray={40} strokeDashoffset={40 * (1 - interpolate(iconP, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} strokeLinejoin="round" />
          </svg>
        </div>

        {/* Z3 — TEXT (primary, sharp focus) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "L'erreur que" */}
          <div style={{ position: "absolute", top: 520, width: 1080, textAlign: "center", transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: FONT.md, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: SUBTLE, letterSpacing: "0.03em" }}>L'erreur que</span>
          </div>
          {/* "90%" */}
          <ChromaticAberration intensity={t2chroma}>
            <div style={{ position: "absolute", top: cy - FONT.xxl * 0.45, width: 1080, textAlign: "center", transform: `scale(${t2s}) rotate(${t2rot}deg)`, opacity: t2op, filter: t2bl > 0.1 ? `blur(${t2bl}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: FONT.xxl, fontFamily: inter, fontWeight: 900, color: t2col < 1 ? WHITE : ACCENT, lineHeight: 0.9, textShadow: accentGlow }}>{`90%`}</span>
            </div>
          </ChromaticAberration>
          {/* "des acheteurs" */}
          <div style={{ position: "absolute", top: 1000, width: 1080, textAlign: "center", transform: `translateY(${t3y}px)`, opacity: t3op }}>
            <span style={{ fontSize: FONT.md, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: WHITE }}>des acheteurs</span>
          </div>
          {/* "FONT" slam-up */}
          <div style={{ position: "absolute", top: 1100, width: 1080, textAlign: "center", transform: `translateY(${t4y}px) scale(${t4s})`, opacity: t4op, filter: t4bl > 0.1 ? `blur(${t4bl}px)` : undefined }}>
            <span style={{ fontSize: FONT.xl, fontFamily: inter, fontWeight: 900, color: WHITE, lineHeight: 1 }}>FONT</span>
          </div>
        </div>

        {/* Z4 — Bokeh foreground */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={WHITE} sd="bk1" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
// SCENE 2 — PROBLEM (LIGHT) : SPLIT DIAGONAL
// Alternance: light scene. Ligne diagonale structurante.
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 32; const END = 68;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — swing-in from LEFT-DOWN
  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.6) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.4 });
  const openX = interpolate(openP, [0, 1], [-500, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [350, 0], { extrapolateRight: "clamp", easing: eOut });
  const openScale = interpolate(openP, [0, 1], [1.25, 1], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [20, 2, 0], { extrapolateRight: "clamp" });
  // Exit LEFT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -550; const eY = eP * -420; const eS = 1 + eP * 0.25; const eRot = eP * 4; const eB = eP * 30;
  // Shake on CASHFLOW
  const skD = Math.max(0, 1 - (fl - 10) / 10);
  const skX = fl >= 10 ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= 10 ? Math.cos(fl * 4.7) * 4 * skD : 0;

  const camX = wX + fl * -0.5 + openX + eX + skX;
  const camY = wY + fl * -0.4 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const exitChroma = interpolate(eP, [0, 0.4, 1], [0, 0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── DIAGONAL LINE ──
  const diagP = sp(fl, 0, fps, { stiffness: 30, damping: 18, mass: 1.5 });
  const diagLen = 1300;

  // ── Chart descending ──
  const chartP = sp(fl, 3, fps, { stiffness: 35, damping: 16, mass: 1.3 });
  const chartDraw = interpolate(chartP, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });
  const chartPathLen = 320;
  const xP = sp(fl, 17, fps, { stiffness: 220, damping: 14, mass: 1 });
  const xDraw = interpolate(xP, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const dotPulse = fl > 14 ? 1 + Math.sin((fl - 14) * 0.6) * 0.3 : 0;

  // ── Text ──
  const t1 = sp(fl, 4, fps, { stiffness: 180, damping: 20, mass: 0.9 });
  const t1x = interpolate(t1, [0, 1], [-100, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1rot = interpolate(t1, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1bl = interpolate(t1, [0, 0.15, 0.5, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });

  const t2 = sp(fl, 9, fps, { stiffness: 280, damping: 11, mass: 1.1 });
  const t2x = interpolate(t2, [0, 1], [-800, 0], { extrapolateRight: "clamp", easing: eOut });
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.08, 0.35, 1], [20, 8, 0, 0], { extrapolateRight: "clamp" });
  const t2rot = interpolate(t2, [0, 1], [-12, -4], { extrapolateRight: "clamp" });
  const t2col = interpolate(fl, [11, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const accentGlow2 = t2col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";

  const t3 = sp(fl, 15, fps, { stiffness: 180, damping: 20, mass: 0.9 });
  const t3x = interpolate(t3, [0, 1], [100, 0], { extrapolateRight: "clamp", easing: eOut });
  const t3rot = interpolate(t3, [0, 1], [-4, 0], { extrapolateRight: "clamp" });
  const t3op = interpolate(t3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const t4 = sp(fl, 19, fps, { stiffness: 260, damping: 12, mass: 1 });
  const t4x = interpolate(t4, [0, 1], [450, 0], { extrapolateRight: "clamp", easing: eOut });
  const t4rot = interpolate(t4, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const t4op = interpolate(t4, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });
  const t4bl = interpolate(t4, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });

  // Particles burst on CASHFLOW
  const burst = Array.from({ length: 14 }, (_, i) => {
    const bP = sp(fl, 10 + i * 0.2, fps, { stiffness: 60, damping: 22, mass: 1 });
    const a = (i / 14) * Math.PI * 2 + random(`b2a${i}`) * 0.6;
    const d = 80 + random(`b2d${i}`) * 160;
    const bOp = interpolate(bP, [0, 0.3, 1], [0, 0.4, 0], { extrapolateRight: "clamp" });
    const sz = 2 + random(`b2s${i}`) * 4;
    const isSquare = random(`b2sq${i}`) > 0.6;
    return { x: Math.cos(a) * d * bP, y: Math.sin(a) * d * bP, op: bOp, sz, isSquare };
  });

  const ulP = sp(fl, 14, fps, { stiffness: 60, damping: 20, mass: 1 });

  // Light leak on enter
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(5px)" }}>
          <Ghost t="PERTE" f={fl} s="g2" fs={350} x={380} y={80} r={6} c="rgba(0,0,0,0.05)" />
          <div style={{ position: "absolute", right: -100, top: 450, width: 700, height: 700, background: `radial-gradient(circle, ${ACCENT}20 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={TX_DARK} strokeWidth={0.5} opacity={0.06} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={TX_DARK} strokeWidth={0.5} opacity={0.06} />)}
            {/* THE DIAGONAL */}
            <line x1={1080} y1={300} x2={0} y2={1300} stroke={ACCENT} strokeWidth={2} strokeDasharray={diagLen} strokeDashoffset={diagLen * (1 - diagP)} strokeLinecap="round" opacity={0.3} />
            {/* Underline c'est perdre */}
            <line x1={680} y1={935} x2={1020} y2={935} stroke={ACCENT} strokeWidth={2} strokeDasharray={340} strokeDashoffset={340 * (1 - ulP)} strokeLinecap="round" opacity={0.2} />
          </svg>
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX_DARK} sp={0.3} sd="s2d" />
          {/* Chart descending */}
          <svg width={140} height={100} viewBox="0 0 140 100" style={{ position: "absolute", left: 800, top: 380, color: ACCENT, opacity: 0.6 }}>
            <path d="M10 20 Q35 15 50 35 Q65 55 85 50 Q105 45 120 80 L130 90" fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray={chartPathLen} strokeDashoffset={chartPathLen * (1 - chartDraw)} strokeLinecap="round" />
            <circle cx={130} cy={90} r={4 + dotPulse * 3} fill={ACCENT} opacity={interpolate(chartP, [0.7, 1], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            <line x1={50} y1={20} x2={110} y2={80} stroke={ACCENT} strokeWidth={4} strokeDasharray={90} strokeDashoffset={90 * (1 - xDraw)} strokeLinecap="round" />
            <line x1={110} y1={20} x2={50} y2={80} stroke={ACCENT} strokeWidth={4} strokeDasharray={90} strokeDashoffset={90 * (1 - xDraw)} strokeLinecap="round" />
          </svg>
          {/* Particles burst */}
          {burst.map((p, i) => (
            <div key={i} style={{ position: "absolute", left: 540 + p.x, top: 700 + p.y, width: p.sz, height: p.sz, borderRadius: p.isSquare ? "1px" : "50%", backgroundColor: ACCENT, opacity: p.op, transform: p.isSquare ? `rotate(${random(`b2r${i}`) * 45}deg)` : undefined }} />
          ))}
        </div>

        {/* Z3 — TEXT */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "investir sans" */}
          <div style={{ position: "absolute", left: SPACE.xl, top: 480, transform: `translateX(${t1x}px) rotate(${t1rot}deg)`, opacity: t1op, filter: t1bl > 0.1 ? `blur(${t1bl}px)` : undefined }}>
            <span style={{ fontSize: FONT.sm, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: SUBTLE, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>investir sans</span>
          </div>
          {/* "CASHFLOW" */}
          <ChromaticAberration intensity={t2chroma}>
            <div style={{ position: "absolute", top: 660, width: 1080, textAlign: "center", transform: `translateX(${t2x}px) rotate(${t2rot}deg) scaleX(${1 + t2bl * 0.004})`, opacity: t2op, filter: t2bl > 0.1 ? `blur(${t2bl}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 130, fontFamily: inter, fontWeight: 900, color: t2col < 1 ? TX_DARK : ACCENT, lineHeight: 1, textShadow: accentGlow2 }}>CASHFLOW</span>
            </div>
          </ChromaticAberration>
          {/* "c'est perdre" */}
          <div style={{ position: "absolute", left: 680, top: 900, transform: `translateX(${t3x}px) rotate(${t3rot}deg)`, opacity: t3op }}>
            <span style={{ fontSize: FONT.md, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: TX_DARK }}>c'est perdre</span>
          </div>
          {/* "CHAQUE MOIS" */}
          <div style={{ position: "absolute", left: 620, top: 1000, transform: `translateX(${t4x}px) rotate(${t4rot}deg)`, opacity: t4op, filter: t4bl > 0.1 ? `blur(${t4bl}px)` : undefined }}>
            <span style={{ fontSize: FONT.lg, fontFamily: inter, fontWeight: 900, color: TX_DARK, lineHeight: 1 }}>CHAQUE MOIS</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={SUBTLE} sd="bk2" />
        </div>
      </div>

      <LightLeak progress={llP} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.15} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
// SCENE 3 — SOLUTION (DARK) : FRAMED MONUMENT
// Cadre rectangulaire, texte dedans. "LA RENTABILITÉ" zoom majestueux.
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — drop-in from top
  const wX = noise2D("c3x", fl * 0.01, 0) * 8;
  const wY = noise2D("c3y", fl * 0.008, 0.4) * 6;
  const wR = noise2D("c3r", fl * 0.006, 0.6) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.4, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-250, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.25, 1], [18, 4, 0], { extrapolateRight: "clamp" });
  // Gentle exit
  const eP = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.1;
  const eB = eP * 8;
  // Shake on RENTABILITÉ
  const skD = Math.max(0, 1 - (fl - 17) / 12);
  const skX = fl >= 17 ? Math.sin(fl * 3.5) * 4 * skD : 0;
  const skY = fl >= 17 ? Math.cos(fl * 4.2) * 3 * skD : 0;

  const camX = wX + fl * 0.35 + openX + skX;
  const camY = wY + fl * 0.1 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── FRAME RECTANGLE ──
  const fX = 190; const fY = 620; const fW = 700; const fH = 480;
  const sideTop = sp(fl, 2, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideRight = sp(fl, 5, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideBottom = sp(fl, 8, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideLeft = sp(fl, 11, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const framePulse = fl >= 28 ? 1 + interpolate(Math.sin((fl - 28) * 0.8), [-1, 1], [-0.01, 0.01]) : 1;

  // ── Calculator icon ──
  const calcP = sp(fl, 3, fps, { stiffness: 35, damping: 16, mass: 1.3 });
  const calcDraw = interpolate(calcP, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });
  const calcSc = interpolate(calcP, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const calcRot = interpolate(calcP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const calcBr = 1 + Math.sin(fl * 0.04) * 0.01;

  // Glow pulse
  const glowPulse3 = 0.25 + Math.sin(fl * 0.06) * 0.1;

  // ── Text ──
  const t1 = sp(fl, 6, fps, { stiffness: 80, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  const t2 = sp(fl, 11, fps, { stiffness: 90, damping: 22, mass: 1 });
  const t2y = interpolate(t2, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const t2op = interpolate(t2, [0, 0.45], [0, 1], { extrapolateRight: "clamp" });

  const t3 = sp(fl, 16, fps, { stiffness: 100, damping: 16, mass: 1.2 });
  const t3s = interpolate(t3, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const t3op = interpolate(t3, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const t3bl = interpolate(t3, [0, 0.15, 0.5, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });
  const t3col = interpolate(fl, [18, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow3 = t3col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // Underline
  const ulP = sp(fl, 22, fps, { stiffness: 70, damping: 20, mass: 1 });
  const ulW = interpolate(ulP, [0, 1], [0, fW - 40], { extrapolateRight: "clamp" });

  // Rays
  const rayP = sp(fl, 18, fps, { stiffness: 30, damping: 18, mass: 1.2 });
  const rayOp = interpolate(rayP, [0, 0.3, 0.8, 1], [0, 0.2, 0.06, 0], { extrapolateRight: "clamp" });

  // Tag
  const tagP = sp(fl, 28, fps, { stiffness: 120, damping: 22, mass: 1 });
  const tagOp = interpolate(tagP, [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });

  // Decorative lines & arcs
  const ln1 = sp(fl, 2, fps, { stiffness: 35, damping: 18, mass: 1 });
  const ln2 = sp(fl, 20, fps, { stiffness: 35, damping: 18, mass: 1 });
  const arc1 = sp(fl, 8, fps, { stiffness: 30, damping: 16, mass: 1.3 });
  const arc2 = sp(fl, 14, fps, { stiffness: 35, damping: 18, mass: 1.1 });

  const yText1 = 700; const yText2 = 790; const yText3 = 900;

  // Light leak on enter
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CALCULE" f={fl} s="g3" fs={280} x={-40} y={380} r={2} />
          <div style={{ position: "absolute", left: 200, top: 650, width: 900, height: 900, background: `radial-gradient(circle, ${ACCENT}${Math.round(glowPulse3 * 255).toString(16).padStart(2, "0")} 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            <line x1={200} y1={fY - SPACE.md} x2={880} y2={fY - SPACE.md} stroke={WHITE} strokeWidth={1} strokeDasharray={680} strokeDashoffset={680 * (1 - ln1)} strokeLinecap="round" opacity={0.08} />
            <line x1={200} y1={fY + fH + SPACE.xl} x2={880} y2={fY + fH + SPACE.xl} stroke={ACCENT} strokeWidth={1.5} strokeDasharray={680} strokeDashoffset={680 * (1 - ln2)} strokeLinecap="round" opacity={0.15} />
            <path d="M 150 730 A 120 120 0 0 1 270 610" fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray={190} strokeDashoffset={190 * (1 - arc1)} strokeLinecap="round" opacity={0.12} />
            <path d="M 910 1050 A 100 100 0 0 0 810 950" fill="none" stroke={WHITE} strokeWidth={1} strokeDasharray={160} strokeDashoffset={160 * (1 - arc2)} strokeLinecap="round" opacity={0.07} />
          </svg>
        </div>

        {/* Z2 — Frame + icons */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s3d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g transform={`translate(${fX + fW / 2}, ${fY + fH / 2}) scale(${framePulse}) translate(${-(fX + fW / 2)}, ${-(fY + fH / 2)})`}>
              {/* Top */}
              <line x1={fX + 8} y1={fY} x2={fX + fW - 8} y2={fY} stroke={ACCENT} strokeWidth={2} strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - sideTop)} strokeLinecap="round" opacity={0.5} />
              {/* Right */}
              <line x1={fX + fW} y1={fY + 8} x2={fX + fW} y2={fY + fH - 8} stroke={ACCENT} strokeWidth={2} strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - sideRight)} strokeLinecap="round" opacity={0.5} />
              {/* Bottom */}
              <line x1={fX + fW - 8} y1={fY + fH} x2={fX + 8} y2={fY + fH} stroke={ACCENT} strokeWidth={2} strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - sideBottom)} strokeLinecap="round" opacity={0.5} />
              {/* Left */}
              <line x1={fX} y1={fY + fH - 8} x2={fX} y2={fY + 8} stroke={ACCENT} strokeWidth={2} strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - sideLeft)} strokeLinecap="round" opacity={0.5} />
              {/* Corners */}
              <path d={`M ${fX + 8} ${fY} Q ${fX} ${fY} ${fX} ${fY + 8}`} fill="none" stroke={ACCENT} strokeWidth={2} opacity={Math.min(sideTop, sideLeft) * 0.5} />
              <path d={`M ${fX + fW - 8} ${fY} Q ${fX + fW} ${fY} ${fX + fW} ${fY + 8}`} fill="none" stroke={ACCENT} strokeWidth={2} opacity={Math.min(sideTop, sideRight) * 0.5} />
              <path d={`M ${fX + fW} ${fY + fH - 8} Q ${fX + fW} ${fY + fH} ${fX + fW - 8} ${fY + fH}`} fill="none" stroke={ACCENT} strokeWidth={2} opacity={Math.min(sideRight, sideBottom) * 0.5} />
              <path d={`M ${fX + 8} ${fY + fH} Q ${fX} ${fY + fH} ${fX} ${fY + fH - 8}`} fill="none" stroke={ACCENT} strokeWidth={2} opacity={Math.min(sideBottom, sideLeft) * 0.5} />
            </g>
            {/* Rays from RENTABILITÉ */}
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + random(`r3a${i}`) * 0.3;
              const len = (120 + random(`r3l${i}`) * 80) * rayP;
              return <line key={i} x1={540} y1={yText3 + 20} x2={540 + Math.cos(a) * len} y2={yText3 + 20 + Math.sin(a) * len} stroke={ACCENT} strokeWidth={1.5} opacity={rayOp} strokeLinecap="round" />;
            })}
          </svg>
          {/* Calculator icon */}
          <svg width={90} height={90} viewBox="0 0 100 100" style={{ position: "absolute", left: 110, top: 480, color: ACCENT, opacity: 0.45, transform: `scale(${calcSc * calcBr}) rotate(${calcRot}deg)`, transformOrigin: "center" }}>
            <rect x={18} y={8} width={64} height={84} rx={7} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray={296} strokeDashoffset={296 * (1 - calcDraw)} />
            <rect x={28} y={18} width={44} height={20} rx={3} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray={128} strokeDashoffset={128 * (1 - interpolate(calcP, [0.3, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} />
            {[{ x: 36, y: 52 }, { x: 50, y: 52 }, { x: 64, y: 52 }, { x: 36, y: 66 }, { x: 50, y: 66 }, { x: 64, y: 66 }, { x: 36, y: 80 }, { x: 50, y: 80 }, { x: 64, y: 80 }].map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={4} fill="currentColor" opacity={interpolate(calcP, [0.4 + i * 0.04, 0.5 + i * 0.04], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            ))}
          </svg>
        </div>

        {/* Z3 — TEXT */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "calcule avant" */}
          <div style={{ position: "absolute", top: yText1, width: 1080, textAlign: "center", transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: FONT.md, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: SUBTLE, letterSpacing: "0.05em" }}>calcule avant</span>
          </div>
          {/* "d'acheter" */}
          <div style={{ position: "absolute", top: yText2, width: 1080, textAlign: "center", transform: `translateY(${t2y}px)`, opacity: t2op }}>
            <span style={{ fontSize: 65, fontFamily: inter, fontWeight: 600, color: WHITE, lineHeight: 1 }}>d'acheter</span>
          </div>
          {/* "LA RENTABILITÉ" zoom-in majestueux */}
          <div style={{ position: "absolute", top: yText3, width: 1080, textAlign: "center", transform: `scale(${t3s})`, opacity: t3op, filter: t3bl > 0.1 ? `blur(${t3bl}px)` : undefined }}>
            <span style={{ fontSize: 105, fontFamily: inter, fontWeight: 900, color: t3col < 1 ? WHITE : ACCENT, lineHeight: 1, textShadow: accentGlow3 }}>LA RENTABILITÉ</span>
          </div>
          {/* Underline */}
          <div style={{ position: "absolute", top: yText3 + 55, left: (1080 - ulW) / 2, width: ulW, height: 3, backgroundColor: ACCENT, opacity: 0.5 }} />
          {/* Tag below frame */}
          <div style={{ position: "absolute", top: fY + fH + SPACE.xl + SPACE.sm, width: 1080, textAlign: "center", opacity: tagOp }}>
            <span style={{ fontSize: FONT.xs, fontFamily: inter, fontWeight: 600, color: SUBTLE, letterSpacing: "0.18em", textTransform: "uppercase" as const }}>INVESTISSEMENT · CASHFLOW · RENTABILITÉ</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={WHITE} sd="bk3" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════
export const CashflowErreurV6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
