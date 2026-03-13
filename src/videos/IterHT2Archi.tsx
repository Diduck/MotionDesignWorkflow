/**
 * IterHT2Archi — "Great architecture is invisible. You feel it. Space shapes emotion."
 * Design: halftone-editorial
 * Iteration 2: Applies BIBLE improvements from iter 1:
 * - 10+ elements per scene
 * - Aggressive sizing (headlines ≥160px, accent ≥180px)
 * - 4 floating corner decorations
 * - EdgeBlur light-aware (reduced on cream)
 * - Rich photo insert textures (not flat grey)
 * - Ghost text ≥300px, opacity ≥0.12
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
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

// ─── CAMERA ────────────────────────────────────────────────────────────────
const useCam = (f: number) => ({
  wX: noise2D("ht2cX", f * 0.012, 0) * 8,
  wY: noise2D("ht2cY", f * 0.01, 0.5) * 5,
  wR: noise2D("ht2cR", f * 0.008, 0.2) * 0.3,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── HALFTONE DOT PATTERN (bigger per iter1 fix) ──────────────────────────
const HalftonePattern: React.FC<{ op?: number; sz?: number; cx?: number; cy?: number }> = ({
  op = 0.3, sz = 500, cx = 540, cy = 650,
}) => (
  <svg width={sz * 2} height={sz * 2} style={{ position: "absolute", left: cx - sz, top: cy - sz }}>
    <defs>
      <pattern id="ht2-dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2" fill={ACCENT} />
      </pattern>
      <radialGradient id="ht2-fade">
        <stop offset="0%" stopColor="white" stopOpacity="1" />
        <stop offset="60%" stopColor="white" stopOpacity="0.4" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="ht2-mask"><rect width={sz * 2} height={sz * 2} fill="url(#ht2-fade)" /></mask>
    </defs>
    <rect width={sz * 2} height={sz * 2} fill="url(#ht2-dots)" mask="url(#ht2-mask)" opacity={op} />
  </svg>
);

// ─── LEAF SHADOW ──────────────────────────────────────────────────────────
const LeafShadow: React.FC<{ f: number }> = ({ f }) => {
  const x = interpolate(f, [0, 300], [-200, 1200], { extrapolateRight: "extend" });
  return (
    <svg width={600} height={800} style={{ position: "absolute", left: x, top: 200, opacity: 0.08, pointerEvents: "none" }} viewBox="0 0 300 400">
      <path d="M150 20 C80 60,30 140,40 220 C50 300,100 360,150 380 C200 360,250 300,260 220 C270 140,220 60,150 20Z" fill="#000" />
      <path d="M150 40 L150 360 M100 120 L150 160 M200 120 L150 160 M80 200 L150 230 M220 200 L150 230" stroke="#000" strokeWidth="2" fill="none" opacity="0.5" />
    </svg>
  );
};

// ─── FLOATING CORNER DECORATIONS (per iter1 fix — MANDATORY) ──────────────
const CornerDecorations: React.FC<{ f: number; cam: { wX: number; wY: number } }> = ({ f, cam }) => {
  const configs = [
    { x: -20, y: -15, sz: 100, z: 4, shape: "circle" as const },
    { x: 1000, y: -10, sz: 80, z: 2, shape: "diamond" as const },
    { x: -15, y: 1830, sz: 120, z: 4, shape: "square" as const },
    { x: 990, y: 1840, sz: 90, z: 2, shape: "triangle" as const },
  ];

  return (
    <>
      {configs.map((c, i) => {
        const rot = f * (1.5 + i * 0.3);
        const px = [0.15, 0.3, 0.55, 0, -0.3][c.z] ?? 0;
        return (
          <div key={i} style={{
            position: "absolute", left: c.x, top: c.y,
            width: c.sz, height: c.sz,
            transform: `translate(${cam.wX * px}px, ${cam.wY * px}px) rotate(${rot}deg)`,
            opacity: 0.25,
          }}>
            <svg width={c.sz} height={c.sz} viewBox="0 0 100 100">
              {c.shape === "circle" && <circle cx="50" cy="50" r="45" fill="none" stroke={ACCENT} strokeWidth="2" />}
              {c.shape === "diamond" && <polygon points="50,5 95,50 50,95 5,50" fill="none" stroke={TX} strokeWidth="1.5" />}
              {c.shape === "square" && <rect x="10" y="10" width="80" height="80" fill="none" stroke={CHROMA_RED} strokeWidth="2" />}
              {c.shape === "triangle" && <polygon points="50,10 90,85 10,85" fill="none" stroke={ACCENT} strokeWidth="1.5" />}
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
      <rect key={i} x={i * 3.2} y={0} width={random(`bar2-${i}`) > 0.5 ? 2 : 1} height={25} fill={TX} opacity={0.6} />
    ))}
  </svg>
);

// ─── UI CHROME (persistent) ──────────────────────────────────────────────
const UIChrome: React.FC<{ f: number; dark?: boolean }> = ({ f, dark = false }) => {
  const fg = dark ? WHITE : TX;
  const ui = dark ? "rgba(255,255,255,0.4)" : UI_C;
  const op = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 20 }}>
      <div style={{ position: "absolute", top: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: robotoMono, fontSize: 10, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>ARCHITECTURE REEL</span>
        <span style={{ fontFamily: barlow, fontSize: 14, fontWeight: 700, color: fg, letterSpacing: "-0.02em" }}>00002</span>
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
      <path d={`M${len} 0 L0 0 L0 ${len}`} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />
      <path d={`M${w - len} 0 L${w} 0 L${w} ${len}`} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />
      <path d={`M0 ${h - len} L0 ${h} L${len} ${h}`} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />
      <path d={`M${w} ${h - len} L${w} ${h} L${w - len} ${h}`} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />
    </svg>
  );
};

// ─── BUILDING SVG HERO (architectural silhouette) ────────────────────────
const BuildingHero: React.FC<{ fl: number; delay: number }> = ({ fl, delay }) => {
  const p = sp(fl, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const breath = Math.sin(fl * 0.04) * 2;

  return (
    <div style={{
      position: "absolute", left: 240, top: 350,
      transform: `scale(${scale}) translateY(${breath}px)`,
      opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
      transformOrigin: "center bottom",
    }}>
      <svg width={600} height={800} viewBox="0 0 300 400">
        <defs>
          <filter id="bldg-shadow">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.2" />
          </filter>
        </defs>
        {/* Main tower */}
        <rect x="100" y="40" width="100" height="340" fill={TX} opacity="0.9" filter="url(#bldg-shadow)" />
        {/* Windows grid */}
        {Array.from({ length: 12 }, (_, row) =>
          Array.from({ length: 3 }, (_, col) => (
            <rect key={`${row}-${col}`} x={110 + col * 28} y={55 + row * 27} width={18} height={14}
              fill={BG} opacity={0.6 + random(`win-${row}-${col}`) * 0.3} />
          ))
        )}
        {/* Left wing */}
        <rect x="30" y="120" width="70" height="260" fill={TX} opacity="0.7" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={`lw-${i}`} x={38} y={135 + i * 30} width={14} height={10} fill={BG} opacity="0.5" />
        ))}
        {/* Right wing */}
        <rect x="200" y="160" width="80" height="220" fill={TX} opacity="0.75" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={`rw-${i}`} x={210} y={175 + i * 32} width={16} height={12} fill={BG} opacity="0.5" />
        ))}
        {/* Antenna/spire */}
        <line x1="150" y1="0" x2="150" y2="40" stroke={TX} strokeWidth="3" />
        <circle cx="150" cy="0" r="4" fill={ACCENT} />
        {/* Ground plane */}
        <rect x="10" y="380" width="280" height="3" fill={TX} opacity="0.3" />
        {/* Entrance */}
        <rect x="130" y="350" width="40" height="30" rx="20" ry="20" fill={ACCENT} opacity="0.4" />
      </svg>
    </div>
  );
};

