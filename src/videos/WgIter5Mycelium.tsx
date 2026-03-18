/**
 * WgIter5Mycelium — "Mycélium" (White Gallery template)
 * Iteration 5 FINAL: Mushroom network, 2 scenes, 144 frames @ 24fps
 * Transcription: "Les champignons communiquent par impulsions électriques
 *   souterraines. Un réseau mycélien sous la forêt, comme un internet biologique."
 *
 * ALL CUMULATIVE IMPROVEMENTS:
 * - AnimText for reliable text rendering
 * - Large AI images (filling 85%+)
 * - Secondary objects per scene
 * - No starburst-text overlap
 * - Heroes DIFFERENT QUADRANTS: S1=bottom-left, S2=top-center
 * - Text-hero slight overlap for editorial feel
 * - Lower zone filled with secondary + deco
 * - Layout C (Diagonal Balance) for S1, Layout B (Text-Centered) for S2
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, interpolate, Easing, staticFile, Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400", "700"], subsets: ["latin"] });

const BG = "#f5f5f5"; const TX = "#0a0a0a"; const NAVY = "#1a1a5e"; const GOLD = "#c9a84c";
const GRID = "#c8c8c8"; const FPS = 24;
const DBL = "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}X`, f * 0.012, 0) * 10, wY: noise2D(`${s}Y`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}R`, f * 0.008, 0.2) * 0.35, wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
const pxT = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px)`;
};
const SvgGrid: React.FC<{ x: number; y: number; w: number; h: number; op: number }> = ({ x, y, w, h, op }) => {
  const s = 25, cols = Math.ceil(w / s), rows = Math.ceil(h / s);
  return (<svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: rows + 1 }, (_, i) => <line key={`h${i}`} x1={x} y1={y + i * s} x2={x + w} y2={y + i * s} stroke={GRID} strokeWidth={1} opacity={op} />)}
    {Array.from({ length: cols + 1 }, (_, i) => <line key={`v${i}`} x1={x + i * s} y1={y} x2={x + i * s} y2={y + h} stroke={GRID} strokeWidth={1} opacity={op} />)}
    {Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c2) => <circle key={`d${r}_${c2}`} cx={x + c2 * s} cy={y + r * s} r={1.5} fill={GRID} opacity={op} />))}
  </svg>);
};
const LightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (<div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)` }} />);
const DecArc: React.FC<{ frame: number; delay: number; d: string; x: number; y: number }> = ({ frame, delay, d, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (<svg width={500} height={400} viewBox="0 0 500 400" style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}><path d={d} fill="none" stroke={GRID} strokeWidth={2} strokeDasharray={`${p * 900}`} /></svg>);
};
const Star: React.FC<{ color: string; size: number; x: number; y: number }> = ({ color, size, x, y }) => {
  const oR = size / 2, iR = oR * 0.38;
  const pts = Array.from({ length: 20 }, (_, i) => { const a = (i * Math.PI) / 10 - Math.PI / 2, r = i % 2 === 0 ? oR : iR; return `${oR + Math.cos(a) * r},${oR + Math.sin(a) * r}`; }).join(" ");
  return (<svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}><polygon points={pts} fill={color} /></svg>);
};
const AnimText: React.FC<{ text: string; delay: number; fontSize: number; fontWeight: number; fontFamily: string; color: string; fontStyle?: string; style?: React.CSSProperties }> = ({ text, delay, fontSize, fontWeight, fontFamily, color, fontStyle = "normal", style }) => {
  const frame = useCurrentFrame();
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  return (<div style={{ transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), clipPath: `inset(0 ${interpolate(p, [0, 1], [100, 0], { extrapolateRight: "clamp" })}% 0 0)`, ...style }}><span style={{ fontFamily, fontSize, fontWeight, color, fontStyle: fontStyle as "normal" | "italic", display: "block", lineHeight: 1.2 }}>{text}</span></div>);
};
const LowerDeco: React.FC<{ frame: number; delay: number; color: string; x: number; y: number }> = ({ frame, delay, color, x, y }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (<div style={{ position: "absolute", left: x, top: y, width: 320, opacity: p }}><div style={{ width: `${p * 100}%`, height: 2, backgroundColor: color, opacity: 0.4 }} /><div style={{ display: "flex", gap: 14, marginTop: 16 }}>{[0, 1, 2, 3].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: color, opacity: i <= Math.ceil(p * 4) ? 0.4 : 0.12 }} />)}</div></div>);
};
const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 280], { extrapolateRight: "clamp" });
  return (<svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><circle cx={540} cy={900} r={r} fill="none" stroke={GRID} strokeWidth={3} opacity={0.3} /></svg>);
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — "IMPULSIONS" (0-72) — Layout C: hero BOTTOM-LEFT, text upper-right
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [-25, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "c1");

  // Hero mushroom — BOTTOM-LEFT
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [400, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.11) * 5;
  // Secondary forest floor — bottom-right
  const secP = sp(fl, 16, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 8, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="FUNGI" f={fl} s="g1" fs={300} x={-30} y={150} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={140} y={120} w={780} h={760} op={gridOp} />
        <LightBeam angle={125} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Gold starburst top-right — away from text */}
        <Star color={GOLD} size={800} x={620} y={-250} />
        <DecArc frame={fl} delay={8} d="M100,380 Q250,200 400,280 Q480,100 450,50" x={100} y={550} />
        {/* Hero mushroom — BOTTOM-LEFT */}
        <div style={{ position: "absolute", left: 60, top: 900, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/mushroom-cluster.png")} width={550} height={550} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary forest floor — bottom-right */}
        <div style={{ position: "absolute", left: 700, top: 1300, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/forest-floor-small.png")} width={250} height={250} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text UPPER-RIGHT (y=300-650) — overlaps slightly with mushroom area for editorial feel */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="champignons" delay={2} fontSize={54} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 420, top: 320 }} />
        <div style={{ position: "absolute", left: 380, top: 400 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="IMPULSIONS" delay={8} charGap={2} fontSize={110} fontWeight={900} fontFamily={playfair} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        <AnimText text="électriques" delay={14} fontSize={72} fontWeight={700} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 440, top: 540 }} />
        <LowerDeco frame={fl} delay={20} color={NAVY} x={420} y={680} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "RÉSEAU" (68-144) — Layout B: hero TOP-CENTER, text center
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [30, 0]);
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const cam = useCam(frame, "c2");

  // Hero mycelium — scale entrance from center-top
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroRot = interpolate(heroP, [0, 1], [10, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  // Secondary mushroom small
  const secP = sp(fl, 18, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.75], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 12, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur}px)`, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="WEB" f={fl} s="g2" fs={350} x={100} y={250} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={130} y={140} w={800} h={780} op={gridOp} />
        <LightBeam angle={138} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Navy starburst bottom-right */}
        <Star color={NAVY} size={780} x={650} y={1000} />
        <DecArc frame={fl} delay={8} d="M0,200 Q200,50 400,150 Q480,300 350,380" x={60} y={600} />
        {/* Hero mycelium — TOP-CENTER */}
        <div style={{ position: "absolute", left: 220, top: 180, transform: `scale(${heroScale}) rotate(${heroRot}deg) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/mycelium-network.png")} width={600} height={600} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary small mushroom — left side */}
        <div style={{ position: "absolute", left: 80, top: 1250, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/mushroom-cluster.png")} width={180} height={180} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text center (y=800-1100), slightly overlapping hero bottom edge */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="internet" delay={6} fontSize={54} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 180, top: 820 }} />
        <div style={{ position: "absolute", left: 180, top: 900 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: playfair, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? TX : GOLD, textShadow: colorFlash >= 1 ? `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` : "none", letterSpacing: -1 }}>RÉSEAU</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="biologique" delay={18} fontSize={76} fontWeight={700} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 200, top: 1070 }} />
        <LowerDeco frame={fl} delay={24} color={GOLD} x={180} y={1200} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter5Mycelium: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}><ThreadRing frame={frame} /></div>
      <LightLeak progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
      <LightLeak progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
      <ScanLineFlash progress={interpolate(frame, [66, 72], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.012} /><Vignette i={0.08} /><EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
