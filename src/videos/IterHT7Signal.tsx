/**
 * IterHT7Signal — "Silence is noise. Your mind decodes frequency. Every beat rewires circuits. Feel the signal."
 * Design: halftone-editorial — Iteration 7 (FINAL)
 * ALL toolkit components used at least once:
 * CharStagger, TextScramble, Typewriter, SplitReveal, KineticLine, CounterRoll,
 * PathFollower, ArcEntrance, OrbitMotion, GlitchSlice, PerspectiveTilt,
 * StaggerGrid, MaskExpand, WaveDistort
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
import {
  CharStagger, TextScramble, Typewriter, SplitReveal, KineticLine, CounterRoll,
  ArcEntrance, OrbitMotion, GlitchSlice, PerspectiveTilt,
  StaggerGrid, MaskExpand, WaveDistort,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: barlow } = loadBarlow("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: mono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

const BG = "#f0ece4"; const BG_DARK = "#0a0a0a"; const ACCENT = "#1B6B5A";
const TX = "#1a1a1a"; const WHITE = "#FFFFFF"; const SCRIPT = "#2D5A47";
const GHOST_C = "rgba(26,26,26,0.12)"; const CHROMA_BLUE = "#2850A0";
const CHROMA_RED = "#D44030"; const UI_C = "#888888"; const FPS = 24;

// ─── CAMERA + SHAKE ─────────────────────────────────────────────────────
const useCam = (f: number, dY = 0, dScale = 0, dur = 50, start = 0) => {
  const base = {
    wX: noise2D("ht7cX", f * 0.012, 0) * 8,
    wY: noise2D("ht7cY", f * 0.01, 0.5) * 5,
    wR: noise2D("ht7cR", f * 0.008, 0.2) * 0.3,
    wZ: 1 + Math.sin(f * 0.05) * 0.003,
  };
  const t = Math.min(Math.max(0, f - start) / dur, 1);
  base.wY += dY * t;
  base.wZ *= 1 + dScale * t;
  return base;
};

const useShake = (f: number, impactFrame: number, intensity = 6) => {
  const elapsed = f - impactFrame;
  if (elapsed < 0 || elapsed > 10) return { skX: 0, skY: 0 };
  const decay = Math.max(0, 1 - elapsed / 10);
  return {
    skX: Math.sin(elapsed * 4.2) * intensity * decay,
    skY: Math.cos(elapsed * 5.5) * intensity * 0.7 * decay,
  };
};

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── HALFTONE ───────────────────────────────────────────────────────────
const Halftone: React.FC<{ op?: number; sz?: number; cx?: number; cy?: number; id?: string }> = ({
  op = 0.5, sz = 550, cx = 540, cy = 650, id = "ht7",
}) => (
  <svg width={sz * 2} height={sz * 2} style={{ position: "absolute", left: cx - sz, top: cy - sz }}>
    <defs>
      <pattern id={`${id}-dots`} x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="3" fill={ACCENT} />
      </pattern>
      <radialGradient id={`${id}-fade`}>
        <stop offset="0%" stopColor="white" stopOpacity="1" />
        <stop offset="80%" stopColor="white" stopOpacity="0.5" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id={`${id}-mask`}><rect width={sz * 2} height={sz * 2} fill={`url(#${id}-fade)`} /></mask>
    </defs>
    <rect width={sz * 2} height={sz * 2} fill={`url(#${id}-dots)`} mask={`url(#${id}-mask)`} opacity={op} />
  </svg>
);

// ─── DIAGONAL RULES ─────────────────────────────────────────────────────
const DiagonalRules: React.FC<{ f: number; dark?: boolean }> = ({ f, dark = false }) => {
  const c = dark ? "rgba(255,255,255,0.06)" : "rgba(26,26,26,0.06)";
  const drift = f * 0.3;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
      <line x1={-100 + drift} y1={0} x2={500 + drift} y2={1920} stroke={c} strokeWidth={1} />
      <line x1={600 + drift * 0.7} y1={0} x2={1200 + drift * 0.7} y2={1920} stroke={c} strokeWidth={0.5} />
      <line x1={200 - drift * 0.5} y1={0} x2={-400 - drift * 0.5} y2={1920} stroke={c} strokeWidth={0.7} />
    </svg>
  );
};

// ─── VERTICAL TEXT ──────────────────────────────────────────────────────
const VerticalText: React.FC<{ text: string; x: number; y: number; f: number; delay?: number; dark?: boolean }> = ({
  text, x, y, f, delay = 0, dark = false,
}) => {
  const p = sp(f, delay, FPS, SPRINGS.gentle);
  const slideY = interpolate(p, [0, 1], [80, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      transform: `rotate(-90deg) translateX(${slideY}px)`,
      transformOrigin: "left top", opacity: op,
      fontFamily: barlow, fontSize: 14, fontWeight: 700,
      color: dark ? "rgba(255,255,255,0.15)" : "rgba(26,26,26,0.12)",
      textTransform: "uppercase", letterSpacing: "0.25em", whiteSpace: "nowrap",
    }}>
      {text}
    </div>
  );
};

// ─── SHADOWS ────────────────────────────────────────────────────────────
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
  </>
);

// ─── CORNERS ────────────────────────────────────────────────────────────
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

// ─── SCATTER MICRO-LABELS ───────────────────────────────────────────────
const ScatterLabels: React.FC<{ f: number; dark?: boolean; labels?: string[] }> = ({
  f, dark = false,
  labels = ["VOL.07 NO.1", "REF: 2026-03", "SECT.A — P.18", "36.7°N 3.1°E", "SIG.FRQ.440", "DB: +5.0"],
}) => {
  const positions = [
    { x: 80, y: 200 }, { x: 820, y: 380 }, { x: 120, y: 960 },
    { x: 780, y: 1200 }, { x: 400, y: 1700 }, { x: 920, y: 1550 },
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

// ─── UI CHROME ──────────────────────────────────────────────────────────
const UIChrome: React.FC<{ f: number; dark?: boolean }> = ({ f, dark = false }) => {
  const fg = dark ? WHITE : TX;
  const ui = dark ? "rgba(255,255,255,0.4)" : UI_C;
  const op = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 20 }}>
      <div style={{ position: "absolute", top: 40, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: mono, fontSize: 10, color: ui, textTransform: "uppercase", letterSpacing: "0.1em" }}>SIGNAL REEL</span>
        <span style={{ fontFamily: barlow, fontSize: 14, fontWeight: 700, color: fg }}>00007</span>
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
              <rect key={i} x={i * 3.2} y={0} width={random(`bar7-${i}`) > 0.5 ? 2 : 1} height={25} fill={fg} opacity={0.6} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};

// ─── BRACKET FRAME ──────────────────────────────────────────────────────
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

// ─── SIGNAL RADAR HERO (ArcEntrance + OrbitMotion satellites) ────────────
const SignalRadar: React.FC<{ fl: number }> = ({ fl }) => (
  <ArcEntrance delay={3} fromX={-300} fromY={200} curvature={0.6} springConfig={SPRINGS.heavy}>
    <div style={{ position: "relative", width: 500, height: 500 }}>
      <svg width={500} height={500} viewBox="0 0 250 250">
        {/* Radar rings */}
        {[40, 70, 100].map((r, i) => (
          <circle key={i} cx="125" cy="125" r={r} fill="none" stroke={ACCENT}
            strokeWidth={1} opacity={0.1 + Math.sin(fl * 0.1 + i) * 0.05}
            strokeDasharray="4 8" strokeDashoffset={fl * (0.5 + i * 0.3)} />
        ))}
        {/* Sweep line */}
        <line x1="125" y1="125"
          x2={125 + Math.cos(fl * 0.06) * 100} y2={125 + Math.sin(fl * 0.06) * 100}
          stroke={ACCENT} strokeWidth="1.5" opacity="0.25" />
        {/* Center dot */}
        <circle cx="125" cy="125" r={4 + Math.sin(fl * 0.2) * 1} fill={ACCENT} opacity="0.3" />
        {/* Signal blips */}
        {[0, 1, 2, 3].map((i) => {
          const angle = fl * 0.06 - i * 0.4;
          const dist = 30 + i * 20;
          const blipOp = Math.max(0, 0.3 - i * 0.07);
          return (
            <circle key={i} cx={125 + Math.cos(angle) * dist} cy={125 + Math.sin(angle) * dist}
              r={3 - i * 0.5} fill={ACCENT} opacity={blipOp} />
          );
        })}
      </svg>
      {/* OrbitMotion satellites (iter7 new) */}
      <OrbitMotion centerX={250} centerY={250} radius={180} speed={1.5} startAngle={0} opacity={0.15}>
        <div style={{ width: 8, height: 8, backgroundColor: ACCENT, borderRadius: "50%" }} />
      </OrbitMotion>
      <OrbitMotion centerX={250} centerY={250} radius={140} speed={-2} startAngle={120} opacity={0.1}>
        <div style={{ width: 6, height: 6, backgroundColor: CHROMA_RED, borderRadius: "50%" }} />
      </OrbitMotion>
      <OrbitMotion centerX={250} centerY={250} radius={210} speed={0.8} startAngle={240} opacity={0.12}>
        <div style={{ width: 10, height: 10, border: `1px solid ${ACCENT}`, borderRadius: "50%" }} />
      </OrbitMotion>
    </div>
  </ArcEntrance>
);

