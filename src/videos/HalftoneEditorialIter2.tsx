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
const { fontFamily: barlow } = loadBarlowCondensed("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfairDisplay("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: robotoMono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

// ─── HALFTONE-EDITORIAL PALETTE ────────────────────────────────────────────
const DARK = "#0a0a0a";
const LIGHT = "#f0ece4";
const ACCENT = "#1B6B5A";
const WHITE = "#FFFFFF";
const TX_DARK = "#1a1a1a";
const GHOST_C = "rgba(26,26,26,0.14)";
const SCRIPT_C = "#2D5A47";
const CHROMA_BLUE = "#2850A0";
const UI_GREY = "#888888";
const W = 1080;
const H = 1920;

// ─── HALFTONE DOT PATTERN — BIGGER DOTS (iter1 fix) ───────────────────────
const HalftonePattern: React.FC<{
  cx: number; cy: number; radius: number; opacity: number;
}> = ({ cx, cy, radius, opacity }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <radialGradient id="ht2Fade" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="80%" stopColor="white" stopOpacity={0.5} />
        <stop offset="100%" stopColor="white" stopOpacity={0} />
      </radialGradient>
      <mask id="ht2Mask">
        <circle cx={cx} cy={cy} r={radius} fill="url(#ht2Fade)" />
      </mask>
      <pattern id="ht2Dots" width={12} height={12} patternUnits="userSpaceOnUse">
        <circle cx={6} cy={6} r={4} fill={ACCENT} />
      </pattern>
    </defs>
    <rect width={W} height={H} fill="url(#ht2Dots)" mask="url(#ht2Mask)" opacity={opacity} />
  </svg>
);

// ─── LEAF SHADOWS — LARGER, MORE VISIBLE (iter1 fix) ──────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {[0.1, 0.06, 0.04].map((op, i) => (
      <svg key={i} width={900} height={700}
        style={{
          position: "absolute",
          left: -300 + ((frame * (1.5 + i * 0.6)) % (W + 600)) - 300,
          top: 200 + i * 250,
          opacity: op,
          filter: i === 1 ? "blur(4px)" : i === 2 ? "blur(8px)" : undefined,
          pointerEvents: "none",
        }}>
        <path d="M450 50 C380 120 200 90 130 230 C90 320 170 400 280 430 C340 450 400 380 420 320 C450 270 470 200 450 50 Z" fill="#000" />
        <path d="M220 120 C190 180 80 240 50 360 C30 440 110 490 220 460 C280 440 320 370 300 290 C280 220 250 160 220 120 Z" fill="#000" />
        <path d="M600 200 C570 260 490 280 460 350 C440 410 480 450 540 440 C580 430 610 380 600 320 C590 270 600 240 600 200 Z" fill="#000" />
      </svg>
    ))}
  </>
);

// ─── BRACKET FRAME ────────────────────────────────────────────────────────
const BracketFrame: React.FC<{ progress: number; x: number; y: number; w: number; h: number }> = ({
  progress, x, y, w, h,
}) => {
  const bLen = 70;
  const op = interpolate(progress, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" });
  const dOff = bLen * (1 - progress);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={`M${x} ${y + bLen} L${x} ${y} L${x + bLen} ${y}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bLen * 2} strokeDashoffset={dOff * 2} opacity={op} />
      <path d={`M${x + w - bLen} ${y} L${x + w} ${y} L${x + w} ${y + bLen}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bLen * 2} strokeDashoffset={dOff * 2} opacity={op} />
      <path d={`M${x + w} ${y + h - bLen} L${x + w} ${y + h} L${x + w - bLen} ${y + h}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bLen * 2} strokeDashoffset={dOff * 2} opacity={op} />
      <path d={`M${x + bLen} ${y + h} L${x} ${y + h} L${x} ${y + h - bLen}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bLen * 2} strokeDashoffset={dOff * 2} opacity={op} />
    </svg>
  );
};

