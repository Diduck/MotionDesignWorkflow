/**
 * GB6Sleep — "Sleep isn't lazy. Your brain is rebuilding. Every hour you skip costs IQ points."
 * Grid Burst template — Hero center-vertical, overlaps grid, inverted accent, bottom-third fill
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

const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin"],
});

const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const TX_DARK = "#2d2d2d";
const TX_ON_DARK = "#f4f0ea";
const GRID_LINE = "#d0ccc6";
const GRID_LINE_INV = "#7a1525";

const FPS = 24;

// ─── CAMERA ──────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const PARALLAX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PARALLAX[z] ?? 0)}px, ${cam.wY * (PARALLAX[z] ?? 0)}px)`,
});

// ─── FLOATING GRID ──────────────────────────────────────────────────────────
const FloatingGrid: React.FC<{
  x: number; y: number; w: number; h: number;
  frame: number; delay: number; inv?: boolean;
}> = ({ x, y, w, h, frame, delay, inv = false }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const lineColor = inv ? GRID_LINE_INV : GRID_LINE;
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h,
      backgroundImage: `repeating-linear-gradient(${lineColor} 0 1px, transparent 1px 30px),
                        repeating-linear-gradient(90deg, ${lineColor} 0 1px, transparent 1px 30px)`,
      backgroundSize: "30px 30px", transform: `scale(${scale})`, opacity: op,
    }} />
  );
};

// ─── DIAGONAL LIGHT ─────────────────────────────────────────────────────────
const DiagonalLight: React.FC<{ frame: number; dur: number; inv?: boolean }> = ({
  frame, dur, inv = false,
}) => {
  const drift = interpolate(frame, [0, dur], [0, 15]);
  const a = inv ? 0.08 : 0.15;
  return (
    <div style={{
      position: "absolute", inset: -40,
      background: `linear-gradient(135deg,
        transparent 20%, rgba(255,255,255,${a}) 25%,
        rgba(255,255,255,${a}) 35%, transparent 40%,
        transparent 55%, rgba(255,255,255,${a * 0.8}) 60%,
        rgba(255,255,255,${a * 0.8}) 68%, transparent 73%)`,
      filter: "blur(12px)", transform: `translateX(${drift}px)`, pointerEvents: "none",
    }} />
  );
};

// ─── STAR BURST ─────────────────────────────────────────────────────────────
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
      position: "absolute", ...posS, width: size, height: size, backgroundColor: color,
      clipPath: `polygon(50% 0%, 62% 28%, 100% 18%, 72% 45%, 95% 75%, 60% 62%, 50% 100%, 40% 62%, 5% 75%, 28% 45%, 0% 18%, 38% 28%)`,
      transform: `scale(${interpolate(scP, [0, 1], [0, 1])}) rotate(${rot}deg)`,
    }} />
  );
};

// ─── PILLOW/BED SVG (Hero S1) — 400x350px — center y~650, overlaps grid ───
const PillowBed: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.7, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-6, -1]);
  const breathe = Math.sin(frame * 0.04) * 1;

  return (
    <div style={{
      position: "absolute", left: 340, top: 650,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.2))",
    }}>
      <svg width={400} height={350} viewBox="0 0 400 350">
        <defs>
          <linearGradient id="gb6-bed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a2030" />
            <stop offset="35%" stopColor="#3a1825" />
            <stop offset="70%" stopColor="#2a1018" />
            <stop offset="100%" stopColor="#200c12" />
          </linearGradient>
          <linearGradient id="gb6-pillow" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="40%" stopColor="#e8e0d8" />
            <stop offset="80%" stopColor="#d8d0c8" />
            <stop offset="100%" stopColor="#c8c0b8" />
          </linearGradient>
          <linearGradient id="gb6-blanket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a2838" />
            <stop offset="50%" stopColor="#4a2030" />
            <stop offset="100%" stopColor="#3a1825" />
          </linearGradient>
          <linearGradient id="gb6-sheet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#d0c8c0" />
          </linearGradient>
        </defs>

        {/* Bed frame - headboard */}
        <rect x="30" y="60" width="340" height="25" rx="6" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1.5} />
        <rect x="40" y="30" width="30" height="55" rx="4" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1} />
        <rect x="330" y="30" width="30" height="55" rx="4" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1} />

        {/* Mattress */}
        <rect x="30" y="85" width="340" height="180" rx="12" fill="#e8e0d8" stroke="#c0b8b0" strokeWidth={1.5} />

        {/* Sheet layer */}
        <path d="M40 120 Q200 110 360 120 L360 250 Q200 260 40 250Z" fill="url(#gb6-sheet)" opacity={0.8} />

        {/* Blanket (folded at top) */}
        <path d="M40 150 Q120 140 200 148 Q280 155 360 145 L360 260 Q200 270 40 260Z"
          fill="url(#gb6-blanket)" stroke="#5a3040" strokeWidth={1} opacity={0.9} />
        {/* Blanket fold line */}
        <path d="M50 155 Q200 145 350 150" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} />

        {/* Pillow left */}
        <ellipse cx="130" cy="110" rx="75" ry="30" fill="url(#gb6-pillow)" stroke="#c0b8b0" strokeWidth={1.5} />
        <ellipse cx="120" cy="105" rx="20" ry="8" fill="rgba(255,255,255,0.15)" />

        {/* Pillow right */}
        <ellipse cx="280" cy="110" rx="65" ry="28" fill="url(#gb6-pillow)" stroke="#c0b8b0" strokeWidth={1.5} />
        <ellipse cx="272" cy="105" rx="18" ry="7" fill="rgba(255,255,255,0.12)" />

        {/* Bed frame legs */}
        <rect x="45" y="265" width="18" height="50" rx="3" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1} />
        <rect x="337" y="265" width="18" height="50" rx="3" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1} />

        {/* Bed frame bottom rail */}
        <rect x="30" y="300" width="340" height="15" rx="4" fill="url(#gb6-bed)" stroke="#5a3040" strokeWidth={1} />

        {/* Subtle ZZZ */}
        <text x="320" y="80" fontFamily="sans-serif" fontSize="24" fontWeight="bold" fill="#4a2030" opacity={0.3}>z</text>
        <text x="340" y="60" fontFamily="sans-serif" fontSize="18" fontWeight="bold" fill="#4a2030" opacity={0.2}>z</text>
        <text x="355" y="45" fontFamily="sans-serif" fontSize="14" fontWeight="bold" fill="#4a2030" opacity={0.15}>z</text>
      </svg>
    </div>
  );
};

