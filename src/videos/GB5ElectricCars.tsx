/**
 * GB5ElectricCars — "Electric cars won't save the planet."
 * Grid Burst template — ITER4 rules: visual overlaps grid, inverted has hero, bottom-third fill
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
const TX_LIGHT = "#6b6560";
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

// ─── ELECTRIC CAR SVG (Hero S1) — 420x350px — OVERLAPS grid ────────────────
const ElectricCar: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.7, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const tilt = interpolate(p, [0, 1], [-8, -2]);
  const breathe = Math.sin(frame * 0.04) * 1;

  return (
    <div style={{
      position: "absolute", right: 80, top: 480,
      transform: `scale(${scale}) rotate(${tilt + breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.2))",
    }}>
      <svg width={420} height={350} viewBox="0 0 420 350">
        <defs>
          <linearGradient id="gb5-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a2030" />
            <stop offset="40%" stopColor="#3a1825" />
            <stop offset="100%" stopColor="#2a1018" />
          </linearGradient>
          <linearGradient id="gb5-window" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a0c8e8" />
            <stop offset="50%" stopColor="#80a8c8" />
            <stop offset="100%" stopColor="#5080a0" />
          </linearGradient>
          <linearGradient id="gb5-undercarriage" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2a2a" />
            <stop offset="100%" stopColor="#1a1a1a" />
          </linearGradient>
        </defs>

        {/* Car body - sleek sedan shape */}
        <path d="M60 200 L80 140 C100 100 140 80 200 75 L300 75 C340 80 360 100 380 140 L395 200 L400 220 L380 240 L40 240 L20 220Z"
          fill="url(#gb5-body)" stroke="#5a3040" strokeWidth={2} />

        {/* Roof / cabin */}
        <path d="M120 140 L145 90 C160 72 190 65 220 65 L290 65 C310 65 330 75 345 90 L360 140Z"
          fill="url(#gb5-body)" stroke="#5a3040" strokeWidth={1.5} />

        {/* Windshield */}
        <path d="M150 135 L165 95 C175 80 195 72 220 72 L265 72 L268 135Z"
          fill="url(#gb5-window)" opacity={0.9} />

        {/* Rear window */}
        <path d="M285 135 L280 78 C300 78 315 82 330 95 L340 135Z"
          fill="url(#gb5-window)" opacity={0.85} />

        {/* Window reflections */}
        <path d="M160 120 L170 95 L190 90 L185 115Z" fill="rgba(255,255,255,0.15)" />
        <path d="M295 120 L290 85 L310 90 L315 115Z" fill="rgba(255,255,255,0.12)" />

        {/* Undercarriage */}
        <rect x="40" y="230" width="340" height="18" rx="6" fill="url(#gb5-undercarriage)" />

        {/* Front wheel */}
        <circle cx="120" cy="248" r="38" fill="#1a1a1a" stroke="#333" strokeWidth={3} />
        <circle cx="120" cy="248" r="28" fill="#2a2a2a" />
        <circle cx="120" cy="248" r="15" fill="#444" stroke="#555" strokeWidth={1} />
        <circle cx="120" cy="248" r="6" fill="#666" />
        {/* Spokes */}
        {[0, 72, 144, 216, 288].map((ang) => (
          <line key={ang} x1={120 + Math.cos(ang * Math.PI / 180) * 15} y1={248 + Math.sin(ang * Math.PI / 180) * 15}
            x2={120 + Math.cos(ang * Math.PI / 180) * 28} y2={248 + Math.sin(ang * Math.PI / 180) * 28}
            stroke="#555" strokeWidth={2} />
        ))}

        {/* Rear wheel */}
        <circle cx="310" cy="248" r="38" fill="#1a1a1a" stroke="#333" strokeWidth={3} />
        <circle cx="310" cy="248" r="28" fill="#2a2a2a" />
        <circle cx="310" cy="248" r="15" fill="#444" stroke="#555" strokeWidth={1} />
        <circle cx="310" cy="248" r="6" fill="#666" />
        {[0, 72, 144, 216, 288].map((ang) => (
          <line key={`r${ang}`} x1={310 + Math.cos(ang * Math.PI / 180) * 15} y1={248 + Math.sin(ang * Math.PI / 180) * 15}
            x2={310 + Math.cos(ang * Math.PI / 180) * 28} y2={248 + Math.sin(ang * Math.PI / 180) * 28}
            stroke="#555" strokeWidth={2} />
        ))}

        {/* Headlights */}
        <ellipse cx="30" cy="210" rx="12" ry="8" fill="#e8e0d0" stroke="#c0b8a8" strokeWidth={1} />
        <ellipse cx="30" cy="210" rx="6" ry="4" fill="#fff" opacity={0.6} />

        {/* Taillights */}
        <rect x="392" y="195" width="10" height="30" rx="3" fill={PRIMARY} opacity={0.8} />

        {/* Charging port indicator (green glow) */}
        <circle cx="55" cy="180" r="6" fill="#40c060" opacity={0.8} />
        <circle cx="55" cy="180" r="10" fill="none" stroke="#40c060" strokeWidth={1} opacity={0.4} />

        {/* Plug cable hanging from front */}
        <path d="M55 186 C50 210 35 230 25 260 C20 275 30 285 45 280" fill="none" stroke="#2a2a2a" strokeWidth={4} strokeLinecap="round" />
        <rect x="38" y="272" width="20" height="14" rx="3" fill="#333" stroke="#555" strokeWidth={1} />
        {/* Prongs */}
        <rect x="42" y="286" width="4" height="8" rx="1" fill="#888" />
        <rect x="50" y="286" width="4" height="8" rx="1" fill="#888" />

        {/* Body highlight */}
        <path d="M90 160 C120 155 200 148 350 155" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
      </svg>
    </div>
  );
};

