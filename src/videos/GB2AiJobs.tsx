/**
 * GB2AiJobs — "AI didn't steal your job" (Grid Burst template)
 * Iteration 2: Floating grid, visual heroes per scene, lighter effects
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (grid-burst) ──────────────────────────────────────────────────
const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const TX_DARK = "#2d2d2d";
const TX_LIGHT = "#6b6560";
const TX_ON_DARK = "#f4f0ea";
const GRID_LINE = "#e8e4e0";
const GRID_LINE_INV = "#7a1525";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ─────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ──────────────────────────────────────────────────────
const PARALLAX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PARALLAX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const f = PARALLAX[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── FLOATING GRID RECTANGLE (IMPROVEMENT: not full-bleed) ─────────────────
const FloatingGrid: React.FC<{
  x: number; y: number; w: number; h: number;
  frame: number; delay: number;
}> = ({ x, y, w, h, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: x, top: y, width: w, height: h,
        backgroundImage: `repeating-linear-gradient(${GRID_LINE} 0 1px, transparent 1px 45px),
                          repeating-linear-gradient(90deg, ${GRID_LINE} 0 1px, transparent 1px 45px)`,
        backgroundSize: "45px 45px",
        transform: `scale(${scale})`,
        opacity: op,
      }}
    />
  );
};

// ─── DIAGONAL LIGHT ────────────────────────────────────────────────────────
const DiagonalLight: React.FC<{ frame: number; dur: number; inv?: boolean }> = ({
  frame, dur, inv = false,
}) => {
  const drift = interpolate(frame, [0, dur], [0, 15]);
  const a = inv ? 0.08 : 0.15;
  return (
    <div
      style={{
        position: "absolute", inset: -40,
        background: `linear-gradient(135deg,
          transparent 20%, rgba(255,255,255,${a}) 25%,
          rgba(255,255,255,${a}) 35%, transparent 40%,
          transparent 55%, rgba(255,255,255,${a * 0.8}) 60%,
          rgba(255,255,255,${a * 0.8}) 68%, transparent 73%)`,
        filter: "blur(12px)",
        transform: `translateX(${drift}px)`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── STAR BURST ────────────────────────────────────────────────────────────
const StarBurst: React.FC<{
  frame: number; delay: number; size: number; color: string;
  pos: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}> = ({ frame, delay, size, color, pos }) => {
  const scP = sp(frame, delay, FPS, { stiffness: 200, damping: 8, mass: 0.6 });
  const rot = Math.sin(frame * 0.03) * 2;
  const posS: React.CSSProperties = {};
  if (pos.includes("top")) posS.top = -size * 0.4;
  if (pos.includes("bottom")) posS.bottom = -size * 0.4;
  if (pos.includes("right")) posS.right = -size * 0.4;
  if (pos.includes("left")) posS.left = -size * 0.4;

  return (
    <div style={{
      position: "absolute", ...posS, width: size, height: size,
      backgroundColor: color,
      clipPath: `polygon(50% 0%, 62% 28%, 100% 18%, 72% 45%, 95% 75%, 60% 62%, 50% 100%, 40% 62%, 5% 75%, 28% 45%, 0% 18%, 38% 28%)`,
      transform: `scale(${interpolate(scP, [0, 1], [0, 1])}) rotate(${rot}deg)`,
    }} />
  );
};

// ─── CHESS KING SVG (Visual Hero S1) ───────────────────────────────────────
const ChessKing: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.8, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-25, -12]);
  const breathe = Math.sin(frame * 0.06) * 1.5;

  return (
    <div style={{
      position: "absolute", right: 80, top: 280,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center bottom",
      filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.15))",
    }}>
      <svg width={280} height={420} viewBox="0 0 200 300">
        {/* Base */}
        <defs>
          <linearGradient id="gb2-king-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4a843" />
            <stop offset="40%" stopColor="#f5d280" />
            <stop offset="60%" stopColor="#c49a3c" />
            <stop offset="100%" stopColor="#8b6914" />
          </linearGradient>
          <linearGradient id="gb2-king-highlight" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#fff8e1" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#d4a843" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Pedestal */}
        <ellipse cx="100" cy="280" rx="55" ry="12" fill="#8b6914" opacity={0.4} />
        <path d="M55 270 Q55 285 100 288 Q145 285 145 270 L145 260 Q145 250 100 247 Q55 250 55 260 Z" fill="url(#gb2-king-gold)" />
        {/* Stem */}
        <path d="M78 250 L78 160 Q78 145 85 140 L115 140 Q122 145 122 160 L122 250 Q115 255 100 255 Q85 255 78 250 Z" fill="url(#gb2-king-gold)" />
        {/* Crown collar */}
        <path d="M70 165 L70 140 Q70 130 80 128 L120 128 Q130 130 130 140 L130 165 Q120 168 100 168 Q80 168 70 165 Z" fill="url(#gb2-king-gold)" />
        {/* Crown points */}
        <path d="M72 130 L60 80 L80 100 L100 55 L120 100 L140 80 L128 130 Z" fill="url(#gb2-king-gold)" />
        {/* Cross on top */}
        <rect x="95" y="40" width="10" height="30" rx="2" fill="url(#gb2-king-gold)" />
        <rect x="88" y="48" width="24" height="10" rx="2" fill="url(#gb2-king-gold)" />
        {/* Highlight */}
        <path d="M85 130 L75 85 L88 100 L100 60 L100 130 Z" fill="url(#gb2-king-highlight)" />
        <rect x="85" y="160" width="12" height="80" rx="4" fill="url(#gb2-king-highlight)" opacity={0.4} />
      </svg>
    </div>
  );
};

