/**
 * GHIter4Apps — Delete These 3 Apps Now (Golden Hustle template)
 * Iteration 4: frame-1 visible (rule 23), no text-only scenes (rule 24), oversized geometric SVG (rule 25)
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

// Rule 12: FAST camera open
const FAST_OPEN = { stiffness: 120, damping: 18, mass: 0.8 };
// Rule 14: INSTANT hero spring
const HERO_SPRING = { stiffness: 200, damping: 16, mass: 0.5 };
// Rule 23: hero visible at frame 1 — even faster
const INSTANT_HERO = { stiffness: 280, damping: 14, mass: 0.4 };

const useCamera = (frame: number) => ({
  wX: noise2D("gh4cX", frame * 0.012, 0) * 10,
  wY: noise2D("gh4cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("gh4cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxStyle = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { transform: `translate(${c.wX * f}px, ${c.wY * f}px)` };
};

// ─── PHONE WITH RED X (hero visual — 540×1050, fills 55% of frame height) ───
const PhoneX: React.FC<{ frame: number }> = ({ frame }) => {
  // Rule 23: visible from frame 0 at 0.6 opacity minimum
  const p = sp(frame, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const opacity = Math.max(0.6, interpolate(p, [0, 0.3], [0.6, 1], { extrapolateRight: "clamp" }));
  const glowPulse = 0.4 + Math.sin(frame * 0.08) * 0.15;

  return (
    <div style={{
      position: "absolute", left: 270, top: 200,
      width: 540, height: 1050,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={540} height={1050} viewBox="0 0 270 525">
        <defs>
          <filter id="gh4-phone-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh4-phone-halo" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.18" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Halo behind phone (rule 25: compensate geometric flatness) */}
        <ellipse cx="135" cy="262" rx="200" ry="300" fill="url(#gh4-phone-halo)" />
        {/* Phone body */}
        <rect x="30" y="20" width="210" height="485" rx="30" ry="30"
          fill="rgba(10,8,0,0.9)" stroke={NEON} strokeWidth={5}
          filter="url(#gh4-phone-glow)" />
        {/* Screen */}
        <rect x="45" y="55" width="180" height="420" rx="6" ry="6"
          fill="rgba(26,21,0,0.7)" />
        {/* Notch */}
        <rect x="100" y="25" width="70" height="10" rx="5" fill="rgba(26,21,0,0.8)" />
        {/* Side button */}
        <rect x="240" y="130" width="6" height="40" rx="2" fill="rgba(10,8,0,0.8)" stroke={NEON} strokeWidth={1.5} />
        {/* RED X across screen */}
        <line x1="60" y1="80" x2="210" y2="450" stroke={RED} strokeWidth={12} strokeLinecap="round"
          opacity={interpolate(frame, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        <line x1="210" y1="80" x2="60" y2="450" stroke={RED} strokeWidth={12} strokeLinecap="round"
          opacity={interpolate(frame, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        {/* Concentric rings behind (visual mass) */}
        {[180, 240, 300].map((r, i) => (
          <circle key={i} cx="135" cy="262" r={r} fill="none"
            stroke={NEON} strokeWidth={1.5}
            opacity={(0.15 - i * 0.04) + Math.sin(frame * 0.06 + i) * 0.03} />
        ))}
      </svg>
    </div>
  );
};

// ─── BROKEN CHAIN (hero visual — 520×1200, fills 62% frame height) ──────────
const BrokenChain: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const p = sp(localF, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.8, 1]);
  const opacity = Math.max(0.6, interpolate(p, [0, 0.3], [0.6, 1], { extrapolateRight: "clamp" }));

  // Shard animation for center link
  const shardProgress = interpolate(localF, [4, 40], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", left: 280, top: 150,
      width: 520, height: 1200,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={520} height={1200} viewBox="0 0 260 600">
        <defs>
          <filter id="gh4-chain-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh4-chain-halo" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.15" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Halo */}
        <ellipse cx="130" cy="300" rx="180" ry="320" fill="url(#gh4-chain-halo)" />
        {/* Top link (intact) */}
        <ellipse cx="130" cy="140" rx="60" ry="80" fill="none"
          stroke={NEON} strokeWidth={8} filter="url(#gh4-chain-glow)" />
        <ellipse cx="130" cy="140" rx="60" ry="80" fill="rgba(10,8,0,0.7)" />
        <ellipse cx="130" cy="140" rx="60" ry="80" fill="none" stroke={NEON} strokeWidth={8} />
        {/* Center link (shattering) */}
        {[
          { dx: -40, dy: -30, rot: -25 },
          { dx: 35, dy: -20, rot: 30 },
          { dx: -25, dy: 25, rot: -40 },
          { dx: 30, dy: 35, rot: 15 },
          { dx: 0, dy: -45, rot: 50 },
          { dx: -15, dy: 40, rot: -60 },
        ].map((shard, i) => (
          <g key={i} transform={`translate(${130 + shard.dx * shardProgress}, ${300 + shard.dy * shardProgress}) rotate(${shard.rot * shardProgress})`}>
            <path d={`M-12,-18 L8,-22 L15,5 L-8,20 Z`}
              fill="rgba(10,8,0,0.8)" stroke={NEON} strokeWidth={3}
              opacity={1 - shardProgress * 0.4} />
          </g>
        ))}
        {/* Flash at break point */}
        <circle cx="130" cy="300" r={20 + shardProgress * 40}
          fill={NEON} opacity={Math.max(0, 0.5 - shardProgress * 0.5)} />
        {/* Bottom link (intact) */}
        <ellipse cx="130" cy="460" rx="60" ry="80" fill="none"
          stroke={NEON} strokeWidth={8} filter="url(#gh4-chain-glow)" />
        <ellipse cx="130" cy="460" rx="60" ry="80" fill="rgba(10,8,0,0.7)" />
        <ellipse cx="130" cy="460" rx="60" ry="80" fill="none" stroke={NEON} strokeWidth={8} />
      </svg>
    </div>
  );
};