// ─── BROKEN LIGHTNING BOLT (Accent S1 — bottom-third) ──────────────────────
const BrokenBolt: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const flicker = 0.85 + Math.sin(frame * 0.2) * 0.15;

  return (
    <div style={{
      position: "absolute", left: 160, top: 1420,
      transform: `scale(${scale})`, opacity: op * flicker,
      filter: "drop-shadow(0 6px 16px rgba(168,25,46,0.2))",
    }}>
      <svg width={150} height={200} viewBox="0 0 150 200">
        <defs>
          <linearGradient id="gb5-bolt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8c020" />
            <stop offset="60%" stopColor="#d0a010" />
            <stop offset="100%" stopColor="#a08008" />
          </linearGradient>
        </defs>
        {/* Top half of bolt */}
        <path d="M90 10 L50 85 L75 85 L40 130" fill="none" stroke="url(#gb5-bolt)" strokeWidth={8} strokeLinecap="round" />
        {/* Break gap */}
        {/* Bottom half — offset to show "broken" */}
        <path d="M55 145 L85 145 L55 195" fill="none" stroke="url(#gb5-bolt)" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
        {/* Crack sparks */}
        <circle cx="48" cy="137" r="3" fill="#e8c020" opacity={0.7} />
        <circle cx="62" cy="132" r="2" fill="#e8c020" opacity={0.5} />
        <line x1="42" y1="135" x2="32" y2="128" stroke="#e8c020" strokeWidth={2} opacity={0.4} />
        <line x1="60" y1="128" x2="70" y2="118" stroke="#e8c020" strokeWidth={2} opacity={0.3} />
      </svg>
    </div>
  );
};

// ─── TOXIC DRIP SKULL (Hero S2 — on inverted bg) ───────────────────────────
const ToxicSkull: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 0.5, 1], [1.6, 1.05, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.06) * 1.5;

  return (
    <div style={{
      position: "absolute", right: 80, top: 320,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "center center",
      filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.3))",
    }}>
      <svg width={280} height={300} viewBox="0 0 280 300">
        <defs>
          <radialGradient id="gb5-skull" cx="0.5" cy="0.4" r="0.5">
            <stop offset="0%" stopColor="#f4f0ea" />
            <stop offset="70%" stopColor="#e8e0d8" />
            <stop offset="100%" stopColor="#d0c8c0" />
          </radialGradient>
        </defs>
        {/* Skull outline */}
        <path d="M140 40 C80 40 30 90 30 150 C30 190 50 220 80 240 L80 270 L200 270 L200 240 C230 220 250 190 250 150 C250 90 200 40 140 40Z"
          fill="url(#gb5-skull)" stroke="#c0b8b0" strokeWidth={2} />
        {/* Left eye socket */}
        <ellipse cx="105" cy="140" rx="28" ry="32" fill={BG_ALT} stroke="#a09890" strokeWidth={1.5} />
        {/* Right eye socket */}
        <ellipse cx="175" cy="140" rx="28" ry="32" fill={BG_ALT} stroke="#a09890" strokeWidth={1.5} />
        {/* Nose */}
        <path d="M130 180 L140 200 L150 180Z" fill={BG_ALT} stroke="#a09890" strokeWidth={1} />
        {/* Jaw line */}
        <line x1="95" y1="230" x2="185" y2="230" stroke="#c0b8b0" strokeWidth={1.5} />
        {/* Teeth */}
        {[100, 120, 140, 160, 180].map((tx) => (
          <rect key={tx} x={tx - 6} y={225} width={12} height={20} rx={2}
            fill="#e8e0d8" stroke="#c0b8b0" strokeWidth={1} />
        ))}
        {/* Toxic drips from jaw */}
        <path d="M110 270 C110 280 108 290 112 300" fill="none" stroke="#60c040" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
        <path d="M150 270 C148 285 152 295 150 310" fill="none" stroke="#60c040" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <path d="M185 270 C186 282 183 292 187 305" fill="none" stroke="#60c040" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        {/* Drip drops */}
        <circle cx="112" cy="302" r="4" fill="#60c040" opacity={0.7} />
        <circle cx="150" cy="314" r="5" fill="#60c040" opacity={0.6} />
        <circle cx="187" cy="308" r="3.5" fill="#60c040" opacity={0.5} />
        {/* Warning triangle on forehead */}
        <path d="M140 65 L122 100 L158 100Z" fill="none" stroke="#e8c020" strokeWidth={2.5} />
        <text x="140" y="96" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#e8c020" fontFamily="sans-serif">!</text>
      </svg>
    </div>
  );
};

