import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { TextScramble, Typewriter } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

/* ─── minimal-brain palette ────────────────────────────────────── */
const BG = "#f5f5f5";
const ACCENT = "#d4382c";
const HERO = "#e8706a";
const TX = "#1a1a1a";
const SUBTLE = "#d5d5d5";
const GRID = "#c8c8c8";
const PIN = "#b0b0b0";
const ZIG = "#2a2a2a";

/* ─── Fonts ────────────────────────────────────────────────────── */
const { fontFamily: INTER } = loadInter("normal", {
  weights: ["400", "900"], subsets: ["latin"],
});
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", {
  weights: ["700"], subsets: ["latin"],
});

/* ─── Reusable template elements ───────────────────────────────── */
const PinNeedle: React.FC<{
  x: number; y: number; h: number; f: number; d: number; fps: number;
}> = ({ x, y, h, f, d, fps }) => {
  const p = sp(f, d, fps, { stiffness: 50, damping: 20, mass: 1.2 });
  const op = interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  return (
    <g opacity={op}>
      <polygon points={`${x - 6},${y} ${x + 6},${y} ${x},${y + 10}`} fill={PIN} />
      <line x1={x} y1={y + 10} x2={x} y2={y + h}
        stroke={PIN} strokeWidth={2}
        strokeDasharray={h} strokeDashoffset={h * (1 - p)} />
    </g>
  );
};

const Zigzag: React.FC<{
  x: number; y: number; f: number; d: number; fps: number; flip?: boolean;
}> = ({ x, y, f, d, fps, flip }) => {
  const p = sp(f, d, fps, { stiffness: 120, damping: 20, mass: 0.8 });
  return (
    <polyline
      points={`${x},${y} ${x + 10},${y + 12} ${x},${y + 24} ${x + 10},${y + 36}`}
      fill="none" stroke={ZIG} strokeWidth={2} strokeLinecap="round"
      opacity={interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })}
      transform={`translate(${interpolate(p, [0, 1], [flip ? 40 : -40, 0])}, 0)`}
    />
  );
};

const DotGrid: React.FC<{ op?: number }> = ({ op = 0.3 }) => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none",
    background: `radial-gradient(circle, ${GRID} 1px, transparent 1px)`,
    backgroundSize: "20px 20px", opacity: op,
  }} />
);

const Swoosh: React.FC<{ side: "right" | "left"; draw: number }> = ({ side, draw }) => (
  <path
    d={side === "right"
      ? "M 850 100 Q 950 500 800 900 Q 700 1300 850 1800"
      : "M 230 100 Q 130 500 280 900 Q 380 1300 230 1800"}
    fill="none" stroke={SUBTLE} strokeWidth={1.5}
    strokeDasharray={2000} strokeDashoffset={2000 * (1 - draw)} opacity={0.2}
  />
);

const GridLines: React.FC = () => (
  <>
    {Array.from({ length: 13 }, (_, i) => (
      <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
        stroke={TX} strokeWidth={0.5} opacity={0.04} />
    ))}
    {Array.from({ length: 22 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
        stroke={TX} strokeWidth={0.5} opacity={0.04} />
    ))}
  </>
);

