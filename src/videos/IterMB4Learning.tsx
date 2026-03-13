/**
 * IterMB4Learning — Two Learning Styles (minimal-brain template)
 * Iteration 4: Applying MB3 fixes (intersection dots on grid, category-label near bullets,
 *              hero edge-blending mask, wider grid coverage 80%)
 * Script: "How we learn comes in two styles" — Active vs Passive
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
  wX: noise2D("mb4x", f * 0.012, 0) * 5,
  wY: noise2D("mb4y", f * 0.01, 0.5) * 4,
  wR: noise2D("mb4r", f * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(f * 0.05) * 0.002,
});

const PXF = [0.15, 0.3, 0.55, 0, -0.3];
const px = (z: number, c: { wX: number; wY: number }) => ({ transform: `translate(${c.wX * (PXF[z] ?? 0)}px, ${c.wY * (PXF[z] ?? 0)}px)` });
const pxT = (z: number, c: { wX: number; wY: number }, e: string) => `translate(${c.wX * (PXF[z] ?? 0)}px, ${c.wY * (PXF[z] ?? 0)}px) ${e}`;

// ─── SVG LINE GRID WITH INTERSECTION DOTS (MB3 fix) ────────────────────────
const SvgLineGrid: React.FC<{ opacity: number; frame: number; delay: number }> = ({ opacity, frame, delay }) => {
  const gW = W * 0.8;
  const gH = H;
  const fade = interpolate(frame - delay, [0, 12], [0, opacity], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cols = Math.ceil(gW / 40);
  const rows = Math.ceil(gH / 40);
  return (
    <svg width={gW} height={gH}
      style={{ position: "absolute", left: (W - gW) / 2, top: 0, opacity: fade }}>
      {Array.from({ length: rows }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={gW} y2={i * 40} stroke={GRID} strokeWidth={0.5} />
      ))}
      {Array.from({ length: cols }, (_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={gH} stroke={GRID} strokeWidth={0.5} />
      ))}
      {/* Intersection dots — scientific precision (MB3 improvement) */}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill={GRID} />
        ))
      )}
    </svg>
  );
};

