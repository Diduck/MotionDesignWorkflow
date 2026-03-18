import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random, staticFile, Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadPlayfairDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadRobotoMono } from "@remotion/google-fonts/RobotoMono";

import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ─────────────────────────────────────────────────────────────────
const { fontFamily: barlow } = loadBarlowCondensed("normal", {
  weights: ["700", "900"], subsets: ["latin"],
});
const { fontFamily: playfair } = loadPlayfairDisplay("italic", {
  weights: ["400"], subsets: ["latin"],
});
const { fontFamily: robotoMono } = loadRobotoMono("normal", {
  weights: ["400"], subsets: ["latin"],
});

// ─── HALFTONE-EDITORIAL PALETTE ────────────────────────────────────────────
const DARK = "#0a0a0a";
const LIGHT = "#f0ece4";
const ACCENT = "#1B6B5A";
const WHITE = "#FFFFFF";
const TX_DARK = "#1a1a1a";
const GHOST_C = "rgba(26,26,26,0.12)";
const SCRIPT_C = "#2D5A47";
const CHROMA_RED = "#D44030";
const CHROMA_BLUE = "#2850A0";
const UI_GREY = "#888888";
const W = 1080;
const H = 1920;

// ─── HALFTONE DOT PATTERN (SVG) ───────────────────────────────────────────
const HalftonePattern: React.FC<{
  cx: number; cy: number; radius: number; opacity: number;
}> = ({ cx, cy, radius, opacity }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <radialGradient id="htFade" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="80%" stopColor="white" stopOpacity={0.4} />
        <stop offset="100%" stopColor="white" stopOpacity={0} />
      </radialGradient>
      <mask id="htMask">
        <circle cx={cx} cy={cy} r={radius} fill="url(#htFade)" />
      </mask>
      <pattern id="htDots" width={10} height={10} patternUnits="userSpaceOnUse">
        <circle cx={5} cy={5} r={3} fill={ACCENT} />
      </pattern>
    </defs>
    <rect width={W} height={H} fill="url(#htDots)" mask="url(#htMask)" opacity={opacity} />
  </svg>
);

// ─── LEAF SHADOW OVERLAY ───────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {[0.08, 0.05, 0.03].map((op, i) => (
      <svg key={i} width={800} height={600}
        style={{
          position: "absolute",
          left: -200 + frame * (1.2 + i * 0.5) % (W + 400) - 200,
          top: 300 + i * 200,
          opacity: op,
          filter: i === 1 ? "blur(4px)" : i === 2 ? "blur(8px)" : undefined,
          pointerEvents: "none",
        }}>
        <path d="M400 50 C350 100 200 80 150 200 C120 280 180 350 250 380 C300 400 350 350 380 300 C400 260 420 200 400 50 Z" fill="#000" />
        <path d="M200 100 C180 150 100 200 80 300 C60 380 120 420 200 400 C250 390 280 330 270 260 C260 200 230 140 200 100 Z" fill="#000" />
      </svg>
    ))}
  </>
);

// ─── BRACKET FRAME ────────────────────────────────────────────────────────
const BracketFrame: React.FC<{ progress: number; x: number; y: number; w: number; h: number }> = ({
  progress, x, y, w, h,
}) => {
  const bracketLen = 60;
  const op = interpolate(progress, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });
  const dashOff = bracketLen * (1 - progress);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Top-left */}
      <path d={`M${x} ${y + bracketLen} L${x} ${y} L${x + bracketLen} ${y}`}
        fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={bracketLen * 2}
        strokeDashoffset={dashOff * 2} opacity={op} />
      {/* Top-right */}
      <path d={`M${x + w - bracketLen} ${y} L${x + w} ${y} L${x + w} ${y + bracketLen}`}
        fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={bracketLen * 2}
        strokeDashoffset={dashOff * 2} opacity={op} />
      {/* Bottom-right */}
      <path d={`M${x + w} ${y + h - bracketLen} L${x + w} ${y + h} L${x + w - bracketLen} ${y + h}`}
        fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={bracketLen * 2}
        strokeDashoffset={dashOff * 2} opacity={op} />
      {/* Bottom-left */}
      <path d={`M${x + bracketLen} ${y + h} L${x} ${y + h} L${x} ${y + h - bracketLen}`}
        fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={bracketLen * 2}
        strokeDashoffset={dashOff * 2} opacity={op} />
    </svg>
  );
};

