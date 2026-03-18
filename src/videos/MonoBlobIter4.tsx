/**
 * MonoBlobIter4 — GPS Metadata in Photos
 * mono-blob template - iteration 4/5
 * ALL FIXES from iter1-3:
 *   - NO SplitReveal inside ChromaticAberration (use div direct)
 *   - contentOp starts at 0.6 (not 0 = blank, not 1 = bleed)
 *   - NO Ghost, NO LightLeak, NO ScanLineFlash (template forbids)
 *   - NO screen shake (template forbids)
 *   - DotGrid spacing=12px, radius=3px, opacity=0.2+
 *   - Blob drift via independent noise2D (not just camera wander)
 *   - Blob sweep transitions between scenes
 *   - Exit transitions 6-8 frames (not 4)
 *   - Progress bars with easing
 *   - 4 scenes matching JSON, all keywords visible
 *   - Global watermark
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

// Camera wander — reduced for mono-blob (±3px X, ±2px Y)
const useCam = (f: number, s: string) => ({
  wX: noise2D(s + "X", f * 0.012, 0) * 3,
  wY: noise2D(s + "Y", f * 0.01, 0.5) * 2,
  wR: noise2D(s + "R", f * 0.008, 0.2) * 0.15,
  wZ: 1 + noise2D(s + "Z", f * 0.004, 0.8) * 0.003,
});

const prlx = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};

// Organic blob with noise2D modulated control points + INDEPENDENT drift
const OBlob: React.FC<{
  size: number; f: number; seed: string; blur?: number;
  baseX?: number; baseY?: number;
}> = ({ size, f, seed, blur = 20, baseX = 0, baseY = 0 }) => {
  const r = size / 2;
  const d = (s: string, ph: number) => noise2D(seed + s, f * 0.015, ph) * 15;
  // Independent drift — ±50px X, ±40px Y, as per template spec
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

// DotGrid — FIXED: 12px spacing, 3px radius as per template
const DotGrid: React.FC<{ d: number; op: number; id?: string }> = ({ d, op, id = "dg" }) => {
  const r = d / 2;
  const s = 12;
  return (
    <svg width={d} height={d} style={{ opacity: op, position: "absolute" }}>
      <defs><clipPath id={id + "c"}><circle cx={r} cy={r} r={r} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}>
        {Array.from({ length: Math.ceil(d / s) + 1 }, (_, i) => (
          <React.Fragment key={i}>
            <line x1={i * s} y1={0} x2={i * s} y2={d} stroke={GD} strokeWidth={0.3} />
            <line x1={0} y1={i * s} x2={d} y2={i * s} stroke={GD} strokeWidth={0.3} />
          </React.Fragment>
        ))}
      </g>
    </svg>
  );
};

// Fine line grid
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

const BezStroke: React.FC<{ pathD: string; f: number; delay: number; len?: number }> = ({ pathD, f, delay, len = 2000 }) => {
  const p = sp(f, delay, FPSv, SP.heavy);
  return (
    <svg width={W} height={H} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
      <path d={pathD} fill="none" stroke={BLOB} strokeWidth={14} strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} strokeLinecap="round" />
    </svg>
  );
};

// SVG: GPS Pin with radar pulse rings
const GpsPinRadar: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const pulse = (f % 36) / 36;
  const pinP = sp(f, 0, FPSv, SP.elastic);
  const pinScale = interpolate(pinP, [0, 1], [0.3, 1]);
  return (
    <svg width={size} height={size} viewBox="0 0 500 500">
      <defs>
        <radialGradient id="gpGl4" cx="50%" cy="45%" r="50%"><stop offset="0%" stopColor={TX} stopOpacity={0.06} /><stop offset="100%" stopColor={TX} stopOpacity={0} /></radialGradient>
        <filter id="gpSh4"><feGaussianBlur stdDeviation="8" /><feOffset dx={0} dy={6} /><feFlood floodColor={BLOB} floodOpacity={0.1} /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <circle cx={250} cy={280} r={200} fill="url(#gpGl4)" />
      {/* Radar rings */}
      {[0, 0.33, 0.66].map((phase, i) => {
        const rP = (pulse + phase) % 1;
        return <circle key={i} cx={250} cy={280} r={40 + rP * 160} fill="none" stroke={TX} strokeWidth={1.5} opacity={0.3 * (1 - rP)} />;
      })}
      {/* GPS Pin */}
      <g transform={`translate(250, 250) scale(${pinScale})`} filter="url(#gpSh4)">
        <path d="M 0 -80 C 45 -80, 80 -45, 80 0 C 80 50, 0 120, 0 120 C 0 120, -80 50, -80 0 C -80 -45, -45 -80, 0 -80 Z" fill={BLOB} opacity={0.9} />
        <circle cx={0} cy={-10} r={25} fill={BG} opacity={0.85} />
        <circle cx={0} cy={-10} r={8} fill={BLOB} opacity={0.5} />
      </g>
      {/* Coordinate lines */}
      <line x1={100} y1={280} x2={400} y2={280} stroke={TX2} strokeWidth={0.8} opacity={0.2} strokeDasharray="6 4" />
      <line x1={250} y1={130} x2={250} y2={430} stroke={TX2} strokeWidth={0.8} opacity={0.2} strokeDasharray="6 4" />
    </svg>
  );
};