// ─── LIGHTBULB SVG (complex multi-layer hero) ──────────────────────────────
const LightbulbSVG: React.FC<{
  size: number;
  colorMode: "grey" | "color";
  frame: number;
}> = ({ size, colorMode, frame }) => {
  const pulse = Math.sin(frame * 0.1) * 3;
  const base = colorMode === "grey" ? HERO_G : HERO;
  const shad = colorMode === "grey" ? "#5a5a5a" : HERO_S;
  const hl = colorMode === "grey" ? "#999" : HERO_H;
  const core = colorMode === "grey" ? "#aaa" : "#f7b5b0";
  const glow = colorMode === "grey" ? "#bbb" : "#ffe0dc";

  return (
    <svg
      width={size}
      height={size * 0.9}
      viewBox="0 0 400 360"
      style={{
        transform: `translateY(${pulse}px) rotate(${Math.sin(frame * 0.07) * 1.2}deg)`,
        filter: `drop-shadow(0px 12px 20px rgba(0,0,0,0.1)) drop-shadow(0px 4px 8px rgba(0,0,0,0.05))`,
      }}
    >
      <defs>
        <radialGradient id={`lb-g1-${colorMode}`} cx="45%" cy="35%" r="55%">
          <stop offset="0%" stopColor={glow} />
          <stop offset="30%" stopColor={hl} />
          <stop offset="60%" stopColor={base} />
          <stop offset="100%" stopColor={shad} />
        </radialGradient>
        <radialGradient id={`lb-g2-${colorMode}`} cx="50%" cy="40%" r="35%">
          <stop offset="0%" stopColor={core} />
          <stop offset="100%" stopColor={base} stopOpacity="0.5" />
        </radialGradient>
        <linearGradient id={`lb-rim-${colorMode}`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor={hl} stopOpacity="0.7" />
          <stop offset="100%" stopColor={hl} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`lb-glow-${colorMode}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={base} stopOpacity="0.08" />
          <stop offset="100%" stopColor={base} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer glow halo for visual mass */}
      <ellipse cx="200" cy="160" rx="190" ry="170" fill={`url(#lb-glow-${colorMode})`} />

      {/* Bulb body — rounded top */}
      <path
        d="M200 25 C310 25, 370 110, 370 180
           C370 240, 330 280, 280 310 L120 310
           C70 280, 30 240, 30 180
           C30 110, 90 25, 200 25 Z"
        fill={`url(#lb-g1-${colorMode})`}
      />

      {/* Inner glass shape */}
      <path
        d="M200 50 C290 50, 340 120, 340 175
           C340 225, 310 260, 265 285 L135 285
           C90 260, 60 225, 60 175
           C60 120, 110 50, 200 50 Z"
        fill={`url(#lb-g2-${colorMode})`}
      />

      {/* Filament coil — interior detail */}
      <path
        d="M160 200 C170 175, 185 165, 200 180
           C215 195, 225 175, 240 200"
        fill="none" stroke={shad} strokeWidth={2} opacity={0.25}
      />
      <path
        d="M150 220 C165 195, 185 185, 200 200
           C215 215, 235 195, 250 220"
        fill="none" stroke={shad} strokeWidth={1.5} opacity={0.15}
      />

      {/* Base/screw cap */}
      <rect x="145" y="310" width="110" height="15" rx="3" fill={shad} opacity={0.6} />
      <rect x="150" y="325" width="100" height="12" rx="3" fill={shad} opacity={0.4} />
      <rect x="155" y="337" width="90" height="10" rx="5" fill={shad} opacity={0.3} />

      {/* Light rays (radial texture) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const angle = (i * 45 * Math.PI) / 180;
        const r1 = 50;
        const r2 = 120 + Math.sin(frame * 0.05 + i) * 8;
        return (
          <line
            key={i}
            x1={200 + Math.cos(angle) * r1}
            y1={160 + Math.sin(angle) * r1 * 0.85}
            x2={200 + Math.cos(angle) * r2}
            y2={160 + Math.sin(angle) * r2 * 0.85}
            stroke={hl}
            strokeWidth={0.7}
            opacity={0.12}
          />
        );
      })}

      {/* Rim light */}
      <path
        d="M200 25 C310 25, 370 110, 370 180
           C370 240, 330 280, 280 310 L120 310
           C70 280, 30 240, 30 180
           C30 110, 90 25, 200 25 Z"
        fill="none"
        stroke={`url(#lb-rim-${colorMode})`}
        strokeWidth={2}
      />

      {/* Sparkle particles */}
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i * 72 + frame * 1.5) * Math.PI / 180;
        const r = 140 + Math.sin(frame * 0.12 + i * 1.2) * 12;
        const op = 0.08 + Math.sin(frame * 0.18 + i * 1.8) * 0.06;
        return <circle key={i} cx={200 + Math.cos(a) * r} cy={160 + Math.sin(a) * r * 0.85} r={2} fill={hl} opacity={op} />;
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
    <defs><linearGradient id={`sw4-${side}`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#e0e0e0" /><stop offset="100%" stopColor="transparent" /></linearGradient></defs>
    <path d="M0,0 C80,400 120,800 60,1200 C20,1500 100,1700 0,1920" fill={`url(#sw4-${side})`} />
  </svg>
);

// MB3 fix: accent highlight ABOVE hero (z=8)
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

// MB3 improvement: category label near bullet list
const CategoryLabel: React.FC<{ text: string; x: number; y: number; frame: number; delay: number }> = ({ text, x, y, frame, delay }) => {
  const p = interpolate(frame - delay, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      fontFamily: inter, fontWeight: 700, fontSize: 28, color: ACCENT,
      letterSpacing: 2, textTransform: "lowercase",
      opacity: p, transform: `translateY(${(1 - p) * 15}px)`,
    }}>
      {text}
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
  <div style={{ position: "absolute", left: W / 2 - 80, top: 1720, fontFamily: inter, fontWeight: 700, fontSize: 14, color: TX, opacity: interpolate(frame - delay, [0, 10], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), letterSpacing: 4, textTransform: "uppercase" }}>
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
      {/* Z0 — Deep background */}
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <Ghost t="learn" f={fl} s="mb4G1" fs={140} x={190} y={710} c="rgba(213,213,213,0.8)" fontFamily={inter} r={0} />
      </div>
      {/* Z1 — Grid/deco */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <Dots f={fl} n={6} c="rgba(200,200,200,0.1)" sd="mb4D1" />
      </div>
      {/* Z2 — Mid: hero + decorations */}
      <div style={{ position: "absolute", inset: 0, ...px(2, cam) }}>
        <div style={{ position: "absolute", left: 540 - 8, top: 830, opacity: pinOp }}><PinNeedle height={300} opacity={1} /></div>
        <div style={{ position: "absolute", left: 540 - 60, top: 700 }}><LightbulbSVG size={120} colorMode="grey" frame={fl} /></div>
        <ZigzagDecor corner="top-left" progress={zigP} />
        <ZigzagDecor corner="bottom-right" progress={zigP} />
      </div>
      {/* Z3 — Text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 340, top: 690, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX, opacity: txtOp1 }}>how we learn</div>
        <div style={{ position: "absolute", left: 300, top: 1050, fontFamily: inter, fontWeight: 400, fontSize: 22, color: TX, opacity: txtOp2 }}>comes in two</div>
        <ChromaticAberration intensity={accSc < 0.8 ? (1 - accSc) * 2 : 0}>
          <div style={{ position: "absolute", left: 560, top: 1030, fontFamily: playfair, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: ACCENT, transform: `scale(${accSc})`, transformOrigin: "center center", opacity: accOp }}>styles</div>
        </ChromaticAberration>
      </div>
      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.15)" sd="mb4B1" />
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
      {/* Z0 — Deep background */}
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <SwooshArc side="right" opacity={bgFade * 0.5} />
        <Ghost t="active" f={fl} s="mb4G2" fs={260} x={-20} y={300} c="rgba(213,213,213,0.25)" fontFamily={inter} r={-2} />
      </div>
      {/* Z1 — Grid with intersection dots (MB3 fix: wider 80% coverage, centered) */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid opacity={0.22} frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb4D2" />
      </div>
      {/* Z2 hero — with edge-blending mask (MB3 fix) */}
      <div style={{
        position: "absolute", left: hX - 425, top: hY - 380,
        transform: pxT(2, cam, `scale(${hSc})`),
        filter: `grayscale(${hGr})`,
        zIndex: 5,
        WebkitMaskImage: "linear-gradient(to right, black 0%, black 85%, transparent 100%)",
        maskImage: "linear-gradient(to right, black 0%, black 85%, transparent 100%)",
      }}>
        <LightbulbSVG size={850} colorMode="color" frame={fl} />
      </div>
      {/* Accent highlight ABOVE hero (z=8) */}
      <AccentHL cx={hX - 40} cy={hY + 60} r={130} progress={hlP} />
      {/* Z3 text — category label + bullets (MB3 fix: label NEAR bullets) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <CategoryLabel text="active" x={180} y={500} frame={fl} delay={6} />
        <BulletList items={["Hands-on", "Engaging", "Building"]} x={180} y={545} frame={fl} delay={10} />
        <BottomLabel text="active learning" frame={fl} delay={18} />
      </div>
      {/* Z4 — Foreground */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb4B2" />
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
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...px(0, cam) }}>
        <SwooshArc side="left" opacity={0.5} />
        <Ghost t="passive" f={fl} s="mb4G3" fs={240} x={300} y={340} c="rgba(213,213,213,0.25)" fontFamily={inter} r={1} />
      </div>
      {/* Z1 — Grid centered, 80% width */}
      <div style={{ position: "absolute", inset: 0, ...px(1, cam) }}>
        <SvgLineGrid opacity={0.22} frame={fl} delay={0} />
        <Dots f={fl} n={6} c="rgba(200,200,200,0.08)" sd="mb4D3" />
      </div>
      {/* Z2 hero — edge blend on LEFT side */}
      <div style={{
        position: "absolute", left: hX - 425, top: 80,
        transform: pxT(2, cam, "scale(1)"),
        zIndex: 5,
        WebkitMaskImage: "linear-gradient(to left, black 0%, black 85%, transparent 100%)",
        maskImage: "linear-gradient(to left, black 0%, black 85%, transparent 100%)",
      }}>
        <LightbulbSVG size={850} colorMode="color" frame={fl} />
      </div>
      {/* Accent highlight z=8 */}
      <AccentHL cx={hX + 60} cy={540} r={130} progress={hlP} />
      {/* Z3 text — category label + bullets */}
      <div style={{ position: "absolute", inset: 0 }}>
        <CategoryLabel text="passive" x={560} y={1020} frame={fl} delay={4} />
        <BulletList items={["Absorbing", "Observing", "Receiving"]} x={560} y={1065} frame={fl} delay={8} />
        <BottomLabel text="passive learning" frame={fl} delay={16} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...px(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(200,200,200,0.1)" sd="mb4B3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterMB4Learning: React.FC = () => {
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