// ─── ROCKET (hero visual — 500×1050, fills 55% frame height) ────────────────
const Rocket: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const p = sp(localF, 0, FPS, INSTANT_HERO);
  const baseY = interpolate(p, [0, 1], [80, 0]);
  const opacity = Math.max(0.6, interpolate(p, [0, 0.3], [0.6, 1], { extrapolateRight: "clamp" }));
  const bob = Math.sin(frame * 0.105) * 6;
  const flameFlicker = 0.85 + Math.sin(frame * 0.4) * 0.15;

  return (
    <div style={{
      position: "absolute", left: 290, top: 180 + baseY + bob,
      width: 500, height: 1050,
      opacity,
    }}>
      <svg width={500} height={1050} viewBox="0 0 250 525">
        <defs>
          <filter id="gh4-rocket-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh4-rocket-halo" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.20" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gh4-flame-grad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={RED} />
            <stop offset="70%" stopColor="#FF6B00" stopOpacity="0.7" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {/* Halo */}
        <ellipse cx="125" cy="250" rx="180" ry="280" fill="url(#gh4-rocket-halo)" />
        {/* Speed lines behind */}
        {[
          { x: 55, len: 120, delay: 0 }, { x: 80, len: 80, delay: 3 },
          { x: 170, len: 100, delay: 1 }, { x: 195, len: 70, delay: 4 },
          { x: 40, len: 60, delay: 2 }, { x: 210, len: 90, delay: 5 },
        ].map((l, i) => {
          const lineOp = interpolate(localF, [l.delay, l.delay + 12], [0, 0.25], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const lineY = 200 + i * 40 + localF * 2;
          return (
            <line key={i} x1={l.x} y1={lineY} x2={l.x} y2={lineY + l.len}
              stroke={NEON} strokeWidth={2} opacity={lineOp} strokeLinecap="round" />
          );
        })}
        {/* Upward double arrow behind (semi-transparent) */}
        <path d="M125 80 L165 160 L145 160 L145 320 L105 320 L105 160 L85 160 Z"
          fill={NEON} opacity={0.08} />
        <path d="M125 30 L175 130 L155 130 L155 340 L95 340 L95 130 L75 130 Z"
          fill={NEON} opacity={0.04} />
        {/* Rocket body */}
        <path d="M125 40 C125 40, 90 100, 85 180 L85 380 L165 380 L165 180 C160 100, 125 40, 125 40 Z"
          fill="rgba(10,8,0,0.9)" stroke={NEON} strokeWidth={5}
          filter="url(#gh4-rocket-glow)" />
        {/* Nose cone highlight */}
        <path d="M125 50 C115 80, 100 130, 95 180 L125 170 Z"
          fill="rgba(255,228,77,0.08)" />
        {/* Window */}
        <circle cx="125" cy="200" r="22" fill="rgba(26,21,0,0.8)"
          stroke={NEON} strokeWidth={3} />
        <circle cx="120" cy="195" r="8" fill={NEON} opacity={0.15} />
        {/* Delta fins */}
        <path d="M85 340 L50 420 L85 400 Z"
          fill="rgba(10,8,0,0.85)" stroke={NEON} strokeWidth={3} />
        <path d="M165 340 L200 420 L165 400 Z"
          fill="rgba(10,8,0,0.85)" stroke={NEON} strokeWidth={3} />
        {/* Exhaust flames */}
        <g transform={`translate(125, 400) scale(${flameFlicker}, 1)`}>
          <path d="M-30,0 C-25,40 -10,80 0,120 C10,80 25,40 30,0 Z"
            fill="url(#gh4-flame-grad)" opacity={0.85} />
          <path d="M-18,0 C-14,30 -5,60 0,90 C5,60 14,30 18,0 Z"
            fill={RED} opacity={0.6} />
        </g>
        {/* Detail lines on body */}
        <line x1="95" y1="260" x2="155" y2="260" stroke={NEON} strokeWidth={2} opacity={0.3} />
        <line x1="95" y1="320" x2="155" y2="320" stroke={NEON} strokeWidth={2} opacity={0.3} />
      </svg>
    </div>
  );
};

