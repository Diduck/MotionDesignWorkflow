/**
 * MBLoop4Sleep — Sleep Kills Creativity — Or Does It?
 * Iteration 4: No ghost, bigger SVGs, tight scatter, immediate entries,
 * 4 different layout types, ChromaticAberration keyword-only
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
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
  Dots,
  Bokeh,
  ChromaticAberration,
} from "../lib/effects";
import { sp } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

const { fontFamily: outfit } = loadOutfit("normal", { weights: ["300", "400", "800"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400"], subsets: ["latin"] });

const BG = "#f2f2f2";
const TX = "#1a1a1a";
const TX2 = "#888888";
const TX3 = "#b0b0b0";
const BLOB = "#0a0a0a";
const GRID_D = "#c8c8c8";
const GRID_L = "#e0e0e0";

const SP: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
};
const FPS = 24;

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

// ─── BLOB ───────────────────────────────────────────────────────────────────
const Blob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({
  size, f, seed, blur = 20,
}) => {
  const r = size / 2;
  const n = (s: string, off: number) => noise2D(`${seed}${s}`, f * 0.015, off);
  const d = [n("a", 0) * 25, n("b", 1) * 20, n("c", 2) * 30, n("d", 3) * 18, n("e", 4) * 22, n("f", 5) * 28];
  const path = `M ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} C ${r * 1.7 + d[2]} ${r * 0.05}, ${r * 2.1 + d[3]} ${r * 0.55}, ${r * 1.85 + d[0]} ${r * 1.15} C ${r * 2.05} ${r * 1.55 + d[4]}, ${r * 1.6 + d[5]} ${r * 2.05}, ${r * 0.95 + d[1]} ${r * 1.95 + d[2]} C ${r * 0.35 + d[3]} ${r * 2.1 + d[0]}, ${r * 0.05} ${r * 1.55 + d[5]}, ${r * 0.12 + d[4]} ${r * 1.0} C ${r * 0.02 + d[2]} ${r * 0.5 + d[1]}, ${r * 0.35 + d[5]} ${r * 0.1}, ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} Z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={path} fill={BLOB} style={{ filter: `blur(${blur}px)` }} />
    </svg>
  );
};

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

const LineGrid: React.FC<{ w: number; h: number; opacity: number }> = ({ w, h, opacity }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= w; x += 20) lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} stroke={GRID_L} strokeWidth={0.5} />);
  for (let y = 0; y <= h; y += 20) lines.push(<line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} stroke={GRID_L} strokeWidth={0.5} />);
  return <svg width={w} height={h} style={{ opacity, position: "absolute" }}>{lines}</svg>;
};

const DashedBox: React.FC<{ w: number; h: number; f: number; delay: number; children?: React.ReactNode }> = ({ w, h, f, delay, children }) => {
  const p = sp(f, delay, FPS, SP.elastic);
  const perim = 2 * (w + h);
  const off = interpolate(p, [0, 1], [perim, 0]);
  const cp = sp(f, delay + 12, FPS, SP.elastic);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <rect x={1} y={1} width={w - 2} height={h - 2} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" strokeDashoffset={off} />
      </svg>
      {children && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>}
      <svg width={16} height={22} viewBox="0 0 12 20" style={{
        position: "absolute", right: -8, bottom: -11,
        transform: `scale(${interpolate(cp, [0, 1], [0, 1])})`,
        opacity: interpolate(cp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} />
      </svg>
    </div>
  );
};

const Curve: React.FC<{ f: number; delay: number; y1: number; y2: number }> = ({ f, delay, y1, y2 }) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const off = interpolate(p, [0, 1], [1400, 0]);
  return (
    <svg width={1080} height={400} style={{ position: "absolute", left: 0 }}>
      <path d={`M 0 ${y1} C 300 ${y1 + 80}, 780 ${y2 - 60}, 1080 ${y2}`} fill="none" stroke={TX} strokeWidth={14} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={off} />
    </svg>
  );
};

// ─── MOON BRAIN (S2 hero — 450px) ───────────────────────────────────────────
const MoonBrain: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const p = sp(f, delay, FPS, SP.gentle);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={450} height={450} viewBox="0 0 450 450" style={{ transform: `scale(${sc})`, opacity: op, transformOrigin: "center center" }}>
      {/* Crescent moon */}
      <path d="M225 20 C340 20, 430 110, 430 225 C430 340, 340 430, 225 430 C110 430, 20 340, 20 225 C20 110, 110 20, 225 20 Z" fill={BLOB} />
      <path d="M280 50 C200 80, 140 160, 140 225 C140 290, 200 370, 280 400 C360 370, 400 310, 400 225 C400 140, 360 80, 280 50 Z" fill={BG} />
      {/* Brain inside crescent */}
      <g transform="translate(60, 80)">
        {/* Left hemisphere */}
        <path d="M120 40 C80 40, 40 70, 35 120 C30 170, 50 220, 80 250 C100 270, 120 280, 140 270 L140 40 Z" fill={BLOB} />
        {/* Right hemisphere */}
        <path d="M140 40 L140 270 C160 280, 180 270, 200 250 C230 220, 250 170, 245 120 C240 70, 200 40, 160 40 Z" fill={BLOB} />
        {/* Sulci lines */}
        <path d="M80 100 C100 95, 120 110, 135 100" fill="none" stroke={BG} strokeWidth={2.5} />
        <path d="M60 160 C80 150, 110 170, 135 155" fill="none" stroke={BG} strokeWidth={2.5} />
        <path d="M75 210 C95 200, 120 220, 135 210" fill="none" stroke={BG} strokeWidth={2.5} />
        <path d="M145 100 C165 95, 185 110, 210 105" fill="none" stroke={BG} strokeWidth={2.5} />
        <path d="M145 155 C170 150, 195 165, 220 160" fill="none" stroke={BG} strokeWidth={2.5} />
        <path d="M145 210 C165 200, 190 215, 210 210" fill="none" stroke={BG} strokeWidth={2.5} />
        {/* Central fissure */}
        <line x1={140} y1={40} x2={140} y2={270} stroke={BG} strokeWidth={1.5} />
      </g>
      {/* Small stars around moon */}
      {[{ x: 60, y: 60 }, { x: 100, y: 380 }, { x: 350, y: 100 }].map((s, i) => (
        <g key={i} transform={`translate(${s.x}, ${s.y})`}>
          <path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill={BLOB} />
        </g>
      ))}
    </svg>
  );
};

