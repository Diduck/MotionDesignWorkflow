/**
 * MBLoop3Compound — Compound Interest Is Boring Until It's Not
 * Iteration 3: Varied layouts, no LightLeak/ScanLineFlash, reduced ghost,
 * content fills vertical space, mixed entry directions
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
  ChromaticAberration,
} from "../lib/effects";
import { sp } from "../lib/toolkit";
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

// ─── SPRINGS ────────────────────────────────────────────────────────────────
const SP: Record<string, SpringConfig> = {
  snappy: { mass: 0.5, damping: 18, stiffness: 200 },
  elastic: { mass: 0.8, damping: 10, stiffness: 180 },
  heavy: { mass: 1.5, damping: 22, stiffness: 160 },
  gentle: { mass: 1.2, damping: 28, stiffness: 80 },
  wobbly: { mass: 0.6, damping: 8, stiffness: 150 },
};
const FPS = 24;

// ─── CAMERA (reduced for light bg) ─────────────────────────────────────────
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

// ─── ORGANIC BLOB ───────────────────────────────────────────────────────────
const Blob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({
  size, f, seed, blur = 20,
}) => {
  const r = size / 2;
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

// ─── DOT GRID ───────────────────────────────────────────────────────────────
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

// ─── LINE GRID ──────────────────────────────────────────────────────────────
const LineGrid: React.FC<{ w: number; h: number; opacity: number }> = ({ w, h, opacity }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= w; x += 20) lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} stroke={GRID_L} strokeWidth={0.5} />);
  for (let y = 0; y <= h; y += 20) lines.push(<line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} stroke={GRID_L} strokeWidth={0.5} />);
  return <svg width={w} height={h} style={{ opacity, position: "absolute" }}>{lines}</svg>;
};

// ─── DASHED BOX ─────────────────────────────────────────────────────────────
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

// ─── BEZIER CURVE ───────────────────────────────────────────────────────────
const Curve: React.FC<{ f: number; delay: number; y1: number; y2: number }> = ({ f, delay, y1, y2 }) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const off = interpolate(p, [0, 1], [1400, 0]);
  return (
    <svg width={1080} height={400} style={{ position: "absolute", left: 0 }}>
      <path d={`M 0 ${y1} C 300 ${y1 + 80}, 780 ${y2 - 60}, 1080 ${y2}`} fill="none" stroke={TX} strokeWidth={14} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={off} />
    </svg>
  );
};

// ─── COIN STACK SVG (thread element — grows across scenes) ──────────────────
const CoinStack: React.FC<{ count: number; f: number; delay: number; scattered?: boolean }> = ({
  count, f, delay, scattered = false,
}) => {
  const coins: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const cd = delay + i * 3;
    const cp = sp(f, cd, FPS, SP.snappy);
    const sc = interpolate(cp, [0, 1], [0, 1]);
    const op = interpolate(cp, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

    if (scattered) {
      // Scattered overflow layout
      const angle = noise2D(`coin${i}a`, i * 0.5, 0) * 25;
      const ox = noise2D(`coin${i}x`, i * 0.3, 1) * 120;
      const oy = i * -28 + noise2D(`coin${i}y`, i * 0.4, 2) * 40;
      coins.push(
        <g key={i} style={{ transform: `translate(${ox}px, ${oy}px) rotate(${angle}deg) scale(${sc})`, opacity: op, transformOrigin: "center center" }}>
          <ellipse cx={0} cy={0} rx={55} ry={18} fill={BLOB} />
          <rect x={-55} y={-8} width={110} height={8} fill={BLOB} />
          <ellipse cx={0} cy={-8} rx={55} ry={18} fill={BLOB} />
          <ellipse cx={0} cy={-8} rx={45} ry={14} fill={BG} opacity={0.15} />
        </g>
      );
    } else {
      // Neat stack layout
      const yOff = i * -22;
      coins.push(
        <g key={i} style={{ transform: `translateY(${yOff}px) scale(${sc})`, opacity: op, transformOrigin: "center center" }}>
          <ellipse cx={0} cy={0} rx={55} ry={18} fill={BLOB} />
          <rect x={-55} y={-8} width={110} height={8} fill={BLOB} />
          <ellipse cx={0} cy={-8} rx={55} ry={18} fill={BLOB} />
          <ellipse cx={0} cy={-8} rx={45} ry={14} fill={BG} opacity={0.15} />
        </g>
      );
    }
  }
  return (
    <svg width={400} height={500} viewBox="-200 -350 400 500" style={{ overflow: "visible" }}>
      {coins}
    </svg>
  );
};

// ─── GRAPH CURVE ────────────────────────────────────────────────────────────
const GraphUp: React.FC<{ f: number; delay: number; w: number; h: number }> = ({ f, delay, w, h }) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const pathLen = 800;
  const off = interpolate(p, [0, 1], [pathLen, 0]);
  const dotP = sp(f, delay + 16, FPS, SP.wobbly);
  const dotSc = interpolate(dotP, [0, 1], [0, 1]);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path
        d={`M 20 ${h - 30} C ${w * 0.3} ${h - 40}, ${w * 0.5} ${h - 60}, ${w * 0.65} ${h * 0.6} C ${w * 0.75} ${h * 0.35}, ${w * 0.85} ${h * 0.15}, ${w - 20} 30`}
        fill="none" stroke={TX} strokeWidth={14} strokeLinecap="round"
        strokeDasharray={pathLen} strokeDashoffset={off}
      />
      {/* Endpoint dot */}
      <circle cx={w - 20} cy={30} r={12} fill={TX} style={{ transform: `scale(${dotSc})`, transformOrigin: `${w - 20}px 30px` }} />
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
      // Direction-based entry offset
      const dirOff = fromDir === "left" ? interpolate(p, [0, 1], [-80, 0])
        : fromDir === "right" ? interpolate(p, [0, 1], [80, 0])
        : fromDir === "bottom" ? interpolate(p, [0, 1], [60, 0])
        : 0; // top = default scale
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
          opacity: op, lineHeight: 1.0, transformOrigin: "center center",
        }}>{w.text}</div>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Hero illustration center, text below (VARIED: illustration-first)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 36, fl = frame - S;
  if (fl < -4 || fl > E + 4) return null;
  const cam = useCam(fl, "c1");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const eP = interpolate(fl, [E - 8, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 12], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — blob left edge */}
      <div style={{ position: "absolute", left: -30 + p0.x, top: 300 + p0.y }}>
        <Blob size={220} f={fl} seed="t31" blur={20} />
      </div>
      {/* Z1 — dot grid behind coins */}
      <div style={{ position: "absolute", left: 540 - 175 + p1.x, top: 375 + p1.y }}>
        <DotGrid diameter={350} opacity={dotOp} />
      </div>
      {/* Z2 — Coin stack (hero) centered */}
      <div style={{ position: "absolute", left: 540 - 200 + p2.x, top: 350 + p2.y }}>
        <CoinStack count={5} f={fl} delay={2} />
      </div>
      {/* Z2 — Dashed box with "1% daily" */}
      <div style={{ position: "absolute", left: 540 - 300 + p2.x, top: 1100 + p2.y }}>
        <DashedBox w={600} h={120} f={fl} delay={10}>
          <div style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TX2,
            opacity: interpolate(sp(fl, 16, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
            1% daily
          </div>
        </DashedBox>
      </div>
      {/* Z3 — Text below */}
      <Words words={[
        { text: "sounds", kw: false, size: 44 },
        { text: "BORING", kw: true, size: 96 },
      ]} f={fl} delay={14} x={540} y={1320} fromDir="bottom" />
      {/* Z4 — blob bottom-right */}
      <div style={{ position: "absolute", left: 880 + p4.x, top: 1550 + p4.y }}>
        <Blob size={180} f={fl} seed="a31" blur={16} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — Split: text LEFT, graph RIGHT, extra text at bottom
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 32, E = 72, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c2");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [20, 0]);
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const gridOp = interpolate(fl, [0, 14], [0, 0.10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — line grid */}
      <div style={{ position: "absolute", left: 280 + p0.x, top: 400 + p0.y }}>
        <LineGrid w={500} h={600} opacity={gridOp} />
      </div>
      {/* Z1 — bezier curve as divider */}
      <div style={{ position: "absolute", top: 950 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={2} y1={50} y2={100} />
      </div>
      {/* Z2 — Graph (right side) */}
      <div style={{ position: "absolute", left: 560 + p2.x, top: 500 + p2.y }}>
        <GraphUp f={fl} delay={4} w={420} h={400} />
      </div>
      {/* Z3 — Text left side */}
      <Words words={[
        { text: "365 days", kw: false, size: 44 },
        { text: "later", kw: false, size: 40 },
        { text: "=", kw: false, size: 56 },
        { text: "3,778%", kw: true, size: 104 },
      ]} f={fl} delay={6} x={280} y={550} fromDir="left" />
      {/* Z3 — Bottom text */}
      <Words words={[
        { text: "not magic", kw: false, size: 36 },
        { text: "MATH", kw: true, size: 72 },
      ]} f={fl} delay={18} x={540} y={1350} />
      {/* Z4 — blob top-right */}
      <div style={{ position: "absolute", left: 880 + p4.x, top: -60 + p4.y }}>
        <Blob size={280} f={fl} seed="t32" blur={22} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 3 — Full-bleed text centered, QUIT with screen shake
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 108, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c3");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.08, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oYd = interpolate(oP, [0, 1], [-20, 0]); // drop-in from top
  // Screen shake on QUIT reveal (f6)
  const skD = Math.max(0, 1 - (fl - 6) / 10);
  const skX = fl >= 6 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 6 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [6, 8, 16, 18], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + skX}px, ${cam.wY + oYd + skY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Z0 — blob left */}
      <div style={{ position: "absolute", left: -80 + p0.x, top: 800 + p0.y }}>
        <Blob size={300} f={fl} seed="t33" blur={25} />
      </div>
      {/* Z0 — line grid bottom-left */}
      <div style={{ position: "absolute", left: 80 + p0.x, top: 1400 + p0.y }}>
        <LineGrid w={400} h={300} opacity={0.08} />
      </div>
      {/* Z1 — dot grid behind text */}
      <div style={{ position: "absolute", left: 540 - 250 + p1.x, top: 600 + p1.y }}>
        <DotGrid diameter={500} opacity={dotOp} />
      </div>
      {/* Z3 — Main text */}
      <div style={{ position: "absolute", left: 540, top: 600, transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: outfit, fontSize: 48, fontWeight: 300, color: TX2,
          transform: `scale(${interpolate(sp(fl, 2, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 2, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>Most people</div>
        <ChromaticAberration intensity={chrI * 4}>
          <div style={{ fontFamily: outfit, fontSize: 120, fontWeight: 800, color: TX,
            transform: `scale(${interpolate(sp(fl, 6, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 6, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            lineHeight: 1.0,
          }}>QUIT</div>
        </ChromaticAberration>
        <div style={{ fontFamily: outfit, fontSize: 44, fontWeight: 300, color: TX2,
          transform: `scale(${interpolate(sp(fl, 10, FPS, SP.snappy), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 10, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>at month</div>
        <div style={{ fontFamily: outfit, fontSize: 96, fontWeight: 800, color: TX,
          transform: `scale(${interpolate(sp(fl, 14, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
          opacity: interpolate(sp(fl, 14, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          lineHeight: 1.0,
        }}>THREE</div>
      </div>
      {/* Z2 — Dashed box at bottom */}
      <div style={{ position: "absolute", left: 540 - 190, top: 1300 }}>
        <DashedBox w={380} h={100} f={fl} delay={18}>
          <div style={{ fontFamily: inter, fontSize: 32, fontWeight: 400, color: TX2,
            opacity: interpolate(sp(fl, 22, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
            week 12
          </div>
        </DashedBox>
      </div>
      {/* Z4 — blob top-right */}
      <div style={{ position: "absolute", left: 880 + p4.x, top: 150 + p4.y }}>
        <Blob size={200} f={fl} seed="a33" blur={18} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 4 — Text TOP, coin overflow BOTTOM (inverted layout)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 104, E = 144, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "c4");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const eP = interpolate(fl, [dur - 10, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = eP * 4;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [8, 10, 18, 20], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB + eB}px)`, opacity: eO }}>
      {/* Z0 — blob bottom edge */}
      <div style={{ position: "absolute", left: 540 - 125 + p0.x, top: 1720 + p0.y }}>
        <Blob size={250} f={fl} seed="t34" blur={22} />
      </div>
      {/* Z1 — dot grid behind illustration */}
      <div style={{ position: "absolute", left: 540 - 200 + p1.x, top: 900 + p1.y }}>
        <DotGrid diameter={400} opacity={dotOp} />
      </div>
      {/* Z1 — bezier curve as divider */}
      <div style={{ position: "absolute", top: 550 + p1.y, left: p1.x }}>
        <Curve f={fl} delay={2} y1={150} y2={100} />
      </div>
      {/* Z3 — Text top */}
      <Words words={[
        { text: "Year five", kw: false, size: 40 },
        { text: "you're", kw: false, size: 36 },
      ]} f={fl} delay={4} x={540} y={350} />
      <div style={{ position: "absolute", left: 540, top: 460, transform: "translateX(-50%)" }}>
        <ChromaticAberration intensity={chrI * 3}>
          <div style={{ fontFamily: outfit, fontSize: 72, fontWeight: 800, color: TX,
            transform: `scale(${interpolate(sp(fl, 8, FPS, SP.elastic), [0, 1], [0.3, 1])})`,
            opacity: interpolate(sp(fl, 8, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transformOrigin: "center center", lineHeight: 1.0,
          }}>UNRECOGNIZABLE</div>
        </ChromaticAberration>
      </div>
      {/* Z2 — Coin overflow (hero bottom) */}
      <div style={{ position: "absolute", left: 540 - 200 + p2.x, top: 950 + p2.y }}>
        <CoinStack count={15} f={fl} delay={6} scattered />
      </div>
      {/* Watermark */}
      <div style={{ position: "absolute", bottom: 60, left: 540, transform: "translateX(-50%)",
        fontFamily: inter, fontSize: 20, fontWeight: 400, color: TX3,
        opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        iteration test
      </div>
      {/* Z4 — blob top-left */}
      <div style={{ position: "absolute", left: -50 + p4.x, top: -40 + p4.y }}>
        <Blob size={160} f={fl} seed="a34" blur={15} />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════
export const MBLoop3Compound: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Ghost reduced: 160px, 0.02 opacity, 60%+ off-screen */}
      <Ghost t="COMPOUND" f={frame} s="mb3g" fs={160} x={-80} y={450} r={-3} c="rgba(26,26,26,0.02)" fontFamily={outfit} />
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      {/* Effects: NO LightLeak, NO ScanLineFlash per template override */}
      <Dots f={frame} n={10} c={GRID_D} sp={0.25} sd="mb3" />
      <Bokeh f={frame} n={4} c={TX2} sd="mb3bk" />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.2)" />
    </AbsoluteFill>
  );
};
