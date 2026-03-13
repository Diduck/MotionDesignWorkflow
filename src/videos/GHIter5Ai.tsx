/**
 * GHIter5Ai — AI Won't Replace You But... (Golden Hustle template)
 * Iteration 5: blob hold 10% (rule 26), scene visible 30+ frames (rule 27),
 * text delay=0 for non-hook scenes (rule 28)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { SplitReveal, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED = "#D43030";
const FPS = 24;

const FAST_OPEN = { stiffness: 120, damping: 18, mass: 0.8 };
const INSTANT_HERO = { stiffness: 280, damping: 14, mass: 0.4 };

const useCamera = (frame: number) => ({
  wX: noise2D("gh5cX", frame * 0.012, 0) * 10,
  wY: noise2D("gh5cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("gh5cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxStyle = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { transform: `translate(${c.wX * f}px, ${c.wY * f}px)` };
};

// ─── BRAIN WITH CIRCUIT LINES (600×700) ─────────────────────────────────────
const BrainCircuit: React.FC<{ frame: number }> = ({ frame }) => {
  const p = sp(frame, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const opacity = Math.max(0.7, interpolate(p, [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" }));
  const pulse = Math.sin(frame * 0.08) * 0.15 + 0.5;

  return (
    <div style={{
      position: "absolute", left: 240, top: 180,
      width: 600, height: 700,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={600} height={700} viewBox="0 0 300 350">
        <defs>
          <filter id="gh5-brain-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="28" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh5-brain-halo" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.2" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Halo */}
        <ellipse cx="150" cy="175" rx="200" ry="220" fill="url(#gh5-brain-halo)" />
        {/* Pulse rings */}
        {[140, 180, 220].map((r, i) => (
          <circle key={i} cx="150" cy="175" r={r} fill="none"
            stroke={NEON} strokeWidth={1.5}
            opacity={(0.15 - i * 0.04) + Math.sin(frame * 0.06 + i * 1.2) * 0.05} />
        ))}
        {/* Brain outline — left organic hemisphere */}
        <path d="M150 30 C100 30, 40 70, 35 130 C30 180, 50 240, 70 270 C85 295, 120 320, 150 320"
          fill="none" stroke={NEON} strokeWidth={4} filter="url(#gh5-brain-glow)" />
        {/* Brain folds (left) */}
        <path d="M80 100 C95 90, 120 100, 130 120" fill="none" stroke={NEON} strokeWidth={2} opacity={0.5} />
        <path d="M60 150 C80 140, 110 155, 120 175" fill="none" stroke={NEON} strokeWidth={2} opacity={0.5} />
        <path d="M65 200 C85 190, 115 200, 130 220" fill="none" stroke={NEON} strokeWidth={2} opacity={0.5} />
        <path d="M80 250 C100 240, 125 250, 140 270" fill="none" stroke={NEON} strokeWidth={2} opacity={0.4} />
        {/* Brain outline — right geometric hemisphere */}
        <path d="M150 30 C200 30, 260 70, 265 130 C270 180, 250 240, 230 270 C215 295, 180 320, 150 320"
          fill="none" stroke={NEON} strokeWidth={4} filter="url(#gh5-brain-glow)" />
        {/* Circuit grid lines (right) */}
        <line x1="170" y1="70" x2="170" y2="280" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
        <line x1="200" y1="60" x2="200" y2="290" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
        <line x1="230" y1="80" x2="230" y2="270" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        <line x1="155" y1="120" x2="250" y2="120" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
        <line x1="155" y1="180" x2="260" y2="180" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
        <line x1="155" y1="240" x2="245" y2="240" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        {/* Circuit nodes (right hemisphere) */}
        {[
          [170, 120], [200, 120], [230, 120],
          [170, 180], [200, 180], [230, 180],
          [170, 240], [200, 240],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={4}
            fill={NEON} opacity={0.4 + Math.sin(frame * 0.15 + i * 0.8) * 0.25} />
        ))}
        {/* Center divider line */}
        <line x1="150" y1="40" x2="150" y2="310" stroke={NEON} strokeWidth={2} opacity={0.2} />
        {/* Brain fill */}
        <path d="M150 35 C100 35, 45 75, 40 135 C35 185, 55 245, 75 275 C90 300, 125 322, 150 322 C175 322, 210 300, 225 275 C245 245, 265 185, 260 135 C255 75, 200 35, 150 35 Z"
          fill="rgba(10,8,0,0.75)" />
        {/* Re-draw strokes on top of fill */}
        <path d="M150 35 C100 35, 45 75, 40 135 C35 185, 55 245, 75 275 C90 300, 125 322, 150 322 C175 322, 210 300, 225 275 C245 245, 265 185, 260 135 C255 75, 200 35, 150 35 Z"
          fill="none" stroke={NEON} strokeWidth={4} filter="url(#gh5-brain-glow)" />
        {/* Inner glow */}
        <circle cx="150" cy="175" r={50 + Math.sin(frame * 0.08) * 10}
          fill={NEON} opacity={pulse * 0.06} />
      </svg>
    </div>
  );
};

