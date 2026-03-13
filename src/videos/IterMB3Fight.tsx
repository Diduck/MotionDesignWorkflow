/**
 * IterMB3Fight — Fight or Flight (minimal-brain template)
 * Iteration 3: Applying MB2 fixes (SVG line grid, wider hero, text-hero coupling, accent z-order)
 * Script: "Our response splits into two paths" — Fight vs Flight
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#1a1a1a";
const ACCENT = "#d4382c";
const HERO = "#e8706a";
const HERO_S = "#c94f4a";
const HERO_H = "#f0918b";
const HERO_G = "#7a7a7a";
const PIN = "#b0b0b0";
const ZZ = "#2a2a2a";
const GRID = "#c8c8c8";

const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number) => ({
  wX: noise2D("mb3x", f * 0.012, 0) * 5,
  wY: noise2D("mb3y", f * 0.01, 0.5) * 4,
  wR: noise2D("mb3r", f * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(f * 0.05) * 0.002,
});

const PXF = [0.15, 0.3, 0.55, 0, -0.3];
const px = (z: number, c: { wX: number; wY: number }) => ({ transform: `translate(${c.wX * (PXF[z] ?? 0)}px, ${c.wY * (PXF[z] ?? 0)}px)` });
const pxT = (z: number, c: { wX: number; wY: number }, e: string) => `translate(${c.wX * (PXF[z] ?? 0)}px, ${c.wY * (PXF[z] ?? 0)}px) ${e}`;

// ─── SVG LINE GRID (MB2 fix: SVG lines, not CSS) ───────────────────────────
const SvgLineGrid: React.FC<{ side: "left" | "right"; opacity: number }> = ({ side, opacity }) => (
  <svg
    width={W * 0.65}
    height={H}
    style={{
      position: "absolute",
      left: side === "left" ? 0 : W * 0.35,
      top: 0,
      opacity,
    }}
  >
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W * 0.65} y2={i * 40} stroke={GRID} strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil((W * 0.65) / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={GRID} strokeWidth={0.5} />
    ))}
  </svg>
);

// ─── SHIELD/FIST SVG (wider hero, glow halo for mass) ──────────────────────
const ShieldSVG: React.FC<{
  size: number;
  colorMode: "grey" | "color";
  frame: number;
}> = ({ size, colorMode, frame }) => {
  const pulse = Math.sin(frame * 0.1) * 3;
  const base = colorMode === "grey" ? HERO_G : HERO;
  const shad = colorMode === "grey" ? "#5a5a5a" : HERO_S;
  const hl = colorMode === "grey" ? "#999" : HERO_H;
  const core = colorMode === "grey" ? "#aaa" : "#f7b5b0";

  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 400 340"
      style={{
        transform: `translateY(${pulse}px) rotate(${Math.sin(frame * 0.07) * 1.2}deg)`,
        filter: `drop-shadow(0px 12px 20px rgba(0,0,0,0.1)) drop-shadow(0px 4px 8px rgba(0,0,0,0.05))`,
      }}
    >
      <defs>
        <radialGradient id={`sh-g1-${colorMode}`} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor={hl} />
          <stop offset="50%" stopColor={base} />
          <stop offset="100%" stopColor={shad} />
        </radialGradient>
        <radialGradient id={`sh-g2-${colorMode}`} cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor={core} />
          <stop offset="100%" stopColor={base} stopOpacity="0.6" />
        </radialGradient>
        <linearGradient id={`sh-rim-${colorMode}`} x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor={hl} stopOpacity="0.6" />
          <stop offset="100%" stopColor={hl} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Glow halo behind for visual mass */}
      <ellipse cx="200" cy="170" rx="180" ry="150" fill={base} opacity="0.06" />

      {/* Shield base — wide rounded pentagon */}
      <path
        d="M200 20 L350 80 C370 100, 380 160, 360 220
           L300 300 C260 330, 200 340, 200 340
           C200 340, 140 330, 100 300
           L40 220 C20 160, 30 100, 50 80 Z"
        fill={`url(#sh-g1-${colorMode})`}
      />

      {/* Inner shield shape */}
      <path
        d="M200 50 L320 100 C335 115, 340 160, 325 210
           L275 275 C245 300, 200 310, 200 310
           C200 310, 155 300, 125 275
           L75 210 C60 160, 65 115, 80 100 Z"
        fill={`url(#sh-g2-${colorMode})`}
      />

      {/* Central emblem — abstract strength symbol */}
      <path
        d="M200 120 L230 160 L260 145 L240 190 L270 230 L200 210
           L130 230 L160 190 L140 145 L170 160 Z"
        fill={shad}
        opacity="0.2"
      />

      {/* Cross veins / ridges (texture) */}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const angle = (i * 60 * Math.PI) / 180;
        const r1 = 60;
        const r2 = 130 + Math.sin(frame * 0.06 + i) * 5;
        return (
          <line
            key={i}
            x1={200 + Math.cos(angle) * r1}
            y1={170 + Math.sin(angle) * r1 * 0.85}
            x2={200 + Math.cos(angle) * r2}
            y2={170 + Math.sin(angle) * r2 * 0.85}
            stroke={hl}
            strokeWidth={0.8}
            opacity={0.15}
          />
        );
      })}

      {/* Rim light */}
      <path
        d="M200 20 L350 80 C370 100, 380 160, 360 220
           L300 300 C260 330, 200 340, 200 340
           C200 340, 140 330, 100 300
           L40 220 C20 160, 30 100, 50 80 Z"
        fill="none"
        stroke={`url(#sh-rim-${colorMode})`}
        strokeWidth={2}
      />

      {/* Impact sparks */}
      {[0, 1, 2, 3].map(i => {
        const a = (i * 90 + frame * 2) * Math.PI / 180;
        const r = 150 + Math.sin(frame * 0.15 + i) * 10;
        const op = 0.1 + Math.sin(frame * 0.2 + i * 1.5) * 0.08;
        return <circle key={i} cx={200 + Math.cos(a) * r} cy={170 + Math.sin(a) * r * 0.85} r={2} fill={hl} opacity={op} />;
      })}
    </svg>
  );
};

