/**
 * ClinicalScanIter1 — "Deep Sleep Restructures Memory" (Clinical Scan template)
 * Iteration 1/5 — Subject: Sleep/Memory (NOT clinical brain — adapted to transcript)
 *
 * Layouts varied vs existing Cs iterations:
 *   S1: hero-bottom-right-peek (wave/pillow) + text upper-left
 *   S2: hero-left (neural constellation) + text-right with dashed circle
 *   S3: hero-top-center (moon crescent) + text below
 *
 * Text reveals varied: CharStagger-scale, SplitReveal, CharStagger-bottom
 * 5 Z-layers, camera wander, open spring, exit accelerate, parallax
 * Reduced effects per clinical-scan template spec
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "600", "700", "900"], subsets: ["latin"] });
const interIt = loadInter("italic", { weights: ["400", "600", "700", "900"], subsets: ["latin"] }).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (clinical-scan) ────────────────────────────────────────────────
const BG = "#d8ece6";
const BG_ALT = "#e4f0ec";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const GRID_COLOR = "rgba(150,180,170,0.08)";

const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA (wander + parallax) ─────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const f = PX[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG GRID (clinical paper style with intersection dots) ─────────────────
const GridBg: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", left: "15%", top: "10%", width: "70%", height: "80%", opacity: 0.22, pointerEvents: "none" }}>
    {Array.from({ length: Math.ceil(H * 0.8 / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W * 0.7} y2={i * 40} stroke="#a0b8b0" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W * 0.7 / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H * 0.8} stroke="#a0b8b0" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H * 0.8 / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W * 0.7 / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.2} fill="#a0b8b0" />
      ))
    )}
  </svg>
);

// ─── FLOWING CURVES — noise2D organic ───────────────────────────────────────
const FlowingCurves: React.FC<{ frame: number; seed?: string }> = ({ frame, seed = "cs1" }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const p1x = 180 + i * 300 + noise2D(`${seed}c${i}a`, frame * 0.005, 0) * 160;
        const p2x = 420 + i * 180 + noise2D(`${seed}c${i}b`, frame * 0.005, 1) * 190;
        const p3x = 220 + i * 280 + noise2D(`${seed}c${i}c`, frame * 0.005, 2) * 150;
        const d = `M${280 + i * 260},0 C${p1x},500 ${p2x},1000 ${p3x},${H}`;
        return (
          <path key={i} d={d} fill="none" stroke={ACCENT} strokeWidth={2.5 + i * 0.3}
            opacity={0.35} strokeDasharray="600 300" strokeDashoffset={-offset + i * 180} />
        );
      })}
    </svg>
  );
};

// ─── DASHED CIRCLE — diagnostic scan ring ───────────────────────────────────
const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const draw = interpolate(frame, [delay, delay + 24], [circ, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const glowOp = interpolate(frame, [delay, delay + 24], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r * 0.85} fill={ACCENT_BRIGHT} opacity={glowOp} />
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={draw} />
    </svg>
  );
};

// ─── DASHED ARC — partial circle overlay ────────────────────────────────────
const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const draw = interpolate(frame, [delay, delay + 20], [circ * 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const rot = frame * 0.4;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none", transform: `rotate(${rot}deg)`, transformOrigin: "center" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="18 12" strokeDashoffset={draw} opacity={0.5} />
    </svg>
  );
};

// ─── MINT GLOW — dual layer (behind + above screen) ────────────────────────
const MintGlowBehind: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const show = interpolate(frame, [delay, delay + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.13) * 0.03;
  const op = 0.7 + Math.sin(frame * 0.13) * 0.15;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: show * op, transform: `scale(${show * pulse})`, pointerEvents: "none",
    }} />
  );
};

const MintGlowAbove: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const show = interpolate(frame, [delay, delay + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.13) * 0.03;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 65%)`,
      opacity: show * 0.3, transform: `scale(${show * pulse})`, pointerEvents: "none",
      mixBlendMode: "screen",
    }} />
  );
};

// ─── HERO SVG: Wave/Pillow (monochrome, 30+ control points) ────────────────
const WavePillowHero: React.FC<{ x: number; y: number; w: number; h: number; frame: number }> = ({ x, y, w, h, frame }) => {
  const breathe = Math.sin(frame * 0.04) * 5;
  const waveShift = Math.sin(frame * 0.06) * 8;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + breathe, width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 500 400">
        <defs>
          <radialGradient id="wpBg" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#c0c0c0" />
            <stop offset="45%" stopColor="#a0a0a0" />
            <stop offset="100%" stopColor="#707070" />
          </radialGradient>
          <radialGradient id="wpAo" cx="50%" cy="65%">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.12)" />
          </radialGradient>
          <linearGradient id="wpHl" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
          </linearGradient>
          <filter id="wpSh"><feDropShadow dx="0" dy="8" stdDeviation="18" floodColor="rgba(0,0,0,0.15)" /></filter>
        </defs>
        {/* Main pillow shape — soft rounded rectangle with wave indentation */}
        <path d={`M80 100 C80 65, 110 40, 155 35 C200 30, 260 28, 320 32 C380 36, 420 50, 435 80
          C445 100, 448 130, 445 165 C442 200, 430 240, 410 265
          C395 285, ${370 + waveShift} 295, ${340 + waveShift} 300 C${300 + waveShift} 308, ${250 + waveShift} 312, ${200 + waveShift} 308
          C${160 + waveShift} 305, ${120 + waveShift} 295, 100 280
          C80 265, 65 235, 60 200 C55 165, 62 130, 80 100Z`}
          fill="url(#wpBg)" filter="url(#wpSh)" />
        <path d={`M80 100 C80 65, 110 40, 155 35 C200 30, 260 28, 320 32 C380 36, 420 50, 435 80
          C445 100, 448 130, 445 165 C442 200, 430 240, 410 265
          C395 285, ${370 + waveShift} 295, ${340 + waveShift} 300 C${300 + waveShift} 308, ${250 + waveShift} 312, ${200 + waveShift} 308
          C${160 + waveShift} 305, ${120 + waveShift} 295, 100 280
          C80 265, 65 235, 60 200 C55 165, 62 130, 80 100Z`}
          fill="url(#wpAo)" />
        <path d={`M80 100 C80 65, 110 40, 155 35 C200 30, 260 28, 320 32 C380 36, 420 50, 435 80
          C445 100, 448 130, 445 165 C442 200, 430 240, 410 265
          C395 285, ${370 + waveShift} 295, ${340 + waveShift} 300 C${300 + waveShift} 308, ${250 + waveShift} 312, ${200 + waveShift} 308
          C${160 + waveShift} 305, ${120 + waveShift} 295, 100 280
          C80 265, 65 235, 60 200 C55 165, 62 130, 80 100Z`}
          fill="url(#wpHl)" />
        {/* Sleep wave lines across surface */}
        <path d="M130 130 C160 118, 200 112, 250 115 C300 118, 350 125, 390 135" fill="none" stroke="#8a8a8a" strokeWidth={1.8} opacity={0.35} />
        <path d="M120 170 C155 158, 210 150, 265 153 C320 156, 370 165, 400 175" fill="none" stroke="#858585" strokeWidth={1.5} opacity={0.3} />
        <path d="M110 210 C150 198, 215 190, 270 193 C325 196, 375 205, 410 218" fill="none" stroke="#808080" strokeWidth={1.5} opacity={0.28} />
        <path d="M115 248 C155 238, 210 232, 265 235 C315 238, 360 248, 395 260" fill="none" stroke="#7a7a7a" strokeWidth={1.3} opacity={0.25} />
        {/* Soft indent (head impression) */}
        <ellipse cx="260" cy="165" rx="90" ry="50" fill="none" stroke="#6e6e6e" strokeWidth={2} opacity={0.2} />
        <ellipse cx="260" cy="165" rx="55" ry="30" fill="none" stroke="#606060" strokeWidth={1.5} opacity={0.15} />
        {/* Highlight reflection */}
        <ellipse cx="200" cy="90" rx="70" ry="25" fill="white" opacity={0.07} />
        {/* Edge rim light */}
        <path d="M155 35 C200 30, 260 28, 320 32 C380 36, 420 50, 435 80"
          fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.5} />
      </svg>
    </div>
  );
};

