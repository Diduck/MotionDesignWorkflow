/**
 * MonoBlobIter3 — UX Designer Invisibility
 * mono-blob template - iteration 3/5
 * FIXES from iter1+iter2:
 *   - NO Ghost text (template forbids)
 *   - NO LightLeak/ScanLineFlash (template forbids)
 *   - contentOp starts at 0 (no bleed-through)
 *   - keyword hero at y=500-900 (not lower-third)
 *   - 4 scenes matching JSON
 *   - global watermark
 *   - min 4 active elements per frame
 *   - no hold > 30 frames without visual evolution
 *   - varied layouts: text-right-heavy, hero-center-overlay, hero-bottom, centered-stack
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

// Camera wander — reduced for mono-blob (±3px X, ±2px Y per template)
const useCam = (f: number, s: string) => ({
  wX: noise2D(s + "X", f * 0.012, 0) * 3,
  wY: noise2D(s + "Y", f * 0.01, 0.5) * 2,
  wR: noise2D(s + "R", f * 0.008, 0.2) * 0.15,
  wZ: 1 + Math.sin(f * 0.05) * 0.002,
});

// Parallax per Z-layer
const prlx = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};

// Organic blob with noise2D modulated control points
const OBlob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({ size, f, seed, blur = 20 }) => {
  const r = size / 2;
  const d = (s: string, ph: number) => noise2D(seed + s, f * 0.015, ph) * 15;
  const path = `M ${r + d("a", 0)} ${r * 0.15} C ${r * 1.4 + d("b", 1)} ${r * 0.05 + d("c", 2)}, ${r * 1.9 + d("d", 3)} ${r * 0.45}, ${r * 1.85 + d("e", 4)} ${r * 0.95} C ${r * 2 + d("f", 5)} ${r * 1.35}, ${r * 1.65 + d("g", 6)} ${r * 1.85}, ${r * 1.15 + d("h", 7)} ${r * 1.95} C ${r * 0.6 + d("i", 8)} ${r * 2 + d("j", 9)}, ${r * 0.15 + d("k", 10)} ${r * 1.7}, ${r * 0.1 + d("l", 11)} ${r * 1.2} C ${r * 0.05 + d("m", 12)} ${r * 0.7}, ${r * 0.35 + d("n", 13)} ${r * 0.2}, ${r + d("a", 0)} ${r * 0.15} Z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: `blur(${blur}px)` }}>
      <path d={path} fill={BLOB} />
    </svg>
  );
};

// Dot grid circle — circular clip region with dots at intersections
const DotGrid: React.FC<{ d: number; op: number; id?: string }> = ({ d, op, id = "dg" }) => {
  const r = d / 2;
  const s = 40;
  return (
    <svg width={d} height={d} style={{ opacity: op, position: "absolute" }}>
      <defs><clipPath id={id + "c"}><circle cx={r} cy={r} r={r} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}>
        {Array.from({ length: Math.ceil(d / s) + 1 }, (_, i) => (
          <React.Fragment key={i}>
            <line x1={i * s} y1={0} x2={i * s} y2={d} stroke={GD} strokeWidth={0.5} />
            <line x1={0} y1={i * s} x2={d} y2={i * s} stroke={GD} strokeWidth={0.5} />
          </React.Fragment>
        ))}
        {Array.from({ length: Math.ceil(d / s) + 1 }, (_, row) =>
          Array.from({ length: Math.ceil(d / s) + 1 }, (_, col) => {
            const cx = col * s; const cy = row * s;
            if ((cx - r) ** 2 + (cy - r) ** 2 <= r * r) return <circle key={`${row}_${col}`} cx={cx} cy={cy} r={1.5} fill={GD} />;
            return null;
          })
        )}
      </g>
    </svg>
  );
};

// Fine line grid
const LGrid: React.FC<{ w: number; h: number; op: number }> = ({ w, h, op }) => {
  const s = 40;
  return (
    <svg width={w} height={h} style={{ opacity: op, position: "absolute" }}>
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, i) => (
        <React.Fragment key={i}>
          <line x1={0} y1={i * s} x2={w} y2={i * s} stroke={GL} strokeWidth={0.5} />
          {i <= Math.ceil(w / s) && <line x1={i * s} y1={0} x2={i * s} y2={h} stroke={GL} strokeWidth={0.5} />}
        </React.Fragment>
      ))}
      {Array.from({ length: Math.ceil(h / s) + 1 }, (_, r) =>
        Array.from({ length: Math.ceil(w / s) + 1 }, (_, c) =>
          <circle key={`${r}_${c}`} cx={c * s} cy={r * s} r={1.5} fill={GL} />
        )
      )}
    </svg>
  );
};

// Dashed selection box with cursor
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

// Bezier curve stroke draw-on
const BezStroke: React.FC<{ pathD: string; f: number; delay: number; len?: number }> = ({ pathD, f, delay, len = 2000 }) => {
  const p = sp(f, delay, FPSv, SP.heavy);
  return (
    <svg width={W} height={H} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
      <path d={pathD} fill="none" stroke={BLOB} strokeWidth={14} strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} strokeLinecap="round" />
    </svg>
  );
};

// SVG: Transparent phone wireframe dissolving into dots
const TransparentScreen: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const dissolve = interpolate(f, [10, 50], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.08) * 0.01;
  return (
    <svg width={size} height={size} viewBox="0 0 500 700" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <linearGradient id="scrGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={TX} stopOpacity={0.08} />
          <stop offset="50%" stopColor={TX} stopOpacity={0.04} />
          <stop offset="100%" stopColor={TX} stopOpacity={0.01} />
        </linearGradient>
        <filter id="scrSh3"><feGaussianBlur stdDeviation="8" /><feOffset dx={0} dy={4} /><feFlood floodColor={BLOB} floodOpacity={0.06} /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {/* Phone outline dissolving */}
      <rect x={100} y={50} width={300} height={600} rx={30} ry={30} fill="url(#scrGrad3)" stroke={TX} strokeWidth={2} strokeDasharray={dissolve > 0.3 ? "6 8" : "none"} opacity={1 - dissolve * 0.5} filter="url(#scrSh3)" />
      {/* Internal UI lines dissolving */}
      {[150, 220, 290, 360, 430, 500].map((y, i) => {
        const lOp = Math.max(0, 1 - dissolve * (1.5 + i * 0.15));
        const w = [200, 160, 240, 120, 200, 180][i];
        return <rect key={i} x={150 + (i % 2) * 30} y={y} width={w} height={8} rx={4} fill={TX} opacity={lOp * 0.15} />;
      })}
      {/* Dissolving particles */}
      {Array.from({ length: 12 }, (_, i) => {
        const pX = 150 + noise2D("dx" + i, f * 0.02, i) * 80 + (i % 4) * 60;
        const pY = 100 + (i % 6) * 90 + noise2D("dy" + i, f * 0.02, i + 5) * 40;
        const pOp = dissolve * (0.3 + (i % 3) * 0.15);
        return <circle key={i} cx={pX} cy={pY} r={3 + (i % 3)} fill={TX} opacity={pOp} />;
      })}
      {/* Notch */}
      <rect x={200} y={60} width={100} height={12} rx={6} fill={TX} opacity={0.12 * (1 - dissolve)} />
    </svg>
  );
};

