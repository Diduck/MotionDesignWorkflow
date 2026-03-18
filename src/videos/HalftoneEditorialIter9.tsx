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
import { AnimatedImage } from "../lib/visuals";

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
const UC: React.FC<{ op: number; dk?: boolean }> = ({ op, dk }) => { const fg = dk ? "rgba(255,255,255,0.5)" : UG; return (<div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op }}><div style={{ position: "absolute", top: 28, left: 40, fontFamily: mono, fontSize: 11, color: fg, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>EDITORIAL REEL</div><div style={{ position: "absolute", top: 28, right: 40, fontFamily: mono, fontSize: 11, color: fg }}>00009</div><div style={{ position: "absolute", bottom: 28, left: 40, fontFamily: mono, fontSize: 9, color: fg }}>© 2026 — MOTION DESIGN</div><svg width={44} height={22} style={{ position: "absolute", bottom: 26, right: 40 }}>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={i*3.1} y={0} width={random(`b9${i}`)>0.5?2:1} height={22} fill={fg} opacity={0.6} />)}</svg><svg width={50} height={50} style={{ position: "absolute", bottom: 60, left: 40 }}><rect x={0} y={33} width={17} height={17} fill={AC} opacity={0.6} /><rect x={17} y={17} width={17} height={17} fill={CR} opacity={0.5} /><rect x={34} y={0} width={16} height={17} fill={AC} opacity={0.4} /></svg></div>); };
const FC: React.FC<{ f: number; op: number }> = ({ f, op }) => (<>{[{ x: -35, y: -25, sz: 110 }, { x: W-75, y: -30, sz: 95 }, { x: -30, y: H-90, sz: 125 }, { x: W-65, y: H-75, sz: 85 }].map((c, i) => (<div key={i} style={{ position: "absolute", left: c.x+noise2D(`f9${i}`, f*0.008, 0)*6, top: c.y+noise2D(`f9${i}`, 0, f*0.006)*5, width: c.sz, height: c.sz, transform: `rotate(${f*(1+i*0.4)+random(`fr9${i}`)*360}deg)`, opacity: op*(0.3+random(`fo9${i}`)*0.3), pointerEvents: "none" }}><svg width={c.sz} height={c.sz} viewBox="0 0 120 120"><defs><radialGradient id={`fg9${i}`} cx="40%" cy="40%"><stop offset="0%" stopColor="#8B7355" stopOpacity={0.4} /><stop offset="100%" stopColor="#3D2B1F" stopOpacity={0.15} /></radialGradient></defs><path d="M60 10 C80 10 100 25 105 50 C110 75 95 100 70 108 C50 114 25 105 15 80 C5 55 20 25 45 12 Z" fill={`url(#fg9${i})`} /></svg></div>))}</>);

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
// SCENE 1 — HOOK: DETTE (split screen vertical: hero left + type right)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 68; if (frame > END) return null; const fl = frame;
  const c = useCam(fl, fps, { sx: 50, sy: 60, sScale: 1.18, sRot: -1.8, sBlur: 10, seed: "c91", exitDir: [-200, -250], stiff: 58, damp: 21, mass: 1.3, impact: 10, shakeAmp: 7 });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP*-200; const eY = eP*-250; const eS = 1+eP*0.15; const eRot = eP*-2; const eB = eP*20;
  const camX = c.wX+fl*-0.18+c.oX+eX+c.skX; const camY = c.wY+fl*-0.2+c.oY+eY+c.skY;
  const camR = c.wR+c.oRot+eRot; const camZ = c.wZ*c.oScale*eS; const camB = Math.max(c.oBlur, eB);
  const flashOp = interpolate(fl, [0,3,8], [1,0.5,0], { extrapolateRight: "clamp" });

  const IMPACT = 10;
  const aP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aScale = interpolate(aP, [0,1], [2.2,1]); const aOp = interpolate(aP, [0,0.06], [0,1], { extrapolateRight: "clamp" });
  const aBl = interpolate(aP, [0,0.06,0.3,1], [12,5,0,0], { extrapolateRight: "clamp" });
  const aCh = interpolate(aP, [0,0.12,0.4,1], [2.5,1.5,1.5,1.5], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [IMPACT+2,IMPACT+5], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cF>=1 ? `0 0 60px ${AC}50, 0 0 120px ${AC}25` : "none";

  const slamP = sp(fl, 18, fps, { stiffness: 260, damping: 14, mass: 1 });
  const slamY = interpolate(slamP, [0,1], [200,0], { extrapolateRight: "clamp", easing: eOut });
  const slamOp = interpolate(slamP, [0,0.1], [0,1], { extrapolateRight: "clamp" });

  const scrOp = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" });
  const bnP = sp(fl, 24, fps, { stiffness: 200, damping: 18, mass: 0.6 }); const bnW = interpolate(bnP, [0,1], [0,500], { extrapolateRight: "clamp" }); const bnOp = interpolate(bnP, [0,0.2], [0,1], { extrapolateRight: "clamp" });
  const htOp = sp(fl, 2, fps, { stiffness: 40, damping: 20, mass: 1.2 });
  const uiOp = interpolate(sp(fl, 2, fps, { stiffness: 40, damping: 22, mass: 1.5 }), [0,0.6], [0,0.7], { extrapolateRight: "clamp" });
  const mlOp = interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 24, mass: 1 }), [0,0.4], [0,0.6], { extrapolateRight: "clamp" });
  const coOp = interpolate(sp(fl, 6, fps, { stiffness: 30, damping: 18, mass: 1.3 }), [0,0.5], [0,1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0,6], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hCh = interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.5], [0,1.5], { extrapolateRight: "clamp" });

  // Vertical split line
  const splitOp = interpolate(sp(fl, 4, fps, { stiffness: 60, damping: 20, mass: 1 }), [0,0.5], [0,0.9], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: LT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="CHOLESTÉROL" f={fl} s="g91" fs={280} x={-80} y={300} r={3} c={GH} fontFamily={barlow} />
          <div style={{ position: "absolute", left: 100, top: 600, width: 500, height: 500, background: `radial-gradient(circle, ${AC}18 0%, transparent 55%)`, borderRadius: "50%" }} />
        </div>
        {/* Z1 — vertical split */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {/* Vertical split at 50% */}
            <line x1={W/2} y1={ST} x2={W/2} y2={H - SB} stroke={AC} strokeWidth={2} opacity={splitOp*0.5} />
          </svg>
          <LS f={fl} />
        </div>
        {/* Z2 — hero LEFT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={15} c={TX} sp={0.3} sd="s91d" />
          <div style={{ opacity: htOp*0.6 }}><HT cx={270} cy={750} r={320} op={0.6} id="91" /></div>
          {/* Hero — code-screen, left side */}
          <div style={{ position: "absolute", left: SL - 15, top: 340 }}>
            <AnimatedImage src="generated/code-screen.png" entrance="parallax-rise" width={430} height={520} delay={4} shadow seed="cs9" springConfig={{ stiffness: 280, damping: 9, mass: 0.5 }} exitFrame={END-8} />
          </div>
          {/* Secondary — tangled-cables, overlapping center */}
          <div style={{ position: "absolute", left: 360, top: 900, transform: "rotate(-3deg)" }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CR}`, width: 310, height: 230 }} />
              <div style={{ border: `3px solid ${CB}`, position: "relative" }}>
                <Img src={staticFile("generated/tangled-cables.png")} style={{ width: 310, height: 230, objectFit: "cover", filter: "grayscale(100%) contrast(1.15)" }} />
              </div>
            </div>
          </div>
          <FC f={fl} op={coOp} />
        </div>
        {/* Z3 — type RIGHT */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={uiOp} />
          <div style={{ position: "absolute", top: ST, left: W/2 + 20, opacity: scrOp }}>
            <span style={{ fontSize: 40, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>la</span>
          </div>
          {/* "DETTE" accent — right half, within safe zone */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: ST + 60, left: W/2 + 10, right: SR, textAlign: "left", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "left center" }}>
              <span style={{ fontSize: 200, fontFamily: barlow, fontWeight: 900, color: cF<1?TX:AC, textTransform: "uppercase" as const, letterSpacing: "-0.04em", lineHeight: 0.85, textShadow: aGlow }}>DETTE</span>
            </div>
          </ChromaticAberration>
          {/* "TECHNIQUE" + subtext */}
          <ChromaticAberration intensity={hCh}>
            <div style={{ position: "absolute", top: ST + 330, left: W/2 + 10, right: SR, transform: `translateY(${slamY}px)`, opacity: slamOp }}>
              <span style={{ fontSize: 72, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.88 }}>TECHNIQUE</span>
              <br />
              <span style={{ fontSize: 56, fontFamily: barlow, fontWeight: 900, color: AC, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.88 }}>= CHOLESTÉROL</span>
            </div>
          </ChromaticAberration>
          {/* Banner */}
          <div style={{ position: "absolute", top: 860, left: W/2 + 10, width: bnW, height: 46, backgroundColor: AC, overflow: "hidden", opacity: bnOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bnP>0.3 && <span style={{ fontSize: 20, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>TROP, ÇA TUE</span>}
          </div>
          {/* Lower fill */}
          <ML t="VOL.09" x={SL} y={1100} o={mlOp} />
          <ML t="TECHNICAL" x={680} y={1280} o={mlOp*0.8} />
          <ML t="SECT.I" x={360} y={1480} o={mlOp} />
          <div style={{ position: "absolute", top: 1210, left: SL, width: 290, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
          <div style={{ position: "absolute", top: 1370, left: 500, width: 240, height: 1, backgroundColor: AC, opacity: mlOp*0.2 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AC} sd="bk91" />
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
// SCENE 2 — STATEMENT: TUE (overlapping photos + giant type wall)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 64; const END = 132;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const c = useCam(fl, fps, { sx: -65, sy: -45, sScale: 1.2, sRot: 2, sBlur: 12, seed: "c92", exitDir: [300, 200], stiff: 50, damp: 20, mass: 1.3, impact: 10, shakeAmp: 6 });
  const eP = interpolate(frame, [END-8,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP*300; const eY = eP*200; const eS = 1+eP*0.15; const eRot = eP*2; const eB = eP*20;
  const camX = c.wX+fl*0.3+c.oX+eX+c.skX; const camY = c.wY+fl*0.2+c.oY+eY+c.skY;
  const camR = c.wR+c.oRot+eRot; const camZ = c.wZ*c.oScale*eS; const camB = Math.max(c.oBlur, eB);

  const p1 = sp(fl, 3, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p1Op = interpolate(p1, [0,0.3], [0,1], { extrapolateRight: "clamp" });
  const p1Y = interpolate(p1, [0,1], [-100,0], { extrapolateRight: "clamp", easing: eOut });
  const p2 = sp(fl, 6, fps, { stiffness: 100, damping: 16, mass: 1 });
  const p2Op = interpolate(p2, [0,0.3], [0,1], { extrapolateRight: "clamp" });
  const p2Y = interpolate(p2, [0,1], [100,0], { extrapolateRight: "clamp", easing: eOut });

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

  return (
    <AbsoluteFill style={{ backgroundColor: LT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB>0.1?`blur(${camB}px)`:undefined, transformOrigin: "540px 960px" }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="PROJET" f={fl} s="g92" fs={380} x={-60} y={200} r={-5} c={GH} fontFamily={barlow} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i*89} x2={W} y2={i*89} stroke={TX} strokeWidth={0.5} opacity={0.04} />)}
          </svg>
          <LS f={fl} />
        </div>
        {/* Z2 — overlapping photos */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots f={fl} n={12} c={TX} sp={0.3} sd="s92d" />
          <div style={{ opacity: htOp*0.5 }}><HT cx={750} cy={500} r={300} op={0.5} id="92" /></div>
          {/* Photo 1 — stethoscope, top overlapping "TUE" */}
          <div style={{ position: "absolute", right: SR - 10, top: 200, transform: `translateY(${p1Y}px) rotate(2deg)`, opacity: p1Op }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CR}`, width: 400, height: 290 }} />
              <div style={{ border: `3px solid ${CB}`, position: "relative" }}>
                <Img src={staticFile("generated/stethoscope.png")} style={{ width: 400, height: 290, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          {/* Photo 2 — code-screen small, overlapping bottom text */}
          <div style={{ position: "absolute", left: SL - 10, top: 1080, transform: `translateY(${p2Y}px) rotate(-1.5deg)`, opacity: p2Op }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 3, top: 2, border: `3px solid ${CR}`, width: 380, height: 270 }} />
              <div style={{ border: `3px solid ${CB}`, position: "relative" }}>
                <Img src={staticFile("generated/tangled-cables.png")} style={{ width: 380, height: 270, objectFit: "cover", filter: "grayscale(100%) contrast(1.1)" }} />
              </div>
            </div>
          </div>
          <FC f={fl} op={0.5} />
        </div>
        {/* Z3 — giant type wall */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={0.5} />
          {/* Context text */}
          <div style={{ position: "absolute", top: ST + 20, left: SL, opacity: interpolate(sp(fl, 6, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontSize: 64, fontFamily: barlow, fontWeight: 700, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.9 }}>TROP, ÇA</span>
          </div>
          {/* "TUE" accent — giant centered */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: ST + 160, left: SL, right: SR, textAlign: "center", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 300, fontFamily: barlow, fontWeight: 900, color: cF<1?TX:CR, textTransform: "uppercase" as const, letterSpacing: "-0.05em", lineHeight: 0.85, textShadow: aGlow }}>TUE</span>
            </div>
          </ChromaticAberration>
          {/* "LE PROJET" */}
          <div style={{ position: "absolute", top: 730, left: SL, right: SR, textAlign: "right", opacity: interpolate(sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 }), [0,0.4], [0,1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontSize: 36, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>le projet</span>
          </div>
          {/* "LE PROJET" secondary */}
          <ChromaticAberration intensity={1.5}>
            <div style={{ position: "absolute", top: 1360, left: SL, right: SR, textAlign: "right", transform: `translateY(${subY}px)`, opacity: subOp }}>
              <span style={{ fontSize: 120, fontFamily: barlow, fontWeight: 900, color: TX, textTransform: "uppercase" as const, letterSpacing: "-0.02em", lineHeight: 0.85 }}>PROJET</span>
            </div>
          </ChromaticAberration>
          {/* Lower fill */}
          <div style={{ position: "absolute", top: 1450, left: 220, width: 500, height: 40, backgroundColor: AC, opacity: mlOp, display: "flex", alignItems: "center", paddingLeft: 14 }}>
            <span style={{ fontSize: 19, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>REFACTORING URGENT</span>
          </div>
          <ML t="P.09" x={SL} y={1540} o={mlOp} />
          <ML t="LEGACY" x={730} y={1600} o={mlOp*0.7} />
          <div style={{ position: "absolute", top: 1580, left: SL, width: 280, height: 1, backgroundColor: TX, opacity: mlOp*0.15 }} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AC} sd="bk92" />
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
// SCENE 3 — DARK CTA: REFACTORING (centered dark)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 128; const END = 192;
  if (frame<START-1 || frame>END) return null; const fl = Math.max(0, frame-START);
  const c = useCam(fl, fps, { sx: 60, sy: -50, sScale: 1.22, sRot: -2.5, sBlur: 14, seed: "c93", exitDir: [0, 0], stiff: 50, damp: 19, mass: 1.4, impact: 14, shakeAmp: 5 });
  const eP = interpolate(frame, [END-12,END], [0,1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4,0,0.2,1) });
  const eOp = interpolate(eP, [0.3,1], [1,0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1-eP*0.06; const eB = eP*6;
  const camX = c.wX+fl*-0.12+c.oX+c.skX; const camY = c.wY+fl*0.08+c.oY+c.skY;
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
          <Ghost t="REFACTOR" f={fl} s="g93" fs={260} x={-40} y={350} r={2} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
          <div style={{ position: "absolute", left: W/2-400, top: H/2-400, width: 800, height: 800, background: `radial-gradient(circle, rgba(255,255,255,${glP}) 0%, transparent 55%)`, borderRadius: "50%" }} />
          <div style={{ position: "absolute", inset: 0 }}>
            <AnimatedImage src="generated/dark-server.png" entrance="ken-burns" width={1320} height={2160} objectFit="cover" tint="rgba(0,0,0,0.7)" kenBurns={{ zoomFrom: 1.0, zoomTo: 1.08, panX: -5, panY: 7 }} delay={START} seed="dk9" restOpacity={0.2} />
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
          <Dots f={fl} n={15} c={WH} sp={0.2} sd="s93d" />
          <BF p={bfP} x={SL + 40} y={640} w={W - SL - SR - 80} h={440} />
        </div>
        {/* Z3 — text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <UC op={0.5} dk />
          <div style={{ position: "absolute", top: 690, left: (W-bnW)/2, width: bnW, height: 46, backgroundColor: AC, overflow: "hidden", opacity: bnOp, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {bnP>0.3 && <span style={{ fontSize: 22, fontFamily: barlow, fontWeight: 700, color: WH, letterSpacing: "0.05em", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>TON CARDIOLOGUE</span>}
          </div>
          {/* "REFACTORING" — smaller to fit (110px each word stacked) */}
          <ChromaticAberration intensity={aCh}>
            <div style={{ position: "absolute", top: 780, left: SL, right: SR, textAlign: "center", transform: `scale(${aScale})`, opacity: aOp, filter: aBl>0.1?`blur(${aBl}px)`:undefined, transformOrigin: "center center" }}>
              <span style={{ fontSize: 110, fontFamily: barlow, fontWeight: 900, color: cF<1?WH:AC, textTransform: "uppercase" as const, letterSpacing: "-0.03em", lineHeight: 0.85, textShadow: aGlow }}>REFAC&shy;TORING</span>
            </div>
          </ChromaticAberration>
          <div style={{ position: "absolute", top: 1010, left: SL, right: SR, textAlign: "center", opacity: scrOp }}>
            <span style={{ fontSize: 40, fontFamily: playfair, fontStyle: "italic", fontWeight: 400, color: SC }}>ton cardiologue</span>
          </div>
          {/* FILLED bottom */}
          <div style={{ position: "absolute", top: 1160, left: SL + 80, right: SR + 80, textAlign: "center", opacity: lfOp }}>
            <span style={{ fontSize: 13, fontFamily: mono, fontWeight: 400, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>"UN PEU DE DETTE, C'EST NORMAL"</span>
          </div>
          <div style={{ position: "absolute", top: 1225, left: 280, width: 520, height: 1, backgroundColor: WH, opacity: lfOp*0.12 }} />
          <ML t="CLEAN CODE" x={SL + 80} y={1285} o={lfOp*0.4} dk />
          <ML t="LEGACY" x={640} y={1345} o={lfOp*0.35} dk />
          <ML t="ARCHITECTURE" x={340} y={1405} o={lfOp*0.5} dk />
          <div style={{ position: "absolute", top: 1465, left: 360, width: 360, height: 3, backgroundColor: AC, opacity: lfOp*0.35 }} />
          <ML t="©EDITORIAL" x={420} y={1505} o={lfOp*0.4} dk />
          <div style={{ position: "absolute", top: 1565, left: 240, width: 600, height: 1, backgroundColor: WH, opacity: lfOp*0.08 }} />
          <ML t="2026" x={490} y={1585} o={lfOp*0.3} dk />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={12} c={WH} sd="bk93" />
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

export const HalftoneEditorialIter9: React.FC = () => {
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
