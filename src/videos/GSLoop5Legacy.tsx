/**
 * GSLoop5Legacy — "Build Something Eternal" (glass-shatter template)
 * Iteration loop 5: LEGACY theme, HARD S5 cleanup per BIBLE 3x fix
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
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

// ─── SCENE BOUNDARIES ──────────────────────────────────────────────────────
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

// ─── CAMERA (BIBLE: ALWAYS, UNIQUE seeds per scene) ─────────────────────────
const useCamera = (frame: number, seedSuffix: string) => ({
  wX: noise2D(`c${seedSuffix}x`, frame * 0.012, 0) * 10,
  wY: noise2D(`c${seedSuffix}y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`c${seedSuffix}r`, frame * 0.008, 0.2) * 0.35,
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
    Legacy is not the monuments we build nor the wealth we accumulate. It is the invisible thread of values, wisdom, and courage that persists through generations.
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

// ─── PILLAR SVG PLACEHOLDER (20+ paths, detailed) ──────────────────────────
const PillarSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const drift = noise2D("pil", frame * 0.01, 0) * 2;
  return (
    <div style={{ width, height, filter: "grayscale(100%) contrast(1.1)", transform: `translateX(${drift}px)` }}>
      <svg viewBox="0 0 400 650" width={width} height={height}>
        {/* Base pedestal */}
        <rect x="100" y="580" width="200" height="50" rx="4" fill="#3a3a3a" />
        <rect x="80" y="620" width="240" height="30" rx="6" fill="#2a2a2a" />
        {/* Column shaft */}
        <rect x="140" y="120" width="120" height="460" fill="#4a4a4a" />
        {/* Fluting lines (vertical grooves) */}
        <line x1="155" y1="130" x2="155" y2="570" stroke="#555" strokeWidth="1" opacity="0.6" />
        <line x1="175" y1="130" x2="175" y2="570" stroke="#3a3a3a" strokeWidth="1.5" opacity="0.5" />
        <line x1="195" y1="130" x2="195" y2="570" stroke="#555" strokeWidth="1" opacity="0.6" />
        <line x1="215" y1="130" x2="215" y2="570" stroke="#3a3a3a" strokeWidth="1.5" opacity="0.5" />
        <line x1="235" y1="130" x2="235" y2="570" stroke="#555" strokeWidth="1" opacity="0.6" />
        <line x1="248" y1="130" x2="248" y2="570" stroke="#3a3a3a" strokeWidth="0.8" opacity="0.4" />
        {/* Capital (top ornament) */}
        <path d="M120 120 L280 120 L270 90 L260 80 L240 70 L200 60 L160 70 L140 80 L130 90 Z" fill="#3a3a3a" />
        <path d="M130 95 C150 75, 200 55, 270 95" fill="none" stroke="#666" strokeWidth="2" opacity="0.5" />
        <ellipse cx="200" cy="65" rx="30" ry="10" fill="#444" opacity="0.6" />
        {/* Scroll volutes */}
        <path d="M120 120 C100 110, 90 95, 95 80 C100 65, 115 60, 125 70" fill="none" stroke="#555" strokeWidth="2.5" />
        <path d="M280 120 C300 110, 310 95, 305 80 C300 65, 285 60, 275 70" fill="none" stroke="#555" strokeWidth="2.5" />
        {/* Base molding */}
        <rect x="130" y="560" width="140" height="20" rx="3" fill="#3a3a3a" />
        <path d="M130 560 L125 575 L275 575 L270 560" fill="#333" />
        {/* Crack details for age texture */}
        <path d="M170 200 L175 280 L168 350" fill="none" stroke="#666" strokeWidth="0.8" opacity="0.4" />
        <path d="M230 300 L225 400 L232 450" fill="none" stroke="#666" strokeWidth="0.6" opacity="0.3" />
        {/* Light highlight on left edge */}
        <rect x="140" y="120" width="8" height="460" fill="rgba(255,255,255,0.08)" />
        {/* Shadow on right edge */}
        <rect x="252" y="120" width="8" height="460" fill="rgba(0,0,0,0.15)" />
        {/* Halftone dots for editorial texture */}
        {Array.from({ length: 20 }, (_, i) => {
          const hx = 150 + (i % 4) * 28;
          const hy = 150 + Math.floor(i / 4) * 90;
          return <circle key={i} cx={hx} cy={hy} r={1.5 + (i % 3)} fill="#555" opacity={0.2} />;
        })}
      </svg>
    </div>
  );
};

