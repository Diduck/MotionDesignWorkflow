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

/* ─── golden-hustle palette (from template) ────────────────────── */
const BG_TOP = "#E8C832";
const BG_BOT = "#1A1500";
const NEON = "#FFE44D";
const TX_PRI = "#F5D442";
const TX_SEC = "#FFFFFF";
const BLOB_COL = "#4A3D10";
const BLOB_LIGHT = "#6B5A1A";

const { fontFamily: BEBAS } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

/* ─── Gold gradient BG ─────────────────────────────────────────── */
const GoldBg: React.FC = () => (
  <div style={{ position: "absolute", inset: 0,
    background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOT} 100%)` }} />
);

/* ─── Silhouette — reference: fills 60-80% of 1920px = 1150-1540px tall
     Standing businessman with neon rim-light on suit contours.
     DOUBLE drop-shadow per reference. ──────────────────────────── */
const SilhouetteFigure: React.FC<{ f: number; fps: number; d: number }> = ({ f, fps, d }) => {
  const p = sp(f, d, fps, { stiffness: 40, damping: 18, mass: 1.3 });
  const op = interpolate(p, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const H = 1200; // 62% of 1920
  const W = H * 0.35;
  return (
    <svg width={W} height={H} viewBox="0 0 210 840" style={{ opacity: op }}>
      {/* Head */}
      <ellipse cx={105} cy={50} rx={32} ry={40} fill="#0a0800" />
      {/* Torso */}
      <path d="M 60 90 L 50 300 Q 48 400 55 500 L 70 840 L 140 840 L 155 500 Q 162 400 160 300 L 150 90 Z"
        fill="#0a0800" />
      {/* Neon rim-light — shoulders + head */}
      <path d="M 60 90 Q 75 60 105 10 Q 135 60 150 90" fill="none"
        stroke={NEON} strokeWidth={4}
        style={{ filter: "drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))" }} />
      {/* Lapel V-neck */}
      <path d="M 78 110 L 105 220 L 132 110" fill="none" stroke={NEON} strokeWidth={3}
        style={{ filter: "drop-shadow(0 0 8px #FFE44D)" }} />
      {/* White collar/tie negative space */}
      <rect x={95} y={92} width={20} height={45} fill="rgba(255,255,255,0.06)" rx={2} />
      {/* Shoulder lines */}
      <line x1={40} y1={120} x2={60} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5} />
      <line x1={170} y1={120} x2={150} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5} />
      {/* Trouser seams */}
      <line x1={85} y1={400} x2={75} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35} />
      <line x1={125} y1={400} x2={135} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35} />
      {/* Shoe outlines */}
      <line x1={70} y1={835} x2={50} y2={840} stroke={NEON} strokeWidth={2.5} />
      <line x1={140} y1={835} x2={160} y2={840} stroke={NEON} strokeWidth={2.5} />
    </svg>
  );
};

/* ─── Numbered Card — reference: 120px source (576w) → 225px for 1080w
     Yellow neon border + glow pulse + white bold number ────────── */
const NumberCard: React.FC<{
  n: number; x: number; y: number; f: number; fps: number; d: number;
}> = ({ n, x, y, f, fps, d }) => {
  const SZ = 225; // reference-proportional
  const p = sp(f, d, fps, { stiffness: 150, damping: 18, mass: 0.8 });
  const s = interpolate(p, [0, 1], [0.5, 1], { easing: eOutBack });
  const glow = 0.3 + Math.sin(f * 0.13) * 0.12; // glow pulse per ref
  const fromX = n % 2 === 1 ? -160 : 160; // zigzag enter direction
  const tx = interpolate(p, [0, 1], [fromX, 0], { extrapolateRight: "clamp", easing: eOut });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: SZ, height: SZ, borderRadius: 16,
      border: `5px solid ${NEON}`,
      transform: `scale(${s}) translateX(${tx}px)`,
      opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
      boxShadow: `0 0 22px 8px rgba(255,228,77,${glow})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(10,8,0,0.25)",
    }}>
      <span style={{
        fontSize: 100, fontFamily: INTER, fontWeight: 800, color: TX_SEC,
      }}>{n}</span>
    </div>
  );
};

/* ─── Neon Spiral — orbits around a point. Reference signature. ── */
const NeonSpiral: React.FC<{ f: number; cx: number; cy: number; r?: number }> = ({ f, cx, cy, r = 80 }) => {
  const angle = f * 0.15;
  const pts = Array.from({ length: 50 }, (_, i) => {
    const a = angle + (i / 50) * Math.PI * 5;
    const ri = (i / 50) * r;
    return `${cx + Math.cos(a) * ri},${cy + Math.sin(a) * ri}`;
  }).join(" ");
  return (
    <polyline points={pts} fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.5}
      style={{ filter: "drop-shadow(0 0 6px #FFE44D)" }} />
  );
};

