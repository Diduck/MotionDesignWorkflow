/**
 * GSLoop3Money — "Choose Your Struggle" (glass-shatter template)
 * Iteration loop 3: Money theme — "Money doesn't buy happiness. Poverty doesn't either. Choose your struggle wisely."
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

// ─── CAMERA (unique seeds per scene via prefix) ─────────────────────────────
const useCamera = (frame: number, prefix = "cam") => ({
  wX: noise2D(`${prefix}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${prefix}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${prefix}R`, frame * 0.008, 0.2) * 0.35,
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
    The pursuit of wealth is not inherently wrong. What matters is the intention behind the chase and the price you are willing to pay in return for it.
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

// ─── MONEY STACK SVG (halftone style, 20+ paths) ────────────────────────────
const MoneyStackSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const drift = noise2D("money", frame * 0.01, 0) * 2;
  return (
    <div style={{ width, height, filter: "grayscale(100%) contrast(1.1)", transform: `translateX(${drift}px)` }}>
      <svg viewBox="0 0 500 600" width={width} height={height}>
        {/* Bottom bill stack */}
        <rect x="80" y="400" width="340" height="60" rx="4" fill="#3a3a3a" opacity="0.5" />
        <rect x="90" y="380" width="340" height="60" rx="4" fill="#4a4a4a" opacity="0.6" />
        <rect x="100" y="360" width="340" height="60" rx="4" fill="#555" opacity="0.7" />
        {/* Main bill */}
        <rect x="70" y="280" width="360" height="160" rx="6" fill="#2a2a2a" stroke="#444" strokeWidth="2" />
        {/* Dollar sign circle */}
        <circle cx="250" cy="360" r="50" fill="none" stroke="#555" strokeWidth="3" />
        <text x="250" y="375" textAnchor="middle" fontSize="48" fontWeight="900" fill="#555" fontFamily="Inter, sans-serif">$</text>
        {/* Corner marks */}
        <rect x="90" y="300" width="30" height="20" rx="2" fill="#444" opacity="0.6" />
        <rect x="380" y="300" width="30" height="20" rx="2" fill="#444" opacity="0.6" />
        <rect x="90" y="400" width="30" height="20" rx="2" fill="#444" opacity="0.6" />
        <rect x="380" y="400" width="30" height="20" rx="2" fill="#444" opacity="0.6" />
        {/* Decorative lines on bill */}
        <line x1="130" y1="320" x2="200" y2="320" stroke="#555" strokeWidth="1" opacity="0.5" />
        <line x1="300" y1="320" x2="370" y2="320" stroke="#555" strokeWidth="1" opacity="0.5" />
        <line x1="130" y1="410" x2="200" y2="410" stroke="#555" strokeWidth="1" opacity="0.5" />
        <line x1="300" y1="410" x2="370" y2="410" stroke="#555" strokeWidth="1" opacity="0.5" />
        {/* Coins */}
        <ellipse cx="160" cy="220" rx="40" ry="15" fill="#3a3a3a" stroke="#555" strokeWidth="1.5" />
        <ellipse cx="160" cy="210" rx="40" ry="15" fill="#4a4a4a" stroke="#555" strokeWidth="1.5" />
        <ellipse cx="340" cy="240" rx="35" ry="12" fill="#3a3a3a" stroke="#555" strokeWidth="1.5" />
        <ellipse cx="340" cy="230" rx="35" ry="12" fill="#4a4a4a" stroke="#555" strokeWidth="1.5" />
        {/* Halftone dots */}
        {Array.from({ length: 20 }, (_, i) => {
          const hx = 100 + (i % 5) * 75;
          const hy = 300 + Math.floor(i / 5) * 35;
          return <circle key={i} cx={hx} cy={hy} r={1.5 + (i % 3)} fill="#666" opacity={0.25} />;
        })}
        {/* Flying bills above */}
        <path d="M180 130 L220 120 L230 160 L190 170 Z" fill="#3a3a3a" opacity="0.4" transform="rotate(-15, 205, 145)" />
        <path d="M300 100 L345 95 L350 135 L305 140 Z" fill="#4a4a4a" opacity="0.35" transform="rotate(10, 322, 117)" />
      </svg>
    </div>
  );
};

