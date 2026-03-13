/**
 * MBLoop2AiDesign — AI is Replacing Designers (Mono Blob template)
 * Iteration Loop 2: Applies iter1 fixes (blob positioning, camera blur, grid opacity, exit timing)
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
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

const { fontFamily: outfit } = loadOutfit("normal", { weights: ["300", "400", "800"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f2f2f2";
const TX = "#1a1a1a";
const TX2 = "#888888";
const TX3 = "#b0b0b0";
const BLOB = "#0a0a0a";
const GRID_D = "#c8c8c8";
const GRID_L = "#e0e0e0";

// ─── SPRINGS (mono-blob template) ───────────────────────────────────────────
const SP: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
};
const FPS = 24;

// ─── CAMERA (BIBLE: always, but reduced for light bg per MBLOOP-ITER1) ─────
const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}X`, f * 0.012, 0) * 3,
  wY: noise2D(`${s}Y`, f * 0.01, 0.5) * 2,
  wR: noise2D(`${s}R`, f * 0.008, 0.2) * 0.15,
  wZ: 1 + Math.sin(f * 0.05) * 0.001,
});

const prlx = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};

// ─── ORGANIC BLOB (improved asymmetry per MBLOOP-ITER1) ────────────────────
const Blob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({
  size, f, seed, blur = 20,
}) => {
  const r = size / 2;
  // Each control point modulated independently for asymmetry
  const n = (s: string, off: number) => noise2D(`${seed}${s}`, f * 0.015, off);
  const d = [n("a", 0) * 25, n("b", 1) * 20, n("c", 2) * 30, n("d", 3) * 18, n("e", 4) * 22, n("f", 5) * 28];

  const path = `
    M ${r * 0.9 + d[0]} ${r * 0.15 + d[1]}
    C ${r * 1.7 + d[2]} ${r * 0.05}, ${r * 2.1 + d[3]} ${r * 0.55}, ${r * 1.85 + d[0]} ${r * 1.15}
    C ${r * 2.05} ${r * 1.55 + d[4]}, ${r * 1.6 + d[5]} ${r * 2.05}, ${r * 0.95 + d[1]} ${r * 1.95 + d[2]}
    C ${r * 0.35 + d[3]} ${r * 2.1 + d[0]}, ${r * 0.05} ${r * 1.55 + d[5]}, ${r * 0.12 + d[4]} ${r * 1.0}
    C ${r * 0.02 + d[2]} ${r * 0.5 + d[1]}, ${r * 0.35 + d[5]} ${r * 0.1}, ${r * 0.9 + d[0]} ${r * 0.15 + d[1]}
    Z
  `;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={path} fill={BLOB} style={{ filter: `blur(${blur}px)` }} />
    </svg>
  );
};

// ─── DOT GRID (opacity increased per MBLOOP-ITER1) ─────────────────────────
const DotGrid: React.FC<{ diameter: number; opacity: number }> = ({ diameter, opacity }) => {
  const r = diameter / 2;
  const dots: React.ReactNode[] = [];
  for (let x = -r; x <= r; x += 12) {
    for (let y = -r; y <= r; y += 12) {
      if (x * x + y * y <= r * r) {
        dots.push(<circle key={`${x}${y}`} cx={r + x} cy={r + y} r={3} fill={GRID_D} />);
      }
    }
  }
  return <svg width={diameter} height={diameter} style={{ opacity, position: "absolute" }}>{dots}</svg>;
};

// ─── LINE GRID (opacity increased) ─────────────────────────────────────────
const LineGrid: React.FC<{ w: number; h: number; opacity: number }> = ({ w, h, opacity }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= w; x += 20) lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} stroke={GRID_L} strokeWidth={0.5} />);
  for (let y = 0; y <= h; y += 20) lines.push(<line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} stroke={GRID_L} strokeWidth={0.5} />);
  return <svg width={w} height={h} style={{ opacity, position: "absolute" }}>{lines}</svg>;
};

// ─── DASHED BOX ─────────────────────────────────────────────────────────────
const DashedBox: React.FC<{ w: number; h: number; f: number; delay: number }> = ({ w, h, f, delay }) => {
  const p = sp(f, delay, FPS, SP.elastic);
  const perim = 2 * (w + h);
  const off = interpolate(p, [0, 1], [perim, 0]);
  const cp = sp(f, delay + 12, FPS, SP.elastic);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <rect x={1} y={1} width={w - 2} height={h - 2} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" strokeDashoffset={off} />
      </svg>
      <svg width={16} height={22} viewBox="0 0 12 20" style={{
        position: "absolute", right: -8, bottom: -11,
        transform: `scale(${interpolate(cp, [0, 1], [0, 1])})`,
        opacity: interpolate(cp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        transformOrigin: "center center",
      }}>
        <path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} />
      </svg>
    </div>
  );
};

// ─── BEZIER CURVE ───────────────────────────────────────────────────────────
const Curve: React.FC<{ f: number; delay: number; y1: number; y2: number; seed: string }> = ({
  f, delay, y1, y2, seed,
}) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const off = interpolate(p, [0, 1], [1400, 0]);
  return (
    <svg width={1080} height={400} style={{ position: "absolute", left: 0 }}>
      <path d={`M 0 ${y1} C 300 ${y1 + 80}, 780 ${y2 - 60}, 1080 ${y2}`} fill="none" stroke={TX} strokeWidth={14} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={off} />
    </svg>
  );
};

// ─── SPLIT BRAIN SVG (hero visual S2) ───────────────────────────────────────
const SplitBrain: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const leftP = sp(f, delay, FPS, SP.snappy);
  const rightP = sp(f, delay + 6, FPS, SP.snappy);
  const leftScale = interpolate(leftP, [0, 1], [0, 1]);
  const rightScale = interpolate(rightP, [0, 1], [0, 1]);
  const leftOp = interpolate(leftP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const rightOp = interpolate(rightP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <svg width={600} height={700} viewBox="0 0 600 700">
      {/* Left half — circuit/AI */}
      <g style={{ transform: `scale(${leftScale})`, transformOrigin: "300px 350px", opacity: leftOp }}>
        <path d="M300 50 C180 50, 80 150, 60 280 C40 400, 80 520, 150 600 L280 650 L300 650 L300 50Z" fill={BLOB} />
        {/* Circuit lines */}
        <line x1="120" y1="200" x2="200" y2="200" stroke={BG} strokeWidth={2} />
        <line x1="200" y1="200" x2="200" y2="300" stroke={BG} strokeWidth={2} />
        <line x1="120" y1="350" x2="250" y2="350" stroke={BG} strokeWidth={2} />
        <line x1="250" y1="350" x2="250" y2="450" stroke={BG} strokeWidth={2} />
        <line x1="150" y1="500" x2="270" y2="500" stroke={BG} strokeWidth={2} />
        <circle cx="200" cy="200" r={6} fill={BG} />
        <circle cx="250" cy="350" r={6} fill={BG} />
        <circle cx="200" cy="300" r={4} fill={BG} />
        <rect x="100" y="280" width={20} height={20} fill={BG} opacity={0.5} />
        <rect x="230" y="430" width={15} height={15} fill={BG} opacity={0.4} />
      </g>
      {/* Right half — organic/human */}
      <g style={{ transform: `scale(${rightScale})`, transformOrigin: "300px 350px", opacity: rightOp }}>
        <path d="M300 50 L300 650 L320 650 L450 600 C520 520, 560 400, 540 280 C520 150, 420 50, 300 50Z" fill={BLOB} />
        {/* Organic curves */}
        <path d="M350 180 C380 200, 420 250, 400 300 C380 350, 340 320, 350 280" fill="none" stroke={BG} strokeWidth={2} />
        <path d="M380 380 C420 400, 450 450, 430 500 C410 530, 370 510, 380 470" fill="none" stroke={BG} strokeWidth={2} />
        <path d="M340 500 C360 520, 400 560, 380 580" fill="none" stroke={BG} strokeWidth={2} />
        <circle cx="400" cy="230" r={8} fill={BG} opacity={0.3} />
        <circle cx="430" cy="430" r={6} fill={BG} opacity={0.3} />
      </g>
      {/* Center divide line */}
      <line x1="300" y1="50" x2="300" y2="650" stroke={BG} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />
    </svg>
  );
};