// ─── WATER DROPLET (Accent S2 — bottom-third on inverted) ──────────────────
const ToxicDrop: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const drip = Math.sin(frame * 0.1) * 3;

  return (
    <div style={{
      position: "absolute", left: 180, top: 1450,
      transform: `scale(${scale}) translateY(${drip}px)`, opacity: op,
      filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.25))",
    }}>
      <svg width={130} height={160} viewBox="0 0 130 160">
        <defs>
          <linearGradient id="gb5-drop" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#80d060" />
            <stop offset="50%" stopColor="#60b040" />
            <stop offset="100%" stopColor="#408020" />
          </linearGradient>
        </defs>
        {/* Droplet shape */}
        <path d="M65 15 C65 15 20 70 20 100 C20 128 40 150 65 150 C90 150 110 128 110 100 C110 70 65 15 65 15Z"
          fill="url(#gb5-drop)" stroke="#508030" strokeWidth={2} />
        {/* Highlight */}
        <ellipse cx="50" cy="85" rx="12" ry="20" fill="rgba(255,255,255,0.2)" transform="rotate(-15 50 85)" />
        {/* Skull mini inside */}
        <circle cx="65" cy="100" r="15" fill="rgba(255,255,255,0.15)" />
        <circle cx="59" cy="96" r="3" fill="rgba(0,0,0,0.3)" />
        <circle cx="71" cy="96" r="3" fill="rgba(0,0,0,0.3)" />
        <path d="M60 108 L65 112 L70 108" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth={1.5} />
      </svg>
    </div>
  );
};

