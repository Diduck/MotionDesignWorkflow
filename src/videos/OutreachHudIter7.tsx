/**
 * OutreachHudIter7 — "Le copywriting tue le bruit"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * SUBJECT: copywriting / clarity / words
 * TRANSCRIPTION: "Le copywriting tue le bruit. Une phrase claire bat dix slides.
 *   Si tu ne peux pas le dire en huit mots, tu ne le comprends pas."
 *
 * ALL ITER FIXES (1-6) APPLIED:
 *  - Frame 0 BRIGHT: text ≥80px opacity 0.8+ accent + SVG visible f0
 *  - 10% margins: left≥120, right≥120, top≥200, bottom≤1720
 *  - No TextScramble. Only CharStagger, SplitReveal, KineticLine, Typewriter
 *  - Scene exit before enter — max 1-2f overlap. S3 circle mask fl=2
 *  - SVG strokes ≥4px, solid cores ≥10px
 *  - Ghost text opacity 0.08. Cursor opacity ≥0.25
 *  - Headline overflow: fontSize * 0.6 * charCount ≤ 840px
 *  - Exit blur ≤ 15px
 *  - Camera wander compensation for left-aligned text
 *  - ITER-OH: S1 enterOp=1, parent bg sync, camera max 1.15/3px,
 *    last residual 0.15, interpolateColors, HUD≥3px
 *
 * LAYOUT UNIQUE FROM iter1-6:
 *  S1: RIGHT-ALIGNED, BASSE (y=1300-1500). Hero: giant pencil. "huit MOTS". Swoosh+HUD.
 *  S2: CENTER-ALIGNED, HAUTE (y=300-500). Hero: crossed-out speech bubbles. "une phrase CLAIRE". Cursors+Bokeh.
 *  S3: LEFT-ALIGNED, MÉDIANE (y=900-1100). Eraser inside circle mask. "bat TOUT." Inversion+circle+HUD.
 *
 * Text reveals: S1=CharStagger, S2=SplitReveal, S3=KineticLine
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
        COPY.07 / CLR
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

// ─── PENCIL SVG (recognizable, thick strokes) ─────────────────────────────
const PencilVisual: React.FC<{ fl: number; cx: number; cy: number; height: number; opacity: number; scale: number }> = ({ fl, cx, cy, height, opacity, scale }) => {
  const wobble = Math.sin(fl * 0.08) * 2;
  return (
    <svg width={120} height={height} viewBox="0 0 120 500"
      style={{ position: "absolute", left: cx - 60, top: cy - height / 2, opacity, transform: `scale(${scale}) rotate(${wobble}deg)`, transformOrigin: "center center" }}>
      {/* Pencil body */}
      <rect x={35} y={60} width={50} height={340} rx={4} fill={AMBER} opacity={0.85} />
      <rect x={35} y={60} width={50} height={340} rx={4} fill="none" stroke={TX_LIGHT} strokeWidth={4} opacity={0.5} />
      {/* Pencil tip (triangle) */}
      <polygon points="60,0 35,60 85,60" fill={TX_LIGHT} opacity={0.9} />
      <polygon points="60,0 35,60 85,60" fill="none" stroke={TX_LIGHT} strokeWidth={4} opacity={0.6} />
      {/* Graphite core */}
      <polygon points="60,0 50,35 70,35" fill={BG_DARK} opacity={0.8} />
      {/* Eraser band */}
      <rect x={35} y={400} width={50} height={20} rx={3} fill={PINK} opacity={0.7} />
      <rect x={35} y={400} width={50} height={20} rx={3} fill="none" stroke={TX_LIGHT} strokeWidth={4} opacity={0.4} />
      {/* Eraser */}
      <rect x={38} y={420} width={44} height={40} rx={6} fill={RED} opacity={0.8} />
      <rect x={38} y={420} width={44} height={40} rx={6} fill="none" stroke={TX_LIGHT} strokeWidth={4} opacity={0.4} />
      {/* Detail lines on body */}
      <line x1={45} y1={120} x2={45} y2={380} stroke={TX_LIGHT} strokeWidth={1.5} opacity={0.15} />
      <line x1={75} y1={120} x2={75} y2={380} stroke={TX_LIGHT} strokeWidth={1.5} opacity={0.15} />
    </svg>
  );
};

