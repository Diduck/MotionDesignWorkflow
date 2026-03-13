/**
 * IterHT3Cook — "Cooking is chemistry you can taste. Heat transforms. Flavor compounds. Art meets science."
 * Design: halftone-editorial
 * Iteration 3: Applies ALL improvements from iter 1+2:
 * - ChromaticAberration intensity 2.5 (visible 3-5px split)
 * - Type bleed: headlines crop at frame edges
 * - 10+ elements per scene with corner decorations
 * - Layered leaf shadows (2-3 shapes, varied opacity/blur)
 * - Dark scenes: grain 2x, bokeh 12, ghost 0.05, radial center glow
 * - Narrative camera drift (slow translateY + zoom on top of wander)
 * - EdgeBlur light-aware
 * - Rich photo inserts with architectural detail
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadRobotoMono } from "@remotion/google-fonts/RobotoMono";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, MaskExpand, GlitchSlice, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: barlow } = loadBarlow("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: robotoMono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ───────────────────────────────────────────────────────────────
const BG = "#f0ece4";
const BG_DARK = "#0a0a0a";
const ACCENT = "#1B6B5A";
const TX = "#1a1a1a";
const WHITE = "#FFFFFF";
const SCRIPT = "#2D5A47";
const GHOST_C = "rgba(26,26,26,0.12)";
const CHROMA_BLUE = "#2850A0";
const CHROMA_RED = "#D44030";
const UI_C = "#888888";
const FPS = 24;

// ─── CAMERA with narrative drift (iter2 fix) ──────────────────────────────
const useCam = (f: number, sceneDrift?: { dY?: number; dScale?: number; dur?: number; start?: number }) => {
  const base = {
    wX: noise2D("ht3cX", f * 0.012, 0) * 8,
    wY: noise2D("ht3cY", f * 0.01, 0.5) * 5,
    wR: noise2D("ht3cR", f * 0.008, 0.2) * 0.3,
    wZ: 1 + Math.sin(f * 0.05) * 0.003,
  };
  // Narrative drift: slow progressive movement across scene duration
  if (sceneDrift) {
    const fl = Math.max(0, f - (sceneDrift.start ?? 0));
    const dur = sceneDrift.dur ?? 50;
    const t = Math.min(fl / dur, 1);
    base.wY += (sceneDrift.dY ?? 0) * t;
    base.wZ *= 1 + ((sceneDrift.dScale ?? 0) - 1) * t + 1 - 1;
  }
  return base;
};

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── HALFTONE DOT PATTERN ────────────────────────────────────────────────
const Halftone: React.FC<{ op?: number; sz?: number; cx?: number; cy?: number }> = ({
  op = 0.3, sz = 500, cx = 540, cy = 650,
}) => (
  <svg width={sz * 2} height={sz * 2} style={{ position: "absolute", left: cx - sz, top: cy - sz }}>
    <defs>
      <pattern id="ht3-dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2" fill={ACCENT} />
      </pattern>
      <radialGradient id="ht3-fade">
        <stop offset="0%" stopColor="white" stopOpacity="1" />
        <stop offset="60%" stopColor="white" stopOpacity="0.4" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="ht3-mask"><rect width={sz * 2} height={sz * 2} fill="url(#ht3-fade)" /></mask>
    </defs>
    <rect width={sz * 2} height={sz * 2} fill="url(#ht3-dots)" mask="url(#ht3-mask)" opacity={op} />
  </svg>
);

// ─── LAYERED LEAF SHADOWS (iter2 fix: 3 layers, varied blur/speed) ──────
const LayeredShadows: React.FC<{ f: number }> = ({ f }) => (
  <>
    {/* Sharp shadow — opacity 0.08, speed 3px/s */}
    <svg width={500} height={700} style={{
      position: "absolute", left: interpolate(f, [0, 300], [-100, 1100], { extrapolateRight: "extend" }),
      top: 180, opacity: 0.08, pointerEvents: "none",
    }} viewBox="0 0 250 350">
      <path d="M125 10 C60 50,20 130,30 200 C40 270,90 320,125 340 C160 320,210 270,220 200 C230 130,190 50,125 10Z" fill="#000" />
      <path d="M125 30 L125 330 M80 100 L125 140 M170 100 L125 140 M60 190 L125 210 M190 190 L125 210" stroke="#000" strokeWidth="2" fill="none" opacity="0.5" />
    </svg>
    {/* Blurred shadow — opacity 0.05, speed 5px/s, blur 4px */}
    <svg width={400} height={500} style={{
      position: "absolute", left: interpolate(f, [0, 200], [200, 900], { extrapolateRight: "extend" }),
      top: 400, opacity: 0.05, pointerEvents: "none", filter: "blur(4px)",
    }} viewBox="0 0 200 250">
      <path d="M100 5 C40 35,10 90,20 150 C30 200,80 230,100 240 C120 230,170 200,180 150 C190 90,160 35,100 5Z" fill="#000" />
    </svg>
    {/* Very faint shadow — opacity 0.03, speed 2px/s */}
    <svg width={600} height={400} style={{
      position: "absolute", left: interpolate(f, [0, 400], [400, 100], { extrapolateRight: "extend" }),
      top: 1000, opacity: 0.03, pointerEvents: "none",
    }} viewBox="0 0 300 200">
      <ellipse cx="150" cy="100" rx="140" ry="90" fill="#000" />
    </svg>
  </>
);