// ─── MICRO LABELS ─────────────────────────────────────────────────────────
const MicroLabel: React.FC<{
  text: string; x: number; y: number; opacity: number;
}> = ({ text, x, y, opacity }) => (
  <div style={{
    position: "absolute", left: x, top: y, opacity,
    fontFamily: robotoMono, fontSize: 9, fontWeight: 400,
    color: UI_GREY, letterSpacing: "0.1em", textTransform: "uppercase" as const,
    pointerEvents: "none",
  }}>
    {text}
  </div>
);

// ─── UI CHROME (header/footer) ────────────────────────────────────────────
const UIChrome: React.FC<{ opacity: number; dark?: boolean }> = ({ opacity, dark }) => {
  const fg = dark ? "rgba(255,255,255,0.4)" : UI_GREY;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      {/* Header */}
      <div style={{ position: "absolute", top: 28, left: 40, fontFamily: robotoMono, fontSize: 10, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>
        EDITORIAL REEL
      </div>
      <div style={{ position: "absolute", top: 28, right: 40, fontFamily: robotoMono, fontSize: 10, color: fg, letterSpacing: "0.12em" }}>
        00001
      </div>
      {/* Footer */}
      <div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: robotoMono, fontSize: 8, color: fg, letterSpacing: "0.08em" }}>
        © 2026 — MOTION DESIGN
      </div>
      {/* Barcode */}
      <svg width={40} height={20} style={{ position: "absolute", bottom: 26, right: 40 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={i * 3.3} y={0} width={random(`bc${i}`) > 0.5 ? 2 : 1} height={20}
            fill={fg} opacity={0.6} />
        ))}
      </svg>
      {/* Halftone step graphic bottom-left */}
      <svg width={30} height={30} style={{ position: "absolute", bottom: 55, left: 40 }}>
        <rect x={0} y={20} width={10} height={10} fill={ACCENT} opacity={0.5} />
        <rect x={10} y={10} width={10} height={10} fill={CHROMA_RED} opacity={0.4} />
        <rect x={20} y={0} width={10} height={10} fill={ACCENT} opacity={0.3} />
      </svg>
    </div>
  );
};

