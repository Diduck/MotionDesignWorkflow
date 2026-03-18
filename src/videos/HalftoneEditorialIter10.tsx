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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { AnimatedImage, ProgressRing } from "../lib/visuals";

const { fontFamily: barlow } = loadBarlowCondensed("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfairDisplay("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: mono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

const DK = "#0a0a0a"; const LT = "#f0ece4"; const AC = "#1B6B5A"; const WH = "#FFFFFF";
const TX = "#1a1a1a"; const GH = "rgba(26,26,26,0.14)"; const SC = "#2D5A47";
const CB = "#2850A0"; const CR = "#D44030"; const UG = "#888888";
const W = 1080; const H = 1920;
const SL = 130; const SR = 130; const ST = 200; const SB = 200;
const SW = W - SL - SR;

const HT: React.FC<{ cx: number; cy: number; r: number; op: number; id: string }> = ({ cx, cy, r, op, id }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs><radialGradient id={`hF${id}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="white" stopOpacity={1} /><stop offset="80%" stopColor="white" stopOpacity={0.5} /><stop offset="100%" stopColor="white" stopOpacity={0} /></radialGradient><mask id={`hM${id}`}><circle cx={cx} cy={cy} r={r} fill={`url(#hF${id})`} /></mask><pattern id={`hD${id}`} width={12} height={12} patternUnits="userSpaceOnUse"><circle cx={6} cy={6} r={4} fill={AC} /></pattern></defs>
    <rect width={W} height={H} fill={`url(#hD${id})`} mask={`url(#hM${id})`} opacity={op} />
  </svg>
);
const LS: React.FC<{ f: number }> = ({ f }) => (<>{[0.1, 0.06, 0.04].map((op, i) => (<svg key={i} width={900} height={700} style={{ position: "absolute", left: -300 + ((f * (1.5 + i * 0.6)) % (W + 600)) - 300, top: 200 + i * 250, opacity: op, filter: i > 0 ? `blur(${i * 4}px)` : undefined, pointerEvents: "none" }}><path d="M450 50 C380 120 200 90 130 230 C90 320 170 400 280 430 C340 450 400 380 420 320 C450 270 470 200 450 50 Z" fill="#000" /><path d="M220 120 C190 180 80 240 50 360 C30 440 110 490 220 460 C280 440 320 370 300 290 C280 220 250 160 220 120 Z" fill="#000" /></svg>))}</>);
const BF: React.FC<{ p: number; x: number; y: number; w: number; h: number }> = ({ p, x, y, w, h }) => { const b = 70; const op = interpolate(p, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" }); const d = b * (1 - p); return (<svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><path d={`M${x} ${y+b} L${x} ${y} L${x+b} ${y}`} fill="none" stroke={WH} strokeWidth={2} strokeDasharray={b*2} strokeDashoffset={d*2} opacity={op} /><path d={`M${x+w-b} ${y} L${x+w} ${y} L${x+w} ${y+b}`} fill="none" stroke={WH} strokeWidth={2} strokeDasharray={b*2} strokeDashoffset={d*2} opacity={op} /><path d={`M${x+w} ${y+h-b} L${x+w} ${y+h} L${x+w-b} ${y+h}`} fill="none" stroke={WH} strokeWidth={2} strokeDasharray={b*2} strokeDashoffset={d*2} opacity={op} /><path d={`M${x+b} ${y+h} L${x} ${y+h} L${x} ${y+h-b}`} fill="none" stroke={WH} strokeWidth={2} strokeDasharray={b*2} strokeDashoffset={d*2} opacity={op} /></svg>); };
const ML: React.FC<{ t: string; x: number; y: number; o: number; dk?: boolean }> = ({ t, x, y, o, dk }) => (<div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: mono, fontSize: 10, color: dk ? "rgba(255,255,255,0.4)" : UG, letterSpacing: "0.1em", textTransform: "uppercase" as const, pointerEvents: "none" }}>{t}</div>);
const UC: React.FC<{ op: number; dk?: boolean }> = ({ op, dk }) => { const fg = dk ? "rgba(255,255,255,0.5)" : UG; return (<div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op }}><div style={{ position: "absolute", top: 28, left: 40, fontFamily: mono, fontSize: 11, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>EDITORIAL REEL</div><div style={{ position: "absolute", top: 28, right: 40, fontFamily: mono, fontSize: 11, color: fg }}>00010</div><div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: mono, fontSize: 9, color: fg }}>© 2026 — MOTION DESIGN</div><svg width={44} height={22} style={{ position: "absolute", bottom: 26, right: 40 }}>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={i*3.1} y={0} width={random(`b10${i}`)>0.5?2:1} height={22} fill={fg} opacity={0.6} />)}</svg><svg width={50} height={50} style={{ position: "absolute", bottom: 60, left: 40 }}><rect x={0} y={33} width={17} height={17} fill={AC} opacity={0.6} /><rect x={17} y={17} width={17} height={17} fill={CR} opacity={0.5} /><rect x={34} y={0} width={16} height={17} fill={AC} opacity={0.4} /></svg></div>); };
const FC: React.FC<{ f: number; op: number }> = ({ f, op }) => (<>{[{ x: -35, y: -25, sz: 110 }, { x: W-75, y: -30, sz: 95 }, { x: -30, y: H-90, sz: 125 }, { x: W-65, y: H-75, sz: 85 }].map((c, i) => (<div key={i} style={{ position: "absolute", left: c.x+noise2D(`fA${i}`, f*0.008, 0)*6, top: c.y+noise2D(`fA${i}`, 0, f*0.006)*5, width: c.sz, height: c.sz, transform: `rotate(${f*(1+i*0.4)+random(`frA${i}`)*360}deg)`, opacity: op*(0.3+random(`foA${i}`)*0.3), pointerEvents: "none" }}><svg width={c.sz} height={c.sz} viewBox="0 0 120 120"><defs><radialGradient id={`fgA${i}`} cx="40%" cy="40%"><stop offset="0%" stopColor="#8B7355" stopOpacity={0.4} /><stop offset="100%" stopColor="#3D2B1F" stopOpacity={0.15} /></radialGradient></defs><path d="M60 10 C80 10 100 25 105 50 C110 75 95 100 70 108 C50 114 25 105 15 80 C5 55 20 25 45 12 Z" fill={`url(#fgA${i})`} /></svg></div>))}</>);

