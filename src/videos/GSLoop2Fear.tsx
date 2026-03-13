/**
 * GSLoop2Fear — "Fear is not your enemy. Comfort is. The greatest risk is never taking one."
 * Iteration loop 2: Improvements — text ON shapes, smaller beam, center-aligned S5, better SVGs, scene overlap fix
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

// ─── CAMERA (BIBLE: ALWAYS) ─────────────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("camX", frame * 0.012, 0) * 10,
  wY: noise2D("camY", frame * 0.01, 0.5) * 7,
  wR: noise2D("camR", frame * 0.008, 0.2) * 0.35,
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
    Fear is the mind-killer. It is the little death that brings total obliteration. Face your fear and let it pass through you. Only courage remains.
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

// ─── DEFENSIVE MAN SVG (20+ paths, detailed) ───────────────────────────────
const DefensiveManSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const drift = noise2D("def", frame * 0.01, 0) * 2;
  const tremble = noise2D("trm", frame * 0.08, 0) * 1.5;
  return (
    <div style={{ width, height, filter: "grayscale(100%) contrast(1.1)", transform: `translateX(${drift}px)` }}>
      <svg viewBox="0 0 400 600" width={width} height={height}>
        {/* Head */}
        <ellipse cx="200" cy="65" rx="38" ry="42" fill="#2a2a2a" />
        <ellipse cx="200" cy="60" rx="35" ry="38" fill="#1e1e1e" />
        {/* Hair detail */}
        <path d="M165 45 C170 25, 195 15, 215 18 C230 20, 240 30, 238 45" fill="#111" />
        {/* Face shadow */}
        <ellipse cx="200" cy="70" rx="28" ry="20" fill="#333" opacity="0.5" />
        {/* Eyes (worried) */}
        <ellipse cx="188" cy="60" rx="5" ry="3.5" fill="#555" />
        <ellipse cx="212" cy="60" rx="5" ry="3.5" fill="#555" />
        <circle cx="188" cy="60" r="2" fill="#222" />
        <circle cx="212" cy="60" r="2" fill="#222" />
        {/* Eyebrows (raised in fear) */}
        <path d="M180 50 C185 46, 192 46, 196 49" fill="none" stroke="#333" strokeWidth="2" />
        <path d="M204 49 C208 46, 215 46, 220 50" fill="none" stroke="#333" strokeWidth="2" />
        {/* Mouth (open in fear) */}
        <ellipse cx="200" cy="80" rx="8" ry="5" fill="#444" />
        {/* Neck */}
        <rect x="190" y="102" width="20" height="18" fill="#2a2a2a" />
        {/* Torso (suit jacket) */}
        <path d="M145 120 L140 280 L160 300 L240 300 L260 280 L255 120 Z" fill="#1a1a1a" />
        {/* Suit lapels */}
        <path d="M180 120 L195 180 L200 120" fill="#252525" />
        <path d="M220 120 L205 180 L200 120" fill="#252525" />
        {/* Suit buttons */}
        <circle cx="200" cy="200" r="4" fill="#333" />
        <circle cx="200" cy="230" r="4" fill="#333" />
        <circle cx="200" cy="260" r="4" fill="#333" />
        {/* Shirt collar */}
        <path d="M185 118 L200 145 L215 118" fill="#e0e0e0" opacity="0.5" />
        {/* Tie */}
        <path d="M196 140 L200 280 L204 140" fill="#333" />
        {/* Left arm raised defensively */}
        <path d={`M145 130 L100 ${170 + tremble} L80 ${140 + tremble} L70 ${110 + tremble}`} fill="none" stroke="#1a1a1a" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
        {/* Left hand (open, defensive) */}
        <path d={`M70 ${110 + tremble} L60 ${95 + tremble} M70 ${110 + tremble} L55 ${105 + tremble} M70 ${110 + tremble} L58 ${115 + tremble} M70 ${110 + tremble} L65 ${122 + tremble} M70 ${110 + tremble} L75 ${98 + tremble}`} fill="none" stroke="#c4a882" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="70" cy={110 + tremble} rx="14" ry="12" fill="#c4a882" />
        {/* Right arm raised defensively */}
        <path d={`M255 130 L300 ${170 + tremble} L320 ${140 + tremble} L330 ${110 + tremble}`} fill="none" stroke="#1a1a1a" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
        {/* Right hand (open, defensive) */}
        <path d={`M330 ${110 + tremble} L340 ${95 + tremble} M330 ${110 + tremble} L345 ${105 + tremble} M330 ${110 + tremble} L342 ${115 + tremble} M330 ${110 + tremble} L335 ${122 + tremble} M330 ${110 + tremble} L325 ${98 + tremble}`} fill="none" stroke="#c4a882" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="330" cy={110 + tremble} rx="14" ry="12" fill="#c4a882" />
        {/* Jacket shoulder pads */}
        <path d="M145 120 L130 125 L140 135" fill="#222" />
        <path d="M255 120 L270 125 L260 135" fill="#222" />
        {/* Pocket details */}
        <path d="M160 230 L180 230 L178 245 L162 245 Z" fill="#222" stroke="#333" strokeWidth="0.5" />
        <path d="M220 230 L240 230 L238 245 L222 245 Z" fill="#222" stroke="#333" strokeWidth="0.5" />
        {/* Belt */}
        <rect x="155" y="290" width="90" height="10" fill="#222" rx="2" />
        <rect x="195" y="288" width="10" height="14" fill="#444" rx="1" />
        {/* Left leg */}
        <path d="M165 300 L155 430 L148 540 L170 545 L178 435 L185 310" fill="#1a1a1a" />
        {/* Right leg */}
        <path d="M215 300 L222 430 L230 540 L252 545 L245 435 L235 310" fill="#1e1e1e" />
        {/* Shoes */}
        <path d="M140 535 L170 540 L175 550 L135 550 Z" fill="#111" />
        <path d="M225 535 L255 540 L260 550 L220 550 Z" fill="#111" />
        {/* Shoe detail */}
        <path d="M145 545 L165 545" fill="none" stroke="#333" strokeWidth="1" />
        <path d="M230 545 L250 545" fill="none" stroke="#333" strokeWidth="1" />
        {/* Body shadow */}
        <ellipse cx="200" cy="555" rx="60" ry="8" fill="#1a1a1a" opacity="0.15" />
      </svg>
    </div>
  );
};