// ─── FLOATING CORNER DECORATIONS ──────────────────────────────────────────
const FloatingCorners: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const corners = [
    { x: -30, y: -20, size: 100, seed: "fc0" },
    { x: W - 70, y: -25, size: 90, seed: "fc1" },
    { x: -25, y: H - 80, size: 120, seed: "fc2" },
    { x: W - 60, y: H - 70, size: 80, seed: "fc3" },
  ];
  return (
    <>
      {corners.map((c, i) => {
        const rot = frame * (1.2 + i * 0.3) + random(`fcr${i}`) * 360;
        const wobbleX = noise2D(c.seed, frame * 0.008, 0) * 5;
        const wobbleY = noise2D(c.seed, 0, frame * 0.006) * 4;
        return (
          <div key={i} style={{
            position: "absolute", left: c.x + wobbleX, top: c.y + wobbleY,
            width: c.size, height: c.size,
            transform: `rotate(${rot}deg)`,
            opacity: opacity * (0.3 + random(`fco${i}`) * 0.3),
            pointerEvents: "none",
          }}>
            <svg width={c.size} height={c.size} viewBox="0 0 100 100">
              <ellipse cx={50} cy={50} rx={40} ry={30} fill={TX_DARK} opacity={0.15} />
              <ellipse cx={50} cy={48} rx={35} ry={25} fill={TX_DARK} opacity={0.1} />
              <path d="M30 50 Q50 20 70 50 Q50 80 30 50 Z" fill={TX_DARK} opacity={0.08} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: CAGE DORÉE (cream bg, halftone hero, banner)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68;
  if (frame > END) return null;
  const fl = frame;

  // Camera — zoom-out reveal from left
  const wX = noise2D("c1x", fl * 0.012, 0) * 8;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 6;
  const wR = noise2D("c1r", fl * 0.008, 0.3) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  // Exit right-up
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350; const eY = eP * -200; const eS = 1 + eP * 0.15; const eRot = eP * 2; const eB = eP * 20;
  // Shake on CAGE
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // White flash intro
  const flashOp = interpolate(fl, [0, 3, 8], [1, 0.6, 0], { extrapolateRight: "clamp" });

  // Script "dorée" entrance
  const scriptP = sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scriptY = interpolate(scriptP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const scriptOp = interpolate(scriptP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "CAGE" accent explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Banner "ILS NE TE MONTRENT PAS"
  const bannerP = sp(fl, 20, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 860], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Halftone dot pattern
  const htP = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });

  // Micro labels
  const mlP = sp(fl, 28, fps, { stiffness: 100, damping: 24, mass: 1 });
  const mlOp = interpolate(mlP, [0, 0.4], [0, 0.5], { extrapolateRight: "clamp" });

  // UI chrome
  const uiP = sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 });
  const uiOp = interpolate(uiP, [0, 0.6], [0, 0.6], { extrapolateRight: "clamp" });

  // Corner decorations
  const cornerP = sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 });
  const cornerOp = interpolate(cornerP, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  // LightLeak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CAGE" f={fl} s="g1" fs={400} x={-40} y={300} r={-3} c={GHOST_C} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 200, top: 600, width: 700, height: 700, background: `radial-gradient(circle, ${ACCENT}18 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid & decorative */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          {/* Subtle grid for editorial feel */}
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>

        {/* Z2 — Visuals (hero, halftone, corners) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={TX_DARK} sp={0.3} sd="s1d" />
          {/* Halftone dot pattern behind hero */}
          <div style={{ opacity: htP * 0.5 }}>
            <HalftonePattern cx={540} cy={680} radius={280} opacity={0.5} />
          </div>
          {/* Hero image — golden cage */}
          <div style={{ position: "absolute", left: 340, top: 480 }}>
            <AnimatedImage src="generated/cage-hero.png" entrance="scale-rotate"
              width={400} height={400} delay={4} shadow seed="cage"
              springConfig={{ stiffness: 300, damping: 8, mass: 0.4 }}
              exitFrame={END - 8} />
          </div>
          {/* Floating corner decorations */}
          <FloatingCorners frame={fl} opacity={cornerOp} />
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={uiOp} />
          {/* Script "dorée" */}
          <div style={{
            position: "absolute", top: 430, left: 180,
            transform: `translateY(${scriptY}px)`, opacity: scriptOp,
          }}>
            <span style={{
              fontSize: 52, fontFamily: playfair, fontStyle: "italic", fontWeight: 400,
              color: SCRIPT_C,
            }}>dorée</span>
          </div>
          {/* "CAGE" accent */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              position: "absolute", top: 920, left: 80, right: 80, textAlign: "center",
              transform: `scale(${accentScale})`, opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 180, fontFamily: barlow, fontWeight: 900,
                color: colorFlash < 1 ? TX_DARK : ACCENT,
                textTransform: "uppercase" as const, letterSpacing: "-0.02em",
                lineHeight: 0.85, textShadow: accentGlow,
              }}>CAGE</span>
            </div>
          </ChromaticAberration>
          {/* Banner */}
          <div style={{
            position: "absolute", top: 1140, left: (W - bannerW) / 2,
            width: bannerW, height: 50, backgroundColor: ACCENT,
            overflow: "hidden", opacity: bannerOp,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {bannerP > 0.3 && (
              <span style={{
                fontSize: 28, fontFamily: barlow, fontWeight: 700,
                color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const,
                whiteSpace: "nowrap",
              }}>ILS NE TE MONTRENT PAS</span>
            )}
          </div>
          {/* Micro-labels */}
          <MicroLabel text="VOL.01" x={880} y={140} opacity={mlOp} />
          <MicroLabel text="REF: 2026" x={100} y={1250} opacity={mlOp} />
          <MicroLabel text="SECT.A" x={820} y={1700} opacity={mlOp} />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk1" />
        </div>

      </div>

      {/* White flash overlay */}
      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashOp }} />}

      {/* Post-process */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — STATEMENT WALL: ALGORITHMES (cream, type wall + photos)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — swing from right
  const wX = noise2D("c2x", fl * 0.012, 0) * 8;
  const wY = noise2D("c2y", fl * 0.01, 0.6) * 6;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.2, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [12, 2, 0], { extrapolateRight: "clamp" });
  // Exit left-down
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 250; const eS = 1 + eP * 0.15; const eRot = eP * -3; const eB = eP * 20;
  // Shake on ALGORITHMES keyword
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.7) * 4 * skD : 0;

  const camX = wX + fl * -0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // TYPE WALL — 3 lines staggered slam from bottom
  const typeLines = [
    { text: "CE QUE", size: 180, delay: 2 },
    { text: "TU VEUX", size: 140, delay: 4 },
    { text: "VOIR", size: 200, delay: 6 },
  ];
  const typeAnims = typeLines.map(l => {
    const p = sp(fl, l.delay, fps, { stiffness: 280, damping: 14, mass: 1 });
    return {
      y: interpolate(p, [0, 1], [300, 0], { extrapolateRight: "clamp", easing: eOut }),
      op: interpolate(p, [0, 0.1], [0, 1], { extrapolateRight: "clamp" }),
      bl: interpolate(p, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" }),
    };
  });

  // Photo inserts entrance — stagger from right
  const photo1P = sp(fl, 6, fps, { stiffness: 120, damping: 18, mass: 1 });
  const photo1X = interpolate(photo1P, [0, 1], [200, 0], { extrapolateRight: "clamp", easing: eOut });
  const photo1Op = interpolate(photo1P, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const photo2P = sp(fl, 9, fps, { stiffness: 120, damping: 18, mass: 1 });
  const photo2X = interpolate(photo2P, [0, 1], [200, 0], { extrapolateRight: "clamp", easing: eOut });
  const photo2Op = interpolate(photo2P, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Keyword "ALGORITHMES" overlay on photo
  const kwP = sp(fl, IMPACT, fps, { stiffness: 200, damping: 14, mass: 0.8 });
  const kwScale = interpolate(kwP, [0, 1], [1.8, 1]);
  const kwOp = interpolate(kwP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const kwChroma = interpolate(kwP, [0, 0.12, 0.4, 1], [2.0, 1.0, 0, 0], { extrapolateRight: "clamp" });

  // Script accent
  const scrP = sp(fl, 14, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const scrY = interpolate(scrP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });

  // Micro-labels
  const mlP2 = sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 });
  const mlOp2 = interpolate(mlP2, [0, 0.4], [0, 0.5], { extrapolateRight: "clamp" });

  // LightLeak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CAGE" f={fl} s="g2" fs={350} x={600} y={100} r={5} c={GHOST_C} fontFamily={barlow} />
          <div style={{ position: "absolute", left: -100, top: 500, width: 600, height: 600, background: `radial-gradient(circle, ${ACCENT}12 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX_DARK} sp={0.3} sd="s2d" />
          {/* Photo inserts — B&W with blue border + chromatic */}
          <div style={{
            position: "absolute", left: 580, top: 400,
            transform: `translateX(${photo1X}px) rotate(-1.5deg)`, opacity: photo1Op,
          }}>
            <div style={{ border: `2px solid ${CHROMA_BLUE}`, padding: 3 }}>
              <Img src={staticFile("generated/surveillance-room.png")}
                style={{ width: 380, height: 260, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
            </div>
          </div>
          <div style={{
            position: "absolute", left: 620, top: 690,
            transform: `translateX(${photo2X}px) rotate(1deg)`, opacity: photo2Op,
          }}>
            <div style={{ border: `2px solid ${CHROMA_BLUE}`, padding: 3 }}>
              <Img src={staticFile("generated/phone-scroll.png")}
                style={{ width: 350, height: 240, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
            </div>
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={0.5} />
          {/* TYPE WALL — left-aligned, bleeding off left edge */}
          {typeLines.map((l, i) => (
            <div key={i} style={{
              position: "absolute",
              top: 380 + i * (l.size * 0.85),
              left: i === 2 ? -40 : 100, // VOIR bleeds off edge
              transform: `translateY(${typeAnims[i].y}px)`,
              opacity: typeAnims[i].op,
              filter: typeAnims[i].bl > 0.1 ? `blur(${typeAnims[i].bl}px)` : undefined,
            }}>
              <ChromaticAberration intensity={1.5}>
                <span style={{
                  fontSize: l.size, fontFamily: barlow, fontWeight: 900,
                  color: TX_DARK, textTransform: "uppercase" as const,
                  letterSpacing: "-0.02em", lineHeight: 0.85,
                }}>
                  {l.text}
                </span>
              </ChromaticAberration>
            </div>
          ))}
          {/* Keyword "ALGORITHMES" overlaid on photo area */}
          <ChromaticAberration intensity={kwChroma}>
            <div style={{
              position: "absolute", top: 600, left: 560, right: 40,
              textAlign: "center",
              transform: `scale(${kwScale})`, opacity: kwOp,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 60, fontFamily: barlow, fontWeight: 900,
                color: ACCENT, textTransform: "uppercase" as const,
                letterSpacing: "0.02em",
                textShadow: `0 2px 8px rgba(0,0,0,0.3)`,
              }}>ALGORITHMES</span>
            </div>
          </ChromaticAberration>
          {/* Script accent */}
          <div style={{
            position: "absolute", top: 1020, left: 540,
            transform: `translateY(${scrY}px)`, opacity: scrOp,
          }}>
            <span style={{
              fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400,
              color: SCRIPT_C,
            }}>ce qu'on te montre</span>
          </div>
          {/* Micro-labels */}
          <MicroLabel text="P.12" x={100} y={1300} opacity={mlOp2} />
          <MicroLabel text="36.7°N" x={900} y={1100} opacity={mlOp2} />
          <MicroLabel text="SECT.B" x={180} y={1700} opacity={mlOp2} />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk2" />
        </div>

      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — DARK CTA: BESOIN (dark bg, bracket frame, banner)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — drop from top
  const wX = noise2D("c3x", fl * 0.01, 0) * 6;
  const wY = noise2D("c3y", fl * 0.008, 0.4) * 5;
  const wR = noise2D("c3r", fl * 0.006, 0.6) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.3, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.25, 1], [14, 3, 0], { extrapolateRight: "clamp" });
  // Gentle fade exit
  const eP = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;
  // Shake on BESOIN
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.5) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.2) * 4 * skD : 0;

  const camX = wX + fl * 0.25 + openX + skX;
  const camY = wY + fl * 0.1 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Bracket frame
  const bracketP = sp(fl, 4, fps, { stiffness: 50, damping: 18, mass: 1.2 });

  // Banner "PAS CE DONT TU AS"
  const bannerP = sp(fl, 8, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 800], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "BESOIN" accent explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";

  // Script "une cage dorée"
  const scrP = sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const scrY = interpolate(scrP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });

  // Glow pulse in dark
  const glowPulse = 0.06 + Math.sin(fl * 0.06) * 0.02;

  // LightLeak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background + atmospheric image */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BESOIN" f={fl} s="g3" fs={300} x={-40} y={500} r={2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
          {/* Radial center glow */}
          <div style={{
            position: "absolute", left: W / 2 - 400, top: H / 2 - 400,
            width: 800, height: 800,
            background: `radial-gradient(circle, rgba(255,255,255,${glowPulse}) 0%, transparent 55%)`,
            borderRadius: "50%",
          }} />
          {/* Atmospheric broken cage image */}
          <div style={{ position: "absolute", inset: 0 }}>
            <AnimatedImage src="generated/dark-cage-broken.png" entrance="ken-burns"
              width={1320} height={2160} objectFit="cover" tint="rgba(0,0,0,0.6)"
              kenBurns={{ zoomFrom: 1.0, zoomTo: 1.1, panX: 15, panY: -10 }}
              delay={START} seed="dkbg" restOpacity={0.25} />
          </div>
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={WHITE} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={WHITE} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s3d" />
          {/* Bracket frame */}
          <BracketFrame progress={bracketP} x={140} y={700} w={800} h={420} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={0.4} dark />
          {/* Banner */}
          <div style={{
            position: "absolute", top: 820, left: (W - bannerW) / 2,
            width: bannerW, height: 50, backgroundColor: ACCENT,
            overflow: "hidden", opacity: bannerOp,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {bannerP > 0.3 && (
              <span style={{
                fontSize: 26, fontFamily: barlow, fontWeight: 700,
                color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const,
                whiteSpace: "nowrap",
              }}>PAS CE DONT TU AS</span>
            )}
          </div>
          {/* "BESOIN" accent */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              position: "absolute", top: 900, left: 80, right: 80, textAlign: "center",
              transform: `scale(${accentScale})`, opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 160, fontFamily: barlow, fontWeight: 900,
                color: colorFlash < 1 ? WHITE : ACCENT,
                textTransform: "uppercase" as const, letterSpacing: "-0.02em",
                lineHeight: 0.85, textShadow: accentGlow,
              }}>BESOIN</span>
            </div>
          </ChromaticAberration>
          {/* Script "une cage dorée" */}
          <div style={{
            position: "absolute", top: 1080, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${scrY}px)`, opacity: scrOp,
          }}>
            <span style={{
              fontSize: 48, fontFamily: playfair, fontStyle: "italic", fontWeight: 400,
              color: SCRIPT_C,
            }}>une cage dorée</span>
          </div>
          {/* Micro labels dark */}
          <MicroLabel text="SURVEILLANCE" x={140} y={1200} opacity={0.3} />
          <MicroLabel text="CTRL+ALT" x={800} y={750} opacity={0.25} />
        </div>

        {/* Z4 — Bokeh foreground (more in dark scene) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={10} c={WHITE} sd="bk3" />
        </div>

      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.06} />
      <Vignette i={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const HalftoneEditorialIter1: React.FC = () => {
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