// ─── RICH PHOTO INSERTS (iter1 fix: no flat grey!) ───────────────────────
const PhotoInsert: React.FC<{ fl: number; delay: number; y: number; variant: number }> = ({ fl, delay, y, variant }) => {
  const p = sp(fl, delay, FPS, SPRINGS.snappy);
  const slideX = interpolate(p, [0, 1], [200, 0]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Rich interior textures per variant
  const textures = [
    // Variant 0: Concrete interior with light beams
    <>
      <defs><linearGradient id={`pi0-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d8d4cc" /><stop offset="40%" stopColor="#b8b4ac" />
        <stop offset="70%" stopColor="#989490" /><stop offset="100%" stopColor="#787470" />
      </linearGradient></defs>
      <rect width="320" height="190" fill={`url(#pi0-${variant})`} />
      {/* Light beam */}
      <polygon points="0,0 120,0 80,190 0,190" fill="white" opacity="0.15" />
      {/* Columns */}
      <rect x="60" y="40" width="12" height="150" fill="#707068" opacity="0.6" />
      <rect x="160" y="20" width="12" height="170" fill="#707068" opacity="0.5" />
      <rect x="250" y="50" width="12" height="140" fill="#707068" opacity="0.4" />
      {/* Floor line */}
      <line x1="0" y1="170" x2="320" y2="170" stroke="#605c58" strokeWidth="1" opacity="0.4" />
      {/* Ceiling detail */}
      <rect x="0" y="0" width="320" height="4" fill="#a09c98" opacity="0.3" />
    </>,
    // Variant 1: Staircase
    <>
      <defs><linearGradient id={`pi1-${variant}`} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#c8c4bc" /><stop offset="50%" stopColor="#a8a49c" />
        <stop offset="100%" stopColor="#888480" />
      </linearGradient></defs>
      <rect width="320" height="190" fill={`url(#pi1-${variant})`} />
      {/* Stair steps */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={40 + i * 42} y={150 - i * 22} width={42} height={22 + i * 22}
          fill={`rgba(90,86,82,${0.2 + i * 0.08})`} />
      ))}
      {/* Railing */}
      <line x1="55" y1="145" x2="280" y2="30" stroke="#504c48" strokeWidth="2" opacity="0.5" />
      {/* Window glow */}
      <ellipse cx="280" cy="50" rx="30" ry="40" fill="white" opacity="0.12" />
    </>,
    // Variant 2: Archway corridor
    <>
      <defs><linearGradient id={`pi2-${variant}`} x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#b0aca4" /><stop offset="50%" stopColor="#c8c4bc" />
        <stop offset="100%" stopColor="#908c84" />
      </linearGradient></defs>
      <rect width="320" height="190" fill={`url(#pi2-${variant})`} />
      {/* Archway */}
      <path d="M100 190 L100 60 Q160 10 220 60 L220 190" fill="none" stroke="#605c58" strokeWidth="3" opacity="0.5" />
      {/* Inner arch (perspective) */}
      <path d="M130 190 L130 80 Q160 45 190 80 L190 190" fill="rgba(200,196,188,0.5)" stroke="#706c68" strokeWidth="1.5" opacity="0.4" />
      {/* Floor tiles */}
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={60 + i * 50} y1="170" x2={60 + i * 50} y2="190" stroke="#807c78" strokeWidth="0.5" opacity="0.3" />
      ))}
      {/* Light at end of corridor */}
      <ellipse cx="160" cy="100" rx="15" ry="25" fill="white" opacity="0.2" />
    </>,
  ];

  return (
    <div style={{
      position: "absolute", right: 80, top: y,
      width: 320, height: 190,
      border: `2px solid ${CHROMA_BLUE}`,
      transform: `translateX(${slideX}px)`,
      opacity: op,
      filter: "grayscale(100%) contrast(1.1)",
      overflow: "hidden",
    }}>
      <svg width="320" height="190" viewBox="0 0 320 190">
        {textures[variant % 3]}
      </svg>
    </div>
  );
};

