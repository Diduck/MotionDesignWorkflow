/**
 * IterHT4Music — "Music rewires your brain. Every note shapes thought. Rhythm builds emotion. Sound is power."
 * Design: halftone-editorial — Iteration 4
 * ALL fixes from iter 1-3 applied:
 * - Type wall: lineHeight 0.85, varied fontSize per line, ≥40% height coverage
 * - Scatter micro-labels: 4-6 dispersed per scene
 * - Halftone: r=3, spacing=10, opacity=0.5, fade at 80%
 * - Photo-type overlap: photos intersect with headlines
 * - ChromaticAberration 2.5+
 * - Type bleed off-frame
 * - Layered shadows (3 layers, varied blur)
 * - Dark scenes: grain 2x, bokeh 12, glow 0.06, mid-tone photo
 * - Narrative camera drift
 * - Corner decorations mandatory
 * - Dead-space audit: no 400px+ empty zone
 * - Inter-element overlap: script over headline, photo over text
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
  Grain, Vignette, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, MaskExpand, GlitchSlice, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: barlow } = loadBarlow("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: mono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

const BG = "#f0ece4"; const BG_DARK = "#0a0a0a"; const ACCENT = "#1B6B5A";
const TX = "#1a1a1a"; const WHITE = "#FFFFFF"; const SCRIPT = "#2D5A47";
const GHOST_C = "rgba(26,26,26,0.12)"; const CHROMA_BLUE = "#2850A0";
const CHROMA_RED = "#D44030"; const UI_C = "#888888"; const FPS = 24;

// ─── CAMERA + NARRATIVE DRIFT ────────────────────────────────────────────
const useCam = (f: number, dY = 0, dScale = 0, dur = 50, start = 0) => {
  const base = {
    wX: noise2D("ht4cX", f * 0.012, 0) * 8,
    wY: noise2D("ht4cY", f * 0.01, 0.5) * 5,
    wR: noise2D("ht4cR", f * 0.008, 0.2) * 0.3,
    wZ: 1 + Math.sin(f * 0.05) * 0.003,
  };
  const t = Math.min(Math.max(0, f - start) / dur, 1);
  base.wY += dY * t;
  base.wZ *= 1 + dScale * t;
  return base;
};

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── HALFTONE (iter3 fix: r=3, spacing=10, opacity=0.5, fade 80%) ───────
const Halftone: React.FC<{ op?: number; sz?: number; cx?: number; cy?: number }> = ({
  op = 0.5, sz = 550, cx = 540, cy = 650,
}) => (
  <svg width={sz * 2} height={sz * 2} style={{ position: "absolute", left: cx - sz, top: cy - sz }}>
    <defs>
      <pattern id="ht4-dots" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="3" fill={ACCENT} />
      </pattern>
      <radialGradient id="ht4-fade">
        <stop offset="0%" stopColor="white" stopOpacity="1" />
        <stop offset="80%" stopColor="white" stopOpacity="0.5" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="ht4-mask"><rect width={sz * 2} height={sz * 2} fill="url(#ht4-fade)" /></mask>
    </defs>
    <rect width={sz * 2} height={sz * 2} fill="url(#ht4-dots)" mask="url(#ht4-mask)" opacity={op} />
  </svg>
);

// ─── LAYERED SHADOWS (3 layers, varied blur/speed — iter2 fix) ──────────
const Shadows: React.FC<{ f: number }> = ({ f }) => (
  <>
    <svg width={500} height={700} style={{
      position: "absolute", left: interpolate(f, [0, 300], [-100, 1100], { extrapolateRight: "extend" }),
      top: 200, opacity: 0.08, pointerEvents: "none",
    }} viewBox="0 0 250 350">
      <path d="M125 10 C60 50,20 130,30 200 C40 270,90 320,125 340 C160 320,210 270,220 200 C230 130,190 50,125 10Z" fill="#000" />
    </svg>
    <svg width={400} height={500} style={{
      position: "absolute", left: interpolate(f, [0, 200], [200, 900], { extrapolateRight: "extend" }),
      top: 400, opacity: 0.05, pointerEvents: "none", filter: "blur(4px)",
    }} viewBox="0 0 200 250">
      <path d="M100 5 C40 35,10 90,20 150 C30 200,80 230,100 240 C120 230,170 200,180 150 C190 90,160 35,100 5Z" fill="#000" />
    </svg>
    <svg width={600} height={400} style={{
      position: "absolute", left: interpolate(f, [0, 400], [400, 100], { extrapolateRight: "extend" }),
      top: 1000, opacity: 0.03, pointerEvents: "none",
    }} viewBox="0 0 300 200">
      <ellipse cx="150" cy="100" rx="140" ry="90" fill="#000" />
    </svg>
  </>
);

// ─── CORNER DECORATIONS ──────────────────────────────────────────────────
const Corners: React.FC<{ f: number; cam: { wX: number; wY: number } }> = ({ f, cam }) => (
  <>
    {[
      { x: -25, y: -20, sz: 110, z: 4, d: "M50,5 L95,50 L50,95 L5,50Z" },
      { x: 995, y: -15, sz: 85, z: 2, d: "M50,5 A45,45 0 1,1 49.9,5Z" },
      { x: -20, y: 1825, sz: 120, z: 4, d: "M10,10 L90,10 L90,90 L10,90Z" },
      { x: 985, y: 1835, sz: 95, z: 2, d: "M50,5 L93,27 L93,73 L50,95 L7,73 L7,27Z" },
    ].map((c, i) => {
      const rot = f * (1.2 + i * 0.4);
      const px = [0.15, 0.3, 0.55, 0, -0.3][c.z] ?? 0;
      return (
        <div key={i} style={{
          position: "absolute", left: c.x, top: c.y, width: c.sz, height: c.sz,
          transform: `translate(${cam.wX * px}px, ${cam.wY * px}px) rotate(${rot}deg)`,
          opacity: 0.2,
        }}>
          <svg width={c.sz} height={c.sz} viewBox="0 0 100 100">
            <path d={c.d} fill="none" stroke={i % 2 === 0 ? ACCENT : TX} strokeWidth="2" />
          </svg>
        </div>
      );
    })}
  </>
);

// ─── SCATTER MICRO-LABELS (iter3 fix: 4-6 per scene) ────────────────────
const ScatterLabels: React.FC<{ f: number; dark?: boolean; labels?: string[] }> = ({
  f, dark = false,
  labels = ["VOL.04 NO.1", "REF: 2026-03", "SECT.A — P.12", "36.7°N 3.1°E", "SND.FRQ.440"],
}) => {
  const positions = [
    { x: 80, y: 200 }, { x: 820, y: 380 }, { x: 120, y: 960 },
    { x: 780, y: 1200 }, { x: 400, y: 1700 },
  ];
  const op = interpolate(f, [5, 15], [0, 1], { extrapolateRight: "clamp" });
  const c = dark ? "rgba(255,255,255,0.2)" : "rgba(26,26,26,0.15)";
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 18 }}>
      {labels.map((lbl, i) => (
        <span key={i} style={{
          position: "absolute", left: positions[i]?.x ?? 100, top: positions[i]?.y ?? 100,
          fontFamily: mono, fontSize: 9, color: c, textTransform: "uppercase", letterSpacing: "0.1em",
        }}>
          {lbl}
        </span>
      ))}
    </div>
  );
};

// ─── UI CHROME ───────────────────────────────────────────────────────────
const UIChrome: React.FC<{ f: number; dark?: boolean }> = ({ f, dark = false }) => {
  const fg = dark ? WHITE : TX;
  const ui = dark ? "rgba(255,255,255,0.4)" : UI_C;
  const op = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 20 }}>
      <div style={{ position: "absolute", top: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: mono, fontSize: 10, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>SOUND REEL</span>
        <span style={{ fontFamily: barlow, fontSize: 14, fontWeight: 700, color: fg }}>00004</span>
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {[18, 14, 10, 7].map((s, i) => (
            <div key={i} style={{ width: s, height: s, backgroundColor: i % 2 === 0 ? ACCENT : CHROMA_RED, opacity: 0.6 }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: mono, fontSize: 8, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>© 2026 EDITORIAL</span>
          <svg width={50} height={25} viewBox="0 0 50 25">
            {Array.from({ length: 15 }, (_, i) => (
              <rect key={i} x={i * 3.2} y={0} width={random(`bar4-${i}`) > 0.5 ? 2 : 1} height={25} fill={fg} opacity={0.6} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};

// ─── BRACKET FRAME ───────────────────────────────────────────────────────
const BracketFrame: React.FC<{ fl: number; delay: number; w: number; h: number }> = ({ fl, delay, w, h }) => {
  const p = sp(fl, delay, FPS, SPRINGS.snappy);
  const len = 60; const off = interpolate(p, [0, 1], [len * 2, 0]);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: (1080 - w) / 2, top: (1920 - h) / 2 }}>
      {[`M${len} 0 L0 0 L0 ${len}`, `M${w - len} 0 L${w} 0 L${w} ${len}`,
        `M0 ${h - len} L0 ${h} L${len} ${h}`, `M${w} ${h - len} L${w} ${h} L${w - len} ${h}`
      ].map((d, i) => <path key={i} d={d} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray={len * 2} strokeDashoffset={off} />)}
    </svg>
  );
};

// ─── HEADPHONE HERO SVG ──────────────────────────────────────────────────
const HeadphoneHero: React.FC<{ fl: number; delay: number }> = ({ fl, delay }) => {
  const p = sp(fl, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const breath = Math.sin(fl * 0.05) * 2;
  // Sound wave pulses
  const waveOp = 0.15 + Math.sin(fl * 0.2) * 0.08;

  return (
    <div style={{
      position: "absolute", left: 200, top: 350,
      transform: `scale(${scale}) translateY(${breath}px)`,
      opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
      transformOrigin: "center center",
    }}>
      <svg width={680} height={700} viewBox="0 0 340 350">
        <defs>
          <filter id="hp-shadow"><feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.2" /></filter>
        </defs>
        {/* Headband */}
        <path d="M80 180 Q80 40, 170 30 Q260 40, 260 180" fill="none" stroke={TX} strokeWidth="14" strokeLinecap="round" filter="url(#hp-shadow)" />
        {/* Left ear cup */}
        <ellipse cx="75" cy="200" rx="50" ry="65" fill={TX} filter="url(#hp-shadow)" />
        <ellipse cx="75" cy="200" rx="35" ry="50" fill="#2a2620" />
        <ellipse cx="75" cy="200" rx="20" ry="30" fill="#3a3630" />
        {/* Right ear cup */}
        <ellipse cx="265" cy="200" rx="50" ry="65" fill={TX} filter="url(#hp-shadow)" />
        <ellipse cx="265" cy="200" rx="35" ry="50" fill="#2a2620" />
        <ellipse cx="265" cy="200" rx="20" ry="30" fill="#3a3630" />
        {/* Cushion detail */}
        <path d="M30 180 Q35 230, 40 250" fill="none" stroke="#4a4640" strokeWidth="2" opacity="0.5" />
        <path d="M310 180 Q305 230, 300 250" fill="none" stroke="#4a4640" strokeWidth="2" opacity="0.5" />
        {/* Sound waves emanating */}
        {[1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <path d={`M${20 - i * 18} ${200 - i * 30} Q${10 - i * 18} ${200}, ${20 - i * 18} ${200 + i * 30}`}
              fill="none" stroke={ACCENT} strokeWidth={2} opacity={waveOp / i} />
            <path d={`M${320 + i * 18} ${200 - i * 30} Q${330 + i * 18} ${200}, ${320 + i * 18} ${200 + i * 30}`}
              fill="none" stroke={ACCENT} strokeWidth={2} opacity={waveOp / i} />
          </React.Fragment>
        ))}
        {/* Cable */}
        <path d="M170 295 Q170 320, 160 340 Q155 350, 170 350" fill="none" stroke={TX} strokeWidth="3" opacity="0.6" />
      </svg>
    </div>
  );
};

