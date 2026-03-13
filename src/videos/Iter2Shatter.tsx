/**
 * Iter2Shatter — Your Reputation Is Built By Actions (glass-shatter template)
 * Iteration 2: Applying BIBLE improvements from iteration 1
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
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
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

// ─── REGISTRATION MARKS (editorial signature element) ───────────────────────
const RegistrationMarks: React.FC = () => (
  <>
    {/* Top-left */}
    <div style={{ position: "absolute", left: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    {/* Top-right */}
    <div style={{ position: "absolute", right: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    {/* Bottom-left */}
    <div style={{ position: "absolute", left: 40, bottom: 40 }}>
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginBottom: 4 }} />
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
    </div>
  </>
);

// ─── EDITORIAL BODY FILLER (signature element) ─────────────────────────────
const BodyFiller: React.FC<{
  x: number; y: number; width: number; opacity: number; color?: string;
}> = ({ x, y, width, opacity, color = SUBTLE_MID }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      fontFamily: playfair,
      fontSize: 16,
      fontStyle: "italic",
      color,
      opacity,
      lineHeight: 1.5,
      letterSpacing: "0.01em",
    }}
  >
    A businessman is an individual engaged in commercial industrial, or professional activities with the aim of generating profit. Successful businessmen possess strong leadership strategy.
  </div>
);

// ─── PENDULUM LINES (editorial signature) ───────────────────────────────────
const PendulumLines: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const yOff = interpolate(p, [0, 1], [-100, 0]);
  const swing = Math.sin(frame * 0.04) * 3;

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: "15%",
          top: 0,
          width: 1,
          height: 180 + yOff,
          backgroundColor: PRIMARY,
          opacity: 0.15,
          transform: `rotate(${swing}deg)`,
          transformOrigin: "top center",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: -5,
            left: -4,
            width: 9,
            height: 9,
            borderRadius: "50%",
            backgroundColor: PRIMARY,
            opacity: 0.4,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          right: "15%",
          top: 0,
          width: 1,
          height: 150 + yOff,
          backgroundColor: PRIMARY,
          opacity: 0.12,
          transform: `rotate(${-swing * 0.7}deg)`,
          transformOrigin: "top center",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: -5,
            left: -4,
            width: 9,
            height: 9,
            borderRadius: "50%",
            backgroundColor: PRIMARY,
            opacity: 0.35,
          }}
        />
      </div>
    </>
  );
};

// ─── BUSINESSMAN SVG (high-detail silhouette) ───────────────────────────────
const BusinessmanSVG: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const drift = noise2D("biz", frame * 0.01, 0) * 2;

  return (
    <div
      style={{
        width,
        height,
        filter: "grayscale(100%) contrast(1.1)",
        transform: `translateX(${drift}px)`,
      }}
    >
      <svg viewBox="0 0 400 700" width={width} height={height}>
        {/* Head */}
        <ellipse cx="200" cy="55" rx="38" ry="42" fill="#2a2a2a" />
        {/* Neck */}
        <rect x="188" y="93" width="24" height="18" fill="#3a3a3a" />
        {/* Shoulders + torso — detailed suit */}
        <path
          d="M120 115 C120 105, 155 95, 188 97 L188 111 L200 130 L212 111 L212 97 C245 95, 280 105, 280 115
           L290 180 L300 260 L295 340 L285 420 L280 500 L270 580 L240 580 L235 490 L220 400 L210 580 L190 580
           L180 400 L165 490 L160 580 L130 580 L120 500 L115 420 L105 340 L100 260 L110 180 Z"
          fill="#1a1a1a"
        />
        {/* Suit lapels */}
        <path d="M175 115 L200 175 L225 115" fill="none" stroke="#3a3a3a" strokeWidth="2" />
        {/* Shirt collar */}
        <path d="M185 105 L200 125 L215 105" fill="#e8e8e8" stroke="#d0d0d0" strokeWidth="0.5" />
        {/* Tie */}
        <path d="M197 125 L200 210 L203 125" fill="#2a2a2a" stroke="#444" strokeWidth="0.5" />
        {/* Belt */}
        <rect x="155" y="290" width="90" height="8" rx="2" fill="#333" />
        <rect x="195" y="288" width="10" height="12" rx="1" fill="#555" />
        {/* Arm left */}
        <path
          d="M120 115 L95 200 L85 300 L100 310 L110 220 L125 180"
          fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1"
        />
        {/* Arm right — crossed */}
        <path
          d="M280 115 L305 200 L295 280 L265 290 L270 210 L275 180"
          fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1"
        />
        {/* Hand left */}
        <ellipse cx="88" cy="308" rx="14" ry="10" fill="#c4a882" />
        {/* Hand right */}
        <ellipse cx="262" cy="288" rx="14" ry="10" fill="#c4a882" />
        {/* Shoes */}
        <path d="M130 575 L120 595 L150 600 L165 590 L160 578" fill="#111" />
        <path d="M240 575 L235 590 L250 600 L280 595 L270 578" fill="#111" />
        {/* Shoe soles */}
        <path d="M120 595 L150 600" fill="none" stroke="#333" strokeWidth="2" />
        <path d="M250 600 L280 595" fill="none" stroke="#333" strokeWidth="2" />
        {/* Pocket squares */}
        <rect x="245" y="150" width="15" height="12" rx="2" fill="#e0e0e0" opacity="0.6" />
        {/* Buttons */}
        <circle cx="200" cy="180" r="3" fill="#444" />
        <circle cx="200" cy="210" r="3" fill="#444" />
        <circle cx="200" cy="240" r="3" fill="#444" />
      </svg>
    </div>
  );
};

