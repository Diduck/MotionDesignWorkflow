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

// ─── PALETTE ───────────────────────────────────────────────────────────────
const DARK = "#0a0a0a";
const LIGHT = "#f0ece4";
const ACCENT = "#1B6B5A";
const WHITE = "#FFFFFF";
const TX = "#1a1a1a";
const GHOST_C = "rgba(26,26,26,0.14)";
const SCRIPT_C = "#2D5A47";
const CHROMA_BLUE = "#2850A0";
const CHROMA_RED = "#D44030";
const UI_G = "#888888";
const W = 1080; const H = 1920;

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────
const HalftoneDots: React.FC<{ cx: number; cy: number; r: number; op: number; id: string }> = ({ cx, cy, r, op, id }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <radialGradient id={`htF${id}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="white" stopOpacity={1} /><stop offset="80%" stopColor="white" stopOpacity={0.5} /><stop offset="100%" stopColor="white" stopOpacity={0} /></radialGradient>
      <mask id={`htM${id}`}><circle cx={cx} cy={cy} r={r} fill={`url(#htF${id})`} /></mask>
      <pattern id={`htD${id}`} width={12} height={12} patternUnits="userSpaceOnUse"><circle cx={6} cy={6} r={4} fill={ACCENT} /></pattern>
    </defs>
    <rect width={W} height={H} fill={`url(#htD${id})`} mask={`url(#htM${id})`} opacity={op} />
  </svg>
);

const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => (
  <>{[0.1, 0.06, 0.04].map((op, i) => (
    <svg key={i} width={900} height={700} style={{ position: "absolute", left: -300 + ((frame * (1.5 + i * 0.6)) % (W + 600)) - 300, top: 200 + i * 250, opacity: op, filter: i > 0 ? `blur(${i * 4}px)` : undefined, pointerEvents: "none" }}>
      <path d="M450 50 C380 120 200 90 130 230 C90 320 170 400 280 430 C340 450 400 380 420 320 C450 270 470 200 450 50 Z" fill="#000" />
      <path d="M220 120 C190 180 80 240 50 360 C30 440 110 490 220 460 C280 440 320 370 300 290 C280 220 250 160 220 120 Z" fill="#000" />
    </svg>
  ))}</>
);

const BracketFrame: React.FC<{ p: number; x: number; y: number; w: number; h: number }> = ({ p, x, y, w, h }) => {
  const bL = 70; const op = interpolate(p, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" }); const d = bL * (1 - p);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={`M${x} ${y + bL} L${x} ${y} L${x + bL} ${y}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL * 2} strokeDashoffset={d * 2} opacity={op} />
      <path d={`M${x + w - bL} ${y} L${x + w} ${y} L${x + w} ${y + bL}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL * 2} strokeDashoffset={d * 2} opacity={op} />
      <path d={`M${x + w} ${y + h - bL} L${x + w} ${y + h} L${x + w - bL} ${y + h}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL * 2} strokeDashoffset={d * 2} opacity={op} />
      <path d={`M${x + bL} ${y + h} L${x} ${y + h} L${x} ${y + h - bL}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL * 2} strokeDashoffset={d * 2} opacity={op} />
    </svg>
  );
};

const ML: React.FC<{ t: string; x: number; y: number; o: number; dark?: boolean }> = ({ t, x, y, o, dark }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: robotoMono, fontSize: 10, fontWeight: 400, color: dark ? "rgba(255,255,255,0.4)" : UI_G, letterSpacing: "0.1em", textTransform: "uppercase" as const, pointerEvents: "none" }}>{t}</div>
);

const UIChrome: React.FC<{ op: number; dark?: boolean }> = ({ op, dark }) => {
  const fg = dark ? "rgba(255,255,255,0.5)" : UI_G;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op }}>
      <div style={{ position: "absolute", top: 28, left: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>EDITORIAL REEL</div>
      <div style={{ position: "absolute", top: 28, right: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em" }}>00003</div>
      <div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: robotoMono, fontSize: 9, color: fg }}>© 2026 — MOTION DESIGN</div>
      <svg width={44} height={22} style={{ position: "absolute", bottom: 26, right: 40 }}>
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 3.1} y={0} width={random(`bc3${i}`) > 0.5 ? 2 : 1} height={22} fill={fg} opacity={0.6} />)}
      </svg>
      <svg width={50} height={50} style={{ position: "absolute", bottom: 60, left: 40 }}>
        <rect x={0} y={33} width={17} height={17} fill={ACCENT} opacity={0.6} />
        <rect x={17} y={17} width={17} height={17} fill={CHROMA_RED} opacity={0.5} />
        <rect x={34} y={0} width={16} height={17} fill={ACCENT} opacity={0.4} />
      </svg>
    </div>
  );
};

const FloatingCorners: React.FC<{ f: number; op: number }> = ({ f, op }) => (
  <>{[{ x: -35, y: -25, sz: 110 }, { x: W - 75, y: -30, sz: 95 }, { x: -30, y: H - 90, sz: 125 }, { x: W - 65, y: H - 75, sz: 85 }].map((c, i) => (
    <div key={i} style={{ position: "absolute", left: c.x + noise2D(`fc3${i}`, f * 0.008, 0) * 6, top: c.y + noise2D(`fc3${i}`, 0, f * 0.006) * 5, width: c.sz, height: c.sz, transform: `rotate(${f * (1 + i * 0.4) + random(`fcr3${i}`) * 360}deg)`, opacity: op * (0.3 + random(`fco3${i}`) * 0.3), pointerEvents: "none" }}>
      <svg width={c.sz} height={c.sz} viewBox="0 0 120 120">
        <defs><radialGradient id={`fcg3${i}`} cx="40%" cy="40%"><stop offset="0%" stopColor="#8B7355" stopOpacity={0.4} /><stop offset="100%" stopColor="#3D2B1F" stopOpacity={0.15} /></radialGradient></defs>
        <path d="M60 10 C80 10 100 25 105 50 C110 75 95 100 70 108 C50 114 25 105 15 80 C5 55 20 25 45 12 Z" fill={`url(#fcg3${i})`} />
        <ellipse cx={50} cy={48} rx={18} ry={12} fill="none" stroke="#3D2B1F" strokeWidth={0.5} opacity={0.15} />
      </svg>
    </div>
  ))}</>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: CHAUDES AVANCENT (hero-center-large + type rising through)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68;
  if (frame > END) return null;
  const fl = frame;

  // Camera — zoom-out from center (different from iter1 left, iter2 right)
  const wX = noise2D("c31x", fl * 0.012, 0) * 8;
  const wY = noise2D("c31y", fl * 0.01, 0.5) * 6;
  const wR = noise2D("c31r", fl * 0.008, 0.3) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 65, damping: 22, mass: 1.2 });
  const openScale = interpolate(openP, [0, 1], [1.2, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  // Exit UP (different directions per iter)
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 100; const eY = eP * -350; const eS = 1 + eP * 0.15; const eRot = eP * 2; const eB = eP * 20;
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = wX + fl * 0.2 + openX + eX + skX;
  const camY = wY + fl * -0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const flashOp = interpolate(fl, [0, 3, 8], [1, 0.5, 0], { extrapolateRight: "clamp" });

  // "CHAUDES" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "AVANCENT" slam from right
  const slamP = sp(fl, 16, fps, { stiffness: 280, damping: 12, mass: 1.1 });
  const slamX = interpolate(slamP, [0, 1], [400, 0], { extrapolateRight: "clamp", easing: eOut });
  const slamOp = interpolate(slamP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Banner
  const bannerP = sp(fl, 22, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 780], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Script
  const scrP = sp(fl, 6, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const htP = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const uiOp = interpolate(sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 }), [0, 0.6], [0, 0.7], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 20, fps, { stiffness: 100, damping: 24, mass: 1 }), [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });
  const cornerOp = interpolate(sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 }), [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const headChroma = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 0.5], [0, 1.5], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="WARM" f={fl} s="g31" fs={400} x={-50} y={250} r={-4} c={GHOST_C} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 250, top: 500, width: 600, height: 600, background: `radial-gradient(circle, ${ACCENT}1A 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={TX} sp={0.3} sd="s31d" />
          <div style={{ opacity: htP * 0.6 }}><HalftoneDots cx={540} cy={650} r={350} op={0.6} id="s1" /></div>
          {/* Hero — warm paint palette, CENTER-LARGE, overlapping text below */}
          <div style={{ position: "absolute", left: 280, top: 350 }}>
            <AnimatedImage src="generated/warm-paint.png" entrance="scale-rotate" width={520} height={520} delay={4} shadow seed="wp" springConfig={{ stiffness: 300, damping: 8, mass: 0.4 }} exitFrame={END - 8} />
          </div>
          <FloatingCorners f={fl} op={cornerOp} />
        </div>
        {/* Z3 — Text rises THROUGH hero image area (bridge fix) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={uiOp} />
          {/* Script "les couleurs" above hero */}
          <div style={{ position: "absolute", top: 280, left: 100, opacity: scrOp }}>
            <span style={{ fontSize: 48, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>les couleurs</span>
          </div>
          {/* "CHAUDES" accent — overlapping hero bottom edge (BRIDGE) */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 780, left: 80, right: 80, textAlign: "center", transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 200, fontFamily: barlow, fontWeight: 900, color: colorFlash < 1 ? TX : ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>CHAUDES</span>
            </div>
          </ChromaticAberration>
          {/* "AVANCENT" slam from right */}
          <ChromaticAberration intensity={headChroma}>
            <div style={{ position: "absolute", top: 1000, left: 80, transform: `translateX(${slamX}px)`, opacity: slamOp }}>
              <span style={{ fontSize: 160, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>AVANCENT</span>
            </div>
          </ChromaticAberration>
          {/* Banner */}
          <div style={{ position: "absolute", top: 1200, left: (W - bannerW) / 2, width: bannerW, height: 48, backgroundColor: ACCENT, overflow: "hidden", opacity: bannerOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bannerP > 0.3 && <span style={{ fontSize: 26, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>TEMPÉRATURE DE COULEUR</span>}
          </div>
          {/* Lower filler */}
          <ML t="VOL.03" x={100} y={1350} o={mlOp} />
          <ML t="WARM/COOL" x={780} y={1450} o={mlOp * 0.8} />
          <ML t="SECT.C" x={440} y={1600} o={mlOp} />
          <div style={{ position: "absolute", top: 1400, left: 100, width: 280, height: 1, backgroundColor: TX, opacity: mlOp * 0.15 }} />
          <div style={{ position: "absolute", top: 1500, left: 650, width: 200, height: 1, backgroundColor: ACCENT, opacity: mlOp * 0.2 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk31" />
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
// SCENE 2 — STATEMENT: FROIDES RECULENT (diagonal photo split + type between)
// Halftone dots in BOTH cream scenes (iter2 fix)
// Text delay fl=2+ (iter2 fix)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera — diagonal push (different from iter1/2)
  const wX = noise2D("c32x", fl * 0.012, 0) * 7;
  const wY = noise2D("c32y", fl * 0.01, 0.6) * 5;
  const wR = noise2D("c32r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.2, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [12, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -300; const eY = eP * -200; const eS = 1 + eP * 0.15; const eRot = eP * -2; const eB = eP * 20;
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.7) * 4 * skD : 0;
  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * -0.15 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Photos — diagonal split layout, with DOUBLE chromatic border (iter2 fix)
  // Delay fl=2+ for text (iter2 fix)
  const p1 = sp(fl, 2, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p1Op = interpolate(p1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const p1Y = interpolate(p1, [0, 1], [-100, 0], { extrapolateRight: "clamp", easing: eOut });
  const p2 = sp(fl, 6, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p2Op = interpolate(p2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const p2Y = interpolate(p2, [0, 1], [100, 0], { extrapolateRight: "clamp", easing: eOut });

  // "FROIDES" accent — delay fl=4 (not 0, iter2 fix)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "RECULENT" type
  const recP = sp(fl, 18, fps, { stiffness: 260, damping: 14, mass: 1 });
  const recOp = interpolate(recP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const recY = interpolate(recP, [0, 1], [200, 0], { extrapolateRight: "clamp", easing: eOut });

  const scrP = sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 20, fps, { stiffness: 100, damping: 24, mass: 1 }), [0, 0.4], [0, 0.6], { extrapolateRight: "clamp" });
  const htP = sp(fl, 3, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="COOL" f={fl} s="g32" fs={360} x={550} y={200} r={5} c={GHOST_C} fontFamily={barlow} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {/* Diagonal line connecting warm→cool zones */}
            <line x1={100} y1={200} x2={980} y2={1400} stroke={ACCENT} strokeWidth={1.5} opacity={0.15} strokeDasharray="8 6" />
          </svg>
          <LeafShadows frame={fl} />
        </div>
        {/* Z2 — HALFTONE DOTS IN SCENE 2 (iter2 fix) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={TX} sp={0.3} sd="s32d" />
          <div style={{ opacity: htP * 0.5 }}><HalftoneDots cx={300} cy={500} r={280} op={0.5} id="s2" /></div>
          {/* Warm photo top-left, tilted */}
          <div style={{ position: "absolute", left: 60, top: 200, transform: `translateY(${p1Y}px) rotate(-2deg)`, opacity: p1Op }}>
            {/* DOUBLE chromatic border (iter2 fix) */}
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CHROMA_RED}`, padding: 4, width: 440, height: 320 }} />
              <div style={{ border: `3px solid ${CHROMA_BLUE}`, padding: 4, position: "relative" }}>
                <Img src={staticFile("generated/warm-interior.png")} style={{ width: 440, height: 320, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          {/* Cool photo bottom-right, tilted opposite */}
          <div style={{ position: "absolute", left: 480, top: 900, transform: `translateY(${p2Y}px) rotate(1.5deg)`, opacity: p2Op }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CHROMA_RED}`, padding: 4, width: 480, height: 350 }} />
              <div style={{ border: `3px solid ${CHROMA_BLUE}`, padding: 4, position: "relative" }}>
                <Img src={staticFile("generated/cool-interior.png")} style={{ width: 480, height: 350, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          <FloatingCorners f={fl} op={0.5} />
        </div>
        {/* Z3 — Type between photos diagonally */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={0.5} />
          {/* Script — delay fl=4 (iter2 fix) */}
          <div style={{ position: "absolute", top: 560, left: 500, opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>les froides</span>
          </div>
          {/* "FROIDES" — between the two photos */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 640, left: -20, right: 80, transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 190, fontFamily: barlow, fontWeight: 900, color: colorFlash < 1 ? TX : ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>FROIDES</span>
            </div>
          </ChromaticAberration>
          {/* "RECULENT" slam from below */}
          <ChromaticAberration intensity={1.5}>
            <div style={{ position: "absolute", top: 1320, left: 80, right: 80, textAlign: "right", transform: `translateY(${recY}px)`, opacity: recOp }}>
              <span style={{ fontSize: 150, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>RECULENT</span>
            </div>
          </ChromaticAberration>
          {/* Banner bottom */}
          <div style={{ position: "absolute", top: 1520, left: 300, width: 460, height: 40, backgroundColor: ACCENT, opacity: mlOp, display: "flex", alignItems: "center", paddingLeft: 14 }}>
            <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>PROFONDEUR VISUELLE</span>
          </div>
          <ML t="P.09" x={100} y={1580} o={mlOp} />
          <ML t="DEPTH" x={820} y={1650} o={mlOp * 0.7} />
          <div style={{ position: "absolute", top: 1680, left: 100, width: 250, height: 1, backgroundColor: TX, opacity: mlOp * 0.15 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk32" />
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
// SCENE 3 — DARK CTA: COMPOSITION (centered stack, FILLED bottom — iter2 fix)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("c33x", fl * 0.01, 0) * 6;
  const wY = noise2D("c33y", fl * 0.008, 0.4) * 5;
  const wR = noise2D("c33r", fl * 0.006, 0.6) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 48, damping: 19, mass: 1.4 });
  const openScale = interpolate(openP, [0, 1], [1.25, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.25, 1], [14, 3, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.06; const eB = eP * 6;
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 3.5) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 4.2) * 4 * skD : 0;
  const camX = wX + fl * -0.2 + openX + skX;
  const camY = wY + fl * 0.1 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const bracketP = sp(fl, 4, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const bannerP = sp(fl, 8, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0, 1], [0, 680], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [2.5, 1.5, 1.5, 1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";

  const scrP = sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 });
  const scrOp = interpolate(scrP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const glowPulse = 0.06 + Math.sin(fl * 0.06) * 0.02;
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Lower filler animations (iter2 fix — FILL bottom)
  const lf1 = sp(fl, 24, fps, { stiffness: 80, damping: 22, mass: 1 });
  const lf1Op = interpolate(lf1, [0, 0.4], [0, 0.5], { extrapolateRight: "clamp" });
  const lf2 = sp(fl, 28, fps, { stiffness: 80, damping: 22, mass: 1 });
  const lf2Op = interpolate(lf2, [0, 0.4], [0, 0.4], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BASE" f={fl} s="g33" fs={300} x={-20} y={350} r={2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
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
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s33d" />
          {/* Color wheel — centered top */}
          <div style={{ position: "absolute", left: 290, top: 280 }}>
            <AnimatedImage src="generated/color-wheel.png" entrance="scale-rotate" width={500} height={500} delay={START + 3} shadow seed="cw" springConfig={{ stiffness: 200, damping: 14, mass: 0.8 }} exitFrame={END - 10} restOpacity={0.8} />
          </div>
          <BracketFrame p={bracketP} x={180} y={750} w={720} h={420} />
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={0.5} dark />
          {/* Banner */}
          <div style={{ position: "absolute", top: 810, left: (W - bannerW) / 2, width: bannerW, height: 46, backgroundColor: ACCENT, overflow: "hidden", opacity: bannerOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bannerP > 0.3 && <span style={{ fontSize: 24, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>LA BASE DE TOUTE</span>}
          </div>
          {/* "COMPOSITION" accent */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 890, left: 80, right: 80, textAlign: "center", transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 120, fontFamily: barlow, fontWeight: 900, color: colorFlash < 1 ? WHITE : ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>COMPOSITION</span>
            </div>
          </ChromaticAberration>
          {/* Script */}
          <div style={{ position: "absolute", top: 1040, left: 80, right: 80, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>qui fonctionne</span>
          </div>
          {/* === BOTTOM FILL (iter2 fix) — y=1200-1700 === */}
          {/* Pull quote */}
          <div style={{ position: "absolute", top: 1250, left: 180, right: 180, textAlign: "center", opacity: lf1Op }}>
            <span style={{ fontSize: 14, fontFamily: robotoMono, fontWeight: 400, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>
              "WARM ADVANCES, COOL RECEDES"
            </span>
          </div>
          {/* Horizontal rule */}
          <div style={{ position: "absolute", top: 1320, left: 300, width: 480, height: 1, backgroundColor: WHITE, opacity: lf1Op * 0.12 }} />
          {/* Micro-labels scattered */}
          <ML t="THEORY" x={180} y={1380} o={lf2Op} dark />
          <ML t="DEPTH.01" x={700} y={1420} o={lf2Op * 0.8} dark />
          <ML t="WARM→COOL" x={350} y={1480} o={lf2Op * 0.7} dark />
          {/* Small teal accent bar */}
          <div style={{ position: "absolute", top: 1540, left: 400, width: 280, height: 3, backgroundColor: ACCENT, opacity: lf2Op * 0.4 }} />
          <ML t="©EDITORIAL" x={420} y={1580} o={lf2Op * 0.6} dark />
          {/* Second rule */}
          <div style={{ position: "absolute", top: 1640, left: 250, width: 580, height: 1, backgroundColor: WHITE, opacity: lf2Op * 0.08 }} />
          <ML t="2026" x={500} y={1660} o={lf2Op * 0.5} dark />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={12} c={WHITE} sd="bk33" />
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
export const HalftoneEditorialIter3: React.FC = () => {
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