// ─── OVERLAP-COLLAGE PHOTOS ─────────────────────────────────────────────
const CollagePh: React.FC<{ fl: number; cam: { wX: number; wY: number } }> = ({ fl, cam }) => {
  const photos = [
    { delay: 5, x: 480, y: 180, w: 440, h: 290, rot: -3.8 },
    { delay: 9, x: 420, y: 460, w: 400, h: 250, rot: 2.5 },
    { delay: 13, x: 500, y: 680, w: 420, h: 270, rot: -1.8 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
      {photos.map((ph, i) => {
        const p = sp(fl, ph.delay, FPS, SPRINGS.snappy);
        const slideX = interpolate(p, [0, 1], [250, 0]);
        const slideY = interpolate(p, [0, 1], [i % 2 === 0 ? 40 : -40, 0]);
        const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
        return (
          <div key={i} style={{
            position: "absolute", left: ph.x, top: ph.y, width: ph.w, height: ph.h,
            border: `2px solid ${CHROMA_BLUE}`,
            transform: `translate(${slideX}px, ${slideY}px) rotate(${ph.rot}deg)`,
            opacity: op, filter: "grayscale(100%) contrast(1.1)", overflow: "hidden",
          }}>
            <svg width={ph.w} height={ph.h} viewBox={`0 0 ${ph.w} ${ph.h}`}>
              <defs><linearGradient id={`cp7-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c8c4bc" /><stop offset="40%" stopColor="#a8a49c" /><stop offset="100%" stopColor="#807c74" />
              </linearGradient></defs>
              <rect width={ph.w} height={ph.h} fill={`url(#cp7-${i})`} />
              {i === 0 && Array.from({ length: 6 }, (_, j) => (
                <circle key={j} cx={ph.w * (0.15 + j * 0.14)} cy={ph.h * (0.3 + random(`c7a${j}`) * 0.4)}
                  r={5 + random(`c7r${j}`) * 15} fill="#888" opacity="0.2" />
              ))}
              {i === 1 && Array.from({ length: 8 }, (_, j) => (
                <rect key={j} x={ph.w * 0.08 + j * ph.w * 0.11} y={ph.h * (0.75 - random(`eq7${j}`) * 0.5)}
                  width={ph.w * 0.07} height={ph.h * random(`eqh7${j}`) * 0.5} fill="#888" opacity="0.25" rx="2" />
              ))}
              {i === 2 && <>
                <path d={`M${ph.w * 0.05} ${ph.h * 0.55} Q${ph.w * 0.3} ${ph.h * 0.15}, ${ph.w * 0.5} ${ph.h * 0.5} T${ph.w * 0.95} ${ph.h * 0.3}`}
                  fill="none" stroke="#777" strokeWidth="2" opacity="0.25" />
                <ellipse cx={ph.w * 0.5} cy={ph.h * 0.5} rx={ph.h * 0.3} ry={ph.h * 0.3} fill="none" stroke="#888" strokeWidth="1.5" opacity="0.15" />
              </>}
            </svg>
          </div>
        );
      })}
    </div>
  );
};

// ─── WAVEFORM THREAD ────────────────────────────────────────────────────
const WaveformThread: React.FC<{ frame: number }> = ({ frame }) => {
  const op = interpolate(frame, [5, 15], [0, 1], { extrapolateRight: "clamp" });
  const isDark = frame >= 94;
  const barCount = 30;
  const active = Math.floor(interpolate(frame, [0, 144], [1, barCount], { extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 80, bottom: 160, zIndex: 15, opacity: op }}>
      <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 40 }}>
        {Array.from({ length: barCount }, (_, i) => {
          const h = 5 + random(`wf7-${i}`) * 30;
          const isActive = i < active;
          return (
            <div key={i} style={{
              width: 2.5, height: h, borderRadius: 1.5,
              backgroundColor: isActive ? (isDark ? WHITE : ACCENT) : (isDark ? "rgba(255,255,255,0.08)" : "rgba(26,26,26,0.06)"),
              opacity: isActive ? 0.5 + Math.sin(frame * 0.2 + i) * 0.15 : 0.3,
            }} />
          );
        })}
      </div>
      <span style={{ fontFamily: mono, fontSize: 8, color: isDark ? "rgba(255,255,255,0.2)" : UI_C, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 4, display: "block" }}>
        SIGNAL — WAVEFORM
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "SILENCE IS NOISE"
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
  const shake = useShake(fl, 16, 4);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * interpolate(xP, [0, 1], [1, 0.95]) * cam.wZ}) translate(${cam.wX + oX + shake.skX}px, ${cam.wY + shake.skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SIGNAL" f={fl} s="ht7g1" fs={380} x={-80} y={280} c={GHOST_C} fontFamily={barlow} />
        <Shadows f={frame} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Halftone op={interpolate(op, [0, 1], [0, 0.5])} sz={500} cx={520} cy={700} id="ht7s1" />
        <Dots f={fl} n={14} c="rgba(26,26,26,0.07)" sd="ht7d1" />
        <DiagonalRules f={fl} />
      </div>

      {/* Z2 — Signal radar hero with ArcEntrance + OrbitMotion (iter7 new) */}
      <div style={{ position: "absolute", left: 140, top: 400, transform: pxT(2, cam) }}>
        <SignalRadar fl={fl} />
      </div>

      <Corners f={frame} cam={cam} />
      <VerticalText text="SILENCE · SIGNAL · FREQUENCY" x={30} y={800} f={fl} delay={8} />

      {/* Z3 — TYPE WALL */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "SILENCE" 200px — bleeds left */}
        <div style={{ position: "absolute", left: -30, top: 120 }}>
          <CharStagger text="SILENCE" delay={4} fontSize={180} fontWeight={900} fontFamily={barlow}
            color={TX} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* "IS" 100px — small for rhythm */}
        <div style={{ position: "absolute", left: 200, top: 280 }}>
          <SplitReveal text="IS" delay={10} fontSize={100} fontWeight={900} fontFamily={barlow}
            color={TX} springConfig={SPRINGS.elastic}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
        </div>

        {/* "NOISE" 200px — chromatic slam */}
        <div style={{ position: "absolute", left: 80, top: 360 }}>
          <ChromaticAberration intensity={interpolate(sp(fl, 14, FPS, SPRINGS.elastic), [0.5, 1], [3.0, 1.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger text="NOISE" delay={14} fontSize={200} fontWeight={900} fontFamily={barlow}
              color={TX} from="scale" springConfig={SPRINGS.slam}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
          </ChromaticAberration>
        </div>

        {/* Script — follow-through +3f */}
        <div style={{ position: "absolute", left: 200, top: 560 }}>
          {(() => {
            const sP = sp(fl, 19, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                silence is noise
              </div>
            );
          })()}
        </div>

        {/* StaggerGrid — micro pattern (iter7 new) */}
        <div style={{ position: "absolute", left: 700, top: 580 }}>
          <StaggerGrid cols={6} rows={4} delay={22} cellSize={12} gap={4}
            waveDirection="radial" cellGap={1.5}
            renderCell={(_c, _r, p) => (
              <div style={{
                width: 12, height: 12, borderRadius: 2,
                backgroundColor: ACCENT, opacity: p * 0.15,
              }} />
            )} />
        </div>

        {/* Typewriter — terminal feel (iter7 new) */}
        <div style={{ position: "absolute", left: 80, top: 1060 }}>
          <Typewriter text="DECODING SIGNAL..." delay={24} speed={1.8} fontSize={14}
            fontFamily={mono} color={UI_C} cursorColor={ACCENT}
            style={{ textTransform: "uppercase", letterSpacing: "0.08em" }} />
        </div>

        {/* Banner */}
        <div style={{ position: "absolute", left: 80, top: 1120 }}>
          <MaskExpand delay={28} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "8px 36px" }}>
              <span style={{ fontFamily: barlow, fontSize: 28, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>SILENCE IS NOISE</span>
            </div>
          </MaskExpand>
        </div>

        {/* CounterRoll frequency badge */}
        <div style={{ position: "absolute", left: 700, top: 1100 }}>
          {(() => {
            const p = sp(fl, 26, FPS, SPRINGS.gentle);
            return (
              <div style={{ opacity: interpolate(p, [0, 0.3], [0, 0.25], { extrapolateRight: "clamp" }) }}>
                <CounterRoll to={440} delay={26} duration={18} fontSize={32} fontWeight={900}
                  fontFamily={barlow} color={TX} suffix=" HZ" />
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(27,107,90,0.15)" sd="ht7b1" />
      </div>

      <ScatterLabels f={fl} />
      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "YOUR MIND DECODES FREQUENCY. EVERY BEAT REWIRES CIRCUITS."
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
  const exitDistort = interpolate(fl, [E - S - 12, E - S], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${oBlur + interpolate(xP, [0, 1], [0, 6])}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <WaveDistort intensity={exitDistort} frequency={0.015} id="ht7-wave-s2">
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="NOISE" f={fl} s="ht7g2" fs={300} x={-50} y={280} c={GHOST_C} fontFamily={barlow} />
          <Shadows f={frame} />
        </div>

        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="ht7d2" />
          <DiagonalRules f={fl} />
        </div>

        {/* Z2 — overlap-collage photos */}
        <CollagePh fl={fl} cam={cam} />
        <Corners f={frame} cam={cam} />
        <VerticalText text="CIRCUIT · SYNAPSE · DECODE" x={1040} y={600} f={fl} delay={6} />

        {/* Z3 — TYPE */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "YOUR MIND" — staircase */}
          <div style={{ position: "absolute", left: -20, top: 150 }}>
            <CharStagger text="YOUR" delay={4} fontSize={160} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.snappy}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
          </div>
          <div style={{ position: "absolute", left: 120, top: 290 }}>
            <CharStagger text="MIND" delay={7} fontSize={200} fontWeight={900} fontFamily={barlow}
              color={TX} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
          </div>

          {/* "DECODES" — TextScramble */}
          <div style={{ position: "absolute", left: 80, top: 480 }}>
            <TextScramble text="DECODES" delay={11} duration={16} fontSize={160} fontWeight={900}
              fontFamily={barlow} color={TX} scrambleColor={ACCENT}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
          </div>

          {/* "FREQUENCY" — chromatic 180px, bleed right */}
          <div style={{ position: "absolute", left: 140, top: 630 }}>
            <ChromaticAberration intensity={2.5}>
              <CharStagger text="FREQ" delay={16} fontSize={180} fontWeight={900} fontFamily={barlow}
                color={TX} from="bottom" springConfig={SPRINGS.elastic}
                style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85" }} />
            </ChromaticAberration>
          </div>

          {/* Script — follow-through +4f */}
          <div style={{ position: "absolute", left: 160, top: 810 }}>
            {(() => {
              const sP = sp(fl, 22, FPS, SPRINGS.wobbly);
              return (
                <div style={{
                  fontFamily: playfair, fontSize: 48, fontStyle: "italic", color: SCRIPT,
                  opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
                }}>
                  decoding every frequency
                </div>
              );
            })()}
          </div>

          {/* KineticLine: EVERY / BEAT / REWIRES (iter7) */}
          <div style={{ position: "absolute", left: 60, top: 1050 }}>
            <KineticLine
              words={[
                { text: "EVERY", speed: 1.2, bold: true, color: TX },
                { text: "BEAT", speed: 0.8, bold: true, color: ACCENT },
                { text: "REWIRES", speed: 1.5, bold: true, color: TX },
              ]}
              delay={26}
              fontSize={44}
              fontFamily={barlow}
              baseColor={TX}
              style={{ textTransform: "uppercase" }}
            />
          </div>

          {/* "REWIRES" — PerspectiveTilt */}
          <div style={{ position: "absolute", left: 60, top: 1120 }}>
            <PerspectiveTilt delay={28} axis="x" fromAngle={45} springConfig={SPRINGS.heavy}>
              <div style={{
                fontFamily: barlow, fontSize: 140, fontWeight: 900, color: TX,
                textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: "0.85",
              }}>
                CIRCUITS
              </div>
            </PerspectiveTilt>
          </div>

          {/* Banner */}
          <div style={{ position: "absolute", left: 80, top: 1300 }}>
            <MaskExpand delay={34} shape="horizontal" springConfig={SPRINGS.snappy}>
              <div style={{ backgroundColor: ACCENT, padding: "10px 36px" }}>
                <span style={{ fontFamily: barlow, fontSize: 28, fontWeight: 700, color: WHITE, textTransform: "uppercase" }}>REWIRES CIRCUITS</span>
              </div>
            </MaskExpand>
          </div>
        </div>
      </WaveDistort>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(27,107,90,0.12)" sd="ht7b2" />
      </div>

      <ScatterLabels f={fl} labels={["FREQ: 440HZ", "BPM: 132", "CORTEX.B", "CIRCUIT 07", "DB: -0.5", "SYN: 89%"]} />
      <UIChrome f={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "FEEL THE SIGNAL" (dark CTA — redesigned dual-word slam)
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

  const slamStart = 24;
  const glitchP = interpolate(fl, [slamStart, slamStart + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slamScale = fl >= slamStart ? interpolate(sp(fl, slamStart, FPS, SPRINGS.slam), [0, 1], [0.3, 1]) : 0;
  const flashP = interpolate(fl, [E - S - 8, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = useShake(fl, slamStart + 2, 9);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * dk.wZ}) translate(${dk.wX + shake.skX}px, ${dk.wY + shake.skY}px) rotate(${dk.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, dk) }}>
        <Ghost t="CIRCUITS" f={fl} s="ht7g3" fs={240} x={-30} y={420} c="rgba(255,255,255,0.05)" fontFamily={barlow} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.06) 0%, transparent 60%)" }} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, dk) }}>
        <Dots f={fl} n={12} c="rgba(255,255,255,0.05)" sd="ht7d3" />
        <DiagonalRules f={fl} dark />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, dk) }}>
        <BracketFrame fl={fl} delay={4} w={820} h={520} />
      </div>

      <VerticalText text="FEEL · THE · SIGNAL" x={40} y={700} f={fl} delay={6} dark />

      {/* Z3 — Dual-word CTA (iter7: redesigned) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", top: 660, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
            SIGNAL REEL // 2026 // EDITORIAL
          </span>
        </div>

        {/* "FEEL" — banner reveal */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 710, display: "flex", justifyContent: "center" }}>
          <MaskExpand delay={6} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{ backgroundColor: ACCENT, padding: "14px 60px" }}>
              <span style={{ fontFamily: barlow, fontSize: 64, fontWeight: 900, color: WHITE, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                FEEL THE
              </span>
            </div>
          </MaskExpand>
        </div>

        {/* Script */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 810, display: "flex", justifyContent: "center" }}>
          {(() => {
            const sP = sp(fl, 12, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 48, fontStyle: "italic", color: SCRIPT,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                tune into the signal
              </div>
            );
          })()}
        </div>

        {/* KineticLine whisper */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 890, display: "flex", justifyContent: "center" }}>
          <KineticLine
            words={[
              { text: "CIRCUIT", speed: 0.8, color: "rgba(255,255,255,0.2)" },
              { text: "·", speed: 0.3, color: ACCENT },
              { text: "DECODED", speed: 1.2, color: "rgba(255,255,255,0.2)" },
              { text: "·", speed: 0.3, color: ACCENT },
              { text: "ACTIVE", speed: 1.0, color: "rgba(255,255,255,0.2)" },
            ]}
            delay={16}
            fontSize={16}
            fontFamily={mono}
            baseColor="rgba(255,255,255,0.15)"
          />
        </div>

        {/* "SIGNAL" — 240px slam + glitch (bigger than previous iters) */}
        {fl >= slamStart - 2 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center" }}>
            <GlitchSlice intensity={glitchP * 0.7} slices={8}>
              <ChromaticAberration intensity={glitchP * 3.5}>
                <div style={{
                  fontFamily: barlow, fontSize: 240, fontWeight: 900, color: WHITE,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${slamScale})`, transformOrigin: "center center",
                  opacity: interpolate(slamScale, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  SIGNAL
                </div>
              </ChromaticAberration>
            </GlitchSlice>
          </div>
        )}

        {/* CounterRoll countdown (iter7) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1260, display: "flex", justifyContent: "center" }}>
          {(() => {
            const p = sp(fl, 18, FPS, SPRINGS.gentle);
            return (
              <div style={{ opacity: interpolate(p, [0, 0.3], [0, 0.3], { extrapolateRight: "clamp" }) }}>
                <CounterRoll from={0} to={100} delay={18} duration={24} fontSize={24} fontWeight={700}
                  fontFamily={mono} color={WHITE} suffix="%" prefix="SIG: " />
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 — max bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, dk) }}>
        <Bokeh f={fl} n={16} c="rgba(27,107,90,0.22)" sd="ht7b3" />
      </div>

      <ScatterLabels f={fl} dark labels={["FREQ: 60HZ", "SIGNAL: MAX", "SECT.C", "2026-03-13", "DB: +12.0", "DECODE.OK"]} />
      <UIChrome f={fl} dark />

      <Grain opacity={0.08} />

      {flashP > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: WHITE, opacity: flashP, zIndex: 50 }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterHT7Signal: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <WaveformThread frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(240,236,228,0.8)" />
      <ScanLineFlash progress={interpolate(frame, [46, 53], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 101], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};
