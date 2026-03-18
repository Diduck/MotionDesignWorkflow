/**
 * WgIter4Space — "Apesanteur" (White Gallery template)
 * Iteration 4: Astronauts/gravity, 2 scenes, 144 frames @ 24fps
 * Transcription: "Les astronautes grandissent de 5 centimètres dans l'espace.
 *   Sans gravité, les disques vertébraux se dilatent. Sur Terre, tu te comprimes."
 *
 * CUMULATIVE IMPROVEMENTS (iter1-3):
 * - AnimText for reliable secondary text visibility
 * - Large AI images with "filling 80%+" prompts
 * - Secondary objects per scene (Earth secondary)
 * - No starburst-text overlap
 * - Heroes in DIFFERENT QUADRANTS: S1=center-left, S2=bottom-right
 * - Better vertical fill with multiple lower decorations
 * - Layout D (Full-Width Statement) for S1, Layout E (Asymmetric Wrap) for S2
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
// SCENE 1 — "5 CM" (0-72) — Layout D: text upper, hero CENTER-LEFT
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [30, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "c1");
  // Hero astronaut — center-left (different quadrant from iter3)
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.11) * 6;
  // Secondary Earth — top-right, 180px
  const secP = sp(fl, 16, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 8, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SPACE" f={fl} s="g1" fs={300} x={-20} y={140} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={100} y={100} w={820} h={780} op={gridOp} />
        <LightBeam angle={132} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Starburst right edge — not near text */}
        <Star color={NAVY} size={800} x={700} y={-200} />
        <DecArc frame={fl} delay={8} d="M0,200 Q250,0 500,100 Q480,300 350,380" x={80} y={650} />
        {/* Hero astronaut — CENTER-LEFT (x=80, y=500) — different from iter3 top-right */}
        <div style={{ position: "absolute", left: 80, top: 500, transform: `scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/astronaut-helmet.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary Earth — top-right corner, 180px */}
        <div style={{ position: "absolute", left: 780, top: 160, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/earth-small.png")} width={200} height={200} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text upper-right area (y=280-550) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="dans l'espace" delay={2} fontSize={56} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 480, top: 300 }} />
        <div style={{ position: "absolute", left: 480, top: 380 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="5 CM" delay={8} charGap={3} fontSize={150} fontWeight={900} fontFamily={playfair} color={GOLD} from="scale" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` }} />
          </ChromaticAberration>
        </div>
        <AnimText text="de plus" delay={14} fontSize={74} fontWeight={700} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 500, top: 560 }} />
        <LowerDeco frame={fl} delay={20} color={GOLD} x={480} y={1500} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "COMPRIMES" (68-144) — Layout A: hero BOTTOM-RIGHT, text top-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [-25, 0]);
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const cam = useCam(frame, "c2");
  // Hero spine — slide from bottom-right
  const heroP = sp(fl, 4, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [600, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  // Secondary Earth smaller — center area
  const secP = sp(fl, 18, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.75], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur}px)`, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="TERRE" f={fl} s="g2" fs={280} x={40} y={280} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={160} y={180} w={750} h={720} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Dark starburst top-left — not near bottom text */}
        <Star color={TX} size={780} x={-300} y={-200} />
        <DecArc frame={fl} delay={8} d="M500,100 Q300,0 100,200 Q50,350 120,380" x={400} y={550} />
        {/* Hero spine — BOTTOM-RIGHT (different quadrant from S1 center-left) */}
        <div style={{ position: "absolute", left: 500, top: 1000, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/spine-vertebrae.png")} width={500} height={500} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary Earth — center, small */}
        <div style={{ position: "absolute", left: 180, top: 800, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/earth-small.png")} width={160} height={160} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text top-left (y=350-700) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="sur Terre" delay={4} fontSize={56} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 180, top: 380 }} />
        <div style={{ position: "absolute", left: 180, top: 460 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: playfair, fontSize: 120, fontWeight: 900, color: colorFlash < 1 ? TX : NAVY, textShadow: colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none", letterSpacing: -1 }}>COMPRIMES</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="sans gravité" delay={16} fontSize={72} fontWeight={700} fontFamily={playfairIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 200, top: 620 }} />
        <LowerDeco frame={fl} delay={22} color={NAVY} x={180} y={1500} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter4Space: React.FC = () => {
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
