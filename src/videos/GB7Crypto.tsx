/**
 * GB7Crypto — "Bitcoin isn't money. It's a bet against governments.
 *              And governments always fight back."
 * Grid Burst template — all ITER improvements applied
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
const GOLD = "#d4a820";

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

// ─── BITCOIN COIN SVG (Hero S1) — 400x400px — OVERLAPS grid ────────────────
const BitcoinCoin: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.7, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-8, -5]);
  const breathe = Math.sin(frame * 0.04) * 1;

  return (
    <div style={{
      position: "absolute", right: 80, top: 650,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.25))",
    }}>
      <svg width={400} height={400} viewBox="0 0 400 400">
        <defs>
          <radialGradient id="gb7-coin" cx="0.45" cy="0.4" r="0.55">
            <stop offset="0%" stopColor="#e8c840" />
            <stop offset="35%" stopColor="#d4a820" />
            <stop offset="70%" stopColor="#b89018" />
            <stop offset="100%" stopColor="#8a6810" />
          </radialGradient>
          <radialGradient id="gb7-coinInner" cx="0.5" cy="0.45" r="0.4">
            <stop offset="0%" stopColor="#e8c840" />
            <stop offset="50%" stopColor="#d4a820" />
            <stop offset="100%" stopColor="#b89018" />
          </radialGradient>
          <linearGradient id="gb7-btcSymbol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8a6810" />
            <stop offset="50%" stopColor="#6a5010" />
            <stop offset="100%" stopColor="#4a3808" />
          </linearGradient>
        </defs>

        {/* Outer coin rim */}
        <circle cx="200" cy="200" r="190" fill="url(#gb7-coin)" stroke="#8a6810" strokeWidth={3} />

        {/* Inner ring */}
        <circle cx="200" cy="200" r="165" fill="none" stroke="#b89018" strokeWidth={2} />

        {/* Inner face */}
        <circle cx="200" cy="200" r="155" fill="url(#gb7-coinInner)" />

        {/* Ridged edge ticks */}
        {Array.from({ length: 36 }).map((_, i) => {
          const ang = (i * 10 * Math.PI) / 180;
          return (
            <line key={i}
              x1={200 + Math.cos(ang) * 180} y1={200 + Math.sin(ang) * 180}
              x2={200 + Math.cos(ang) * 190} y2={200 + Math.sin(ang) * 190}
              stroke="#8a6810" strokeWidth={2} />
          );
        })}

        {/* BTC symbol — stylized B */}
        <path d="M175 120 L175 280" stroke="url(#gb7-btcSymbol)" strokeWidth={6} strokeLinecap="round" />
        <path d="M195 120 L195 280" stroke="url(#gb7-btcSymbol)" strokeWidth={6} strokeLinecap="round" />
        {/* Top serif */}
        <path d="M170 140 L220 140 C248 140 248 180 220 180 L170 180"
          fill="none" stroke="url(#gb7-btcSymbol)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        {/* Bottom serif (wider) */}
        <path d="M170 180 L228 180 C260 180 260 225 228 225 L170 225"
          fill="none" stroke="url(#gb7-btcSymbol)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        {/* Vertical serifs top/bottom */}
        <line x1="180" y1="110" x2="180" y2="125" stroke="url(#gb7-btcSymbol)" strokeWidth={4} strokeLinecap="round" />
        <line x1="192" y1="110" x2="192" y2="125" stroke="url(#gb7-btcSymbol)" strokeWidth={4} strokeLinecap="round" />
        <line x1="180" y1="240" x2="180" y2="255" stroke="url(#gb7-btcSymbol)" strokeWidth={4} strokeLinecap="round" />
        <line x1="192" y1="240" x2="192" y2="255" stroke="url(#gb7-btcSymbol)" strokeWidth={4} strokeLinecap="round" />

        {/* Shine highlight */}
        <ellipse cx="150" cy="150" rx="50" ry="30" fill="rgba(255,255,255,0.12)" transform="rotate(-30 150 150)" />
      </svg>
    </div>
  );
};