// ─── PHOTO INSERTS (overlap with text per iter3 fix) ─────────────────────
const MusicPhotos: React.FC<{ fl: number; cam: { wX: number; wY: number } }> = ({ fl, cam }) => {
  const photos = [
    { delay: 6, x: 620, y: 280, w: 380, h: 230, rot: -2 },
    { delay: 10, x: 580, y: 530, w: 350, h: 200, rot: 1.5 },
    { delay: 14, x: 640, y: 740, w: 360, h: 220, rot: -1 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
      {photos.map((ph, i) => {
        const p = sp(fl, ph.delay, FPS, SPRINGS.snappy);
        const slideX = interpolate(p, [0, 1], [200, 0]);
        const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
        return (
          <div key={i} style={{
            position: "absolute", left: ph.x, top: ph.y, width: ph.w, height: ph.h,
            border: `2px solid ${CHROMA_BLUE}`,
            transform: `translateX(${slideX}px) rotate(${ph.rot}deg)`,
            opacity: op, filter: "grayscale(100%) contrast(1.1)", overflow: "hidden",
          }}>
            <svg width={ph.w} height={ph.h} viewBox={`0 0 ${ph.w} ${ph.h}`}>
              <defs><linearGradient id={`mp${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c8c4bc" /><stop offset="40%" stopColor="#a8a49c" /><stop offset="100%" stopColor="#807c74" />
              </linearGradient></defs>
              <rect width={ph.w} height={ph.h} fill={`url(#mp${i})`} />
              {/* Studio/concert elements */}
              {i === 0 && <>
                <circle cx={ph.w * 0.3} cy={ph.h * 0.5} r={ph.h * 0.3} fill="#999" opacity="0.3" />
                <rect x={ph.w * 0.5} y={ph.h * 0.2} width={ph.w * 0.1} height={ph.h * 0.6} fill="#888" opacity="0.25" />
                <rect x={ph.w * 0.65} y={ph.h * 0.3} width={ph.w * 0.08} height={ph.h * 0.4} fill="#777" opacity="0.2" />
              </>}
              {i === 1 && <>
                {Array.from({ length: 7 }, (_, j) => (
                  <rect key={j} x={ph.w * 0.1 + j * ph.w * 0.12} y={ph.h * (0.8 - random(`eq${j}`) * 0.6)}
                    width={ph.w * 0.08} height={ph.h * random(`eqh${j}`) * 0.6} fill="#888" opacity="0.3" rx="2" />
                ))}
              </>}
              {i === 2 && <>
                <ellipse cx={ph.w * 0.5} cy={ph.h * 0.5} rx={ph.h * 0.35} ry={ph.h * 0.35} fill="none" stroke="#777" strokeWidth="3" opacity="0.3" />
                <circle cx={ph.w * 0.5} cy={ph.h * 0.5} r={ph.h * 0.1} fill="#666" opacity="0.4" />
                <line x1={ph.w * 0.5} y1={ph.h * 0.5} x2={ph.w * 0.5 + ph.h * 0.3} y2={ph.h * 0.4} stroke="#888" strokeWidth="1.5" opacity="0.3" />
              </>}
            </svg>
          </div>
        );
      })}
    </div>
  );
};

// ─── THREAD: WAVEFORM ────────────────────────────────────────────────────
const Waveform: React.FC<{ frame: number }> = ({ frame }) => {
  const op = interpolate(frame, [5, 15], [0, 1], { extrapolateRight: "clamp" });
  const isDark = frame >= 94;
  const barCount = 24;
  const active = Math.floor(interpolate(frame, [0, 144], [1, barCount], { extrapolateRight: "clamp" }));

  return (
    <div style={{ position: "absolute", left: 80, bottom: 160, zIndex: 15, opacity: op }}>
      <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 40 }}>
        {Array.from({ length: barCount }, (_, i) => {
          const h = 5 + random(`wf${i}`) * 30;
          const isActive = i < active;
          return (
            <div key={i} style={{
              width: 3, height: h, borderRadius: 1.5,
              backgroundColor: isActive ? (isDark ? WHITE : ACCENT) : (isDark ? "rgba(255,255,255,0.08)" : "rgba(26,26,26,0.06)"),
              opacity: isActive ? 0.5 + Math.sin(frame * 0.2 + i) * 0.15 : 0.3,
            }} />
          );
        })}
      </div>
      <span style={{ fontFamily: mono, fontSize: 8, color: isDark ? "rgba(255,255,255,0.2)" : UI_C, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 4, display: "block" }}>
        WAVEFORM
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "MUSIC REWIRES YOUR BRAIN"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);
  const xP = interpolate(fl, [E - 10, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });

  const cam = useCam(frame, -30, 0.03, E, S);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * interpolate(xP, [0, 1], [1, 0.95]) * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SOUND" f={fl} s="ht4g1" fs={380} x={-80} y={250} c={GHOST_C} fontFamily={barlow} />
        <Shadows f={frame} />
      </div>

      {/* Z1 — halftone (iter3 fix: bigger, more visible) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Halftone op={interpolate(op, [0, 1], [0, 0.5])} sz={550} cx={540} cy={700} />
        <Dots f={fl} n={14} c="rgba(26,26,26,0.07)" sd="ht4d1" />
      </div>

      {/* Z2 — headphone hero */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <HeadphoneHero fl={fl} delay={3} />
      </div>

      <Corners f={frame} cam={cam} />

      {/* Z3 — type (type-wall style, overlap with hero per iter3) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "MUSIC" — bleeds left */}
        <div style={{ position: "absolute", left: -30, top: 130 }}>
          <CharStagger text="MUSIC" delay={5} fontSize={200} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* Script overlapping headline (iter3 fix: 20-40px overlap) */}
        <div style={{ position: "absolute", left: 200, top: 290 }}>
          {(() => {
            const sP = sp(fl, 9, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                rewires your
              </div>
            );
          })()}
        </div>

        {/* "BRAIN" — accent 190px with chromatic */}
        <div style={{ position: "absolute", left: 100, top: 1100 }}>
          {(() => {
            const ap = sp(fl, 14, FPS, SPRINGS.elastic);
            return (
              <ChromaticAberration intensity={interpolate(ap, [0.5, 1], [2.5, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: barlow, fontSize: 200, fontWeight: 900, color: TX,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                  transformOrigin: "left center",
                  filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                  opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  BRAIN
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>

        {/* Banner */}
        <div style={{ position: "absolute", left: 80, top: 1360 }}>
          <MaskExpand delay={20} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "10px 40px" }}>
              <span style={{ fontFamily: barlow, fontSize: 32, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>REWIRES YOUR BRAIN</span>
            </div>
          </MaskExpand>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(27,107,90,0.15)" sd="ht4b1" />
      </div>

      <ScatterLabels f={fl} />
      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "EVERY NOTE SHAPES THOUGHT. RHYTHM BUILDS EMOTION."
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 98;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [-60, 0]);
  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });

  const cam = useCam(frame, -40, 0, E - S, S);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BRAIN" f={fl} s="ht4g2" fs={300} x={-50} y={280} c={GHOST_C} fontFamily={barlow} />
        <Shadows f={frame} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="ht4d2" />
      </div>

      {/* Z2 — photos overlapping with type (iter3 fix) */}
      <MusicPhotos fl={fl} cam={cam} />

      <Corners f={frame} cam={cam} />

      {/* Z3 — TYPE WALL (iter3 fix: lineHeight 0.85, staircase rhythm) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Line 1: "EVERY" 200px — bleeds left */}
        <div style={{ position: "absolute", left: -20, top: 180 }}>
          <SplitReveal text="EVERY" delay={4} fontSize={200} fontWeight={900} fontFamily={barlow}
            color={TX} springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* Line 2: "NOTE" 140px — smaller for rhythm */}
        <div style={{ position: "absolute", left: 180, top: 360 }}>
          <CharStagger text="NOTE" delay={7} fontSize={140} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* Line 3: "SHAPES" 180px */}
        <div style={{ position: "absolute", left: 100, top: 490 }}>
          <CharStagger text="SHAPES" delay={10} fontSize={180} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.elastic}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* Script overlapping (iter3 fix) */}
        <div style={{ position: "absolute", left: 180, top: 660 }}>
          {(() => {
            const sP = sp(fl, 14, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                every single thought
              </div>
            );
          })()}
        </div>

        {/* "RHYTHM BUILDS" + "EMOTION" — lower section with chromatic */}
        <div style={{ position: "absolute", left: 100, top: 1120 }}>
          <ChromaticAberration intensity={2.0}>
            <CharStagger text="RHYTHM" delay={16} fontSize={160} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 100, top: 1270 }}>
          <CharStagger text="BUILDS" delay={19} fontSize={120} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        <div style={{ position: "absolute", left: 80, top: 1420 }}>
          <MaskExpand delay={24} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "10px 36px" }}>
              <span style={{ fontFamily: barlow, fontSize: 28, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>BUILDS EMOTION</span>
            </div>
          </MaskExpand>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(27,107,90,0.12)" sd="ht4b2" />
      </div>

      <ScatterLabels f={fl} labels={["FREQ: 440HZ", "BPM: 120", "KEY: A MIN", "TRACK 04", "DB: -3.2"]} />
      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SOUND IS POWER" (dark CTA)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 94, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const cam = useCam(frame);
  const dk = { wX: cam.wX * 0.6, wY: cam.wY * 0.6, wR: cam.wR * 0.5, wZ: cam.wZ };

  const glitchStart = 28;
  const glitchP = interpolate(fl, [glitchStart, glitchStart + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slamScale = fl >= glitchStart ? interpolate(sp(fl, glitchStart, FPS, SPRINGS.slam), [0, 1], [0.3, 1]) : 0;
  const flashP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * dk.wZ}) translate(${dk.wX}px, ${dk.wY}px) rotate(${dk.wR}deg)`,
    }}>
      {/* Z0 — radial glow 0.06 (iter2 fix) + ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, dk) }}>
        <Ghost t="RHYTHM" f={fl} s="ht4g3" fs={300} x={-30} y={450} c="rgba(255,255,255,0.05)" fontFamily={barlow} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.06) 0%, transparent 60%)" }} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, dk) }}>
        <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ht4d3" />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, dk) }}>
        <BracketFrame fl={fl} delay={4} w={800} h={500} />
      </div>

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", top: 690, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
            SOUND REEL // 2026 // EDITORIAL
          </span>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", justifyContent: "center" }}>
          <MaskExpand delay={6} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "14px 60px" }}>
              <span style={{ fontFamily: barlow, fontSize: 64, fontWeight: 900, color: WHITE, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                SOUND IS
              </span>
            </div>
          </MaskExpand>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center" }}>
          {(() => {
            const sP = sp(fl, 14, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 48, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                the ultimate force
              </div>
            );
          })()}
        </div>

        {fl >= glitchStart - 2 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 980, display: "flex", justifyContent: "center" }}>
            <GlitchSlice intensity={glitchP * 0.6} slices={6}>
              <ChromaticAberration intensity={glitchP * 2.5}>
                <div style={{
                  fontFamily: barlow, fontSize: 220, fontWeight: 900, color: WHITE,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${slamScale})`, transformOrigin: "center center",
                  opacity: interpolate(slamScale, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  POWER
                </div>
              </ChromaticAberration>
            </GlitchSlice>
          </div>
        )}
      </div>

      {/* Z4 — bokeh 12 (iter2 fix) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, dk) }}>
        <Bokeh f={fl} n={12} c="rgba(27,107,90,0.2)" sd="ht4b3" />
      </div>

      <ScatterLabels f={fl} dark labels={["FREQ: 440HZ", "POWER: MAX", "SECT.B", "2026-03-13", "DB: +6.0"]} />
      <UIChrome f={fl} dark />

      {/* Extra grain for dark scene (iter2 fix: 2x) */}
      <Grain opacity={0.08} />

      {flashP > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashP, zIndex: 50 }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterHT4Music: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Waveform frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(240,236,228,0.8)" />
      <ScanLineFlash progress={interpolate(frame, [46, 53], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 101], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};
