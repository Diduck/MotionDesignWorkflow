import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";

// ─── Design system ──────────────────────────────────────────────────────
import {
  inter, playfairIt,
  DARK, LIGHT, ACCENT, WHITE, TX_DARK, SUBTLE,
  FONT, SPACE,
  eOut, eOutBack, eAccel,
  sp,
} from "../lib/design";

// ─── Effects ────────────────────────────────────────────────────────────
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";

// ─── Toolkit (text reveals) ─────────────────────────────────────────────
import { CharStagger, TextScramble, SplitReveal, CounterRoll } from "../lib/toolkit";

// ─── Visuals (icons, data-viz, shapes) ──────────────────────────────────
import {
  ProgressRing, BarChart, LineGraph,
  IconFlame, IconArrowTrend, IconHeart, IconCross, IconCheck, IconTarget,
  FloatingShape, PulsingOrb, ExpandingRing,
} from "../lib/visuals";


// ═════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK (DARK) : "73% font cette erreur"
// ProgressRing + IconFlame + IconArrowTrend(down)
// ═════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 42;
  if (frame > END) return null;
  const fl = frame;

  // ── CAMERA — zoom-out reveal ──
  const wX = noise2D("c1x", fl * 0.015, 0) * 12;
  const wY = noise2D("c1y", fl * 0.012, 0.5) * 8;
  const wR = noise2D("c1r", fl * 0.01, 0.3) * 0.5;
  const wZ = 1 + Math.sin(fl * 0.06) * 0.004;

  const openP = sp(fl, 0, fps, { stiffness: 55, damping: 20, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.5, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [18, 3, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 550; const eY = eP * -380; const eS = 1 + eP * 0.3; const eRot = eP * 3; const eB = eP * 28;

  // Shake on "73%"
  const skD = Math.max(0, 1 - (fl - 8) / 10);
  const skX = fl >= 8 ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= 8 ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── "73%" scale-explode ──
  const t2 = sp(fl, 7, fps, { stiffness: 300, damping: 10, mass: 1.3 });
  const t2s = interpolate(t2, [0, 1], [4, 1], { extrapolateRight: "clamp" });
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const t2rot = interpolate(t2, [0, 1], [-8, 0], { extrapolateRight: "clamp" });
  const t2col = interpolate(fl, [9, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const accentGlow = t2col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // ── "Toutes les" fade-slide ──
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Glow pulse
  const glowPulse = 0.3 + Math.sin(fl * 0.06) * 0.1;

  // Decorative lines
  const ln1 = sp(fl, 1, fps, { stiffness: 40, damping: 18, mass: 1 });
  const ln2 = sp(fl, 14, fps, { stiffness: 35, damping: 18, mass: 1 });

  // Light leak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="73%" f={fl} s="g1" fs={500} x={-60} y={150} r={-5} />
          <PulsingOrb x={540} y={760} size={800} color={ACCENT} intensity={glowPulse} />
        </div>

        {/* Z1 — Grid & decorative */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            <line x1={0} y1={440} x2={350} y2={440} stroke={ACCENT} strokeWidth={1.5} strokeDasharray={350} strokeDashoffset={350 * (1 - ln1)} strokeLinecap="round" opacity={0.2} />
            <line x1={730} y1={1080} x2={1080} y2={1080} stroke={SUBTLE} strokeWidth={1} strokeDasharray={350} strokeDashoffset={350 * (1 - ln2)} strokeLinecap="round" opacity={0.15} />
          </svg>
          <FloatingShape shape="diamond" x={180} y={300} size={30} color="rgba(255,255,255,0.06)" delay={2} seed="s1d1" />
          <FloatingShape shape="triangle" x={870} y={1250} size={25} color="rgba(255,255,255,0.05)" delay={5} seed="s1t1" />
          <FloatingShape shape="diamond" x={950} y={200} size={20} color="rgba(255,255,255,0.04)" delay={8} seed="s1d2" />
        </div>

        {/* Z2 — Visuals: ProgressRing + IconFlame + IconArrowTrend + particles */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s1d" />

          {/* ProgressRing (73%) — behind the text */}
          <div style={{ position: "absolute", left: 540 - 190, top: 740 - 190 }}>
            <ProgressRing percent={73} delay={0} size={380} color={ACCENT}
              showValue={false} trackColor="rgba(255,255,255,0.08)" fontFamily={inter} />
          </div>

          {/* IconFlame — energy wasted */}
          <div style={{ position: "absolute", left: 105, top: 365 }}>
            <IconFlame delay={2} size={70} color="#f59e0b" />
          </div>

          {/* IconArrowTrend down — declining performance */}
          <div style={{ position: "absolute", left: 850, top: 430 }}>
            <IconArrowTrend delay={4} size={60} color={ACCENT} direction="down" />
          </div>

          {/* ExpandingRing on impact */}
          <ExpandingRing x={540} y={740} triggerFrame={8} maxRadius={280} color={ACCENT} count={2} />
        </div>

        {/* Z3 — TEXT (sharp, anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Toutes les" */}
          <div style={{ position: "absolute", top: 480, width: 1080, textAlign: "center", transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: 38, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: SUBTLE, letterSpacing: "0.04em" }}>Toutes les</span>
          </div>

          {/* "73%" scale-explode */}
          <ChromaticAberration intensity={t2chroma}>
            <div style={{ position: "absolute", top: 700 - FONT.xxl * 0.45, width: 1080, textAlign: "center", transform: `scale(${t2s}) rotate(${t2rot}deg)`, opacity: t2op, filter: t2bl > 0.1 ? `blur(${t2bl}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: FONT.xxl, fontFamily: inter, fontWeight: 900, color: t2col < 1 ? WHITE : ACCENT, lineHeight: 0.9, textShadow: accentGlow }}>73%</span>
            </div>
          </ChromaticAberration>

          {/* "font cette erreur" — CharStagger */}
          <div style={{ position: "absolute", top: 960, width: 1080, display: "flex", justifyContent: "center" }}>
            <CharStagger text="font cette erreur" delay={14} charGap={1.5}
              fontSize={42} fontWeight={400} fontFamily={playfairIt} color={WHITE}
              from="bottom" springConfig={{ stiffness: 180, damping: 12, mass: 0.6 }} />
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
// SCENE 2 — PROBLEM (LIGHT) : "CARDIO détruit tes HORMONES"
// LineGraph + IconHeart + IconCross
// ═════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 38; const END = 86;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA — swing-in from LEFT-DOWN ──
  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.6) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.4 });
  const openX = interpolate(openP, [0, 1], [-500, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [300, 0], { extrapolateRight: "clamp", easing: eOut });
  const openScale = interpolate(openP, [0, 1], [1.25, 1], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [20, 2, 0], { extrapolateRight: "clamp" });

  // Exit LEFT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -500; const eY = eP * -400; const eS = 1 + eP * 0.25; const eRot = eP * 4; const eB = eP * 30;

  // Shake on CARDIO
  const skD = Math.max(0, 1 - (fl - 12) / 8);
  const skX = fl >= 12 ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= 12 ? Math.cos(fl * 4.7) * 4 * skD : 0;

  const camX = wX + fl * -0.4 + openX + eX + skX;
  const camY = wY + fl * -0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── "trop de" — Typewriter (manual) ──
  const t1elapsed = Math.max(0, fl - 4);
  const t1chars = Math.min(Math.floor(t1elapsed / 1.5), 7);
  const t1visible = "trop de".slice(0, t1chars);
  const t1cursor = t1chars < 7 || Math.sin(fl * 0.4) > 0;
  const t1op = interpolate(fl, [4, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── "CARDIO" — TextScramble (manual trigger via delay) ──
  // Handled by TextScramble component

  // ── "détruit tes" — SplitReveal ──
  // Handled by SplitReveal component

  // ── "HORMONES" — slide-rotate ──
  const t4 = sp(fl, 20, fps, { stiffness: 260, damping: 12, mass: 1 });
  const t4x = interpolate(t4, [0, 1], [400, 0], { extrapolateRight: "clamp", easing: eOut });
  const t4rot = interpolate(t4, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const t4op = interpolate(t4, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });
  const t4bl = interpolate(t4, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });

  // Diagonal line
  const diagP = sp(fl, 0, fps, { stiffness: 30, damping: 18, mass: 1.5 });
  const diagLen = 1300;

  // Underline
  const ulP = sp(fl, 16, fps, { stiffness: 60, damping: 20, mass: 1 });

  // Light leak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(5px)" }}>
          <Ghost t="STOP" f={fl} s="g2" fs={350} x={400} y={100} r={6} c="rgba(0,0,0,0.05)" />
          <div style={{ position: "absolute", right: -100, top: 500, width: 700, height: 700, background: `radial-gradient(circle, ${ACCENT}18 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid & decorative */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={TX_DARK} strokeWidth={0.5} opacity={0.06} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={TX_DARK} strokeWidth={0.5} opacity={0.06} />)}
            <line x1={1080} y1={320} x2={0} y2={1280} stroke={ACCENT} strokeWidth={2} strokeDasharray={diagLen} strokeDashoffset={diagLen * (1 - diagP)} strokeLinecap="round" opacity={0.25} />
            <line x1={600} y1={955} x2={980} y2={955} stroke={ACCENT} strokeWidth={2} strokeDasharray={380} strokeDashoffset={380 * (1 - ulP)} strokeLinecap="round" opacity={0.2} />
          </svg>
          <FloatingShape shape="circle" x={200} y={250} size={22} color="rgba(0,0,0,0.05)" delay={3} seed="s2c1" />
          <FloatingShape shape="hexagon" x={900} y={1300} size={28} color="rgba(0,0,0,0.04)" delay={7} seed="s2h1" />
        </div>

        {/* Z2 — Visuals: LineGraph + IconHeart + IconCross + particles */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX_DARK} sp={0.3} sd="s2d" />

          {/* LineGraph — hormone decline */}
          <div style={{ position: "absolute", left: 680, top: 320 }}>
            <LineGraph points={[0.85, 0.75, 0.55, 0.35, 0.2, 0.12]} delay={3}
              width={200} height={120} color={ACCENT} strokeWidth={3} />
          </div>

          {/* IconHeart — beating too fast */}
          <div style={{ position: "absolute", left: 132, top: 692 }}>
            <IconHeart delay={6} size={55} color={ACCENT} breathe />
          </div>

          {/* IconCross — what NOT to do */}
          <div style={{ position: "absolute", left: 875, top: 575 }}>
            <IconCross delay={10} size={50} color={ACCENT} circled />
          </div>

          {/* Particles burst on CARDIO */}
          {Array.from({ length: 12 }, (_, i) => {
            const bP = sp(fl, 12 + i * 0.2, fps, { stiffness: 60, damping: 22, mass: 1 });
            const a = (i / 12) * Math.PI * 2 + random(`b2a${i}`) * 0.6;
            const d = 70 + random(`b2d${i}`) * 140;
            const bOp = interpolate(bP, [0, 0.3, 1], [0, 0.35, 0], { extrapolateRight: "clamp" });
            const sz = 2 + random(`b2s${i}`) * 3.5;
            const isSquare = random(`b2sq${i}`) > 0.6;
            return bOp > 0.01 ? (
              <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * d * bP, top: 720 + Math.sin(a) * d * bP, width: sz, height: sz, borderRadius: isSquare ? "1px" : "50%", backgroundColor: ACCENT, opacity: bOp, transform: isSquare ? `rotate(${random(`b2r${i}`) * 45}deg)` : undefined }} />
            ) : null;
          })}
        </div>

        {/* Z3 — TEXT */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "trop de" — Typewriter */}
          <div style={{ position: "absolute", left: SPACE.xl, top: 500, opacity: t1op }}>
            <span style={{ fontSize: 32, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 300, color: SUBTLE, letterSpacing: "0.06em", textTransform: "uppercase" as const }}>
              {t1visible}{t1cursor && <span style={{ opacity: 0.7 }}>|</span>}
            </span>
          </div>

          {/* "CARDIO" — TextScramble */}
          <div style={{ position: "absolute", top: 660, width: 1080, textAlign: "center" }}>
            <TextScramble text="CARDIO" delay={9} duration={18}
              fontSize={130} fontWeight={900} fontFamily={inter}
              color={ACCENT} scrambleColor={TX_DARK} />
          </div>

          {/* "détruit tes" — SplitReveal */}
          <div style={{ position: "absolute", left: 600, top: 870 }}>
            <SplitReveal text="détruit tes" delay={16}
              fontSize={44} fontWeight={400} fontFamily={playfairIt}
              color={TX_DARK} axis="horizontal" distance={35}
              springConfig={{ stiffness: 180, damping: 20, mass: 0.9 }} />
          </div>

          {/* "HORMONES" — slide-rotate */}
          <div style={{ position: "absolute", left: 420, top: 970, transform: `translateX(${t4x}px) rotate(${t4rot}deg)`, opacity: t4op, filter: t4bl > 0.1 ? `blur(${t4bl}px)` : undefined }}>
            <span style={{ fontSize: FONT.lg, fontFamily: inter, fontWeight: 900, color: TX_DARK, lineHeight: 1 }}>HORMONES</span>
          </div>
        </div>

        {/* Z4 — Bokeh foreground */}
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
// SCENE 3 — SOLUTION (DARK) : "Remplace par MUSCULATION"
// BarChart + IconCheck + IconTarget
// ═════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 82; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA — drop-in from top ──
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

  // Shake on MUSCULATION
  const skD = Math.max(0, 1 - (fl - 18) / 12);
  const skX = fl >= 18 ? Math.sin(fl * 3.5) * 5 * skD : 0;
  const skY = fl >= 18 ? Math.cos(fl * 4.2) * 3 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.08 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── FRAME RECTANGLE ──
  const fX = 180; const fY = 400; const fW = 720; const fH = 520;
  const sideTop = sp(fl, 2, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideRight = sp(fl, 5, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideBottom = sp(fl, 8, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const sideLeft = sp(fl, 11, fps, { stiffness: 50, damping: 18, mass: 1.2 });

  // Glow pulse
  const glowPulse3 = 0.25 + Math.sin(fl * 0.06) * 0.1;

  // ── "remplace par" — fade-slide ──
  const t1 = sp(fl, 6, fps, { stiffness: 80, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  // ── "MUSCULATION" — CounterRoll-like scale-in majestueux ──
  const t2 = sp(fl, 12, fps, { stiffness: 100, damping: 16, mass: 1.2 });
  const t2s = interpolate(t2, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const t2op = interpolate(t2, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.15, 0.5, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });
  const t2col = interpolate(fl, [14, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow3 = t2col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // Underline
  const ulP = sp(fl, 20, fps, { stiffness: 70, damping: 20, mass: 1 });
  const ulW = interpolate(ulP, [0, 1], [0, fW - 40], { extrapolateRight: "clamp" });

  // Tag
  const tagP = sp(fl, 28, fps, { stiffness: 120, damping: 22, mass: 1 });
  const tagOp = interpolate(tagP, [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });

  // Decorative lines & arcs
  const ln1 = sp(fl, 2, fps, { stiffness: 35, damping: 18, mass: 1 });
  const arc1 = sp(fl, 8, fps, { stiffness: 30, damping: 16, mass: 1.3 });

  // Rays from MUSCULATION
  const rayP = sp(fl, 14, fps, { stiffness: 30, damping: 18, mass: 1.2 });
  const rayOp = interpolate(rayP, [0, 0.3, 0.8, 1], [0, 0.2, 0.06, 0], { extrapolateRight: "clamp" });

  // Light leak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const yText1 = 700; const yText2 = 830;

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="FORCE" f={fl} s="g3" fs={280} x={-40} y={380} r={2} />
          <PulsingOrb x={540} y={700} size={900} color={ACCENT} intensity={glowPulse3} />
        </div>

        {/* Z1 — Grid & decorative */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * SPACE.xl} y1={0} x2={i * SPACE.xl} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * SPACE.xl} x2={1080} y2={i * SPACE.xl} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />)}
            <line x1={200} y1={fY - SPACE.md} x2={880} y2={fY - SPACE.md} stroke={WHITE} strokeWidth={1} strokeDasharray={680} strokeDashoffset={680 * (1 - ln1)} strokeLinecap="round" opacity={0.08} />
            <path d="M 150 520 A 120 120 0 0 1 270 400" fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray={190} strokeDashoffset={190 * (1 - arc1)} strokeLinecap="round" opacity={0.12} />
          </svg>
          <FloatingShape shape="diamond" x={900} y={250} size={25} color="rgba(255,255,255,0.07)" delay={3} seed="s3d1" />
          <FloatingShape shape="hexagon" x={120} y={1350} size={30} color="rgba(255,255,255,0.05)" delay={6} seed="s3h1" />
          <FloatingShape shape="diamond" x={980} y={1100} size={18} color="rgba(255,255,255,0.04)" delay={10} seed="s3d2" />
        </div>

        {/* Z2 — Visuals: BarChart + IconCheck + IconTarget */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s3d" />

          {/* Frame rectangle */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={fX + 8} y1={fY} x2={fX + fW - 8} y2={fY} stroke={ACCENT} strokeWidth={2} strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - sideTop)} strokeLinecap="round" opacity={0.5} />
            <line x1={fX + fW} y1={fY + 8} x2={fX + fW} y2={fY + fH - 8} stroke={ACCENT} strokeWidth={2} strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - sideRight)} strokeLinecap="round" opacity={0.5} />
            <line x1={fX + fW - 8} y1={fY + fH} x2={fX + 8} y2={fY + fH} stroke={ACCENT} strokeWidth={2} strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - sideBottom)} strokeLinecap="round" opacity={0.5} />
            <line x1={fX} y1={fY + fH - 8} x2={fX} y2={fY + 8} stroke={ACCENT} strokeWidth={2} strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - sideLeft)} strokeLinecap="round" opacity={0.5} />
            {/* Rays */}
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + random(`r3a${i}`) * 0.3;
              const len = (120 + random(`r3l${i}`) * 80) * rayP;
              return <line key={i} x1={540} y1={yText2 + 20} x2={540 + Math.cos(a) * len} y2={yText2 + 20 + Math.sin(a) * len} stroke={ACCENT} strokeWidth={1.5} opacity={rayOp} strokeLinecap="round" />;
            })}
          </svg>

          {/* BarChart — ascending progress with musculation */}
          <div style={{ position: "absolute", left: 540 - 140, top: 430 }}>
            <BarChart values={[30, 50, 70, 85, 95]} delay={4}
              width={280} height={180} barWidth={28} gap={12}
              color="rgba(255,255,255,0.25)" highlightIndex={4} highlightColor={ACCENT} />
          </div>

          {/* IconCheck — the right approach */}
          <div style={{ position: "absolute", left: 122, top: 482 }}>
            <IconCheck delay={14} size={75} color="#22c55e" circled />
          </div>

          {/* IconTarget — hormonal goal achieved */}
          <div style={{ position: "absolute", left: 860, top: 350 }}>
            <IconTarget delay={8} size={60} color={ACCENT} />
          </div>
        </div>

        {/* Z3 — TEXT */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "remplace par" */}
          <div style={{ position: "absolute", top: yText1, width: 1080, textAlign: "center", transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: 42, fontFamily: playfairIt, fontStyle: "italic", fontWeight: 400, color: SUBTLE, letterSpacing: "0.05em" }}>remplace par</span>
          </div>

          {/* "MUSCULATION" — majestic zoom-in */}
          <div style={{ position: "absolute", top: yText2, width: 1080, textAlign: "center", transform: `scale(${t2s})`, opacity: t2op, filter: t2bl > 0.1 ? `blur(${t2bl}px)` : undefined }}>
            <span style={{ fontSize: 95, fontFamily: inter, fontWeight: 900, color: t2col < 1 ? WHITE : ACCENT, lineHeight: 1, textShadow: accentGlow3 }}>MUSCULATION</span>
          </div>

          {/* Underline */}
          <div style={{ position: "absolute", top: yText2 + 55, left: (1080 - ulW) / 2, width: ulW, height: 3, backgroundColor: ACCENT, opacity: 0.5 }} />

          {/* Tag */}
          <div style={{ position: "absolute", top: fY + fH + SPACE.xl + SPACE.sm, width: 1080, textAlign: "center", opacity: tagOp }}>
            <span style={{ fontSize: FONT.xs, fontFamily: inter, fontWeight: 600, color: SUBTLE, letterSpacing: "0.18em", textTransform: "uppercase" as const }}>HORMONES · FORCE · SANTÉ</span>
          </div>
        </div>

        {/* Z4 — Bokeh foreground */}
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
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════
export const TestWorkflowV1: React.FC = () => {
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