// SVG: Cluttered wireframe UI (visible = bad design)
const ClutteredUI: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const shake = Math.sin(f * 0.15) * 2;
  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{ opacity: 0.25 }}>
      {/* Overlapping boxes — messy layout */}
      <rect x={50} y={80} width={200} height={120} fill="none" stroke={TX} strokeWidth={2} opacity={0.6} />
      <rect x={180} y={140} width={250} height={100} fill="none" stroke={TX} strokeWidth={2} opacity={0.5} />
      <rect x={80} y={250} width={180} height={80} fill="none" stroke={TX} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.4} />
      <rect x={320} y={200} width={200} height={160} fill="none" stroke={TX} strokeWidth={2} opacity={0.5} />
      <rect x={100} y={380} width={400} height={60} fill="none" stroke={TX} strokeWidth={1.5} opacity={0.3} />
      {/* Arrows pointing everywhere */}
      <path d={`M 250 ${140 + shake} L 320 ${200 + shake}`} stroke={TX} strokeWidth={1.5} opacity={0.4} markerEnd="url(#arrMk3)" />
      <path d={`M 180 ${300 + shake} L 320 ${260 + shake}`} stroke={TX} strokeWidth={1.5} opacity={0.4} />
      <path d="M 400 360 L 450 420" stroke={TX} strokeWidth={1.5} opacity={0.3} />
      {/* Dots scattered */}
      {[{x:150,y:120},{x:350,y:180},{x:200,y:320},{x:420,y:280},{x:280,y:420},{x:100,y:450}].map((p,i) =>
        <circle key={i} cx={p.x} cy={p.y} r={3} fill={TX} opacity={0.25} />
      )}
      <defs><marker id="arrMk3" markerWidth={8} markerHeight={6} refX={8} refY={3} orient="auto"><path d="M 0 0 L 8 3 L 0 6 Z" fill={TX} opacity={0.4} /></marker></defs>
    </svg>
  );
};

