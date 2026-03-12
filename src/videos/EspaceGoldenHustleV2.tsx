/**
 * EspaceGoldenHustleV2 — Generated from storyboard: espace-golden-hustle.json
 *
 * Template: golden-hustle (vector)
 * Reference: references/pinterest/analyses/golden-hustle-cards.json
 *
 * S1: Standing silhouette (1200px) + neon spiral + smoke wisps → "INFINI"
 * S2: 5 numbered cards zigzag (225px each) + glow pulse → "ÉTOILES"
 * S3: Morphing blob + light streaks → "MONDES"
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { SplitReveal, Typewriter } from "../lib/toolkit";

/* ─── Palette (from storyboard JSON) ───────────────────────────── */
const BG_TOP = "#E8C832";
const BG_BOT = "#1A1500";
const NEON   = "#FFE44D";
const TX     = "#FFFFFF";
const TX_ALT = "#F5D442";
const BLOB   = "#4A3D10";
const BLOB_E = "#6B5A1A";

const { fontFamily: BEBAS } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

/* ─── Gold gradient background ─────────────────────────────────── */
const GoldBg: React.FC = () => (
  <div style={{ position: "absolute", inset: 0,
    background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOT} 100%)` }} />
);

/* ─── Silhouette (storyboard: 1200px tall, neon double-shadow) ─── */
const Silhouette: React.FC<{ fl: number; fps: number }> = ({ fl, fps }) => {
  // storyboard: "slides up from y=1920 to y=120 over 18 frames, spring stiff 40 damp 18 mass 1.3"
  const p = sp(fl, 2, fps, { stiffness: 40, damping: 18, mass: 1.3 });
  const slideY = interpolate(p, [0, 1], [1800, 0], { extrapolateRight: "clamp" });
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  // storyboard: "during: subtle horizontal sway via noise2D * 3px"
  const sway = noise2D("sil-sway", fl * 0.008, 0) * 3;

  const H = 1200; // storyboard: "1200px tall (62% of frame)"
  const W = 420;  // storyboard: "width 420"
  const neonFilter = "drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))";

  return (
    <div style={{
      position: "absolute", left: 330, top: 120, // storyboard: x=330, y=120
      transform: `translateY(${slideY}px) translateX(${sway}px)`,
      opacity: op,
    }}>
      <svg width={W} height={H} viewBox="0 0 210 840">
        {/* Head */}
        <ellipse cx={105} cy={50} rx={32} ry={40} fill="#0a0800" />
        {/* Body */}
        <path d="M 60 90 L 50 300 Q 48 400 55 500 L 70 840 L 140 840 L 155 500 Q 162 400 160 300 L 150 90 Z"
          fill="#0a0800" />
        {/* Neon rim-light — head+shoulders (DOUBLE drop-shadow per storyboard) */}
        <path d="M 60 90 Q 75 60 105 10 Q 135 60 150 90" fill="none"
          stroke={NEON} strokeWidth={4} style={{ filter: neonFilter }} />
        {/* V-neck lapel */}
        <path d="M 78 110 L 105 220 L 132 110" fill="none" stroke={NEON} strokeWidth={3}
          style={{ filter: "drop-shadow(0 0 8px #FFE44D)" }} />
        {/* Collar/tie negative space */}
        <rect x={95} y={92} width={20} height={45} fill="rgba(255,255,255,0.06)" rx={2} />
        {/* Shoulders */}
        <line x1={40} y1={120} x2={60} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5} />
        <line x1={170} y1={120} x2={150} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5} />
        {/* Trouser seams */}
        <line x1={85} y1={400} x2={75} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35} />
        <line x1={125} y1={400} x2={135} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35} />
        {/* Shoes */}
        <line x1={70} y1={835} x2={50} y2={840} stroke={NEON} strokeWidth={2.5} />
        <line x1={140} y1={835} x2={160} y2={840} stroke={NEON} strokeWidth={2.5} />
      </svg>
    </div>
  );
};

/* ─── Smoke Wisps (storyboard: 3 strands, sinusoidal sway ±15px) ─ */
const SmokeWisps: React.FC<{ fl: number; x: number; y: number }> = ({ fl, x, y }) => (
  <>
    {[0, 1, 2].map(i => {
      const xOff = Math.sin(fl * 0.05 + i * 1.5) * 15;
      const yOff = -(fl * 1.2 + i * 20) % 200;
      const op = Math.max(0, 0.35 - Math.abs(yOff) / 200 * 0.35);
      return (
        <div key={i} style={{
          position: "absolute", left: x + xOff + i * 8, top: y + yOff,
          width: 2, height: 40 + i * 10, borderRadius: 1, opacity: op,
          background: "linear-gradient(to top, rgba(255,255,255,0.3), transparent)",
        }} />
      );
    })}
  </>
);

/* ─── Neon Spiral (storyboard: 50-point, fl*0.15, radius 90) ───── */
const NeonSpiral: React.FC<{ fl: number; cx: number; cy: number }> = ({ fl, cx, cy }) => {
  // storyboard: "appears at frame 5 with opacity fade 0→0.5 over 4 frames"
  const op = interpolate(fl, [5, 9], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const angle = fl * 0.15;
  const pts = Array.from({ length: 50 }, (_, i) => {
    const a = angle + (i / 50) * Math.PI * 5;
    const r = (i / 50) * 90;
    return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <polyline points={pts} fill="none" stroke={NEON} strokeWidth={2.5} opacity={op}
      style={{ filter: "drop-shadow(0 0 6px #FFE44D) drop-shadow(0 0 12px rgba(255,228,77,0.3))" }} />
  );
};

/* ─── NumberCard (storyboard: 225px, zigzag, glow pulse) ────────── */
const NumberCard: React.FC<{
  n: number; x: number; y: number; fl: number; fps: number; d: number;
}> = ({ n, x, y, fl, fps, d }) => {
  // storyboard: "spring stiff 150 damp 18 mass 0.8 with eOutBack"
  const p = sp(fl, d, fps, { stiffness: 150, damping: 18, mass: 0.8 });
  const s = interpolate(p, [0, 1], [0.5, 1], { easing: eOutBack });
  // storyboard: "odd from LEFT (-160), even from RIGHT (+160)"
  const fromX = n % 2 === 1 ? -160 : 160;
  const tx = interpolate(p, [0, 1], [fromX, 0], { extrapolateRight: "clamp", easing: eOut });
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  // storyboard: "glow pulses via sine(fl*0.13), intensity 0.3 + sin*0.12"
  const glow = 0.3 + Math.sin(fl * 0.13) * 0.12;

  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: 225, height: 225, borderRadius: 16,
      border: `5px solid ${NEON}`,
      transform: `scale(${s}) translateX(${tx}px)`,
      opacity: op,
      boxShadow: `0 0 22px 8px rgba(255,228,77,${glow})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(10,8,0,0.25)",
    }}>
      <span style={{ fontSize: 100, fontFamily: INTER, fontWeight: 800, color: TX }}>{n}</span>
    </div>
  );
};

