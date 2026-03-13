/**
 * GSLoop4Time — "Time Doesn't Wait" (glass-shatter template)
 * Iteration loop 4: HARD CLEANUP S5 per BIBLE (3x fail fix).
 * Theme: TIME — urgency, opportunity, action.
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (glass-shatter) ────────────────────────────────────────────────
const BG_CENTER = "#eae7e2";
const BG_EDGE = "#b0ada8";
const PRIMARY = "#1a1a1a";
const ACCENT_GREEN = "#1B8C4E";
const HIGHLIGHT_PINK = "#F2A0B7";
const WHITE = "#ffffff";
const SUBTLE = "#888888";
const SUBTLE_MID = "#555555";

const FPS = 24;

// ─── SCENE BOUNDARIES (CRITICAL for hard cleanup) ──────────────────────────
const S1_START = 0;
const S1_END = 36;
const S2_START = 32;
const S2_END = 64;
const S3_START = 60;
const S3_END = 84;
const S4_START = 80;
const S4_END = 128;
const S5_START = 120;
const S5_END = 144;

// ─── CAMERA (UNIQUE seeds per scene) ────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const parallax = (z: number, camX: number, camY: number) => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return { x: camX * f, y: camY * f };
};

const pxTransform = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── REGISTRATION MARKS ─────────────────────────────────────────────────────
const RegistrationMarks: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    <div style={{ position: "absolute", right: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    <div style={{ position: "absolute", left: 40, bottom: 40 }}>
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginBottom: 4 }} />
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
    </div>
  </>
);

// ─── EDITORIAL BODY FILLER ──────────────────────────────────────────────────
const BodyFiller: React.FC<{
  x: number; y: number; width: number; opacity: number; color?: string;
}> = ({ x, y, width, opacity, color = SUBTLE_MID }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width,
      fontFamily: playfair, fontSize: 16, fontStyle: "italic",
      color, opacity, lineHeight: 1.5, letterSpacing: "0.01em",
    }}
  >
    Time reveals what patience cannot. Every second is an irreversible transaction — spent wisely or squandered carelessly. The clock does not negotiate.
  </div>
);

// ─── PENDULUM LINES ─────────────────────────────────────────────────────────
const PendulumLines: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const yOff = interpolate(p, [0, 1], [-100, 0]);
  const swing = Math.sin(frame * 0.04) * 3;
  return (
    <>
      <div style={{
        position: "absolute", left: "15%", top: 0, width: 1, height: 180 + yOff,
        backgroundColor: PRIMARY, opacity: 0.15, transform: `rotate(${swing}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.4 }} />
      </div>
      <div style={{
        position: "absolute", right: "15%", top: 0, width: 1, height: 150 + yOff,
        backgroundColor: PRIMARY, opacity: 0.12, transform: `rotate(${-swing * 0.7}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.35 }} />
      </div>
    </>
  );
};

// ─── HOURGLASS SVG (20+ paths, halftone detail) ─────────────────────────────
const HourglassSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const sandDrift = noise2D("sand", frame * 0.015, 0) * 2;
  const sandFlow = interpolate(frame % 48, [0, 48], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ width, height, filter: "grayscale(100%) contrast(1.1)", transform: `translateX(${sandDrift}px)` }}>
      <svg viewBox="0 0 400 600" width={width} height={height}>
        {/* Base frame top */}
        <rect x="80" y="20" width="240" height="18" rx="4" fill="#2a2a2a" />
        <rect x="85" y="38" width="230" height="6" fill="#444" />
        {/* Base frame bottom */}
        <rect x="80" y="562" width="240" height="18" rx="4" fill="#2a2a2a" />
        <rect x="85" y="556" width="230" height="6" fill="#444" />
        {/* Left pillar */}
        <rect x="92" y="38" width="8" height="518" fill="#333" />
        <rect x="94" y="38" width="3" height="518" fill="#555" opacity="0.4" />
        {/* Right pillar */}
        <rect x="300" y="38" width="8" height="518" fill="#333" />
        <rect x="302" y="38" width="3" height="518" fill="#555" opacity="0.4" />
        {/* Top bulb outline */}
        <path d="M115 55 C115 55, 108 150, 130 220 C150 270, 185 290, 200 295 C215 290, 250 270, 270 220 C292 150, 285 55, 285 55" fill="none" stroke="#2a2a2a" strokeWidth="3" />
        {/* Top bulb glass */}
        <path d="M118 58 C118 58, 112 148, 133 216 C152 264, 186 284, 200 289 C214 284, 248 264, 267 216 C288 148, 282 58, 282 58" fill="rgba(200,195,185,0.3)" />
        {/* Bottom bulb outline */}
        <path d="M115 545 C115 545, 108 450, 130 380 C150 330, 185 310, 200 305 C215 310, 250 330, 270 380 C292 450, 285 545, 285 545" fill="none" stroke="#2a2a2a" strokeWidth="3" />
        {/* Bottom bulb glass */}
        <path d="M118 542 C118 542, 112 452, 133 384 C152 336, 186 316, 200 311 C214 316, 248 336, 267 384 C288 452, 282 542, 282 542" fill="rgba(200,195,185,0.3)" />
        {/* Sand top (depleting) */}
        <path d={`M140 ${80 + sandFlow * 120} C160 ${90 + sandFlow * 100}, 240 ${90 + sandFlow * 100}, 260 ${80 + sandFlow * 120} L248 200 C230 250, 210 270, 200 280 C190 270, 170 250, 152 200 Z`} fill="#8B7355" opacity={1 - sandFlow * 0.5} />
        {/* Sand stream (neck) */}
        <rect x="198" y="280" width="4" height="30" fill="#8B7355" opacity={0.7} />
        {/* Sand bottom (accumulating) */}
        <path d={`M150 ${540 - sandFlow * 80} C170 ${530 - sandFlow * 60}, 230 ${530 - sandFlow * 60}, 250 ${540 - sandFlow * 80} L270 542 L130 542 Z`} fill="#8B7355" opacity={0.5 + sandFlow * 0.5} />
        {/* Halftone dots for texture */}
        {Array.from({ length: 18 }, (_, i) => {
          const hx = 130 + (i % 6) * 24;
          const hy = 100 + Math.floor(i / 6) * 50;
          return <circle key={`ht-${i}`} cx={hx} cy={hy} r={1.5 + (i % 3)} fill="#666" opacity={0.2} />;
        })}
        {/* Glass highlight reflections */}
        <path d="M135 80 C140 100, 138 160, 145 200" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
        <path d="M255 80 C250 120, 252 170, 248 210" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        {/* Decorative knobs */}
        <circle cx="100" cy="30" r="5" fill="#333" />
        <circle cx="300" cy="30" r="5" fill="#333" />
        <circle cx="100" cy="570" r="5" fill="#333" />
        <circle cx="300" cy="570" r="5" fill="#333" />
      </svg>
    </div>
  );
};

