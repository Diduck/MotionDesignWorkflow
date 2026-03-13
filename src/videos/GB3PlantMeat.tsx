/**
 * GB3PlantMeat — "Plant-based meat didn't fail. Your expectations did." (Grid Burst template)
 * Iteration 3: BIGGER visual heroes (400-500px), dense grid (30px), bottom-zone composition
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (grid-burst) ──────────────────────────────────────────────────
const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const TX_DARK = "#2d2d2d";
const TX_LIGHT = "#6b6560";
const TX_ON_DARK = "#f4f0ea";
const GRID_LINE = "#d0ccc6";
const GRID_LINE_INV = "#7a1525";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ─────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ──────────────────────────────────────────────────────
const PARALLAX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PARALLAX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── FLOATING GRID RECTANGLE (DENSE 30px cells) ────────────────────────────
const FloatingGrid: React.FC<{
  x: number; y: number; w: number; h: number;
  frame: number; delay: number; inv?: boolean;
}> = ({ x, y, w, h, frame, delay, inv = false }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const lineColor = inv ? GRID_LINE_INV : GRID_LINE;

  return (
    <div
      style={{
        position: "absolute",
        left: x, top: y, width: w, height: h,
        backgroundImage: `repeating-linear-gradient(${lineColor} 0 1px, transparent 1px 30px),
                          repeating-linear-gradient(90deg, ${lineColor} 0 1px, transparent 1px 30px)`,
        backgroundSize: "30px 30px",
        transform: `scale(${scale})`,
        opacity: op,
      }}
    />
  );
};

// ─── DIAGONAL LIGHT ────────────────────────────────────────────────────────
const DiagonalLight: React.FC<{ frame: number; dur: number; inv?: boolean }> = ({
  frame, dur, inv = false,
}) => {
  const drift = interpolate(frame, [0, dur], [0, 15]);
  const a = inv ? 0.08 : 0.15;
  return (
    <div
      style={{
        position: "absolute", inset: -40,
        background: `linear-gradient(135deg,
          transparent 20%, rgba(255,255,255,${a}) 25%,
          rgba(255,255,255,${a}) 35%, transparent 40%,
          transparent 55%, rgba(255,255,255,${a * 0.8}) 60%,
          rgba(255,255,255,${a * 0.8}) 68%, transparent 73%)`,
        filter: "blur(12px)",
        transform: `translateX(${drift}px)`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── STAR BURST ────────────────────────────────────────────────────────────
const StarBurst: React.FC<{
  frame: number; delay: number; size: number; color: string;
  pos: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}> = ({ frame, delay, size, color, pos }) => {
  const scP = sp(frame, delay, FPS, { stiffness: 200, damping: 8, mass: 0.6 });
  const rot = Math.sin(frame * 0.03) * 2;
  const posS: React.CSSProperties = {};
  if (pos.includes("top")) posS.top = -size * 0.4;
  if (pos.includes("bottom")) posS.bottom = -size * 0.4;
  if (pos.includes("right")) posS.right = -size * 0.4;
  if (pos.includes("left")) posS.left = -size * 0.4;

  return (
    <div style={{
      position: "absolute", ...posS, width: size, height: size,
      backgroundColor: color,
      clipPath: `polygon(50% 0%, 62% 28%, 100% 18%, 72% 45%, 95% 75%, 60% 62%, 50% 100%, 40% 62%, 5% 75%, 28% 45%, 0% 18%, 38% 28%)`,
      transform: `scale(${interpolate(scP, [0, 1], [0, 1])}) rotate(${rot}deg)`,
    }} />
  );
};

// ─── PLANT BURGER SVG (Visual Hero S1) — 450x500px ─────────────────────────
const PlantBurger: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.75, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-15, -5]);
  const breathe = Math.sin(frame * 0.05) * 1.5;

  return (
    <div style={{
      position: "absolute", right: 60, top: 550,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.18))",
    }}>
      <svg width={450} height={500} viewBox="0 0 450 500">
        <defs>
          <linearGradient id="gb3-bun-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8b44c" />
            <stop offset="30%" stopColor="#d4973a" />
            <stop offset="70%" stopColor="#c4872e" />
            <stop offset="100%" stopColor="#b07525" />
          </linearGradient>
          <linearGradient id="gb3-bun-bot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4973a" />
            <stop offset="100%" stopColor="#b87a28" />
          </linearGradient>
          <linearGradient id="gb3-patty" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a3a20" />
            <stop offset="40%" stopColor="#4a2e18" />
            <stop offset="100%" stopColor="#3d2412" />
          </linearGradient>
          <linearGradient id="gb3-lettuce" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6db34a" />
            <stop offset="50%" stopColor="#5a9c3c" />
            <stop offset="100%" stopColor="#4a8530" />
          </linearGradient>
          <linearGradient id="gb3-tomato" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e84040" />
            <stop offset="100%" stopColor="#c43030" />
          </linearGradient>
          <linearGradient id="gb3-highlight" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#fff8e1" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#d4973a" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Shadow under burger */}
        <ellipse cx="225" cy="470" rx="160" ry="20" fill="rgba(0,0,0,0.1)" />

        {/* Bun bottom */}
        <path d="M75 390 Q75 430 225 435 Q375 430 375 390 L375 370 Q370 360 225 355 Q80 360 75 370 Z" fill="url(#gb3-bun-bot)" />
        <path d="M85 375 Q85 365 225 360 Q365 365 365 375" fill="none" stroke="#a06820" strokeWidth={1} opacity={0.3} />

        {/* Tomato slices */}
        <ellipse cx="180" cy="345" rx="80" ry="12" fill="url(#gb3-tomato)" />
        <ellipse cx="270" cy="345" rx="80" ry="12" fill="url(#gb3-tomato)" opacity={0.9} />
        <ellipse cx="180" cy="345" rx="60" ry="8" fill="#d03535" opacity={0.4} />

        {/* Plant-based patty */}
        <path d="M90 330 Q90 310 225 305 Q360 310 360 330 L360 345 Q360 355 225 358 Q90 355 90 345 Z" fill="url(#gb3-patty)" />
        {/* Patty texture — grain/seed speckles */}
        <circle cx="150" cy="325" r="3" fill="#6a4a2a" opacity={0.5} />
        <circle cx="200" cy="320" r="2.5" fill="#6a4a2a" opacity={0.4} />
        <circle cx="250" cy="328" r="3" fill="#6a4a2a" opacity={0.5} />
        <circle cx="300" cy="322" r="2" fill="#6a4a2a" opacity={0.4} />
        <circle cx="175" cy="335" r="2" fill="#6a4a2a" opacity={0.3} />
        <circle cx="275" cy="338" r="2.5" fill="#6a4a2a" opacity={0.3} />
        {/* Plant leaf emblem on patty */}
        <path d="M220 318 C225 310 235 308 240 315 C245 308 255 310 260 318 C255 325 240 330 240 330 C240 330 225 325 220 318 Z" fill="#5a9c3c" opacity={0.35} />

        {/* Lettuce (wavy) */}
        <path d="M70 300 C100 280 130 310 160 285 C190 260 220 305 250 280 C280 255 310 300 340 275 C370 250 390 290 380 305 Q375 315 225 318 Q75 315 70 300 Z" fill="url(#gb3-lettuce)" />
        <path d="M80 298 C110 278 140 308 170 283 C200 258 230 303 260 278" fill="none" stroke="#4a8530" strokeWidth={1.5} opacity={0.4} />

        {/* Bun top (dome) */}
        <path d="M85 280 Q85 140 225 120 Q365 140 365 280 Q360 295 225 298 Q90 295 85 280 Z" fill="url(#gb3-bun-top)" />
        {/* Sesame seeds */}
        <ellipse cx="170" cy="180" rx="8" ry="5" fill="#f0d88c" transform="rotate(-20 170 180)" opacity={0.7} />
        <ellipse cx="225" cy="160" rx="8" ry="5" fill="#f0d88c" transform="rotate(10 225 160)" opacity={0.7} />
        <ellipse cx="280" cy="175" rx="8" ry="5" fill="#f0d88c" transform="rotate(-15 280 175)" opacity={0.6} />
        <ellipse cx="200" cy="210" rx="7" ry="4.5" fill="#f0d88c" transform="rotate(25 200 210)" opacity={0.5} />
        <ellipse cx="260" cy="200" rx="7" ry="4.5" fill="#f0d88c" transform="rotate(-5 260 200)" opacity={0.55} />
        {/* Bun highlight */}
        <path d="M130 250 Q130 165 225 150 Q280 158 300 200 L280 260 Q220 270 130 250 Z" fill="url(#gb3-highlight)" />

        {/* Small leaf/plant accent at top */}
        <path d="M225 115 C218 95 228 80 235 90 C240 78 252 82 248 95 C255 88 260 98 252 105" fill="none" stroke="#5a9c3c" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
      </svg>
    </div>
  );
};

