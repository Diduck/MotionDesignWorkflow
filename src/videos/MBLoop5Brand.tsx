/**
 * MBLoop5Brand — Your Name Is Your Brand
 * Iteration 5 FINAL: No ghost, all iter1-4 fixes, varied layouts,
 * bigger illustrations, tight text-illustration gaps, keyword-only chromatic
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

// ─── Shared components ──────────────────────────────────────────────────────
const Blob: React.FC<{ size: number; f: number; seed: string; blur?: number }> = ({ size, f, seed, blur = 20 }) => {
  const r = size / 2;
  const n = (s: string, off: number) => noise2D(`${seed}${s}`, f * 0.015, off);
  const d = [n("a", 0) * 25, n("b", 1) * 20, n("c", 2) * 30, n("d", 3) * 18, n("e", 4) * 22, n("f", 5) * 28];
  const path = `M ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} C ${r * 1.7 + d[2]} ${r * 0.05}, ${r * 2.1 + d[3]} ${r * 0.55}, ${r * 1.85 + d[0]} ${r * 1.15} C ${r * 2.05} ${r * 1.55 + d[4]}, ${r * 1.6 + d[5]} ${r * 2.05}, ${r * 0.95 + d[1]} ${r * 1.95 + d[2]} C ${r * 0.35 + d[3]} ${r * 2.1 + d[0]}, ${r * 0.05} ${r * 1.55 + d[5]}, ${r * 0.12 + d[4]} ${r * 1.0} C ${r * 0.02 + d[2]} ${r * 0.5 + d[1]}, ${r * 0.35 + d[5]} ${r * 0.1}, ${r * 0.9 + d[0]} ${r * 0.15 + d[1]} Z`;
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}><path d={path} fill={BLOB} style={{ filter: `blur(${blur}px)` }} /></svg>;
};

const DotGrid: React.FC<{ diameter: number; opacity: number }> = ({ diameter, opacity }) => {
  const r = diameter / 2;
  const dots: React.ReactNode[] = [];
  for (let x = -r; x <= r; x += 12) for (let y = -r; y <= r; y += 12) if (x * x + y * y <= r * r) dots.push(<circle key={`${x}${y}`} cx={r + x} cy={r + y} r={3} fill={GRID_D} />);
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
      <svg width={w} height={h} style={{ position: "absolute" }}><rect x={1} y={1} width={w - 2} height={h - 2} fill="none" stroke={TX} strokeWidth={2} strokeDasharray="8 6" strokeDashoffset={off} /></svg>
      {children && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>}
      <svg width={16} height={22} viewBox="0 0 12 20" style={{ position: "absolute", right: -8, bottom: -11, transform: `scale(${interpolate(cp, [0, 1], [0, 1])})`, opacity: interpolate(cp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
        <path d="M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z" fill={TX} />
      </svg>
    </div>
  );
};

const Curve: React.FC<{ f: number; delay: number; y1: number; y2: number }> = ({ f, delay, y1, y2 }) => {
  const p = sp(f, delay, FPS, SP.heavy);
  const off = interpolate(p, [0, 1], [1400, 0]);
  return <svg width={1080} height={400} style={{ position: "absolute", left: 0 }}><path d={`M 0 ${y1} C 300 ${y1 + 80}, 780 ${y2 - 60}, 1080 ${y2}`} fill="none" stroke={TX} strokeWidth={14} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={off} /></svg>;
};

// ─── MEGAPHONE (S2 hero — 400px) ────────────────────────────────────────────
const Megaphone: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const p = sp(f, delay, FPS, SP.snappy);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={400} height={350} viewBox="0 0 400 350" style={{ transform: `scale(${sc})`, opacity: op, transformOrigin: "left center" }}>
      {/* Handle */}
      <rect x={20} y={140} width={60} height={70} rx={8} fill={BLOB} />
      {/* Cone body */}
      <path d="M80 110 L300 30 L300 320 L80 240 Z" fill={BLOB} />
      {/* Bell opening */}
      <ellipse cx={310} cy={175} rx={30} ry={150} fill={BLOB} />
      <ellipse cx={310} cy={175} rx={20} ry={130} fill={BG} opacity={0.15} />
      {/* Sound waves */}
      {[45, 80, 115].map((r2, i) => {
        const wp = sp(f, delay + 8 + i * 4, FPS, SP.gentle);
        return (
          <path key={i} d={`M 340 ${175 - r2} C ${340 + r2 * 0.4} ${175 - r2 * 0.6}, ${340 + r2 * 0.4} ${175 + r2 * 0.6}, 340 ${175 + r2}`}
            fill="none" stroke={BLOB} strokeWidth={4} strokeLinecap="round"
            opacity={interpolate(wp, [0, 0.3], [0, 0.7 - i * 0.15], { extrapolateRight: "clamp" })}
          />
        );
      })}
    </svg>
  );
};