// ─── BOTANICAL BRANCH SVG (Visual Hero S3) ─────────────────────────────────
const WiltedBranch: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const translateY = interpolate(p, [0, 1], [120, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const sway = Math.sin(frame * 0.04) * 2;

  return (
    <div style={{
      position: "absolute", left: -30, top: 120,
      transform: `translateY(${translateY}px) rotate(${sway}deg)`,
      opacity: op, transformOrigin: "center bottom",
      filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.08))",
    }}>
      <svg width={320} height={500} viewBox="0 0 250 400">
        <defs>
          <linearGradient id="gb2-branch" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b7355" />
            <stop offset="100%" stopColor="#6b5840" />
          </linearGradient>
          <linearGradient id="gb2-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a09080" />
            <stop offset="50%" stopColor="#8b7b68" />
            <stop offset="100%" stopColor="#706050" />
          </linearGradient>
        </defs>
        {/* Main stem */}
        <path d="M125 400 C125 350, 115 280, 120 220 C125 160, 140 120, 130 60" fill="none" stroke="url(#gb2-branch)" strokeWidth={4} strokeLinecap="round" />
        {/* Left branch */}
        <path d="M120 250 C100 230, 60 210, 30 220" fill="none" stroke="url(#gb2-branch)" strokeWidth={2.5} strokeLinecap="round" />
        {/* Right branch */}
        <path d="M125 180 C145 160, 180 155, 210 165" fill="none" stroke="url(#gb2-branch)" strokeWidth={2.5} strokeLinecap="round" />
        {/* Top branch */}
        <path d="M130 100 C115 80, 90 65, 70 75" fill="none" stroke="url(#gb2-branch)" strokeWidth={2} strokeLinecap="round" />
        {/* Wilted leaves (drooping) */}
        <path d="M30 220 C20 240, 25 260, 40 255 C55 250, 50 230, 30 220 Z" fill="url(#gb2-leaf)" opacity={0.7} />
        <path d="M210 165 C225 180, 220 200, 205 195 C190 190, 195 170, 210 165 Z" fill="url(#gb2-leaf)" opacity={0.6} />
        <path d="M70 75 C55 90, 60 110, 75 105 C90 100, 85 80, 70 75 Z" fill="url(#gb2-leaf)" opacity={0.5} />
        {/* Small dried buds */}
        <circle cx="128" cy="58" r="6" fill="#8b7355" opacity={0.7} />
        <circle cx="35" cy="218" r="4" fill="#a09080" opacity={0.5} />
        <path d="M125 58 C120 45, 125 35, 130 42" fill="none" stroke="#8b7355" strokeWidth={1.5} />
      </svg>
    </div>
  );
};

// ─── CURVED S-LINE ─────────────────────────────────────────────────────────
const CurvedSLine: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={200} height={1400} viewBox="0 0 200 1400" style={{ position: "absolute", right: 120, top: 100 }}>
      <path d="M100 50 C150 200, 50 400, 100 600 C150 800, 50 1000, 100 1200" fill="none" stroke="#c0bbb5" strokeWidth={1.5} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - drawP)} />
    </svg>
  );
};