// ─── CRACKED BANK ICON (Accent S1 — bottom-third) ──────────────────────────
const CrackedBank: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);

  return (
    <div style={{
      position: "absolute", left: 160, top: 1400,
      transform: `scale(${scale})`, opacity: op,
      filter: "drop-shadow(0 6px 16px rgba(168,25,46,0.2))",
    }}>
      <svg width={200} height={200} viewBox="0 0 200 200">
        <defs>
          <linearGradient id="gb7-bank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a2030" />
            <stop offset="50%" stopColor="#4a1828" />
            <stop offset="100%" stopColor="#3a1020" />
          </linearGradient>
        </defs>
        {/* Roof / pediment triangle */}
        <path d="M100 20 L20 70 L180 70Z" fill="url(#gb7-bank)" stroke="#6a3040" strokeWidth={2} />
        {/* Architrave */}
        <rect x="15" y="68" width="170" height="12" rx="2" fill="#4a1828" stroke="#6a3040" strokeWidth={1} />
        {/* Columns */}
        {[45, 85, 115, 155].map((cx) => (
          <rect key={cx} x={cx - 8} y={80} width={16} height={80} rx={3} fill="url(#gb7-bank)" stroke="#6a3040" strokeWidth={1} />
        ))}
        {/* Base */}
        <rect x="20" y="158" width="160" height="16" rx="2" fill="#4a1828" stroke="#6a3040" strokeWidth={1} />
        {/* Crack lines through the building */}
        <path d="M90 30 L95 55 L85 70 L92 100 L82 130 L88 160 L80 175"
          fill="none" stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
        <path d="M120 65 L125 90 L118 110 L128 140 L122 165"
          fill="none" stroke={GOLD} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
        {/* Debris particles */}
        <circle cx="78" cy="172" r="3" fill={GOLD} opacity={0.5} />
        <circle cx="92" cy="178" r="2" fill={GOLD} opacity={0.4} />
        <rect x="86" y="168" width="5" height="4" fill={GOLD} opacity={0.3} transform="rotate(25 88 170)" />
      </svg>
    </div>
  );
};

// ─── CAPITOL DOME SVG (Hero S2) — 350x350px — LARGE for inverted bg ────────
const CapitolDome: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 0.5, 1], [1.6, 1.05, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.06) * 1.5;

  return (
    <div style={{
      position: "absolute", right: 60, top: 400,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.3))",
    }}>
      <svg width={350} height={350} viewBox="0 0 350 350">
        <defs>
          <radialGradient id="gb7-dome" cx="0.5" cy="0.3" r="0.6">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="60%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#d0c8c0" />
          </radialGradient>
          <linearGradient id="gb7-domeBase" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#c8c0b8" />
          </linearGradient>
        </defs>

        {/* Flagpole */}
        <line x1="175" y1="15" x2="175" y2="60" stroke="#d0c8c0" strokeWidth={3} strokeLinecap="round" />
        <circle cx="175" cy="12" r="4" fill="#e8e0d8" />

        {/* Main dome */}
        <path d="M175 60 C120 60 80 100 80 140 L270 140 C270 100 230 60 175 60Z"
          fill="url(#gb7-dome)" stroke="#c0b8b0" strokeWidth={2} />

        {/* Dome ribs */}
        <path d="M175 62 L175 140" fill="none" stroke="#c0b8b0" strokeWidth={1} opacity={0.5} />
        <path d="M130 80 L120 140" fill="none" stroke="#c0b8b0" strokeWidth={1} opacity={0.4} />
        <path d="M220 80 L230 140" fill="none" stroke="#c0b8b0" strokeWidth={1} opacity={0.4} />

        {/* Dome base ring */}
        <rect x="70" y="136" width="210" height="14" rx="3" fill="url(#gb7-domeBase)" stroke="#b0a8a0" strokeWidth={1.5} />

        {/* Colonnade ring */}
        <rect x="60" y="150" width="230" height="50" rx="2" fill="url(#gb7-domeBase)" stroke="#b0a8a0" strokeWidth={1} />
        {/* Mini columns in colonnade */}
        {[80, 105, 130, 155, 180, 205, 230, 255].map((cx) => (
          <rect key={cx} x={cx - 3} y={152} width={6} height={46} rx={2}
            fill="#f4f0ea" stroke="#c0b8b0" strokeWidth={0.5} />
        ))}

        {/* Main building body */}
        <rect x="40" y="200" width="270" height="80" rx="3" fill="url(#gb7-domeBase)" stroke="#b0a8a0" strokeWidth={1.5} />

        {/* Front columns */}
        {[70, 120, 170, 220, 270].map((cx) => (
          <rect key={cx} x={cx - 7} y={200} width={14} height={80} rx={3}
            fill="#f4f0ea" stroke="#c0b8b0" strokeWidth={1} />
        ))}

        {/* Pediment triangle on front */}
        <path d="M40 200 L175 168 L310 200Z" fill="url(#gb7-dome)" stroke="#b0a8a0" strokeWidth={1.5} />

        {/* Steps */}
        <rect x="30" y="280" width="290" height="12" rx="2" fill="#d0c8c0" stroke="#b0a8a0" strokeWidth={1} />
        <rect x="20" y="292" width="310" height="12" rx="2" fill="#c8c0b8" stroke="#a8a098" strokeWidth={1} />
        <rect x="10" y="304" width="330" height="14" rx="2" fill="#c0b8b0" stroke="#a09890" strokeWidth={1} />

        {/* Window details */}
        {[90, 160, 230].map((cx) => (
          <rect key={cx} x={cx - 10} y={220} width={20} height={35} rx={2}
            fill={BG_ALT} stroke="#a09890" strokeWidth={1} opacity={0.6} />
        ))}
      </svg>
    </div>
  );
};