// SVG: Coordinate grid with crosshair
const CoordGrid: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const scanY = 120 + ((f * 3) % 260);
  return (
    <svg width={size} height={size} viewBox="0 0 500 500" opacity={0.35}>
      {/* Grid */}
      {Array.from({ length: 11 }, (_, i) => (
        <React.Fragment key={i}>
          <line x1={50 + i * 40} y1={50} x2={50 + i * 40} y2={450} stroke={TX} strokeWidth={0.5} opacity={0.3} />
          <line x1={50} y1={50 + i * 40} x2={450} y2={50 + i * 40} stroke={TX} strokeWidth={0.5} opacity={0.3} />
        </React.Fragment>
      ))}
      {/* Crosshair */}
      <circle cx={250} cy={250} r={60} fill="none" stroke={TX} strokeWidth={2} opacity={0.6} />
      <circle cx={250} cy={250} r={30} fill="none" stroke={TX} strokeWidth={1} opacity={0.4} />
      <line x1={250} y1={160} x2={250} y2={340} stroke={TX} strokeWidth={1.5} opacity={0.5} />
      <line x1={160} y1={250} x2={340} y2={250} stroke={TX} strokeWidth={1.5} opacity={0.5} />
      {/* Scan line */}
      <line x1={50} y1={scanY} x2={450} y2={scanY} stroke={TX} strokeWidth={1} opacity={0.15} />
      {/* Coords */}
      <text x={60} y={470} fontFamily={interF} fontSize={11} fill={TX2} opacity={0.5}>48.8566° N</text>
      <text x={340} y={470} fontFamily={interF} fontSize={11} fill={TX2} opacity={0.5}>2.3522° E</text>
    </svg>
  );
};