// ─── HERO SVG: Neural Constellation (synapses network, monochrome) ─────────
const NeuralConstellationHero: React.FC<{ x: number; y: number; w: number; frame: number }> = ({ x, y, w, frame }) => {
  const breathe = Math.sin(frame * 0.05) * 6;
  // Neuron positions (static layout, organic spread)
  const neurons = [
    { cx: 150, cy: 120 }, { cx: 320, cy: 80 }, { cx: 420, cy: 180 },
    { cx: 100, cy: 280 }, { cx: 280, cy: 250 }, { cx: 400, cy: 320 },
    { cx: 180, cy: 400 }, { cx: 350, cy: 420 }, { cx: 80, cy: 160 },
    { cx: 450, cy: 260 }, { cx: 240, cy: 340 }, { cx: 370, cy: 140 },
  ];
  // Connections between neurons
  const connections = [
    [0, 1], [1, 2], [0, 4], [3, 4], [4, 5], [3, 6], [6, 7], [4, 7],
    [0, 8], [2, 9], [4, 10], [1, 11], [5, 9], [10, 7], [8, 3], [11, 2],
  ];
  const pulsePhase = frame * 0.08;

  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w / 2 + breathe, width: w, height: w }}>
      <svg width={w} height={w} viewBox="0 0 500 500">
        <defs>
          <radialGradient id="nrGl">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity={0.6} />
            <stop offset="100%" stopColor={ACCENT_BRIGHT} stopOpacity={0} />
          </radialGradient>
          <filter id="nrSh"><feDropShadow dx="0" dy="4" stdDeviation="12" floodColor="rgba(0,0,0,0.12)" /></filter>
        </defs>
        {/* Connections with pulse */}
        {connections.map(([a, b], i) => {
          const na = neurons[a];
          const nb = neurons[b];
          const pulse = 0.15 + Math.sin(pulsePhase + i * 0.7) * 0.12;
          return (
            <line key={`c${i}`} x1={na.cx} y1={na.cy} x2={nb.cx} y2={nb.cy}
              stroke="#8a8a8a" strokeWidth={1.5} opacity={pulse} />
          );
        })}
        {/* Signal pulses traveling along connections */}
        {connections.slice(0, 8).map(([a, b], i) => {
          const na = neurons[a];
          const nb = neurons[b];
          const t = ((frame * 0.03 + i * 0.15) % 1);
          const px = na.cx + (nb.cx - na.cx) * t;
          const py = na.cy + (nb.cy - na.cy) * t;
          return (
            <circle key={`p${i}`} cx={px} cy={py} r={3} fill={ACCENT} opacity={0.5 + Math.sin(frame * 0.2 + i) * 0.3} />
          );
        })}
        {/* Neuron bodies */}
        {neurons.map((n, i) => {
          const glow = 0.3 + Math.sin(pulsePhase + i * 1.2) * 0.15;
          const sz = 12 + Math.sin(frame * 0.06 + i * 0.8) * 2;
          return (
            <React.Fragment key={`n${i}`}>
              <circle cx={n.cx} cy={n.cy} r={sz * 2.5} fill="url(#nrGl)" opacity={glow * 0.6} />
              <circle cx={n.cx} cy={n.cy} r={sz} fill="#9a9a9a" filter="url(#nrSh)" />
              <circle cx={n.cx} cy={n.cy} r={sz * 0.6} fill="#b0b0b0" />
              <circle cx={n.cx} cy={n.cy} r={sz * 0.25} fill="#c8c8c8" />
            </React.Fragment>
          );
        })}
        {/* Dendrite branches from major neurons */}
        <path d="M150 120 C130 90, 100 70, 70 55" fill="none" stroke="#858585" strokeWidth={1} opacity={0.3} />
        <path d="M420 180 C450 160, 470 130, 485 100" fill="none" stroke="#858585" strokeWidth={1} opacity={0.3} />
        <path d="M80 160 C50 150, 30 130, 15 105" fill="none" stroke="#808080" strokeWidth={1} opacity={0.25} />
        <path d="M350 420 C380 445, 410 460, 445 470" fill="none" stroke="#808080" strokeWidth={1} opacity={0.25} />
        <path d="M180 400 C160 430, 140 455, 115 475" fill="none" stroke="#7a7a7a" strokeWidth={1} opacity={0.22} />
      </svg>
    </div>
  );
};