// ─── FACTORY SVG (Hero S3) — 400x400px — OVERLAPS grid ────────────────────
const Factory: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.75, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.03) * 0.8;
  // Smoke drift
  const smokeDrift = frame * 0.5;

  return (
    <div style={{
      position: "absolute", left: 340, top: 850,
      transform: `scale(${scale}) rotate(${breathe}deg)`,
      opacity: op, transformOrigin: "bottom center",
      filter: "drop-shadow(0 14px 35px rgba(0,0,0,0.2))",
    }}>
      <svg width={400} height={450} viewBox="0 0 400 450">
        <defs>
          <linearGradient id="gb5-bldg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a4a4a" />
            <stop offset="60%" stopColor="#3a3a3a" />
            <stop offset="100%" stopColor="#2a2a2a" />
          </linearGradient>
          <linearGradient id="gb5-stack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#555" />
            <stop offset="100%" stopColor="#3a3a3a" />
          </linearGradient>
          <radialGradient id="gb5-smoke" cx="0.5" cy="0.8" r="0.6">
            <stop offset="0%" stopColor="rgba(80,80,80,0.35)" />
            <stop offset="100%" stopColor="rgba(80,80,80,0)" />
          </radialGradient>
        </defs>

        {/* Smoke clouds — animated drift */}
        <g opacity={0.6}>
          <ellipse cx={120 + Math.sin(smokeDrift * 0.02) * 15} cy={40 + Math.cos(smokeDrift * 0.015) * 5} rx="50" ry="25" fill="url(#gb5-smoke)" />
          <ellipse cx={160 + Math.sin(smokeDrift * 0.025 + 1) * 20} cy={20 + Math.cos(smokeDrift * 0.02 + 0.5) * 8} rx="65" ry="30" fill="url(#gb5-smoke)" />
          <ellipse cx={80 + Math.sin(smokeDrift * 0.018 + 2) * 12} cy={55 + Math.cos(smokeDrift * 0.012 + 1) * 6} rx="40" ry="18" fill="url(#gb5-smoke)" />
          <ellipse cx={280 + Math.sin(smokeDrift * 0.022) * 18} cy={60 + Math.cos(smokeDrift * 0.016) * 7} rx="55" ry="22" fill="url(#gb5-smoke)" />
          <ellipse cx={320 + Math.sin(smokeDrift * 0.02 + 1.5) * 15} cy={35 + Math.cos(smokeDrift * 0.018 + 1) * 5} rx="45" ry="20" fill="url(#gb5-smoke)" />
        </g>

        {/* Smokestacks */}
        <rect x="90" y="90" width="30" height="150" rx="3" fill="url(#gb5-stack)" stroke="#666" strokeWidth={1} />
        <rect x="140" y="70" width="35" height="170" rx="3" fill="url(#gb5-stack)" stroke="#666" strokeWidth={1} />
        <rect x="280" y="100" width="28" height="140" rx="3" fill="url(#gb5-stack)" stroke="#666" strokeWidth={1} />

        {/* Stack caps */}
        <rect x="85" y="85" width="40" height="10" rx="2" fill="#666" />
        <rect x="134" y="64" width="47" height="12" rx="2" fill="#666" />
        <rect x="274" y="94" width="40" height="10" rx="2" fill="#666" />

        {/* Main building */}
        <rect x="40" y="240" width="320" height="180" rx="4" fill="url(#gb5-bldg)" stroke="#555" strokeWidth={2} />

        {/* Sawtooth roof */}
        <path d="M40 240 L100 190 L100 240 L180 190 L180 240 L260 190 L260 240 L360 240" fill="url(#gb5-bldg)" stroke="#555" strokeWidth={1.5} />

        {/* Windows (yellow glow = active) */}
        {[[70, 280], [120, 280], [170, 280], [220, 280], [270, 280], [320, 280],
          [70, 340], [120, 340], [170, 340], [220, 340], [270, 340], [320, 340]].map(([wx, wy], i) => (
          <rect key={i} x={wx} y={wy} width={30} height={25} rx={2}
            fill={i % 3 === 0 ? "#e8c050" : "#2a2a2a"} stroke="#555" strokeWidth={1}
            opacity={i % 3 === 0 ? 0.7 : 0.5} />
        ))}

        {/* Ground line */}
        <rect x="0" y="415" width="400" height="35" rx="0" fill="#3a3530" />
        <rect x="0" y="415" width="400" height="4" fill="#555" opacity={0.3} />
      </svg>
    </div>
  );
};