// ─── CHISEL/HAMMER SVG (sculptor tools, 15+ paths) ─────────────────────────
const ChiselSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 350 450" width={width} height={height} style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Hammer handle */}
    <rect x="60" y="180" width="16" height="220" rx="3" fill="#5a4a3a" transform="rotate(-15 68 290)" />
    <rect x="62" y="185" width="4" height="210" fill="rgba(255,255,255,0.08)" transform="rotate(-15 68 290)" />
    {/* Hammer head */}
    <rect x="30" y="150" width="90" height="45" rx="6" fill="#3a3a3a" transform="rotate(-15 75 172)" />
    <rect x="32" y="152" width="86" height="8" fill="rgba(255,255,255,0.1)" transform="rotate(-15 75 172)" />
    <rect x="32" y="185" width="86" height="4" fill="rgba(0,0,0,0.2)" transform="rotate(-15 75 172)" />
    {/* Chisel body */}
    <rect x="200" y="100" width="12" height="280" rx="2" fill="#4a4a4a" transform="rotate(10 206 240)" />
    <rect x="201" y="105" width="3" height="270" fill="rgba(255,255,255,0.1)" transform="rotate(10 206 240)" />
    {/* Chisel tip */}
    <polygon points="195,95 218,95 212,70 201,70" fill="#666" transform="rotate(10 206 82)" />
    <line x1="202" y1="72" x2="210" y2="72" stroke="#888" strokeWidth="1" transform="rotate(10 206 82)" />
    {/* Chisel handle grip */}
    <rect x="196" y="340" width="20" height="60" rx="4" fill="#5a4a3a" transform="rotate(10 206 370)" />
    {/* Stone chips scattered */}
    <polygon points="150,380 160,375 158,390" fill="#888" opacity="0.4" />
    <polygon points="170,400 178,395 175,408" fill="#777" opacity="0.3" />
    <polygon points="240,370 250,368 247,380" fill="#999" opacity="0.35" />
    <polygon points="130,410 138,405 136,418" fill="#888" opacity="0.25" />
    {/* Shadow under tools */}
    <ellipse cx="180" cy="430" rx="100" ry="12" fill="rgba(0,0,0,0.1)" />
  </svg>
);

// ─── HOURGLASS SVG (20+ paths, halftone) ────────────────────────────────────
const HourglassSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 400 500" width={width} height={height} style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Top frame */}
    <rect x="100" y="30" width="200" height="16" rx="4" fill="#2a2a2a" />
    <rect x="95" y="20" width="210" height="14" rx="3" fill="#3a3a3a" />
    {/* Bottom frame */}
    <rect x="100" y="454" width="200" height="16" rx="4" fill="#2a2a2a" />
    <rect x="95" y="466" width="210" height="14" rx="3" fill="#3a3a3a" />
    {/* Top bulb */}
    <path d="M140 46 C140 46, 120 120, 120 180 C120 220, 170 250, 200 260 C230 250, 280 220, 280 180 C280 120, 260 46, 260 46" fill="#4a4a4a" opacity="0.6" />
    <path d="M145 50 C145 50, 128 120, 128 175 C128 210, 170 238, 200 248" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
    {/* Bottom bulb */}
    <path d="M140 454 C140 454, 120 380, 120 320 C120 280, 170 250, 200 240 C230 250, 280 280, 280 320 C280 380, 260 454, 260 454" fill="#4a4a4a" opacity="0.6" />
    {/* Sand in bottom */}
    <path d="M155 454 C155 410, 170 370, 200 350 C230 370, 245 410, 245 454" fill="#8a7a5a" opacity="0.5" />
    {/* Sand stream (narrow neck) */}
    <rect x="197" y="240" width="6" height="40" fill="#8a7a5a" opacity="0.4" />
    {/* Glass reflections */}
    <path d="M150 80 C155 130, 160 160, 165 200" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
    <path d="M250 350 C245 390, 240 420, 238 445" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
    {/* Sand grains in top */}
    <path d="M160 100 C170 150, 180 200, 200 240" fill="none" stroke="#8a7a5a" strokeWidth="0.8" opacity="0.3" />
    {/* Decorative feet */}
    <circle cx="120" cy="485" r="6" fill="#333" />
    <circle cx="280" cy="485" r="6" fill="#333" />
    {/* Halftone dots */}
    {Array.from({ length: 18 }, (_, i) => {
      const hx = 145 + (i % 3) * 40;
      const hy = 80 + Math.floor(i / 3) * 60;
      return <circle key={i} cx={hx} cy={hy} r={1 + (i % 3) * 0.8} fill="#666" opacity={0.25} />;
    })}
    {/* Outer glow rim */}
    <path d="M138 46 C138 46, 118 120, 118 180 C118 222, 170 252, 200 262 C230 252, 282 222, 282 180 C282 120, 262 46, 262 46" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
  </svg>
);

