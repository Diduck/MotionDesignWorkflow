/**
 * MonoBlobIter2 — 432 Hz Music Synchronizes Brain Waves
 * mono-blob template - iteration 2/5
 * ITER1 FIXES: scenes cover full 240f, hero SVG 500-700px, frame1 visible,
 *   varied layouts (center/left-right/top-bottom), varied entries
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Dots, Bokeh,
  ChromaticAberration, Ghost, LightLeak, ScanLineFlash,
} from "../lib/effects";
import { sp, Typewriter, CharStagger, SplitReveal } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: outfit } = loadOutfit("normal", {
  weights: ["300", "400", "800"], subsets: ["latin"],
});
const { fontFamily: interF } = loadInter("normal", {
  weights: ["400"], subsets: ["latin"],
});

const BG = "#f2f2f2";
const TX = "#1a1a1a";
const TX2 = "#888888";
const TX3 = "#b0b0b0";
const BLOB = "#0a0a0a";
const GD = "#c8c8c8";
const GL = "#e0e0e0";
const FPSv = 24;
const W = 1080;
const H = 1920;

const SP: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
  camOpen: { mass: 0.8, damping: 18, stiffness: 120 },
};

const useCam = (f: number, s: string) => ({
  wX: noise2D(s + "X", f * 0.012, 0) * 3,
  wY: noise2D(s + "Y", f * 0.01, 0.5) * 2,
  wR: noise2D(s + "R", f * 0.008, 0.2) * 0.15,
  wZ: 1 + Math.sin(f * 0.05) * 0.002,
});

const prlx = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};

const OBlob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({ size, f, seed, blur = 20 }) => {
  const d1 = noise2D(seed + "a", f * 0.015, 0) * 15;
  const d2 = noise2D(seed + "b", f * 0.012, 1) * 12;
  const d3 = noise2D(seed + "c", f * 0.018, 2) * 18;
  const d4 = noise2D(seed + "d", f * 0.014, 3) * 14;
  const r = size / 2;
  const path = "M " + (r + d1) + " " + (r * 0.15) + " C " + (r * 1.4 + d2) + " " + (r * 0.05 + d4) + ", " + (r * 1.9 + d3) + " " + (r * 0.45) + ", " + (r * 1.85 + d1) + " " + (r * 0.95) + " C " + (r * 2 + d4) + " " + (r * 1.35) + ", " + (r * 1.65 + d2) + " " + (r * 1.85 + d3) + ", " + (r * 1.15 + d1) + " " + (r * 1.95) + " C " + (r * 0.6 + d3) + " " + (r * 2 + d2) + ", " + (r * 0.15 + d4) + " " + (r * 1.7) + ", " + (r * 0.1 + d2) + " " + (r * 1.2) + " C " + (r * 0.05 + d1) + " " + (r * 0.7 + d3) + ", " + (r * 0.35 + d4) + " " + (r * 0.2) + ", " + (r + d1) + " " + (r * 0.15) + " Z";
  return (<svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ filter: "blur(" + blur + "px)" }}><path d={path} fill={BLOB} /></svg>);
};

const DotGrid: React.FC<{ d: number; op: number; id?: string }> = ({ d, op, id = "dg" }) => {
  const r = d / 2; const s2 = 40;
  return (
    <svg width={d} height={d} style={{ opacity: op, position: "absolute" }}>
      <defs><clipPath id={id + "c"}><circle cx={r} cy={r} r={r} /></clipPath></defs>
      <g clipPath={"url(#" + id + "c)"}>
        {Array.from({ length: Math.ceil(d / s2) + 1 }, (_, i) => (<React.Fragment key={i}><line x1={i * s2} y1={0} x2={i * s2} y2={d} stroke={GD} strokeWidth={0.5} /><line x1={0} y1={i * s2} x2={d} y2={i * s2} stroke={GD} strokeWidth={0.5} /></React.Fragment>))}
        {Array.from({ length: Math.ceil(d / s2) + 1 }, (_, row) => Array.from({ length: Math.ceil(d / s2) + 1 }, (_, col) => { const cx = col * s2; const cy = row * s2; if ((cx - r) ** 2 + (cy - r) ** 2 <= r * r) return <circle key={row + "_" + col} cx={cx} cy={cy} r={1.5} fill={GD} />; return null; }))}
      </g>
    </svg>
  );
};

const LGrid: React.FC<{ w: number; h: number; op: number }> = ({ w, h, op }) => {
  const s = 40;
  return (
    <svg width={w} height={h} style={{ opacity: op, position: "absolute" }}>
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, i) => (<React.Fragment key={i}><line x1={0} y1={i * s} x2={w} y2={i * s} stroke={GL} strokeWidth={0.5} />{i <= Math.ceil(w / s) && <line x1={i * s} y1={0} x2={i * s} y2={h} stroke={GL} strokeWidth={0.5} />}</React.Fragment>))}
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, r) => Array.from({ length: Math.ceil(w / s) + 1 }, (_, c) => <circle key={r + "_" + c} cx={c * s} cy={r * s} r={1.5} fill={GL} />))}
    </svg>
  );
};

const DBox: React.FC<{ w: number; h: number; f: number; delay: number }> = ({ w, h, f, delay }) => {
  const drawP = sp(f, delay, FPSv, SP.elastic);
  const perim = 2 * (w + h);
  const curP = sp(f, delay + 12, FPSv, SP.elastic);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute" }}><rect x={1} y={1} width={w - 2} height={h - 2} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" strokeDashoffset={interpolate(drawP, [0, 1], [perim, 0])} /></svg>
      <svg width={16} height={22} viewBox="0 0 12 20" style={{ position: "absolute", right: -8, bottom: -11, transform: "scale(" + interpolate(curP, [0, 1], [0, 1]) + ")", opacity: interpolate(curP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transformOrigin: "center" }}><path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} /></svg>
    </div>
  );
};

const BezStroke: React.FC<{ pathD: string; f: number; delay: number; len?: number }> = ({ pathD, f, delay, len = 2000 }) => {
  const p = sp(f, delay, FPSv, SP.heavy);
  return (<svg width={W} height={H} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}><path d={pathD} fill="none" stroke={BLOB} strokeWidth={14} strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} strokeLinecap="round" /></svg>);
};

const SoundWaves: React.FC<{ f: number; w: number; h: number }> = ({ f, w, h }) => {
  const mid = h / 2;
  const wave = (amp: number, freq: number, phase: number, sw: number, op: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= w; x += 4) { pts.push(x + "," + (mid + Math.sin((x / w) * Math.PI * freq + f * 0.04 + phase) * amp)); }
    return <polyline key={freq + "-" + phase} points={pts.join(" ")} fill="none" stroke={BLOB} strokeWidth={sw} opacity={op} strokeLinecap="round" />;
  };
  return (<svg width={w} height={h} viewBox={"0 0 " + w + " " + h}>{wave(120, 2.5, 0, 4, 0.9)}{wave(80, 4, 1.2, 2.5, 0.5)}{wave(50, 6.5, 2.5, 1.5, 0.25)}<line x1={w / 2} y1={mid - 150} x2={w / 2} y2={mid + 150} stroke={TX2} strokeWidth={1} strokeDasharray="4 4" opacity={0.3} /></svg>);
};

const MusicNotes: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const notes = [{ x: 80, y: 120, t: "q", d: 0 }, { x: 220, y: 80, t: "e", d: 4 }, { x: 350, y: 160, t: "q", d: 8 }, { x: 160, y: 280, t: "tc", d: 12 }, { x: 320, y: 320, t: "e", d: 6 }, { x: 420, y: 220, t: "q", d: 10 }];
  return (
    <svg width={size} height={size} viewBox="0 0 500 400">
      {notes.map((n, i) => {
        const dx = noise2D("mnx" + i, f * 0.008 + i * 0.5, 0) * 6;
        const dy = noise2D("mny" + i, f * 0.008, i * 0.5) * 6;
        const np = sp(f, n.d, FPSv, SP.snappy);
        const sc = interpolate(np, [0, 1], [0, 1]);
        const op = interpolate(np, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
        return (
          <g key={i} transform={"translate(" + (n.x + dx) + ", " + (n.y + dy) + ") scale(" + sc + ")"} opacity={op}>
            {n.t === "q" && <><ellipse cx={0} cy={0} rx={14} ry={10} fill={BLOB} transform="rotate(-20)" /><line x1={12} y1={-5} x2={12} y2={-55} stroke={BLOB} strokeWidth={3} /></>}
            {n.t === "e" && <><ellipse cx={0} cy={0} rx={12} ry={9} fill={BLOB} transform="rotate(-20)" /><line x1={10} y1={-4} x2={10} y2={-50} stroke={BLOB} strokeWidth={2.5} /><path d="M 10 -50 C 20 -45, 28 -38, 22 -30" fill="none" stroke={BLOB} strokeWidth={3} /></>}
            {n.t === "tc" && <g transform="scale(1.8)"><path d="M 0 20 C -8 10, -5 -10, 0 -20 C 5 -30, 12 -25, 8 -15 C 4 -5, -2 5, 0 15" fill="none" stroke={BLOB} strokeWidth={3} strokeLinecap="round" /><circle cx={0} cy={22} r={5} fill={BLOB} /></g>}
          </g>
        );
      })}
    </svg>
  );
};

const BrainWaves: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const pulse = 1 + Math.sin(f * 0.06) * 0.015;
  const eeg = (y: number, amp: number, freq: number, phase: number) => {
    const pts: string[] = [];
    for (let x = 60; x <= 340; x += 3) { pts.push(x + "," + (y + Math.sin((x / 100) * Math.PI * freq + f * 0.06 + phase) * amp)); }
    return pts.join(" ");
  };
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: "scale(" + pulse + ")" }}>
      <defs>
        <radialGradient id="bg-gl2" cx="50%" cy="55%" r="50%"><stop offset="0%" stopColor={TX} stopOpacity={0.06} /><stop offset="100%" stopColor={TX} stopOpacity={0} /></radialGradient>
        <filter id="brn-sh2"><feGaussianBlur stdDeviation="6" /><feOffset dx="0" dy="4" /><feFlood floodColor={BLOB} floodOpacity="0.08" /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <circle cx={200} cy={230} r={160} fill="url(#bg-gl2)" />
      <path d="M 200 140 C 240 130, 280 150, 300 190 C 320 230, 310 270, 290 290 C 270 310, 240 320, 200 320 C 160 320, 130 310, 110 290 C 90 270, 80 230, 100 190 C 120 150, 160 130, 200 140 Z" fill={BLOB} filter="url(#brn-sh2)" opacity={0.95} />
      <path d="M 200 155 C 205 200, 195 250, 200 310" fill="none" stroke={BG} strokeWidth={2} opacity={0.15} />
      <path d="M 140 200 C 160 195, 180 205, 200 200" fill="none" stroke={BG} strokeWidth={1.5} opacity={0.1} />
      <path d="M 200 200 C 220 195, 240 205, 260 200" fill="none" stroke={BG} strokeWidth={1.5} opacity={0.1} />
      <polyline points={eeg(100, 18, 3, 0)} fill="none" stroke={BLOB} strokeWidth={2.5} opacity={0.7} />
      <polyline points={eeg(70, 12, 4.5, 1.5)} fill="none" stroke={TX2} strokeWidth={1.8} opacity={0.45} />
      <polyline points={eeg(45, 8, 6, 3)} fill="none" stroke={TX2} strokeWidth={1.2} opacity={0.25} />
      {[130, 110, 90].map((rv, i) => <path key={i} d={"M " + (200 - rv) + " " + (160 - i * 15) + " A " + rv + " " + (rv * 0.6) + " 0 0 1 " + (200 + rv) + " " + (160 - i * 15)} fill="none" stroke={TX2} strokeWidth={1} opacity={0.15 - i * 0.04} strokeDasharray="6 4" />)}
      <path d="M 200 142 C 240 132, 278 150, 298 188" fill="none" stroke={TX3} strokeWidth={1.5} opacity={0.3} />
    </svg>
  );
};

// SCENE 1: Sound Waves + "432 hertz" — Layout: hero-center. Frames 0-80
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const E = 80;
  if (frame > E + 2) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [10, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -350; const eOp = 1 - eP; const eB = eP * 8;
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const skD = Math.max(0, 1 - (fl - 7) / 10);
  const skX = fl >= 7 ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= 7 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const cX = cam.wX + oX + skX; const cY = cam.wY + eY + skY;
  const gridOp = interpolate(fl, [4, 20], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leakP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t1p = sp(fl, 5, fps, SP.snappy);
  const t1chroma = interpolate(t1p, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const t1pulse = fl > 18 && fl < 30 ? 1 + Math.sin((fl - 18) * 0.5) * 0.04 : 1;
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: "translate(" + cX + "px, " + cY + "px) rotate(" + cam.wR + "deg) scale(" + (cam.wZ * oS) + ")", filter: "blur(" + Math.max(oB, eB) + "px)" }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <Ghost t="ONDES" f={fl} s="s1g" fs={300} x={600} y={300} c="rgba(26,26,26,0.025)" fontFamily={outfit} />
          <div style={{ position: "absolute", right: -200 + z0.x, bottom: -220 + z0.y }}><OBlob size={380} f={fl} seed="b1a" blur={22} /></div>
          <div style={{ position: "absolute", left: 290 + z1.x, top: 480 + z1.y, opacity: gridOp }}><DotGrid d={500} op={1} id="dg1" /></div>
          <Dots f={fl} n={10} c={TX2} sp={0.3} sd="s1d" />
          <div style={{ position: "absolute", left: z2.x, top: 450 + z2.y, opacity: interpolate(sp(fl, 0, fps, SP.snappy), [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }) }}><SoundWaves f={fl} w={W} h={700} /></div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 1150, textAlign: "center" }}>
            <ChromaticAberration intensity={t1chroma}><SplitReveal text="432" delay={5} fontSize={96} fontWeight={800} fontFamily={outfit} color={TX} axis="horizontal" distance={50} springConfig={SP.snappy} style={{ display: "inline-block", transform: "scale(" + t1pulse + ")" }} /></ChromaticAberration>
            <div style={{ marginTop: 8 }}><SplitReveal text="hertz" delay={10} fontSize={48} fontWeight={300} fontFamily={outfit} color={TX2} axis="horizontal" distance={30} springConfig={SP.snappy} /></div>
          </div>
          <div style={{ position: "absolute", left: 200, right: 200, top: 1500, height: 2, background: GD, opacity: interpolate(fl, [15, 25], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 160, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: interpolate(fl, [20, 30], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>frequence</div>
          <div style={{ position: "absolute", left: -180 + z4.x, top: -100 + z4.y, filter: "blur(3px)" }}><OBlob size={320} f={fl} seed="b1b" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s1bk" />
        </div>
      </div>
      <LightLeak progress={leakP} color={TX3} /><ScanLineFlash progress={leakP * 0.8} />
    </AbsoluteFill>
  );
};

// SCENE 2: Music Notes + "Mozart le savait" — Layout: hero-LEFT + text-RIGHT. Frames 78-160
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 78; const E = 160;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "s2");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 500; const eOp = 1 - eP; const eB = eP * 8;
  const cX = cam.wX - oX + eX; const cY = cam.wY;
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const tAp = sp(fl, 12, fps, SP.snappy);
  const tAchroma = interpolate(tAp, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const tApulse = fl > 24 && fl < 36 ? 1 + Math.sin((fl - 24) * 0.5) * 0.04 : 1;
  const gridOp = interpolate(fl, [4, 18], [0, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leakP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const skD = Math.max(0, 1 - (fl - 14) / 10);
  const skX = fl >= 14 ? Math.sin(fl * 4.2) * 3 * skD : 0;
  const skY = fl >= 14 ? Math.cos(fl * 5.5) * 2 * skD : 0;
  const z0 = prlx(0, cX + skX, cY + skY); const z1 = prlx(1, cX + skX, cY + skY);
  const z2 = prlx(2, cX + skX, cY + skY); const z4 = prlx(4, cX + skX, cY + skY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: "translate(" + (cX + skX) + "px, " + (cY + skY) + "px) rotate(" + cam.wR + "deg) scale(" + (cam.wZ * oS) + ")", filter: "blur(" + Math.max(oB, eB) + "px)" }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <Ghost t="MOZART" f={fl} s="s2g" fs={280} x={-80} y={1200} c="rgba(26,26,26,0.025)" fontFamily={outfit} r={5} />
          <div style={{ position: "absolute", left: 500 + z0.x, top: 300 + z0.y }}><LGrid w={540} h={900} op={gridOp} /></div>
          <div style={{ position: "absolute", left: z1.x, top: z1.y }}><BezStroke pathD="M 0 1500 C 300 1400, 780 1350, 1080 1450" f={fl} delay={3} len={1500} /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.25} sd="s2d" />
          <div style={{ position: "absolute", left: 40 + z2.x, top: 400 + z2.y, opacity: interpolate(sp(fl, 0, fps, SP.snappy), [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }) }}><MusicNotes f={fl} size={550} /></div>
          <div style={{ position: "absolute", left: 540, right: 80, top: 600, textAlign: "left" }}>
            <ChromaticAberration intensity={tAchroma}><div style={{ fontFamily: outfit, fontSize: 78, fontWeight: 800, color: TX, lineHeight: 0.95, transform: "scale(" + tApulse + ")", textShadow: tAchroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>Mozart</div></ChromaticAberration>
            <Typewriter text="le savait." delay={16} speed={1.2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} style={{ marginTop: 12 }} />
          </div>
          <div style={{ position: "absolute", left: 120, right: 120, top: 1450, opacity: interpolate(fl, [18, 28], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {[0, 12, 24, 36, 48].map((y) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: y, height: 1, background: GD }} />)}
          </div>
          <div style={{ position: "absolute", left: -160 + z4.x, bottom: -120 + z4.y, filter: "blur(3px)" }}><OBlob size={290} f={fl} seed="b2a" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s2bk" />
        </div>
      </div>
      <LightLeak progress={leakP} color={TX3} /><ScanLineFlash progress={leakP * 0.7} />
    </AbsoluteFill>
  );
};

// SCENE 3: Brain Waves + "la science CONFIRME" — Layout: hero-TOP + dashed box LOWER. Frames 158-240
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 158; const E = 240;
  if (frame < S - 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "s3");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.07, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-20, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eOp = 1 - eP; const eB = eP * 6;
  const cX = cam.wX; const cY = cam.wY + oY;
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const brainP = sp(fl, 0, fps, SP.elastic);
  const brainScale = interpolate(brainP, [0, 1], [0.4, 1]);
  const brainOp = interpolate(brainP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" });
  const t3p = sp(fl, 14, fps, SP.elastic);
  const t3scale = interpolate(t3p, [0, 1], [4, 1]);
  const t3op = interpolate(t3p, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t3blur = interpolate(t3p, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const t3chroma = interpolate(t3p, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const t3pulse = fl > 26 && fl < 38 ? 1 + Math.sin((fl - 26) * 0.5) * 0.05 : 1;
  const confirmeGlow = t3p > 0.5 ? "0 0 80px rgba(26,26,26,0.08), 0 0 160px rgba(26,26,26,0.04)" : "none";
  const gridOp = interpolate(fl, [4, 20], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leakP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const skD = Math.max(0, 1 - (fl - 16) / 10);
  const skX = fl >= 16 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 16 ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const z0 = prlx(0, cX + skX, cY + skY); const z1 = prlx(1, cX + skX, cY + skY);
  const z2 = prlx(2, cX + skX, cY + skY); const z4 = prlx(4, cX + skX, cY + skY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: "translate(" + (cX + skX) + "px, " + (cY + skY) + "px) rotate(" + cam.wR + "deg) scale(" + (cam.wZ * oS) + ")", filter: "blur(" + Math.max(oB, eB) + "px)" }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <Ghost t="SCIENCE" f={fl} s="s3g" fs={260} x={-40} y={1300} c="rgba(26,26,26,0.025)" fontFamily={outfit} r={-5} />
          <div style={{ position: "absolute", right: -200 + z0.x, top: -100 + z0.y }}><OBlob size={340} f={fl} seed="b3a" blur={22} /></div>
          <div style={{ position: "absolute", left: 315 + z1.x, top: 200 + z1.y, opacity: gridOp }}><DotGrid d={450} op={1} id="dg3" /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s3d" />
          <div style={{ position: "absolute", left: 240 + z2.x, top: 250 + z2.y, transform: "scale(" + brainScale + ")", opacity: brainOp, transformOrigin: "center center" }}><BrainWaves f={fl} size={600} /></div>
          <div style={{ position: "absolute", left: 200 + z2.x, top: 1000 + z2.y }}>
            <DBox w={680} h={250} f={fl} delay={10} />
            <div style={{ position: "absolute", top: 30, left: 40, right: 40 }}>
              <CharStagger text="la science" delay={8} charGap={2} fontSize={36} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
              <ChromaticAberration intensity={t3chroma}><div style={{ fontFamily: outfit, fontSize: 88, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: "scale(" + (t3scale * t3pulse) + ")", opacity: t3op, filter: "blur(" + t3blur + "px)", textShadow: confirmeGlow }}>CONFIRME</div></ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", left: 180, top: 1600, width: interpolate(fl, [20, 60], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 2, background: GD, opacity: 0.5 }} />
          <div style={{ position: "absolute", left: -140 + z4.x, top: 700 + z4.y, filter: "blur(3px)" }}><OBlob size={260} f={fl} seed="b3b" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s3bk" />
        </div>
      </div>
      <LightLeak progress={leakP} color={TX3} /><ScanLineFlash progress={leakP * 0.7} />
    </AbsoluteFill>
  );
};

export const MonoBlobIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={12} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