// ─── MOON + STARS (Accent S1 — bottom-third) ───────────────────────────────
const MoonStars: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const glow = 0.85 + Math.sin(frame * 0.15) * 0.15;

  return (
    <div style={{
      position: "absolute", left: 140, top: 1450,
      transform: `scale(${scale})`, opacity: op * glow,
      filter: "drop-shadow(0 6px 16px rgba(74,32,48,0.25))",
    }}>
      <svg width={160} height={140} viewBox="0 0 160 140">
        <defs>
          <linearGradient id="gb6-moon" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="50%" stopColor="#e8d8c0" />
            <stop offset="100%" stopColor="#d0c0a0" />
          </linearGradient>
        </defs>
        {/* Crescent moon */}
        <circle cx="70" cy="70" r="40" fill="url(#gb6-moon)" />
        <circle cx="85" cy="55" r="32" fill={BG} />
        {/* Stars */}
        {[[20, 25, 8], [130, 40, 6], [110, 100, 5], [30, 110, 7], [140, 15, 4]].map(([sx, sy, sr], i) => (
          <polygon key={i}
            points={`${sx},${sy - sr} ${sx + sr * 0.3},${sy - sr * 0.3} ${sx + sr},${sy} ${sx + sr * 0.3},${sy + sr * 0.3} ${sx},${sy + sr} ${sx - sr * 0.3},${sy + sr * 0.3} ${sx - sr},${sy} ${sx - sr * 0.3},${sy - sr * 0.3}`}
            fill="#4a2030" opacity={0.6 - i * 0.08} />
        ))}
      </svg>
    </div>
  );
};

