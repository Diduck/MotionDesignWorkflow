/**
 * GSLoop1Discipline — "The Difference Is Discipline" (glass-shatter template)
 * Iteration loop 1: Baseline iteration for glass-shatter workflow testing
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
const YELLOW_ACCENT = "#D4C94A";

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
    Discipline is the bridge between goals and accomplishment. It is the ability to control one's feelings and overcome weaknesses. The strongest form of self-respect.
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

// ─── BOXER SVG PLACEHOLDER ──────────────────────────────────────────────────
const BoxersSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const drift = noise2D("box", frame * 0.01, 0) * 2;
  return (
    <div style={{ width, height, filter: "grayscale(100%) contrast(1.1)", transform: `translateX(${drift}px)` }}>
      <svg viewBox="0 0 500 650" width={width} height={height}>
        {/* Left boxer */}
        <ellipse cx="160" cy="60" rx="32" ry="36" fill="#2a2a2a" />
        <path d="M120 100 L110 130 L90 180 L85 260 L100 340 L110 420 L100 530 L120 540 L140 430 L155 350 L170 430 L190 540 L210 530 L195 420 L205 340 L220 260 L210 180 L200 130 L190 100 Z" fill="#1a1a1a" />
        <path d="M110 130 L70 200 L80 210 L120 155" fill="#1a1a1a" />
        <ellipse cx="73" cy="207" rx="12" ry="9" fill="#c4a882" />
        <path d="M190 100 L210 140 L230 130 L240 160" fill="#1a1a1a" />
        <ellipse cx="242" cy="163" rx="12" ry="9" fill="#c4a882" />
        {/* Right boxer */}
        <ellipse cx="350" cy="60" rx="32" ry="36" fill="#2a2a2a" />
        <path d="M310 100 L300 130 L280 180 L275 260 L290 340 L300 420 L290 530 L310 540 L330 430 L345 350 L360 430 L380 540 L400 530 L385 420 L395 340 L410 260 L400 180 L390 130 L380 100 Z" fill="#222222" />
        <path d="M300 130 L280 160 L260 150 L250 180" fill="#222222" />
        <ellipse cx="248" cy="183" rx="12" ry="9" fill="#c4a882" />
        <path d="M380 100 L420 200 L410 210 L370 155" fill="#222222" />
        <ellipse cx="417" cy="207" rx="12" ry="9" fill="#c4a882" />
        {/* VS divider line */}
        <line x1="250" y1="40" x2="250" y2="550" stroke="#888" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.3" />
      </svg>
    </div>
  );
};