// ─── PROFILE SILHOUETTE SVG (detailed, 20+ paths) ──────────────────────────
const ProfileSilhouetteSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg width={width} height={height} viewBox="0 0 250 350" style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Head shape */}
    <path d="M100 50 C100 20, 160 5, 180 30 L190 50 L185 80 C185 95, 175 110, 160 115 L145 120 L130 118 L120 125 L105 120 L95 95 Z" fill="#2a2a2a" />
    {/* Hair detail */}
    <path d="M100 50 C105 30, 130 15, 155 12 C170 10, 185 18, 190 35" fill="#1a1a1a" />
    <path d="M100 50 C102 40, 115 32, 130 28" fill="none" stroke="#333" strokeWidth="2" />
    {/* Ear */}
    <path d="M95 70 C85 65, 82 80, 88 90 C90 95, 95 90, 95 85" fill="#2a2a2a" stroke="#333" strokeWidth="0.5" />
    {/* Eye */}
    <ellipse cx="140" cy="68" rx="8" ry="4" fill="#444" />
    <circle cx="142" cy="68" r="2.5" fill="#222" />
    {/* Eyebrow */}
    <path d="M130 58 C135 54, 148 54, 152 58" fill="none" stroke="#333" strokeWidth="2.5" />
    {/* Nose */}
    <path d="M155 70 L162 92 L150 98" fill="none" stroke="#333" strokeWidth="2" />
    {/* Mouth */}
    <path d="M132 108 C140 112, 150 110, 155 106" fill="none" stroke="#444" strokeWidth="2" />
    {/* Jaw line */}
    <path d="M95 95 C98 110, 110 125, 125 128" fill="none" stroke="#333" strokeWidth="1.5" />
    {/* Neck */}
    <path d="M115 125 L118 155 L150 155 L148 120" fill="#2a2a2a" />
    <path d="M122 130 L125 150" fill="none" stroke="#333" strokeWidth="1" opacity="0.5" />
    {/* Torso (suit) */}
    <path d="M70 155 L55 200 L50 300 L200 300 L195 200 L175 155 Z" fill="#1a1a1a" />
    {/* Lapels */}
    <path d="M110 155 L125 210 L135 155" fill="#222" />
    <path d="M150 155 L140 210 L135 155" fill="#222" />
    {/* Collar */}
    <path d="M110 155 L130 175 L150 155" fill="#e0e0e0" opacity="0.4" />
    {/* Buttons */}
    <circle cx="135" cy="225" r="3" fill="#333" />
    <circle cx="135" cy="250" r="3" fill="#333" />
    {/* Pocket */}
    <path d="M85 230 L110 230 L108 248 L87 248 Z" fill="#222" stroke="#333" strokeWidth="0.5" />
    {/* Shoulder seam */}
    <path d="M70 160 L90 155" fill="none" stroke="#333" strokeWidth="1" />
    <path d="M175 155 L195 160" fill="none" stroke="#333" strokeWidth="1" />
    {/* Shadow underneath */}
    <ellipse cx="130" cy="310" rx="70" ry="8" fill="#1a1a1a" opacity="0.12" />
  </svg>
);