/* ═══════════════════════════════════════════════════════════════════
   SCENE 1 — HOOK: "l'espace" → INFINI → "sans fin"
   Layout: Centered hero (nebula orb) + pin-needle + text below
   Camera: zoom-out reveal from left
   ═══════════════════════════════════════════════════════════════════ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 80;
  if (frame > END) return null;
  const fl = frame;

  // ── Camera ──
  const wX = noise2D("c1x", fl * 0.012, 0) * 6;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 5;
  const wR = noise2D("c1r", fl * 0.008, 0.3) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 40, damping: 18, mass: 1.4 });
  const oScale = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-60, 0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.12, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 300, eY = eP * -150, eS = 1 + eP * 0.12, eB = eP * 20;

  // Shake
  const IMP = 15;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.5) * 3 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 4.3) * 2 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + eY + skY;
  const camZ = wZ * oScale * eS;
  const camB = Math.max(oBlur, eB);

  // ── Accent "INFINI" ──
  const acD = 12;
  const acP = sp(fl, acD, fps, { stiffness: 180, damping: 14, mass: 1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]); // overshoot NOT clamped
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.6, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMP, IMP + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 50px ${ACCENT}40, 0 0 100px ${ACCENT}20` : "none";

  // ── Setup/support text ──
  const t1P = sp(fl, 6, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const t1y = interpolate(t1P, [0, 1], [18, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1P, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  const t3P = sp(fl, 22, fps, { stiffness: 80, damping: 22, mass: 1 });
  const t3y = interpolate(t3P, [0, 1], [12, 0], { extrapolateRight: "clamp", easing: eOut });
  const t3op = interpolate(t3P, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  // ── Hero image ──
  const imgP = sp(fl, 2, fps, { stiffness: 45, damping: 16, mass: 1.2 });
  const imgS = interpolate(imgP, [0, 1], [0.2, 1], { easing: eOutBack });
  const imgG = interpolate(imgP, [0, 0.5, 1], [1, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgF = Math.sin(fl * 0.06) * 4;

  const ringP = sp(fl, IMP, fps, { stiffness: 35, damping: 20, mass: 1 });
  const ringOp = interpolate(ringP, [0, 0.2, 0.7, 1], [0, 0.2, 0.04, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const swooshP = sp(fl, 1, fps, { stiffness: 25, damping: 18, mass: 1.3 });
  const swooshD = interpolate(swooshP, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowP = 0.12 + Math.sin(fl * 0.05) * 0.05;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="infini" f={fl} s="g1" fs={130} x={-40} y={380} r={5} c="rgba(0,0,0,0.035)" fontFamily={INTER} />
          <div style={{ position: "absolute", left: 240, top: 440, width: 600, height: 600, borderRadius: "50%",
            background: `radial-gradient(circle, ${HERO}${Math.round(glowP * 255).toString(16).padStart(2, "0")} 0%, transparent 55%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(0.5px)" }}>
          <DotGrid />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <GridLines />
            <Swoosh side="right" draw={swooshD} />
            <PinNeedle x={540} y={920} h={180} f={fl} d={4} fps={fps} />
            <Zigzag x={100} y={220} f={fl} d={6} fps={fps} />
            <Zigzag x={960} y={1680} f={fl} d={8} fps={fps} flip />
          </svg>
        </div>

        {/* Z2 — Hero */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={10} c={TX} sp={0.3} sd="s1" />
          <div style={{
            position: "absolute", left: 540 - 180, top: 520, width: 360, height: 360,
            transform: `scale(${imgS}) translateY(${imgF}px)`,
            filter: `grayscale(${imgG}) drop-shadow(0px 8px 12px rgba(0,0,0,0.06))`,
          }}>
            {/* ⚠ delay/exitFrame = GLOBAL frames */}
            <AnimatedImage src="generated/nebula-orb.png" entrance="scale-rotate"
              width={360} height={360} delay={START + 2} exitFrame={END - 10} exitDuration={8} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={540} cy={700} r={220 * ringP} fill="none" stroke={HERO} strokeWidth={1.5} opacity={ringOp} />
            <circle cx={540} cy={700} r={280 * ringP} fill="none" stroke={HERO} strokeWidth={0.8} opacity={ringOp * 0.4} />
          </svg>
        </div>

        {/* Z3 — Text (no parallax, safe zone) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 960, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: 22, fontFamily: INTER, fontWeight: 400, color: TX, letterSpacing: "0.1em",
              textTransform: "uppercase" as const }}>l&apos;espace</span>
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{ position: "absolute", top: 1000, left: 80, right: 80, textAlign: "center",
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "center center" }}>
              <TextScramble text="INFINI" delay={acD} duration={14} fontSize={52} fontWeight={700}
                fontFamily={PLAYFAIR} color={cFlash < 1 ? TX : ACCENT} scrambleColor={SUBTLE}
                style={{ fontStyle: "italic", textShadow: acGlow, letterSpacing: "0.02em" }} />
            </div>
          </ChromaticAberration>
          <div style={{ position: "absolute", top: 1080, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t3y}px)`, opacity: t3op }}>
            <span style={{ fontSize: 20, fontFamily: INTER, fontWeight: 400, color: TX, letterSpacing: "0.08em" }}>sans fin</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={SUBTLE} sd="bk1" />
        </div>
      </div>

      <LightLeak progress={llP} color={HERO} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(245,245,245,0.5)" />
      <Grain opacity={0.02} />
      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   SCENE 2 — "au-delà des" → ÉTOILES
   Layout: Split — text LEFT, telescope hero RIGHT
   Camera: gentle swing from right (MAX 40px translate!)
   ═══════════════════════════════════════════════════════════════════ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76, END = 156;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── Camera ──
  const wX = noise2D("c2x", fl * 0.012, 0) * 6;
  const wY = noise2D("c2y", fl * 0.01, 0.6) * 5;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 45, damping: 20, mass: 1.3 });
  const oX = interpolate(oP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const oScale = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oRot = interpolate(oP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0, 0.12, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350, eY = eP * 250, eS = 1 + eP * 0.12, eB = eP * 20;

  const IMP = 16;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.9) * 4 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 4.8) * 2.5 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + eY + skY;
  const camR = wR + oRot;
  const camZ = wZ * oScale * eS;
  const camB = Math.max(oBlur, eB);

  // ── Accent "ÉTOILES" ──
  const acD = 14;
  const acP = sp(fl, acD, fps, { stiffness: 200, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2, 1]); // NOT clamped
  const acOp = interpolate(acP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.05, 0.25, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMP + 1, IMP + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 50px ${ACCENT}40, 0 0 100px ${ACCENT}20` : "none";

  // ── Setup text ──
  const t1P = sp(fl, 6, fps, { stiffness: 120, damping: 22, mass: 0.9 });
  const t1x = interpolate(t1P, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1P, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  // ── Hero image ──
  const imgP = sp(fl, 3, fps, { stiffness: 40, damping: 16, mass: 1.3 });
  const imgS = interpolate(imgP, [0, 1], [0.15, 1], { easing: eOutBack });
  const imgG = interpolate(imgP, [0, 0.4, 1], [1, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgF = Math.sin(fl * 0.07) * 4;

  const swooshP = sp(fl, 1, fps, { stiffness: 25, damping: 18, mass: 1.3 });
  const swooshD = interpolate(swooshP, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });
  const lnP = sp(fl, 5, fps, { stiffness: 40, damping: 18, mass: 1 });

  const ringP = sp(fl, IMP, fps, { stiffness: 30, damping: 20, mass: 1 });
  const ringOp = interpolate(ringP, [0.1, 0.5, 1], [0, 0.18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const glowP = 0.1 + Math.sin(fl * 0.05) * 0.04;
  const llP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="étoiles" f={fl} s="g2" fs={100} x={350} y={250} r={4} c="rgba(0,0,0,0.03)" fontFamily={INTER} />
          <div style={{ position: "absolute", right: 60, top: 530, width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${HERO}${Math.round(glowP * 255).toString(16).padStart(2, "0")} 0%, transparent 50%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(0.5px)" }}>
          <DotGrid />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <GridLines />
            <Swoosh side="right" draw={swooshD} />
            <line x1={200} y1={860} x2={200 + 300 * lnP} y2={860}
              stroke={HERO} strokeWidth={1.5} strokeLinecap="round" opacity={0.2} />
          </svg>
        </div>

        {/* Z2 — Hero */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX} sp={0.3} sd="s2" />
          {/* ⚠ delay/exitFrame = GLOBAL frames (START+N, END-N) */}
          <div style={{
            position: "absolute", left: 530, top: 480, width: 460, height: 550,
            transform: `scale(${imgS}) translateY(${imgF}px)`,
            filter: `grayscale(${imgG}) drop-shadow(0px 8px 14px rgba(0,0,0,0.06))`,
          }}>
            <AnimatedImage src="generated/telescope-3d.png" entrance="arc-entrance"
              width={460} height={550} delay={START + 3} exitFrame={END - 10} exitDuration={8} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={760} cy={755} r={180 * ringP} fill="none" stroke={HERO} strokeWidth={1.5} opacity={ringOp} />
          </svg>
        </div>

        {/* Z3 — Text LEFT (safe zone: left=200) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 200, top: 800,
            transform: `translateX(${t1x}px)`, opacity: t1op }}>
            <span style={{ fontSize: 22, fontFamily: INTER, fontWeight: 400, color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const }}>au-delà des</span>
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{ position: "absolute", left: 200, top: 840,
              transform: `scale(${acScale})`, opacity: acOp,
              filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
              transformOrigin: "center center" }}>
              <span style={{ fontSize: 52, fontFamily: PLAYFAIR, fontWeight: 700, fontStyle: "italic",
                color: cFlash < 1 ? TX : ACCENT, textShadow: acGlow, letterSpacing: "0.02em" }}>ÉTOILES</span>
            </div>
          </ChromaticAberration>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={SUBTLE} sd="bk2" />
        </div>
      </div>

      <LightLeak progress={llP} color={HERO} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(245,245,245,0.5)" />
      <Grain opacity={0.02} />
      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   SCENE 3 — "se cachent des" → MONDES → "inexplorés"
   Layout: Planet hero centered + text below
   Camera: drop from bottom (140px only)
   ═══════════════════════════════════════════════════════════════════ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 152, END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── Camera ──
  const wX = noise2D("c3x", fl * 0.01, 0) * 6;
  const wY = noise2D("c3y", fl * 0.008, 0.4) * 4;
  const wR = noise2D("c3r", fl * 0.006, 0.6) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;

  const oP = sp(fl, 0, fps, { stiffness: 40, damping: 18, mass: 1.5 });
  const oScale = interpolate(oP, [0, 1], [1.14, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [140, 0], { extrapolateRight: "clamp", easing: eOut });
  const oBlur = interpolate(oP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 16, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.05, eB2 = eP * 6;

  const IMP = 20;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.5) * 3.5 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 4.2) * 2 * skD : 0;

  const camX = wX + skX;
  const camY = wY + oY + skY;
  const camZ = wZ * oScale * eS;
  const camB = Math.max(oBlur, eB2);

  // ── Accent "MONDES" split reveal ──
  const acD = 18;
  const acP = sp(fl, acD, fps, { stiffness: 100, damping: 14, mass: 1.2 });
  const acSplit = interpolate(acP, [0, 1], [28, 0]);
  const acOp = interpolate(acP, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.08, 0.35, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const acCol = interpolate(fl, [IMP, IMP + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const acGlow = acCol >= 1 ? `0 0 50px ${ACCENT}40, 0 0 100px ${ACCENT}20, 0 0 160px ${ACCENT}10` : "none";
  const halfH = 28;

  // ── Text ──
  const t1P = sp(fl, 10, fps, { stiffness: 80, damping: 22, mass: 1 });
  const t1y = interpolate(t1P, [0, 1], [15, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1P, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });
  const typeD = 32;

  // ── Hero image ──
  const imgP = sp(fl, 2, fps, { stiffness: 35, damping: 16, mass: 1.3 });
  const imgS = interpolate(imgP, [0, 1], [0.2, 1], { easing: eOutBack });
  const imgG = interpolate(imgP, [0, 0.5, 1], [1, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgF = Math.sin(fl * 0.06) * 4;
  const imgR = Math.sin(fl * 0.03) * 1.5;

  const swooshP = sp(fl, 1, fps, { stiffness: 25, damping: 18, mass: 1.3 });
  const swooshD = interpolate(swooshP, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });

  const glowP = 0.14 + Math.sin(fl * 0.06) * 0.06;
  const rayP = sp(fl, IMP, fps, { stiffness: 25, damping: 18, mass: 1.2 });
  const rayOp = interpolate(rayP, [0, 0.3, 0.8, 1], [0, 0.1, 0.02, 0], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: eOp }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="mondes" f={fl} s="g3" fs={130} x={-30} y={440} r={3} c="rgba(0,0,0,0.035)" fontFamily={INTER} />
          <div style={{ position: "absolute", left: 240, top: 430, width: 600, height: 600, borderRadius: "50%",
            background: `radial-gradient(circle, ${HERO}${Math.round(glowP * 255).toString(16).padStart(2, "0")} 0%, transparent 50%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(0.5px)" }}>
          <DotGrid />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <GridLines />
            <Swoosh side="left" draw={swooshD} />
            <Zigzag x={960} y={250} f={fl} d={5} fps={fps} flip />
            <Zigzag x={100} y={1680} f={fl} d={7} fps={fps} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + random(`r3${i}`) * 0.3;
              const len = (70 + random(`r3l${i}`) * 50) * rayP;
              return <line key={i} x1={540} y1={1030} x2={540 + Math.cos(a) * len} y2={1030 + Math.sin(a) * len}
                stroke={HERO} strokeWidth={1.5} opacity={rayOp} strokeLinecap="round" />;
            })}
          </svg>
        </div>

        {/* Z2 — Hero */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={TX} sp={0.2} sd="s3" />
          {/* ⚠ delay/exitFrame = GLOBAL frames */}
          <div style={{
            position: "absolute", left: 310, top: 480, width: 460, height: 460,
            transform: `scale(${imgS}) translateY(${imgF}px) rotate(${imgR}deg)`,
            filter: `grayscale(${imgG}) drop-shadow(0px 10px 16px rgba(0,0,0,0.06))`,
          }}>
            <AnimatedImage src="generated/planet-rings.png" entrance="mask-circle"
              width={460} height={460} delay={START + 2} exitFrame={END - 14} exitDuration={10} />
          </div>
        </div>

        {/* Z3 — Text (centered, safe zone) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1000, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: 22, fontFamily: INTER, fontWeight: 400, color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const }}>se cachent des</span>
          </div>
          <ChromaticAberration intensity={acChroma}>
            <div style={{ position: "absolute", top: 1045, left: 80, right: 80, textAlign: "center",
              opacity: acOp, filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined }}>
              <div style={{ position: "relative", display: "inline-block", height: 64, lineHeight: "64px", overflow: "hidden" }}>
                <div style={{ clipPath: `inset(0 0 ${halfH}px 0)`, transform: `translateY(${-acSplit}px)` }}>
                  <span style={{ fontSize: 52, fontFamily: PLAYFAIR, fontWeight: 700, fontStyle: "italic",
                    color: acCol < 1 ? TX : ACCENT, textShadow: acGlow, letterSpacing: "0.02em" }}>MONDES</span>
                </div>
                <div style={{ position: "absolute", inset: 0, clipPath: `inset(${halfH}px 0 0 0)`, transform: `translateY(${acSplit}px)` }}>
                  <span style={{ fontSize: 52, fontFamily: PLAYFAIR, fontWeight: 700, fontStyle: "italic",
                    color: acCol < 1 ? TX : ACCENT, textShadow: acGlow, letterSpacing: "0.02em" }}>MONDES</span>
                </div>
              </div>
            </div>
          </ChromaticAberration>
          <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center" }}>
            <Typewriter text="inexplorés" delay={typeD} speed={1.8} fontSize={20} fontWeight={400}
              fontFamily={INTER} color={TX} cursorColor={HERO}
              style={{ display: "inline-block", letterSpacing: "0.08em" }} />
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={SUBTLE} sd="bk3" />
        </div>
      </div>

      <LightLeak progress={llP} color={HERO} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(245,245,245,0.5)" />
      <Grain opacity={0.02} />
      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

/* ═══════════════════════════════════════════════════════════════════ */
export const MondesCachesV2: React.FC = () => {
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