// ─── MEGAPHONE SVG (halftone style) ─────────────────────────────────────────
const MegaphoneSVG: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <svg viewBox="0 0 400 300" width={width} height={height}>
    {/* Main cone */}
    <path
      d="M80 120 L280 50 L280 250 L80 180 Z"
      fill="#2a2a2a"
      stroke="#1a1a1a"
      strokeWidth="2"
    />
    {/* Bell end */}
    <ellipse cx="285" cy="150" rx="30" ry="105" fill="#333" stroke="#1a1a1a" strokeWidth="2" />
    {/* Handle grip */}
    <rect x="40" y="125" width="45" height="50" rx="8" fill="#3a3a3a" stroke="#1a1a1a" strokeWidth="1.5" />
    {/* Sound waves */}
    <path d="M320 100 C340 120, 340 180, 320 200" fill="none" stroke={YELLOW_ACCENT} strokeWidth="3" opacity="0.7" />
    <path d="M335 80 C365 110, 365 190, 335 220" fill="none" stroke={YELLOW_ACCENT} strokeWidth="2.5" opacity="0.5" />
    <path d="M350 60 C390 100, 390 200, 350 240" fill="none" stroke={YELLOW_ACCENT} strokeWidth="2" opacity="0.3" />
    {/* Halftone dots pattern on cone */}
    {Array.from({ length: 30 }, (_, i) => {
      const x = 100 + (i % 6) * 28;
      const y = 100 + Math.floor(i / 6) * 20;
      const r = 2 + Math.random() * 3;
      return <circle key={i} cx={x} cy={y} r={r} fill="#555" opacity={0.4} />;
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
    <div
      style={{
        position: "absolute",
        left: x + oX,
        top: y + oY,
        transform: `scale(${scale})`,
        opacity: op,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100">
        {/* Glass circle */}
        <circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" />
        <circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" />
        {/* Handle */}
        <line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" />
        {/* Reflection */}
        <path d="M25 28 C28 22, 35 20, 38 22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// ─── SHATTER FRAGMENTS ──────────────────────────────────────────────────────
const ShatterFragments: React.FC<{
  frame: number;
  triggerFrame: number;
  centerX: number;
  centerY: number;
  radius: number;
  count?: number;
}> = ({ frame, triggerFrame, centerX, centerY, radius, count = 50 }) => {
  const elapsed = frame - triggerFrame;
  if (elapsed < 0) return null;

  // Crack phase (0-3 frames)
  if (elapsed < 3) {
    const crackP = elapsed / 3;
    return (
      <svg
        style={{ position: "absolute", left: centerX - radius, top: centerY - radius }}
        width={radius * 2}
        height={radius * 2}
        viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          const len = radius * crackP;
          return (
            <line
              key={i}
              x1={radius}
              y1={radius}
              x2={radius + Math.cos(angle) * len}
              y2={radius + Math.sin(angle) * len}
              stroke={WHITE}
              strokeWidth={1.5}
              opacity={0.9}
            />
          );
        })}
      </svg>
    );
  }

  // Explode phase (3-13 frames) — persist ≥ 30 frames per BIBLE
  if (elapsed < 35) {
    const explodeT = (elapsed - 3) / 32;
    return (
      <>
        {Array.from({ length: count }, (_, i) => {
          const angle = random(`sh-a-${i}`) * Math.PI * 2;
          const speed = 200 + random(`sh-sp-${i}`) * 600;
          const rotSpeed = (random(`sh-r-${i}`) - 0.5) * 720;
          const gravity = 200;
          const t = explodeT;

          const x = centerX + Math.cos(angle) * speed * t;
          const y = centerY + Math.sin(angle) * speed * t + gravity * t * t;
          const rot = rotSpeed * t;
          const op = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });

          // Fragment shape
          const w = 8 + random(`sh-w-${i}`) * 25;
          const h = 6 + random(`sh-h-${i}`) * 20;
          const isGreen = random(`sh-c-${i}`) > 0.35;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - w / 2,
                top: y - h / 2,
                width: w,
                height: h,
                backgroundColor: isGreen ? ACCENT_GREEN : (random(`sh-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
                transform: `rotate(${rot}deg)`,
                opacity: op,
                clipPath: `polygon(${random(`p1-${i}`) * 30}% 0%, 100% ${random(`p2-${i}`) * 40}%, ${60 + random(`p3-${i}`) * 40}% 100%, 0% ${60 + random(`p4-${i}`) * 40}%)`,
              }}
            />
          );
        })}
      </>
    );
  }

  return null;
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame);

  // Green band entrance
  const bandP = sp(fl, 2, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
  const bandScaleX = interpolate(bandP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Businessman entrance
  const bizP = sp(fl, 5, FPS, SPRINGS.heavy);
  const bizY = interpolate(bizP, [0, 1], [80, 0]);
  const bizOp = interpolate(bizP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const bizScale = interpolate(bizP, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost + bg glow */}
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="BUILT" f={fl} s="g1" fs={300} x={-50} y={350} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — green band + pendulums */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        {/* Green horizontal band */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 780,
            width: 1080,
            height: 200,
            backgroundColor: ACCENT_GREEN,
            transformOrigin: "left center",
            transform: `scaleX(${bandScaleX})`,
          }}
        />
        <PendulumLines frame={fl} delay={6} />
        {/* Body filler text blocks — editorial signature */}
        <BodyFiller x={580} y={380} width={380} opacity={0.35} />
        <BodyFiller x={60} y={1500} width={420} opacity={0.3} />
      </div>

      {/* Z2 — businessman photo (grayscale) */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 320,
          transform: pxTransform(2, cam, `translateY(${bizY}px) scale(${bizScale})`),
          opacity: bizOp,
        }}
      >
        <BusinessmanSVG width={500} height={700} frame={fl} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "Your reputation" headline */}
        <div style={{ position: "absolute", left: 100, top: 120 }}>
          <CharStagger
            text="Your"
            delay={3}
            charGap={2}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={PRIMARY}
            from="top"
            springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }}
          />
        </div>
        <div style={{ position: "absolute", left: 100, top: 200 }}>
          <CharStagger
            text="reputation"
            delay={5}
            charGap={2}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={SUBTLE}
            from="top"
            springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }}
          />
        </div>

        {/* "Built" on green band — pink */}
        <div style={{ position: "absolute", left: 100, top: 810 }}>
          <SplitReveal
            text="Built"
            delay={10}
            fontSize={64}
            fontWeight={900}
            fontFamily={inter}
            color={HIGHLIGHT_PINK}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "by actions" below band */}
        <div style={{ position: "absolute", left: 100, top: 1020 }}>
          <CharStagger
            text="by actions."
            delay={14}
            charGap={2}
            fontSize={52}
            fontWeight={400}
            fontFamily={inter}
            color={SUBTLE_MID}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.1)" sd="bk1" />
      </div>

      {/* Registration marks */}
      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene2Speech: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 80;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame);

  // Green triangle
  const triP = sp(fl, 2, FPS, { stiffness: 150, damping: 18, mass: 0.8 });
  const triScaleX = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="SPEAK" f={fl} s="g2" fs={280} x={30} y={400} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green speech triangle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <svg
          width={900}
          height={800}
          style={{
            position: "absolute",
            left: 90,
            top: 450,
            transformOrigin: "left center",
            transform: `scaleX(${triScaleX})`,
          }}
        >
          <polygon
            points="0,0 900,200 0,600"
            fill={ACCENT_GREEN}
          />
        </svg>
        <BodyFiller x={120} y={600} width={350} opacity={0.4} color={WHITE} />
      </div>

      {/* Z2 — profile silhouette (left side) */}
      <div
        style={{
          position: "absolute",
          left: -50,
          top: 200,
          transform: pxTransform(2, cam),
          opacity: interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <svg width={350} height={500} viewBox="0 0 200 300">
          {/* Profile head facing right */}
          <path
            d="M80 50 C80 20, 130 10, 150 30 L160 45 L155 70 C155 80, 150 90, 140 95 L130 100 L120 98 L110 105 L100 100 L90 80 Z"
            fill="#2a2a2a"
          />
          {/* Neck and shoulders */}
          <path
            d="M100 100 L105 130 L50 155 L30 200 L30 300 L170 300 L170 200 L150 155 L110 130 L120 100"
            fill="#1a1a1a"
          />
          {/* Suit collar */}
          <path d="M95 130 L110 160 L125 130" fill="#e0e0e0" opacity="0.5" />
          {/* Tie */}
          <path d="M108 155 L110 220 L112 155" fill="#2a2a2a" stroke="#444" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 140, top: 1300 }}>
          <SplitReveal
            text="Actions"
            delay={6}
            fontSize={64}
            fontWeight={900}
            fontFamily={inter}
            color={HIGHLIGHT_PINK}
            springConfig={SPRINGS.snappy}
          />
        </div>
        <div style={{ position: "absolute", left: 140, top: 1400 }}>
          <CharStagger
            text="speak louder"
            delay={10}
            charGap={2}
            fontSize={42}
            fontWeight={400}
            fontFamily={inter}
            color={SUBTLE_MID}
            from="bottom"
          />
        </div>
        <div style={{ position: "absolute", left: 140, top: 1470 }}>
          <CharStagger
            text="than words"
            delay={14}
            charGap={2}
            fontSize={42}
            fontWeight={700}
            fontFamily={inter}
            color={PRIMARY}
            from="bottom"
          />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxTransform(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(26,26,26,0.08)" sd="bk2" />
      </div>

      <RegistrationMarks />
    </AbsoluteFill>
  );
};

const Scene3Megaphone: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 76;
  const END = 112;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame);

  // Diagonal beam
  const beamP = sp(fl, 1, FPS, { stiffness: 180, damping: 16, mass: 0.7 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1], { extrapolateRight: "clamp" });

  // Megaphone arc entrance
  const megP = sp(fl, 4, FPS, SPRINGS.elastic);
  const megX = interpolate(megP, [0, 1], [200, 0]);
  const megY = interpolate(megP, [0, 1], [200, 0]);
  const megRot = interpolate(megP, [0, 1], [30, 0]);
  const megScale = interpolate(megP, [0, 1], [0.5, 1]);
  const megOp = interpolate(megP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="LOUD" f={fl} s="g3" fs={320} x={-60} y={400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — green diagonal beam */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div
          style={{
            position: "absolute",
            right: -200,
            top: -100,
            width: 900,
            height: 1400,
            backgroundColor: ACCENT_GREEN,
            transformOrigin: "bottom right",
            transform: `scale(${beamScale}) rotate(-25deg)`,
          }}
        />
        <BodyFiller x={80} y={120} width={400} opacity={0.3} />
        <BodyFiller x={80} y={1600} width={400} opacity={0.25} />
      </div>

      {/* Z2 — megaphone */}
      <div
        style={{
          position: "absolute",
          right: 80,
          bottom: 400,
          transform: pxTransform(2, cam, `translate(${megX}px, ${megY}px) rotate(${megRot}deg) scale(${megScale})`),
          opacity: megOp,
        }}
      >
        <MegaphoneSVG width={450} height={340} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 1300 }}>
          <SplitReveal
            text="LOUDER"
            delay={8}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }}
          />
        </div>
        <div style={{ position: "absolute", left: 100, top: 1400 }}>
          <CharStagger
            text="than silence"
            delay={12}
            charGap={2}
            fontSize={42}
            fontWeight={400}
            fontFamily={inter}
            color={SUBTLE_MID}
            from="bottom"
          />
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
  const START = 108;
  const END = 168;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 6, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);

  const cam = useCamera(frame);

  // Green circle entrance
  const circP = sp(fl, 2, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Shatter trigger at fl=40
  const shatterTriggered = fl >= 40;
  const shakeIntensity = shatterTriggered
    ? interpolate(fl, [40, 48], [4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeIntensity * noise2D("shk", fl * 0.5, 0);
  const shakeY = shakeIntensity * noise2D("shk", 0, fl * 0.5);

  // Circle hides after shatter
  const circPostShatter = shatterTriggered
    ? interpolate(fl, [40, 43], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + shakeX}px, ${cam.wY + shakeY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ transform: pxTransform(0, cam) }}>
        <Ghost t="END" f={fl} s="g4" fs={350} x={-40} y={350} c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — green circle */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(1, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - 250,
            top: 700,
            width: 500,
            height: 500,
            borderRadius: "50%",
            backgroundColor: ACCENT_GREEN,
            transform: `scale(${circScale})`,
            opacity: circOp * circPostShatter,
            boxShadow: `0 8px 30px rgba(0,0,0,0.3)`,
          }}
        />
      </div>

      {/* Z2 — magnifying glasses */}
      <div style={{ position: "absolute", inset: 0, transform: pxTransform(2, cam) }}>
        <MagnifyingGlass x={80} y={1300} size={180} frame={fl} delay={6} />
        <MagnifyingGlass x={820} y={500} size={150} frame={fl} delay={9} />
      </div>

      {/* Z3 — text on circle then shatter */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Text cascade on circle */}
        {!shatterTriggered && (
          <div style={{ position: "absolute", left: 380, top: 820, textAlign: "center", width: 320 }}>
            {["Not", "your", "words"].map((word, i) => {
              const wP = sp(fl, 8 + i * 5, FPS, SPRINGS.snappy);
              const wOp = interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
              const wY = interpolate(wP, [0, 1], [20, 0]);
              return (
                <div
                  key={i}
                  style={{
                    fontFamily: inter,
                    fontSize: 52,
                    fontWeight: 900,
                    color: WHITE,
                    opacity: wOp,
                    transform: `translateY(${wY}px)`,
                    marginBottom: 8,
                  }}
                >
                  {word}
                </div>
              );
            })}
          </div>
        )}

        {/* Shatter fragments */}
        <ShatterFragments
          frame={fl}
          triggerFrame={40}
          centerX={540}
          centerY={950}
          radius={250}
          count={55}
        />

        {/* Post-shatter text */}
        {fl >= 48 && (
          <div style={{ position: "absolute", left: 100, top: 1400 }}>
            <SplitReveal
              text="Shattered."
              delay={fl >= 48 ? 0 : 999}
              fontSize={64}
              fontWeight={900}
              fontFamily={inter}
              color={PRIMARY}
              springConfig={SPRINGS.snappy}
            />
          </div>
        )}
      </div>

      {/* Chromatic aberration during shatter */}
      {fl >= 40 && fl < 50 && (
        <ChromaticAberration intensity={interpolate(fl, [40, 45, 50], [3, 1.5, 0], { extrapolateRight: "clamp" })}>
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
  const START = 164;
  const END = 192;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Clean minimal scene — text only */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 120, top: 750 }}>
          <Typewriter
            text="Only your"
            delay={2}
            fontSize={42}
            fontWeight={400}
            fontFamily={inter}
            color={SUBTLE_MID}
          />
        </div>
        <div style={{ position: "absolute", left: 120, top: 830 }}>
          <SplitReveal
            text="actions"
            delay={6}
            fontSize={72}
            fontWeight={900}
            fontFamily={inter}
            color={PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ letterSpacing: "-2px" }}
          />
        </div>
        <div style={{ position: "absolute", left: 120, top: 930 }}>
          <Typewriter
            text="define you."
            delay={10}
            fontSize={42}
            fontWeight={400}
            fontFamily={inter}
            color={SUBTLE_MID}
          />
        </div>

        {/* Underline swoosh under "actions" */}
        {(() => {
          const swooshP = interpolate(fl, [12, 20], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <svg
              style={{ position: "absolute", left: 120, top: 910 }}
              width={300}
              height={20}
            >
              <path
                d="M0 10 C50 2, 100 18, 150 8 C200 -2, 250 15, 300 10"
                fill="none"
                stroke={PRIMARY}
                strokeWidth={2}
                strokeDasharray={400}
                strokeDashoffset={400 * (1 - swooshP)}
              />
            </svg>
          );
        })()}

        {/* Attribution */}
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 1050,
            fontFamily: playfair,
            fontStyle: "italic",
            fontSize: 28,
            color: SUBTLE_MID,
            opacity: interpolate(fl, [16, 22], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          — Build, don't talk.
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
export const Iter2Shatter: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
        overflow: "hidden",
      }}
    >
      <Scene1Hook frame={frame} />

      {/* ScanLineFlash transition S1→S2 */}
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />

      <Scene2Speech frame={frame} />

      <ScanLineFlash progress={interpolate(frame, [74, 80], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />

      <Scene3Megaphone frame={frame} />

      <ScanLineFlash progress={interpolate(frame, [106, 112], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />

      <Scene4Shatter frame={frame} />
      <Scene5Resolution frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(255,255,255,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.2} />
      <EdgeBlur intensity={30} color="rgba(176,173,168,0.5)" />
    </AbsoluteFill>
  );
};