// ─── THREAD ELEMENT: EXPANDING RING ──────────────────────────────────────
const ExpandingRing: React.FC<{ frame: number }> = ({ frame }) => {
  const size = interpolate(frame, [0, 144], [40, 300], { extrapolateRight: "clamp" });
  const op = interpolate(frame, [5, 15], [0, 0.2], { extrapolateRight: "clamp" });
  const stroke = interpolate(frame, [0, 144], [3, 1.5], { extrapolateRight: "clamp" });
  const isDark = frame >= 94;

  return (
    <div style={{
      position: "absolute", left: 540 - size / 2, top: 960 - size / 2,
      width: size, height: size, zIndex: 15, pointerEvents: "none",
    }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 2}
          fill="none" stroke={isDark ? WHITE : ACCENT}
          strokeWidth={stroke} opacity={op}
          strokeDasharray={`${size * 0.3} ${size * 0.15}`}
        />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "GREAT ARCHITECTURE IS INVISIBLE"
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
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCam(frame);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — deep bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SPACE" f={fl} s="ht2g1" fs={350} x={-60} y={280} c={GHOST_C} fontFamily={barlow} />
        <LeafShadow f={frame} />
      </div>

      {/* Z1 — halftone + dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <HalftonePattern op={interpolate(op, [0, 1], [0, 0.3])} sz={500} cx={540} cy={700} />
        <Dots f={fl} n={12} c="rgba(26,26,26,0.07)" sd="ht2d1" />
      </div>

      {/* Z2 — building hero */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <BuildingHero fl={fl} delay={3} />
      </div>

      {/* Corner decorations (Z2/Z4) */}
      <CornerDecorations f={frame} cam={cam} />

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "GREAT" — headline 160px */}
        <div style={{ position: "absolute", left: 180, top: 150 }}>
          <CharStagger text="GREAT" delay={5} fontSize={160} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* "ARCHITECTURE" smaller below */}
        <div style={{ position: "absolute", left: 180, top: 310 }}>
          {(() => {
            const ap = sp(fl, 9, FPS, SPRINGS.snappy);
            return (
              <div style={{
                fontFamily: barlow, fontSize: 80, fontWeight: 900, color: TX,
                textTransform: "uppercase", letterSpacing: "-0.02em",
                opacity: interpolate(ap, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(ap, [0, 1], [40, 0])}px)`,
              }}>
                ARCHITECTURE
              </div>
            );
          })()}
        </div>

        {/* Script: "is truly" */}
        <div style={{ position: "absolute", left: 200, top: 400 }}>
          {(() => {
            const sP = sp(fl, 13, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                is truly
              </div>
            );
          })()}
        </div>

        {/* "INVISIBLE" — accent 180px with chromatic */}
        <div style={{ position: "absolute", left: 100, top: 1220 }}>
          {(() => {
            const ap = sp(fl, 16, FPS, SPRINGS.elastic);
            return (
              <ChromaticAberration intensity={interpolate(ap, [0.5, 1], [1.5, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: barlow, fontSize: 180, fontWeight: 900, color: TX,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                  transformOrigin: "left center",
                  filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                  opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  INVISIBLE
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>

        {/* Banner */}
        <div style={{ position: "absolute", left: 80, top: 1440 }}>
          <MaskExpand delay={22} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "10px 40px" }}>
              <span style={{ fontFamily: barlow, fontSize: 32, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>
                IS INVISIBLE
              </span>
            </div>
          </MaskExpand>
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(27,107,90,0.15)" sd="ht2b1" />
      </div>

      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "YOU DON'T SEE IT. YOU FEEL IT."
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
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCam(frame);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost from scene 1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="INVISIBLE" f={fl} s="ht2g2" fs={300} x={-40} y={300} c={GHOST_C} fontFamily={barlow} />
        <LeafShadow f={frame} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(26,26,26,0.07)" sd="ht2d2" />
      </div>

      {/* Z2 — photo inserts (rich textures per iter1 fix) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <PhotoInsert fl={fl} delay={6} y={350} variant={0} />
        <PhotoInsert fl={fl} delay={10} y={570} variant={1} />
        <PhotoInsert fl={fl} delay={14} y={790} variant={2} />
      </div>

      <CornerDecorations f={frame} cam={cam} />

      {/* Z3 — giant type wall (filling 60% height per iter1 fix) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "YOU DON'T" — 180px giant */}
        <div style={{ position: "absolute", left: 180, top: 200 }}>
          <SplitReveal text="YOU DON'T" delay={4} fontSize={180} fontWeight={900} fontFamily={barlow}
            color={TX} springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* "SEE IT" — 180px */}
        <div style={{ position: "absolute", left: 180, top: 400 }}>
          <CharStagger text="SEE IT" delay={8} fontSize={180} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.elastic}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
        </div>

        {/* "YOU FEEL IT" — accent with chromatic */}
        <div style={{ position: "absolute", left: 180, top: 1180 }}>
          <ChromaticAberration intensity={1.0}>
            <CharStagger text="YOU FEEL IT" delay={14} fontSize={160} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }} />
          </ChromaticAberration>
        </div>

        {/* Script: "with every breath" */}
        <div style={{ position: "absolute", left: 200, top: 1380 }}>
          {(() => {
            const sP = sp(fl, 20, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                with every breath
              </div>
            );
          })()}
        </div>

        {/* Banner */}
        <div style={{ position: "absolute", left: 80, top: 1460 }}>
          <MaskExpand delay={24} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "10px 36px" }}>
              <span style={{ fontFamily: barlow, fontSize: 28, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>
                FEEL THE SPACE
              </span>
            </div>
          </MaskExpand>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(27,107,90,0.12)" sd="ht2b2" />
      </div>

      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SPACE SHAPES EMOTION" (dark CTA)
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
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, dkCam) }}>
        <Ghost t="FEEL" f={fl} s="ht2g3" fs={300} x={-20} y={500} c="rgba(255,255,255,0.05)" fontFamily={barlow} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, dkCam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ht2d3" />
      </div>

      {/* Z2 — bracket frame */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, dkCam) }}>
        <BracketFrame fl={fl} delay={4} w={800} h={400} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <span style={{ fontFamily: robotoMono, fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
            ARCHITECTURE REEL // 2026
          </span>
        </div>

        {/* "SPACE SHAPES" banner */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", justifyContent: "center" }}>
          <MaskExpand delay={6} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "14px 60px" }}>
              <span style={{ fontFamily: barlow, fontSize: 64, fontWeight: 900, color: WHITE, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                SPACE SHAPES
              </span>
            </div>
          </MaskExpand>
        </div>

        {/* Script */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center" }}>
          {(() => {
            const sP = sp(fl, 14, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 44, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                everything around you
              </div>
            );
          })()}
        </div>

        {/* "EMOTION" — glitch CTA 200px */}
        {fl >= glitchStart - 2 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center" }}>
            <GlitchSlice intensity={glitchP * 0.6} slices={6}>
              <ChromaticAberration intensity={glitchP * 1.5}>
                <div style={{
                  fontFamily: barlow, fontSize: 200, fontWeight: 900, color: WHITE,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${slamScale})`,
                  transformOrigin: "center center",
                  opacity: interpolate(slamScale, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  EMOTION
                </div>
              </ChromaticAberration>
            </GlitchSlice>
          </div>
        )}
      </div>

      {/* Z4 — bokeh (more particles for dark scene) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, dkCam) }}>
        <Bokeh f={fl} n={10} c="rgba(27,107,90,0.2)" sd="ht2b3" />
      </div>

      <UIChrome f={fl} dark />

      {/* White flash exit */}
      {flashP > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashP, zIndex: 50 }} />
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterHT2Archi: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread element — expanding ring */}
      <ExpandingRing frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(240,236,228,0.8)" />
      <ScanLineFlash progress={interpolate(frame, [46, 53], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 101], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
      {/* iter1 fix: light EdgeBlur on cream, no muddy dark edges */}
      <EdgeBlur intensity={15} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