// ─── WHITE FLASH ───────────────────────────────────────────────────────────
const WhiteFlash: React.FC<{ frame: number; center: number }> = ({ frame, center }) => {
  const op = interpolate(frame, [center - 4, center, center + 4], [0, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#fff", opacity: op, pointerEvents: "none", zIndex: 50 }} />;
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "AI didn't steal your job."
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "gb2s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="AI" f={fl} s="gb2gh1" fs={400} x={600} y={200} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid + diagonal light */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={380} y={350} w={450} h={550} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb2dt1" />
      </div>

      {/* Z2 — Chess king hero visual */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ChessKing frame={fl} delay={8} />
        <StarBurst frame={fl} delay={2} size={350} color={PRIMARY} pos="top-right" />
      </div>

      {/* Z3 — Text (no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 340 }}>
          {[
            { text: "AI didn't", size: 84, weight: 800, color: PRIMARY, indent: 0, d: 0 },
            { text: "steal your", size: 72, weight: 500, color: TX_DARK, indent: 50, d: 7 },
            { text: "job.", size: 132, weight: 800, color: TX_DARK, indent: 100, d: 14, accent: true },
          ].map((ln, i) => {
            const op = interpolate(fl - ln.d, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const ty = interpolate(fl - ln.d, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const el = (
              <div key={i} style={{
                fontFamily: playfair, fontSize: ln.size, fontWeight: ln.weight,
                fontStyle: "italic", color: ln.color, opacity: op,
                transform: `translateY(${ty}px)`, marginLeft: ln.indent,
                lineHeight: 1.05, letterSpacing: ln.size > 80 ? "-0.02em" : "-0.01em",
              }}>
                {ln.text}
              </div>
            );
            if (ln.accent && op > 0.5) return <ChromaticAberration key={i} intensity={1.2}>{el}</ChromaticAberration>;
            return el;
          })}
        </div>
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb2bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "It exposed the parts"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "gb2s2");

  // Shake on "the parts"
  const shakeActive = fl > 10 && fl < 20;
  const shakeX = shakeActive ? Math.sin(fl * 1.5) * 3.5 : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Inverted grid (full-bleed for inverted scene) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0, backgroundColor: BG_ALT,
          backgroundImage: `repeating-linear-gradient(${GRID_LINE_INV} 0 1px, transparent 1px 90px),
                            repeating-linear-gradient(90deg, ${GRID_LINE_INV} 0 1px, transparent 1px 90px)`,
          backgroundSize: "90px 90px",
        }} />
        <Ghost t="EXPOSED" f={fl} s="gb2gh2" fs={250} x={50} y={400} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb2dt2" />
      </div>

      {/* Z2 — Stars (cream) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 720 }}>
          <div style={{
            fontFamily: playfair, fontSize: 78, fontWeight: 700, fontStyle: "italic",
            color: TX_ON_DARK, lineHeight: 1.05, letterSpacing: "-0.02em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            It exposed
          </div>
          <ChromaticAberration intensity={fl > 7 ? 1.5 : 0}>
            <div style={{
              fontFamily: playfair, fontSize: 96, fontWeight: 800, fontStyle: "italic",
              color: TX_ON_DARK, marginLeft: 50, lineHeight: 1.05, letterSpacing: "-0.02em",
              opacity: interpolate(fl - 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(fl - 7, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px) translateX(${shakeX}px)`,
            }}>
              the parts
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb2bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "that were already dead."
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const fadeOut = interpolate(fl, [E - S - 12, E - S], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "gb2s3");

  // "dead." punch
  const deadP = sp(fl, 14, FPS, SPRINGS.elastic);
  const deadScale = interpolate(deadP, [0, 0.5, 1], [2.2, 1.05, 1]);
  const deadBlur = interpolate(deadP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const deadOp = interpolate(deadP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DEAD" f={fl} s="gb2gh3" fs={350} x={500} y={500} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid (right side this time) + S-line */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={500} y={300} w={400} h={500} frame={fl} delay={3} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb2dt3" />
      </div>

      {/* Z2 — Wilted branch hero + visual overlap with text */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <WiltedBranch frame={fl} delay={4} />
      </div>

      {/* Z3 — Text (positioned to interact with branch on left) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 240, top: 420 }}>
          <div style={{
            fontFamily: playfair, fontSize: 66, fontWeight: 500, fontStyle: "italic",
            color: TX_LIGHT, lineHeight: 1.05, letterSpacing: "-0.01em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            that were
          </div>
          <div style={{
            fontFamily: playfair, fontSize: 84, fontWeight: 700, fontStyle: "italic",
            color: TX_DARK, marginLeft: 50, lineHeight: 1.05, letterSpacing: "-0.02em",
            opacity: interpolate(fl - 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl - 7, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            already
          </div>
          <ChromaticAberration intensity={deadOp * 1.5}>
            <div style={{
              fontFamily: playfair, fontSize: 132, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, marginLeft: 100, lineHeight: 1.05, letterSpacing: "-0.02em",
              opacity: deadOp,
              transform: `scale(${deadScale})`,
              transformOrigin: "left center",
              filter: `blur(${deadBlur}px)`,
            }}>
              dead.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb2bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB2AiJobs: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <WhiteFlash frame={frame} center={48} />
      <WhiteFlash frame={frame} center={96} />

      {/* Effects — LIGHTER for editorial template (IMPROVEMENT) */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={PRIMARY} />
      <LightLeak progress={interpolate(frame, [96, 110, 130], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color={PRIMARY} />
      <ScanLineFlash progress={interpolate(frame, [44, 52], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
      <EdgeBlur intensity={20} color="rgba(45,45,45,0.15)" />
    </AbsoluteFill>
  );
};
