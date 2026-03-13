/**
 * GB4SocialMedia — "Social media isn't toxic. Your algorithm is just honest."
 * Grid Burst template — DUAL visual per non-inverted scene, full vertical fill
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

// ─── CRACKED SMARTPHONE SVG (Hero S1) — ~400x600px ─────────────────────────
const CrackedPhone: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.75, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-12, -4]);
  const breathe = Math.sin(frame * 0.05) * 1.5;

  return (
    <div style={{
      position: "absolute", right: 40, top: 500,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.18))",
    }}>
      <svg width={400} height={600} viewBox="0 0 400 600">
        <defs>
          <linearGradient id="gb4-phone-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a3a3a" />
            <stop offset="50%" stopColor="#2a2a2a" />
            <stop offset="100%" stopColor="#1a1a1a" />
          </linearGradient>
          <linearGradient id="gb4-screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a6fa5" />
            <stop offset="30%" stopColor="#3d5a8a" />
            <stop offset="60%" stopColor="#2d4570" />
            <stop offset="100%" stopColor="#1e3050" />
          </linearGradient>
          <linearGradient id="gb4-crack-light" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Phone body */}
        <rect x="50" y="30" width="300" height="540" rx="30" ry="30"
          fill="url(#gb4-phone-body)" stroke="#555" strokeWidth={2} />

        {/* Screen */}
        <rect x="70" y="70" width="260" height="460" rx="8" ry="8"
          fill="url(#gb4-screen)" />

        {/* Social media feed icons */}
        {/* Heart icon */}
        <path d="M140 200 C140 185 155 175 165 185 C175 175 190 185 190 200 C190 220 165 235 165 235 C165 235 140 220 140 200Z"
          fill="#e84040" stroke="#c43030" strokeWidth={1.5} opacity={0.9} />
        {/* Like thumb */}
        <rect x="130" y="300" width="60" height="50" rx="8" fill="#4a7ec4" stroke="#3a6eb4" strokeWidth={1} opacity={0.8} />
        <path d="M145 325 L155 310 L165 310 L165 335 L145 335Z" fill="#fff" opacity={0.6} />
        {/* Comment bubble */}
        <ellipse cx="260" cy="220" rx="40" ry="28" fill="#45a049" stroke="#359039" strokeWidth={1} opacity={0.8} />
        <path d="M240 242 L250 260 L260 242" fill="#45a049" opacity={0.8} />
        <line x1="240" y1="215" x2="280" y2="215" stroke="#fff" strokeWidth={2} opacity={0.5} />
        <line x1="245" y1="225" x2="275" y2="225" stroke="#fff" strokeWidth={2} opacity={0.4} />
        {/* Share arrow */}
        <path d="M260 320 L290 305 L290 315 L310 315 L310 325 L290 325 L290 335Z"
          fill="#e8a030" stroke="#d09020" strokeWidth={1} opacity={0.8} />
        {/* Feed lines */}
        <rect x="130" y="380" width="140" height="6" rx="3" fill="rgba(255,255,255,0.2)" />
        <rect x="130" y="400" width="100" height="6" rx="3" fill="rgba(255,255,255,0.15)" />
        <rect x="130" y="420" width="120" height="6" rx="3" fill="rgba(255,255,255,0.12)" />

        {/* Crack lines radiating from center-right impact */}
        <g stroke="#fff" strokeWidth={1.5} opacity={0.7} strokeLinecap="round">
          <path d="M280 280 L320 230 L330 180" />
          <path d="M280 280 L310 290 L330 340" />
          <path d="M280 280 L250 240 L220 180" />
          <path d="M280 280 L260 310 L230 380" />
          <path d="M280 280 L300 260 L330 250" />
          <path d="M280 280 L290 320 L280 400" />
        </g>
        {/* Crack impact point */}
        <circle cx="280" cy="280" r="8" fill="none" stroke="#fff" strokeWidth={1} opacity={0.5} />
        <circle cx="280" cy="280" r="3" fill="#fff" opacity={0.4} />

        {/* Screen glass reflection */}
        <rect x="80" y="80" width="100" height="200" rx="4"
          fill="url(#gb4-crack-light)" opacity={0.15} />

        {/* Camera notch */}
        <rect x="160" y="40" width="80" height="20" rx="10" fill="#111" />
        <circle cx="200" cy="50" r="5" fill="#1a1a1a" stroke="#333" strokeWidth={1} />

        {/* Home bar */}
        <rect x="150" y="545" width="100" height="4" rx="2" fill="#555" />
      </svg>
    </div>
  );
};