// ─── CROSSHAIR/SCOPE (550×550) ──────────────────────────────────────────────
const Crosshair: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const p = sp(localF, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const opacity = Math.max(0.7, interpolate(p, [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" }));
  const rotation = localF * 0.5;
  const centerPulse = 0.5 + Math.sin(frame * 0.12) * 0.3;

  return (
    <div style={{
      position: "absolute", left: 265, top: 250,
      width: 550, height: 550,
      transform: `scale(${scale}) rotate(${rotation}deg)`, opacity,
      transformOrigin: "center center",
    }}>
      <svg width={550} height={550} viewBox="0 0 275 275">
        <defs>
          <filter id="gh5-cross-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh5-cross-halo" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.18" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="137" cy="137" rx="180" ry="180" fill="url(#gh5-cross-halo)" />
        {/* Concentric rings */}
        {[110, 85, 55].map((r, i) => (
          <circle key={i} cx="137" cy="137" r={r}
            fill="none" stroke={NEON} strokeWidth={3 - i * 0.5}
            opacity={0.5 - i * 0.1} filter="url(#gh5-cross-glow)" />
        ))}
        {/* Crosshair lines */}
        <line x1="137" y1="10" x2="137" y2="70" stroke={NEON} strokeWidth={3} opacity={0.7} />
        <line x1="137" y1="204" x2="137" y2="264" stroke={NEON} strokeWidth={3} opacity={0.7} />
        <line x1="10" y1="137" x2="70" y2="137" stroke={NEON} strokeWidth={3} opacity={0.7} />
        <line x1="204" y1="137" x2="264" y2="137" stroke={NEON} strokeWidth={3} opacity={0.7} />
        {/* Center dot */}
        <circle cx="137" cy="137" r="8" fill={RED} opacity={centerPulse} />
        <circle cx="137" cy="137" r="12" fill="none" stroke={RED} strokeWidth={2} opacity={centerPulse * 0.5} />
        {/* Target person icon (simplified) */}
        <circle cx="137" cy="120" r="12" fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.6} />
        <path d="M137 135 L137 170 M120 148 L154 148 M125 175 L137 170 L149 175"
          fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.5} />
        {/* Tick marks */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30) * Math.PI / 180;
          const r1 = 105, r2 = 115;
          return (
            <line key={i}
              x1={137 + Math.cos(angle) * r1} y1={137 + Math.sin(angle) * r1}
              x2={137 + Math.cos(angle) * r2} y2={137 + Math.sin(angle) * r2}
              stroke={NEON} strokeWidth={2} opacity={0.35} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── LIGHTNING BOLT (500×1000) ──────────────────────────────────────────────
const LightningBolt: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const p = sp(localF, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.8, 1]);
  const opacity = Math.max(0.7, interpolate(p, [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" }));
  const flicker = 0.85 + Math.sin(frame * 0.3) * 0.15;

  return (
    <div style={{
      position: "absolute", left: 290, top: 100,
      width: 500, height: 1100,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={500} height={1100} viewBox="0 0 250 550">
        <defs>
          <filter id="gh5-bolt-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={NEON} floodOpacity="0.6" />
            <feDropShadow dx="0" dy="0" stdDeviation="28" floodColor={NEON} floodOpacity="0.25" />
          </filter>
          <radialGradient id="gh5-bolt-halo" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.22" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gh5-bolt-fill" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.3" />
            <stop offset="50%" stopColor="rgba(10,8,0,0.9)" />
            <stop offset="100%" stopColor="rgba(10,8,0,0.95)" />
          </linearGradient>
        </defs>
        {/* Halo */}
        <ellipse cx="125" cy="275" rx="180" ry="300" fill="url(#gh5-bolt-halo)" />
        {/* Upward arrows behind (subtle) */}
        <path d="M90 400 L125 340 L160 400 M90 350 L125 290 L160 350"
          fill="none" stroke={NEON} strokeWidth={2} opacity={0.08} />
        <path d="M70 450 L125 370 L180 450"
          fill="none" stroke={NEON} strokeWidth={2} opacity={0.05} />
        {/* Main lightning bolt */}
        <path d="M145 20 L90 200 L140 190 L75 420 L170 240 L120 250 L175 20 Z"
          fill="url(#gh5-bolt-fill)" stroke={NEON} strokeWidth={5}
          filter="url(#gh5-bolt-glow)" opacity={flicker} />
        {/* Inner highlight */}
        <path d="M140 50 L100 190 L135 185 L90 380 L155 250 L125 255 L165 50 Z"
          fill={NEON} opacity={0.06} />
        {/* Branch forks */}
        <path d="M90 200 L50 260 L70 255 L40 310"
          fill="none" stroke={NEON} strokeWidth={3} opacity={0.5 * flicker}
          filter="url(#gh5-bolt-glow)" />
        <path d="M170 240 L210 280 L195 278 L220 320"
          fill="none" stroke={NEON} strokeWidth={3} opacity={0.45 * flicker}
          filter="url(#gh5-bolt-glow)" />
        <path d="M75 420 L55 460 L65 455 L45 490"
          fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.4 * flicker} />
        <path d="M75 420 L95 465 L88 460 L105 500"
          fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.35 * flicker} />
        {/* Spark particles at tip */}
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i * 60 + frame * 3) * Math.PI / 180;
          const dist = 20 + Math.sin(frame * 0.2 + i) * 10;
          return (
            <circle key={i}
              cx={75 + Math.cos(angle) * dist}
              cy={420 + Math.sin(angle) * dist}
              r={2 + Math.sin(frame * 0.3 + i * 2) * 1}
              fill={NEON} opacity={0.4 + Math.sin(frame * 0.15 + i) * 0.2} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── BLOB TRANSITION (rule 26: hold 10%) ────────────────────────────────────
const BlobTransition: React.FC<{
  frame: number; start: number; duration?: number; label?: string; seed?: string;
}> = ({ frame, start, duration = 18, label, seed = "gh5blob" }) => {
  const localF = frame - start;
  if (localF < 0 || localF > duration) return null;
  // Rule 26: expand 45%, hold 10%, recede 45%
  const expandEnd = duration * 0.45;
  const holdEnd = duration * 0.55; // 45% + 10%
  let coverage: number;
  if (localF < expandEnd) {
    coverage = interpolate(localF, [0, expandEnd], [0, 1], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (localF < holdEnd) { coverage = 1; }
  else {
    coverage = interpolate(localF, [holdEnd, duration], [1, 0], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }
  if (coverage < 0.01) return null;

  const numPoints = 24;
  const cx = 540, cy = 960, baseR = coverage * 1400;
  const points = Array.from({ length: numPoints }, (_, i) => {
    const angle = (i / numPoints) * Math.PI * 2;
    const noiseVal = noise2D(seed, i * 0.25, localF * 0.06) * 0.42;
    const r = baseR * (1 + noiseVal);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(" ");

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`${seed}-bf`}><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id={`${seed}-bc`}><polygon points={points} /></clipPath>
        </defs>
        <polygon points={points} fill="#6B5A1A" filter={`url(#${seed}-bf)`} opacity={0.7} />
        <rect width={1080} height={1920} fill={BLOB_COLOR} clipPath={`url(#${seed}-bc)`} />
      </svg>
      {/* Label appears at coverage > 0.85 (rule 26) */}
      {label && coverage > 0.85 && (
        <div style={{
          position: "absolute", top: "45%", left: "50%",
          transform: "translate(-50%, -50%)", textAlign: "center", zIndex: 101,
        }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 180, color: TX_WHITE }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── CIRCUIT NODE THREAD ────────────────────────────────────────────────────
const CircuitThread: React.FC<{ frame: number }> = ({ frame }) => {
  const count = frame < 48 ? 1 : frame < 96 ? 2 : 3;
  const opacity = interpolate(frame, [2, 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", top: 50, left: 0, width: 1080, zIndex: 15,
      opacity, display: "flex", justifyContent: "center", gap: 20,
    }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{
          width: 16, height: 16, borderRadius: "50%",
          backgroundColor: NEON,
          boxShadow: `0 0 8px ${NEON}, 0 0 16px rgba(255,228,77,0.3)`,
          opacity: 0.7 + Math.sin(frame * 0.12 + i * 1.5) * 0.3,
        }} />
      ))}
      {/* Connecting lines */}
      {count > 1 && (
        <div style={{
          position: "absolute", top: 7, left: "50%",
          width: (count - 1) * 36, height: 2,
          transform: `translateX(-${(count - 1) * 18}px)`,
          background: NEON, opacity: 0.2,
        }} />
      )}
    </div>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; scene: number }> = ({ frame, scene }) => {
  const progress = interpolate(frame, [0, 143], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 180, top: 1550, width: 720, height: 4, zIndex: 3 }}>
      <div style={{
        width: `${progress * 100}%`, height: "100%",
        background: `linear-gradient(90deg, ${NEON}, rgba(255,228,77,0.1))`,
        borderRadius: 2, boxShadow: `0 0 12px ${NEON}`, opacity: 0.4,
      }} />
      <div style={{ display: "flex", gap: 24, marginTop: 20, justifyContent: "center" }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: "50%",
            backgroundColor: i <= scene ? NEON : "rgba(255,228,77,0.15)",
            opacity: 0.6 + Math.sin(frame * 0.1 + i) * 0.2,
          }} />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1Brain: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  if (frame < 0 || frame > END + 8) return null;
  const fl = frame;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const exitP = interpolate(fl, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const zoomIn = interpolate(fl, [0, END], [1, 1.05], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="AI" f={fl} s="gh5g1" fs={400} x={-40} y={300} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh5dt1" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BrainCircuit frame={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 950 }}>
          <SplitReveal text="AI WON'T" delay={3} fontSize={148} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1120 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 128, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>REPLACE YOU</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh5bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Crosshair: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 48, END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TARGET" f={fl} s="gh5g2" fs={280} x={30} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(255,228,77,0.12)" sd="gh5dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Crosshair frame={frame} localF={fl} />
      </div>
      {/* Rule 28: delay=0 for non-hook scene — text ready before blob recedes */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 980 }}>
          <SplitReveal text="SOMEONE" delay={0} fontSize={148} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1160 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 118, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>USING AI WILL</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={NEON} sd="gh5bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Lightning: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96, END = 143;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const zoomOut = interpolate(fl, [0, END - START], [1, 1.1], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${zoomOut * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="POWER" f={fl} s="gh5g3" fs={350} x={-30} y={400} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh5dt3" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <LightningBolt frame={frame} localF={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1020 }}>
          <SplitReveal text="ADAPT" delay={0} fontSize={158} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1200 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 178, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>OR DIE</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh5bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GHIter5Ai: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
    }}>
      <Scene1Brain frame={frame} />
      <Scene2Crosshair frame={frame} />
      <Scene3Lightning frame={frame} />

      {/* Blob transitions (rule 26: 18 frames, hold 10%) */}
      <BlobTransition frame={frame} start={36} duration={18} label="2" seed="gh5b1" />
      <BlobTransition frame={frame} start={84} duration={18} label="3" seed="gh5b2" />

      <CircuitThread frame={frame} />
      <LowerDeco frame={frame} scene={frame < 48 ? 0 : frame < 96 ? 1 : 2} />

      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,8,0,0.6)" />
      <LightLeak progress={frame / 143} />
      <ScanLineFlash progress={frame / 143} />
    </AbsoluteFill>
  );
};
