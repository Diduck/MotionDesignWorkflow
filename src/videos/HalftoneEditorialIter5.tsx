import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random, staticFile, Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadPlayfairDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadRobotoMono } from "@remotion/google-fonts/RobotoMono";

import { sp, eOut, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: barlow } = loadBarlowCondensed("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfairDisplay("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: robotoMono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

const DARK = "#0a0a0a"; const LIGHT = "#f0ece4"; const ACCENT = "#1B6B5A"; const WHITE = "#FFFFFF";
const TX = "#1a1a1a"; const GHOST_C = "rgba(26,26,26,0.14)"; const SCRIPT_C = "#2D5A47";
const CHROMA_BLUE = "#2850A0"; const CHROMA_RED = "#D44030"; const UI_G = "#888888";
const W = 1080; const H = 1920;

// ─── PROVEN SHARED COMPONENTS ─────────────────────────────────────────────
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
  return (<svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <path d={`M${x} ${y+bL} L${x} ${y} L${x+bL} ${y}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL*2} strokeDashoffset={d*2} opacity={op} />
    <path d={`M${x+w-bL} ${y} L${x+w} ${y} L${x+w} ${y+bL}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL*2} strokeDashoffset={d*2} opacity={op} />
    <path d={`M${x+w} ${y+h-bL} L${x+w} ${y+h} L${x+w-bL} ${y+h}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL*2} strokeDashoffset={d*2} opacity={op} />
    <path d={`M${x+bL} ${y+h} L${x} ${y+h} L${x} ${y+h-bL}`} fill="none" stroke={WHITE} strokeWidth={2} strokeDasharray={bL*2} strokeDashoffset={d*2} opacity={op} />
  </svg>);
};
const ML: React.FC<{ t: string; x: number; y: number; o: number; dark?: boolean }> = ({ t, x, y, o, dark }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: robotoMono, fontSize: 10, fontWeight: 400, color: dark ? "rgba(255,255,255,0.4)" : UI_G, letterSpacing: "0.1em", textTransform: "uppercase" as const, pointerEvents: "none" }}>{t}</div>
);
const UIChrome: React.FC<{ op: number; dark?: boolean }> = ({ op, dark }) => {
  const fg = dark ? "rgba(255,255,255,0.5)" : UI_G;
  return (<div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op }}>
    <div style={{ position: "absolute", top: 28, left: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>EDITORIAL REEL</div>
    <div style={{ position: "absolute", top: 28, right: 40, fontFamily: robotoMono, fontSize: 11, color: fg, letterSpacing: "0.12em" }}>00005</div>
    <div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: robotoMono, fontSize: 9, color: fg }}>© 2026 — MOTION DESIGN</div>
    <svg width={44} height={22} style={{ position: "absolute", bottom: 26, right: 40 }}>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={i*3.1} y={0} width={random(`bc5${i}`)>0.5?2:1} height={22} fill={fg} opacity={0.6} />)}</svg>
    <svg width={50} height={50} style={{ position: "absolute", bottom: 60, left: 40 }}><rect x={0} y={33} width={17} height={17} fill={ACCENT} opacity={0.6} /><rect x={17} y={17} width={17} height={17} fill={CHROMA_RED} opacity={0.5} /><rect x={34} y={0} width={16} height={17} fill={ACCENT} opacity={0.4} /></svg>
  </div>);
};
const FloatingCorners: React.FC<{ f: number; op: number }> = ({ f, op }) => (
  <>{[{ x: -35, y: -25, sz: 110 }, { x: W-75, y: -30, sz: 95 }, { x: -30, y: H-90, sz: 125 }, { x: W-65, y: H-75, sz: 85 }].map((c, i) => (
    <div key={i} style={{ position: "absolute", left: c.x+noise2D(`fc5${i}`, f*0.008, 0)*6, top: c.y+noise2D(`fc5${i}`, 0, f*0.006)*5, width: c.sz, height: c.sz, transform: `rotate(${f*(1+i*0.4)+random(`fcr5${i}`)*360}deg)`, opacity: op*(0.3+random(`fco5${i}`)*0.3), pointerEvents: "none" }}>
      <svg width={c.sz} height={c.sz} viewBox="0 0 120 120"><defs><radialGradient id={`fcg5${i}`} cx="40%" cy="40%"><stop offset="0%" stopColor="#8B7355" stopOpacity={0.4} /><stop offset="100%" stopColor="#3D2B1F" stopOpacity={0.15} /></radialGradient></defs><path d="M60 10 C80 10 100 25 105 50 C110 75 95 100 70 108 C50 114 25 105 15 80 C5 55 20 25 45 12 Z" fill={`url(#fcg5${i})`} /></svg>
    </div>
  ))}</>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — RIGHT-ALIGNED ASYMMETRIC: hero right + type left with whitespace
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68; if (frame > END) return null; const fl = frame;
  const wX = noise2D("c51x", fl*0.012, 0)*8; const wY = noise2D("c51y", fl*0.01, 0.5)*6;
  const wR = noise2D("c51r", fl*0.008, 0.3)*0.3; const wZ = 1+Math.sin(fl*0.05)*0.003;
  const openP = sp(fl, 0, fps, { stiffness: 55, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0,1], [1.15,1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0,1], [50,0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0,1], [-30,0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0,1], [-1,0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0,0.2,1], [10,2,0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP*-250; const eY = eP*-300; const eS = 1+eP*0.15; const eRot = eP*-2; const eB = eP*20;
  const IMPACT = 10;
  const skD = Math.max(0, 1-(fl-IMPACT)/10);
  const skX = fl>=IMPACT ? Math.sin(fl*4.2)*7*skD : 0;
  const skY = fl>=IMPACT ? Math.cos(fl*5.5)*5*skD : 0;
  const camX = wX+fl*-0.2+openX+eX+skX; const camY = wY+fl*0.2+openY+eY+skY;
  const camR = wR+openRot+eRot; const camZ = wZ*openScale*eS; const camB = Math.max(openBlur, eB);
  const flashOp = interpolate(fl, [0,3,8], [1,0.5,0], { extrapolateRight: "clamp" });

  // "WHITESPACE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0,1], [2.2,1]);
  const accentOp = interpolate(accentP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash>=1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "PAS DU VIDE" from bottom
  const slamP = sp(fl, 16, fps, { stiffness: 260, damping: 14, mass: 1 });
  const slamY = interpolate(slamP, [0,1], [250,0], { extrapolateRight: "clamp", easing: eOut });
  const slamOp = interpolate(slamP, [0,0.1], [0,1], { extrapolateRight: "clamp" });

  const scrP = sp(fl, 6, fps, { stiffness: 80, damping: 20, mass: 1 }); const scrOp = interpolate(scrP, [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const bannerP = sp(fl, 22, fps, { stiffness: 200, damping: 18, mass: 0.6 }); const bannerW = interpolate(bannerP, [0,1], [0,500], { extrapolateRight: "clamp" }); const bannerOp = interpolate(bannerP, [0,0.2], [0,1], { extrapolateRight: "clamp" });
  const htP = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const uiOp = interpolate(sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 }), [0,0.6], [0,0.7], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 }), [0,0.4], [0,0.6], { extrapolateRight: "clamp" });
  const cornerOp = interpolate(sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 }), [0,0.5], [0,1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0,6], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const headChroma = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.5], [0,1.5], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="SPACE" f={fl} s="g51" fs={400} x={-50} y={300} r={-3} c={GHOST_C} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 400, top: 500, width: 500, height: 500, background: `radial-gradient(circle, ${ACCENT}15 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={12} c={TX} sp={0.3} sd="s51d" />
          <div style={{ opacity: htP*0.6 }}><HalftoneDots cx={780} cy={500} r={300} op={0.6} id="s51" /></div>
          {/* Hero poster — RIGHT SIDE, cropped at edge */}
          <div style={{ position: "absolute", left: 560, top: 250 }}>
            <AnimatedImage src="generated/minimal-poster.png" entrance="slide-up" width={520} height={520} delay={4} shadow seed="mp" springConfig={{ stiffness: 200, damping: 14, mass: 0.8 }} exitFrame={END-8} />
          </div>
          <FloatingCorners f={fl} op={cornerOp} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={uiOp} />
          <div style={{ position: "absolute", top: 280, left: 100, opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>le</span>
          </div>
          {/* "WHITESPACE" — LEFT, fully on-screen */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 340, left: 80, right: 80, transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur>0.1?`blur(${accentBlur}px)`:undefined, transformOrigin: "left center" }}>
              <span style={{ fontSize: 140, fontFamily: barlow, fontWeight: 900, color: colorFlash<1?TX:ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>WHITE</span>
              <br />
              <span style={{ fontSize: 140, fontFamily: barlow, fontWeight: 900, color: colorFlash<1?TX:ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>SPACE</span>
            </div>
          </ChromaticAberration>
          {/* "PAS DU VIDE" slam */}
          <ChromaticAberration intensity={headChroma}>
            <div style={{ position: "absolute", top: 700, left: 100, transform: `translateY(${slamY}px)`, opacity: slamOp }}>
              <span style={{ fontSize: 120, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>PAS DU</span>
              <br />
              <span style={{ fontSize: 160, fontFamily: barlow, fontWeight: 900, color: ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>VIDE</span>
            </div>
          </ChromaticAberration>
          {/* Banner */}
          <div style={{ position: "absolute", top: 1060, left: 100, width: bannerW, height: 46, backgroundColor: ACCENT, overflow: "hidden", opacity: bannerOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bannerP>0.3 && <span style={{ fontSize: 24, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>RESPIRATION VISUELLE</span>}
          </div>
          <ML t="VOL.05" x={100} y={1200} o={mlOp} />
          <ML t="NEGATIVE" x={800} y={1350} o={mlOp*0.8} />
          <ML t="SPACE" x={440} y={1550} o={mlOp} />
          <div style={{ position: "absolute", top: 1300, left: 100, width: 280, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
          <div style={{ position: "absolute", top: 1450, left: 600, width: 200, height: 1, backgroundColor: ACCENT, opacity: mlOp*0.2 }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk51" />
        </div>
      </div>
      {flashOp>0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashOp }} />}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — FULL-BLEED PHOTO BG + overlaid type on cream scrim
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const wX = noise2D("c52x", fl*0.012, 0)*7; const wY = noise2D("c52y", fl*0.01, 0.6)*5;
  const wR = noise2D("c52r", fl*0.008, 0.2)*0.25; const wZ = 1+Math.sin(fl*0.05)*0.003;
  const openP = sp(fl, 0, fps, { stiffness: 48, damping: 18, mass: 1.4 });
  const openScale = interpolate(openP, [0,1], [1.2,1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0,1], [-60,0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0,1], [50,0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0,1], [2,0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0,0.2,1], [12,2,0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP*300; const eY = eP*-200; const eS = 1+eP*0.15; const eRot = eP*2; const eB = eP*20;
  const IMPACT = 10;
  const skD = Math.max(0, 1-(fl-IMPACT)/10);
  const skX = fl>=IMPACT ? Math.sin(fl*3.8)*6*skD : 0;
  const skY = fl>=IMPACT ? Math.cos(fl*4.7)*4*skD : 0;
  const camX = wX+fl*0.3+openX+eX+skX; const camY = wY+fl*-0.2+openY+eY+skY;
  const camR = wR+openRot+eRot; const camZ = wZ*openScale*eS; const camB = Math.max(openBlur, eB);

  // Gallery photo BG entrance
  const bgP = sp(fl, 2, fps, { stiffness: 60, damping: 18, mass: 1.3 });
  const bgOp = interpolate(bgP, [0,0.4], [0,1], { extrapolateRight: "clamp" });
  // Book spread photo
  const bookP = sp(fl, 8, fps, { stiffness: 100, damping: 16, mass: 1 });
  const bookOp = interpolate(bookP, [0,0.3], [0,1], { extrapolateRight: "clamp" });
  const bookX = interpolate(bookP, [0,1], [120,0], { extrapolateRight: "clamp", easing: eOut });

  // "RESPIRATION" accent — fully on-screen (iter3 fix)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0,1], [2.2,1]);
  const accentOp = interpolate(accentP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash>=1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const subP = sp(fl, 16, fps, { stiffness: 240, damping: 14, mass: 1 });
  const subOp = interpolate(subP, [0,0.1], [0,1], { extrapolateRight: "clamp" });
  const subY = interpolate(subP, [0,1], [200,0], { extrapolateRight: "clamp", easing: eOut });

  const scrP = sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 }); const scrOp = interpolate(scrP, [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const htP = sp(fl, 3, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const mlOp = interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 }), [0,0.4], [0,0.6], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0,8], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BLANC" f={fl} s="g52" fs={380} x={400} y={150} r={4} c={GHOST_C} fontFamily={barlow} />
          {/* Gallery photo as BG — full bleed, B&W, overlapping type */}
          <div style={{ position: "absolute", left: -60, top: 200, opacity: bgOp }}>
            <Img src={staticFile("generated/gallery-space.png")} style={{ width: 1200, height: 800, objectFit: "cover", filter: "grayscale(100%) contrast(1.05) brightness(1.1)", opacity: 0.35 }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LeafShadows frame={fl} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={10} c={TX} sp={0.3} sd="s52d" />
          <div style={{ opacity: htP*0.5 }}><HalftoneDots cx={540} cy={700} r={300} op={0.5} id="s52" /></div>
          {/* Book spread photo — overlapping text, rotated */}
          <div style={{ position: "absolute", left: 500, top: 600, transform: `translateX(${bookX}px) rotate(-2deg)`, opacity: bookOp }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CHROMA_RED}`, padding: 4, width: 460, height: 340 }} />
              <div style={{ border: `3px solid ${CHROMA_BLUE}`, padding: 4, position: "relative" }}>
                <Img src={staticFile("generated/book-spread.png")} style={{ width: 460, height: 340, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          <FloatingCorners f={fl} op={0.5} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={0.5} />
          {/* Cream scrim band for text readability over gallery BG */}
          <div style={{ position: "absolute", top: 350, left: 0, width: W, height: 350, background: `linear-gradient(180deg, transparent 0%, ${LIGHT}CC 20%, ${LIGHT}DD 80%, transparent 100%)`, pointerEvents: "none" }} />
          {/* "RESPIRATION" — centered, fully on-screen */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 380, left: 80, right: 80, textAlign: "center", transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur>0.1?`blur(${accentBlur}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 130, fontFamily: barlow, fontWeight: 900, color: colorFlash<1?TX:ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>RESPIRATION</span>
            </div>
          </ChromaticAberration>
          {/* "VISUELLE" slam */}
          <ChromaticAberration intensity={1.5}>
            <div style={{ position: "absolute", top: 540, left: 80, right: 80, textAlign: "center", transform: `translateY(${subY}px)`, opacity: subOp }}>
              <span style={{ fontSize: 160, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>VISUELLE</span>
            </div>
          </ChromaticAberration>
          {/* Script */}
          <div style={{ position: "absolute", top: 1020, left: 80, right: 80, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>plus de blanc que de contenu</span>
          </div>
          {/* Banner */}
          <div style={{ position: "absolute", top: 1100, left: 200, width: 680, height: 42, backgroundColor: ACCENT, opacity: mlOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>LES MEILLEURS DESIGNS</span>
          </div>
          <ML t="P.15" x={100} y={1220} o={mlOp} />
          <ML t="MINIMAL" x={820} y={1350} o={mlOp*0.7} />
          <div style={{ position: "absolute", top: 1300, left: 100, width: 250, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk52" />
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
// SCENE 3 — DARK CTA: DESIGN (centered minimal, filled bottom)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const wX = noise2D("c53x", fl*0.01, 0)*6; const wY = noise2D("c53y", fl*0.008, 0.4)*5;
  const wR = noise2D("c53r", fl*0.006, 0.6)*0.25; const wZ = 1+Math.sin(fl*0.04)*0.003;
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 19, mass: 1.4 });
  const openScale = interpolate(openP, [0,1], [1.22,1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0,1], [40,0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0,1], [-50,0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0,1], [-1.5,0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0,0.25,1], [14,3,0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END-12,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4,0,0.2,1) });
  const eOp = interpolate(eP, [0.3,1], [1,0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1-eP*0.06; const eB = eP*6;
  const IMPACT = 14;
  const skD = Math.max(0, 1-(fl-IMPACT)/12);
  const skX = fl>=IMPACT ? Math.sin(fl*3.5)*5*skD : 0;
  const skY = fl>=IMPACT ? Math.cos(fl*4.2)*4*skD : 0;
  const camX = wX+fl*-0.15+openX+skX; const camY = wY+fl*0.1+openY+skY;
  const camR = wR+openRot; const camZ = wZ*openScale*eS; const camB = Math.max(openBlur, eB);

  const bracketP = sp(fl, 4, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const bannerP = sp(fl, 8, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const bannerW = interpolate(bannerP, [0,1], [0,620], { extrapolateRight: "clamp" });
  const bannerOp = interpolate(bannerP, [0,0.2], [0,1], { extrapolateRight: "clamp" });
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0,1], [2.2,1]);
  const accentOp = interpolate(accentP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash>=1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";
  const scrP = sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 }); const scrOp = interpolate(scrP, [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const glowPulse = 0.06+Math.sin(fl*0.06)*0.02;
  const llP = interpolate(fl, [0,8], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lfOp = interpolate(sp(fl, 24, fps, { stiffness: 80, damping: 22, mass: 1 }), [0,0.4], [0,0.5], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BLANC" f={fl} s="g53" fs={300} x={-20} y={400} r={2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
          <div style={{ position: "absolute", left: W/2-400, top: H/2-400, width: 800, height: 800, background: `radial-gradient(circle, rgba(255,255,255,${glowPulse}) 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={WHITE} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={WHITE} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={15} c={WHITE} sp={0.2} sd="s53d" />
          {/* Minimal white square — centered top */}
          <div style={{ position: "absolute", left: 340, top: 350 }}>
            <AnimatedImage src="generated/dark-minimal.png" entrance="scale-rotate" width={400} height={400} delay={START+3} shadow seed="dm" springConfig={{ stiffness: 200, damping: 14, mass: 0.8 }} exitFrame={END-10} restOpacity={0.75} />
          </div>
          <BracketFrame p={bracketP} x={180} y={720} w={720} h={400} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <UIChrome op={0.5} dark />
          <div style={{ position: "absolute", top: 780, left: (W-bannerW)/2, width: bannerW, height: 46, backgroundColor: ACCENT, overflow: "hidden", opacity: bannerOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bannerP>0.3 && <span style={{ fontSize: 24, fontFamily: barlow, fontWeight: 700, color: WHITE, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>LES MEILLEURS DESIGNS</span>}
          </div>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ position: "absolute", top: 860, left: 80, right: 80, textAlign: "center", transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur>0.1?`blur(${accentBlur}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 160, fontFamily: barlow, fontWeight: 900, color: colorFlash<1?WHITE:ACCENT, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85, textShadow: accentGlow }}>DESIGN</span>
            </div>
          </ChromaticAberration>
          <div style={{ position: "absolute", top: 1040, left: 80, right: 80, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 44, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SCRIPT_C }}>plus de blanc que de contenu</span>
          </div>
          {/* FILLED bottom */}
          <div style={{ position: "absolute", top: 1200, left: 200, right: 200, textAlign: "center", opacity: lfOp }}>
            <span style={{ fontSize: 13, fontFamily: robotoMono, fontWeight: 400, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>"WHITESPACE IS NOT EMPTY SPACE"</span>
          </div>
          <div style={{ position: "absolute", top: 1270, left: 300, width: 480, height: 1, backgroundColor: WHITE, opacity: lfOp*0.12 }} />
          <ML t="BREATHE" x={200} y={1320} o={lfOp*0.4} dark />
          <ML t="NEGATIVE" x={650} y={1380} o={lfOp*0.35} dark />
          <ML t="LESS=MORE" x={380} y={1440} o={lfOp*0.5} dark />
          <div style={{ position: "absolute", top: 1500, left: 380, width: 320, height: 3, backgroundColor: ACCENT, opacity: lfOp*0.35 }} />
          <ML t="©EDITORIAL" x={430} y={1540} o={lfOp*0.4} dark />
          <div style={{ position: "absolute", top: 1600, left: 250, width: 580, height: 1, backgroundColor: WHITE, opacity: lfOp*0.08 }} />
          <ML t="2026" x={500} y={1620} o={lfOp*0.3} dark />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={12} c={WHITE} sd="bk53" />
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

export const HalftoneEditorialIter5: React.FC = () => {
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