// ─── DICE / GAMBLE ICON (Accent S2 — bottom-third on inverted) ──────────────
const DiceIcon: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const wobble = Math.sin(frame * 0.08) * 3;

  return (
    <div style={{
      position: "absolute", left: 180, top: 1440,
      transform: `scale(${scale}) rotate(${wobble}deg)`, opacity: op,
      filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.25))",
    }}>
      <svg width={220} height={180} viewBox="0 0 220 180">
        <defs>
          <linearGradient id="gb7-dice1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="50%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#d0c8c0" />
          </linearGradient>
          <linearGradient id="gb7-dice2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e8e0d8" />
            <stop offset="50%" stopColor="#d8d0c8" />
            <stop offset="100%" stopColor="#c0b8b0" />
          </linearGradient>
        </defs>
        {/* Die 1 — tilted */}
        <g transform="rotate(-12 70 90)">
          <rect x="20" y="40" width="100" height="100" rx="12" fill="url(#gb7-dice1)" stroke="#b0a8a0" strokeWidth={2} />
          {/* Pips — showing 5 */}
          <circle cx="48" cy="68" r="8" fill={BG_ALT} />
          <circle cx="92" cy="68" r="8" fill={BG_ALT} />
          <circle cx="70" cy="90" r="8" fill={BG_ALT} />
          <circle cx="48" cy="112" r="8" fill={BG_ALT} />
          <circle cx="92" cy="112" r="8" fill={BG_ALT} />
        </g>
        {/* Die 2 — tilted other way */}
        <g transform="rotate(8 155 95)">
          <rect x="105" y="45" width="95" height="95" rx="12" fill="url(#gb7-dice2)" stroke="#b0a8a0" strokeWidth={2} />
          {/* Pips — showing 3 */}
          <circle cx="130" cy="70" r="7" fill={BG_ALT} />
          <circle cx="152" cy="92" r="7" fill={BG_ALT} />
          <circle cx="174" cy="114" r="7" fill={BG_ALT} />
        </g>
      </svg>
    </div>
  );
};