// ─── NOTIFICATION BELL (Accent S1) — 150x150px ────────────────────────────
const NotifBell: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.6, 1]);
  const ring = Math.sin(frame * 0.15) * 3;

  return (
    <div style={{
      position: "absolute", left: 120, top: 1500,
      transform: `scale(${scale}) rotate(${ring}deg)`,
      opacity: op, transformOrigin: "top center",
      filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.15))",
    }}>
      <svg width={150} height={150} viewBox="0 0 150 150">
        <defs>
          <linearGradient id="gb4-bell" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8c840" />
            <stop offset="50%" stopColor="#d4b030" />
            <stop offset="100%" stopColor="#b89820" />
          </linearGradient>
        </defs>
        {/* Bell body */}
        <path d="M75 25 C75 20 75 15 75 15 C60 15 50 30 45 50 C40 70 35 85 25 95 L125 95 C115 85 110 70 105 50 C100 30 90 15 75 15Z"
          fill="url(#gb4-bell)" stroke="#a08518" strokeWidth={2} />
        {/* Bell clapper */}
        <circle cx="75" cy="105" r="10" fill="#d4b030" stroke="#a08518" strokeWidth={1.5} />
        {/* Highlight */}
        <path d="M55 35 C58 28 68 20 75 18" fill="none" stroke="#f0e060" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
        {/* 99+ badge */}
        <circle cx="115" cy="30" r="22" fill={PRIMARY} stroke="#fff" strokeWidth={2} />
        <text x="115" y="36" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#fff" fontFamily="sans-serif">99+</text>
      </svg>
    </div>
  );
};

// ─── MAGNIFYING GLASS SVG (Hero S3) — 450x450px ───────────────────────────
const MagnifyingGlass: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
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
      <svg width={450} height={450} viewBox="0 0 450 450">
        <defs>
          <linearGradient id="gb4-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c0c0c0" />
            <stop offset="30%" stopColor="#a0a0a0" />
            <stop offset="60%" stopColor="#808080" />
            <stop offset="100%" stopColor="#606060" />
          </linearGradient>
          <linearGradient id="gb4-rim-hi" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#e8e8e8" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#a0a0a0" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="gb4-glass" cx="0.4" cy="0.35" r="0.5">
            <stop offset="0%" stopColor="rgba(200,220,240,0.3)" />
            <stop offset="50%" stopColor="rgba(180,200,220,0.15)" />
            <stop offset="100%" stopColor="rgba(160,180,200,0.05)" />
          </radialGradient>
          <linearGradient id="gb4-handle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#707070" />
            <stop offset="50%" stopColor="#555555" />
            <stop offset="100%" stopColor="#404040" />
          </linearGradient>
        </defs>

        {/* Handle */}
        <rect x="310" y="310" width="30" height="120" rx="8"
          fill="url(#gb4-handle)" stroke="#505050" strokeWidth={1.5}
          transform="rotate(45 325 370)" />
        {/* Handle highlight */}
        <rect x="315" y="315" width="8" height="100" rx="4"
          fill="rgba(255,255,255,0.15)" transform="rotate(45 325 370)" />

        {/* Outer rim */}
        <circle cx="190" cy="190" r="150" fill="none"
          stroke="url(#gb4-rim)" strokeWidth={18} />
        {/* Rim highlight */}
        <path d="M90 100 A150 150 0 0 1 280 90" fill="none"
          stroke="url(#gb4-rim-hi)" strokeWidth={6} strokeLinecap="round" />

        {/* Glass lens */}
        <circle cx="190" cy="190" r="138" fill="url(#gb4-glass)" />

        {/* Glass reflection */}
        <ellipse cx="155" cy="145" rx="55" ry="30"
          fill="rgba(255,255,255,0.12)" transform="rotate(-25 155 145)" />

        {/* Inner rim line */}
        <circle cx="190" cy="190" r="138" fill="none"
          stroke="rgba(128,128,128,0.3)" strokeWidth={1} />
      </svg>
    </div>
  );
};