// ─── BLOB TRANSITION ────────────────────────────────────────────────────────
const BlobTransition: React.FC<{
  frame: number; start: number; duration?: number; label?: string;
}> = ({ frame, start, duration = 24, label }) => {
  const localF = frame - start;
  if (localF < 0 || localF > duration) return null;
  const expandPhase = duration * 0.4;
  const holdPhase = duration * 0.25;
  let coverage: number;
  if (localF < expandPhase) {
    coverage = interpolate(localF, [0, expandPhase], [0, 1], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (localF < expandPhase + holdPhase) { coverage = 1; }
  else {
    coverage = interpolate(localF, [expandPhase + holdPhase, duration], [1, 0], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }
  if (coverage < 0.01) return null;

  const numPoints = 24;
  const cx = 540, cy = 960, baseR = coverage * 1400;
  const points = Array.from({ length: numPoints }, (_, i) => {
    const angle = (i / numPoints) * Math.PI * 2;
    const noiseVal = noise2D("gh4blob", i * 0.25, localF * 0.06) * 0.42;
    const r = baseR * (1 + noiseVal);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(" ");

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gh4-bf"><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id="gh4-bc"><polygon points={points} /></clipPath>
        </defs>
        <polygon points={points} fill="#6B5A1A" filter="url(#gh4-bf)" opacity={0.7} />
        <rect width={1080} height={1920} fill={BLOB_COLOR} clipPath="url(#gh4-bc)" />
      </svg>
      {label && coverage > 0.5 && (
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

// ─── X-MARK THREAD (accumulates across scenes) ─────────────────────────────
const XThread: React.FC<{ frame: number }> = ({ frame }) => {
  const count = frame < 48 ? 1 : frame < 96 ? 2 : 3;
  const opacity = interpolate(frame, [2, 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", right: 80, top: 70, zIndex: 15, opacity, display: "flex", gap: 16 }}>
      {Array.from({ length: count }, (_, i) => {
        const lit = true;
        const pulse = 0.7 + Math.sin(frame * 0.12 + i * 1.5) * 0.3;
        return (
          <svg key={i} width={36} height={36} viewBox="0 0 24 24" style={{ opacity: pulse }}>
            <line x1="4" y1="4" x2="20" y2="20" stroke={NEON} strokeWidth={3} strokeLinecap="round" />
            <line x1="20" y1="4" x2="4" y2="20" stroke={NEON} strokeWidth={3} strokeLinecap="round" />
          </svg>
        );
      })}
    </div>
  );
};

// ─── LOWER DECORATION (rule 21: filler in lower third) ──────────────────────
const LowerDeco: React.FC<{ frame: number; scene: number }> = ({ frame, scene }) => {
  const progress = interpolate(frame, [0, 144], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 180, top: 1550, width: 720, height: 4, zIndex: 3 }}>
      <div style={{
        width: `${progress * 100}%`, height: "100%",
        background: `linear-gradient(90deg, ${NEON}, rgba(255,228,77,0.1))`,
        borderRadius: 2,
        boxShadow: `0 0 12px ${NEON}`,
        opacity: 0.4,
      }} />
      {/* Dots below progress bar */}
      <div style={{ display: "flex", gap: 24, marginTop: 20, justifyContent: "center" }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: "50%",
            backgroundColor: i < (scene + 1) ? NEON : "rgba(255,228,77,0.15)",
            opacity: 0.6 + Math.sin(frame * 0.1 + i) * 0.2,
          }} />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1Phone: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  if (frame < 0 || frame > END + 8) return null;
  const fl = frame;
  const cam = useCamera(frame);

  // Rule 23: reduced blur from 4→2px so frame 1 content is visible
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
      {/* Z0 — deep bg ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DELETE" f={fl} s="gh4g1" fs={320} x={-50} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh4dt1" />
      </div>
      {/* Z2 — Phone hero (INSTANT, visible frame 1) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <PhoneX frame={fl} />
      </div>
      {/* Z3 — text overlapping phone (rule 13+15) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1000 }}>
          <SplitReveal text="DELETE THESE" delay={3} fontSize={130} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1150 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 118, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>3 APPS NOW</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh4bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Chain: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44, END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TIME" f={fl} s="gh4g2" fs={280} x={40} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(255,228,77,0.12)" sd="gh4dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BrokenChain frame={frame} localF={fl} />
      </div>
      {/* Text overlapping chain lower edge */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1010 }}>
          <SplitReveal text="STEALING" delay={4} fontSize={140} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1170 }}>
          {(() => {
            const acP = sp(fl, 12, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 128, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>YOUR TIME</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={NEON} sd="gh4bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Rocket: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92, END = 143;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const zoomOut = interpolate(fl, [0, END - START], [1, 1.12], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${zoomOut * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="FREE" f={fl} s="gh4g3" fs={350} x={-30} y={400} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh4dt3" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Rocket frame={frame} localF={fl} />
      </div>
      {/* Text overlapping rocket lower section */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1000 }}>
          <SplitReveal text="OR STAY" delay={6} fontSize={148} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1180 }}>
          {(() => {
            const acP = sp(fl, 14, FPS, SPRINGS.elastic);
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
                }}>STUCK</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh4bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GHIter4Apps: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
    }}>
      <Scene1Phone frame={frame} />
      <Scene2Chain frame={frame} />
      <Scene3Rocket frame={frame} />

      {/* Blob transitions */}
      <BlobTransition frame={frame} start={32} duration={24} label="2" />
      <BlobTransition frame={frame} start={80} duration={24} label="3" />

      {/* Thread element */}
      <XThread frame={frame} />

      {/* Lower decoration (rule 21) */}
      <LowerDeco frame={frame} scene={frame < 48 ? 0 : frame < 96 ? 1 : 2} />

      {/* Effects stack */}
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,8,0,0.6)" />
      <LightLeak progress={frame / 143} />
      <ScanLineFlash progress={frame / 143} />
    </AbsoluteFill>
  );
};