// ─── BROKEN CLOCK (S3 hero — 350px inside box) ─────────────────────────────
const BrokenClock: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const p = sp(f, delay, FPS, SP.snappy);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={320} height={360} viewBox="0 0 320 360" style={{ transform: `scale(${sc})`, opacity: op, transformOrigin: "center center" }}>
      {/* Clock body */}
      <circle cx={160} cy={190} r={130} fill="none" stroke={BLOB} strokeWidth={10} />
      <circle cx={160} cy={190} r={120} fill="none" stroke={BLOB} strokeWidth={2} />
      {/* Clock face — hour marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x1 = 160 + Math.cos(angle) * 100;
        const y1 = 190 + Math.sin(angle) * 100;
        const x2 = 160 + Math.cos(angle) * 115;
        const y2 = 190 + Math.sin(angle) * 115;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={BLOB} strokeWidth={4} />;
      })}
      {/* Hands — 3:00 AM */}
      <line x1={160} y1={190} x2={160} y2={100} stroke={BLOB} strokeWidth={6} strokeLinecap="round" />
      <line x1={160} y1={190} x2={230} y2={190} stroke={BLOB} strokeWidth={4} strokeLinecap="round" />
      <circle cx={160} cy={190} r={8} fill={BLOB} />
      {/* Crack line through face */}
      <path d="M100 120 L140 170 L120 200 L155 240 L135 280" fill="none" stroke={BLOB} strokeWidth={3} strokeLinecap="round" />
      {/* Bell/legs */}
      <ellipse cx={90} cy={60} rx={25} ry={15} fill="none" stroke={BLOB} strokeWidth={4} />
      <ellipse cx={230} cy={60} rx={25} ry={15} fill="none" stroke={BLOB} strokeWidth={4} />
      <line x1={90} y1={60} x2={130} y2={90} stroke={BLOB} strokeWidth={4} />
      <line x1={230} y1={60} x2={190} y2={90} stroke={BLOB} strokeWidth={4} />
      {/* Feet */}
      <line x1={110} y1={320} x2={100} y2={350} stroke={BLOB} strokeWidth={5} strokeLinecap="round" />
      <line x1={210} y1={320} x2={220} y2={350} stroke={BLOB} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