// ─── SHIELD + SWORD SVG (Hero S3) — 380x420px — OVERLAPS grid ──────────────
const ShieldSword: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.75, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.03) * 0.8;

  return (
    <div style={{
      position: "absolute", left: 340, top: 600,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 14px 35px rgba(0,0,0,0.2))",
    }}>
      <svg width={380} height={420} viewBox="0 0 380 420">
        <defs>
          <linearGradient id="gb7-shield" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a2030" />
            <stop offset="40%" stopColor="#4a1828" />
            <stop offset="80%" stopColor="#3a1020" />
            <stop offset="100%" stopColor="#2a0818" />
          </linearGradient>
          <linearGradient id="gb7-blade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8e0d8" />
            <stop offset="40%" stopColor="#c8c0b8" />
            <stop offset="100%" stopColor="#a8a098" />
          </linearGradient>
          <linearGradient id="gb7-swordGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8c840" />
            <stop offset="50%" stopColor="#d4a820" />
            <stop offset="100%" stopColor="#b89018" />
          </linearGradient>
        </defs>

        {/* Sword — behind shield, tilted */}
        <g transform="rotate(15 190 210)">
          {/* Blade */}
          <path d="M185 30 L190 30 L195 250 L185 250Z" fill="url(#gb7-blade)" stroke="#a8a098" strokeWidth={1} />
          {/* Blade point */}
          <path d="M185 30 L190 10 L195 30Z" fill="#c8c0b8" stroke="#a8a098" strokeWidth={1} />
          {/* Blade center line */}
          <line x1="190" y1="30" x2="190" y2="240" stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
          {/* Guard */}
          <rect x="168" y="248" width="44" height="10" rx="3" fill="url(#gb7-swordGold)" stroke="#b89018" strokeWidth={1} />
          {/* Grip */}
          <rect x="184" y="258" width="12" height="40" rx="2" fill="#4a3020" stroke="#6a5040" strokeWidth={1} />
          {/* Grip wrap */}
          {[265, 275, 285].map((gy) => (
            <line key={gy} x1="184" y1={gy} x2="196" y2={gy - 4} stroke="#8a7060" strokeWidth={1.5} />
          ))}
          {/* Pommel */}
          <circle cx="190" cy="302" r="8" fill="url(#gb7-swordGold)" stroke="#b89018" strokeWidth={1} />
        </g>

        {/* Shield — front */}
        <path d="M190 80 C120 85 70 100 70 140 L70 260 C70 340 130 390 190 410 C250 390 310 340 310 260 L310 140 C310 100 260 85 190 80Z"
          fill="url(#gb7-shield)" stroke="#6a3040" strokeWidth={3} />

        {/* Shield inner border */}
        <path d="M190 100 C135 104 90 115 90 145 L90 255 C90 325 140 370 190 385 C240 370 290 325 290 255 L290 145 C290 115 245 104 190 100Z"
          fill="none" stroke={GOLD} strokeWidth={2} opacity={0.6} />

        {/* Shield emblem — crossed swords */}
        <line x1="155" y1="180" x2="225" y2="280" stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        <line x1="225" y1="180" x2="155" y2="280" stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        {/* Central star */}
        <circle cx="190" cy="230" r="20" fill="none" stroke={GOLD} strokeWidth={2} opacity={0.5} />
        <circle cx="190" cy="230" r="8" fill={GOLD} opacity={0.4} />

        {/* Shield highlight */}
        <path d="M120 120 C150 115 170 112 190 110"
          fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={3} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ─── CHAIN / HANDCUFF (Accent S3 — bottom-third) ───────────────────────────