// ─── HERO SVG: Moon Crescent (monochrome, complex) ──────────────────────────
const MoonCrescentHero: React.FC<{ x: number; y: number; w: number; frame: number }> = ({ x, y, w, frame }) => {
  const breathe = Math.sin(frame * 0.04) * 4;
  const rot = Math.sin(frame * 0.02) * 2;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w / 2 + breathe, width: w, height: w, transform: `rotate(${rot}deg)` }}>
      <svg width={w} height={w} viewBox="0 0 500 500">
        <defs>
          <radialGradient id="mnBg" cx="35%" cy="40%">
            <stop offset="0%" stopColor="#c8c8c8" />
            <stop offset="50%" stopColor="#a0a0a0" />
            <stop offset="100%" stopColor="#686868" />
          </radialGradient>
          <radialGradient id="mnIn" cx="65%" cy="45%">
            <stop offset="0%" stopColor={BG} stopOpacity={1} />
            <stop offset="80%" stopColor={BG} stopOpacity={0.95} />
            <stop offset="100%" stopColor={BG} stopOpacity={0.6} />
          </radialGradient>
          <filter id="mnSh"><feDropShadow dx="0" dy="6" stdDeviation="15" floodColor="rgba(0,0,0,0.15)" /></filter>
          <radialGradient id="mnGl" cx="30%" cy="38%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
        {/* Full moon base */}
        <circle cx={250} cy={250} r={200} fill="url(#mnBg)" filter="url(#mnSh)" />
        {/* Crescent cutout */}
        <circle cx={330} cy={220} r={170} fill="url(#mnIn)" />
        {/* Surface craters/texture */}
        <circle cx={160} cy={200} r={25} fill="none" stroke="#7a7a7a" strokeWidth={1.5} opacity={0.25} />
        <circle cx={140} cy={310} r={18} fill="none" stroke="#808080" strokeWidth={1.2} opacity={0.2} />
        <circle cx={200} cy={360} r={22} fill="none" stroke="#757575" strokeWidth={1.3} opacity={0.22} />
        <circle cx={120} cy={250} r={12} fill="none" stroke="#858585" strokeWidth={1} opacity={0.18} />
        <circle cx={190} cy={170} r={15} fill="none" stroke="#7e7e7e" strokeWidth={1.2} opacity={0.2} />
        <circle cx={220} cy={280} r={20} fill="none" stroke="#727272" strokeWidth={1.5} opacity={0.2} />
        <circle cx={100} cy={350} r={10} fill="none" stroke="#888888" strokeWidth={1} opacity={0.15} />
        {/* Mare (dark patches) */}
        <ellipse cx={155} cy={235} rx={40} ry={55} fill="rgba(0,0,0,0.04)" />
        <ellipse cx={195} cy={330} rx={30} ry={40} fill="rgba(0,0,0,0.03)" />
        {/* Highlight reflection */}
        <ellipse cx={140} cy={150} rx={50} ry={30} fill="url(#mnGl)" />
        {/* Rim light on crescent edge */}
        <path d="M110 90 C85 130, 65 180, 58 235 C52 290, 60 345, 80 395 C95 430, 120 455, 155 470"
          fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
        {/* Small stars near moon */}
        {[{ cx: 400, cy: 100 }, { cx: 430, cy: 350 }, { cx: 380, cy: 440 }, { cx: 450, cy: 200 }].map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={1.5 + Math.sin(frame * 0.15 + i * 2) * 0.8}
            fill="#8a8a8a" opacity={0.3 + Math.sin(frame * 0.1 + i * 1.5) * 0.15} />
        ))}
      </svg>
    </div>
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" }> = ({ corner }) => (
  <div style={corner === "top-left" ? { position: "absolute", left: 60, top: 60 } : { position: "absolute", right: 60, bottom: 120 }}>
    <svg width={120} height={40} viewBox="0 0 120 40">
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35} fill="#2a2a2a" opacity={0.7} />
      ))}
    </svg>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: Wave/Pillow bottom-right peek + "sommeil" upper-left
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open: fast spring (BIBLE rule 12)
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  // Exit
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.97]);
  const exitOpacity = interpolate(fl, [E - S - 4, E - S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "s1");
  const zoom = interpolate(fl, [0, E - S], [1.03, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  // Hero slides in from off-screen right
  const heroSlide = sp(fl, 2, FPS, SPRINGS.gentle);
  const heroX = interpolate(heroSlide, [0, 1], [1200, 780]);
  const heroY = interpolate(heroSlide, [0, 1], [1600, 1200]);

  // Content opacity (BIBLE rule 26 - no bleed through)
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Screen shake on accent word
  const impactFrame = 10;
  const skD = Math.max(0, 1 - (fl - impactFrame) / 10);
  const skX = fl >= impactFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= impactFrame ? Math.cos(fl * 5.5) * 3 * skD : 0;

  return (
    <AbsoluteFill style={{
      opacity: exitOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoom * cam.wZ}) translate(${cam.wX + openX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — Ghost + Grid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="NUIT" f={fl} s="s1g" fs={340} x={600} y={200} c="rgba(46,232,165,0.025)" fontFamily={interIt} />
          <div style={{ position: "absolute", left: 120, top: 120 }}><GridBg /></div>
        </div>
        {/* Z1 — Curves + Dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <FlowingCurves frame={fl} seed="s1c" />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.06)" sd="s1d" />
        </div>
        {/* Z2 — Wave/Pillow hero (bottom-right peek) */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
          <WavePillowHero x={heroX} y={heroY} w={700} h={560} frame={fl} />
        </div>
        {/* Z3 — Text (no parallax) — upper-left position */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 300, top: 500 }}>
            <SplitReveal text="deep" delay={4} fontSize={38} fontWeight={600} fontFamily={interIt} color={TX} springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 300, top: 560 }}>
            <ChromaticAberration intensity={interpolate(sp(fl, 8, FPS, SPRINGS.elastic), [0, 0.5, 1], [0, 0.8, 0])}>
              <CharStagger text="Sommeil" delay={8} fontSize={110} fontWeight={900} fontFamily={interIt} color={TX} from="scale" springConfig={SPRINGS.elastic} style={{ fontStyle: "italic" }} />
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: 300, top: 700 }}>
            <Typewriter text="restructure ta mémoire" delay={16} speed={1.5} fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower filler — thin progress line */}
          <div style={{ position: "absolute", left: 180, top: 1550, width: 720, height: 2, background: ACCENT, opacity: 0.25 }} />
          <div style={{ position: "absolute", left: 180, top: 1570, fontFamily: interIt, fontSize: 14, fontStyle: "italic", color: TX, opacity: 0.3 }}>sleep · memory · consolidation</div>
        </div>
        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="s1b" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Detail: Neural constellation left + "mémoire" bullets right
// ═════════════════════════════════════════════════════════════════════════════

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const enterOpacity = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOpacity = interpolate(fl, [E - S - 4, E - S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitBlur = interpolate(fl, [E - S - 10, E - S], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "s2");
  const heroX = 320, heroY = 500;
  const glowX = heroX + 50, glowY = heroY - 30;

  return (
    <AbsoluteFill style={{
      opacity: enterOpacity * exitOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120 }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="REPLAY" f={fl} s="s2g" fs={240} x={500} y={350} c="rgba(46,232,165,0.02)" fontFamily={interIt} />
          <div style={{ position: "absolute", left: 120, top: 120 }}><GridBg /></div>
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <FlowingCurves frame={fl} seed="s2c" />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.05)" sd="s2d" />
        </div>
        {/* Z2 — Glow behind + Neural constellation hero + Glow above */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
          <MintGlowBehind cx={glowX} cy={glowY} r={95} frame={fl} delay={4} />
          <NeuralConstellationHero x={heroX} y={heroY} w={560} frame={fl} />
          <MintGlowAbove cx={glowX} cy={glowY} r={90} frame={fl} delay={4} />
        </div>
        {/* Dashed circle over hero */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
          <DashedCircle cx={glowX} cy={glowY} r={100} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text (right side) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Concept label */}
          <div style={{ position: "absolute", left: 620, top: 480 }}>
            <SplitReveal text="mémoire" delay={0} fontSize={48} fontWeight={700} fontFamily={interIt} color={ACCENT} springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
          </div>
          {/* Bullets */}
          {[
            { text: "replay nocturne", delay: 10 },
            { text: "tri sélectif", delay: 22 },
            { text: "consolidation", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 620, top: 580 + i * 55 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{
                  fontFamily: interIt, fontSize: 28, fontWeight: 700, fontStyle: "italic", color: ACCENT,
                  opacity: interpolate(sp(fl, b.delay - 2, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>{">"}</span>
                <CharStagger text={b.text} delay={b.delay} charGap={1} fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} from="left" springConfig={SPRINGS.snappy} style={{ fontStyle: "italic" }} />
              </div>
            </div>
          ))}
          {/* Lower filler */}
          <div style={{ position: "absolute", left: 620, top: 1500, width: 300, height: 2, background: ACCENT, opacity: 0.2 }} />
          <div style={{ position: "absolute", left: 620, top: 1520, fontFamily: interIt, fontSize: 14, fontStyle: "italic", color: TX, opacity: 0.25 }}>neural · processing</div>
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="s2b" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Conclusion: Moon crescent top-center + "ancrage" below
// ═════════════════════════════════════════════════════════════════════════════

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const enterOpacity = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitBlur = interpolate(fl, [E - S - 8, E - S], [0, 8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCamera(frame, "s3");
  const zoom = interpolate(fl, [0, E - S], [1.0, 1.04], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  // Screen shake on accent
  const impactFrame = 8;
  const skD = Math.max(0, 1 - (fl - impactFrame) / 10);
  const skX = fl >= impactFrame ? Math.sin(fl * 4.2) * 3.5 * skD : 0;
  const skY = fl >= impactFrame ? Math.cos(fl * 5.5) * 2.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      opacity: enterOpacity,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120 }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="ANCRER" f={fl} s="s3g" fs={300} x={-50} y={600} c="rgba(46,232,165,0.025)" fontFamily={interIt} />
          <div style={{ position: "absolute", left: 120, top: 120 }}><GridBg /></div>
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <FlowingCurves frame={fl} seed="s3c" />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.05)" sd="s3d" />
        </div>
        {/* Z2 — Moon crescent (top-center) */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
          <MoonCrescentHero x={540} y={400} w={620} frame={fl} />
        </div>
        {/* Dashed arc overlay on moon */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam, "") }}>
          <DashedArc cx={540} cy={400} r={140} frame={fl} delay={4} />
        </div>
        {/* Z3 — Text (below hero) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 240, top: 900 }}>
            <ChromaticAberration intensity={interpolate(sp(fl, 6, FPS, SPRINGS.elastic), [0, 0.5, 1], [0, 0.8, 0])}>
              <CharStagger text="ancrage" delay={6} fontSize={110} fontWeight={900} fontFamily={interIt} color={ACCENT} from="bottom" springConfig={SPRINGS.elastic} style={{ fontStyle: "italic" }} />
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: 240, top: 1040 }}>
            <Typewriter text="chaque nuit renforce." delay={14} speed={1.5} fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower filler — pill labels */}
          <div style={{ position: "absolute", left: 240, top: 1550, display: "flex", gap: 16 }}>
            {["sommeil", "mémoire", "ancrage"].map((label, i) => (
              <div key={i} style={{
                fontFamily: interIt, fontSize: 13, fontStyle: "italic", color: ACCENT,
                padding: "4px 14px", border: `1px solid ${ACCENT}40`, borderRadius: 20, opacity: 0.4,
              }}>{label}</div>
            ))}
          </div>
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="s3b" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const ClinicalScanIter1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      {/* UI Chrome */}
      <div style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 756, top: 154, fontFamily: playfairIt, fontSize: 40, fontStyle: "italic", color: ACCENT }}>EM</div>
        <div style={{ position: "absolute", left: "50%", top: 1770, transform: "translateX(-50%)", fontFamily: playfairIt, fontSize: 24, fontStyle: "italic", color: ACCENT, opacity: 0.7 }}>editmastery</div>
        <Barcode corner={frame < 44 ? "bottom-right" : "top-left"} />
      </div>
      {/* Effects — reduced for light clinical template */}
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.1, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
    </AbsoluteFill>
  );
};