// ─── PROFILE WATCHING SVG (15+ paths) ───────────────────────────────────────
const ProfileWatchSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg width={width} height={height} viewBox="0 0 200 300" style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Head */}
    <ellipse cx="95" cy="55" rx="35" ry="40" fill="#2a2a2a" />
    {/* Hair */}
    <path d="M60 45 C62 25, 85 15, 110 20 C130 25, 135 45, 130 55 L125 45 C120 35, 90 30, 70 38 Z" fill="#1a1a1a" />
    {/* Neck */}
    <rect x="82" y="92" width="26" height="20" fill="#c4a882" />
    {/* Torso */}
    <path d="M55 112 L50 140 L40 200 L40 300 L160 300 L160 200 L150 140 L145 112 Z" fill="#1a1a1a" />
    {/* Collar */}
    <path d="M75 112 L95 130 L115 112" fill="#e0e0e0" opacity="0.5" />
    {/* Arm extended forward (looking at watch) */}
    <path d="M145 130 L170 140 L185 155 L180 160 L165 150 L140 145" fill="#1a1a1a" />
    {/* Watch on wrist */}
    <rect x="175" y="148" width="16" height="20" rx="3" fill="#555" stroke="#777" strokeWidth="1" />
    <rect x="178" y="151" width="10" height="14" rx="1" fill="#222" />
    {/* Watch face detail */}
    <circle cx="183" cy="158" r="4" fill="none" stroke="#888" strokeWidth="0.5" />
    <line x1="183" y1="155" x2="183" y2="158" stroke="#aaa" strokeWidth="0.5" />
    <line x1="183" y1="158" x2="185" y2="159" stroke="#aaa" strokeWidth="0.5" />
    {/* Left arm */}
    <path d="M55 130 L35 170 L30 200 L40 205 L50 180 L60 150" fill="#1a1a1a" />
    {/* Ear */}
    <ellipse cx="130" cy="55" rx="6" ry="10" fill="#b8956a" />
    {/* Facial features */}
    <circle cx="85" cy="48" r="3" fill="#1a1a1a" opacity="0.6" />
    <path d="M80 65 C85 70, 95 70, 100 65" fill="none" stroke="#1a1a1a" strokeWidth="1" opacity="0.4" />
  </svg>
);