// ─── EYE ICON (Accent S3) — 120x120px ─────────────────────────────────────
const EyeIcon: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const pulse = 1 + Math.sin(frame * 0.08) * 0.04;

  return (
    <div style={{
      position: "absolute", right: 100, top: 200,
      transform: `scale(${scale * pulse})`,
      opacity: op,
      filter: "drop-shadow(0 6px 15px rgba(0,0,0,0.12))",
    }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <defs>
          <radialGradient id="gb4-iris" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#1a1a1a" />
            <stop offset="40%" stopColor="#4a3020" />
            <stop offset="70%" stopColor="#6a4530" />
            <stop offset="100%" stopColor="#8a5a3a" />
          </radialGradient>
        </defs>
        {/* Eye shape */}
        <path d="M10 60 Q60 15 110 60 Q60 105 10 60Z"
          fill="#f0ede8" stroke={TX_DARK} strokeWidth={2.5} />
        {/* Iris */}
        <circle cx="60" cy="60" r="22" fill="url(#gb4-iris)" stroke={TX_DARK} strokeWidth={1} />
        {/* Pupil */}
        <circle cx="60" cy="60" r="9" fill="#0a0a0a" />
        {/* Highlight */}
        <circle cx="54" cy="53" r="4" fill="#fff" opacity={0.7} />
        <circle cx="66" cy="65" r="2" fill="#fff" opacity={0.4} />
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
//  SCENE 1 — "Social media isn't toxic."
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

  const cam = useCamera(frame, "gb4s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TOXIC" f={fl} s="gb4gh1" fs={380} x={550} y={150} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid (center-left) + diagonal light */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={280} y={400} w={450} h={600} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb4dt1" />
      </div>

      {/* Z2 — HERO: Cracked smartphone + ACCENT: Notification bell */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <CrackedPhone frame={fl} delay={8} />
        <NotifBell frame={fl} delay={14} />
        <StarBurst frame={fl} delay={2} size={350} color={PRIMARY} pos="top-right" />
      </div>

      {/* Z3 — Text (no parallax) — top zone 200-600px */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 250 }}>
          {[
            { text: "Social media", size: 78, weight: 700, color: PRIMARY, indent: 0, d: 0 },
            { text: "isn't", size: 72, weight: 500, color: TX_DARK, indent: 50, d: 7 },
            { text: "toxic.", size: 132, weight: 800, color: TX_DARK, indent: 80, d: 14, accent: true },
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
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb4bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "Your algorithm"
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

  const cam = useCamera(frame, "gb4s2");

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
        <Ghost t="ALGO" f={fl} s="gb4gh2" fs={250} x={50} y={400} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb4dt2" />
      </div>

      {/* Z2 — Cream star-bursts TL + BR */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text centered */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 120, top: 750 }}>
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
              algorithm
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb4bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "is just honest." scale-explode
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

  const cam = useCamera(frame, "gb4s3");

  // "honest." scale-explode punch
  const honestP = sp(fl, 6, FPS, SPRINGS.elastic);
  const honestScale = interpolate(honestP, [0, 0.5, 1], [2.5, 1.08, 1]);
  const honestBlur = interpolate(honestP, [0, 1], [14, 0], { extrapolateRight: "clamp" });
  const honestOp = interpolate(honestP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TRUTH" f={fl} s="gb4gh3" fs={400} x={500} y={300} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Floating grid (left side) + S-line */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={80} y={350} w={450} h={600} frame={fl} delay={3} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb4dt3" />
      </div>

      {/* Z2 — HERO: Magnifying glass + ACCENT: Eye icon */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <MagnifyingGlass frame={fl} delay={4} />
        <EyeIcon frame={fl} delay={10} />
        <StarBurst frame={fl} delay={1} size={300} color={PRIMARY} pos="bottom-left" />
      </div>

      {/* Z3 — Text: "is just" light + "honest." scale-explode */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 120, top: 300 }}>
          <div style={{
            fontFamily: playfair, fontSize: 64, fontWeight: 500, fontStyle: "italic",
            color: TX_LIGHT, lineHeight: 1.05, letterSpacing: "-0.01em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            is just
          </div>
          <ChromaticAberration intensity={honestOp * 1.8}>
            <div style={{
              fontFamily: playfair, fontSize: 180, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, lineHeight: 1.05, letterSpacing: "-0.02em",
              marginLeft: 40,
              opacity: honestOp,
              transform: `scale(${honestScale})`,
              transformOrigin: "left center",
              filter: `blur(${honestBlur}px)`,
            }}>
              honest.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb4bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB4SocialMedia: React.FC = () => {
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