// ─── BLINDFOLD EYE (Accent S3) ──────────────────────────────────────────────
const BlindEye: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1]);

  return (
    <div style={{
      position: "absolute", right: 100, top: 320,
      transform: `scale(${scale})`, opacity: op,
      filter: "drop-shadow(0 6px 15px rgba(0,0,0,0.12))",
    }}>
      <svg width={140} height={100} viewBox="0 0 140 100">
        {/* Eye shape */}
        <path d="M10 50 Q70 10 130 50 Q70 90 10 50Z" fill="#f0ede8" stroke={TX_DARK} strokeWidth={2.5} />
        {/* Iris */}
        <circle cx="70" cy="50" r="18" fill="#4a3020" stroke={TX_DARK} strokeWidth={1} />
        <circle cx="70" cy="50" r="8" fill="#0a0a0a" />
        <circle cx="64" cy="44" r="3" fill="#fff" opacity={0.6} />
        {/* Strike-through line (blindfold) */}
        <line x1="0" y1="50" x2="140" y2="50" stroke={PRIMARY} strokeWidth={6} opacity={0.8} />
        <line x1="0" y1="50" x2="140" y2="50" stroke="#fff" strokeWidth={2} opacity={0.2} />
      </svg>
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
//  SCENE 1 — "Electric cars won't save the planet."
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

  const cam = useCamera(frame, "gb5s1");

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost text deep bg */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="EV" f={fl} s="gb5gh1" fs={450} x={550} y={150} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + diagonal light (grid at center-left, car will overlap it) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={200} y={380} w={450} h={550} frame={fl} delay={2} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb5dt1" />
      </div>

      {/* Z2 — HERO: Electric car (overlaps grid by ~40%) + ACCENT: Broken bolt (bottom-third) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ElectricCar frame={fl} delay={6} />
        <BrokenBolt frame={fl} delay={14} />
        <StarBurst frame={fl} delay={2} size={380} color={PRIMARY} pos="top-right" />
      </div>

      {/* Z3 — Text (no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 250 }}>
          {[
            { text: "Electric cars", size: 86, weight: 700, color: PRIMARY, indent: 0, d: 0 },
            { text: "won't save", size: 72, weight: 500, color: TX_DARK, indent: 50, d: 7 },
            { text: "the planet.", size: 120, weight: 800, color: TX_DARK, indent: 90, d: 14, accent: true },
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
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb5bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Inverted: "Lithium mines poison rivers."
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

  const cam = useCamera(frame, "gb5s2");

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
        <Ghost t="LITHIUM" f={fl} s="gb5gh2" fs={200} x={30} y={250} c="rgba(244,240,234,0.04)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} inv />
        <Dots f={fl} n={5} c="rgba(244,240,234,0.05)" sd="gb5dt2" />
      </div>

      {/* Z2 — HERO: Toxic skull + ACCENT: Toxic drop (bottom-third) + star-bursts */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ToxicSkull frame={fl} delay={4} />
        <ToxicDrop frame={fl} delay={12} />
        <StarBurst frame={fl} delay={0} size={320} color={TX_ON_DARK} pos="top-left" />
        <StarBurst frame={fl} delay={3} size={280} color={TX_ON_DARK} pos="bottom-right" />
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 120, top: 650 }}>
          {[
            { text: "Lithium mines", size: 78, weight: 700, color: TX_ON_DARK, indent: 0, d: 0 },
            { text: "poison", size: 120, weight: 800, color: TX_ON_DARK, indent: 50, d: 7, accent: true },
            { text: "rivers.", size: 96, weight: 700, color: TX_ON_DARK, indent: 90, d: 14 },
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
        <Bokeh f={fl} n={5} c="rgba(244,240,234,0.06)" sd="gb5bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "They just moved the pollution."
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

  const cam = useCamera(frame, "gb5s3");

  // "moved" scale-explode
  const movedP = sp(fl, 6, FPS, SPRINGS.elastic);
  const movedScale = interpolate(movedP, [0, 0.5, 1], [2.2, 1.06, 1]);
  const movedBlur = interpolate(movedP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const movedOp = interpolate(movedP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: fadeOut,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="SMOG" f={fl} s="gb5gh3" fs={420} x={450} y={200} c="rgba(168,25,46,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid (center-left) — factory overlaps it */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <DiagonalLight frame={fl} dur={E - S} />
        <FloatingGrid x={100} y={400} w={450} h={550} frame={fl} delay={2} />
        <CurvedSLine frame={fl} delay={4} />
        <Dots f={fl} n={6} c="rgba(168,25,46,0.05)" sd="gb5dt3" />
      </div>

      {/* Z2 — HERO: Factory (overlaps grid) + ACCENT: Blind eye + star-burst bottom-left */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Factory frame={fl} delay={6} />
        <BlindEye frame={fl} delay={10} />
        <StarBurst frame={fl} delay={1} size={350} color={PRIMARY} pos="bottom-left" />
      </div>

      {/* Z3 — Text: "They just" + "moved" scale-explode + "the pollution." */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, top: 300 }}>
          <div style={{
            fontFamily: playfair, fontSize: 54, fontWeight: 500, fontStyle: "italic",
            color: TX_DARK, lineHeight: 1.05, letterSpacing: "-0.01em",
            opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            They just
          </div>
          <ChromaticAberration intensity={movedOp * 1.8}>
            <div style={{
              fontFamily: playfair, fontSize: 140, fontWeight: 800, fontStyle: "italic",
              color: PRIMARY, lineHeight: 1.05, letterSpacing: "-0.02em",
              marginLeft: 40, opacity: movedOp,
              transform: `scale(${movedScale})`, transformOrigin: "left center",
              filter: `blur(${movedBlur}px)`,
            }}>
              moved
            </div>
          </ChromaticAberration>
          <div style={{
            fontFamily: playfair, fontSize: 78, fontWeight: 700, fontStyle: "italic",
            color: TX_DARK, marginLeft: 80, lineHeight: 1.05, letterSpacing: "-0.02em",
            opacity: interpolate(fl - 14, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(fl - 14, [0, 6], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          }}>
            the pollution.
          </div>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(168,25,46,0.08)" sd="gb5bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GB5ElectricCars: React.FC = () => {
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