// ─── SPEECH BUBBLE (with optional X mark) ──────────────────────────────────
const SpeechBubble: React.FC<{ x: number; y: number; w: number; h: number; color: string; crossed: boolean; opacity: number; scale: number }> = ({ x, y, w, h, color, crossed, opacity, scale }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
    {/* Bubble body */}
    <rect x={0} y={0} width={w} height={h} rx={18} fill={color} opacity={0.85} />
    <rect x={0} y={0} width={w} height={h} rx={18} fill="none" stroke={TX_LIGHT} strokeWidth={4} opacity={0.4} />
    {/* Tail */}
    <polygon points={`${w * 0.3},${h} ${w * 0.35},${h + 20} ${w * 0.5},${h}`} fill={color} opacity={0.85} />
    {/* Lines inside bubble (text placeholder) */}
    <line x1={16} y1={h * 0.35} x2={w - 16} y2={h * 0.35} stroke={TX_LIGHT} strokeWidth={4} opacity={0.25} />
    <line x1={16} y1={h * 0.65} x2={w * 0.6} y2={h * 0.65} stroke={TX_LIGHT} strokeWidth={4} opacity={0.2} />
    {/* X mark if crossed */}
    {crossed && (
      <>
        <line x1={w * 0.15} y1={h * 0.15} x2={w * 0.85} y2={h * 0.85} stroke={RED} strokeWidth={6} strokeLinecap="round" />
        <line x1={w * 0.85} y1={h * 0.15} x2={w * 0.15} y2={h * 0.85} stroke={RED} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
  </g>
);

// ─── ERASER SVG ────────────────────────────────────────────────────────────
const EraserVisual: React.FC<{ fl: number; size: number; opacity: number }> = ({ fl, size, opacity }) => {
  const wobble = Math.sin(fl * 0.1) * 3;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 200 120"
      style={{ transform: `rotate(${wobble - 8}deg)`, opacity, transformOrigin: "center center" }}>
      {/* Eraser body */}
      <rect x={10} y={20} width={180} height={80} rx={12} fill={PINK} opacity={0.85} />
      <rect x={10} y={20} width={180} height={80} rx={12} fill="none" stroke={TX_LIGHT} strokeWidth={5} opacity={0.5} />
      {/* Eraser band */}
      <rect x={10} y={20} width={60} height={80} rx={12} fill={RED} opacity={0.7} />
      <rect x={10} y={20} width={60} height={80} rx={12} fill="none" stroke={TX_LIGHT} strokeWidth={5} opacity={0.4} />
      {/* Crumbs (erasing effect) */}
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={200 + i * 12 + Math.sin(fl * 0.2 + i) * 5} cy={80 + Math.cos(fl * 0.15 + i * 2) * 15}
          r={3 + random(`er${i}`) * 3} fill={PINK} opacity={0.4 + random(`ero${i}`) * 0.3} />
      ))}
      {/* Label */}
      <text x={130} y={70} textAnchor="middle" fontSize={22} fill={TX_LIGHT} fontWeight={900} fontFamily={inter} opacity={0.6}>
        CLR
      </text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "huit MOTS" + giant pencil center-left