// ─── REUSABLE COMPONENTS ────────────────────────────────────────────────────
const PinNeedle: React.FC<{ height: number; opacity: number }> = ({ height, opacity }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
    <div style={{ width: 0, height: 0, borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: `12px solid ${PIN}` }} />
    <div style={{ width: 2, height, backgroundColor: PIN }} />
  </div>
);

const ZigzagDecor: React.FC<{ corner: "top-left" | "bottom-right"; progress: number }> = ({ corner, progress }) => {
  const tl = corner === "top-left";
  const s = interpolate(progress, [0, 1], [tl ? -60 : 60, 0]);
  return (
    <svg width={40} height={40} viewBox="0 0 40 40"
      style={{ position: "absolute", left: tl ? 80 : undefined, right: tl ? undefined : 80, top: tl ? 180 : undefined, bottom: tl ? undefined : 180, transform: `translate(${s}px, ${s}px)`, opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
      <polyline points="0,0 10,15 0,30 10,40" fill="none" stroke={ZZ} strokeWidth={2.5} strokeLinecap="round" />
      <polyline points="15,0 25,15 15,30 25,40" fill="none" stroke={ZZ} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

const SwooshArc: React.FC<{ side: "right" | "left"; opacity: number }> = ({ side, opacity }) => (
  <svg width={200} height={H} style={{ position: "absolute", [side]: 0, top: 0, opacity, transform: side === "left" ? "scaleX(-1)" : undefined }}>
    <defs><linearGradient id={`sw3-${side}`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#e0e0e0" /><stop offset="100%" stopColor="transparent" /></linearGradient></defs>
    <path d="M0,0 C80,400 120,800 60,1200 C20,1500 100,1700 0,1920" fill={`url(#sw3-${side})`} />
  </svg>
);

// MB2 fix: accent highlight ABOVE hero
const AccentHL: React.FC<{ cx: number; cy: number; r: number; progress: number }> = ({ cx, cy, r, progress }) => {
  const sc = interpolate(progress, [0, 1], [0.3, 1]);
  const op = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, zIndex: 8, transform: `scale(${sc})`, transformOrigin: "center center", opacity: op }}>
      <svg width={r * 2 + 20} height={r * 2 + 20}>
        <circle cx={r + 10} cy={r + 10} r={r} fill={ACCENT} fillOpacity={0.1} stroke={ACCENT} strokeWidth={2.5} strokeDasharray="8 6" strokeOpacity={0.5} />
      </svg>
    </div>
  );
};

const BulletList: React.FC<{ items: string[]; x: number; y: number; frame: number; delay: number }> = ({ items, x, y, frame, delay }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    {items.map((item, i) => {
      const p = interpolate(frame - delay - i * 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
      return <div key={i} style={{ fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 42, color: TX, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, marginBottom: 16 }}>{"\u2022 " + item}</div>;
    })}
  </div>
);

const BottomLabel: React.FC<{ text: string; frame: number; delay: number }> = ({ text, frame, delay }) => (
  <div style={{ position: "absolute", left: W / 2 - 50, top: 1720, fontFamily: inter, fontWeight: 700, fontSize: 14, color: TX, opacity: interpolate(frame - delay, [0, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), letterSpacing: 4, textTransform: "uppercase" }}>
    {text}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 36, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.1, 1]);
  const oX = interpolate(oP, [0, 1], [30, 0]);
  const eP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);
  const eS = interpolate(eP, [0, 1], [1, 0.96]);

  const txtOp1 = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const txtOp2 = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zigP = sp(fl, 6, FPS, SPRINGS.snappy);
  const pinOp = interpolate(fl, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accP = sp(fl, 10, FPS, SPRINGS.snappy);
  const accSc = interpolate(accP, [0, 1], [0, 1]);
  const accOp = interpolate(accP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * eS * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="react" f={fl} s="mb3G1" fs={140} x={180} y={710} c="rgba(213,213,213,0.8)" fontFamily={inter} r={0} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <Dots f={fl} n={6} c="rgba(200,200,200,0.1)" sd="mb3D1" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(2, cam) }}>
        <div style={{ position: "absolute", left: 540 - 8, top: 830, opacity: pinOp }}><PinNeedle height={300} opacity={1} /></div>
        <div style={{ position: "absolute", left: 540 - 60, top: 700 }}><ShieldSVG size={120} colorMode="grey" frame={fl} /></div>
        <ZigzagDecor corner="top-left" progress={zigP} />
        <ZigzagDecor corner="bottom-right" progress={zigP} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 340, top: 690, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX, opacity: txtOp1 }}>our response</div>
        <div style={{ position: "absolute", left: 300, top: 1050, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX, opacity: txtOp2 }}>splits into two</div>
        <ChromaticAberration intensity={accSc < 0.8 ? (1 - accSc) * 2 : 0}>
          <div style={{ position: "absolute", left: 570, top: 1030, fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: ACCENT, transform: `scale(${accSc})`, transformOrigin: "center center", opacity: accOp }}>paths</div>
        </ChromaticAberration>
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mb3B1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 32, E = 92, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.08, 1]);
  const eP = interpolate(fl, [E - S - 10, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const eB = interpolate(eP, [0, 1], [0, 5]);

  const mP = interpolate(fl, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  const hSc = interpolate(mP, [0, 1], [0.13, 1]);
  const hGr = interpolate(mP, [0, 1], [1, 0]);
  const hX = interpolate(mP, [0, 1], [540, 700]);
  const hY = interpolate(mP, [0, 1], [700, 450]);
  const bgFade = interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlP = sp(fl, 16, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <SwooshArc side="right" opacity={bgFade * 0.5} />
        <Ghost t="fight" f={fl} s="mb3G2" fs={280} x={-30} y={280} c="rgba(213,213,213,0.25)" fontFamily={inter} r={-2} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid side="left" opacity={bgFade * 0.25} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb3D2" />
      </div>
      {/* Z2 hero */}
      <div style={{ position: "absolute", left: hX - 450, top: hY - 380, transform: pxT(2, cam, `scale(${hSc})`), filter: `grayscale(${hGr})`, zIndex: 5 }}>
        <ShieldSVG size={900} colorMode="color" frame={fl} />
      </div>
      {/* Accent highlight ABOVE hero (z=8) */}
      <AccentHL cx={hX - 20} cy={hY + 80} r={140} progress={hlP} />
      {/* Z3 text — closer to hero (MB2 fix) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList items={["Aggressive", "Bold", "Direct"]} x={180} y={550} frame={fl} delay={8} />
        <BottomLabel text="fight" frame={fl} delay={18} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb3B2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 88, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const cam = useCam(frame);
  const oP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oB = interpolate(oP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);

  const slP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const hX = interpolate(slP, [0, 1], [700, 380]);
  const hlP = sp(fl, 10, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ filter: `blur(${oB}px)`, transform: `scale(${oS * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)` }}>
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <SwooshArc side="left" opacity={0.5} />
        <Ghost t="flight" f={fl} s="mb3G3" fs={260} x={280} y={320} c="rgba(213,213,213,0.25)" fontFamily={inter} r={1} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid side="right" opacity={0.25} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb3D3" />
      </div>
      <div style={{ position: "absolute", left: hX - 450, top: 70, transform: pxT(2, cam, "scale(1)"), zIndex: 5 }}>
        <ShieldSVG size={900} colorMode="color" frame={fl} />
      </div>
      <AccentHL cx={hX - 20} cy={550} r={140} progress={hlP} />
      <div style={{ position: "absolute", inset: 0 }}>
        <BulletList items={["Cautious", "Evasive", "Quick"]} x={560} y={1100} frame={fl} delay={8} />
        <BottomLabel text="flight" frame={fl} delay={18} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb3B3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterMB3Fight: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color="rgba(232,112,106,0.25)" />
      <ScanLineFlash progress={interpolate(frame, [30, 36], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [86, 92], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.03} />
      <Vignette i={0.35} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