// ─── SMILE MASK SVG (15+ paths) ─────────────────────────────────────────────
const SmileMaskSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 300 400" width={width} height={height} style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Face outline */}
    <ellipse cx="150" cy="170" rx="110" ry="130" fill="#e8e8e8" stroke="#333" strokeWidth="2" />
    {/* Left eye */}
    <ellipse cx="110" cy="140" rx="18" ry="12" fill="#2a2a2a" />
    <ellipse cx="112" cy="138" rx="6" ry="5" fill="#555" opacity="0.4" />
    {/* Right eye */}
    <ellipse cx="190" cy="140" rx="18" ry="12" fill="#2a2a2a" />
    <ellipse cx="192" cy="138" rx="6" ry="5" fill="#555" opacity="0.4" />
    {/* Smile */}
    <path d="M100 200 C120 250, 180 250, 200 200" fill="none" stroke="#2a2a2a" strokeWidth="4" strokeLinecap="round" />
    {/* Cheeks */}
    <circle cx="85" cy="195" r="15" fill="#ddd" opacity="0.5" />
    <circle cx="215" cy="195" r="15" fill="#ddd" opacity="0.5" />
    {/* Nose */}
    <path d="M145 155 L150 175 L155 155" fill="none" stroke="#444" strokeWidth="2" />
    {/* Mask string lines */}
    <line x1="40" y1="170" x2="80" y2="170" stroke="#444" strokeWidth="1.5" />
    <line x1="220" y1="170" x2="260" y2="170" stroke="#444" strokeWidth="1.5" />
    {/* Crack across mask — metaphor */}
    <path d="M90 100 L100 130 L95 160 L105 190 L100 220" fill="none" stroke="#333" strokeWidth="1" opacity="0.6" />
    {/* Eyebrows */}
    <path d="M90 120 C100 110, 120 112, 130 118" fill="none" stroke="#333" strokeWidth="2.5" />
    <path d="M170 118 C180 112, 200 110, 210 120" fill="none" stroke="#333" strokeWidth="2.5" />
    {/* Forehead wrinkle */}
    <path d="M110 95 C130 90, 170 90, 190 95" fill="none" stroke="#bbb" strokeWidth="1" opacity="0.5" />
  </svg>
);