// SVG: Broken interface with error marks
const BrokenInterface: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const crackP = sp(f, 4, FPSv, SP.snappy);
  const xP = sp(f, 8, FPSv, SP.elastic);
  return (
    <svg width={size} height={size} viewBox="0 0 500 500">
      <defs>
        <radialGradient id="biGl3" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={TX} stopOpacity={0.06} />
          <stop offset="100%" stopColor={TX} stopOpacity={0} />
        </radialGradient>
        <filter id="biSh3"><feGaussianBlur stdDeviation="6" /><feOffset dx={0} dy={4} /><feFlood floodColor={BLOB} floodOpacity={0.08} /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <circle cx={250} cy={250} r={200} fill="url(#biGl3)" />
      {/* Screen shape */}
      <rect x={100} y={80} width={300} height={340} rx={16} fill="none" stroke={TX} strokeWidth={2.5} filter="url(#biSh3)" opacity={0.8} />
      {/* Crack lines */}
      <path d={`M 250 80 L ${220 + noise2D("cr", f * 0.01, 0) * 10} 200 L ${280 + noise2D("cr2", f * 0.01, 1) * 8} 300 L 240 420`} fill="none" stroke={TX} strokeWidth={1.5} opacity={interpolate(crackP, [0, 1], [0, 0.6])} strokeLinecap="round" />
      <path d={`M 220 200 L 160 280`} fill="none" stroke={TX} strokeWidth={1} opacity={interpolate(crackP, [0, 1], [0, 0.4])} />
      <path d={`M 280 300 L 350 350`} fill="none" stroke={TX} strokeWidth={1} opacity={interpolate(crackP, [0, 1], [0, 0.4])} />
      {/* Error X marks */}
      {[{x:180,y:180,d:6},{x:320,y:240,d:4},{x:200,y:340,d:8}].map((p, i) => {
        const s = interpolate(xP, [0, 1], [0, 1]);
        return (
          <g key={i} transform={`translate(${p.x},${p.y}) scale(${s})`} opacity={interpolate(xP, [0, 0.2], [0, 0.7], { extrapolateRight: "clamp" })}>
            <line x1={-p.d * 2} y1={-p.d * 2} x2={p.d * 2} y2={p.d * 2} stroke={TX} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={p.d * 2} y1={-p.d * 2} x2={-p.d * 2} y2={p.d * 2} stroke={TX} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        );
      })}
      {/* Error text */}
      <text x={250} y={460} textAnchor="middle" fontFamily={interF} fontSize={14} fill={TX2} opacity={interpolate(xP, [0.5, 1], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>404</text>
    </svg>
  );
};

// SVG: Vanishing interface — particles dissolving away
const VanishingInterface: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const vanish = interpolate(f, [0, 50], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={size} height={size} viewBox="0 0 500 500">
      <defs>
        <radialGradient id="viGl3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={TX} stopOpacity={0.05 * (1 - vanish * 0.5)} />
          <stop offset="100%" stopColor={TX} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={250} cy={250} r={180} fill="url(#viGl3)" />
      {/* Interface rectangles vanishing */}
      {[
        { x: 120, y: 100, w: 260, h: 40, del: 0 },
        { x: 140, y: 160, w: 220, h: 30, del: 5 },
        { x: 110, y: 210, w: 280, h: 50, del: 10 },
        { x: 160, y: 280, w: 180, h: 35, del: 15 },
        { x: 130, y: 335, w: 240, h: 45, del: 20 },
      ].map((r, i) => {
        const rV = interpolate(f, [r.del, r.del + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const rOp = Math.max(0, 0.2 - rV * 0.2);
        const spread = rV * 60;
        return (
          <React.Fragment key={i}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={6} fill="none" stroke={TX} strokeWidth={1.5} opacity={rOp} strokeDasharray={rV > 0.3 ? "4 6" : "none"} />
            {/* Particles flying off */}
            {Array.from({ length: 4 }, (_, j) => {
              const px = r.x + r.w / 2 + noise2D(`vp${i}${j}`, f * 0.03, j) * (30 + spread);
              const py = r.y + r.h / 2 + noise2D(`vq${i}${j}`, f * 0.025, j + 5) * (20 + spread);
              return <circle key={j} cx={px} cy={py} r={2 + (j % 2)} fill={TX} opacity={rV * 0.3 * (1 - rV * 0.5)} />;
            })}
          </React.Fragment>
        );
      })}
    </svg>
  );
};

// ─── SCENE 1: Hook — "UX INVISIBLE" — Layout: text-right-heavy, hero-left ─── Frames 0-62
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const E = 62;
  if (frame > E + 2) return null;
  const fl = frame;
  const cam = useCam(fl, "c1");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [15, 0], { extrapolateRight: "clamp", easing: eOut });
  // Exit
  const eP = interpolate(frame, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -400; const eOp = 1 - eP; const eB = eP * 8;
  // Content opacity: starts at 0, ramps 0→1 over frames 2-6 (NO bleed-through)
  const contentOp = interpolate(fl, [0, 2, 6], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  // Screen shake on "INVISIBLE" reveal
  const skD = Math.max(0, 1 - (fl - 14) / 10);
  const skX = fl >= 14 ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= 14 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const cX = cam.wX + oX + skX; const cY = cam.wY + eY + skY;
  // Element animations
  const gridOp = interpolate(fl, [4, 18], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const heroP = sp(fl, 0, fps, SP.snappy);
  const heroScale = interpolate(heroP, [0, 1], [0.5, 1]);
  const heroOp = interpolate(heroP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" });
  // Text
  const t1p = sp(fl, 8, fps, SP.snappy);
  const invisP = sp(fl, 14, fps, SP.snappy);
  const invisChroma = interpolate(invisP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const invisPulse = fl > 22 && fl < 34 ? 1 + Math.sin((fl - 22) * 0.5) * 0.04 : 1;
  // Secondary text evolution at f35 to prevent hold freeze
  const evoOp = interpolate(fl, [35, 42], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          {/* Z0 — blob background + line grid */}
          <div style={{ position: "absolute", left: -160 + z0.x, top: -80 + z0.y }}><OBlob size={300} f={fl} seed="b1z0" blur={22} /></div>
          {/* Z1 — dot grid + bezier */}
          <div style={{ position: "absolute", left: 80 + z1.x, top: 350 + z1.y, opacity: gridOp }}><DotGrid d={480} op={1} id="dg1" /></div>
          <BezStroke pathD="M 0 1200 C 360 1100, 720 1150, 1080 1050" f={fl} delay={3} len={1500} />
          <Dots f={fl} n={10} c={TX2} sp={0.3} sd="s1d" />
          {/* Z2 — hero: transparent screen (LEFT side) */}
          <div style={{ position: "absolute", left: 40 + z2.x, top: 320 + z2.y, transform: `scale(${heroScale})`, opacity: heroOp, transformOrigin: "left center" }}>
            <TransparentScreen f={fl} size={520} />
          </div>
          {/* Z3 — text (RIGHT side, y=500-900 range) */}
          <div style={{ position: "absolute", right: 80, top: 500, textAlign: "right", width: 500 }}>
            <div style={{ opacity: interpolate(t1p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
              <div style={{ fontFamily: outfit, fontSize: 36, fontWeight: 300, color: TX2, lineHeight: 0.95 }}>un bon</div>
              <CharStagger text="UX" delay={6} charGap={2} fontSize={96} fontWeight={800} fontFamily={outfit} color={TX} from="bottom" springConfig={SP.snappy} />
              <div style={{ fontFamily: outfit, fontSize: 42, fontWeight: 400, color: TX2, lineHeight: 0.95, marginTop: 4 }}>designer est</div>
            </div>
            <ChromaticAberration intensity={invisChroma}>
              <SplitReveal text="INVISIBLE" delay={14} fontSize={88} fontWeight={800} fontFamily={outfit} color={TX} axis="horizontal" distance={60} springConfig={SP.snappy} style={{ display: "inline-block", transform: `scale(${invisPulse})`, textShadow: invisChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }} />
            </ChromaticAberration>
          </div>
          {/* Anti-freeze: decorative progress bar evolves during hold */}
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [20, 55], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 2, background: GD, opacity: 0.5 }} />
          {/* Anti-freeze: secondary label appears at f35 */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1580, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: evoOp }}>user experience</div>
          {/* Z4 — foreground blob */}
          <div style={{ position: "absolute", right: -180 + z4.x, top: -100 + z4.y, filter: "blur(3px)" }}><OBlob size={340} f={fl} seed="b1z4" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s1bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 2: Problem — "si tu REMARQUES" — Layout: hero-center-bg + text overlay ─── Frames 60-122
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60; const E = 122;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c2");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.07, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2.5, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-18, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 500; const eOp = 1 - eP; const eB = eP * 8;
  const contentOp = interpolate(fl, [0, 2, 6], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX + eX; const cY = cam.wY + oY;
  // Text
  const remP = sp(fl, 10, fps, SP.snappy);
  const remChroma = interpolate(remP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const remPulse = fl > 20 && fl < 32 ? 1 + Math.sin((fl - 20) * 0.5) * 0.05 : 1;
  const gridOp = interpolate(fl, [4, 16], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const skD = Math.max(0, 1 - (fl - 12) / 10);
  const skX = fl >= 12 ? Math.sin(fl * 4.2) * 3 * skD : 0;
  const skY = fl >= 12 ? Math.cos(fl * 5.5) * 2 * skD : 0;
  // Anti-freeze: dashed box draws during hold
  const boxDrawStart = 25;
  // Parallax
  const z0 = prlx(0, cX + skX, cY + skY); const z1 = prlx(1, cX + skX, cY + skY);
  const z2 = prlx(2, cX + skX, cY + skY); const z4 = prlx(4, cX + skX, cY + skY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX + skX}px, ${cY + skY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          {/* Z0 — blob + fine line grid as BG */}
          <div style={{ position: "absolute", left: 540 + z0.x, top: -140 + z0.y }}><OBlob size={280} f={fl} seed="b2z0" blur={22} /></div>
          <div style={{ position: "absolute", left: 200 + z0.x, top: 200 + z0.y, opacity: gridOp }}><LGrid w={680} h={1000} op={1} /></div>
          {/* Z1 — dots */}
          <Dots f={fl} n={8} c={TX2} sp={0.25} sd="s2d" />
          {/* Z2 — hero: cluttered UI in center background */}
          <div style={{ position: "absolute", left: 240 + z2.x, top: 300 + z2.y }}>
            <ClutteredUI f={fl} size={600} />
          </div>
          {/* Z3 — text overlaid on center (y=550-850) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 550, textAlign: "center" }}>
            <CharStagger text="si tu" delay={4} charGap={2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={remChroma}>
              <SplitReveal text="REMARQUES" delay={10} fontSize={84} fontWeight={800} fontFamily={outfit} color={TX} axis="horizontal" distance={50} springConfig={SP.snappy} style={{ display: "inline-block", transform: `scale(${remPulse})`, textShadow: remChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }} />
            </ChromaticAberration>
            <div style={{ marginTop: 8 }}>
              <CharStagger text="l'interface" delay={16} charGap={2} fontSize={40} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            </div>
          </div>
          {/* Anti-freeze: dashed box appears during hold */}
          <div style={{ position: "absolute", left: 200, top: 1100, opacity: interpolate(fl, [boxDrawStart, boxDrawStart + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <DBox w={680} h={180} f={fl} delay={boxDrawStart} />
            <div style={{ position: "absolute", top: 40, left: 40 }}>
              <Typewriter text="interface visible = échec" delay={boxDrawStart + 14} speed={1.5} fontSize={28} fontWeight={400} fontFamily={interF} color={TX2} />
            </div>
          </div>
          {/* Lower filler */}
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [16, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 2, background: GD, opacity: 0.5 }} />
          {/* Z4 — foreground blob */}
          <div style={{ position: "absolute", left: -180 + z4.x, top: 600 + z4.y, filter: "blur(3px)" }}><OBlob size={320} f={fl} seed="b2z4" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s2bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 3: Impact — "ÉCHOUÉ" — Layout: full-bleed text top + hero bottom ─── Frames 120-182
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 120; const E = 182;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c3");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * 400; const eOp = 1 - eP; const eB = eP * 8;
  const contentOp = interpolate(fl, [0, 2, 6], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX + oX; const cY = cam.wY + eY;
  // Text
  const echouP = sp(fl, 12, fps, SP.snappy);
  const echouChroma = interpolate(echouP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const echouScale = interpolate(echouP, [0, 1], [4, 1]);
  const echouBlur = interpolate(echouP, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const echouOp = interpolate(echouP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const echouPulse = fl > 24 && fl < 36 ? 1 + Math.sin((fl - 24) * 0.5) * 0.05 : 1;
  const gridOp = interpolate(fl, [4, 18], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const skD = Math.max(0, 1 - (fl - 14) / 10);
  const skX = fl >= 14 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 14 ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const z0 = prlx(0, cX + skX, cY + skY); const z1 = prlx(1, cX + skX, cY + skY);
  const z2 = prlx(2, cX + skX, cY + skY); const z4 = prlx(4, cX + skX, cY + skY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX + skX}px, ${cY + skY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          {/* Z0 — blob */}
          <div style={{ position: "absolute", left: -120 + z0.x, top: -80 + z0.y }}><OBlob size={310} f={fl} seed="b3z0" blur={22} /></div>
          {/* Z1 — dot grid behind hero */}
          <div style={{ position: "absolute", left: 330 + z1.x, top: 850 + z1.y, opacity: gridOp }}><DotGrid d={420} op={1} id="dg3" /></div>
          <BezStroke pathD="M 0 700 C 300 650, 780 680, 1080 620" f={fl} delay={4} len={1500} />
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s3d" />
          {/* Z3 — text at TOP (y=500-750) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 500, textAlign: "center" }}>
            <CharStagger text="c'est qu'elle a" delay={6} charGap={2} fontSize={36} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={echouChroma}>
              <div style={{ fontFamily: outfit, fontSize: 100, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: `scale(${echouScale * echouPulse})`, opacity: echouOp, filter: `blur(${echouBlur}px)`, textShadow: echouChroma > 0.1 ? "0 0 80px rgba(26,26,26,0.08), 0 0 160px rgba(26,26,26,0.04)" : "none" }}>
                ÉCHOUÉ
              </div>
            </ChromaticAberration>
          </div>
          {/* Z2 — hero BELOW text (y=900+) */}
          <div style={{ position: "absolute", left: 290 + z2.x, top: 920 + z2.y, transform: `scale(${interpolate(sp(fl, 2, fps, SP.elastic), [0, 1], [0.4, 1])})`, opacity: interpolate(sp(fl, 2, fps, SP.elastic), [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }), transformOrigin: "center top" }}>
            <BrokenInterface f={fl} size={500} />
          </div>
          {/* Anti-freeze: progress bar */}
          <div style={{ position: "absolute", left: 180, top: 1550, width: interpolate(fl, [20, 55], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 2, background: GD, opacity: 0.5 }} />
          {/* Z4 — foreground blob */}
          <div style={{ position: "absolute", right: -150 + z4.x, bottom: -100 + z4.y, filter: "blur(3px)" }}><OBlob size={350} f={fl} seed="b3z4" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s3bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 4: Reflection — "DESIGN disparaît" — Layout: centered-stack-minimal ─── Frames 180-240
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 180; const E = 240;
  if (frame < S - 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c4");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [15, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eOp = 1 - eP; const eB = eP * 6;
  const contentOp = interpolate(fl, [0, 2, 6], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX; const cY = cam.wY + oY;
  // Text
  const desP = sp(fl, 10, fps, SP.snappy);
  const desChroma = interpolate(desP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const desPulse = fl > 20 && fl < 32 ? 1 + Math.sin((fl - 20) * 0.5) * 0.04 : 1;
  const gridOp = interpolate(fl, [4, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY);
  const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          {/* Z0 — blob */}
          <div style={{ position: "absolute", right: -100 + z0.x, bottom: -120 + z0.y }}><OBlob size={330} f={fl} seed="b4z0" blur={22} /></div>
          {/* Z1 — fine line grid */}
          <div style={{ position: "absolute", left: 140 + z1.x, top: 250 + z1.y, opacity: gridOp }}><LGrid w={800} h={600} op={1} /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s4d" />
          {/* Z2 — vanishing interface hero (center, behind text) */}
          <div style={{ position: "absolute", left: 290 + z2.x, top: 350 + z2.y, opacity: 0.6 }}>
            <VanishingInterface f={fl} size={500} />
          </div>
          {/* Z3 — centered text stack (y=600-850) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 600, textAlign: "center" }}>
            <CharStagger text="le meilleur" delay={4} charGap={2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={desChroma}>
              <SplitReveal text="DESIGN" delay={10} fontSize={92} fontWeight={800} fontFamily={outfit} color={TX} axis="horizontal" distance={50} springConfig={SP.snappy} style={{ display: "inline-block", transform: `scale(${desPulse})`, textShadow: desChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }} />
            </ChromaticAberration>
            <div style={{ marginTop: 8 }}>
              <CharStagger text="disparaît" delay={16} charGap={2} fontSize={40} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            </div>
          </div>
          {/* Dashed box as framing element */}
          <div style={{ position: "absolute", left: 200, top: 1050, opacity: interpolate(fl, [20, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <DBox w={680} h={160} f={fl} delay={20} />
            <div style={{ position: "absolute", top: 35, left: 40 }}>
              <Typewriter text="invisible = réussi" delay={34} speed={1.2} fontSize={28} fontWeight={400} fontFamily={interF} color={TX2} />
            </div>
          </div>
          {/* Lower filler */}
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [16, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 2, background: GD, opacity: 0.5 }} />
          {/* Z4 — foreground blob */}
          <div style={{ position: "absolute", left: 500 + z4.x, top: -120 + z4.y, filter: "blur(3px)" }}><OBlob size={300} f={fl} seed="b4z4" blur={25} /></div>
          <Bokeh f={fl} n={4} c={TX2} sd="s4bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── MAIN COMPONENT ───
export const MonoBlobIter3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
      {/* Global watermark — persistent throughout (Inter 18px TX3) */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: 0.5, pointerEvents: "none" }}>
        iteration test
      </div>
      {/* Global effects — template-compliant (NO LightLeak, NO ScanLineFlash) */}
      <Grain opacity={0.03} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={12} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