// ─── BRAIN SVG (Hero S2 — on inverted bg) ───────────────────────────────────
const BrainNeural: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 0.5, 1], [1.6, 1.05, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.06) * 1.5;
  const pulse = 0.9 + Math.sin(frame * 0.12) * 0.1;

  return (
    <div style={{
      position: "absolute", right: 80, top: 340,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.3))",
    }}>
      <svg width={280} height={280} viewBox="0 0 280 280">
        <defs>
          <radialGradient id="gb6-brain" cx="0.5" cy="0.45" r="0.5">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="60%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#d0c8c0" />
          </radialGradient>
        </defs>

        {/* Brain left hemisphere */}
        <path d="M140 40 C100 40 60 55 45 80 C25 115 30 155 45 185 C55 205 70 220 90 230 C105 238 125 242 140 240"
          fill="url(#gb6-brain)" stroke="#c0b8b0" strokeWidth={2} />

        {/* Brain right hemisphere */}
        <path d="M140 40 C180 40 220 55 235 80 C255 115 250 155 235 185 C225 205 210 220 190 230 C175 238 155 242 140 240"
          fill="url(#gb6-brain)" stroke="#c0b8b0" strokeWidth={2} />

        {/* Brain folds/sulci */}
        <path d="M80 80 C100 95 120 85 140 90" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M200 80 C180 95 160 85 140 90" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M55 120 C80 130 110 115 140 125" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M225 120 C200 130 170 115 140 125" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M60 160 C85 170 115 155 140 165" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M220 160 C195 170 165 155 140 165" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M75 195 C100 205 120 192 140 200" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />
        <path d="M205 195 C180 205 160 192 140 200" fill="none" stroke="#b8b0a8" strokeWidth={1.5} />

        {/* Central fissure */}
        <line x1="140" y1="45" x2="140" y2="235" stroke="#a8a098" strokeWidth={2} />

        {/* Neural connections — glowing lines */}
        <g opacity={pulse}>
          {/* Synaptic nodes */}
          {[[65, 100], [100, 70], [180, 70], [215, 100], [75, 150], [205, 150],
            [90, 210], [190, 210], [140, 60], [140, 130], [140, 200]].map(([nx, ny], i) => (
            <circle key={`n${i}`} cx={nx} cy={ny} r={4} fill={TX_ON_DARK} opacity={0.5} />
          ))}
          {/* Connection lines */}
          <line x1="65" y1="100" x2="100" y2="70" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="100" y1="70" x2="140" y2="60" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="140" y1="60" x2="180" y2="70" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="180" y1="70" x2="215" y2="100" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="65" y1="100" x2="75" y2="150" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="215" y1="100" x2="205" y2="150" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="75" y1="150" x2="90" y2="210" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="205" y1="150" x2="190" y2="210" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.3} />
          <line x1="140" y1="130" x2="65" y2="100" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.2} />
          <line x1="140" y1="130" x2="215" y2="100" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.2} />
          <line x1="140" y1="200" x2="90" y2="210" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.2} />
          <line x1="140" y1="200" x2="190" y2="210" stroke={TX_ON_DARK} strokeWidth={1} opacity={0.2} />
        </g>

        {/* Brain stem */}
        <path d="M125 235 C130 255 135 265 140 270 C145 265 150 255 155 235"
          fill="url(#gb6-brain)" stroke="#c0b8b0" strokeWidth={1.5} />
      </svg>
    </div>
  );
};

// ─── GEAR/COG (Accent S2 — bottom-third on inverted) ────────────────────────
const GearCog: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const rot = frame * 0.8;

  return (
    <div style={{
      position: "absolute", left: 180, top: 1450,
      transform: `scale(${scale}) rotate(${rot}deg)`, opacity: op,
      filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.25))",
    }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <defs>
          <linearGradient id="gb6-gear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="50%" stopColor="#e0d8d0" />
            <stop offset="100%" stopColor="#c8c0b8" />
          </linearGradient>
        </defs>
        {/* Gear teeth (8 teeth) */}
        <path d={(() => {
          const cx = 60, cy = 60, outer = 52, inner = 42, teeth = 8;
          const pts: string[] = [];
          for (let i = 0; i < teeth; i++) {
            const a1 = (i / teeth) * Math.PI * 2 - 0.15;
            const a2 = (i / teeth) * Math.PI * 2 + 0.15;
            const a3 = ((i + 0.5) / teeth) * Math.PI * 2 - 0.15;
            const a4 = ((i + 0.5) / teeth) * Math.PI * 2 + 0.15;
            pts.push(`${cx + Math.cos(a1) * outer},${cy + Math.sin(a1) * outer}`);
            pts.push(`${cx + Math.cos(a2) * outer},${cy + Math.sin(a2) * outer}`);
            pts.push(`${cx + Math.cos(a3) * inner},${cy + Math.sin(a3) * inner}`);
            pts.push(`${cx + Math.cos(a4) * inner},${cy + Math.sin(a4) * inner}`);
          }
          return `M${pts.join(" L")}Z`;
        })()}
          fill="url(#gb6-gear)" stroke="#b0a8a0" strokeWidth={1.5} />
        {/* Center hole */}
        <circle cx="60" cy="60" r="14" fill={BG_ALT} stroke="#b0a8a0" strokeWidth={1.5} />
        <circle cx="60" cy="60" r="8" fill="url(#gb6-gear)" />
      </svg>
    </div>
  );
};