// ─── CRACKED PLATE SVG (Visual Hero S3) — 400x400px ────────────────────────
const CrackedPlate: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scaleVal = interpolate(p, [0, 0.5, 1], [1.8, 1.05, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const blurVal = interpolate(p, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.04) * 1;

  return (
    <div style={{
      position: "absolute", left: "50%", top: 600,
      transform: `translateX(-50%) scale(${scaleVal}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: `drop-shadow(0 12px 30px rgba(0,0,0,0.15)) blur(${blurVal}px)`,
    }}>
      <svg width={400} height={400} viewBox="0 0 400 400">
        <defs>
          <linearGradient id="gb3-plate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0ede8" />
            <stop offset="50%" stopColor="#e8e4de" />
            <stop offset="100%" stopColor="#d8d4ce" />
          </linearGradient>
          <linearGradient id="gb3-plate-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d0ccc5" />
            <stop offset="100%" stopColor="#c0bbb4" />
          </linearGradient>
          <radialGradient id="gb3-plate-shadow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="60%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.06)" />
          </radialGradient>
        </defs>

        {/* Plate piece — top-left shard */}
        <g transform="translate(-8, -5) rotate(-3 200 200)">
          <path d="M200 200 L120 60 Q80 50 50 80 Q30 130 55 180 L110 195 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L120 60" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Plate piece — top-right shard */}
        <g transform="translate(6, -8) rotate(2 200 200)">
          <path d="M200 200 L280 55 Q330 60 350 100 Q360 150 340 190 L290 200 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L280 55" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Plate piece — right shard */}
        <g transform="translate(10, 3) rotate(1 200 200)">
          <path d="M200 200 L340 190 Q370 220 365 280 Q350 330 310 350 L260 280 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L340 190" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Plate piece — bottom-right shard */}
        <g transform="translate(5, 8) rotate(3 200 200)">
          <path d="M200 200 L310 350 Q270 380 200 385 L200 260 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L310 350" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Plate piece — bottom-left shard */}
        <g transform="translate(-7, 6) rotate(-2 200 200)">
          <path d="M200 200 L200 385 Q130 380 80 340 L120 260 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L200 385" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Plate piece — left shard */}
        <g transform="translate(-10, -2) rotate(-1 200 200)">
          <path d="M200 200 L80 340 Q40 290 35 230 Q40 170 70 130 L140 190 Z" fill="url(#gb3-plate)" stroke="#c8c4be" strokeWidth={1} />
          <path d="M200 200 L80 340" stroke="#b0a89e" strokeWidth={0.8} opacity={0.5} />
        </g>

        {/* Center crack lines */}
        <circle cx="200" cy="200" r="15" fill="none" stroke="#b0a89e" strokeWidth={0.5} opacity={0.4} />

        {/* Rim fragments (circular arcs on each shard) */}
        <path d="M120 60 Q80 50 50 80" fill="none" stroke="url(#gb3-plate-rim)" strokeWidth={3} opacity={0.6} />
        <path d="M280 55 Q330 60 350 100" fill="none" stroke="url(#gb3-plate-rim)" strokeWidth={3} opacity={0.6} />
        <path d="M365 280 Q350 330 310 350" fill="none" stroke="url(#gb3-plate-rim)" strokeWidth={3} opacity={0.6} />
        <path d="M200 385 Q130 380 80 340" fill="none" stroke="url(#gb3-plate-rim)" strokeWidth={3} opacity={0.6} />
        <path d="M35 230 Q40 170 70 130" fill="none" stroke="url(#gb3-plate-rim)" strokeWidth={3} opacity={0.6} />

        {/* Inner shadow */}
        <circle cx="200" cy="200" r="170" fill="url(#gb3-plate-shadow)" opacity={0.4} />
      </svg>
    </div>
  );
};

// ─── CURVED S-LINE ─────────────────────────────────────────────────────────
const CurvedSLine: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={200} height={1400} viewBox="0 0 200 1400" style={{ position: "absolute", right: 120, top: 100 }}>
      <path d="M100 50 C150 200, 50 400, 100 600 C150 800, 50 1000, 100 1200" fill="none" stroke="#c0bbb5" strokeWidth={1.5} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - drawP)} />
    </svg>
  );
};

// ─── WHITE FLASH ───────────────────────────────────────────────────────────
const WhiteFlash: React.FC<{ frame: number; center: number }> = ({ frame, center }) => {
  const op = interpolate(frame, [center - 4, center, center + 4], [0, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#fff", opacity: op, pointerEvents: "none", zIndex: 50 }} />;
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Plant-based meat didn't fail."
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "gb3s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="PLANT" f={fl} s="gb3gh1" fs={380} x={550} y={150} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid (center-left) + diagonal light */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={280} y={400} w={450} h={600} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb3dt1" />
      </div>

      {/* Z2 — Plant burger hero visual (overlaps grid, mid-bottom zone) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <PlantBurger frame={fl} delay={8} />
        <StarBurst frame={fl} delay={2} size={350} color={PRIMARY} pos="top-right" />
        {/* Bottom-zone accent — small decorative element near 1600px */}
        <div style={{
          position: "absolute", left: 160, bottom: 220,
          width: 60, height: 3, backgroundColor: GRID_LINE,
          opacity: interpolate(fl, [12, 18], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }} />
      </div>

      {/* Z3 — Text (no parallax) — top zone 200-600px */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 120, top: 250 }}>
          {[
            { text: "Plant-based", size: 78, weight: 700, color: PRIMARY, indent: 0, d: 0 },
            { text: "meat didn't", size: 72, weight: 500, color: TX_DARK, indent: 50, d: 7 },
            { text: "fail.", size: 132, weight: 800, color: TX_DARK, indent: 100, d: 14, accent: true },
          ].map((ln, i) => {
            const op = interpolate(fl - ln.d, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const ty = interpolate(fl - ln.d, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const el = (
              <div key={i} style={{
                fontFamily: playfair, fontSize: ln.size, fontWeight: ln.weight,
                fontStyle: "italic", color: ln.color, opacity: op,
                transform: `translateY(${ty}px)`, marginLeft: ln.indent,
                lineHeight: 1.05, letterSpacing: ln.size > 80 ? "-0.02em" : "-0.01em",
              }}>
                {ln.text}
              </div>
            );
            if (ln.accent && op > 0.5) return <ChromaticAberration key={i} intensity={1.2}>{el}</ChromaticAberration>;
            return el;
          })}
        </div>
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb3bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "Your expectations"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "gb3s2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Inverted grid (full-bleed on maroon) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0, backgroundColor: BG_ALT,
          backgroundImage: `repeating-linear-gradient(${GRID_LINE_INV} 0 1px, transparent 1px 30px),
                            repeating-linear-gradient(90deg, ${GRID_LINE_INV} 0 1px, transparent 1px 30px)`,
          backgroundSize: "30px 30px",
        }} />
        <Ghost t="EXPECT" f={fl} s="gb3gh2" fs={250} x={50} y={400} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb3dt2" />
      </div>

      {/* Z2 — Cream star-bursts TL + BR */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text centered */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 140, top: 750 }}>
          <div style={{
            fontFamily: playfair, fontSize: 82, fontWeight: 700, fontStyle: "italic",
            color: TX_ON_DARK, lineHeight: 1.05, letterSpacing: "-0.02em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            Your
          </div>
          <ChromaticAberration intensity={fl > 7 ? 1.5 : 0}>
            <div style={{
              fontFamily: playfair, fontSize: 96, fontWeight: 800, fontStyle: "italic",
              color: TX_ON_DARK, marginLeft: 50, lineHeight: 1.05, letterSpacing: "-0.02em",
              opacity: interpolate(fl - 7, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(fl - 7, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
            }}>
              expectations
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb3bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "did." scale-explode
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const fadeOut = interpolate(fl, [E - S - 12, E - S], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "gb3s3");

  // "did." scale-explode punch
  const didP = sp(fl, 6, FPS, SPRINGS.elastic);
  const didScale = interpolate(didP, [0, 0.5, 1], [2.5, 1.08, 1]);
  const didBlur = interpolate(didP, [0, 1], [14, 0], { extrapolateRight: "clamp" });
  const didOp = interpolate(didP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DID" f={fl} s="gb3gh3" fs={400} x={500} y={300} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid (left side) + S-line */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={80} y={350} w={450} h={600} frame={fl} delay={3} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb3dt3" />
      </div>

      {/* Z2 — Cracked plate hero (center, mid-frame) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <CrackedPlate frame={fl} delay={4} />
        <StarBurst frame={fl} delay={1} size={300} color={PRIMARY} pos="bottom-left" />
        {/* Bottom accent line */}
        <div style={{
          position: "absolute", right: 200, bottom: 250,
          width: 80, height: 3, backgroundColor: GRID_LINE,
          opacity: interpolate(fl, [10, 16], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }} />
      </div>

      {/* Z3 — "did." scale-explode text (top zone) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 300 }}>
          <ChromaticAberration intensity={didOp * 1.8}>
            <div style={{
              fontFamily: playfair, fontSize: 180, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, lineHeight: 1.05, letterSpacing: "-0.02em",
              opacity: didOp,
              transform: `scale(${didScale})`,
              transformOrigin: "left center",
              filter: `blur(${didBlur}px)`,
            }}>
              did.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb3bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB3PlantMeat: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <WhiteFlash frame={frame} center={48} />
      <WhiteFlash frame={frame} center={96} />

      {/* Effects — LIGHTER for editorial template */}
      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={PRIMARY} />
      <LightLeak progress={interpolate(frame, [96, 110, 130], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color={PRIMARY} />
      <ScanLineFlash progress={interpolate(frame, [44, 52], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
      <EdgeBlur intensity={20} color="rgba(45,45,45,0.15)" />
    </AbsoluteFill>
  );
};