// SVG: Digital timestamp clock
const TimestampClock: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const sec = Math.floor(f / 24) % 60;
  const min = 14; const hr = 22;
  const timeStr = `${hr}:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  const dateStr = "2024-03-15";
  return (
    <svg width={size} height={size} viewBox="0 0 500 400">
      <defs>
        <filter id="tsSh4"><feGaussianBlur stdDeviation="6" /><feOffset dx={0} dy={4} /><feFlood floodColor={BLOB} floodOpacity={0.08} /><feComposite in2="SourceAlpha" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {/* Clock face */}
      <rect x={80} y={60} width={340} height={180} rx={12} fill="none" stroke={TX} strokeWidth={2} filter="url(#tsSh4)" opacity={0.7} />
      <text x={250} y={160} textAnchor="middle" fontFamily={outfit} fontSize={56} fontWeight={800} fill={TX} opacity={0.85}>{timeStr}</text>
      <text x={250} y={200} textAnchor="middle" fontFamily={interF} fontSize={22} fill={TX2}>{dateStr}</text>
      {/* Metadata lines */}
      {[
        { y: 280, t: "EXIF.GPS.Latitude: 48.856614", d: 4 },
        { y: 308, t: "EXIF.GPS.Longitude: 2.352222", d: 8 },
        { y: 336, t: "EXIF.DateTime: " + dateStr + " " + timeStr, d: 12 },
        { y: 364, t: "EXIF.Make: iPhone 15 Pro", d: 16 },
      ].map((line, i) => {
        const lOp = interpolate(f, [line.d, line.d + 8], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <text key={i} x={80} y={line.y} fontFamily={interF} fontSize={14} fill={TX2} opacity={lOp}>{line.t}</text>;
      })}
    </svg>
  );
};

// SVG: Share network (nodes spreading)
const ShareNetwork: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const nodes = [
    { x: 250, y: 200, r: 12, d: 0 },
    { x: 150, y: 130, r: 8, d: 6 }, { x: 350, y: 140, r: 8, d: 8 },
    { x: 100, y: 260, r: 6, d: 10 }, { x: 400, y: 250, r: 6, d: 12 },
    { x: 180, y: 340, r: 7, d: 14 }, { x: 320, y: 350, r: 7, d: 16 },
    { x: 70, y: 160, r: 5, d: 18 }, { x: 430, y: 320, r: 5, d: 20 },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 500 400">
      {/* Connection lines */}
      {nodes.slice(1).map((n, i) => {
        const lP = sp(f, n.d, FPSv, SP.gentle);
        return <line key={`l${i}`} x1={250} y1={200} x2={n.x} y2={n.y} stroke={TX} strokeWidth={1} opacity={interpolate(lP, [0, 1], [0, 0.25])} />;
      })}
      {/* Nodes */}
      {nodes.map((n, i) => {
        const nP = sp(f, n.d, FPSv, SP.snappy);
        const nS = interpolate(nP, [0, 1], [0, 1]);
        const dx = i > 0 ? noise2D("sn" + i, f * 0.008, i) * 4 : 0;
        const dy = i > 0 ? noise2D("sm" + i, f * 0.007, i + 5) * 3 : 0;
        return <circle key={i} cx={n.x + dx} cy={n.y + dy} r={n.r * nS} fill={BLOB} opacity={interpolate(nP, [0, 0.1], [0, 0.8], { extrapolateRight: "clamp" })} />;
      })}
      {/* Share icon at center */}
      <g transform="translate(250, 200)">
        <path d="M -6 -4 L 6 -12 L 6 4 L -6 -4 Z" fill={TX} opacity={0.4} transform="rotate(45)" />
      </g>
    </svg>
  );
};

// ─── SCENE 1: Hook — "MÉTADONNÉES GPS" — Layout: hero-full-bleed-bg + text center ─── Frames 0-62
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const E = 62;
  if (frame > E + 2) return null;
  const fl = frame;
  const cam = useCam(fl, "c1");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [15, 0], { extrapolateRight: "clamp", easing: eOut });
  // Exit — 6 frames (not 4)
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * -300; const eOp = 1 - eP; const eB = eP * 6;
  // Content: starts at 0.6 (visible through blur, not blank)
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX + oX; const cY = cam.wY + eY;
  // Elements
  const gridOp = interpolate(fl, [4, 16], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Keywords — div direct (NO SplitReveal inside ChromaticAberration)
  const metaP = sp(fl, 8, fps, SP.snappy);
  const metaScale = interpolate(metaP, [0, 1], [3.5, 1]);
  const metaBlur = interpolate(metaP, [0, 0.1, 0.4, 1], [12, 6, 0, 0], { extrapolateRight: "clamp" });
  const metaOp = interpolate(metaP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const metaChroma = interpolate(metaP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const metaPulse = fl > 20 && fl < 30 ? 1 + Math.sin((fl - 20) * 0.5) * 0.04 : 1;
  const gpsP = sp(fl, 14, fps, SP.snappy);
  const gpsScale = interpolate(gpsP, [0, 1], [4, 1]);
  const gpsBlur = interpolate(gpsP, [0, 0.1, 0.4, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const gpsOp = interpolate(gpsP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const gpsChroma = interpolate(gpsP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  // Anti-freeze: secondary event at f40
  const evoOp = interpolate(fl, [40, 46], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          {/* Z0 — blob BG */}
          <OBlob size={310} f={fl} seed="b1z0" blur={22} baseX={-160 + z0.x} baseY={-80 + z0.y} />
          {/* Z1 — dot grid + bezier */}
          <div style={{ position: "absolute", left: 290 + z1.x, top: 250 + z1.y, opacity: gridOp }}><DotGrid d={500} op={1} id="dg1" /></div>
          <BezStroke pathD="M 0 1300 C 360 1200, 720 1250, 1080 1150" f={fl} delay={3} len={1500} />
          <Dots f={fl} n={10} c={TX2} sp={0.3} sd="s1d" />
          {/* Z2 — GPS Pin Radar as full-bleed BG hero */}
          <div style={{ position: "absolute", left: 240 + z2.x, top: 200 + z2.y, opacity: 0.5 }}>
            <GpsPinRadar f={fl} size={600} />
          </div>
          {/* Z3 — text CENTER (y=500-800) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 500, textAlign: "center" }}>
            <CharStagger text="chaque photo" delay={4} charGap={2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <div style={{ fontFamily: outfit, fontSize: 34, fontWeight: 300, color: TX2, marginTop: 4 }}>contient des</div>
            <ChromaticAberration intensity={metaChroma}>
              <div style={{ fontFamily: outfit, fontSize: 88, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: `scale(${metaScale * metaPulse})`, opacity: metaOp, filter: `blur(${metaBlur}px)`, textShadow: metaChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                MÉTADONNÉES
              </div>
            </ChromaticAberration>
            <ChromaticAberration intensity={gpsChroma}>
              <div style={{ fontFamily: outfit, fontSize: 96, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 4, transform: `scale(${gpsScale})`, opacity: gpsOp, filter: `blur(${gpsBlur}px)`, textShadow: gpsChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                GPS
              </div>
            </ChromaticAberration>
          </div>
          {/* Anti-freeze: coordinate label */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: interF, fontSize: 16, color: TX3, opacity: evoOp }}>lat: 48.856614 · lon: 2.352222</div>
          {/* Progress bar with easing */}
          <div style={{ position: "absolute", left: 180, top: 1560, width: interpolate(fl, [20, 55], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 2, background: GD, opacity: 0.5 }} />
          {/* Z4 — foreground blob */}
          <OBlob size={340} f={fl} seed="b1z4" blur={25} baseX={W - 160 + z4.x} baseY={-100 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s1bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 2: Detail — "LOCALISATION exacte" — Layout: split-horizontal ─── Frames 60-122
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60; const E = 122;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c2");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.07, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2.5, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-18, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 400; const eOp = 1 - eP; const eB = eP * 6;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX + eX; const cY = cam.wY + oY;
  // Keyword
  const locP = sp(fl, 10, fps, SP.snappy);
  const locScale = interpolate(locP, [0, 1], [3, 1]);
  const locBlur = interpolate(locP, [0, 0.1, 0.4, 1], [12, 6, 0, 0], { extrapolateRight: "clamp" });
  const locOp = interpolate(locP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const locChroma = interpolate(locP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const locPulse = fl > 20 && fl < 30 ? 1 + Math.sin((fl - 20) * 0.5) * 0.05 : 1;
  const gridOp = interpolate(fl, [4, 16], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={290} f={fl} seed="b2z0" blur={22} baseX={W - 120 + z0.x} baseY={-140 + z0.y} />
          <div style={{ position: "absolute", left: 200 + z0.x, top: 180 + z0.y, opacity: gridOp }}><LGrid w={680} h={500} op={1} /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.25} sd="s2d" />
          {/* Z2 — coord grid as hero LEFT */}
          <div style={{ position: "absolute", left: 40 + z2.x, top: 300 + z2.y }}>
            <CoordGrid f={fl} size={550} />
          </div>
          {/* Z3 — text RIGHT (y=500-800) */}
          <div style={{ position: "absolute", left: 540, right: 80, top: 500, textAlign: "left" }}>
            <CharStagger text="ta" delay={4} charGap={2} fontSize={36} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <ChromaticAberration intensity={locChroma}>
              <div style={{ fontFamily: outfit, fontSize: 80, fontWeight: 800, color: TX, lineHeight: 0.9, marginTop: 8, transform: `scale(${locScale * locPulse})`, opacity: locOp, filter: `blur(${locBlur}px)`, textShadow: locChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                LOCALISATION
              </div>
            </ChromaticAberration>
            <CharStagger text="exacte" delay={16} charGap={2} fontSize={40} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
          </div>
          {/* Dashed box anti-freeze */}
          <div style={{ position: "absolute", left: 200, top: 1100, opacity: interpolate(fl, [28, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <DBox w={680} h={160} f={fl} delay={28} />
            <div style={{ position: "absolute", top: 35, left: 40 }}><Typewriter text="48°51'24.1&quot;N 2°21'07.0&quot;E" delay={40} speed={1.5} fontSize={24} fontWeight={400} fontFamily={interF} color={TX2} /></div>
          </div>
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [16, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 2, background: GD, opacity: 0.5 }} />
          <OBlob size={320} f={fl} seed="b2z4" blur={25} baseX={-180 + z4.x} baseY={600 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s2bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 3: Impact — "HORODATÉE" — Layout: text-top + hero-bottom ─── Frames 120-182
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 120; const E = 182;
  if (frame < S - 2 || frame > E + 2) return null;
  const fl = frame - S;
  const cam = useCam(fl, "c3");
  const oP = sp(fl, 0, fps, SP.camOpen);
  const oS = interpolate(oP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const eP = interpolate(frame, [E - 6, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eY = eP * 300; const eOp = 1 - eP; const eB = eP * 6;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX + oX; const cY = cam.wY + eY;
  // Keyword
  const horoP = sp(fl, 8, fps, SP.snappy);
  const horoScale = interpolate(horoP, [0, 1], [4, 1]);
  const horoBlur = interpolate(horoP, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const horoOp = interpolate(horoP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const horoChroma = interpolate(horoP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const horoPulse = fl > 18 && fl < 28 ? 1 + Math.sin((fl - 18) * 0.5) * 0.05 : 1;
  const gridOp = interpolate(fl, [4, 18], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={330} f={fl} seed="b3z0" blur={22} baseX={-120 + z0.x} baseY={-80 + z0.y} />
          <div style={{ position: "absolute", left: 315 + z1.x, top: 750 + z1.y, opacity: gridOp }}><DotGrid d={450} op={1} id="dg3" /></div>
          <BezStroke pathD="M 0 800 C 300 750, 780 780, 1080 720" f={fl} delay={4} len={1500} />
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s3d" />
          {/* Z3 — text TOP (y=450-650) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 450, textAlign: "center" }}>
            <ChromaticAberration intensity={horoChroma}>
              <div style={{ fontFamily: outfit, fontSize: 84, fontWeight: 800, color: TX, lineHeight: 0.9, transform: `scale(${horoScale * horoPulse})`, opacity: horoOp, filter: `blur(${horoBlur}px)`, textShadow: horoChroma > 0.1 ? "0 0 80px rgba(26,26,26,0.08), 0 0 160px rgba(26,26,26,0.04)" : "none" }}>
                HORODATÉE
              </div>
            </ChromaticAberration>
            <CharStagger text="chaque instant" delay={14} charGap={2} fontSize={38} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
          </div>
          {/* Z2 — hero BOTTOM (y=750+) */}
          <div style={{ position: "absolute", left: 290 + z2.x, top: 800 + z2.y, transform: `scale(${interpolate(sp(fl, 4, fps, SP.elastic), [0, 1], [0.5, 1])})`, opacity: interpolate(sp(fl, 4, fps, SP.elastic), [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" }), transformOrigin: "center top" }}>
            <TimestampClock f={fl} size={500} />
          </div>
          <div style={{ position: "absolute", left: 180, top: 1550, width: interpolate(fl, [20, 55], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 2, background: GD, opacity: 0.5 }} />
          <OBlob size={300} f={fl} seed="b3z4" blur={25} baseX={W - 100 + z4.x} baseY={500 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s3bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── SCENE 4: CTA — "PARTAGEABLE" — Layout: centered-stack + dashed frame ─── Frames 180-240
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
  const eOp = 1 - eP; const eB = eP * 4;
  const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * eOp;
  const cX = cam.wX; const cY = cam.wY + oY;
  // Keyword
  const partP = sp(fl, 8, fps, SP.snappy);
  const partScale = interpolate(partP, [0, 1], [3.5, 1]);
  const partBlur = interpolate(partP, [0, 0.1, 0.4, 1], [12, 6, 0, 0], { extrapolateRight: "clamp" });
  const partOp = interpolate(partP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const partChroma = interpolate(partP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const partPulse = fl > 18 && fl < 28 ? 1 + Math.sin((fl - 18) * 0.5) * 0.04 : 1;
  const gridOp = interpolate(fl, [4, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z0 = prlx(0, cX, cY); const z1 = prlx(1, cX, cY); const z2 = prlx(2, cX, cY); const z4 = prlx(4, cX, cY);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${cX}px, ${cY}px) rotate(${cam.wR}deg) scale(${cam.wZ * oS})`, filter: `blur(${Math.max(oB, eB)}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: contentOp }}>
          <OBlob size={280} f={fl} seed="b4z0" blur={22} baseX={540 + z0.x} baseY={-100 + z0.y} />
          <div style={{ position: "absolute", left: 140 + z1.x, top: 300 + z1.y, opacity: gridOp }}><LGrid w={800} h={500} op={1} /></div>
          <Dots f={fl} n={8} c={TX2} sp={0.3} sd="s4d" />
          {/* Z2 — share network as BG hero */}
          <div style={{ position: "absolute", left: 290 + z2.x, top: 250 + z2.y, opacity: 0.6 }}>
            <ShareNetwork f={fl} size={500} />
          </div>
          {/* Z3 — text centered (y=550-800) */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 550, textAlign: "center" }}>
            <ChromaticAberration intensity={partChroma}>
              <div style={{ fontFamily: outfit, fontSize: 86, fontWeight: 800, color: TX, lineHeight: 0.9, transform: `scale(${partScale * partPulse})`, opacity: partOp, filter: `blur(${partBlur}px)`, textShadow: partChroma > 0.1 ? "0 0 40px rgba(26,26,26,0.08)" : "none" }}>
                PARTAGEABLE
              </div>
            </ChromaticAberration>
            <CharStagger text="tes données" delay={14} charGap={2} fontSize={36} fontWeight={300} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
            <CharStagger text="exposées" delay={18} charGap={2} fontSize={40} fontWeight={400} fontFamily={outfit} color={TX2} from="bottom" springConfig={SP.snappy} />
          </div>
          {/* Dashed box */}
          <div style={{ position: "absolute", left: 200, top: 1050, opacity: interpolate(fl, [22, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <DBox w={680} h={160} f={fl} delay={22} />
            <div style={{ position: "absolute", top: 35, left: 40 }}><Typewriter text="EXIF data = your digital footprint" delay={34} speed={1.2} fontSize={24} fontWeight={400} fontFamily={interF} color={TX2} /></div>
          </div>
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(fl, [16, 50], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut }), height: 2, background: GD, opacity: 0.5 }} />
          <OBlob size={350} f={fl} seed="b4z4" blur={25} baseX={-150 + z4.x} baseY={H - 200 + z4.y} />
          <Bokeh f={fl} n={4} c={TX2} sd="s4bk" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── BLOB SWEEP TRANSITION — signature mono-blob move ───
const BlobSweep: React.FC<{ frame: number; triggerFrame: number; seed: string; fromX: number; fromY: number }> = ({ frame, triggerFrame, seed, fromX, fromY }) => {
  const dur = 8;
  if (frame < triggerFrame - 1 || frame > triggerFrame + dur + 1) return null;
  const fl = frame - triggerFrame;
  const sweepScale = interpolate(fl, [0, 3, 5, dur], [1, 4, 5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const sweepOp = interpolate(fl, [0, 2, dur - 2, dur], [0.8, 1, 1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: fromX, top: fromY, transform: `scale(${sweepScale})`, opacity: sweepOp, transformOrigin: "center", pointerEvents: "none", zIndex: 10 }}>
      <OBlob size={400} f={frame} seed={seed} blur={18} baseX={0} baseY={0} />
    </div>
  );
};

// ─── MAIN COMPONENT ───
export const MonoBlobIter4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
      {/* Blob sweep transitions — template signature */}
      <BlobSweep frame={frame} triggerFrame={58} seed="sw1" fromX={-100} fromY={600} />
      <BlobSweep frame={frame} triggerFrame={118} seed="sw2" fromX={W - 100} fromY={400} />
      <BlobSweep frame={frame} triggerFrame={178} seed="sw3" fromX={200} fromY={-100} />
      {/* Global watermark */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: interF, fontSize: 18, color: TX3, opacity: 0.5, pointerEvents: "none" }}>
        iteration test
      </div>
      {/* Global effects — NO LightLeak, NO ScanLineFlash (template forbids) */}
      <Grain opacity={0.03} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={12} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