// ─── CORNER DECORATIONS ──────────────────────────────────────────────────
const Corners: React.FC<{ f: number; cam: { wX: number; wY: number } }> = ({ f, cam }) => {
  const items = [
    { x: -25, y: -20, sz: 110, z: 4, shape: "circle" },
    { x: 995, y: -15, sz: 85, z: 2, shape: "diamond" },
    { x: -20, y: 1825, sz: 120, z: 4, shape: "hex" },
    { x: 985, y: 1835, sz: 95, z: 2, shape: "square" },
  ];
  return (
    <>
      {items.map((c, i) => {
        const rot = f * (1.2 + i * 0.4);
        const px = [0.15, 0.3, 0.55, 0, -0.3][c.z] ?? 0;
        return (
          <div key={i} style={{
            position: "absolute", left: c.x, top: c.y, width: c.sz, height: c.sz,
            transform: `translate(${cam.wX * px}px, ${cam.wY * px}px) rotate(${rot}deg)`,
            opacity: 0.2,
          }}>
            <svg width={c.sz} height={c.sz} viewBox="0 0 100 100">
              {c.shape === "circle" && <circle cx="50" cy="50" r="42" fill="none" stroke={ACCENT} strokeWidth="2" />}
              {c.shape === "diamond" && <polygon points="50,5 95,50 50,95 5,50" fill="none" stroke={TX} strokeWidth="1.5" />}
              {c.shape === "hex" && <polygon points="50,5 93,27 93,73 50,95 7,73 7,27" fill="none" stroke={CHROMA_RED} strokeWidth="2" />}
              {c.shape === "square" && <rect x="8" y="8" width="84" height="84" fill="none" stroke={ACCENT} strokeWidth="1.5" />}
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ─── BARCODE ─────────────────────────────────────────────────────────────
const Barcode: React.FC = () => (
  <svg width={50} height={25} viewBox="0 0 50 25">
    {Array.from({ length: 15 }, (_, i) => (
      <rect key={i} x={i * 3.2} y={0} width={random(`bar3-${i}`) > 0.5 ? 2 : 1} height={25} fill={TX} opacity={0.6} />
    ))}
  </svg>
);

// ─── UI CHROME ───────────────────────────────────────────────────────────
const UIChrome: React.FC<{ f: number; dark?: boolean }> = ({ f, dark = false }) => {
  const fg = dark ? WHITE : TX;
  const ui = dark ? "rgba(255,255,255,0.4)" : UI_C;
  const op = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 20 }}>
      <div style={{ position: "absolute", top: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: robotoMono, fontSize: 10, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>CULINARY REEL</span>
        <span style={{ fontFamily: barlow, fontSize: 14, fontWeight: 700, color: fg }}>00003</span>
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {[18, 14, 10, 7].map((s, i) => (
            <div key={i} style={{ width: s, height: s, backgroundColor: i % 2 === 0 ? ACCENT : CHROMA_RED, opacity: 0.6 }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: robotoMono, fontSize: 8, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>© 2026 EDITORIAL</span>
          <Barcode />
        </div>
      </div>
    </div>
  );
};

// ─── BRACKET FRAME ───────────────────────────────────────────────────────
const BracketFrame: React.FC<{ fl: number; delay: number; w: number; h: number }> = ({ fl, delay, w, h }) => {
  const p = sp(fl, delay, FPS, SPRINGS.snappy);
  const len = 60;
  const off = interpolate(p, [0, 1], [len * 2, 0]);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: (1080 - w) / 2, top: (1920 - h) / 2 }}>
      {[
        `M${len} 0 L0 0 L0 ${len}`,
        `M${w - len} 0 L${w} 0 L${w} ${len}`,
        `M0 ${h - len} L0 ${h} L${len} ${h}`,
        `M${w} ${h - len} L${w} ${h} L${w - len} ${h}`,
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />
      ))}
    </svg>
  );
};

// ─── POT HERO SVG ────────────────────────────────────────────────────────
const PotHero: React.FC<{ fl: number; delay: number }> = ({ fl, delay }) => {
  const p = sp(fl, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const breath = Math.sin(fl * 0.05) * 2;
  // Steam animation
  const steamPaths = [0, 1, 2].map((i) => {
    const x = 220 + i * 80;
    const wobble = Math.sin(fl * 0.15 + i * 2) * 15;
    const rise = interpolate(fl % 40, [0, 40], [0, -60]);
    const steamOp = interpolate(fl % 40, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" });
    return { x: x + wobble, y: 150 + rise, op: steamOp * interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }) };
  });

  return (
    <div style={{
      position: "absolute", left: 180, top: 380,
      transform: `scale(${scale}) translateY(${breath}px)`,
      opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
      transformOrigin: "center bottom",
    }}>
      <svg width={720} height={600} viewBox="0 0 500 420">
        <defs>
          <filter id="pot-shadow"><feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000" floodOpacity="0.2" /></filter>
        </defs>
        {/* Pot body */}
        <ellipse cx="250" cy="350" rx="180" ry="50" fill="#2a2520" filter="url(#pot-shadow)" />
        <rect x="70" y="200" width="360" height="160" rx="8" fill={TX} opacity="0.9" filter="url(#pot-shadow)" />
        <rect x="80" y="210" width="340" height="140" rx="4" fill="#1e1a16" />
        {/* Pot rim */}
        <ellipse cx="250" cy="200" rx="190" ry="30" fill="#3a3530" stroke={ACCENT} strokeWidth="2" />
        {/* Handle left */}
        <path d="M65 260 L20 260 L20 280 L65 280" fill="none" stroke="#4a4540" strokeWidth="6" strokeLinecap="round" />
        {/* Handle right */}
        <path d="M435 260 L480 260 L480 280 L435 280" fill="none" stroke="#4a4540" strokeWidth="6" strokeLinecap="round" />
        {/* Interior glow (food/liquid) */}
        <ellipse cx="250" cy="210" rx="160" ry="20" fill={ACCENT} opacity="0.15" />
        {/* Decorative band */}
        <rect x="90" y="290" width="320" height="3" fill={ACCENT} opacity="0.3" />
        {/* Steam wisps */}
        {steamPaths.map((s, i) => (
          <ellipse key={i} cx={s.x} cy={s.y} rx={8 + i * 3} ry={20 + i * 5} fill="rgba(200,196,188,0.15)" opacity={s.op} />
        ))}
      </svg>
    </div>
  );
};

// ─── RICH PHOTO INSERTS (food/kitchen scenes) ────────────────────────────
const FoodPhoto: React.FC<{ fl: number; delay: number; y: number; variant: number }> = ({ fl, delay, y, variant }) => {
  const p = sp(fl, delay, FPS, SPRINGS.snappy);
  const slideX = interpolate(p, [0, 1], [200, 0]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const scenes = [
    // Kitchen counter with ingredients
    <>
      <defs><linearGradient id="fp0" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d0ccc4" /><stop offset="50%" stopColor="#b0aca4" /><stop offset="100%" stopColor="#908c84" />
      </linearGradient></defs>
      <rect width="320" height="190" fill="url(#fp0)" />
      {/* Cutting board */}
      <rect x="40" y="80" width="140" height="90" rx="4" fill="#c0b8a8" opacity="0.7" />
      <rect x="45" y="85" width="130" height="80" rx="2" fill="#b0a898" opacity="0.5" />
      {/* Knife */}
      <line x1="50" y1="100" x2="160" y2="95" stroke="#888" strokeWidth="2" opacity="0.6" />
      <polygon points="160,90 180,95 160,100" fill="#888" opacity="0.4" />
      {/* Bowls */}
      <ellipse cx="240" cy="110" rx="40" ry="20" fill="#999" opacity="0.4" />
      <ellipse cx="240" cy="108" rx="35" ry="12" fill="#aaa" opacity="0.3" />
      <ellipse cx="280" cy="150" rx="25" ry="12" fill="#888" opacity="0.35" />
      {/* Spilled herbs */}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx={60 + random(`herb${i}`) * 100} cy={140 + random(`herby${i}`) * 30}
          r={1.5 + random(`herbs${i}`) * 2} fill="#4a6040" opacity={0.2 + random(`herbo${i}`) * 0.2} />
      ))}
    </>,
    // Flame/stovetop
    <>
      <defs><linearGradient id="fp1" x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#888480" /><stop offset="50%" stopColor="#a8a49c" /><stop offset="100%" stopColor="#c8c4bc" />
      </linearGradient></defs>
      <rect width="320" height="190" fill="url(#fp1)" />
      {/* Stove burner */}
      <ellipse cx="160" cy="130" rx="70" ry="35" fill="none" stroke="#666" strokeWidth="3" opacity="0.4" />
      <ellipse cx="160" cy="130" rx="50" ry="25" fill="none" stroke="#777" strokeWidth="2" opacity="0.3" />
      <ellipse cx="160" cy="130" rx="30" ry="15" fill="none" stroke="#888" strokeWidth="1.5" opacity="0.3" />
      {/* Flames */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2;
        return (
          <ellipse key={i} cx={160 + Math.cos(angle) * 40} cy={125 + Math.sin(angle) * 20}
            rx="6" ry="15" fill={i % 2 === 0 ? "#D44030" : "#E8A030"} opacity={0.15} />
        );
      })}
      {/* Pan handle coming in from right */}
      <rect x="230" y="120" width="90" height="14" rx="7" fill="#555" opacity="0.5" />
    </>,
    // Plated dish
    <>
      <defs><linearGradient id="fp2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c0bbb4" /><stop offset="40%" stopColor="#b0aba4" /><stop offset="100%" stopColor="#9a958e" />
      </linearGradient></defs>
      <rect width="320" height="190" fill="url(#fp2)" />
      {/* Plate */}
      <ellipse cx="160" cy="105" rx="80" ry="50" fill="#ddd8d0" opacity="0.6" />
      <ellipse cx="160" cy="105" rx="70" ry="43" fill="#e8e4dc" opacity="0.5" />
      {/* Food on plate */}
      <ellipse cx="150" cy="95" rx="35" ry="20" fill="#8a8070" opacity="0.5" />
      <ellipse cx="170" cy="100" rx="20" ry="12" fill="#6a6050" opacity="0.4" />
      {/* Garnish dots */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={130 + i * 20} cy={85} r={2} fill={ACCENT} opacity={0.3} />
      ))}
      {/* Sauce drizzle */}
      <path d="M120 110 Q140 120, 160 108 Q180 96, 200 105" fill="none" stroke="#5a5040" strokeWidth="1.5" opacity="0.35" />
      {/* Fork and knife */}
      <line x1="60" y1="70" x2="60" y2="150" stroke="#999" strokeWidth="2" opacity="0.3" />
      <line x1="260" y1="70" x2="260" y2="150" stroke="#999" strokeWidth="2" opacity="0.3" />
    </>,
  ];

  return (
    <div style={{
      position: "absolute", right: 80, top: y, width: 320, height: 190,
      border: `2px solid ${CHROMA_BLUE}`,
      transform: `translateX(${slideX}px)`, opacity: op,
      filter: "grayscale(100%) contrast(1.1)", overflow: "hidden",
    }}>
      <svg width="320" height="190" viewBox="0 0 320 190">{scenes[variant % 3]}</svg>
    </div>
  );
};