// ─── SHIELD WITH PERSON (S4 hero — 400px) ──────────────────────────────────
const Shield: React.FC<{ f: number; delay: number }> = ({ f, delay }) => {
  const p = sp(f, delay, FPS, SP.elastic);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={350} height={420} viewBox="0 0 350 420" style={{ transform: `scale(${sc})`, opacity: op, transformOrigin: "center center" }}>
      {/* Shield outline */}
      <path d="M175 10 L320 70 L320 220 C320 320, 250 390, 175 410 C100 390, 30 320, 30 220 L30 70 Z" fill={BLOB} />
      {/* Inner highlight */}
      <path d="M175 30 L300 80 L300 215 C300 305, 240 370, 175 388 C110 370, 50 305, 50 215 L50 80 Z" fill={BG} opacity={0.12} />
      {/* Person silhouette inside */}
      <circle cx={175} cy={150} r={35} fill={BG} opacity={0.3} />
      <path d="M120 250 C120 210, 145 195, 175 195 C205 195, 230 210, 230 250 L230 320 L120 320 Z" fill={BG} opacity={0.3} />
      {/* Shield emblem lines */}
      <line x1={175} y1={70} x2={175} y2={380} stroke={BG} strokeWidth={1} opacity={0.15} />
      <path d="M80 170 L175 130 L270 170" fill="none" stroke={BG} strokeWidth={1.5} opacity={0.2} />
    </svg>
  );
};