// ─── MICRO LABELS ─────────────────────────────────────────────────────────
const ML: React.FC<{ text: string; x: number; y: number; opacity: number }> = ({ text, x, y, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, fontFamily: robotoMono, fontSize: 10, fontWeight: 400, color: UI_GREY, letterSpacing: "0.1em", textTransform: "uppercase" as const, pointerEvents: "none" }}>{text}</div>
);

// ─── UI CHROME ────────────────────────────────────────────────────────────
const UIChrome: React.FC<{ opacity: number; dark?: boolean }> = ({ opacity, dark }) => {
  const fg = dark ? "rgba(255,255,255,0.5)" : UI_GREY;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      <div style={{ position: "absolute", top: 28, left: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>EDITORIAL REEL</div>
      <div style={{ position: "absolute", top: 28, right: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em" }}>00002</div>
      <div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: robotoMono, fontSize: 9, color: fg, letterSpacing: "0.08em" }}>© 2026 — MOTION DESIGN</div>
      <svg width={44} height={22} style={{ position: "absolute", bottom: 26, right: 40 }}>
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 3.1} y={0} width={random(`bc2${i}`) > 0.5 ? 2 : 1} height={22} fill={fg} opacity={0.6} />)}
      </svg>
      {/* Halftone step graphic — LARGER (iter1 fix) */}
      <svg width={50} height={50} style={{ position: "absolute", bottom: 60, left: 40 }}>
        <rect x={0} y={33} width={17} height={17} fill={ACCENT} opacity={0.6} />
        <rect x={17} y={17} width={17} height={17} fill="#D44030" opacity={0.5} />
        <rect x={34} y={0} width={16} height={17} fill={ACCENT} opacity={0.4} />
      </svg>
    </div>
  );
};