// ─── HOURGLASS SVG (Hero S3) — 350x450px — center y~600, overlaps grid ─────
const Hourglass: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.75, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.03) * 0.8;
  // Sand flow animation
  const sandLevel = interpolate(frame, [delay, delay + 48], [0.2, 0.8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", left: 360, top: 600,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 14px 35px rgba(0,0,0,0.2))",
    }}>
      <svg width={350} height={450} viewBox="0 0 350 450">
        <defs>
          <linearGradient id="gb6-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(74,32,48,0.15)" />
            <stop offset="50%" stopColor="rgba(74,32,48,0.05)" />
            <stop offset="100%" stopColor="rgba(74,32,48,0.15)" />
          </linearGradient>
          <linearGradient id="gb6-frame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a2030" />
            <stop offset="40%" stopColor="#3a1825" />
            <stop offset="100%" stopColor="#2a1018" />
          </linearGradient>
          <linearGradient id="gb6-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d0a060" />
            <stop offset="50%" stopColor="#c09050" />
            <stop offset="100%" stopColor="#a07840" />
          </linearGradient>
        </defs>

        {/* Top frame */}
        <rect x="60" y="20" width="230" height="20" rx="4" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1.5} />
        {/* Bottom frame */}
        <rect x="60" y="410" width="230" height="20" rx="4" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1.5} />

        {/* Frame posts */}
        <rect x="75" y="35" width="12" height="385" rx="3" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />
        <rect x="263" y="35" width="12" height="385" rx="3" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />

        {/* Glass body - top bulb */}
        <path d="M100 50 C100 50 95 140 95 170 C95 195 130 220 175 225 C220 220 255 195 255 170 C255 140 250 50 250 50"
          fill="url(#gb6-glass)" stroke="#5a3040" strokeWidth={1.5} />

        {/* Glass body - bottom bulb */}
        <path d="M100 400 C100 400 95 310 95 280 C95 255 130 230 175 225 C220 230 255 255 255 280 C255 310 250 400 250 400"
          fill="url(#gb6-glass)" stroke="#5a3040" strokeWidth={1.5} />

        {/* Sand in top (decreasing) */}
        <path d={`M110 ${60 + sandLevel * 80} C130 ${65 + sandLevel * 80} 220 ${65 + sandLevel * 80} 240 ${60 + sandLevel * 80} L235 170 C235 190 210 210 175 215 C140 210 115 190 115 170Z`}
          fill="url(#gb6-sand)" opacity={0.8} />

        {/* Sand stream (center) */}
        <rect x="172" y="215" width="6" height="30" rx="2" fill="#c09050" opacity={0.7} />

        {/* Sand in bottom (increasing) */}
        <path d={`M115 ${400 - sandLevel * 90} C115 ${380 - sandLevel * 70} 140 ${360 - sandLevel * 50} 175 ${355 - sandLevel * 40} C210 ${360 - sandLevel * 50} 235 ${380 - sandLevel * 70} 235 ${400 - sandLevel * 90} L240 395 L110 395Z`}
          fill="url(#gb6-sand)" opacity={0.8} />

        {/* Sand pile in bottom */}
        <ellipse cx="175" cy="390" rx={50 + sandLevel * 20} ry={8 + sandLevel * 5} fill="#c09050" opacity={0.6} />

        {/* Glass reflections */}
        <path d="M115 80 C118 120 118 150 120 170" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
        <path d="M115 300 C118 330 118 360 115 390" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={2} />

        {/* Decorative knobs */}
        <circle cx="82" cy="45" r="5" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />
        <circle cx="268" cy="45" r="5" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />
        <circle cx="82" cy="405" r="5" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />
        <circle cx="268" cy="405" r="5" fill="url(#gb6-frame)" stroke="#5a3040" strokeWidth={1} />
      </svg>
    </div>
  );
};