// ─── HAND WITH PAINTBRUSH (hero visual S3) ──────────────────────────────────
const HandPaintbrush: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const handP = sp(f, delay, FPS, SP.snappy);
  const heartP = sp(f, delay + 8, FPS, SP.wobbly);
  const handScale = interpolate(handP, [0, 1], [0, 1]);
  const heartScale = interpolate(heartP, [0, 1], [0, 1]);
  const handOp = interpolate(handP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <svg width={500} height={400} viewBox="0 0 500 400">
      {/* Hand holding brush */}
      <g style={{ transform: `scale(${handScale})`, transformOrigin: "250px 300px", opacity: handOp }}>
        {/* Arm */}
        <path d="M100 380 C120 340, 150 300, 180 280 L200 260 L220 270 L200 290 C180 310, 160 340, 150 380Z" fill={BLOB} />
        {/* Hand */}
        <path d="M200 260 C210 240, 230 230, 250 235 L280 240 L270 260 L240 255 C230 255, 220 260, 220 270Z" fill={BLOB} />
        {/* Brush handle */}
        <rect x="270" y="220" width={8} height={60} rx={3} fill={BLOB} transform="rotate(-20, 274, 250)" />
        {/* Brush tip */}
        <path d="M282 218 L290 195 L278 195 Z" fill={BLOB} transform="rotate(-20, 283, 206)" />
      </g>
      {/* Heart shape being painted */}
      <g style={{ transform: `scale(${heartScale})`, transformOrigin: "350px 120px" }}>
        <path d="M350 180 C350 180, 310 130, 310 100 C310 70, 340 50, 350 80 C360 50, 390 70, 390 100 C390 130, 350 180, 350 180Z" fill={BLOB} />
      </g>
    </svg>
  );
};