// Layout: RIGHT-ALIGNED, BASSE (y=1300-1500)
// Signature: swoosh + HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander (unique seeds)
  const wX = noise2D("s7c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("s7c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s7c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open (ITER-OH: max 1.15/3px)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-DOWN
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 300; const eY = eP * 200; const eS = 1 + eP * 0.1; const eRot = eP * -1.5; const eB = eP * 12;

  // Shake on accent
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

  // Pencil hero — visible from frame 0 at 60%
  const pencilOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pencilScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // Red swoosh — bottom-left to top-right diagonal
  const swooshP = sp(fl, 2, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // "huit" setup text — RIGHT-ALIGNED
  const setupP = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "MOTS" accent — CharStagger (scale explode)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // CharStagger for "MOTS"
  const motsChars = "MOTS".split("");
  const charStaggerDelays = motsChars.map((_, i) => IMPACT + i * 2);

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="8" f={fl} s="g7a" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 600, top: 400, width: 400, height: 400, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Pencil hero + Dots + Swoosh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s7d1" />
          {/* Giant pencil center-left */}
          <PencilVisual fl={fl} cx={340} cy={850} height={500} opacity={pencilOp} scale={pencilScale} />
          {/* Red swoosh diagonal */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 1970 C 200 1500, 400 1000, 540 700 S 900 200, 1130 -50" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.6} />
          </svg>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", right: 120, top: 1650, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80`, textAlign: "right" }}>
            copy.07 / mots
          </div>
        </div>

        {/* Z3 — Text RIGHT-ALIGNED BASSE (y=1300-1500) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "huit" setup */}
          <div style={{ position: "absolute", top: 1300, left: 120, right: 120, textAlign: "right", transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 400, color: `${TX_LIGHT}bb`, letterSpacing: "0em" }}>
              huit
            </span>
          </div>
          {/* "MOTS" accent — CharStagger, right-aligned */}
          <div style={{ position: "absolute", top: 1360, left: 120, right: 120, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ display: "inline-flex", justifyContent: "flex-end", width: "100%" }}>
                {motsChars.map((char, i) => {
                  const charP = sp(frame, charStaggerDelays[i], fps, { stiffness: 220, damping: 13, mass: 1.1 });
                  const cScale = interpolate(charP, [0, 1], [2.0, 1]);
                  const cOp = interpolate(charP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
                  const cBlur = interpolate(charP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
                  return (
                    <span key={i} style={{
                      display: "inline-block", fontFamily: inter, fontSize: 130, fontWeight: 900,
                      color: colorFlash < 1 ? "#ffffff" : CYAN,
                      textShadow: accentGlow, letterSpacing: "-0.02em",
                      transform: `scale(${cScale})`, opacity: cOp,
                      filter: cBlur > 0.1 ? `blur(${cBlur}px)` : undefined,
                      transformOrigin: "center bottom",
                    }}>
                      {char}
                    </span>
                  );
                })}
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="bk7a" />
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
// SCENE 2 — BUILD: "une phrase CLAIRE" + crossed-out speech bubbles
// Layout: CENTER-ALIGNED, HAUTE (y=300-500)
// Signature: cursors + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Wander
  const wX = noise2D("s7c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("s7c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s7c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from LEFT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit UP-LEFT
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -250; const eY = eP * -220; const eS = 1 + eP * 0.12; const eRot = eP * 2; const eB = eP * 15;

  // Shake
  const IMPACT = 9;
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

  // Speech bubbles — staggered entrance
  const bubble1P = sp(fl, 2, fps, SPRINGS.snappy);
  const bubble2P = sp(fl, 5, fps, SPRINGS.snappy);
  const bubble3P = sp(fl, 8, fps, SPRINGS.snappy);
  const cleanBubbleP = sp(fl, 14, fps, SPRINGS.elastic);

  // "une phrase" — SplitReveal
  const splitP = sp(fl, 4, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "CLAIRE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Cursor rain
  const cursors = Array.from({ length: 5 }, (_, i) => ({
    baseX: 150 + random(`c7x${i}`) * 780,
    baseY: -100 - random(`c7y${i}`) * 200,
    size: 90 + random(`c7s${i}`) * 30,
    rot: -25 + random(`c7r${i}`) * 50,
    speed: 4 + random(`c7sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="X" f={fl} s="g7b" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 400, top: 700, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Speech bubbles + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s7d2" />
          {/* Speech bubbles cluster — center area */}
          <svg width={800} height={600} viewBox="0 0 800 600" style={{ position: "absolute", left: 140, top: 700 }}>
            {/* 3 crossed-out bubbles */}
            <SpeechBubble x={20} y={10} w={200} h={100} color={`${HUD_GRAY}`} crossed={true}
              opacity={interpolate(bubble1P, [0, 1], [0, 0.85])} scale={interpolate(bubble1P, [0, 1], [0.3, 1])} />
            <SpeechBubble x={280} y={60} w={220} h={110} color={`${HUD_GRAY}`} crossed={true}
              opacity={interpolate(bubble2P, [0, 1], [0, 0.8])} scale={interpolate(bubble2P, [0, 1], [0.3, 1])} />
            <SpeechBubble x={120} y={200} w={180} h={90} color={`${HUD_GRAY}`} crossed={true}
              opacity={interpolate(bubble3P, [0, 1], [0, 0.75])} scale={interpolate(bubble3P, [0, 1], [0.3, 1])} />
            {/* Clean bubble — pops last, accent color */}
            <SpeechBubble x={380} y={300} w={260} h={120} color={CYAN} crossed={false}
              opacity={interpolate(cleanBubbleP, [0, 1], [0, 1])} scale={interpolate(cleanBubbleP, [0, 1], [0.2, 1])} />
          </svg>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx7${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.15 + random(`co7${i}`) * 0.15} />;
          })}
        </div>

        {/* Z3 — Text CENTER-ALIGNED HAUTE (y=300-500) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "une phrase" split reveal */}
          <div style={{ position: "absolute", top: 310, left: 120, right: 120, textAlign: "center", overflow: "hidden", height: 65 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb` }}>une phrase</span>
            </div>
          </div>
          {/* "CLAIRE" accent */}
          <div style={{ position: "absolute", top: 380, left: 120, right: 120, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 130, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em" }}>
                  CLAIRE
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 120, top: 1650, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70`, textAlign: "center", right: 120 }}>
            noise.killed / clarity.on
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="bk7b" />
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
// SCENE 3 — PAYOFF: "bat TOUT." + eraser + palette inversion + circle mask
// Layout: LEFT-ALIGNED, MÉDIANE (y=900-1100)
// Signature: inversion + circle mask + HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Wander
  const wX = noise2D("s7c3x", fl * 0.012, 0) * 10;
  const wY = noise2D("s7c3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s7c3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene) — exit blur ≤ 15px
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  const camX = wX + fl * 0.3;
  const camY = wY + fl * 0.15 + openY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Last frame residual 0.15
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — fl=2 start
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // Eraser inside circle — enters with mask
  const eraserOp = interpolate(maskP, [0.3, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "bat" + "TOUT." accent — KineticLine style (words at different speeds)
  const batP = sp(fl, INV_START + 4, fps, SPRINGS.snappy);
  const batOp = interpolate(batP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const batX = interpolate(batP, [0, 1], [-40, 0]);

  const toutP = sp(fl, INV_START + 8, fps, { stiffness: 200, damping: 14, mass: 1 });
  const toutScale = interpolate(toutP, [0, 1], [1.6, 1]);
  const toutOp = interpolate(toutP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const toutChroma = interpolate(toutP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  // Kinetic wobble on "bat" word
  const batWobble = Math.sin(fl * 0.08) * 4;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="CLR" f={fl} s="g7c" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.05)"} fontFamily={inter} />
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

        {/* Z2 — Circle mask with eraser + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s7d3" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 250, top: 350, width: 500, height: 500,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Eraser inside circle */}
            <div style={{ position: "absolute", left: 100, top: 160 }}>
              <EraserVisual fl={fl} size={280} opacity={eraserOp} />
            </div>
            {/* Eraser crumb dots inside circle */}
            <div style={{ position: "absolute", left: 50, top: 350, fontFamily: jetbrains, fontSize: 18,
              color: isLight ? BG_LIGHT : BG_DARK, opacity: eraserOp * 0.6 }}>
              erasing noise...
            </div>
          </div>
        </div>

        {/* Z3 — Text LEFT-ALIGNED MÉDIANE (y=900-1100) — camera wander compensation */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "bat" — kinetic wobble */}
          <div style={{ position: "absolute", top: 920, left: 140, right: 120 }}>
            <div style={{ transform: `translateX(${batX + batWobble}px)`, opacity: batOp }}>
              <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 400, color: txtColor, letterSpacing: "0em" }}>
                bat
              </span>
            </div>
          </div>
          {/* "TOUT." accent — KineticLine scale pop */}
          <div style={{ position: "absolute", top: 980, left: 140, right: 120 }}>
            <ChromaticAberration intensity={toutChroma}>
              <div style={{ transform: `scale(${toutScale})`, opacity: toutOp, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 130, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${PINK}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em" }}>
                  TOUT.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="bk7c" />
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
export const OutreachHudIter7: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Parent bg sync (ITER-OH4): match S3 palette inversion
  const INV_GLOBAL = 95 + 8; // S3 START + INV_START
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