// ─── DESCENDING NUMBERS (Accent S3 — bottom-third) ─────────────────────────
const DescendingNumbers: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const nums = [120, 115, 108, 99, 87];
  const drift = frame * 0.3;

  return (
    <div style={{
      position: "absolute", left: 100, top: 1380, opacity: op,
      filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.1))",
    }}>
      {nums.map((n, i) => {
        const lnP = sp(frame, delay + i * 3, FPS, SPRINGS.gentle);
        const lnOp = interpolate(lnP, [0, 0.3], [0, 1 - i * 0.15], { extrapolateRight: "clamp" });
        const ty = interpolate(lnP, [0, 1], [15, 0]);
        return (
          <div key={i} style={{
            fontFamily: playfair, fontSize: 38 - i * 4, fontWeight: 700,
            fontStyle: "italic", color: PRIMARY,
            opacity: lnOp, display: "inline-block", marginRight: 16,
            transform: `translateY(${ty + Math.sin(drift + i) * 2}px)`,
          }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ─── CURVED S-LINE ──────────────────────────────────────────────────────────
const CurvedSLine: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={200} height={1400} viewBox="0 0 200 1400" style={{ position: "absolute", right: 120, top: 100 }}>
      <path d="M100 50 C150 200, 50 400, 100 600 C150 800, 50 1000, 100 1200"
        fill="none" stroke="#c0bbb5" strokeWidth={1.5} strokeLinecap="round"
        strokeDasharray={1200} strokeDashoffset={1200 * (1 - drawP)} />
    </svg>
  );
};

// ─── WHITE FLASH ────────────────────────────────────────────────────────────
const WhiteFlash: React.FC<{ frame: number; center: number }> = ({ frame, center }) => {
  const op = interpolate(frame, [center - 4, center, center + 4], [0, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#fff", opacity: op, pointerEvents: "none", zIndex: 50 }} />;
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Sleep isn't lazy."
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "gb6s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost text deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="REST" f={fl} s="gb6gh1" fs={450} x={550} y={150} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + diagonal light */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={180} y={500} w={450} h={550} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb6dt1" />
      </div>

      {/* Z2 — HERO: Pillow/Bed (y=650, overlaps grid at y=500-1050 by ~40%) + ACCENT: Moon (bottom-third) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <PillowBed frame={fl} delay={6} />
        <MoonStars frame={fl} delay={14} />
        <StarBurst frame={fl} delay={2} size={380} color={PRIMARY} pos="top-right" />
      </div>

      {/* Z3 — Text (no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 250 }}>
          {[
            { text: "Sleep isn't", size: 86, weight: 700, color: PRIMARY, indent: 0, d: 0 },
            { text: "lazy.", size: 130, weight: 800, color: TX_DARK, indent: 60, d: 7, accent: true },
          ].map((ln, i) => {
            const lnOp = interpolate(fl - ln.d, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const ty = interpolate(fl - ln.d, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const el = (
              <div key={i} style={{
                fontFamily: playfair, fontSize: ln.size, fontWeight: ln.weight,
                fontStyle: "italic", color: ln.color, opacity: lnOp,
                transform: `translateY(${ty}px)`, marginLeft: ln.indent,
                lineHeight: 1.05, letterSpacing: ln.size > 80 ? "-0.02em" : "-0.01em",
              }}>
                {ln.text}
              </div>
            );
            if (ln.accent && lnOp > 0.5) return <ChromaticAberration key={i} intensity={1.2}>{el}</ChromaticAberration>;
            return el;
          })}
        </div>
      </div>

      {/* Z4 — Foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb6bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "Your brain is rebuilding."
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "gb6s2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Full-bleed inverted grid */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", inset: 0, backgroundColor: BG_ALT,
          backgroundImage: `repeating-linear-gradient(${GRID_LINE_INV} 0 1px, transparent 1px 30px),
                            repeating-linear-gradient(90deg, ${GRID_LINE_INV} 0 1px, transparent 1px 30px)`,
          backgroundSize: "30px 30px",
        }} />
        <Ghost t="NEURAL" f={fl} s="gb6gh2" fs={180} x={30} y={250} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb6dt2" />
      </div>

      {/* Z2 — HERO: Brain neural + ACCENT: Gear cog (bottom-third) + star-bursts cream */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BrainNeural frame={fl} delay={4} />
        <GearCog frame={fl} delay={12} />
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 680 }}>
          {[
            { text: "Your brain", size: 78, weight: 700, color: TX_ON_DARK, indent: 0, d: 0 },
            { text: "is rebuilding.", size: 100, weight: 800, color: TX_ON_DARK, indent: 40, d: 7, accent: true },
          ].map((ln, i) => {
            const lnOp = interpolate(fl - ln.d, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const ty = interpolate(fl - ln.d, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const el = (
              <div key={i} style={{
                fontFamily: playfair, fontSize: ln.size, fontWeight: ln.weight,
                fontStyle: "italic", color: ln.color, opacity: lnOp,
                transform: `translateY(${ty}px)`, marginLeft: ln.indent,
                lineHeight: 1.05, letterSpacing: ln.size > 80 ? "-0.02em" : "-0.01em",
              }}>
                {ln.text}
              </div>
            );
            if (ln.accent && lnOp > 0.5) return <ChromaticAberration key={i} intensity={1.5}>{el}</ChromaticAberration>;
            return el;
          })}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb6bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Every hour you skip costs IQ points."
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const fadeOut = interpolate(fl, [E - S - 12, E - S], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "gb6s3");

  // "costs" scale-explode
  const costsP = sp(fl, 10, FPS, SPRINGS.elastic);
  const costsScale = interpolate(costsP, [0, 0.5, 1], [2.2, 1.06, 1]);
  const costsBlur = interpolate(costsP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const costsOp = interpolate(costsP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="IQ" f={fl} s="gb6gh3" fs={500} x={500} y={180} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid (center-left) — hourglass overlaps it */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={100} y={400} w={450} h={550} frame={fl} delay={2} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb6dt3" />
      </div>

      {/* Z2 — HERO: Hourglass (overlaps grid) + ACCENT: Descending numbers + star-burst bottom-left */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Hourglass frame={fl} delay={6} />
        <DescendingNumbers frame={fl} delay={14} />
        <StarBurst frame={fl} delay={1} size={350} color={PRIMARY} pos="bottom-left" />
      </div>

      {/* Z3 — Text: "Every hour" + "you skip" + "costs" scale-explode + "IQ points." */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 80, top: 250 }}>
          <div style={{
            fontFamily: playfair, fontSize: 64, fontWeight: 500, fontStyle: "italic",
            color: TX_DARK, lineHeight: 1.05, letterSpacing: "-0.01em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            Every hour
          </div>
          <div style={{
            fontFamily: playfair, fontSize: 72, fontWeight: 700, fontStyle: "italic",
            color: TX_DARK, lineHeight: 1.05, letterSpacing: "-0.02em", marginLeft: 30,
            opacity: interpolate(fl - 5, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl - 5, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            you skip
          </div>
          <ChromaticAberration intensity={costsOp * 1.8}>
            <div style={{
              fontFamily: playfair, fontSize: 130, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, lineHeight: 1.05, letterSpacing: "-0.02em",
              marginLeft: 50, opacity: costsOp,
              transform: `scale(${costsScale})`, transformOrigin: "left center",
              filter: `blur(${costsBlur}px)`,
            }}>
              costs
            </div>
          </ChromaticAberration>
          <div style={{
            fontFamily: playfair, fontSize: 82, fontWeight: 700, fontStyle: "italic",
            color: TX_DARK, marginLeft: 80, lineHeight: 1.05, letterSpacing: "-0.02em",
            opacity: interpolate(fl - 18, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl - 18, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            IQ points.
          </div>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb6bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB6Sleep: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <WhiteFlash frame={frame} center={48} />
      <WhiteFlash frame={frame} center={96} />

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