// ─── WORD CASCADE (reusable) ────────────────────────────────────────────────
const Words: React.FC<{
  words: Array<{ text: string; kw: boolean; size?: number }>;
  f: number; delay: number; x: number; y: number;
}> = ({ words, f, delay, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {words.map((w, i) => {
      const d = delay + i * 4;
      const p = sp(f, d, FPS, SP.snappy);
      const sc = interpolate(p, [0, 1], [0.3, 1]);
      const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      const sz = w.size || (w.kw ? 88 : 48);
      let pulse = 1;
      if (w.kw) {
        const pp = sp(f, d + 8, FPS, SP.wobbly);
        pulse = interpolate(pp, [0, 0.5, 1], [1, 1.12, 1]);
      }
      return (
        <div key={i} style={{
          fontFamily: outfit, fontSize: sz, fontWeight: w.kw ? 800 : 300,
          color: w.kw ? TX : TX2, transform: `scale(${sc * pulse})`,
          opacity: op, lineHeight: 1.0, transformOrigin: "center center",
        }}>{w.text}</div>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// SCENES
// ═══════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 36, fl = frame - S;
  if (fl < -4 || fl > E + 4) return null;
  const cam = useCam(fl, "c1");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [15, 0]);
  // Exit at END-8 per MBLOOP-ITER1
  const eP = interpolate(fl, [E - 8, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const gridOp = interpolate(fl, [2, 16], [0, 0.10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotOp = interpolate(fl, [2, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [6, 8, 16, 18], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — line grid */}
      <div style={{ position: "absolute", left: 200 + p0.x, top: 400 + p0.y }}>
        <LineGrid w={680} h={900} opacity={gridOp} />
      </div>
      {/* Z1 — dot grid + curve */}
      <div style={{ position: "absolute", left: 540 - 200 + p1.x, top: 650 + p1.y }}>
        <DotGrid diameter={400} opacity={dotOp} />
      </div>
      <div style={{ position: "absolute", top: 1200 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={4} y1={80} y2={120} seed="s1" />
      </div>
      {/* Z2 — Text with chromatic on AI */}
      <div style={{ position: "absolute", left: 540, top: 700, transform: "translateX(-50%)" }}>
        <ChromaticAberration intensity={chrI * 3}>
          <div style={{ fontFamily: outfit, fontSize: 96, fontWeight: 800, color: TX,
            transform: `scale(${interpolate(sp(fl, 6, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 6, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transformOrigin: "center center" }}>AI</div>
        </ChromaticAberration>
      </div>
      <Words words={[
        { text: "creates faster", kw: false, size: 48 },
        { text: "than you", kw: false, size: 44 },
      ]} f={fl} delay={10} x={540} y={820} />
      {/* Z4 — thread blob top-right (200px, 50% off-screen) */}
      <div style={{ position: "absolute", left: 880 + p4.x, top: -60 + p4.y, transform: `rotate(${noise2D("b1r", fl * 0.01, 0) * 12}deg)` }}>
        <Blob size={200} f={fl} seed="tb1" blur={18} />
      </div>
      {/* Z0 — accent blob bottom-left */}
      <div style={{ position: "absolute", left: -80 + p0.x, top: 1650 + p0.y }}>
        <Blob size={180} f={fl} seed="ab1" blur={16} />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 32, E = 72, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c2");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [-15, 0]);
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const gridOp = interpolate(fl, [2, 16], [0, 0.10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [12, 14, 22, 24], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — line grid */}
      <div style={{ position: "absolute", left: 190 + p0.x, top: 350 + p0.y }}>
        <LineGrid w={700} h={900} opacity={gridOp} />
      </div>
      {/* Z2 — Split brain illustration (960px hero!) */}
      <div style={{ position: "absolute", left: 540 - 300 + p2.x, top: 150 + p2.y }}>
        <SplitBrain f={fl} delay={4} />
      </div>
      {/* Z3 — Text (anchored) */}
      <div style={{ position: "absolute", left: 540, top: 1300, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: outfit, fontSize: 44, fontWeight: 300, color: TX2, textAlign: "center",
          transform: `scale(${interpolate(sp(fl, 12, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 12, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
          but can it
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: 1370, transform: "translateX(-50%)" }}>
        <ChromaticAberration intensity={chrI * 4}>
          <div style={{ fontFamily: outfit, fontSize: 92, fontWeight: 800, color: TX, textAlign: "center",
            transform: `scale(${interpolate(sp(fl, 16, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 16, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transformOrigin: "center center" }}>THINK</div>
        </ChromaticAberration>
      </div>
      {/* Z4 — thread blob right edge (300px, 40% off-screen) */}
      <div style={{ position: "absolute", left: 880 + p4.x, top: 180 + p4.y, transform: `rotate(${noise2D("b2r", fl * 0.01, 0) * 10}deg)` }}>
        <Blob size={300} f={fl} seed="tb2" blur={20} />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 108, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c3");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oYo = interpolate(oP, [0, 1], [15, 0]);
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [2, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY + oYo + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — thread blob left edge (320px, 40% off) */}
      <div style={{ position: "absolute", left: -120 + p0.x, top: 300 + p0.y }}>
        <Blob size={320} f={fl} seed="tb3" blur={22} />
      </div>
      {/* Z1 — dot grid behind illustration */}
      <div style={{ position: "absolute", left: 540 - 175 + p1.x, top: 450 + p1.y }}>
        <DotGrid diameter={350} opacity={dotOp} />
      </div>
      {/* Z2 — dashed box + hand/brush illustration */}
      <div style={{ position: "absolute", left: 540 - 350 + p2.x, top: 350 + p2.y }}>
        <DashedBox w={700} h={500} f={fl} delay={4} />
        <div style={{ position: "absolute", left: 100, top: 50 }}>
          <HandPaintbrush f={fl} delay={16} />
        </div>
      </div>
      {/* Z3 — Text */}
      <Words words={[
        { text: "Creativity requires", kw: false, size: 44 },
        { text: "EMPATHY", kw: true, size: 88 },
      ]} f={fl} delay={22} x={540} y={1350} />
      {/* Z4 — accent blob top-right */}
      <div style={{ position: "absolute", left: 930 + p4.x, top: -40 + p4.y }}>
        <Blob size={150} f={fl} seed="ab3" blur={15} />
      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 104, E = 144, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c4");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [15, 0]);
  // Screen shake on DISAPPEAR (f16)
  const skD = Math.max(0, 1 - (fl - 16) / 10);
  const skX = fl >= 16 ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= 16 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  // Exit with blur for cinematic close
  const eP = interpolate(fl, [dur - 10, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = eP * 4;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [2, 16], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [16, 18, 26, 28], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const disP = sp(fl, 16, FPS, SP.elastic);
  const disSc = interpolate(disP, [0, 1], [2.0, 1]);
  const disOp = interpolate(disP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB + eB}px)`, opacity: eO }}>
      {/* Z0 — thread blob bottom-center */}
      <div style={{ position: "absolute", left: 540 - 125 + p0.x, top: 1720 + p0.y }}>
        <Blob size={250} f={fl} seed="tb4" blur={20} />
      </div>
      {/* Z1 — dot grid + curve */}
      <div style={{ position: "absolute", left: 540 - 250 + p1.x, top: 550 + p1.y }}>
        <DotGrid diameter={500} opacity={dotOp} />
      </div>
      <div style={{ position: "absolute", top: 500 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={4} y1={250} y2={50} seed="s4" />
      </div>
      {/* Z3 — Text */}
      <Words words={[
        { text: "Adapt", kw: true, size: 88 },
        { text: "or", kw: false, size: 42 },
      ]} f={fl} delay={6} x={540} y={800} />
      {/* DISAPPEAR with chromatic + box */}
      <div style={{ position: "absolute", left: 540 - 250, top: 1010 }}>
        <DashedBox w={500} h={140} f={fl} delay={20} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1040, transform: "translateX(-50%)" }}>
        <ChromaticAberration intensity={chrI * 5}>
          <div style={{ fontFamily: outfit, fontSize: 96, fontWeight: 800, color: TX,
            transform: `scale(${disSc})`, opacity: disOp, transformOrigin: "center center" }}>
            DISAPPEAR
          </div>
        </ChromaticAberration>
      </div>
      {/* Watermark */}
      <div style={{ position: "absolute", bottom: 60, left: 540, transform: "translateX(-50%)",
        fontFamily: inter, fontSize: 20, fontWeight: 400, color: TX3,
        opacity: interpolate(fl, [24, 30], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        iteration test
      </div>
      {/* Z4 — accent blob top-left */}
      <div style={{ position: "absolute", left: -80 + p4.x, top: -50 + p4.y }}>
        <Blob size={200} f={fl} seed="ab4" blur={16} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

export const MBLoop2AiDesign: React.FC = () => {
  const frame = useCurrentFrame();
  const llP = interpolate(frame, [20, 50, 90, 120], [0, 0.2, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = frame % 72 < 12 ? interpolate(frame % 72, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Ghost t="DESIGN" f={frame} s="mb2g" fs={260} x={-40} y={350} r={-2} c="rgba(26,26,26,0.035)" fontFamily={outfit} />
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Dots f={frame} n={10} c={GRID_D} sp={0.25} sd="mb2" />
      <Bokeh f={frame} n={4} c={TX2} sd="mb2bk" />
      <LightLeak progress={llP} color="#d0d0d0" />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.2)" />
    </AbsoluteFill>
  );
};