// ─── TROPHY SVG (halftone style) ────────────────────────────────────────────
const TrophySVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 300 300" width={width} height={height}>
    {/* Cup body */}
    <path d="M80 60 L80 160 C80 220, 130 250, 150 250 C170 250, 220 220, 220 160 L220 60 Z" fill="#2a2a2a" stroke="#1a1a1a" strokeWidth="2" />
    {/* Left handle */}
    <path d="M80 80 C40 80, 30 140, 80 150" fill="none" stroke="#333" strokeWidth="6" />
    {/* Right handle */}
    <path d="M220 80 C260 80, 270 140, 220 150" fill="none" stroke="#333" strokeWidth="6" />
    {/* Stem */}
    <rect x="138" y="250" width="24" height="25" fill="#333" />
    {/* Base */}
    <rect x="108" y="272" width="84" height="14" rx="4" fill="#2a2a2a" stroke="#444" strokeWidth="1" />
    {/* Star on cup */}
    <polygon points="150,90 158,115 185,115 163,130 172,155 150,140 128,155 137,130 115,115 142,115" fill="#444" opacity="0.5" />
    {/* Halftone dots */}
    {Array.from({ length: 25 }, (_, i) => {
      const hx = 95 + (i % 5) * 24;
      const hy = 80 + Math.floor(i / 5) * 28;
      return <circle key={i} cx={hx} cy={hy} r={2 + (i % 3)} fill="#555" opacity={0.3} />;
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
  // Crack grows from S1 (subtle) to S4 (triggers shatter)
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

  // Boxers entrance
  const bizP = sp(fl, 5, FPS, SPRINGS.heavy);
  const bizY = interpolate(bizP, [0, 1], [80, 0]);
  const bizOp = interpolate(bizP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const bizScale = interpolate(bizP, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="DIFF" f={fl} s="g1" fs={300} x={-50} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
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

      {/* Z2 — boxers */}
      <div style={{
        position: "absolute", left: 190, top: 300,
        transform: pxTransform(2, cam, `translateY(${bizY}px) scale(${bizScale})`), opacity: bizOp,
      }}>
        <BoxersSVG width={500} height={650} frame={fl} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 140 }}>
          <CharStagger text="The" delay={2} charGap={2} fontSize={100} fontWeight={900}
            fontFamily={inter} color={PRIMARY} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 260 }}>
          <CharStagger text="difference" delay={5} charGap={2} fontSize={90} fontWeight={900}
            fontFamily={inter} color={SUBTLE} from="top" springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }} />
        </div>
        {/* Repeated-word pattern on green band */}
        {["Diff", "Diff", "Diff"].map((word, i) => {
          const positions = [{ x: 200, y: 810 }, { x: 500, y: 800 }, { x: 750, y: 820 }];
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
        <Ghost t="WIN" f={fl} s="g2" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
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

      {/* Z2 — profile silhouette */}
      <div style={{
        position: "absolute", left: -50 + profX, top: 200,
        transform: pxTransform(2, cam), opacity: profOp,
      }}>
        <svg width={350} height={500} viewBox="0 0 200 300" style={{ filter: "grayscale(100%) contrast(1.1)" }}>
          <path d="M80 50 C80 20, 130 10, 150 30 L160 45 L155 70 C155 80, 150 90, 140 95 L130 100 L120 98 L110 105 L100 100 L90 80 Z" fill="#2a2a2a" />
          <path d="M100 100 L105 130 L50 155 L30 200 L30 300 L170 300 L170 200 L150 155 L110 130 L120 100" fill="#1a1a1a" />
          <path d="M95 130 L110 160 L125 130" fill="#e0e0e0" opacity="0.5" />
        </svg>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Drop-cap "Winners" — W is black, rest pink */}
        <div style={{ position: "absolute", left: 400, top: 600, display: "flex" }}>
          <SplitReveal text="W" delay={6} fontSize={64} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} />
          <SplitReveal text="inners" delay={7} fontSize={64} fontWeight={900} fontFamily={inter}
            color={HIGHLIGHT_PINK} springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 400, top: 700 }}>
          <CharStagger text="vs losers" delay={10} charGap={2} fontSize={42} fontWeight={400}
            fontFamily={inter} color={SUBTLE_MID} from="bottom" />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="bk2" />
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
  const cam = useCamera(frame);

  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Trophy arc entrance
  const tropP = sp(fl, 4, FPS, SPRINGS.elastic);
  const tropX = interpolate(tropP, [0, 1], [200, 0]);
  const tropY = interpolate(tropP, [0, 1], [150, 0]);
  const tropArcY = -0.5 * 200 * Math.sin(tropP * Math.PI);
  const tropScale = interpolate(tropP, [0, 1], [0.5, 1]);
  const tropOp = interpolate(tropP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="TALENT" f={fl} s="g3" fs={280} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — diagonal beam */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div style={{
          position: "absolute", right: -200, top: -100, width: 900, height: 1400,
          backgroundColor: ACCENT_GREEN, transformOrigin: "bottom right", transform: `scale(${beamScale}) rotate(-25deg)`,
        }} />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — trophy */}
      <div style={{
        position: "absolute", left: 500, top: 350,
        transform: pxTransform(2, cam, `translate(${tropX}px, ${tropY + tropArcY}px) scale(${tropScale})`),
        opacity: tropOp,
      }}>
        <TrophySVG width={450} height={450} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1350 }}>
          <SplitReveal text="NOT TALENT" delay={4} fontSize={72} fontWeight={900}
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
        <Ghost t="END" f={fl} s="g4" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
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
            {["It's", "DISCIPLINE"].map((word, i) => {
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
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 780 }}>
          <Typewriter text="Every" delay={2} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 860 }}>
          <Typewriter text="single" delay={5} fontSize={42} fontWeight={400} fontFamily={inter} color={SUBTLE_MID} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 940 }}>
          <SplitReveal text="day." delay={8} fontSize={72} fontWeight={900} fontFamily={inter}
            color={PRIMARY} springConfig={SPRINGS.snappy} style={{ letterSpacing: "-2px" }} />
        </div>

        {/* Underline swoosh */}
        {(() => {
          const swooshP = interpolate(fl, [12, 20], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <svg style={{ position: "absolute", left: 180, top: 1020 }} width={200} height={20}>
              <path d="M0 10 C30 2, 70 18, 100 8 C130 -2, 160 15, 200 10" fill="none"
                stroke={PRIMARY} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - swooshP)} />
            </svg>
          );
        })()}

        <div style={{
          position: "absolute", left: 180, top: 1100, fontFamily: playfair, fontStyle: "italic",
          fontSize: 28, color: SUBTLE_MID,
          opacity: interpolate(fl, [16, 22], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          — Stay relentless.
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
export const GSLoop1Discipline: React.FC = () => {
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