const ChainIcon: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);

  return (
    <div style={{
      position: "absolute", left: 150, top: 1420,
      transform: `scale(${scale})`, opacity: op,
      filter: "drop-shadow(0 6px 15px rgba(0,0,0,0.15))",
    }}>
      <svg width={200} height={160} viewBox="0 0 200 160">
        <defs>
          <linearGradient id="gb7-chain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6a6060" />
            <stop offset="50%" stopColor="#4a4040" />
            <stop offset="100%" stopColor="#3a3030" />
          </linearGradient>
        </defs>
        {/* Left cuff */}
        <path d="M30 60 C30 30 60 20 80 30 C95 38 95 55 90 65" fill="none" stroke="url(#gb7-chain)" strokeWidth={8} strokeLinecap="round" />
        <path d="M30 60 C30 90 60 100 80 90 C95 82 95 65 90 55" fill="none" stroke="url(#gb7-chain)" strokeWidth={8} strokeLinecap="round" />
        {/* Chain links center */}
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={105 + i * 20} cy={60 + (i % 2 === 0 ? 0 : 5)} rx={12} ry={8}
            fill="none" stroke="url(#gb7-chain)" strokeWidth={5}
            transform={`rotate(${i % 2 === 0 ? 0 : 90} ${105 + i * 20} ${60 + (i % 2 === 0 ? 0 : 5)})`} />
        ))}
        {/* Right cuff */}
        <path d="M170 60 C170 30 140 20 120 30 C105 38 105 55 110 65" fill="none" stroke="url(#gb7-chain)" strokeWidth={8} strokeLinecap="round" />
        <path d="M170 60 C170 90 140 100 120 90 C105 82 105 65 110 55" fill="none" stroke="url(#gb7-chain)" strokeWidth={8} strokeLinecap="round" />
        {/* Keyholes */}
        <circle cx="60" cy="60" r="4" fill="#2a2020" />
        <rect x="58" y="60" width="4" height="8" rx="1" fill="#2a2020" />
        <circle cx="140" cy="60" r="4" fill="#2a2020" />
        <rect x="138" y="60" width="4" height="8" rx="1" fill="#2a2020" />
        {/* Broken chain particle */}
        <line x1="85" y1="110" x2="75" y2="130" stroke="#5a5050" strokeWidth={3} strokeLinecap="round" opacity={0.4} />
        <line x1="115" y1="110" x2="125" y2="128" stroke="#5a5050" strokeWidth={3} strokeLinecap="round" opacity={0.3} />
      </svg>
    </div>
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
//  SCENE 1 — "Bitcoin isn't money."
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

  const cam = useCamera(frame, "gb7s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost text deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="BTC" f={fl} s="gb7gh1" fs={450} x={550} y={150} c="rgba(212,168,32,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + diagonal light */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={200} y={380} w={450} h={550} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb7dt1" />
      </div>

      {/* Z2 — HERO: Bitcoin coin (overlaps grid ~40%) + ACCENT: Cracked bank (bottom-third) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BitcoinCoin frame={fl} delay={6} />
        <CrackedBank frame={fl} delay={14} />
        <StarBurst frame={fl} delay={2} size={380} color={PRIMARY} pos="top-right" />
      </div>

      {/* Z3 — Text (no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 250 }}>
          {[
            { text: "Bitcoin isn't", size: 86, weight: 700, color: GOLD, indent: 0, d: 0 },
            { text: "money.", size: 120, weight: 800, color: TX_DARK, indent: 50, d: 7, accent: true },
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
        <Bokeh f={fl} n={4} c="rgba(212,168,32,0.08)" sd="gb7bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "It's a bet against governments."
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

  const cam = useCamera(frame, "gb7s2");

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
        <Ghost t="GOV" f={fl} s="gb7gh2" fs={300} x={30} y={250} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb7dt2" />
      </div>

      {/* Z2 — HERO: Capitol dome (≥350px, large for dark bg) + ACCENT: Dice + star-bursts cream */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <CapitolDome frame={fl} delay={4} />
        <DiceIcon frame={fl} delay={12} />
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 650 }}>
          {[
            { text: "It's a bet", size: 72, weight: 500, color: TX_ON_DARK, indent: 0, d: 0 },
            { text: "against", size: 110, weight: 800, color: TX_ON_DARK, indent: 30, d: 7, accent: true },
            { text: "governments.", size: 82, weight: 700, color: TX_ON_DARK, indent: 60, d: 14 },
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
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb7bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Governments always fight back."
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

  const cam = useCamera(frame, "gb7s3");

  // "fight back" scale-explode
  const fightP = sp(fl, 6, FPS, SPRINGS.elastic);
  const fightScale = interpolate(fightP, [0, 0.5, 1], [2.2, 1.06, 1]);
  const fightBlur = interpolate(fightP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const fightOp = interpolate(fightP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="LAW" f={fl} s="gb7gh3" fs={420} x={450} y={200} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid (center-left) — shield overlaps it */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={100} y={400} w={450} h={550} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb7dt3" />
      </div>

      {/* Z2 — HERO: Shield+Sword (overlaps grid) + ACCENT: Chain + star-burst bottom-left */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ShieldSword frame={fl} delay={6} />
        <ChainIcon frame={fl} delay={10} />
        <StarBurst frame={fl} delay={1} size={350} color={PRIMARY} pos="bottom-left" />
      </div>

      {/* Z3 — Text: "Governments" + "always" + "fight back." scale-explode */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 250 }}>
          <div style={{
            fontFamily: playfair, fontSize: 68, fontWeight: 500, fontStyle: "italic",
            color: TX_DARK, lineHeight: 1.05, letterSpacing: "-0.01em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            Governments
          </div>
          <div style={{
            fontFamily: playfair, fontSize: 54, fontWeight: 500, fontStyle: "italic",
            color: TX_DARK, lineHeight: 1.05, letterSpacing: "-0.01em", marginLeft: 30,
            opacity: interpolate(fl - 3, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl - 3, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            always
          </div>
          <ChromaticAberration intensity={fightOp * 1.8}>
            <div style={{
              fontFamily: playfair, fontSize: 130, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, lineHeight: 1.05, letterSpacing: "-0.02em",
              marginLeft: 60, opacity: fightOp,
              transform: `scale(${fightScale})`, transformOrigin: "left center",
              filter: `blur(${fightBlur}px)`,
            }}>
              fight back.
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb7bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB7Crypto: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <WhiteFlash frame={frame} center={48} />
      <WhiteFlash frame={frame} center={96} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={GOLD} />
      <LightLeak progress={interpolate(frame, [96, 110, 130], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color={PRIMARY} />
      <ScanLineFlash progress={interpolate(frame, [44, 52], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
      <EdgeBlur intensity={20} color="rgba(45,45,45,0.15)" />
    </AbsoluteFill>
  );
};