// ─── DOOR SVG (15+ paths, light rays) ──────────────────────────────────────
const DoorSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 300 400" width={width} height={height} style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Wall */}
    <rect x="0" y="0" width="300" height="400" fill="#3a3a3a" />
    {/* Door frame */}
    <rect x="60" y="30" width="180" height="350" fill="#2a2a2a" stroke="#444" strokeWidth="3" />
    {/* Door (slightly open) */}
    <path d="M65 35 L180 50 L180 370 L65 375 Z" fill="#1a1a1a" />
    {/* Light from opening */}
    <path d="M180 50 L240 30 L240 380 L180 370 Z" fill="#e8e4dc" opacity="0.7" />
    {/* Light rays */}
    <path d="M200 100 L280 60 L290 80 L210 130 Z" fill="#f5f0e8" opacity="0.3" />
    <path d="M195 180 L275 150 L285 175 L205 210 Z" fill="#f5f0e8" opacity="0.25" />
    <path d="M200 260 L270 240 L280 265 L210 290 Z" fill="#f5f0e8" opacity="0.2" />
    {/* Door panel detail */}
    <rect x="85" y="60" width="70" height="120" rx="3" fill="none" stroke="#333" strokeWidth="1.5" />
    <rect x="85" y="210" width="70" height="120" rx="3" fill="none" stroke="#333" strokeWidth="1.5" />
    {/* Door handle */}
    <circle cx="165" cy="200" r="6" fill="#666" stroke="#888" strokeWidth="1" />
    <rect x="160" y="195" width="10" height="3" rx="1" fill="#777" />
    {/* Floor shadow */}
    <path d="M180 375 L300 400 L300 375 L240 380 Z" fill="rgba(0,0,0,0.3)" />
    {/* Threshold */}
    <rect x="60" y="375" width="180" height="8" fill="#444" />
    {/* Halftone texture */}
    {Array.from({ length: 12 }, (_, i) => {
      const dx = 80 + (i % 4) * 35;
      const dy = 80 + Math.floor(i / 4) * 100;
      return <circle key={`d-${i}`} cx={dx} cy={dy} r={2} fill="#555" opacity={0.15} />;
    })}
  </svg>
);