// ─── WORDS ──────────────────────────────────────────────────────────────────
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
      const dirOff = fromDir === "left" ? interpolate(p, [0, 1], [-80, 0]) : fromDir === "right" ? interpolate(p, [0, 1], [80, 0]) : fromDir === "bottom" ? interpolate(p, [0, 1], [60, 0]) : 0;
      const dirProp = (fromDir === "left" || fromDir === "right") ? "translateX" : "translateY";
      let pulse = 1;
      if (w.kw) { const pp = sp(f, d + 8, FPS, SP.wobbly); pulse = interpolate(pp, [0, 0.5, 1], [1, 1.12, 1]); }
      return (
        <div key={i} style={{ fontFamily: outfit, fontSize: sz, fontWeight: w.kw ? 800 : 300, color: w.kw ? TX : TX2, transform: `scale(${sc * pulse}) ${dirProp}(${dirOff}px)`, opacity: op, lineHeight: 1.0 }}>{w.text}</div>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// S1 — Dashed box hero center + text below
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 36, fl = frame - S;
  if (fl < -4 || fl > E + 4) return null;
  const cam = useCam(fl, "b1");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const eP = interpolate(fl, [E - 8, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 12], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      <div style={{ position: "absolute", left: 540 - 200 + p1.x, top: 350 + p1.y }}><DotGrid diameter={400} opacity={dotOp} /></div>
      {/* Dashed box with @yourname */}
      <div style={{ position: "absolute", left: 540 - 325 + p2.x, top: 460 + p2.y }}>
        <DashedBox w={650} h={180} f={fl} delay={2}>
          <div style={{ fontFamily: outfit, fontSize: 64, fontWeight: 800, color: TX,
            opacity: interpolate(sp(fl, 8, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(sp(fl, 8, FPS, SP.snappy), [0, 1], [0.3, 1])})` }}>
            @yourname
          </div>
        </DashedBox>
      </div>
      {/* Text below */}
      <Words words={[
        { text: "is already a", kw: false, size: 40 },
        { text: "BRAND", kw: true, size: 110 },
        { text: "you just don't", kw: false, size: 38 },
        { text: "control it", kw: false, size: 42 },
      ]} f={fl} delay={10} x={540} y={780} />
      {/* Curve bottom */}
      <div style={{ position: "absolute", top: 1150 + p1.y, left: p1.x }}><Curve f={fl} delay={12} y1={50} y2={80} /></div>
      <div style={{ position: "absolute", left: -40 + p4.x, top: -30 + p4.y }}><Blob size={230} f={fl} seed="b51" blur={20} /></div>
      <div style={{ position: "absolute", left: 880 + p0.x, top: 1550 + p0.y }}><Blob size={200} f={fl} seed="b51b" blur={18} /></div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S2 — Split: megaphone LEFT + text RIGHT + bottom text
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 32, E = 72, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "b2");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const oX = interpolate(oP, [0, 1], [20, 0]);
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const gridOp = interpolate(fl, [0, 14], [0, 0.10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotOp = interpolate(fl, [0, 14], [0, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + oX}px, ${cam.wY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      <div style={{ position: "absolute", left: 530 + p0.x, top: 350 + p0.y }}><LineGrid w={450} h={600} opacity={gridOp} /></div>
      {/* Megaphone left */}
      <div style={{ position: "absolute", left: 40 + p2.x, top: 500 + p2.y }}><Megaphone f={fl} delay={2} /></div>
      {/* Text right */}
      <Words words={[
        { text: "Every post", kw: false, size: 40 },
        { text: "SPEAKS", kw: true, size: 88 },
        { text: "for you", kw: false, size: 42 },
      ]} f={fl} delay={4} x={740} y={520} fromDir="right" />
      {/* Bottom text */}
      <Words words={[{ text: "or against you", kw: true, size: 56 }]} f={fl} delay={18} x={540} y={1250} />
      <div style={{ position: "absolute", left: 100 + p1.x, top: 1150 + p1.y }}><DotGrid diameter={300} opacity={dotOp} /></div>
      <div style={{ position: "absolute", left: 860 + p4.x, top: -50 + p4.y }}><Blob size={260} f={fl} seed="b52" blur={20} /></div>
      <div style={{ position: "absolute", left: -60 + p0.x, top: 1450 + p0.y }}><Blob size={180} f={fl} seed="b52b" blur={16} /></div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S3 — Full-bleed text + curve + dashed box
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 108, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "b3");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const skD = Math.max(0, 1 - (fl - 8) / 10);
  const skX = fl >= 8 ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= 8 ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const eP = interpolate(fl, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eY = eP * -180;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [8, 10, 20, 22], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX + skX}px, ${cam.wY + skY + eY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB}px)`, opacity: eO }}>
      {/* Curve top */}
      <div style={{ position: "absolute", top: 50 + p1.y, left: p1.x }}><Curve f={fl} delay={0} y1={250} y2={300} /></div>
      <div style={{ position: "absolute", left: 540 - 250 + p1.x, top: 550 + p1.y }}><DotGrid diameter={500} opacity={dotOp} /></div>
      {/* Text */}
      <div style={{ position: "absolute", left: 540, top: 500, transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: outfit, fontSize: 48, fontWeight: 300, color: TX2, transform: `scale(${interpolate(sp(fl, 2, FPS, SP.snappy), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 2, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>Silence</div>
        <div style={{ fontFamily: outfit, fontSize: 36, fontWeight: 300, color: TX2, transform: `scale(${interpolate(sp(fl, 4, FPS, SP.snappy), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 4, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>is a</div>
        <ChromaticAberration intensity={chrI * 5}>
          <div style={{ fontFamily: outfit, fontSize: 120, fontWeight: 800, color: TX, transform: `scale(${interpolate(sp(fl, 8, FPS, SP.elastic), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 8, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), lineHeight: 1.0 }}>BRAND</div>
        </ChromaticAberration>
        <div style={{ fontFamily: outfit, fontSize: 52, fontWeight: 300, color: TX2, transform: `scale(${interpolate(sp(fl, 12, FPS, SP.snappy), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 12, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>decision</div>
      </div>
      {/* Dashed box bottom */}
      <div style={{ position: "absolute", left: 540 - 250, top: 1150 }}>
        <DashedBox w={500} h={100} f={fl} delay={16}>
          <div style={{ fontFamily: inter, fontSize: 32, fontWeight: 400, color: TX2, opacity: interpolate(sp(fl, 20, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>the wrong one</div>
        </DashedBox>
      </div>
      <div style={{ position: "absolute", left: -70 + p0.x, top: 550 + p0.y }}><Blob size={280} f={fl} seed="b53" blur={22} /></div>
      <div style={{ position: "absolute", left: 900 + p4.x, top: 1200 + p4.y }}><Blob size={200} f={fl} seed="b53b" blur={18} /></div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// S4 — Shield center + "Own" above + "NARRATIVE" below (tight gap)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 104, E = 144, fl = frame - S, dur = E - S;
  if (fl < -4 || fl > dur + 4) return null;
  const cam = useCam(fl, "b4");
  const oP = sp(fl, 0, FPS, SP.snappy);
  const oS = interpolate(oP, [0, 1], [1.05, 1]);
  const oB = interpolate(oP, [0, 1], [3, 0]);
  const eP = interpolate(fl, [dur - 10, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = eP * 4;
  const eO = 1 - eP;
  const dotOp = interpolate(fl, [0, 14], [0, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chrI = interpolate(fl, [14, 16, 24, 26], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p0 = prlx(0, cam.wX, cam.wY), p1 = prlx(1, cam.wX, cam.wY), p2 = prlx(2, cam.wX, cam.wY), p4 = prlx(4, cam.wX, cam.wY);

  return (
    <AbsoluteFill style={{ transform: `translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg) scale(${oS * cam.wZ})`, filter: `blur(${oB + eB}px)`, opacity: eO }}>
      <div style={{ position: "absolute", left: 540 - 225 + p1.x, top: 550 + p1.y }}><DotGrid diameter={450} opacity={dotOp} /></div>
      {/* "Own" text above shield */}
      <div style={{ position: "absolute", left: 540, top: 330, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: outfit, fontSize: 80, fontWeight: 800, color: TX, transform: `scale(${interpolate(sp(fl, 2, FPS, SP.snappy), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 2, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), lineHeight: 1.0 }}>Own</div>
      </div>
      {/* Shield center */}
      <div style={{ position: "absolute", left: 540 - 175 + p2.x, top: 480 + p2.y }}><Shield f={fl} delay={4} /></div>
      {/* "your NARRATIVE" below shield — tight gap (<200px) */}
      <div style={{ position: "absolute", left: 540, top: 1000, transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: outfit, fontSize: 40, fontWeight: 300, color: TX2, transform: `scale(${interpolate(sp(fl, 12, FPS, SP.snappy), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 12, FPS, SP.snappy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>your</div>
        <ChromaticAberration intensity={chrI * 4}>
          <div style={{ fontFamily: outfit, fontSize: 80, fontWeight: 800, color: TX, transform: `scale(${interpolate(sp(fl, 14, FPS, SP.elastic), [0, 1], [0.3, 1])})`, opacity: interpolate(sp(fl, 14, FPS, SP.elastic), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), lineHeight: 1.0 }}>NARRATIVE</div>
        </ChromaticAberration>
      </div>
      {/* Watermark */}
      <div style={{ position: "absolute", bottom: 60, left: 540, transform: "translateX(-50%)", fontFamily: inter, fontSize: 20, fontWeight: 400, color: TX3, opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>iteration test</div>
      <div style={{ position: "absolute", left: -50 + p4.x, top: -30 + p4.y }}><Blob size={200} f={fl} seed="b54" blur={16} /></div>
      <div style={{ position: "absolute", left: 880 + p0.x, top: 1600 + p0.y }}><Blob size={220} f={fl} seed="b54b" blur={20} /></div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
export const MBLoop5Brand: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Dots f={frame} n={10} c={GRID_D} sp={0.25} sd="mb5" />
      <Bokeh f={frame} n={4} c={TX2} sd="mb5bk" />
      <Grain opacity={0.03} />
      <Vignette i={0.12} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.2)" />
    </AbsoluteFill>
  );
};