// ─── MAGNIFYING GLASS ───────────────────────────────────────────────────────
const MagnifyingGlass: React.FC<{
  x: number; y: number; size: number; frame: number; delay: number;
}> = ({ x, y, size, frame, delay }) => {
  // HARD KILL before S5
  if (frame >= S5_START) return null;

  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const orbitAngle = frame * 0.5;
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

// ─── SHATTER FRAGMENTS ──────────────────────────────────────────────────────
const ShatterFragments: React.FC<{
  frame: number; triggerFrame: number; centerX: number; centerY: number; radius: number; count?: number;
}> = ({ frame, triggerFrame, centerX, centerY, radius, count = 55 }) => {
  // HARD KILL — if S5 has started, fragments DON'T RENDER (BIBLE 3x fix)
  if (frame >= S5_START) return null;

  const elapsed = frame - triggerFrame;
  if (elapsed < 0) return null;

  // Fade-out in the 6 frames before S5
  const CLEANUP_FRAME = S5_START - 6;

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
              stroke={WHITE} strokeWidth={1.5} opacity={0.9}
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
          const angle = random(`sh-a-${i}`) * Math.PI * 2;
          const speed = 400 + random(`sh-sp-${i}`) * 800;
          const rotSpeed = (random(`sh-r-${i}`) - 0.5) * 720;
          const gravity = 400;
          const t = explodeT;
          const x = centerX + Math.cos(angle) * speed * t;
          const y = centerY + Math.sin(angle) * speed * t + gravity * t * t;
          const rot = rotSpeed * t;
          const baseOp = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
          // Extra cleanup fade near S5
          const fragOp = frame >= CLEANUP_FRAME
            ? Math.max(0, baseOp * (1 - (frame - CLEANUP_FRAME) / 6))
            : baseOp;
          const w = 15 + random(`sh-w-${i}`) * 35;
          const h = 12 + random(`sh-h-${i}`) * 25;
          const isGreen = random(`sh-c-${i}`) > 0.35;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: isGreen ? ACCENT_GREEN : (random(`sh-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
              transform: `rotate(${rot}deg)`, opacity: fragOp,
              clipPath: `polygon(${random(`p1-${i}`) * 30}% 0%, 100% ${random(`p2-${i}`) * 40}%, ${60 + random(`p3-${i}`) * 40}% 100%, 0% ${60 + random(`p4-${i}`) * 40}%)`,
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
  if (frame >= S5_START) return null;
  const growth = interpolate(frame, [0, 80, 116], [0, 0.3, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (growth < 0.01) return null;
  const jitter = noise2D("crack5", frame * 0.02, 0) * 3;
  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", zIndex: 15 }}
      viewBox="0 0 1080 1920"
    >
      <path
        d={`M540 0 L${540 + jitter} ${200 * growth} L${535 + jitter} ${600 * growth} L${545 + jitter} ${1000 * growth} L${538 + jitter} ${1400 * growth} L${542 + jitter} ${1920 * growth}`}
        fill="none" stroke={PRIMARY} strokeWidth={0.5 + growth * 1.5}
        opacity={0.1 + growth * 0.4} strokeDasharray={1920} strokeDashoffset={1920 * (1 - growth)}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1_START;
  // Scene boundary: hard kill outside range
  if (fl < 0 || frame >= S2_END) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  const exitP = interpolate(fl, [S1_END - S1_START - 8, S1_END - S1_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "1");

  // Green band
  const bandP = sp(fl, 2, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
  const bandScaleX = interpolate(bandP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Pillar entrance
  const pilP = sp(fl, 3, FPS, SPRINGS.snappy);
  const pilY = interpolate(pilP, [0, 1], [60, 0]);
  const pilOp = interpolate(pilP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const pilScale = interpolate(pilP, [0, 1], [0.92, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="LEGACY" f={fl} s="g5a" fs={280} x={-60} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — green band + pendulums + body filler */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", left: 0, top: 780, width: 1080, height: 200,
          backgroundColor: ACCENT_GREEN, transformOrigin: "left center", transform: `scaleX(${bandScaleX})`,
        }} />
        <PendulumLines frame={fl} delay={6} />
        <BodyFiller x={620} y={380} width={380} opacity={0.35} />
        <BodyFiller x={80} y={1500} width={420} opacity={0.3} />
      </div>

      {/* Z2 — pillar */}
      <div style={{
        position: "absolute", left: 340, top: 300,
        transform: pxTransform(2, cam, `translateY(${pilY}px) scale(${pilScale})`), opacity: pilOp,
      }}>
        <PillarSVG width={400} height={650} frame={fl} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="Your" delay={2} charGap={2} fontSize={110} fontWeight={900}
            fontFamily={inter} color={PRIMARY} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 270 }}>
          <CharStagger text="legacy" delay={5} charGap={2} fontSize={90} fontWeight={900}
            fontFamily={inter} color={SUBTLE} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        {/* Repeated-word pattern on green band — TEXT ON SHAPE (y inside 780-980) */}
        {["LEGACY", "LEGACY", "LEGACY"].map((word, i) => {
          const positions = [{ x: 180, y: 810 }, { x: 480, y: 800 }, { x: 740, y: 820 }];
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
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.1)" sd="bk5a" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene2Speech: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2_START;
  // Hard kill outside scene range
  if (fl < 0 || frame >= S3_END) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [S2_END - S2_START - 8, S2_END - S2_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "2");

  const triP = sp(fl, 2, FPS, { stiffness: 150, damping: 18, mass: 0.8 });
  const triScaleX = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Chisel entrance
  const chiselP = sp(fl, 3, FPS, SPRINGS.snappy);
  const chiselX = interpolate(chiselP, [0, 1], [-180, 0]);
  const chiselOp = interpolate(chiselP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="BUILD" f={fl} s="g5b" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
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

      {/* Z2 — chisel/hammer */}
      <div style={{
        position: "absolute", left: 80 + chiselX, top: 250,
        transform: pxTransform(2, cam), opacity: chiselOp,
      }}>
        <ChiselSVG width={350} height={450} />
      </div>

      {/* Z3 — text on triangle (text Y inside triangle range ~550-850) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Drop-cap "isn't" — i is black, rest pink */}
        <div style={{ position: "absolute", left: 420, top: 620, display: "flex" }}>
          <SplitReveal text="i" delay={6} fontSize={64} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} />
          <SplitReveal text="sn't" delay={7} fontSize={64} fontWeight={900} fontFamily={inter}
            color={HIGHLIGHT_PINK} springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 420, top: 700 }}>
          <CharStagger text="what you" delay={10} charGap={2} fontSize={48} fontWeight={700}
            fontFamily={inter} color={WHITE} from="bottom" />
        </div>
        <div style={{ position: "absolute", left: 450, top: 780 }}>
          <SplitReveal text="build." delay={14} fontSize={64} fontWeight={900} fontFamily={inter}
            color={WHITE} springConfig={SPRINGS.snappy} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="bk5b" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene3Impact: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3_START;
  // Hard kill outside scene range
  if (fl < 0 || frame >= S4_END) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [S3_END - S3_START - 8, S3_END - S3_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "3");

  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Hourglass arc entrance
  const hgP = sp(fl, 3, FPS, SPRINGS.elastic);
  const hgX = interpolate(hgP, [0, 1], [200, 0]);
  const hgY = interpolate(hgP, [0, 1], [120, 0]);
  const hgArcY = -0.5 * 200 * Math.sin(hgP * Math.PI);
  const hgScale = interpolate(hgP, [0, 1], [0.5, 1]);
  const hgOp = interpolate(hgP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="TIME" f={fl} s="g5c" fs={280} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — diagonal beam (opacity 0.8, NOT 1.0) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", right: -200, top: -100, width: 600, height: 1200,
          backgroundColor: ACCENT_GREEN, opacity: 0.8,
          transformOrigin: "bottom right", transform: `scale(${beamScale}) rotate(-25deg)`,
        }} />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — hourglass */}
      <div style={{
        position: "absolute", left: 480, top: 300,
        transform: pxTransform(2, cam, `translate(${hgX}px, ${hgY + hgArcY}px) scale(${hgScale})`),
        opacity: hgOp,
      }}>
        <HourglassSVG width={450} height={500} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1300 }}>
          <SplitReveal text="IT'S WHAT" delay={4} fontSize={72} fontWeight={900}
            fontFamily={inter} color={PRIMARY} springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "4px" }} />
        </div>
        <div style={{ position: "absolute", left: 100, top: 1400 }}>
          <CharStagger text="SURVIVES" delay={8} charGap={2} fontSize={90} fontWeight={900}
            fontFamily={inter} color={HIGHLIGHT_PINK} from="bottom" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.06)" sd="bk5c" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene4Shatter: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4_START;
  // Hard kill: scene only renders during S4 range, and ALL S4 props die at S5_START
  if (fl < 0 || frame >= S5_START) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const cam = useCamera(frame, "4");

  // Circle entrance
  const circP = sp(fl, 2, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Shatter at fl=36
  const shatterTriggered = fl >= 36;
  const shakeIntensity = shatterTriggered
    ? interpolate(fl, [36, 46], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeIntensity * noise2D("shk5", fl * 0.5, 0);
  const shakeY = shakeIntensity * noise2D("shk5", 0, fl * 0.5);
  const circPostShatter = shatterTriggered
    ? interpolate(fl, [36, 39], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="END" f={fl} s="g5d" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green circle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", left: 540 - 250, top: 700, width: 500, height: 500, borderRadius: "50%",
          backgroundColor: ACCENT_GREEN, transform: `scale(${circScale})`, opacity: circOp * circPostShatter,
          boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
        }} />
      </div>

      {/* Z2 — magnifying glasses (have their own S5_START hard kill) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(2, cam) }}>
        <MagnifyingGlass x={80} y={1300} size={180} frame={frame} delay={S4_START + 6} />
        <MagnifyingGlass x={820} y={500} size={150} frame={frame} delay={S4_START + 9} />
      </div>

      {/* Z3 — text on circle then shatter */}
      <div style={{ position: "absolute", inset: 0 }}>
        {!shatterTriggered && (
          <div style={{ position: "absolute", left: 380, top: 880, textAlign: "center", width: 320 }}>
            {["survives", "YOU."].map((word, i) => {
              const wP = sp(fl, 8 + i * 6, FPS, SPRINGS.snappy);
              const wOp = interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
              const wY = interpolate(wP, [0, 1], [20, 0]);
              return (
                <div key={i} style={{
                  fontFamily: inter, fontSize: i === 1 ? 72 : 48, fontWeight: 900,
                  color: i === 0 ? HIGHLIGHT_PINK : WHITE, opacity: wOp,
                  transform: `translateY(${wY}px)`, marginBottom: 12,
                }}>
                  {word}
                </div>
              );
            })}
          </div>
        )}

        <ShatterFragments frame={frame} triggerFrame={S4_START + 36} centerX={540} centerY={950} radius={250} count={55} />
      </div>

      {/* Chromatic aberration during shatter */}
      {fl >= 36 && fl < 48 && (
        <ChromaticAberration intensity={interpolate(fl, [36, 42, 48], [3, 1.5, 0], { extrapolateRight: "clamp" })}>
          <div />
        </ChromaticAberration>
      )}

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.07)" sd="bk5d" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene5Resolution: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5_START;
  if (fl < 0 || fl > S5_END - S5_START + 4) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const cam = useCamera(frame, "5");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* CENTER-ALIGNED text — S5 clean layout, no shapes */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", marginTop: -100 }}>
          <div style={{ marginBottom: 8 }}>
            <Typewriter text="Build" delay={2} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <Typewriter text="something" delay={5} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <SplitReveal text="eternal." delay={8} fontSize={72} fontWeight={900} fontFamily={inter}
              color={PRIMARY} springConfig={SPRINGS.snappy} style={{ letterSpacing: "-2px" }} />
          </div>

          {/* Underline swoosh */}
          {(() => {
            const swooshP = interpolate(fl, [12, 20], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <svg width={200} height={20} style={{ marginLeft: "auto", marginRight: "auto", display: "block" }}>
                <path d="M0 10 C30 2, 70 18, 100 8 C130 -2, 160 15, 200 10" fill="none"
                  stroke={PRIMARY} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - swooshP)} />
              </svg>
            );
          })()}

          <div style={{
            fontFamily: playfair, fontStyle: "italic", fontSize: 28, color: SUBTLE_MID, marginTop: 32,
            opacity: interpolate(fl, [16, 22], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            — Leave your mark.
          </div>
        </div>
      </div>

      <Dots f={fl} n={6} c="rgba(26,26,26,0.06)" sd="dt5e" />
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GSLoop5Legacy: React.FC = () => {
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