// ─── BROKEN PIGGY BANK SVG (15+ paths) ──────────────────────────────────────
const BrokenPiggySVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 400 400" width={width} height={height} style={{ filter: "grayscale(100%) contrast(1.1)" }}>
    {/* Body */}
    <ellipse cx="200" cy="220" rx="130" ry="100" fill="#3a3a3a" stroke="#555" strokeWidth="2" />
    {/* Head */}
    <ellipse cx="100" cy="190" rx="50" ry="45" fill="#3a3a3a" stroke="#555" strokeWidth="2" />
    {/* Snout */}
    <ellipse cx="60" cy="200" rx="22" ry="15" fill="#4a4a4a" stroke="#555" strokeWidth="1.5" />
    <circle cx="54" cy="196" r="3" fill="#666" />
    <circle cx="66" cy="196" r="3" fill="#666" />
    {/* Eye */}
    <circle cx="95" cy="175" r="8" fill="#222" />
    <circle cx="97" cy="173" r="3" fill="#555" opacity="0.5" />
    {/* Ear */}
    <path d="M85 150 L75 120 L100 140" fill="#4a4a4a" stroke="#555" strokeWidth="1.5" />
    {/* Legs */}
    <rect x="140" y="300" width="25" height="45" rx="4" fill="#333" />
    <rect x="200" y="305" width="25" height="40" rx="4" fill="#333" />
    <rect x="260" y="300" width="25" height="45" rx="4" fill="#333" />
    {/* Coin slot */}
    <rect x="175" y="130" width="50" height="8" rx="4" fill="#222" />
    {/* CRACK — broken! */}
    <path d="M230 160 L240 200 L225 220 L250 260 L235 290" fill="none" stroke="#888" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M240 200 L265 210" fill="none" stroke="#888" strokeWidth="1.5" />
    <path d="M225 220 L210 235" fill="none" stroke="#888" strokeWidth="1.5" />
    {/* Tail */}
    <path d="M330 200 C345 185, 350 210, 340 220" fill="none" stroke="#555" strokeWidth="2" />
    {/* Scattered coins */}
    <ellipse cx="300" cy="340" rx="15" ry="6" fill="#555" opacity="0.5" />
    <ellipse cx="330" cy="350" rx="12" ry="5" fill="#555" opacity="0.4" />
    <ellipse cx="280" cy="355" rx="10" ry="4" fill="#555" opacity="0.3" />
    {/* Halftone dots */}
    {Array.from({ length: 15 }, (_, i) => {
      const hx = 130 + (i % 5) * 30;
      const hy = 180 + Math.floor(i / 5) * 30;
      return <circle key={i} cx={hx} cy={hy} r={1 + (i % 3)} fill="#666" opacity={0.2} />;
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

  // Crack phase (3 frames)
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

  // Explode + clear: fragments must reach opacity:0 at least 4 frames before S5 start (f120)
  // S4 shatter triggers at fl=36 => global frame 80+36=116, so fragments at global 116+3=119 start exploding
  // Need opacity:0 by frame 116 at latest (4f before S5 start at 120)
  // elapsed=3 is explode start, fragments fade over ~28 frames but clamp opacity to 0 early
  if (elapsed < 35) {
    const explodeT = (elapsed - 3) / 32;
    return (
      <>
        {Array.from({ length: count }, (_, i) => {
          const angle = random(`m3-a-${i}`) * Math.PI * 2;
          const speed = 400 + random(`m3-sp-${i}`) * 800;
          const rotSpeed = (random(`m3-r-${i}`) - 0.5) * 720;
          const gravity = 400;
          const t = explodeT;
          const x = centerX + Math.cos(angle) * speed * t;
          const y = centerY + Math.sin(angle) * speed * t + gravity * t * t;
          const rot = rotSpeed * t;
          // Fragments reach opacity:0 well before S5
          const op = interpolate(t, [0, 0.4, 0.7], [1, 0.5, 0], { extrapolateRight: "clamp" });
          const w = 15 + random(`m3-w-${i}`) * 35;
          const h = 12 + random(`m3-h-${i}`) * 25;
          const isGreen = random(`m3-c-${i}`) > 0.35;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: isGreen ? ACCENT_GREEN : (random(`m3-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
              transform: `rotate(${rot}deg)`, opacity: op,
              clipPath: `polygon(${random(`m3p1-${i}`) * 30}% 0%, 100% ${random(`m3p2-${i}`) * 40}%, ${60 + random(`m3p3-${i}`) * 40}% 100%, 0% ${60 + random(`m3p4-${i}`) * 40}%)`,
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

  const jitter = noise2D("m3crack", frame * 0.02, 0) * 3;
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

  const cam = useCamera(frame, "c1");

  // Green band
  const bandP = sp(fl, 2, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
  const bandScaleX = interpolate(bandP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Money stack entrance
  const moneyP = sp(fl, 5, FPS, SPRINGS.heavy);
  const moneyY = interpolate(moneyP, [0, 1], [80, 0]);
  const moneyOp = interpolate(moneyP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const moneyScale = interpolate(moneyP, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="CASH" f={fl} s="m3g1" fs={300} x={-50} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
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

      {/* Z2 — money stack */}
      <div style={{
        position: "absolute", left: 190, top: 300,
        transform: pxTransform(2, cam, `translateY(${moneyY}px) scale(${moneyScale})`), opacity: moneyOp,
      }}>
        <MoneyStackSVG width={500} height={600} frame={fl} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Money" headline */}
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="Money" delay={2} charGap={2} fontSize={110} fontWeight={900}
            fontFamily={inter} color={PRIMARY} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        {/* "doesn't" sub-headline */}
        <div style={{ position: "absolute", left: 180, top: 270 }}>
          <CharStagger text="doesn't" delay={5} charGap={2} fontSize={72} fontWeight={700}
            fontFamily={inter} color={SUBTLE} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-1px" }} />
        </div>
        {/* Repeated-word pattern on green band — text Y INSIDE band (780-980) */}
        {["Money", "Money", "Money"].map((word, i) => {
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
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.1)" sd="m3bk1" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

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
  const cam = useCamera(frame, "c2");

  const triP = sp(fl, 2, FPS, { stiffness: 150, damping: 18, mass: 0.8 });
  const triScaleX = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Mask slide-in
  const maskP = sp(fl, 3, FPS, SPRINGS.heavy);
  const maskX = interpolate(maskP, [0, 1], [-200, 0]);
  const maskOp = interpolate(maskP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="JOY" f={fl} s="m3g2" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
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

      {/* Z2 — smile mask */}
      <div style={{
        position: "absolute", left: 50 + maskX, top: 200,
        transform: pxTransform(2, cam), opacity: maskOp,
      }}>
        <SmileMaskSVG width={350} height={450} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Drop-cap "buy" — b is black, rest pink. Text ON triangle (y=620 is inside triangle y=450-1050) */}
        <div style={{ position: "absolute", left: 420, top: 620, display: "flex" }}>
          <SplitReveal text="b" delay={6} fontSize={64} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} />
          <SplitReveal text="uy" delay={7} fontSize={64} fontWeight={900} fontFamily={inter}
            color={HIGHLIGHT_PINK} springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 400, top: 700 }}>
          <CharStagger text="happiness." delay={10} charGap={2} fontSize={52} fontWeight={700}
            fontFamily={inter} color={WHITE} from="bottom" />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="m3bk2" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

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
  const cam = useCamera(frame, "c3");

  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Piggy bank arc entrance
  const pigP = sp(fl, 4, FPS, SPRINGS.elastic);
  const pigX = interpolate(pigP, [0, 1], [200, 0]);
  const pigY = interpolate(pigP, [0, 1], [150, 0]);
  const pigArcY = -0.5 * 200 * Math.sin(pigP * Math.PI);
  const pigScale = interpolate(pigP, [0, 1], [0.5, 1]);
  const pigOp = interpolate(pigP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="BROKE" f={fl} s="m3g3" fs={280} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — diagonal beam (opacity 0.8, max 600x1200) */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", right: -200, top: -100, width: 600, height: 1200,
          backgroundColor: ACCENT_GREEN, opacity: 0.8,
          transformOrigin: "bottom right", transform: `scale(${beamScale}) rotate(-25deg)`,
        }} />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — broken piggy bank */}
      <div style={{
        position: "absolute", left: 480, top: 350,
        transform: pxTransform(2, cam, `translate(${pigX}px, ${pigY + pigArcY}px) scale(${pigScale})`),
        opacity: pigOp,
      }}>
        <BrokenPiggySVG width={450} height={450} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1300 }}>
          <SplitReveal text="POVERTY" delay={4} fontSize={90} fontWeight={900}
            fontFamily={inter} color={PRIMARY} springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "2px" }} />
        </div>
        <div style={{ position: "absolute", left: 100, top: 1420 }}>
          <CharStagger text="DOESN'T EITHER" delay={8} charGap={1} fontSize={52} fontWeight={700}
            fontFamily={inter} color={SUBTLE} from="bottom" />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.06)" sd="m3bk3" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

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
  const cam = useCamera(frame, "c4");

  // Circle entrance
  const circP = sp(fl, 2, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Shatter at fl=36 (global frame 116)
  const shatterTriggered = fl >= 36;
  const shakeIntensity = shatterTriggered
    ? interpolate(fl, [36, 46], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeIntensity * noise2D("m3shk", fl * 0.5, 0);
  const shakeY = shakeIntensity * noise2D("m3shk", 0, fl * 0.5);
  const circPostShatter = shatterTriggered
    ? interpolate(fl, [36, 39], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="PICK" f={fl} s="m3g4" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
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

      {/* Z3 — text on circle then shatter */}
      <div style={{ position: "absolute", inset: 0 }}>
        {!shatterTriggered && (
          <div style={{ position: "absolute", left: 380, top: 830, textAlign: "center", width: 320 }}>
            {["Choose", "YOUR"].map((word, i) => {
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
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.07)" sd="m3bk4" />
      </div>
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene5Resolution: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 120;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const cam = useCamera(frame, "c5");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* CENTER-ALIGNED layout — no shapes, clean */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 16 }}>
            <Typewriter text="struggle" delay={2} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <SplitReveal text="wisely." delay={6} fontSize={72} fontWeight={900} fontFamily={inter}
              color={PRIMARY} springConfig={SPRINGS.snappy} style={{ letterSpacing: "-2px" }} />
          </div>

          {/* Underline swoosh */}
          {(() => {
            const swooshP = interpolate(fl, [10, 18], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <svg width={200} height={20} style={{ marginTop: 8 }}>
                <path d="M0 10 C30 2, 70 18, 100 8 C130 -2, 160 15, 200 10" fill="none"
                  stroke={PRIMARY} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - swooshP)} />
              </svg>
            );
          })()}

          <div style={{
            fontFamily: playfair, fontStyle: "italic", fontSize: 28, color: SUBTLE_MID, marginTop: 24,
            opacity: interpolate(fl, [14, 20], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            — Make it count.
          </div>
        </div>
      </div>

      <Dots f={fl} n={6} c="rgba(26,26,26,0.06)" sd="m3dt5" />
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const GSLoop3Money: React.FC = () => {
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