// ─── PILLOW + STARS (S4 accent — 300px) ─────────────────────────────────────
const PillowStars: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const p = sp(f, delay, FPS, SP.gentle);
  const sc = interpolate(p, [0, 1], [0.5, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const floatY = Math.sin(f * 0.08) * 5;
  return (
    <svg width={300} height={250} viewBox="0 0 300 250" style={{ transform: `scale(${sc}) translateY(${floatY}px)`, opacity: op, transformOrigin: "center bottom" }}>
      {/* Pillow shape */}
      <path d="M40 120 C40 80, 80 60, 150 60 C220 60, 260 80, 260 120 C260 160, 220 180, 150 180 C80 180, 40 160, 40 120 Z" fill={BLOB} />
      {/* Pillow crease */}
      <path d="M100 90 C130 100, 170 100, 200 90" fill="none" stroke={BG} strokeWidth={2} opacity={0.3} />
      {/* Stars above */}
      {[{ x: 80, y: 30 }, { x: 150, y: 10 }, { x: 220, y: 25 }, { x: 120, y: 45 }, { x: 190, y: 40 }].map((s, i) => {
        const sp2 = Math.sin(f * 0.1 + i * 1.5) * 3;
        return (
          <g key={i} transform={`translate(${s.x}, ${s.y + sp2})`}>
            <path d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z" fill={BLOB} opacity={0.6 + i * 0.08} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── WORD CASCADE ───────────────────────────────────────────────────────────
const Words: React.FC<{
  words: Array<{ text: string; kw: boolean; size?: number }>;
  f: number; delay: number; x: number; y: number;
  fromDir?: "top" | "left" | "right" | "bottom";
}> = ({ words, f, delay, x, y, fromDir = "top" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {words.map((w, i) => {
      const d = delay + i * 4;
      const p = sp(f, d, FPS, SP.snappy);
      const sc = interpolate(p, [0, 1], [0.3, 1]);
      const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      const sz = w.size || (w.kw ? 88 : 48);
      const dirOff = fromDir === "left" ? interpolate(p, [0, 1], [-80, 0])
        : fromDir === "right" ? interpolate(p, [0, 1], [80, 0])
        : fromDir === "bottom" ? interpolate(p, [0, 1], [60, 0])
        : 0;
      const dirProp = (fromDir === "left" || fromDir === "right") ? "translateX" : "translateY";
      let pulse = 1;
      if (w.kw) {
        const pp = sp(f, d + 8, FPS, SP.wobbly);
        pulse = interpolate(pp, [0, 0.5, 1], [1, 1.12, 1]);
      }
      return (
        <div key={i} style={{
          fontFamily: outfit, fontSize: sz, fontWeight: w.kw ? 800 : 300,
          color: w.kw ? TX : TX2, transform: `scale(${sc * pulse}) ${dirProp}(${dirOff}px)`,
          opacity: op, lineHeight: 1.0,
        }}>{w.text}</div>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// S1 — Full-bleed text centered + dashed box below + curve at bottom
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 36, fl = frame - S;
  if (fl < -4 || fl > E + 4) return null;
  const cam = useCam(fl, "s1");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oYd = interpolate(oP, [0, 1], [-15, 0]);
  const eP = interpolate(fl, [E - 8, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 12], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY + oYd + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z1 — dot grid */}
      <div style={{ position: "absolute", left: 540 - 225 + p1.x, top: 525 + p1.y }}>
        <DotGrid diameter={450} opacity={dotOp} />
      </div>
      {/* Z1 — curve at bottom */}
      <div style={{ position: "absolute", top: 1100 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={8} y1={50} y2={100} />
      </div>
      {/* Z3 — Main text */}
      <Words words={[
        { text: "You sleep", kw: false, size: 48 },
        { text: "8 HOURS", kw: true, size: 110 },
        { text: "and call it", kw: false, size: 42 },
        { text: "productive", kw: false, size: 44 },
      ]} f={fl} delay={2} x={540} y={500} />
      {/* Z2 — Dashed box */}
      <div style={{ position: "absolute", left: 540 - 250, top: 1200 }}>
        <DashedBox w={500} h={100} f={fl} delay={14}>
          <div style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TX2,
            opacity: interpolate(sp(fl, 18, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
            really?
          </div>
        </DashedBox>
      </div>
      {/* Z4 — blob top-right */}
      <div style={{ position: "absolute", left: 860 + p4.x, top: -40 + p4.y }}>
        <Blob size={250} f={fl} seed="s41" blur={20} />
      </div>
      {/* Z0 — blob bottom-left */}
      <div style={{ position: "absolute", left: -60 + p0.x, top: 1600 + p0.y }}>
        <Blob size={200} f={fl} seed="s41b" blur={18} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S2 — Split: text LEFT + MoonBrain RIGHT + bottom text
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 32, E = 72, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "s2");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [-20, 0]);
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const gridOp = interpolate(fl, [0, 14], [0, 0.10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — line grid */}
      <div style={{ position: "absolute", left: 30 + p0.x, top: 300 + p0.y }}>
        <LineGrid w={500} h={700} opacity={gridOp} />
      </div>
      {/* Z0 — blob left */}
      <div style={{ position: "absolute", left: -70 + p0.x, top: 200 + p0.y }}>
        <Blob size={280} f={fl} seed="s42" blur={22} />
      </div>
      {/* Z2 — MoonBrain (right side, 450px) */}
      <div style={{ position: "absolute", left: 500 + p2.x, top: 350 + p2.y }}>
        <MoonBrain f={fl} delay={2} />
      </div>
      {/* Z3 — Text left */}
      <Words words={[
        { text: "Your brain", kw: false, size: 40 },
        { text: "REBUILDS", kw: true, size: 80 },
        { text: "while you", kw: false, size: 38 },
        { text: "dream", kw: false, size: 44 },
      ]} f={fl} delay={2} x={260} y={500} fromDir="left" />
      {/* Z3 — Bottom text */}
      <Words words={[
        { text: "memory", kw: true, size: 64 },
        { text: "consolidation", kw: false, size: 36 },
      ]} f={fl} delay={16} x={540} y={1300} />
      {/* Z4 — blob bottom-right */}
      <div style={{ position: "absolute", left: 900 + p4.x, top: 1450 + p4.y }}>
        <Blob size={160} f={fl} seed="s42b" blur={16} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S3 — Box centered with BrokenClock inside, text above + below
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 108, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "s3");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  // Screen shake on IDEAS (f18)
  const skD = Math.max(0, 1 - (fl - 18) / 10);
  const skX = fl >= 18 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 18 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [18, 20, 28, 30], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + skX}px, ${cam.wY + skY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — blob left */}
      <div style={{ position: "absolute", left: -80 + p0.x, top: 1000 + p0.y }}>
        <Blob size={240} f={fl} seed="s43" blur={20} />
      </div>
      {/* Z1 — dot grid */}
      <div style={{ position: "absolute", left: 540 - 190 + p1.x, top: 510 + p1.y }}>
        <DotGrid diameter={380} opacity={dotOp} />
      </div>
      {/* Z3 — "Skip it" text above */}
      <Words words={[{ text: "Skip it", kw: false, size: 44 }]} f={fl} delay={2} x={540} y={330} />
      {/* Z2 — Dashed box with clock inside */}
      <div style={{ position: "absolute", left: 540 - 300 + p2.x, top: 480 + p2.y }}>
        <DashedBox w={600} h={450} f={fl} delay={4}>
          <BrokenClock f={fl} delay={8} />
        </DashedBox>
      </div>
      {/* Z3 — Text below with chromatic on IDEAS */}
      <div style={{ position: "absolute", left: 540, top: 1100, transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: outfit, fontSize: 42, fontWeight: 300, color: TX2,
          transform: `scale(${interpolate(sp(fl, 14, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 14, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>and your</div>
        <ChromaticAberration intensity={chrI * 4}>
          <div style={{ fontFamily: outfit, fontSize: 96, fontWeight: 800, color: TX,
            transform: `scale(${interpolate(sp(fl, 18, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 18, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            lineHeight: 1.0,
          }}>IDEAS</div>
        </ChromaticAberration>
        <div style={{ fontFamily: outfit, fontSize: 40, fontWeight: 300, color: TX2,
          transform: `scale(${interpolate(sp(fl, 22, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 22, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>break too</div>
      </div>
      {/* Z4 — blob top-right */}
      <div style={{ position: "absolute", left: 850 + p4.x, top: -30 + p4.y }}>
        <Blob size={220} f={fl} seed="s43b" blur={18} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S4 — Text dominant + pillow accent bottom-right + curve
// ═══════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 104, E = 144, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "s4");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  // Screen shake on SLEEP (f8)
  const skD = Math.max(0, 1 - (fl - 8) / 10);
  const skX = fl >= 8 ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= 8 ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const eP = interpolate(fl, [dur - 10, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = eP * 4;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [8, 10, 20, 22], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB + eB}px)`, opacity: eO }}>
      {/* Z1 — curve top */}
      <div style={{ position: "absolute", top: 0 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={0} y1={250} y2={300} />
      </div>
      {/* Z1 — dot grid */}
      <div style={{ position: "absolute", left: 540 - 250 + p1.x, top: 450 + p1.y }}>
        <DotGrid diameter={500} opacity={dotOp} />
      </div>
      {/* Z0 — line grid bottom-right */}
      <div style={{ position: "absolute", left: 580 + p0.x, top: 950 + p0.y }}>
        <LineGrid w={400} h={400} opacity={0.08} />
      </div>
      {/* Z3 — Main text */}
      <div style={{ position: "absolute", left: 540, top: 480, transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: outfit, fontSize: 88, fontWeight: 800, color: TX,
          transform: `scale(${interpolate(sp(fl, 2, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 2, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          lineHeight: 1.0,
        }}>Protect</div>
        <div style={{ fontFamily: outfit, fontSize: 40, fontWeight: 300, color: TX2,
          transform: `scale(${interpolate(sp(fl, 5, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 5, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>your</div>
        <ChromaticAberration intensity={chrI * 5}>
          <div style={{ fontFamily: outfit, fontSize: 120, fontWeight: 800, color: TX,
            transform: `scale(${interpolate(sp(fl, 8, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 8, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            lineHeight: 1.0,
          }}>SLEEP</div>
        </ChromaticAberration>
      </div>
      {/* Z2 — Pillow+stars (bottom-right accent) */}
      <div style={{ position: "absolute", left: 580 + p2.x, top: 1150 + p2.y }}>
        <PillowStars f={fl} delay={12} />
      </div>
      {/* Watermark */}
      <div style={{ position: "absolute", bottom: 60, left: 540, transform: "translateX(-50%)",
        fontFamily: inter, fontSize: 20, fontWeight: 400, color: TX3,
        opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        iteration test
      </div>
      {/* Z4 — blob top-left */}
      <div style={{ position: "absolute", left: -40 + p4.x, top: -30 + p4.y }}>
        <Blob size={200} f={fl} seed="s44" blur={16} />
      </div>
      {/* Z0 — blob bottom */}
      <div style={{ position: "absolute", left: 900 + p0.x, top: 1650 + p0.y }}>
        <Blob size={220} f={fl} seed="s44b" blur={20} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
export const MBLoop4Sleep: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* NO Ghost text — disabled per MBLOOP-ITER3 for light bg */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Dots f={frame} n={10} c={GRID_D} sp={0.25} sd="mb4" />
      <Bokeh f={frame} n={4} c={TX2} sd="mb4bk" />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.2)" />
    </AbsoluteFill>
  );
};