// ─── COUCH/PILLOW SVG (halftone style, 20+ paths) ──────────────────────────
const CouchSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 400 300" width={width} height={height}>
    {/* Couch back */}
    <path d="M30 80 C30 40, 60 20, 100 20 L300 20 C340 20, 370 40, 370 80 L370 140 L30 140 Z" fill="#2a2a2a" stroke="#333" strokeWidth="1.5" />
    {/* Couch back texture */}
    <path d="M60 50 L60 120" fill="none" stroke="#333" strokeWidth="0.8" />
    <path d="M140 45 L140 120" fill="none" stroke="#333" strokeWidth="0.8" />
    <path d="M260 45 L260 120" fill="none" stroke="#333" strokeWidth="0.8" />
    <path d="M340 50 L340 120" fill="none" stroke="#333" strokeWidth="0.8" />
    {/* Seat */}
    <path d="M20 140 L380 140 L380 210 C380 220, 370 225, 360 225 L40 225 C30 225, 20 220, 20 210 Z" fill="#1e1e1e" stroke="#333" strokeWidth="1.5" />
    {/* Seat cushion divide */}
    <path d="M200 145 L200 220" fill="none" stroke="#333" strokeWidth="1" />
    {/* Left armrest */}
    <path d="M10 90 L30 90 L30 210 L10 210 C5 210, 0 205, 0 200 L0 100 C0 95, 5 90, 10 90 Z" fill="#252525" stroke="#333" strokeWidth="1" />
    {/* Right armrest */}
    <path d="M370 90 L390 90 C395 90, 400 95, 400 100 L400 200 C400 205, 395 210, 390 210 L370 210 Z" fill="#252525" stroke="#333" strokeWidth="1" />
    {/* Legs */}
    <rect x="30" y="225" width="12" height="30" rx="2" fill="#333" />
    <rect x="358" y="225" width="12" height="30" rx="2" fill="#333" />
    <rect x="180" y="225" width="12" height="25" rx="2" fill="#333" />
    {/* Pillow 1 */}
    <ellipse cx="120" cy="105" rx="55" ry="35" fill="#3a3a3a" stroke="#444" strokeWidth="1" />
    <path d="M80 105 C95 95, 145 95, 160 105" fill="none" stroke="#555" strokeWidth="0.8" />
    <path d="M90 100 L90 110" fill="none" stroke="#444" strokeWidth="0.5" />
    <path d="M150 100 L150 110" fill="none" stroke="#444" strokeWidth="0.5" />
    {/* Pillow 2 */}
    <ellipse cx="290" cy="100" rx="50" ry="32" fill="#383838" stroke="#444" strokeWidth="1" transform="rotate(-8, 290, 100)" />
    <path d="M255 98 C270 88, 310 88, 325 98" fill="none" stroke="#555" strokeWidth="0.8" />
    {/* Throw blanket draped */}
    <path d="M160 130 C180 125, 220 120, 250 130 L260 200 C240 210, 180 210, 160 195 Z" fill="#444" opacity="0.6" />
    <path d="M170 140 C190 135, 230 132, 245 140" fill="none" stroke="#555" strokeWidth="0.7" />
    <path d="M165 160 C185 155, 235 152, 252 162" fill="none" stroke="#555" strokeWidth="0.7" />
    {/* Halftone dots */}
    {Array.from({ length: 20 }, (_, i) => {
      const hx = 40 + (i % 5) * 80;
      const hy = 150 + Math.floor(i / 5) * 18;
      return <circle key={i} cx={hx} cy={hy} r={1.5 + (i % 3)} fill="#555" opacity={0.25} />;
    })}
  </svg>
);