const useCam = (fl: number, fps: number, cfg: { sx: number; sy: number; sScale: number; sRot: number; sBlur: number; seed: string; exitDir: [number, number]; stiff: number; damp: number; mass: number; impact: number; shakeAmp: number }) => {
  const wX = noise2D(`${cfg.seed}x`, fl*0.012, 0)*8; const wY = noise2D(`${cfg.seed}y`, fl*0.01, 0.5)*6;
  const wR = noise2D(`${cfg.seed}r`, fl*0.008, 0.3)*0.3; const wZ = 1+Math.sin(fl*0.05)*0.003;
  const oP = sp(fl, 0, fps, { stiffness: cfg.stiff, damping: cfg.damp, mass: cfg.mass });
  const oScale = interpolate(oP, [0,1], [cfg.sScale,1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0,1], [cfg.sx,0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0,1], [cfg.sy,0], { extrapolateRight: "clamp", easing: eOut });
  const oRot = interpolate(oP, [0,1], [cfg.sRot,0], { extrapolateRight: "clamp" });
  const oBlur = interpolate(oP, [0,0.2,1], [cfg.sBlur,2,0], { extrapolateRight: "clamp" });
  const skD = Math.max(0, 1-(fl-cfg.impact)/10);
  const skX = fl>=cfg.impact ? Math.sin(fl*4.2)*cfg.shakeAmp*skD : 0;
  const skY = fl>=cfg.impact ? Math.cos(fl*5.5)*cfg.shakeAmp*0.7*skD : 0;
  return { wX, wY, wR, wZ, oScale, oX, oY, oRot, oBlur, skX, skY };
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: TYPO (centered type-as-hero + ProgressRing)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68; if (frame > END) return null; const fl = frame;
  const c = useCam(fl, fps, { sx: 0, sy: -80, sScale: 1.2, sRot: 0, sBlur: 12, seed: "cA1", exitDir: [0, 300], stiff: 50, damp: 20, mass: 1.5, impact: 10, shakeAmp: 6 });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP*300; const eS = 1+eP*0.15; const eB = eP*20;
  const camX = c.wX+fl*0.05+c.oX+c.skX; const camY = c.wY+fl*-0.25+c.oY+eY+c.skY;
  const camR = c.wR+c.oRot; const camZ = c.wZ*c.oScale*eS; const camB = Math.max(c.oBlur, eB);
  const flashOp = interpolate(fl, [0,3,8], [1,0.5,0], { extrapolateRight: "clamp" });

  const IMPACT = 10;
  const aP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aScale = interpolate(aP, [0,1], [2.2,1]); const aOp = interpolate(aP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const aBl = interpolate(aP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const aCh = interpolate(aP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cF>=1 ? `0 0 60px ${AC}50, 0 0 120px ${AC}25` : "none";

  const slamP = sp(fl, 18, fps, { stiffness: 260, damping: 14, mass: 1 });
  const slamY = interpolate(slamP, [0,1], [250,0], { extrapolateRight: "clamp", easing: eOut });
  const slamOp = interpolate(slamP, [0,0.1], [0,1], { extrapolateRight: "clamp" });

  const scrOp = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const bnP = sp(fl, 24, fps, { stiffness: 200, damping: 18, mass: 0.6 }); const bnW = interpolate(bnP, [0,1], [0,540], { extrapolateRight: "clamp" }); const bnOp = interpolate(bnP, [0,0.2], [0,1], { extrapolateRight: "clamp" });
  const htOp = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const uiOp = interpolate(sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 }), [0,0.6], [0,0.7], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 }), [0,0.4], [0,0.6], { extrapolateRight: "clamp" });
  const coOp = interpolate(sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 }), [0,0.5], [0,1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0,6], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hCh = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.5], [0,1.5], { extrapolateRight: "clamp" });

  // ProgressRing — uses GLOBAL frame (fl = frame here since START=0)
  const prOp = interpolate(sp(fl, 22, fps, { stiffness: 60, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 — giant ghost type */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ABCDEFG" f={fl} s="gA1" fs={500} x={-100} y={200} r={-2} c={GH} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 200, top: 500, width: 600, height: 600, background: `radial-gradient(circle, ${AC}18 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>
        {/* Z1 — grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LS f={fl} />
        </div>
        {/* Z2 — type-specimen hero image + ProgressRing */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={15} c={TX} sp={0.3} sd="sA1d" />
          <div style={{ opacity: htOp*0.6 }}><HT cx={540} cy={600} r={380} op={0.6} id="A1" /></div>
          {/* Type-specimen hero — centered background */}
          <div style={{ position: "absolute", left: SL, top: 380, width: SW, display: "flex", justifyContent: "center" }}>
            <AnimatedImage src="generated/type-specimen.png" entrance="scale-rotate" width={700} height={450} delay={4} shadow seed="ts10" springConfig={{ stiffness: 260, damping: 10, mass: 0.6 }} exitFrame={END-8} />
          </div>
          {/* ProgressRing 95% — GLOBAL frame delay=22 */}
          <div style={{ position: "absolute", left: SL + 40, top: 920, opacity: prOp }}>
            <ProgressRing percent={95} size={200} strokeWidth={12} color={AC} delay={22} fontSize={52} fontFamily={barlow} />
          </div>
          <FC f={fl} op={coOp} />
        </div>
        {/* Z3 — type centered hero */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={uiOp} />
          <div style={{ position: "absolute", top: ST, left: SL, right: SR, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 40, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>la</span>
          </div>
          {/* "TYPO" accent — centered, type-as-hero */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: ST + 55, left: SL, right: SR, textAlign: "center", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 280, fontFamily: barlow, fontWeight: 900, color: cF<1?TX:AC, textTransform: "uppercase" as const, letterSpacing: "-0.05em", lineHeight: 0.85, textShadow: aGlow }}>TYPO</span>
            </div>
          </ChromaticAberration>
          {/* Subtext label for progress ring */}
          <ChromaticAberration intensity={hCh}>
            <div style={{ position: "absolute", top: ST + 360, left: SL + 270, right: SR, transform: `translateY(${slamY}px)`, opacity: slamOp }}>
              <span style={{ fontSize: 70, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.88 }}>PORTE</span>
              <br />
              <span style={{ fontSize: 70, fontFamily: barlow, fontWeight: 900, color: AC, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.88 }}>DU WEB</span>
            </div>
          </ChromaticAberration>
          {/* Banner */}
          <div style={{ position: "absolute", top: 870, left: SL, width: bnW, height: 46, backgroundColor: AC, overflow: "hidden", opacity: bnOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bnP>0.3 && <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>COMPÉTENCE NÉGLIGÉE</span>}
          </div>
          {/* Lower fill */}
          <ML t="VOL.10" x={SL} y={1150} o={mlOp} />
          <ML t="TYPEFACE" x={680} y={1300} o={mlOp*0.8} />
          <ML t="SECT.J" x={360} y={1490} o={mlOp} />
          <div style={{ position: "absolute", top: 1240, left: SL, width: 290, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
          <div style={{ position: "absolute", top: 1390, left: 510, width: 250, height: 1, backgroundColor: AC, opacity: mlOp*0.2 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AC} sd="bkA1" />
        </div>
      </div>
      {flashOp>0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WH, opacity: flashOp }} />}
      <LightLeak progress={llP} color={AC} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — STATEMENT: 95% (photos overlap type diagonally)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const c = useCam(fl, fps, { sx: -75, sy: 55, sScale: 1.2, sRot: 2.5, sBlur: 12, seed: "cA2", exitDir: [280, -220], stiff: 52, damp: 21, mass: 1.3, impact: 10, shakeAmp: 6 });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP*280; const eY = eP*-220; const eS = 1+eP*0.15; const eRot = eP*2; const eB = eP*20;
  const camX = c.wX+fl*0.28+c.oX+eX+c.skX; const camY = c.wY+fl*-0.22+c.oY+eY+c.skY;
  const camR = c.wR+c.oRot+eRot; const camZ = c.wZ*c.oScale*eS; const camB = Math.max(c.oBlur, eB);

  const p1 = sp(fl, 3, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p1Op = interpolate(p1, [0,0.3], [0,1], { extrapolateRight: "clamp" });
  const p1X = interpolate(p1, [0,1], [120,0], { extrapolateRight: "clamp", easing: eOut });
  const p2 = sp(fl, 7, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p2Op = interpolate(p2, [0,0.3], [0,1], { extrapolateRight: "clamp" });
  const p2X = interpolate(p2, [0,1], [-120,0], { extrapolateRight: "clamp", easing: eOut });

  const IMPACT = 10;
  const aP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aScale = interpolate(aP, [0,1], [2.2,1]); const aOp = interpolate(aP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const aBl = interpolate(aP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const aCh = interpolate(aP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cF>=1 ? `0 0 60px ${AC}50, 0 0 120px ${AC}25` : "none";

  const subP = sp(fl, 16, fps, { stiffness: 240, damping: 14, mass: 1 });
  const subOp = interpolate(subP, [0,0.1], [0,1], { extrapolateRight: "clamp" });
  const subY = interpolate(subP, [0,1], [200,0], { extrapolateRight: "clamp", easing: eOut });

  const htOp = sp(fl, 3, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const mlOp = interpolate(sp(fl, 20, fps, { stiffness: 100, damping: 24, mass: 1 }), [0,0.4], [0,0.6], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0,8], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ProgressRing — GLOBAL frame, delay=START+22 for scene 2
  const prOp = interpolate(sp(fl, 20, fps, { stiffness: 60, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="DESIGN" f={fl} s="gA2" fs={380} x={-50} y={260} r={4} c={GH} fontFamily={barlow} />
        </div>
        {/* Z1 — diagonal */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {/* Diagonal accent line */}
            <line x1={0} y1={800} x2={W} y2={200} stroke={AC} strokeWidth={1.5} opacity={0.12} strokeDasharray="10 8" />
          </svg>
          <LS f={fl} />
        </div>
        {/* Z2 — photos overlapping diagonally */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={12} c={TX} sp={0.3} sd="sA2d" />
          <div style={{ opacity: htOp*0.5 }}><HT cx={600} cy={450} r={290} op={0.5} id="A2" /></div>
          {/* Photo 1 — letterpress, top-right diagonal */}
          <div style={{ position: "absolute", right: SR - 10, top: 180, transform: `translateX(${p1X}px) rotate(2.5deg)`, opacity: p1Op }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CR}`, width: 420, height: 300 }} />
              <div style={{ border: `3px solid ${CB}`, position: "relative" }}>
                <Img src={staticFile("generated/letterpress.png")} style={{ width: 420, height: 300, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          {/* Photo 2 — designer-screen, bottom-left diagonal */}
          <div style={{ position: "absolute", left: SL - 10, top: 950, transform: `translateX(${p2X}px) rotate(-2deg)`, opacity: p2Op }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CR}`, width: 420, height: 300 }} />
              <div style={{ border: `3px solid ${CB}`, position: "relative" }}>
                <Img src={staticFile("generated/designer-screen.png")} style={{ width: 420, height: 300, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          <FC f={fl} op={0.5} />
        </div>
        {/* Z3 — "95%" type through diagonal */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={0.5} />
          {/* Context label */}
          <div style={{ position: "absolute", top: ST + 20, left: SL, opacity: interpolate(sp(fl, 6, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontSize: 60, fontFamily: barlow, fontWeight: 700, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em" }}>LA TYPO PORTE</span>
          </div>
          {/* "95%" accent — giant, crossing diagonal */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: 440, left: SL, right: SR, textAlign: "center", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 260, fontFamily: barlow, fontWeight: 900, color: cF<1?TX:AC, textTransform: "uppercase" as const, letterSpacing: "-0.04em", lineHeight: 0.85, textShadow: aGlow }}>95%</span>
            </div>
          </ChromaticAberration>
          {/* Script */}
          <div style={{ position: "absolute", top: 740, left: SL, opacity: interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontSize: 36, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>du design web</span>
          </div>
          {/* "DU DESIGN" secondary */}
          <ChromaticAberration intensity={1.5}>
            <div style={{ position: "absolute", top: 1260, left: SL, right: SR, textAlign: "right", transform: `translateY(${subY}px)`, opacity: subOp }}>
              <span style={{ fontSize: 110, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>DU DESIGN</span>
            </div>
          </ChromaticAberration>
          {/* Banner + lower */}
          <div style={{ position: "absolute", top: 1430, left: 240, width: 510, height: 40, backgroundColor: AC, opacity: mlOp, display: "flex", alignItems: "center", paddingLeft: 14 }}>
            <span style={{ fontSize: 19, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>HIÉRARCHIE + LISIBILITÉ</span>
          </div>
          <ML t="P.10" x={SL} y={1520} o={mlOp} />
          <ML t="WEBFONT" x={740} y={1580} o={mlOp*0.7} />
          <div style={{ position: "absolute", top: 1560, left: SL, width: 260, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AC} sd="bkA2" />
        </div>
      </div>
      <LightLeak progress={llP} color={AC} />
      <ScanLineFlash progress={llP} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — DARK CTA: NÉGLIGÉE (centered dark)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const c = useCam(fl, fps, { sx: -45, sy: -65, sScale: 1.22, sRot: 3, sBlur: 14, seed: "cA3", exitDir: [0, 0], stiff: 50, damp: 19, mass: 1.4, impact: 14, shakeAmp: 5 });
  const eP = interpolate(frame, [END-12,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4,0,0.2,1) });
  const eOp = interpolate(eP, [0.3,1], [1,0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1-eP*0.06; const eB = eP*6;
  const camX = c.wX+fl*0.1+c.oX+c.skX; const camY = c.wY+fl*-0.06+c.oY+c.skY;
  const camR = c.wR+c.oRot; const camZ = c.wZ*c.oScale*eS; const camB = Math.max(c.oBlur, eB);

  const bfP = sp(fl, 4, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const bnP = sp(fl, 8, fps, { stiffness: 200, damping: 18, mass: 0.6 }); const bnW = interpolate(bnP, [0,1], [0,600], { extrapolateRight: "clamp" }); const bnOp = interpolate(bnP, [0,0.2], [0,1], { extrapolateRight: "clamp" });

  const IMPACT = 14;
  const aP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aScale = interpolate(aP, [0,1], [2.2,1]); const aOp = interpolate(aP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const aBl = interpolate(aP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const aCh = interpolate(aP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cF>=1 ? `0 0 80px ${AC}60, 0 0 160px ${AC}30` : "none";

  const scrOp = interpolate(sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const glP = 0.06+Math.sin(fl*0.06)*0.02;
  const llP = interpolate(fl, [0,8], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lfOp = interpolate(sp(fl, 24, fps, { stiffness: 80, damping: 22, mass: 1 }), [0,0.4], [0,0.5], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="NÉGLIGER" f={fl} s="gA3" fs={280} x={-30} y={360} r={-2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
          <div style={{ position: "absolute", left: W/2-400, top: H/2-400, width: 800, height: 800, background: `radial-gradient(circle, rgba(255,255,255,${glP}) 0%, transparent 55%)`, borderRadius: "50%" }} />
          <div style={{ position: "absolute", inset: 0 }}>
            <AnimatedImage src="generated/dark-letter.png" entrance="ken-burns" width={1320} height={2160} objectFit="cover" tint="rgba(0,0,0,0.68)" kenBurns={{ zoomFrom: 1.0, zoomTo: 1.09, panX: 7, panY: -6 }} delay={START} seed="dkA" restOpacity={0.22} />
          </div>
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={WH} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={WH} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={15} c={WH} sp={0.2} sd="sA3d" />
          <BF p={bfP} x={SL + 40} y={640} w={W - SL - SR - 80} h={420} />
        </div>
        {/* Z3 — text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={0.5} dk />
          <div style={{ position: "absolute", top: 695, left: (W-bnW)/2, width: bnW, height: 46, backgroundColor: AC, overflow: "hidden", opacity: bnOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bnP>0.3 && <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>DESIGNERS JUNIORS</span>}
          </div>
          {/* "NÉGLIGÉE" — centered, fits within safe zone */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: 790, left: SL, right: SR, textAlign: "center", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 140, fontFamily: barlow, fontWeight: 900, color: cF<1?WH:AC, textTransform: "uppercase" as const, letterSpacing: "-0.03em", lineHeight: 0.85, textShadow: aGlow }}>NÉGLIGÉE</span>
            </div>
          </ChromaticAberration>
          <div style={{ position: "absolute", top: 975, left: SL, right: SR, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 40, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>la plus négligée</span>
          </div>
          {/* FILLED bottom */}
          <div style={{ position: "absolute", top: 1155, left: SL + 80, right: SR + 80, textAlign: "center", opacity: lfOp }}>
            <span style={{ fontSize: 13, fontFamily: mono, fontWeight: 400, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>"95% DU WEB EST TYPOGRAPHIE"</span>
          </div>
          <div style={{ position: "absolute", top: 1225, left: 280, width: 520, height: 1, backgroundColor: WH, opacity: lfOp*0.12 }} />
          <ML t="KERNING" x={SL + 80} y={1285} o={lfOp*0.4} dk />
          <ML t="LEADING" x={640} y={1345} o={lfOp*0.35} dk />
          <ML t="TRACKING" x={370} y={1405} o={lfOp*0.5} dk />
          <div style={{ position: "absolute", top: 1465, left: 360, width: 360, height: 3, backgroundColor: AC, opacity: lfOp*0.35 }} />
          <ML t="©EDITORIAL" x={420} y={1505} o={lfOp*0.4} dk />
          <div style={{ position: "absolute", top: 1565, left: 240, width: 600, height: 1, backgroundColor: WH, opacity: lfOp*0.08 }} />
          <ML t="2026" x={490} y={1585} o={lfOp*0.3} dk />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={12} c={WH} sd="bkA3" />
        </div>
      </div>
      <LightLeak progress={llP} color={AC} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.06} />
      <Vignette i={0.5} />
    </AbsoluteFill>
  );
};

export const HalftoneEditorialIter10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DK }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