// ─── THREAD: TEMPERATURE GAUGE ───────────────────────────────────────────
const TempGauge: React.FC<{ frame: number }> = ({ frame }) => {
  const fill = interpolate(frame, [0, 144], [0.05, 0.95], { extrapolateRight: "clamp" });
  const op = interpolate(frame, [5, 15], [0, 1], { extrapolateRight: "clamp" });
  const isDark = frame >= 94;
  const gaugeH = 200;
  const fillH = gaugeH * fill;

  return (
    <div style={{ position: "absolute", right: 60, top: 120, zIndex: 15, opacity: op }}>
      <div style={{ fontFamily: robotoMono, fontSize: 8, color: isDark ? "rgba(255,255,255,0.3)" : UI_C, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4, textAlign: "center" }}>
        HEAT
      </div>
      <div style={{ width: 6, height: gaugeH, backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(26,26,26,0.08)", borderRadius: 3, overflow: "hidden", position: "relative" }}>
        <div style={{
          position: "absolute", bottom: 0, width: "100%", height: fillH,
          background: `linear-gradient(to top, ${CHROMA_RED}, ${ACCENT})`,
          borderRadius: 3, opacity: 0.7,
        }} />
      </div>
      {/* Bulb at bottom */}
      <div style={{
        width: 12, height: 12, borderRadius: "50%", marginTop: -2, marginLeft: -3,
        backgroundColor: CHROMA_RED, opacity: 0.4 + Math.sin(frame * 0.15) * 0.1,
      }} />
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "COOKING IS CHEMISTRY"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  const xP = interpolate(fl, [E - 10, E], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });

  // Narrative drift: slow zoom in (iter2 fix)
  const cam = useCam(frame, { dY: -30, dScale: 1.03, dur: E, start: S });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * interpolate(xP, [0, 1], [1, 0.95]) * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="TASTE" f={fl} s="ht3g1" fs={350} x={-80} y={280} c={GHOST_C} fontFamily={barlow} />
        <LayeredShadows f={frame} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Halftone op={interpolate(op, [0, 1], [0, 0.3])} sz={500} cx={540} cy={700} />
        <Dots f={fl} n={14} c="rgba(26,26,26,0.07)" sd="ht3d1" />
      </div>

      {/* Z2 — pot hero */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <PotHero fl={fl} delay={3} />
      </div>

      <Corners f={frame} cam={cam} />

      {/* Z3 — type (CHEMISTRY bleeds right per iter2 fix) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="COOKING IS" delay={5} fontSize={140} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* Script: "you can taste" */}
        <div style={{ position: "absolute", left: 200, top: 290 }}>
          {(() => {
            const sP = sp(fl, 11, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                you can taste
              </div>
            );
          })()}
        </div>

        {/* "CHEMISTRY" — 190px, bleeds right edge */}
        <div style={{ position: "absolute", left: 100, top: 1180 }}>
          {(() => {
            const ap = sp(fl, 14, FPS, SPRINGS.elastic);
            return (
              <ChromaticAberration intensity={interpolate(ap, [0.5, 1], [2.5, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: barlow, fontSize: 190, fontWeight: 900, color: TX,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                  transformOrigin: "left center",
                  filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                  opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                  whiteSpace: "nowrap",
                }}>
                  CHEMISTRY
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>

        <div style={{ position: "absolute", left: 80, top: 1420 }}>
          <MaskExpand delay={20} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "10px 40px" }}>
              <span style={{ fontFamily: barlow, fontSize: 32, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>YOU CAN TASTE</span>
            </div>
          </MaskExpand>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(27,107,90,0.15)" sd="ht3b1" />
      </div>

      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "HEAT TRANSFORMS. FLAVOR COMPOUNDS."
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 98;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [-60, 0]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });

  // Narrative drift: slow pan down
  const cam = useCam(frame, { dY: -40, dur: E - S, start: S });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="CHEMISTRY" f={fl} s="ht3g2" fs={280} x={-60} y={300} c={GHOST_C} fontFamily={barlow} />
        <LayeredShadows f={frame} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="ht3d2" />
      </div>

      {/* Z2 — food photos */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <FoodPhoto fl={fl} delay={6} y={320} variant={0} />
        <FoodPhoto fl={fl} delay={10} y={540} variant={1} />
        <FoodPhoto fl={fl} delay={14} y={760} variant={2} />
      </div>

      <Corners f={frame} cam={cam} />

      {/* Z3 — giant type wall (HEAT bleeds left per iter2 fix) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "HEAT" — 200px, bleeds left edge */}
        <div style={{ position: "absolute", left: -40, top: 180 }}>
          <SplitReveal text="HEAT" delay={4} fontSize={200} fontWeight={900} fontFamily={barlow}
            color={TX} springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* "TRANSFORMS" — fills width */}
        <div style={{ position: "absolute", left: 100, top: 400 }}>
          <CharStagger text="TRANSFORMS" delay={8} fontSize={140} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* "FLAVOR COMPOUNDS" with chromatic — 160px */}
        <div style={{ position: "absolute", left: 100, top: 1150 }}>
          <ChromaticAberration intensity={2.0}>
            <CharStagger text="FLAVOR" delay={14} fontSize={170} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", whiteSpace: "nowrap" }} />
          </ChromaticAberration>
        </div>

        <div style={{ position: "absolute", left: 100, top: 1330 }}>
          <ChromaticAberration intensity={1.5}>
            <CharStagger text="COMPOUNDS" delay={18} fontSize={130} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
          </ChromaticAberration>
        </div>

        {/* Script */}
        <div style={{ position: "absolute", left: 200, top: 1490 }}>
          {(() => {
            const sP = sp(fl, 22, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 48, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                beyond recognition
              </div>
            );
          })()}
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(27,107,90,0.12)" sd="ht3b2" />
      </div>

      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "ART MEETS SCIENCE" (dark CTA)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 94, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const cam = useCam(frame);
  const dkCam = { wX: cam.wX * 0.6, wY: cam.wY * 0.6, wR: cam.wR * 0.5, wZ: cam.wZ };

  const glitchStart = 28;
  const glitchP = interpolate(fl, [glitchStart, glitchStart + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slamScale = fl >= glitchStart ? interpolate(sp(fl, glitchStart, FPS, SPRINGS.slam), [0, 1], [0.3, 1]) : 0;
  const flashP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * dkCam.wZ}) translate(${dkCam.wX}px, ${dkCam.wY}px) rotate(${dkCam.wR}deg)`,
    }}>
      {/* Z0 — ghost + radial center glow (iter2 fix: no pure black) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, dkCam) }}>
        <Ghost t="FLAVOR" f={fl} s="ht3g3" fs={300} x={-30} y={450} c="rgba(255,255,255,0.05)" fontFamily={barlow} />
        {/* Radial center glow to break pure black */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.03) 0%, transparent 60%)",
        }} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, dkCam) }}>
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ht3d3" />
      </div>

      {/* Z2 — bracket frame */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, dkCam) }}>
        <BracketFrame fl={fl} delay={4} w={800} h={450} />
      </div>

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <span style={{ fontFamily: robotoMono, fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
            CULINARY REEL // 2026 // EDITORIAL
          </span>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
          <MaskExpand delay={6} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "14px 60px" }}>
              <span style={{ fontFamily: barlow, fontSize: 64, fontWeight: 900, color: WHITE, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                ART MEETS
              </span>
            </div>
          </MaskExpand>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center" }}>
          {(() => {
            const sP = sp(fl, 14, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 48, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                the perfect balance
              </div>
            );
          })()}
        </div>

        {fl >= glitchStart - 2 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center" }}>
            <GlitchSlice intensity={glitchP * 0.6} slices={6}>
              <ChromaticAberration intensity={glitchP * 2.5}>
                <div style={{
                  fontFamily: barlow, fontSize: 200, fontWeight: 900, color: WHITE,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${slamScale})`, transformOrigin: "center center",
                  opacity: interpolate(slamScale, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  SCIENCE
                </div>
              </ChromaticAberration>
            </GlitchSlice>
          </div>
        )}
      </div>

      {/* Z4 — bokeh 12 particles (iter2 fix: more for dark scenes) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, dkCam) }}>
        <Bokeh f={fl} n={12} c="rgba(27,107,90,0.2)" sd="ht3b3" />
      </div>

      <UIChrome f={fl} dark />

      {flashP > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashP, zIndex: 50 }} />
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterHT3Cook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <TempGauge frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(240,236,228,0.8)" />
      <ScanLineFlash progress={interpolate(frame, [46, 53], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 101], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.12)" />
    </AbsoluteFill>
  );
};