// ─── CORNER DECORATIONS — DETAILED (iter1 fix) ───────────────────────────
const FloatingCorners: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const corners = [
    { x: -35, y: -25, size: 110, seed: "fc20" },
    { x: W - 75, y: -30, size: 95, seed: "fc21" },
    { x: -30, y: H - 90, size: 125, seed: "fc22" },
    { x: W - 65, y: H - 75, size: 85, seed: "fc23" },
  ];
  return (
    <>
      {corners.map((c, i) => {
        const rot = frame * (1 + i * 0.4) + random(`fcr2${i}`) * 360;
        const wobX = noise2D(c.seed, frame * 0.008, 0) * 6;
        const wobY = noise2D(c.seed, 0, frame * 0.006) * 5;
        return (
          <div key={i} style={{
            position: "absolute", left: c.x + wobX, top: c.y + wobY,
            width: c.size, height: c.size, transform: `rotate(${rot}deg)`,
            opacity: opacity * (0.35 + random(`fco2${i}`) * 0.25), pointerEvents: "none",
          }}>
            {/* Detailed organic shape — not simple ellipse (iter1 fix) */}
            <svg width={c.size} height={c.size} viewBox="0 0 120 120">
              <defs>
                <radialGradient id={`fcg${i}`} cx="40%" cy="40%">
                  <stop offset="0%" stopColor="#8B7355" stopOpacity={0.4} />
                  <stop offset="60%" stopColor="#5C4A32" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3D2B1F" stopOpacity={0.15} />
                </radialGradient>
              </defs>
              <path d="M60 10 C80 10 100 25 105 50 C110 75 95 100 70 108 C50 114 25 105 15 80 C5 55 20 25 45 12 C50 10 55 10 60 10 Z" fill={`url(#fcg${i})`} />
              <path d="M55 20 C70 18 88 30 92 50 C96 70 82 90 65 96 C48 100 32 92 24 75 C16 58 28 32 48 22 Z" fill="none" stroke="#5C4A32" strokeWidth={0.8} opacity={0.2} />
              {/* Internal texture details */}
              <ellipse cx={50} cy={48} rx={18} ry={12} fill="none" stroke="#3D2B1F" strokeWidth={0.5} opacity={0.15} />
              <line x1={40} y1={55} x2={70} y2={60} stroke="#3D2B1F" strokeWidth={0.5} opacity={0.1} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: PIXEL (cream bg, TYPE WALL TOP + hero bottom-right)
// Layout: DIFFERENT from iter1 — giant type fills top 55%, hero bottom-right
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68;
  if (frame > END) return null;
  const fl = frame;

  // Camera — swing from RIGHT (different from iter1 left)
  const wX = noise2D("c21x", fl * 0.012, 0) * 8;
  const wY = noise2D("c21y", fl * 0.01, 0.5) * 6;
  const wR = noise2D("c21r", fl * 0.008, 0.3) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 55, damping: 20, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.18, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  // Exit left-down (different from iter1 right-up)
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 200; const eS = 1 + eP * 0.15; const eRot = eP * -2; const eB = eP * 20;
  // Shake on PIXEL
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * -0.3 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // White flash
  const flashOp = interpolate(fl, [0, 3, 8], [1, 0.5, 0], { extrapolateRight: "clamp" });

  // TYPE WALL — top area, GIANT, filling 55%+ of height
  const typeLines = [
    { text: "UN", size: 160, delay: 3, xOff: 100 },
    { text: "PIXEL", size: 220, delay: 5, xOff: 80 },
    { text: "SUR TON", size: 130, delay: 7, xOff: 140 },
    { text: "ÉCRAN", size: 190, delay: 9, xOff: 60 },
  ];
  const typeAnims = typeLines.map(l => {
    const p = sp(fl, l.delay, fps, { stiffness: 260, damping: 14, mass: 1 });
    return {
      y: interpolate(p, [0, 1], [250, 0], { extrapolateRight: "clamp", easing: eOut }),
      op: interpolate(p, [0, 0.1], [0, 1], { extrapolateRight: "clamp" }),
      bl: interpolate(p, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" }),
    };
  });

  // "PIXEL" accent treatment (line index 1)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" }); // PERSISTENT (iter1 fix)
  const colorFlash1 = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow1 = colorFlash1 >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Banner "TROIS SOUS-PIXELS"
  const bannerP = sp(fl, 18, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 820], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Script accent
  const scrP = sp(fl, 14, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Halftone
  const htP = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  // UI + micro
  const uiOp = interpolate(sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 }), [0, 0.6], [0, 0.7], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 }), [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });
  const cornerOp = interpolate(sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 }), [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Persistent chroma on ALL headlines (iter1 fix)
  const headlineChroma = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 0.5], [0, 1.5], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="PIXEL" f={fl} s="g21" fs={420} x={-60} y={200} r={-4} c={GHOST_C} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 300, top: 800, width: 600, height: 600, background: `radial-gradient(circle, ${ACCENT}1A 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>

        {/* Z2 — Visuals */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={TX_DARK} sp={0.3} sd="s21d" />
          {/* BIGGER halftone dots (iter1 fix) — behind hero area */}
          <div style={{ opacity: htP * 0.6 }}>
            <HalftonePattern cx={750} cy={1200} radius={320} opacity={0.6} />
          </div>
          {/* Hero image — pixel macro — BOTTOM-RIGHT (different from iter1 center) */}
          <div style={{ position: "absolute", left: 520, top: 1050 }}>
            <AnimatedImage src="generated/pixel-macro.png" entrance="scale-rotate"
              width={450} height={450} delay={6} shadow seed="pxl"
              springConfig={{ stiffness: 300, damping: 8, mass: 0.4 }}
              exitFrame={END - 8} />
          </div>
          <FloatingCorners frame={fl} opacity={cornerOp} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={uiOp} />
          {/* TYPE WALL — top area, each line different size, BLEEDING EDGES */}
          {typeLines.map((l, i) => (
            <div key={i} style={{
              position: "absolute",
              top: 150 + i * (l.size * 0.82),
              left: i === 1 ? -30 : l.xOff, // PIXEL bleeds left edge
              transform: `translateY(${typeAnims[i].y}px)`,
              opacity: typeAnims[i].op,
              filter: typeAnims[i].bl > 0.1 ? `blur(${typeAnims[i].bl}px)` : undefined,
            }}>
              <ChromaticAberration intensity={i === 1 ? accentChroma : headlineChroma}>
                <span style={{
                  fontSize: l.size, fontFamily: barlow, fontWeight: 900,
                  color: i === 1 && colorFlash1 >= 1 ? ACCENT : TX_DARK,
                  textTransform: "uppercase" as const, letterSpacing: "-0.02em",
                  lineHeight: 0.85,
                  textShadow: i === 1 ? accentGlow1 : undefined,
                }}>{l.text}</span>
              </ChromaticAberration>
            </div>
          ))}
          {/* Script accent */}
          <div style={{ position: "absolute", top: 870, left: 140, opacity: scrOp }}>
            <span style={{ fontSize: 48, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>trois couleurs primaires</span>
          </div>
          {/* Banner */}
          <div style={{
            position: "absolute", top: 960, left: (W - bannerW) / 2,
            width: bannerW, height: 50, backgroundColor: ACCENT,
            overflow: "hidden", opacity: bannerOp,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {bannerP > 0.3 && <span style={{ fontSize: 28, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>TROIS SOUS-PIXELS</span>}
          </div>
          {/* LOWER FILLER — iter1 fix: fill bottom area */}
          <ML text="VOL.02" x={100} y={1520} opacity={mlOp} />
          <ML text="REF: RGB" x={840} y={1600} opacity={mlOp} />
          <ML text="SECT.A" x={440} y={1750} opacity={mlOp} />
          <ML text="SPECTRUM" x={180} y={1680} opacity={mlOp * 0.7} />
          {/* Decorative line bottom */}
          <div style={{ position: "absolute", top: 1560, left: 100, width: 300, height: 1, backgroundColor: TX_DARK, opacity: mlOp * 0.15 }} />
          <div style={{ position: "absolute", top: 1640, left: 600, width: 200, height: 1, backgroundColor: ACCENT, opacity: mlOp * 0.2 }} />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk21" />
        </div>
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashOp }} />}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — STATEMENT: COULEUR (photo BG + overlaid type — NOT sidebar)
// Layout: DIFFERENT from iter1 — full-bleed photo + type overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — drop from TOP (different from iter1 right-swing)
  const wX = noise2D("c22x", fl * 0.012, 0) * 7;
  const wY = noise2D("c22y", fl * 0.01, 0.6) * 5;
  const wR = noise2D("c22r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.25, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [14, 2, 0], { extrapolateRight: "clamp" });
  // Exit right-up
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350; const eY = eP * -250; const eS = 1 + eP * 0.15; const eRot = eP * 3; const eB = eP * 20;
  // Shake on COULEUR
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.7) * 4 * skD : 0;

  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * -0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Photos — full-bleed overlap, NOT sidebar (iter1 fix)
  const photo1P = sp(fl, 2, fps, { stiffness: 80, damping: 16, mass: 1.2 });
  const photo1Op = interpolate(photo1P, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const photo1Scale = interpolate(photo1P, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });

  const photo2P = sp(fl, 6, fps, { stiffness: 100, damping: 18, mass: 1 });
  const photo2Op = interpolate(photo2P, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const photo2X = interpolate(photo2P, [0, 1], [150, 0], { extrapolateRight: "clamp", easing: eOut });

  // "COULEUR" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" }); // PERSISTENT
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "N'EXISTE PAS" slam from bottom
  const slamP = sp(fl, 16, fps, { stiffness: 280, damping: 12, mass: 1.1 });
  const slamY = interpolate(slamP, [0, 1], [300, 0], { extrapolateRight: "clamp", easing: eOut });
  const slamOp = interpolate(slamP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const slamBl = interpolate(slamP, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });

  // Script
  const scrP = sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Micro + lower filler
  const mlOp = interpolate(sp(fl, 18, fps, { stiffness: 100, damping: 24, mass: 1 }), [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="RGB" f={fl} s="g22" fs={380} x={500} y={150} r={4} c={GHOST_C} fontFamily={barlow} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX_DARK} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>

        {/* Z2 — Photos OVERLAP type (iter1 fix) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX_DARK} sp={0.3} sd="s22d" />
          {/* Photo 1 — eye closeup, LARGE, overlapping headline area */}
          <div style={{
            position: "absolute", left: 440, top: 250,
            opacity: photo1Op, transform: `scale(${photo1Scale}) rotate(-2deg)`,
          }}>
            <div style={{ border: `3px solid ${CHROMA_BLUE}`, padding: 4, boxShadow: `4px 4px 0 ${CHROMA_BLUE}40` }}>
              <Img src={staticFile("generated/eye-closeup.png")}
                style={{ width: 520, height: 380, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
            </div>
          </div>
          {/* Photo 2 — screen glow, overlapping below, rotated opposite */}
          <div style={{
            position: "absolute", left: 80, top: 750,
            opacity: photo2Op, transform: `translateX(${photo2X}px) rotate(1.5deg)`,
          }}>
            <div style={{ border: `3px solid ${CHROMA_BLUE}`, padding: 4, boxShadow: `-3px 3px 0 ${CHROMA_BLUE}40` }}>
              <Img src={staticFile("generated/screen-glow.png")}
                style={{ width: 480, height: 340, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
            </div>
          </div>
          <FloatingCorners frame={fl} opacity={0.6} />
        </div>

        {/* Z3 — Text OVERLAPPING photos (iter1 fix) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={0.5} />
          {/* Giant "LA" + "COULEUR" overlapping photo edges */}
          <ChromaticAberration intensity={1.5}>
            <div style={{ position: "absolute", top: 180, left: 80 }}>
              <span style={{ fontSize: 140, fontFamily: barlow, fontWeight: 900, color: TX_DARK, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>LA</span>
            </div>
          </ChromaticAberration>
          {/* "COULEUR" accent — overlapping photo 1 */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              position: "absolute", top: 480, left: -20, right: 80,
              transform: `scale(${accentScale})`, opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 200, fontFamily: barlow, fontWeight: 900,
                color: colorFlash < 1 ? TX_DARK : ACCENT,
                textTransform: "uppercase" as const, letterSpacing: "-0.02em",
                lineHeight: 0.85, textShadow: accentGlow,
              }}>COULEUR</span>
            </div>
          </ChromaticAberration>
          {/* "N'EXISTE PAS" slam */}
          <ChromaticAberration intensity={1.5}>
            <div style={{
              position: "absolute", top: 1140, left: 80, right: 80,
              transform: `translateY(${slamY}px)`, opacity: slamOp,
              filter: slamBl > 0.1 ? `blur(${slamBl}px)` : undefined,
            }}>
              <span style={{ fontSize: 150, fontFamily: barlow, fontWeight: 900, color: TX_DARK, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>N'EXISTE</span>
              <br />
              <span style={{ fontSize: 180, fontFamily: barlow, fontWeight: 900, color: ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>PAS</span>
            </div>
          </ChromaticAberration>
          {/* Script */}
          <div style={{ position: "absolute", top: 1450, left: 180, opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>ton oeil fusionne</span>
          </div>
          {/* Banner bottom */}
          <div style={{ position: "absolute", top: 1530, left: 120, width: 400, height: 40, backgroundColor: ACCENT, opacity: mlOp, display: "flex", alignItems: "center", paddingLeft: 16 }}>
            <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>ROUGE · VERT · BLEU</span>
          </div>
          {/* Lower fillers */}
          <ML text="P.07" x={100} y={1620} opacity={mlOp} />
          <ML text="CHROMATIC" x={750} y={1680} opacity={mlOp * 0.7} />
          <div style={{ position: "absolute", top: 1700, left: 100, width: 250, height: 1, backgroundColor: TX_DARK, opacity: mlOp * 0.15 }} />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk22" />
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
// SCENE 3 — DARK CTA: FUSION (prism left + bracket text right)
// Layout: DIFFERENT from iter1 — asymmetric split, not centered
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — push from BOTTOM (different from iter1 top-drop)
  const wX = noise2D("c23x", fl * 0.01, 0) * 6;
  const wY = noise2D("c23y", fl * 0.008, 0.4) * 5;
  const wR = noise2D("c23r", fl * 0.006, 0.6) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.2, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [100, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.25, 1], [14, 3, 0], { extrapolateRight: "clamp" });
  // Gentle fade exit
  const eP = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;
  // Shake
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.5) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.2) * 4 * skD : 0;

  const camX = wX + fl * -0.2 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Bracket frame — RIGHT SIDE (different from iter1 center)
  const bracketP = sp(fl, 4, fps, { stiffness: 50, damping: 18, mass: 1.2 });

  // Banner
  const bannerP = sp(fl, 8, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 500], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "FUSION" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";

  // Script
  const scrP = sp(fl, 18, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const glowPulse = 0.06 + Math.sin(fl * 0.06) * 0.02;
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="RGB" f={fl} s="g23" fs={320} x={-20} y={400} r={2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
          <div style={{ position: "absolute", left: W / 2 - 400, top: H / 2 - 400, width: 800, height: 800, background: `radial-gradient(circle, rgba(255,255,255,${glowPulse}) 0%, transparent 55%)`, borderRadius: "50%" }} />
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
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s23d" />
          {/* Prism image — LEFT SIDE (asymmetric layout, different from iter1) */}
          <div style={{ position: "absolute", left: 40, top: 500 }}>
            <AnimatedImage src="generated/prism-light.png" entrance="parallax-rise"
              width={420} height={420} delay={START + 3} shadow seed="prism"
              springConfig={{ stiffness: 200, damping: 14, mass: 0.8 }}
              exitFrame={END - 10} restOpacity={0.85} />
          </div>
          {/* Bracket frame — RIGHT SIDE */}
          <BracketFrame progress={bracketP} x={380} y={650} w={580} h={500} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome opacity={0.45} dark />
          {/* Banner — right-aligned */}
          <div style={{
            position: "absolute", top: 730, left: W - bannerW - 120,
            width: bannerW, height: 46, backgroundColor: ACCENT,
            overflow: "hidden", opacity: bannerOp,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {bannerP > 0.3 && <span style={{ fontSize: 24, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>TON OEIL FUSIONNE</span>}
          </div>
          {/* "FUSION" accent — right-aligned inside bracket */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              position: "absolute", top: 830, left: 400, right: 80,
              textAlign: "center",
              transform: `scale(${accentScale})`, opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "center center",
            }}>
              <span style={{
                fontSize: 140, fontFamily: barlow, fontWeight: 900,
                color: colorFlash < 1 ? WHITE : ACCENT,
                textTransform: "uppercase" as const, letterSpacing: "-0.02em",
                lineHeight: 0.85, textShadow: accentGlow,
              }}>FUSION</span>
            </div>
          </ChromaticAberration>
          {/* Script */}
          <div style={{ position: "absolute", top: 1000, left: 450, right: 100, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>la couleur n'existe pas</span>
          </div>
          {/* Lower micro-labels dark */}
          <ML text="PERCEPTION" x={420} y={1200} opacity={0.35} />
          <ML text="380-740nm" x={700} y={1300} opacity={0.3} />
          <div style={{ position: "absolute", top: 1250, left: 420, width: 200, height: 1, backgroundColor: WHITE, opacity: 0.08 }} />
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={10} c={WHITE} sd="bk23" />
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
export const HalftoneEditorialIter2: React.FC = () => {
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