/* ─── Smoke Wisps — sinusoidal strands rising ──────────────────── */
const SmokeWisps: React.FC<{ f: number; x: number; y: number; n?: number }> = ({ f, x, y, n = 4 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const xOff = Math.sin(f * 0.05 + i * 1.5) * 15;
      const yOff = -(f * 1.2 + i * 20) % 200;
      const op = Math.max(0, 0.35 - Math.abs(yOff) / 200 * 0.35);
      return (
        <div key={i} style={{
          position: "absolute", left: x + xOff + i * 8, top: y + yOff,
          width: 2, height: 40 + i * 10, borderRadius: 1, opacity: op,
          background: `linear-gradient(to top, rgba(255,255,255,0.3), transparent)`,
        }} />
      );
    })}
  </>
);

/* ═══════════════════════════════════════════════════════════════════
   SCENE 1 — Hook: Standing silhouette (1200px tall) + neon spiral
             + "L'ESPACE INFINI" in lower third
   Reference: "figure occupies ~70% vertical space"
   ═══════════════════════════════════════════════════════════════════ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 80;
  if (frame > END) return null;
  const fl = frame;

  // Camera
  const wX = noise2D("gh1x", fl * 0.012, 0) * 5;
  const wY = noise2D("gh1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("gh1r", fl * 0.008, 0.2) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;

  // Reference: "slow zoom-in, figure drifts" → scale 1.0 → 1.12
  const oP = sp(fl, 0, fps, { stiffness: 25, damping: 16, mass: 1.5 });
  const oScale = interpolate(fl, [0, END], [1.0, 1.12], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.08, 1], [10, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350, eB = eP * 20;

  const IMP = 14;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.5) * 3 * skD : 0;

  const camX = wX + eX + skX;
  const camY = wY;
  const camZ = wZ * oScale * (1 + eP * 0.08);
  const camB = Math.max(oBlur, eB);

  // Accent "INFINI"
  const acD = 12;
  const acP = sp(fl, acD, fps, { stiffness: 200, damping: 14, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]); // NOT clamped
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.6, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMP, IMP + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Setup text
  const tP = sp(fl, 6, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 — Ghost + glow */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="espace" f={fl} s="gh1g" fs={130} x={-60} y={300} r={5} c="rgba(0,0,0,0.07)" fontFamily={BEBAS} />
        </div>

        {/* Z1 — Silhouette (1200px tall, centered) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(0.5px)" }}>
          <div style={{ position: "absolute", left: 540 - 210, top: 120 }}>
            <SilhouetteFigure f={fl} fps={fps} d={2} />
          </div>
          <SmokeWisps f={fl} x={580} y={200} n={3} />
        </div>

        {/* Z2 — Neon spiral + dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={6} c={NEON} sp={0.3} sd="gh1d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <NeonSpiral f={fl} cx={700} cy={350} r={90} />
          </svg>
        </div>

        {/* Z3 — Text in lower third (ref: 55-70% from top = y=1056-1344) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1380, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <span style={{ fontSize: 32, fontFamily: INTER, fontWeight: 300, color: TX_SEC, letterSpacing: "0.08em" }}>
              L&apos;ESPACE
            </span>
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 1430, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 130, fontFamily: BEBAS, fontWeight: 400, color: TX_PRI,
                textShadow: cFlash >= 1
                  ? `0 2px 18px rgba(0,0,0,0.65), 0 0 50px ${NEON}50`
                  : `0 2px 18px rgba(0,0,0,0.65)`,
              }}>INFINI</span>
            </div>
          </ChromaticAberration>
        </div>

        {/* Z4 — Bokeh */}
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
   SCENE 2 — Numbered cards zigzag + "ÉTOILES"
   Reference: "Five numbered square cards arranged in staggered zigzag"
   Cards 225px, odd at x=162, even at x=648, 260px vertical spacing
   ═══════════════════════════════════════════════════════════════════ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76, END = 156;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("gh2x", fl * 0.012, 0) * 5;
  const wY = noise2D("gh2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("gh2r", fl * 0.008, 0.2) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 45, damping: 20, mass: 1.3 });
  const oScale = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.1, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -300, eB = eP * 18;

  const IMP = 18;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.7) * 4 * skD : 0;

  const camX = wX + eX + skX;
  const camY = wY;
  const camZ = wZ * oScale * (1 + eP * 0.08);
  const camB = Math.max(oBlur, eB);

  const acD = 16;
  const acP = sp(fl, acD, fps, { stiffness: 180, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  const tP = sp(fl, 8, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="étoiles" f={fl} s="gh2g" fs={100} x={250} y={180} r={4} c="rgba(0,0,0,0.06)" fontFamily={BEBAS} />
        </div>

        {/* Z1 — empty for depth */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)` }} />

        {/* Z2 — Cards in zigzag (reference positions scaled to 1080) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={NEON} sp={0.25} sd="gh2d" />
          {/* odd=162, even=648, 260px vertical spacing, starting at y=120 */}
          <NumberCard n={1} x={162} y={120} f={fl} fps={fps} d={3} />
          <NumberCard n={2} x={648} y={380} f={fl} fps={fps} d={6} />
          <NumberCard n={3} x={162} y={640} f={fl} fps={fps} d={9} />
          <NumberCard n={4} x={648} y={900} f={fl} fps={fps} d={12} />
          <NumberCard n={5} x={162} y={1100} f={fl} fps={fps} d={15} />
        </div>

        {/* Z3 — Text in lower third */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1420, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <SplitReveal text="AU-DELÀ DES" delay={8} fontSize={32} fontWeight={300}
              fontFamily={INTER} color={TX_SEC} style={{ letterSpacing: "0.08em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 1470, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 130, fontFamily: BEBAS, fontWeight: 400, color: TX_PRI,
                textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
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
   SCENE 3 — Liquid blob transition + "MONDES" on blob surface
   Reference: "Organic dark-olive blob morphs across screen, soft edges
   with light yellow bleeding at borders"
   ═══════════════════════════════════════════════════════════════════ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 152, END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("gh3x", fl * 0.01, 0) * 4;
  const wY = noise2D("gh3y", fl * 0.008, 0.4) * 3;
  const wR = noise2D("gh3r", fl * 0.006, 0.5) * 0.15;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 30, damping: 18, mass: 1.5 });
  const oScale = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 16, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMP = 20;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.3) * 3 * skD : 0;

  const camX = wX + skX;
  const camY = wY;
  const camZ = wZ * oScale;
  const camB = Math.max(oBlur, eP > 0.3 ? eP * 6 : 0);

  // Blob morph — reference: morphing organic shape covering large portion
  const blobP = sp(fl, 2, fps, { stiffness: 18, damping: 14, mass: 1.5 });
  const blobT = fl * 0.04;
  // Blob covers ~60% of screen width
  const blobRx = 350 + Math.sin(blobT) * 50;
  const blobRy = 420 + Math.cos(blobT * 0.7) * 60;

  // Accent
  const acD = 18;
  const acP = sp(fl, acD, fps, { stiffness: 130, damping: 14, mass: 1.2 });
  const acOp = interpolate(acP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const acCol = interpolate(fl, [IMP, IMP + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tP = sp(fl, 10, fps, { stiffness: 80, damping: 22, mass: 1 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: eOp }}>
      <GoldBg />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="mondes" f={fl} s="gh3g" fs={120} x={-40} y={320} r={3} c="rgba(0,0,0,0.06)" fontFamily={BEBAS} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)` }} />

        {/* Z2 — Morphing blob (reference: dark olive with light yellow bleed) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={NEON} sp={0.2} sd="gh3d" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* Light yellow bleed edge (larger, blurred) */}
            <ellipse cx={540} cy={700}
              rx={blobRx + 20} ry={blobRy + 25}
              fill={BLOB_LIGHT} opacity={0.3}
              filter="url(#blobEdge)"
              transform={`rotate(${Math.sin(blobT * 0.3) * 8}, 540, 700)`} />
            {/* Main blob */}
            <ellipse cx={540} cy={700}
              rx={blobRx} ry={blobRy}
              fill={BLOB_COL}
              opacity={interpolate(blobP, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" })}
              transform={`rotate(${Math.sin(blobT * 0.3) * 6}, 540, 700)`} />
            <defs>
              <filter id="blobEdge"><feGaussianBlur stdDeviation="12" /></filter>
            </defs>
          </svg>
        </div>

        {/* Z3 — Text ON the blob (reference: visible through/on blob surface) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 620, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <Typewriter text="SE CACHENT DES" delay={10} speed={2} fontSize={32} fontWeight={300}
              fontFamily={INTER} color={TX_SEC} cursorColor={NEON}
              style={{ display: "inline-block", letterSpacing: "0.08em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{
              position: "absolute", top: 680, left: 80, right: 80, textAlign: "center",
              opacity: acOp, transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 140, fontFamily: BEBAS, fontWeight: 400,
                color: acCol < 1 ? TX_SEC : TX_PRI,
                textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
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
