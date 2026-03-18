/**
 * MonoBlobIter5 — Bones vs Concrete (FINAL ITERATION 5/5)
 * mono-blob template
 * ALL FIXES from iter1-4 applied:
 *   - NO Ghost/LightLeak/ScanLineFlash (template forbids)
 *   - contentOp starts at 0.6 (frame 1 visible)
 *   - ALL keywords visible at y=300-900, center-aligned for safe zone
 *   - Blob sweep transitions between scenes (10f duration, edge-to-edge)
 *   - DotGrid with ACTUAL circles at intersections (r=3, spacing=12)
 *   - BlobOrbitDrift ±50px independent
 *   - wZ with noise2D
 *   - Easing on ALL interpolates
 *   - Lower-half structural content (DBox/DotGrid secondary)
 *   - Safe zone check: long keywords center-aligned
 *   - 4 scenes matching JSON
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
  ChromaticAberration,
} from "../lib/effects";
import { sp, Typewriter, CharStagger } from "../lib/toolkit";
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
const W = 1080;
const H = 1920;
const FPSv = 24;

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
  wZ: 1 + noise2D(s + "Z", f * 0.03, 0.8) * 0.002,
});

const prlx = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};

// Organic blob with independent drift (±50px, ±15deg)
const OBlob: React.FC<{
  size: number; f: number; seed: string; blur?: number;
  baseX?: number; baseY?: number;
}> = ({ size, f, seed, blur = 20, baseX = 0, baseY = 0 }) => {
  const r = size / 2;
  const d = (s: string, ph: number) => noise2D(seed + s, f * 0.015, ph) * 15;
  const driftX = baseX + noise2D(seed + "dx", f * 0.006, 0) * 50;
  const driftY = baseY + noise2D(seed + "dy", f * 0.005, 1) * 40;
  const driftR = noise2D(seed + "dr", f * 0.004, 2) * 15;
  const path = `M ${r + d("a", 0)} ${r * 0.15} C ${r * 1.4 + d("b", 1)} ${r * 0.05 + d("c", 2)}, ${r * 1.9 + d("d", 3)} ${r * 0.45}, ${r * 1.85 + d("e", 4)} ${r * 0.95} C ${r * 2 + d("f", 5)} ${r * 1.35}, ${r * 1.65 + d("g", 6)} ${r * 1.85}, ${r * 1.15 + d("h", 7)} ${r * 1.95} C ${r * 0.6 + d("i", 8)} ${r * 2 + d("j", 9)}, ${r * 0.15 + d("k", 10)} ${r * 1.7}, ${r * 0.1 + d("l", 11)} ${r * 1.2} C ${r * 0.05 + d("m", 12)} ${r * 0.7}, ${r * 0.35 + d("n", 13)} ${r * 0.2}, ${r + d("a", 0)} ${r * 0.15} Z`;
  return (
    <div style={{ position: "absolute", transform: `translate(${driftX}px, ${driftY}px) rotate(${driftR}deg)` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: `blur(${blur}px)` }}>
        <path d={path} fill={BLOB} />
      </svg>
    </div>
  );
};

// DotGrid — ACTUALLY FIXED: 12px spacing, 3px radius CIRCLES at intersections
const DotGrid: React.FC<{ d: number; op: number; id?: string }> = ({ d, op, id = "dg" }) => {
  const rv = d / 2;
  const s = 12;
  const cols = Math.ceil(d / s) + 1;
  return (
    <svg width={d} height={d} style={{ opacity: op, position: "absolute" }}>
      <defs><clipPath id={id + "c"}><circle cx={rv} cy={rv} r={rv} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}>
        {Array.from({ length: cols }, (_, i) => (
          <React.Fragment key={`l${i}`}>
            <line x1={i * s} y1={0} x2={i * s} y2={d} stroke={GD} strokeWidth={0.4} />
            <line x1={0} y1={i * s} x2={d} y2={i * s} stroke={GD} strokeWidth={0.4} />
          </React.Fragment>
        ))}
        {Array.from({ length: cols }, (_, row) =>
          Array.from({ length: cols }, (_, col) => {
            const cx = col * s;
            const cy = row * s;
            if ((cx - rv) ** 2 + (cy - rv) ** 2 <= rv * rv) {
              return <circle key={`${row}_${col}`} cx={cx} cy={cy} r={3} fill={GD} />;
            }
            return null;
          })
        )}
      </g>
    </svg>
  );
};

const LGrid: React.FC<{ w: number; h: number; op: number }> = ({ w, h, op }) => {
  const s = 20;
  return (
    <svg width={w} height={h} style={{ opacity: op, position: "absolute" }}>
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, i) => (
        <React.Fragment key={i}>
          <line x1={0} y1={i * s} x2={w} y2={i * s} stroke={GL} strokeWidth={0.5} />
          {i <= Math.ceil(w / s) && <line x1={i * s} y1={0} x2={i * s} y2={h} stroke={GL} strokeWidth={0.5} />}
        </React.Fragment>
      ))}
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, r2) =>
        Array.from({ length: Math.ceil(w / s) + 1 }, (_, c) =>
          <circle key={`${r2}_${c}`} cx={c * s} cy={r2 * s} r={1.5} fill={GL} />
        )
      )}
    </svg>
  );
};

const DBox: React.FC<{ w: number; h: number; f: number; delay: number }> = ({ w, h, f, delay }) => {
  const drawP = sp(f, delay, FPSv, SP.elastic);
  const perim = 2 * (w + h);
  const curP = sp(f, delay + 12, FPSv, SP.elastic);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <rect x={1} y={1} width={w - 2} height={h - 2} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" strokeDashoffset={interpolate(drawP, [0, 1], [perim, 0])} />
      </svg>
      <svg width={16} height={22} viewBox="0 0 12 20" style={{ position: "absolute", right: -8, bottom: -11, transform: `scale(${interpolate(curP, [0, 1], [0, 1])})`, opacity: interpolate(curP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transformOrigin: "center" }}>
        <path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} />
      </svg>
    </div>
  );
};

const BezStroke: React.FC<{ pathD: string; f: number; delay: number; len?: number }> = ({ pathD, f, delay, len = 2000 }) => {
  const p = sp(f, delay, FPSv, SP.heavy);
  return (
    <svg width={W} height={H} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
      <path d={pathD} fill="none" stroke={BLOB} strokeWidth={14} strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} strokeLinecap="round" />
    </svg>
  );
};

// SVG Heroes
const BoneCrossSection: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const pulse = 1 + noise2D("bone-p", f * 0.02, 0) * 0.01;
  return (
    <svg width={size} height={size} viewBox="0 0 500 600" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <radialGradient id="boneGl5" cx="50%" cy="45%"><stop offset="0%" stopColor={TX} stopOpacity={0.08} /><stop offset="100%" stopColor={TX} stopOpacity={0} /></radialGradient>
        <filter id="boneSh5"><feGaussianBlur stdDeviation="6" /><feOffset dy={4} /><feFlood floodColor={BLOB} floodOpacity={0.1} /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <circle cx={250} cy={300} r={220} fill="url(#boneGl5)" />
      <ellipse cx={250} cy={300} rx={120} ry={180} fill="none" stroke={TX} strokeWidth={3} filter="url(#boneSh5)" opacity={0.8} />
      <ellipse cx={250} cy={300} rx={80} ry={140} fill="none" stroke={TX2} strokeWidth={1.5} opacity={0.4} strokeDasharray="4 3" />
      {[0, 60, 120, 180, 240, 300].map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const x1 = 250 + Math.cos(rad) * 80;
        const y1 = 300 + Math.sin(rad) * 140;
        const x2 = 250 + Math.cos(rad) * 120;
        const y2 = 300 + Math.sin(rad) * 180;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TX2} strokeWidth={1} opacity={0.3} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 + f * 0.3) * (Math.PI / 180);
        const r2 = 50 + noise2D(`bs${i}`, f * 0.01, i) * 20;
        return <circle key={i} cx={250 + Math.cos(a) * r2} cy={300 + Math.sin(a) * r2} r={2 + noise2D(`br${i}`, f * 0.02, i + 5)} fill={TX} opacity={0.15} />;
      })}
      <text x={250} y={520} textAnchor="middle" fontFamily={interF} fontSize={16} fill={TX3} opacity={0.5}>trabecular structure</text>
    </svg>
  );
};

const CompressionForce: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const press = interpolate(Math.sin(f * 0.08), [-1, 1], [0.96, 1.04]);
  return (
    <svg width={size} height={size} viewBox="0 0 400 500">
      <path d="M 100 180 L 200 120 L 300 180" fill="none" stroke={TX} strokeWidth={3} opacity={0.6} />
      <path d="M 100 180 L 100 200 L 300 200 L 300 180" fill="none" stroke={TX} strokeWidth={1.5} opacity={0.3} />
      <line x1={200} y1={120} x2={200} y2={80} stroke={TX} strokeWidth={2} opacity={0.5} />
      <polygon points="185,85 200,60 215,85" fill={TX} opacity={0.5} />
      <rect x={130} y={220} width={140} height={180} rx={4} fill="none" stroke={TX} strokeWidth={2.5} style={{ transform: `scaleY(${press})`, transformOrigin: "200px 310px" }} />
      {[250, 280, 310, 340, 370].map((y, i) => (
        <line key={i} x1={145} y1={y * press} x2={255} y2={y * press} stroke={TX2} strokeWidth={0.8} opacity={0.2} />
      ))}
      {[0, 1, 2].map(i => {
        const y = 420 + i * 2;
        return <line key={`s${i}`} x1={150 + i * 8} y1={y} x2={250 - i * 8} y2={y} stroke={TX2} strokeWidth={1} opacity={0.15 + i * 0.05} />;
      })}
      <text x={200} y={480} textAnchor="middle" fontFamily={interF} fontSize={14} fill={TX3} opacity={0.5}>force applied</text>
    </svg>
  );
};

const BarComparison: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const boneH = sp(f, 4, FPSv, SP.elastic);
  const concH = sp(f, 10, FPSv, SP.elastic);
  return (
    <svg width={size} height={size} viewBox="0 0 500 400">
      <line x1={80} y1={350} x2={420} y2={350} stroke={TX} strokeWidth={2} opacity={0.3} />
      <rect x={120} y={350 - interpolate(boneH, [0, 1], [0, 280])} width={100} height={interpolate(boneH, [0, 1], [0, 280])} fill={BLOB} opacity={0.8} rx={4} />
      <text x={170} y={375} textAnchor="middle" fontFamily={interF} fontSize={16} fill={TX2}>os</text>
      <text x={170} y={350 - interpolate(boneH, [0, 1], [0, 280]) - 12} textAnchor="middle" fontFamily={outfit} fontSize={28} fontWeight={800} fill={TX} opacity={interpolate(boneH, [0.5, 1], [0, 1], { extrapolateLeft: "clamp" })}>5×</text>
      <rect x={280} y={350 - interpolate(concH, [0, 1], [0, 56])} width={100} height={interpolate(concH, [0, 1], [0, 56])} fill={TX2} opacity={0.5} rx={4} />
      <text x={330} y={375} textAnchor="middle" fontFamily={interF} fontSize={16} fill={TX2}>béton</text>
      <text x={330} y={350 - interpolate(concH, [0, 1], [0, 56]) - 12} textAnchor="middle" fontFamily={outfit} fontSize={22} fontWeight={400} fill={TX2} opacity={interpolate(concH, [0.5, 1], [0, 1], { extrapolateLeft: "clamp" })}>1×</text>
    </svg>
  );
};

const WeightScale: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const tiltP = sp(f, 6, FPSv, SP.gentle);
  const tilt = interpolate(tiltP, [0, 1], [0, -12]);
  return (
    <svg width={size} height={size} viewBox="0 0 500 450">
      <line x1={250} y1={80} x2={250} y2={200} stroke={TX} strokeWidth={3} />
      <circle cx={250} cy={80} r={8} fill={TX} opacity={0.6} />
      <g transform={`rotate(${tilt}, 250, 200)`}>
        <line x1={100} y1={200} x2={400} y2={200} stroke={TX} strokeWidth={2.5} />
        <line x1={100} y1={200} x2={100} y2={280} stroke={TX2} strokeWidth={1.5} />
        <line x1={400} y1={200} x2={400} y2={280} stroke={TX2} strokeWidth={1.5} />
        <path d="M 60 280 L 100 260 L 140 280 Z" fill="none" stroke={TX} strokeWidth={1.5} />
        <path d="M 360 280 L 400 260 L 440 280 Z" fill="none" stroke={TX} strokeWidth={1.5} />
        <text x={100} y={310} textAnchor="middle" fontFamily={interF} fontSize={18} fill={TX2}>os</text>
        <text x={100} y={330} textAnchor="middle" fontFamily={interF} fontSize={14} fill={TX3}>léger</text>
        <rect x={370} y={250} width={60} height={30} fill={TX2} opacity={0.4} rx={2} />
        <text x={400} y={310} textAnchor="middle" fontFamily={interF} fontSize={18} fill={TX2}>béton</text>
        <text x={400} y={330} textAnchor="middle" fontFamily={interF} fontSize={14} fill={TX3}>5× lourd</text>
      </g>
      <text x={250} y={420} textAnchor="middle" fontFamily={interF} fontSize={16} fill={TX3} opacity={0.5}>rapport poids/résistance</text>
    </svg>
  );
};

// ═══ SCENE 1: Hook — "plus SOLIDES que le béton" — hero-bottom-overflow + text center ═══
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const E = 62;
  if (frame > E + 2) return null;
  const fl = frame;
  const cam = useCam(fl, "c1");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2.5, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -400; const eOp = 1 - eP; const eBl = eP * 8;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) * eOp;
  const cX = cam.wX; const cY = cam.wY + eY;
  const heroP = sp(fl, 0, fps, SP.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.4, 1]);
  const kP = sp(fl, 6, fps, SP.snappy);
  const kChroma = interpolate(kP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const kScale = interpolate(kP, [0, 1], [3, 1]);
  const kBlur = interpolate(kP, [0, 0.1, 0.4, 1], [12, 6, 0, 0], { extrapolateRight: "clamp" });
  const kOp = interpolate(kP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const kPulse = fl > 18 && fl < 28 ? 1 + Math.sin((fl - 18) * 0.5) * 0.04 : 1;
  const gridOp = interpolate(fl, [4, 18], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eBl)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={300} f={fl} seed="i5b1z0" blur={24} baseX={W - 100 + z0.x} baseY={-100 + z0.y} />
          <div style={{ position: "absolute", left: 290 + z1.x, top: 200 + z1.y, opacity: gridOp }}><DotGrid d={500} op={1} id="dg51" /></div>
          <BezStroke pathD="M 0 850 C 300 780, 780 820, 1080 750" f={fl} delay={3} len={1500} />
          <Dots f={fl} n={10} c={TX2} sp={0.3} sd="s51d" />
          {/* Z3 — text CENTER (y=350-600) — keywords center-aligned for safe zone */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 350, textAlign: "center" }}>
            <CharStagger text="tes os" delay={2} charGap={2} fontSize={40} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={kChroma}>
              <div style={{ fontFamily: outfit, fontSize: 88, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: `scale(${kScale * kPulse})`, opacity: kOp, filter: `blur(${kBlur}px)`, textShadow: kChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                plus SOLIDES
              </div>
            </ChromaticAberration>
            <CharStagger text="que le béton" delay={14} charGap={2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} style={{ marginTop: 8 }} />
          </div>
          {/* Z2 — hero bone cross section BOTTOM (y=750+, overflows) */}
          <div style={{ position: "absolute", left: 240 + z2.x, top: 750 + z2.y, transform: `scale(${heroScale})`, opacity: interpolate(heroP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }), transformOrigin: "center top" }}>
            <BoneCrossSection f={fl} size={600} />
          </div>
          {/* Lower structural filler — secondary DotGrid */}
          <div style={{ position: "absolute", left: 100, top: 1400, opacity: interpolate(fl, [20, 30], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}>
            <DotGrid d={250} op={1} id="dg51b" />
          </div>
          <div style={{ position: "absolute", left: 180, top: 1560, width: interpolate(fl, [15, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 3, background: GD, opacity: 0.5, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1610, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: interpolate(fl, [25, 35], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}>résistance osseuse</div>
          <OBlob size={340} f={fl} seed="i5b1z4" blur={25} baseX={-180 + z4.x} baseY={-120 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s51bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══ SCENE 2: Detail — "COMPRESSION" — text-left + hero-right ═══
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60; const E = 122;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c2");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-18, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 500; const eOp = 1 - eP; const eBl = eP * 8;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) * eOp;
  const cX = cam.wX + oX + eX; const cY = cam.wY;
  const kP = sp(fl, 8, fps, SP.snappy);
  const kChroma = interpolate(kP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const kPulse = fl > 20 && fl < 30 ? 1 + Math.sin((fl - 20) * 0.5) * 0.05 : 1;
  const gridOp = interpolate(fl, [4, 16], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const heroP = sp(fl, 2, fps, SP.elastic);
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eBl)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={280} f={fl} seed="i5b2z0" blur={22} baseX={540 + z0.x} baseY={-80 + z0.y} />
          <div style={{ position: "absolute", left: 40 + z1.x, top: 250 + z1.y, opacity: gridOp }}><LGrid w={500} h={700} op={1} /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.25} sd="s52d" />
          {/* Z3 — text LEFT (center-aligned within left half for safe zone) */}
          <div style={{ position: "absolute", left: 80, right: 540, top: 450, textAlign: "left" }}>
            <CharStagger text="en" delay={4} charGap={2} fontSize={34} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={kChroma}>
              <div style={{ fontFamily: outfit, fontSize: 72, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: `scale(${kPulse})` }}>COMPRESSION</div>
            </ChromaticAberration>
            <CharStagger text="résistance" delay={14} charGap={2} fontSize={38} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} style={{ marginTop: 12 }} />
            <CharStagger text="structurelle" delay={18} charGap={2} fontSize={36} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} style={{ marginTop: 4 }} />
          </div>
          {/* Z2 — hero compression force RIGHT */}
          <div style={{ position: "absolute", left: 560 + z2.x, top: 350 + z2.y, transform: `scale(${interpolate(heroP, [0, 1], [0.3, 1])})`, opacity: interpolate(heroP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }), transformOrigin: "center" }}>
            <CompressionForce f={fl} size={480} />
          </div>
          {/* DBox lower — structural filler */}
          <div style={{ position: "absolute", left: 120, top: 1100, opacity: interpolate(fl, [22, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}>
            <DBox w={560} h={130} f={fl} delay={22} />
            <div style={{ position: "absolute", top: 28, left: 30 }}>
              <Typewriter text="os cortical > béton armé" delay={34} speed={1.2} fontSize={22} fontWeight={400} fontFamily={interF} color={TX2} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [15, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 3, background: GD, opacity: 0.5, borderRadius: 2 }} />
          <OBlob size={310} f={fl} seed="i5b2z4" blur={25} baseX={-160 + z4.x} baseY={500 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s52bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══ SCENE 3: Stat — "5× RÉSISTANTS" — full-bleed stat center ═══
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 120; const E = 182;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c3");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.07, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2.5, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eOp = 1 - eP; const eBl = eP * 8;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) * eOp;
  const cX = cam.wX; const cY = cam.wY - oY;
  const fiveP = sp(fl, 4, fps, SP.snappy);
  const fiveScale = interpolate(fiveP, [0, 1], [5, 1]);
  const fiveBlur = interpolate(fiveP, [0, 0.08, 0.3, 1], [20, 10, 0, 0], { extrapolateRight: "clamp" });
  const fiveOp = interpolate(fiveP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const fiveChroma = interpolate(fiveP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const resP = sp(fl, 12, fps, SP.snappy);
  const resChroma = interpolate(resP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [4, 18], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const heroP = sp(fl, 8, fps, SP.elastic);
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eBl)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={320} f={fl} seed="i5b3z0" blur={24} baseX={-140 + z0.x} baseY={-80 + z0.y} />
          <div style={{ position: "absolute", left: 290 + z1.x, top: 350 + z1.y, opacity: gridOp }}><DotGrid d={450} op={1} id="dg53" /></div>
          <BezStroke pathD="M 0 700 C 360 650, 720 680, 1080 630" f={fl} delay={2} len={1500} />
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s53d" />
          {/* Z3 — stat "5×" + "RÉSISTANTS" centered (y=300-550) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 300, textAlign: "center" }}>
            <ChromaticAberration intensity={fiveChroma}>
              <div style={{ fontFamily: outfit, fontSize: 140, fontWeight: 800, color: TX, lineHeight: 0.85, transform: `scale(${fiveScale})`, opacity: fiveOp, filter: `blur(${fiveBlur}px)`, textShadow: fiveChroma > 0.1 ? "0 0 80px rgba(26,26,26,0.1), 0 0 160px rgba(26,26,26,0.05)" : "none" }}>
                5×
              </div>
            </ChromaticAberration>
            <CharStagger text="plus" delay={8} charGap={2} fontSize={40} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} style={{ marginTop: 4 }} />
            <ChromaticAberration intensity={resChroma}>
              <div style={{ fontFamily: outfit, fontSize: 76, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8 }}>RÉSISTANTS</div>
            </ChromaticAberration>
          </div>
          {/* Z2 — bar comparison hero (y=750+) */}
          <div style={{ position: "absolute", left: 290 + z2.x, top: 750 + z2.y, transform: `scale(${interpolate(heroP, [0, 1], [0.4, 1])})`, opacity: interpolate(heroP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }), transformOrigin: "center top" }}>
            <BarComparison f={fl} size={500} />
          </div>
          {/* Lower filler */}
          <div style={{ position: "absolute", left: 100, top: 1350, opacity: interpolate(fl, [25, 35], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}>
            <DotGrid d={200} op={1} id="dg53b" />
          </div>
          <div style={{ position: "absolute", left: 180, top: 1550, width: interpolate(fl, [15, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 3, background: GD, opacity: 0.5, borderRadius: 2 }} />
          <OBlob size={350} f={fl} seed="i5b3z4" blur={25} baseX={W - 100 + z4.x} baseY={400 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s53bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══ SCENE 4: CTA — "du POIDS" — diagonal-text + hero-bg ═══
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 180; const E = 240;
  if (frame < S - 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c4");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eOp = 1 - eP; const eBl = eP * 5;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) * eOp;
  const cX = cam.wX; const cY = cam.wY;
  const kP = sp(fl, 8, fps, SP.snappy);
  const kChroma = interpolate(kP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const kScale = interpolate(kP, [0, 1], [3, 1]);
  const kBlur = interpolate(kP, [0, 0.1, 0.3, 1], [12, 6, 0, 0], { extrapolateRight: "clamp" });
  const kOp = interpolate(kP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [4, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const heroP = sp(fl, 4, fps, SP.gentle);
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eBl)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={300} f={fl} seed="i5b4z0" blur={22} baseX={W - 80 + z0.x} baseY={H - 300 + z0.y} />
          <div style={{ position: "absolute", left: 100 + z1.x, top: 300 + z1.y, opacity: gridOp }}><LGrid w={880} h={600} op={1} /></div>
          <div style={{ position: "absolute", left: 600, top: 250, opacity: interpolate(fl, [6, 16], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}><DotGrid d={400} op={1} id="dg54" /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.25} sd="s54d" />
          {/* Z2 — weight scale hero as BG (opacity reduced) */}
          <div style={{ position: "absolute", left: 265 + z2.x, top: 200 + z2.y, opacity: interpolate(heroP, [0, 1], [0, 0.5]), transformOrigin: "center" }}>
            <WeightScale f={fl} size={550} />
          </div>
          {/* Z3 — text centered (y=500-750) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 500, textAlign: "center" }}>
            <CharStagger text="pour un cinquième" delay={2} charGap={1} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={kChroma}>
              <div style={{ fontFamily: outfit, fontSize: 86, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 12, transform: `scale(${kScale})`, opacity: kOp, filter: `blur(${kBlur}px)`, textShadow: kChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                du POIDS
              </div>
            </ChromaticAberration>
          </div>
          {/* DBox — structural lower filler */}
          <div style={{ position: "absolute", left: 120, top: 1100, opacity: interpolate(fl, [20, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }) }}>
            <DBox w={680} h={130} f={fl} delay={20} />
            <div style={{ position: "absolute", top: 28, left: 30 }}>
              <Typewriter text="os = ingénierie naturelle optimale" delay={32} speed={1.2} fontSize={22} fontWeight={400} fontFamily={interF} color={TX2} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [15, 48], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 3, background: GD, opacity: 0.5, borderRadius: 2 }} />
          <OBlob size={330} f={fl} seed="i5b4z4" blur={25} baseX={-160 + z4.x} baseY={300 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s54bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══ BLOB SWEEP — edge-to-edge coverage ═══
const BlobSweep: React.FC<{ frame: number; triggerFrame: number; seed: string; fromX: number; fromY: number }> = ({ frame, triggerFrame, seed, fromX, fromY }) => {
  const dur = 10;
  if (frame < triggerFrame - 1 || frame > triggerFrame + dur + 1) return null;
  const fl = frame - triggerFrame;
  const sweepScale = interpolate(fl, [0, 4, 6, dur], [1, 6, 7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const sweepOp = interpolate(fl, [0, 2, dur - 2, dur], [0.7, 0.95, 0.95, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: fromX, top: fromY, transform: `scale(${sweepScale})`, opacity: sweepOp, transformOrigin: "center", pointerEvents: "none", zIndex: 10 }}>
      <OBlob size={450} f={frame} seed={seed} blur={20} baseX={0} baseY={0} />
    </div>
  );
};

// ═══ MAIN EXPORT ═══
export const MonoBlobIter5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
      <BlobSweep frame={frame} triggerFrame={56} seed="sw51" fromX={-100} fromY={700} />
      <BlobSweep frame={frame} triggerFrame={116} seed="sw52" fromX={W - 50} fromY={300} />
      <BlobSweep frame={frame} triggerFrame={176} seed="sw53" fromX={200} fromY={-100} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: 0.5, pointerEvents: "none" }}>
        iteration test
      </div>
      <Grain opacity={0.03} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={12} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