/* ─── Light Streaks (storyboard: 3 thin lines descending) ──────── */
const LightStreaks: React.FC<{ fl: number }> = ({ fl }) => {
  // storyboard: "appear at frame 24, 3 lines, speeds 1/1.5/2 px/frame"
  const baseOp = interpolate(fl, [24, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      {[
        { x: 380, speed: 1.0, h: 80, op: 0.08 },
        { x: 520, speed: 1.5, h: 100, op: 0.10 },
        { x: 660, speed: 2.0, h: 120, op: 0.12 },
      ].map((s, i) => {
        const yPos = (fl * s.speed * 3 + i * 150) % 800 + 300;
        return (
          <div key={i} style={{
            position: "absolute", left: s.x, top: yPos,
            width: 1.5, height: s.h, opacity: s.op * baseOp,
            background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.5), transparent)",
          }} />
        );
      })}
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   SCENE 1 — Hook: Silhouette + Neon Spiral + "INFINI"
   Storyboard: "Standing businessman 1200px, neon rim-light, spiral
   orbits near right hand. Text in lower third."
   ═══════════════════════════════════════════════════════════════════ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 80;
  if (frame > END) return null;
  const fl = frame;

  // Camera — from storyboard: enter from { scale:1.12, x:-50, y:25, rot:1, blur:10 }
  // spring: stiff 35, damp 18, mass 1.4
  const wX = noise2D("gh1x", fl * 0.012, 0) * 5; // storyboard: intensity 5
  const wY = noise2D("gh1y", fl * 0.012, 0.5) * 5;
  const wR = noise2D("gh1r", fl * 0.008, 0.2) * 0.2; // storyboard: rotation 0.2

  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;
  const oP = sp(fl, 0, fps, { stiffness: 35, damping: 18, mass: 1.4 });
  const oScale = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const oRot = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  // storyboard: "camera zoom creeps 1.0→1.12 over full scene" (slow zoom-in per reference)
  const zoomCreep = interpolate(fl, [0, END], [1.0, 1.12], { extrapolateRight: "clamp" });

  // Exit — storyboard: right-up, 350px, scale 1.08, blur 20, 8 frames
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eB = eP * 20;

  // Shake — storyboard: triggerFrame 14, intensity 7, decay 8
  const IMP = 14;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.5) * 7 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 4.8) * 5 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oRot;
  const camZ = wZ * oScale * zoomCreep * (1 + eP * 0.08);
  const camB = Math.max(oBlur, eB);

  // Accent "INFINI" — storyboard: delay 14, scale 2.2→1, spring(200/14/1.1)
  const acP = sp(fl, 14, fps, { stiffness: 200, damping: 14, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]); // NOT clamped — spring overshoot is the impact
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.6, 0.2, 0, 0], { extrapolateRight: "clamp" });
  // storyboard: "color flash white→textAlt at frame 16"
  const cFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Setup text — storyboard: delay 8, slides up 20px over 6 frames
  const tP = sp(fl, 8, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const tY = interpolate(tP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 — Ghost + glow (parallax 0.15) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ESPACE" f={fl} s="gh1g" fs={130} x={-60} y={300} r={5} c="rgba(0,0,0,0.07)" fontFamily={BEBAS} />
        </div>

        {/* Z1 — Silhouette + smoke (parallax 0.3) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(0.5px)" }}>
          <Silhouette fl={fl} fps={fps} />
          <SmokeWisps fl={fl} x={580} y={200} />
        </div>

        {/* Z2 — Neon spiral + dots (parallax 0.55) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={6} c={NEON} sp={0.3} sd="gh1d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <NeonSpiral fl={fl} cx={700} cy={350} />
          </svg>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Setup: "L'ESPACE" at y=1380 */}
          <div style={{
            position: "absolute", top: 1380, left: 80, right: 80, textAlign: "center",
            opacity: tOp, transform: `translateY(${tY}px)`,
          }}>
            <span style={{ fontSize: 32, fontFamily: INTER, fontWeight: 300, color: TX, letterSpacing: "0.08em" }}>
              L&apos;ESPACE
            </span>
          </div>
          {/* Accent: "INFINI" at y=1440, scale-explode */}
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 1440, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 130, fontFamily: BEBAS, fontWeight: 400,
                color: cFlash < 1 ? TX : TX_ALT,
                textShadow: cFlash >= 1 ? `0 0 50px ${NEON}50, 0 0 100px ${NEON}25` : "none",
              }}>INFINI</span>
            </div>
          </ChromaticAberration>
        </div>

        {/* Z4 — Bokeh (parallax -0.3) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={NEON} sd="ghbk1" />
        </div>
      </div>

      <LightLeak progress={llP} color={NEON} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   SCENE 2 — Cards zigzag + "ÉTOILES"
   Storyboard: "5 cards 225px in zigzag, odd=left even=right,
   stagger 3-frame intervals, glow pulse during"
   ═══════════════════════════════════════════════════════════════════ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76, END = 156;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — storyboard: enter from { scale:1.08, x:60, rot:-0.8, blur:10 }
  const wX = noise2D("gh2x", fl * 0.012, 0) * 5;
  const wY = noise2D("gh2y", fl * 0.012, 0.5) * 5;
  const wR = noise2D("gh2r", fl * 0.008, 0.2) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 45, damping: 20, mass: 1.3 });
  const oScale = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oRot = interpolate(oP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.1, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  // Exit — storyboard: left-down, 300px, blur 18, 8 frames
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -300;
  const eY = eP * 250;
  const eB = eP * 18;

  // Shake — storyboard: triggerFrame 18, intensity 8, decay 10
  const IMP = 18;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.7) * 8 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.1) * 5 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + eY + skY;
  const camR = wR + oRot;
  const camZ = wZ * oScale * (1 + eP * 0.08);
  const camB = Math.max(oBlur, eB);

  // Accent "ÉTOILES" — storyboard: delay 18, scale 2→1, spring(180/13/1.1)
  const acP = sp(fl, 18, fps, { stiffness: 180, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  // Setup — storyboard: SplitReveal at delay 10
  const tP = sp(fl, 10, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="étoiles" f={fl} s="gh2g" fs={100} x={250} y={180} r={4} c="rgba(0,0,0,0.06)" fontFamily={BEBAS} />
        </div>

        {/* Z1 — grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)` }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={TX} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
        </div>

        {/* Z2 — Cards (storyboard: zigzag x=162/648, y spacing 260, delays 3/6/9/12/15) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={NEON} sp={0.25} sd="gh2d" />
          <NumberCard n={1} x={162} y={120}  fl={fl} fps={fps} d={3} />
          <NumberCard n={2} x={648} y={380}  fl={fl} fps={fps} d={6} />
          <NumberCard n={3} x={162} y={640}  fl={fl} fps={fps} d={9} />
          <NumberCard n={4} x={648} y={900}  fl={fl} fps={fps} d={12} />
          <NumberCard n={5} x={162} y={1100} fl={fl} fps={fps} d={15} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1420, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <SplitReveal text="AU-DELÀ DES" delay={10} fontSize={32} fontWeight={300}
              fontFamily={INTER} color={TX} style={{ letterSpacing: "0.08em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 1470, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 130, fontFamily: BEBAS, fontWeight: 400, color: TX_ALT,
                textShadow: `0 0 50px ${NEON}50, 0 0 100px ${NEON}25`,
              }}>ÉTOILES</span>
            </div>
          </ChromaticAberration>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={NEON} sd="ghbk2" />
        </div>
      </div>

      <LightLeak progress={llP} color={NEON} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   SCENE 3 — Blob + Light Streaks + "MONDES"
   Storyboard: "Morphing ellipse blob, organic, light yellow bleed
   edge. Text ON the blob. Contemplative fade exit."
   ═══════════════════════════════════════════════════════════════════ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 152, END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — storyboard: enter from { scale:1.08, x:0, y:80, rot:0.5, blur:10 }
  const wX = noise2D("gh3x", fl * 0.01, 0) * 4;
  const wY = noise2D("gh3y", fl * 0.01, 0.4) * 4;
  const wR = noise2D("gh3r", fl * 0.006, 0.5) * 0.15;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 30, damping: 18, mass: 1.5 });
  const oScale = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const oRot = interpolate(oP, [0, 1], [0.5, 0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  // Exit — storyboard: fade, blur 6, 16 frames (contemplative ending)
  const eP = interpolate(frame, [END - 16, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eB2 = eP > 0.3 ? eP * 6 : 0;

  // Shake — storyboard: triggerFrame 20, intensity 6, decay 10
  const IMP = 20;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.3) * 6 * skD : 0;

  const camX = wX + skX;
  const camY = wY + oY;
  const camR = wR + oRot;
  const camZ = wZ * oScale;
  const camB = Math.max(oBlur, eB2);

  // Blob — storyboard: spring grow from rx=50/ry=60 to rx=350/ry=420
  const blobP = sp(fl, 2, fps, { stiffness: 18, damping: 14, mass: 1.5 });
  const blobGrow = interpolate(blobP, [0, 1], [0, 1], { extrapolateRight: "clamp" });
  const blobOp = interpolate(blobP, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" });
  const bT = fl * 0.04;
  // storyboard: "during: rx oscillates ±50, ry ±60, rotation sin(t*0.3)*6°"
  const blobRx = 50 + blobGrow * 300 + Math.sin(bT * 1.0) * 50;
  const blobRy = 60 + blobGrow * 360 + Math.cos(bT * 0.7) * 60;
  const blobRot = Math.sin(bT * 0.3) * 6;

  // Accent "MONDES" — storyboard: delay 20, scale 1.8→1, spring(130/14/1.2)
  const acP = sp(fl, 20, fps, { stiffness: 130, damping: 14, mass: 1.2 });
  const acScale = interpolate(acP, [0, 1], [1.8, 1]);
  const acOp = interpolate(acP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.08, 0.3, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [20, 23], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Setup — storyboard: Typewriter at delay 10
  const tP = sp(fl, 10, fps, { stiffness: 80, damping: 22, mass: 1 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: eOp }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="mondes" f={fl} s="gh3g" fs={120} x={-40} y={320} r={3} c="rgba(0,0,0,0.06)" fontFamily={BEBAS} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)` }} />

        {/* Z2 — Blob + light streaks + dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={NEON} sp={0.2} sd="gh3d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* Bleed edge (behind main blob) */}
            <ellipse cx={540} cy={700}
              rx={blobRx + 20} ry={blobRy + 25}
              fill={BLOB_E} opacity={0.3 * (blobOp / 0.9)}
              filter="url(#blobBlur)"
              transform={`rotate(${blobRot}, 540, 700)`} />
            {/* Main blob */}
            <ellipse cx={540} cy={700}
              rx={blobRx} ry={blobRy}
              fill={BLOB} opacity={blobOp}
              transform={`rotate(${blobRot}, 540, 700)`} />
            <defs>
              <filter id="blobBlur"><feGaussianBlur stdDeviation="12" /></filter>
            </defs>
          </svg>
          <LightStreaks fl={fl} />
        </div>

        {/* Z3 — Text ON the blob */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 620, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <Typewriter text="SE CACHENT DES" delay={10} speed={2} fontSize={32} fontWeight={300}
              fontFamily={INTER} color={TX} cursorColor={NEON}
              style={{ display: "inline-block", letterSpacing: "0.08em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 680, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 140, fontFamily: BEBAS, fontWeight: 400,
                color: cFlash < 1 ? TX : TX_ALT,
                textShadow: cFlash >= 1 ? `0 0 50px ${NEON}50, 0 0 100px ${NEON}25` : "none",
              }}>MONDES</span>
            </div>
          </ChromaticAberration>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={NEON} sd="ghbk3" />
        </div>
      </div>

      <LightLeak progress={llP} color={NEON} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════ */
export const EspaceGoldenHustleV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOT }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