// ─── MAGNIFYING GLASS ───────────────────────────────────────────────────────
const MagnifyingGlass: React.FC<{
  x: number; y: number; size: number; frame: number; delay: number;
}> = ({ x, y, size, frame, delay }) => {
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
  const elapsed = frame - triggerFrame;
  if (elapsed < 0) return null;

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
          const op = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
          const w = 15 + random(`sh-w-${i}`) * 35;
          const h = 12 + random(`sh-h-${i}`) * 25;
          const isGreen = random(`sh-c-${i}`) > 0.35;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: isGreen ? ACCENT_GREEN : (random(`sh-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
              transform: `rotate(${rot}deg)`, opacity: op,
              clipPath: `polygon(${random(`p1-${i}`) * 30}% 0%, 100% ${random(`p2-${i}`) * 40}%, ${60 + random(`p3-${i}`) * 40}% 100%, 0% ${60 + random(`p4-${i}`) * 40}%)`,
            }} />
          );
        })}
      </>
    );
  }
  return null;
};

// ─── THREAD ELEMENT: CRACK LINE (S-tier per BIBLE) ──────────────────────────
const ThreadCrack: React.FC<{ frame: number }> = ({ frame }) => {
  const growth = interpolate(frame, [0, 80, 116], [0, 0.3, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (growth < 0.01) return null;

  const jitter = noise2D("crack", frame * 0.02, 0) * 3;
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
        opacity={0.1 + growth * 0.4}
        strokeDasharray={1920}
        strokeDashoffset={1920 * (1 - growth)}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

// S1: "Fear" + "is not" — Man in defensive pose — "FEAR" repeated on green band
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 36;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame);

  // Green band
  const bandP = sp(fl, 2, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
  const bandScaleX = interpolate(bandP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Defensive man entrance
  const manP = sp(fl, 5, FPS, SPRINGS.heavy);
  const manY = interpolate(manP, [0, 1], [80, 0]);
  const manOp = interpolate(manP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const manScale = interpolate(manP, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="FEAR" f={fl} s="g1" fs={300} x={-50} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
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

      {/* Z2 — defensive man */}
      <div style={{
        position: "absolute", left: 240, top: 250,
        transform: pxTransform(2, cam, `translateY(${manY}px) scale(${manScale})`), opacity: manOp,
      }}>
        <DefensiveManSVG width={420} height={600} frame={fl} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="Fear" delay={2} charGap={2} fontSize={100} fontWeight={900}
            fontFamily={inter} color={PRIMARY} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 260 }}>
          <CharStagger text="is not" delay={5} charGap={2} fontSize={72} fontWeight={900}
            fontFamily={inter} color={SUBTLE} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        {/* IMPROVEMENT 1: "FEAR" repeated 3x ON green band (y=810-820, inside band at 780-980) */}
        {["FEAR", "FEAR", "FEAR"].map((word, i) => {
          const positions = [{ x: 150, y: 815 }, { x: 480, y: 810 }, { x: 760, y: 820 }];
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
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.1)" sd="bk1" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// S2: Profile silhouette + green triangle — "your" + "enemy." text ON triangle
const Scene2Speech: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 32;
  const END = 64;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const cam = useCamera(frame);

  const triP = sp(fl, 2, FPS, { stiffness: 150, damping: 18, mass: 0.8 });
  const triScaleX = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Profile slide-in
  const profP = sp(fl, 3, FPS, SPRINGS.heavy);
  const profX = interpolate(profP, [0, 1], [-200, 0]);
  const profOp = interpolate(profP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="ENEMY" f={fl} s="g2" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green speech triangle (points: 0,0 900,200 0,600 => triangle area ~y=450-1050) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <svg width={900} height={800} style={{
          position: "absolute", left: 90, top: 450, transformOrigin: "left center", transform: `scaleX(${triScaleX})`,
        }}>
          <polygon points="0,0 900,200 0,600" fill={ACCENT_GREEN} />
        </svg>
        <BodyFiller x={120} y={600} width={350} opacity={0.4} color={WHITE} />
      </div>

      {/* Z2 — profile silhouette */}
      <div style={{
        position: "absolute", left: -50 + profX, top: 200,
        transform: pxTransform(2, cam), opacity: profOp,
      }}>
        <ProfileSilhouetteSVG width={350} height={500} />
      </div>

      {/* Z3 — IMPROVEMENT 1: text positioned ON the green triangle */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "your" at y=620, inside triangle area (triangle top=450, so y=620 is 170px into triangle) */}
        <div style={{ position: "absolute", left: 400, top: 620, display: "flex" }}>
          <SplitReveal text="y" delay={6} fontSize={64} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} />
          <SplitReveal text="our" delay={7} fontSize={64} fontWeight={900} fontFamily={inter}
            color={HIGHLIGHT_PINK} springConfig={SPRINGS.snappy} />
        </div>
        {/* "enemy." at y=700, still inside triangle */}
        <div style={{ position: "absolute", left: 400, top: 700 }}>
          <CharStagger text="enemy." delay={10} charGap={2} fontSize={42} fontWeight={400}
            fontFamily={inter} color={WHITE} from="bottom" />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="bk2" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// S3: Diagonal beam (SMALLER) + couch/pillow SVG IN FRONT + "COMFORT IS"
const Scene3Impact: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 60;
  const END = 84;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  // IMPROVEMENT 5: exit opacity before S4 starts (S4 starts at frame 80, so fl=20 at that point)
  const exitOp = interpolate(fl, [END - START - 6, END - START], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame);

  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Couch arc entrance
  const couchP = sp(fl, 4, FPS, SPRINGS.elastic);
  const couchX = interpolate(couchP, [0, 1], [200, 0]);
  const couchY = interpolate(couchP, [0, 1], [150, 0]);
  const couchArcY = -0.5 * 200 * Math.sin(couchP * Math.PI);
  const couchScale = interpolate(couchP, [0, 1], [0.5, 1]);
  const couchOp = interpolate(couchP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="COMFORT" f={fl} s="g3" fs={240} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — IMPROVEMENT 2: diagonal beam SMALLER (width=600, height=1200) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", right: -100, top: -50, width: 600, height: 1200,
          backgroundColor: ACCENT_GREEN, transformOrigin: "bottom right", transform: `scale(${beamScale}) rotate(-25deg)`,
        }} />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — IMPROVEMENT 2: couch/pillow SVG IN FRONT of beam (z-index higher) */}
      <div style={{
        position: "absolute", left: 300, top: 400,
        transform: pxTransform(2, cam, `translate(${couchX}px, ${couchY + couchArcY}px) scale(${couchScale})`),
        opacity: couchOp, zIndex: 5,
      }}>
        <CouchSVG width={500} height={380} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1350 }}>
          <SplitReveal text="COMFORT IS" delay={4} fontSize={72} fontWeight={900}
            fontFamily={inter} color={PRIMARY} springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "4px" }} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.06)" sd="bk3" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// S4: Green circle + "Greatest" (pink) + "RISK" (white) text cascade ON circle, magnifying glasses, shatter at fl=36
const Scene4Shatter: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80;
  const END = 128;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [END - START - 6, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const cam = useCamera(frame);

  // Circle entrance
  const circP = sp(fl, 2, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Shatter at fl=36
  const shatterTriggered = fl >= 36;
  const shakeIntensity = shatterTriggered
    ? interpolate(fl, [36, 46], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeIntensity * noise2D("shk", fl * 0.5, 0);
  const shakeY = shakeIntensity * noise2D("shk", 0, fl * 0.5);
  const circPostShatter = shatterTriggered
    ? interpolate(fl, [36, 39], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="RISK" f={fl} s="g4" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green circle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", left: 540 - 250, top: 700, width: 500, height: 500, borderRadius: "50%",
          backgroundColor: ACCENT_GREEN, transform: `scale(${circScale})`, opacity: circOp * circPostShatter,
          boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
        }} />
      </div>

      {/* Z2 — magnifying glasses */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(2, cam) }}>
        <MagnifyingGlass x={80} y={1300} size={180} frame={fl} delay={6} />
        <MagnifyingGlass x={820} y={500} size={150} frame={fl} delay={9} />
      </div>

      {/* Z3 — text cascade ON circle then shatter */}
      <div style={{ position: "absolute", inset: 0 }}>
        {!shatterTriggered && (
          <div style={{ position: "absolute", left: 380, top: 830, textAlign: "center", width: 320 }}>
            {["Greatest", "RISK"].map((word, i) => {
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

        <ShatterFragments frame={fl} triggerFrame={36} centerX={540} centerY={950} radius={250} count={55} />
      </div>

      {/* Chromatic aberration during shatter */}
      {fl >= 36 && fl < 48 && (
        <ChromaticAberration intensity={interpolate(fl, [36, 42, 48], [3, 1.5, 0], { extrapolateRight: "clamp" })}>
          <div />
        </ChromaticAberration>
      )}

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.07)" sd="bk4" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// S5: IMPROVEMENT 3: CENTER-ALIGNED — "Never" + "taking" + "one." + swoosh + "— Take the leap."
const Scene5Resolution: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 120;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const cam = useCamera(frame);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* IMPROVEMENT 3: All text center-aligned */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 340, top: 780, textAlign: "center", width: 400 }}>
          <Typewriter text="Never" delay={2} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
        </div>
        <div style={{ position: "absolute", left: 340, top: 860, textAlign: "center", width: 400 }}>
          <Typewriter text="taking" delay={5} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
        </div>
        <div style={{ position: "absolute", left: 300, top: 940, textAlign: "center", width: 480 }}>
          <SplitReveal text="one." delay={8} fontSize={72} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} style={{ letterSpacing: "-2px" }} />
        </div>

        {/* Underline swoosh — centered */}
        {(() => {
          const swooshP = interpolate(fl, [12, 20], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <svg style={{ position: "absolute", left: 440, top: 1020 }} width={200} height={20}>
              <path d="M0 10 C30 2, 70 18, 100 8 C130 -2, 160 15, 200 10" fill="none"
                stroke={PRIMARY} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - swooshP)} />
            </svg>
          );
        })()}

        {/* Attribution — centered */}
        <div style={{
          position: "absolute", left: 0, top: 1100, width: 1080, textAlign: "center",
          fontFamily: playfair, fontStyle: "italic", fontSize: 28, color: SUBTLE_MID,
          opacity: interpolate(fl, [16, 22], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          — Take the leap.
        </div>
      </div>

      <Dots f={fl} n={6} c="rgba(26,26,26,0.06)" sd="dt5" />
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GSLoop2Fear: React.FC = () => {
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