// ─── MAGNIFYING GLASS ───────────────────────────────────────────────────────
const MagnifyingGlass: React.FC<{
  x: number; y: number; size: number; frame: number; delay: number;
}> = ({ x, y, size, frame, delay }) => {
  // HARD CLEANUP: don't render if S5 has started
  if (frame >= S5_START) return null;

  const fl = frame - S4_START;
  const p = sp(fl, delay, FPS, SPRINGS.gentle);
  const orbitAngle = fl * 0.5;
  const oX = Math.cos(orbitAngle * Math.PI / 180) * 10;
  const oY = Math.sin(orbitAngle * Math.PI / 180) * 10;
  const scale = interpolate(p, [0, 1], [0.6, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x + oX, top: y + oY, transform: `scale(${scale})`, opacity: op }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" />
        <circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" />
        <line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" />
        <path d="M25 28 C28 22, 35 20, 38 22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// ─── SHATTER FRAGMENTS (HARD CLEANUP at S5_START) ──────────────────────────
const ShatterFragments: React.FC<{
  frame: number; triggerFrame: number; centerX: number; centerY: number; radius: number; count?: number;
}> = ({ frame, triggerFrame, centerX, centerY, radius, count = 55 }) => {
  // HARD KILL — if S5 has started, fragments DON'T RENDER
  if (frame >= S5_START) return null;

  const elapsed = frame - triggerFrame;
  if (elapsed < 0) return null;

  // Fade-out in the 6 frames before S5
  const CLEANUP_FRAME = S5_START - 6;
  const cleanupFade = frame >= CLEANUP_FRAME
    ? Math.max(0, 1 - (frame - CLEANUP_FRAME) / 6)
    : 1;

  if (elapsed < 3) {
    const crackP = elapsed / 3;
    return (
      <svg
        style={{ position: "absolute", left: centerX - radius, top: centerY - radius }}
        width={radius * 2} height={radius * 2} viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          const len = radius * crackP;
          return (
            <line key={i} x1={radius} y1={radius}
              x2={radius + Math.cos(angle) * len} y2={radius + Math.sin(angle) * len}
              stroke={WHITE} strokeWidth={1.5} opacity={0.9 * cleanupFade}
            />
          );
        })}
      </svg>
    );
  }

  if (elapsed < 35) {
    const explodeT = (elapsed - 3) / 32;
    return (
      <>
        {Array.from({ length: count }, (_, i) => {
          const angle = random(`t4sh-a-${i}`) * Math.PI * 2;
          const speed = 400 + random(`t4sh-sp-${i}`) * 800;
          const rotSpeed = (random(`t4sh-r-${i}`) - 0.5) * 720;
          const gravity = 400;
          const t = explodeT;
          const x = centerX + Math.cos(angle) * speed * t;
          const y = centerY + Math.sin(angle) * speed * t + gravity * t * t;
          const rot = rotSpeed * t;
          const baseOp = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
          const op = baseOp * cleanupFade;
          const w = 15 + random(`t4sh-w-${i}`) * 35;
          const h = 12 + random(`t4sh-h-${i}`) * 25;
          const isGreen = random(`t4sh-c-${i}`) > 0.35;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: isGreen ? ACCENT_GREEN : (random(`t4sh-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
              transform: `rotate(${rot}deg)`, opacity: op,
              clipPath: `polygon(${random(`t4p1-${i}`) * 30}% 0%, 100% ${random(`t4p2-${i}`) * 40}%, ${60 + random(`t4p3-${i}`) * 40}% 100%, 0% ${60 + random(`t4p4-${i}`) * 40}%)`,
            }} />
          );
        })}
      </>
    );
  }
  return null;
};

// ─── THREAD ELEMENT: CRACK LINE ─────────────────────────────────────────────
const ThreadCrack: React.FC<{ frame: number }> = ({ frame }) => {
  const growth = interpolate(frame, [0, 80, 116], [0, 0.3, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (growth < 0.01) return null;
  // Fade out during S5
  const s5Fade = frame >= S5_START
    ? interpolate(frame, [S5_START, S5_START + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;
  if (s5Fade < 0.01) return null;

  const jitter = noise2D("t4crack", frame * 0.02, 0) * 3;
  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", zIndex: 15 }}
      viewBox="0 0 1080 1920"
    >
      <path
        d={`M540 0 L${540 + jitter} ${200 * growth} L${535 + jitter} ${600 * growth} L${545 + jitter} ${1000 * growth} L${538 + jitter} ${1400 * growth} L${542 + jitter} ${1920 * growth}`}
        fill="none"
        stroke={PRIMARY}
        strokeWidth={0.5 + growth * 1.5}
        opacity={(0.1 + growth * 0.4) * s5Fade}
        strokeDasharray={1920}
        strokeDashoffset={1920 * (1 - growth)}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1_START;
  // HARD CLEANUP: each scene only renders in its range
  if (fl < 0 || frame >= S2_END + 2) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  const exitP = interpolate(fl, [S1_END - 8, S1_END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame, "t4c1");

  // Green band
  const bandP = sp(fl, 2, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
  const bandScaleX = interpolate(bandP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Hourglass entrance
  const hgP = sp(fl, 3, FPS, SPRINGS.snappy);
  const hgY = interpolate(hgP, [0, 1], [60, 0]);
  const hgOp = interpolate(hgP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const hgScale = interpolate(hgP, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="TICK" f={fl} s="t4g1" fs={300} x={-50} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — green band + pendulums + body filler */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", left: 0, top: 780, width: 1080, height: 200,
          backgroundColor: ACCENT_GREEN, transformOrigin: "left center", transform: `scaleX(${bandScaleX})`,
        }} />
        <PendulumLines frame={fl} delay={6} />
        <BodyFiller x={600} y={380} width={380} opacity={0.35} />
        <BodyFiller x={80} y={1500} width={420} opacity={0.3} />
      </div>

      {/* Z2 — hourglass */}
      <div style={{
        position: "absolute", left: 290, top: 300,
        transform: pxTransform(2, cam, `translateY(${hgY}px) scale(${hgScale})`), opacity: hgOp,
      }}>
        <HourglassSVG width={500} height={650} frame={fl} />
      </div>

      {/* Z3 — text (ANCHORED, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="Time" delay={2} charGap={2} fontSize={110} fontWeight={900}
            fontFamily={inter} color={PRIMARY} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 270 }}>
          <CharStagger text="doesn't" delay={5} charGap={2} fontSize={72} fontWeight={700}
            fontFamily={inter} color={SUBTLE} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-1px" }} />
        </div>
        {/* Repeated-word pattern ON green band (y inside 780-980 range) */}
        {["TIME", "TIME", "TIME"].map((word, i) => {
          const positions = [{ x: 180, y: 830 }, { x: 480, y: 820 }, { x: 740, y: 840 }];
          return (
            <div key={i} style={{ position: "absolute", left: positions[i].x, top: positions[i].y }}>
              <CharStagger text={word} delay={12 + i * 3} charGap={1} fontSize={28} fontWeight={900}
                fontFamily={inter} color={HIGHLIGHT_PINK} from="scale" springConfig={SPRINGS.elastic} />
            </div>
          );
        })}
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.1)" sd="t4bk1" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene2Speech: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2_START;
  if (fl < 0 || frame >= S3_END + 2) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [S2_END - S2_START - 8, S2_END - S2_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const cam = useCamera(frame, "t4c2");

  const triP = sp(fl, 2, FPS, { stiffness: 150, damping: 18, mass: 0.8 });
  const triScaleX = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Profile slide-in
  const profP = sp(fl, 3, FPS, SPRINGS.snappy);
  const profX = interpolate(profP, [0, 1], [-200, 0]);
  const profOp = interpolate(profP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="WAIT" f={fl} s="t4g2" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green speech triangle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <svg width={900} height={800} style={{
          position: "absolute", left: 90, top: 450, transformOrigin: "left center", transform: `scaleX(${triScaleX})`,
        }}>
          <polygon points="0,0 900,200 0,600" fill={ACCENT_GREEN} />
        </svg>
        <BodyFiller x={120} y={600} width={350} opacity={0.4} color={WHITE} />
      </div>

      {/* Z2 — profile watching watch */}
      <div style={{
        position: "absolute", left: -50 + profX, top: 200,
        transform: pxTransform(2, cam), opacity: profOp,
      }}>
        <ProfileWatchSVG width={350} height={500} />
      </div>

      {/* Z3 — text ON triangle (y inside triangle area ~550-850) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Drop-cap "wait." — w is black, rest pink */}
        <div style={{ position: "absolute", left: 420, top: 620, display: "flex" }}>
          <SplitReveal text="w" delay={6} fontSize={64} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} />
          <SplitReveal text="ait." delay={7} fontSize={64} fontWeight={900} fontFamily={inter}
            color={HIGHLIGHT_PINK} springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 430, top: 700 }}>
          <CharStagger text="Neither does" delay={10} charGap={2} fontSize={42} fontWeight={700}
            fontFamily={inter} color={WHITE} from="bottom" />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="t4bk2" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene3Impact: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3_START;
  if (fl < 0 || frame >= S4_END + 2) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [S3_END - S3_START - 8, S3_END - S3_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const cam = useCamera(frame, "t4c3");

  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Door arc entrance
  const doorP = sp(fl, 4, FPS, SPRINGS.elastic);
  const doorX = interpolate(doorP, [0, 1], [200, 0]);
  const doorY = interpolate(doorP, [0, 1], [150, 0]);
  const doorArcY = -0.5 * 200 * Math.sin(doorP * Math.PI);
  const doorScale = interpolate(doorP, [0, 1], [0.5, 1]);
  const doorOp = interpolate(doorP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="NOW" f={fl} s="t4g3" fs={280} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — diagonal beam (opacity 0.75, max 600x1200) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", right: -200, top: -100, width: 600, height: 1200,
          backgroundColor: ACCENT_GREEN, opacity: 0.75,
          transformOrigin: "bottom right", transform: `scale(${beamScale}) rotate(-25deg)`,
        }} />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — door */}
      <div style={{
        position: "absolute", left: 480, top: 350,
        transform: pxTransform(2, cam, `translate(${doorX}px, ${doorY + doorArcY}px) scale(${doorScale})`),
        opacity: doorOp,
      }}>
        <DoorSVG width={450} height={450} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1300 }}>
          <SplitReveal text="OPPORTUNITY" delay={4} fontSize={72} fontWeight={900}
            fontFamily={inter} color={PRIMARY} springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "2px" }} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.06)" sd="t4bk3" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene4Shatter: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4_START;
  // HARD CLEANUP: Scene4 must NOT render during S5
  if (fl < 0 || frame >= S5_START) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [S4_END - S4_START - 6, S4_END - S4_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const cam = useCamera(frame, "t4c4");

  // Circle entrance
  const circP = sp(fl, 2, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Shatter at fl=36 (global frame 116)
  const shatterTriggered = fl >= 36;
  const shakeIntensity = shatterTriggered
    ? interpolate(fl, [36, 46], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeIntensity * noise2D("t4shk", fl * 0.5, 0);
  const shakeY = shakeIntensity * noise2D("t4shk", 0, fl * 0.5);
  const circPostShatter = shatterTriggered
    ? interpolate(fl, [36, 39], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="ACT" f={fl} s="t4g4" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green circle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", left: 540 - 250, top: 700, width: 500, height: 500, borderRadius: "50%",
          backgroundColor: ACCENT_GREEN, transform: `scale(${circScale})`, opacity: circOp * circPostShatter,
          boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
        }} />
      </div>

      {/* Z2 — magnifying glasses (HARD CLEANUP via MagnifyingGlass component) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(2, cam) }}>
        <MagnifyingGlass x={80} y={1300} size={180} frame={frame} delay={6} />
        <MagnifyingGlass x={820} y={500} size={150} frame={frame} delay={9} />
      </div>

      {/* Z3 — text on circle (inside circle Y range: 700-1200, center ~950) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {!shatterTriggered && (
          <div style={{ position: "absolute", left: 380, top: 860, textAlign: "center", width: 320 }}>
            {["Stop", "PLANNING"].map((word, i) => {
              const wP = sp(fl, 8 + i * 6, FPS, SPRINGS.snappy);
              const wOp = interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
              const wY = interpolate(wP, [0, 1], [20, 0]);
              return (
                <div key={i} style={{
                  fontFamily: inter, fontSize: i === 1 ? 64 : 48, fontWeight: 900,
                  color: i === 0 ? HIGHLIGHT_PINK : WHITE, opacity: wOp,
                  transform: `translateY(${wY}px)`, marginBottom: 12,
                }}>
                  {word}
                </div>
              );
            })}
          </div>
        )}

        {/* ShatterFragments with HARD CLEANUP built-in */}
        <ShatterFragments frame={frame} triggerFrame={S4_START + 36} centerX={540} centerY={950} radius={250} count={55} />
      </div>

      {/* Chromatic aberration during shatter */}
      {fl >= 36 && fl < 48 && (
        <ChromaticAberration intensity={interpolate(fl, [36, 42, 48], [3, 1.5, 0], { extrapolateRight: "clamp" })}>
          <div />
        </ChromaticAberration>
      )}

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.07)" sd="t4bk4" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene5Resolution: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5_START;
  if (fl < 0 || frame > S5_END + 2) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const cam = useCamera(frame, "t4c5");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* CENTER-ALIGNED layout — no shapes, clean. ONLY radial bg + text */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 12 }}>
            <Typewriter text="Start" delay={2} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <SplitReveal text="doing." delay={6} fontSize={90} fontWeight={900} fontFamily={inter}
              color={PRIMARY} springConfig={SPRINGS.snappy} style={{ letterSpacing: "-2px" }} />
          </div>

          {/* Underline swoosh */}
          {(() => {
            const swooshP = interpolate(fl, [10, 18], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <svg width={220} height={20} style={{ margin: "0 auto" }}>
                <path d="M0 10 C30 2, 70 18, 110 8 C140 -2, 180 15, 220 10" fill="none"
                  stroke={PRIMARY} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - swooshP)} />
              </svg>
            );
          })()}

          <div style={{
            fontFamily: playfair, fontStyle: "italic", fontSize: 28, color: SUBTLE_MID,
            marginTop: 30,
            opacity: interpolate(fl, [14, 20], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            — Now or never.
          </div>
        </div>
      </div>

      <Dots f={fl} n={6} c="rgba(26,26,26,0.06)" sd="t4dt5" />
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GSLoop4Time: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
      overflow: "hidden",
    }}>
      <Scene1Hook frame={frame} />
      <ScanLineFlash progress={interpolate(frame, [30, 36], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Scene2Speech frame={frame} />
      <ScanLineFlash progress={interpolate(frame, [58, 64], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Scene3Impact frame={frame} />
      <ScanLineFlash progress={interpolate(frame, [78, 84], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Scene4Shatter frame={frame} />
      <Scene5Resolution frame={frame} />
      <ThreadCrack frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(255,255,255,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.2} />
      <EdgeBlur intensity={30} color="rgba(176,173,168,0.5)" />
    </AbsoluteFill>
  );
};
