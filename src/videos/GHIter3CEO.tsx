/**
 * GHIter3CEO — The One Skill CEOs Master (Golden Hustle template)
 * Iteration 3: hero instant (snappy), text overlapping visuel, zero gap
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
const SUBTLE_DARK = "rgba(26,21,0,0.6)";
const FPS = 24;

// FAST camera open (rule 12)
const FAST_OPEN = { stiffness: 120, damping: 18, mass: 0.8 };
// INSTANT hero spring (rule 14)
const HERO_SPRING = { stiffness: 200, damping: 16, mass: 0.5 };

const useCamera = (frame: number) => ({
  wX: noise2D("gh3cX", frame * 0.012, 0) * 10,
  wY: noise2D("gh3cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("gh3cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxStyle = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { transform: `translate(${c.wX * f}px, ${c.wY * f}px)` };
};

// ─── SHIELD WITH CROWN (hero visual, fills 65% of frame) ────────────────────
const ShieldCrown: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, HERO_SPRING); // SNAPPY not heavy
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const opacity = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const glowPulse = 0.4 + Math.sin(frame * 0.08) * 0.15;
  const breathe = Math.sin(frame * 0.06) * 4;

  return (
    <div style={{
      position: "absolute", left: 140, top: 150 + breathe,
      width: 800, height: 1100,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={800} height={1100} viewBox="0 0 400 550">
        <defs>
          <filter id="gh3-shield-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
          </filter>
        </defs>
        {/* Crown */}
        <path d="M130 80 L150 20 L180 60 L200 5 L220 60 L250 20 L270 80 Z"
          fill="rgba(10,8,0,0.8)" stroke={NEON} strokeWidth={4}
          filter="url(#gh3-shield-glow)" />
        {/* Crown jewels */}
        {[150, 180, 200, 220, 250].map((cx, i) => (
          <circle key={i} cx={cx} cy={i % 2 === 0 ? 55 : 30} r={5}
            fill={NEON} opacity={0.6 + Math.sin(frame * 0.12 + i) * 0.2} />
        ))}
        {/* Shield body */}
        <path d="M100 100 L100 320 C100 420, 200 500, 200 500 C200 500, 300 420, 300 320 L300 100 Z"
          fill="rgba(10,8,0,0.85)" stroke={NEON} strokeWidth={5}
          filter="url(#gh3-shield-glow)" />
        {/* Inner cross */}
        <line x1="200" y1="120" x2="200" y2="440" stroke={NEON} strokeWidth={2} opacity={0.4} />
        <line x1="110" y1="250" x2="290" y2="250" stroke={NEON} strokeWidth={2} opacity={0.4} />
        {/* Inner diamond */}
        <path d="M200 160 L260 250 L200 340 L140 250 Z"
          fill="none" stroke={NEON} strokeWidth={2.5} opacity={0.5} />
        {/* Radiating lines from shield center */}
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const r1 = 160, r2 = 200;
          return (
            <line key={i}
              x1={200 + Math.cos(angle) * r1} y1={250 + Math.sin(angle) * r1}
              x2={200 + Math.cos(angle) * r2} y2={250 + Math.sin(angle) * r2}
              stroke={NEON} strokeWidth={1.5} opacity={0.2 + Math.sin(frame * 0.1 + i) * 0.1} />
          );
        })}
        {/* Glow overlay */}
        <circle cx="200" cy="250" r="100" fill={NEON}
          opacity={glowPulse * 0.08} filter="url(#gh3-shield-glow)" />
      </svg>
    </div>
  );
};

// ─── DIAMOND / GEM ──────────────────────────────────────────────────────────
const Diamond: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, HERO_SPRING);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const rotation = frame * 0.5;
  const breathe = Math.sin(frame * 0.07) * 5;

  return (
    <div style={{
      position: "absolute", left: 190, top: 200 + breathe,
      width: 700, height: 800,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={700} height={800} viewBox="0 0 350 400">
        <defs>
          <filter id="gh3-diamond-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.6" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.25" />
          </filter>
        </defs>
        {/* Diamond shape */}
        <path d="M175 20 L310 150 L175 380 L40 150 Z"
          fill="rgba(10,8,0,0.7)" stroke={NEON} strokeWidth={4}
          filter="url(#gh3-diamond-glow)" />
        {/* Facet lines */}
        <line x1="175" y1="20" x2="175" y2="380" stroke={NEON} strokeWidth={1.5} opacity={0.35} />
        <line x1="40" y1="150" x2="310" y2="150" stroke={NEON} strokeWidth={1.5} opacity={0.35} />
        <line x1="175" y1="20" x2="40" y2="150" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        <line x1="175" y1="20" x2="310" y2="150" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        <line x1="175" y1="380" x2="40" y2="150" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        <line x1="175" y1="380" x2="310" y2="150" stroke={NEON} strokeWidth={1.5} opacity={0.25} />
        {/* Diagonal facets */}
        <line x1="108" y1="85" x2="108" y2="265" stroke={NEON} strokeWidth={1} opacity={0.2} />
        <line x1="242" y1="85" x2="242" y2="265" stroke={NEON} strokeWidth={1} opacity={0.2} />
        {/* Inner glow */}
        <circle cx="175" cy="180" r={60 + Math.sin(frame * 0.08) * 10}
          fill={NEON} opacity={0.06} />
        {/* Radiating light lines */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 + rotation) * Math.PI / 180;
          return (
            <line key={i}
              x1={175 + Math.cos(angle) * 170} y1={200 + Math.sin(angle) * 200}
              x2={175 + Math.cos(angle) * 220} y2={200 + Math.sin(angle) * 250}
              stroke={NEON} strokeWidth={1} opacity={0.12 + Math.sin(frame * 0.1 + i) * 0.05} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── SCALE OF JUSTICE ───────────────────────────────────────────────────────
const ScaleOfJustice: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, HERO_SPRING);
  const scale = interpolate(p, [0, 1], [0.4, 1]);
  const opacity = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const tilt = Math.sin(frame * 0.04) * 8;
  const sway = Math.sin(frame * 0.06) * 3;

  return (
    <div style={{
      position: "absolute", left: 140, top: 150,
      width: 800, height: 900,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={800} height={900} viewBox="0 0 400 450">
        <defs>
          <filter id="gh3-scale-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.2" />
          </filter>
        </defs>
        {/* Central pillar */}
        <rect x="190" y="100" width="20" height="280" fill="rgba(10,8,0,0.8)"
          stroke={NEON} strokeWidth={3} filter="url(#gh3-scale-glow)" />
        {/* Base */}
        <path d="M120 380 L280 380 L260 400 L140 400 Z"
          fill="rgba(10,8,0,0.8)" stroke={NEON} strokeWidth={3} />
        {/* Top ornament */}
        <circle cx="200" cy="95" r="15" fill="rgba(10,8,0,0.8)"
          stroke={NEON} strokeWidth={3} filter="url(#gh3-scale-glow)" />
        {/* Beam (tilted) */}
        <line x1={80 + sway} y1={140 + tilt} x2={320 + sway} y2={140 - tilt}
          stroke={NEON} strokeWidth={4} filter="url(#gh3-scale-glow)" />
        {/* Left chain */}
        <line x1={80 + sway} y1={140 + tilt} x2={80 + sway} y2={220 + tilt}
          stroke={NEON} strokeWidth={2} opacity={0.7} />
        {/* Right chain */}
        <line x1={320 + sway} y1={140 - tilt} x2={320 + sway} y2={220 - tilt}
          stroke={NEON} strokeWidth={2} opacity={0.7} />
        {/* Left plate */}
        <ellipse cx={80 + sway} cy={225 + tilt} rx="50" ry="12"
          fill="rgba(10,8,0,0.7)" stroke={NEON} strokeWidth={2.5} />
        {/* Right plate */}
        <ellipse cx={320 + sway} cy={225 - tilt} rx="50" ry="12"
          fill="rgba(10,8,0,0.7)" stroke={NEON} strokeWidth={2.5} />
        {/* Weight on left plate */}
        <circle cx={80 + sway} cy={215 + tilt} r="18"
          fill="rgba(10,8,0,0.9)" stroke={NEON} strokeWidth={2} opacity={0.6} />
      </svg>
    </div>
  );
};

// ─── BLOB TRANSITION (iter2: 24pts, ±40% noise) ────────────────────────────
const BlobTransition: React.FC<{
  frame: number; start: number; duration?: number; label?: string;
}> = ({ frame, start, duration = 20, label }) => {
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
    const noiseVal = noise2D("gh3blob", i * 0.25, localF * 0.06) * 0.4;
    const r = baseR * (1 + noiseVal);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(" ");

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gh3-bf"><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id="gh3-bc"><polygon points={points} /></clipPath>
        </defs>
        <polygon points={points} fill="#6B5A1A" filter="url(#gh3-bf)" opacity={0.7} />
        <rect width={1080} height={1920} fill={BLOB_COLOR} clipPath="url(#gh3-bc)" />
      </svg>
      {label && coverage > 0.5 && (
        <div style={{
          position: "absolute", top: "45%", left: "50%",
          transform: "translate(-50%, -50%)", textAlign: "center", zIndex: 101,
        }}>
          <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 80, color: TX_WHITE }}>
            {label.split(" ")[0]}{" "}
          </span>
          <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 80, color: TX_PRIMARY }}>
            {label.split(" ").slice(1).join(" ")}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── CROWN THREAD (5 points lighting up) ────────────────────────────────────
const CrownThread: React.FC<{ frame: number }> = ({ frame }) => {
  const litCount = frame < 48 ? 2 : frame < 96 ? 4 : 5;
  const opacity = interpolate(frame, [4, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", left: 0, top: 40, width: 1080, zIndex: 15, opacity }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
        {Array.from({ length: 5 }, (_, i) => {
          const lit = i < litCount;
          const pulse = lit ? 0.8 + Math.sin(frame * 0.12 + i) * 0.2 : 0.15;
          return (
            <div key={i} style={{
              width: 0, height: 0,
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderBottom: `24px solid ${lit ? NEON : "rgba(255,228,77,0.15)"}`,
              opacity: pulse,
              filter: lit ? `drop-shadow(0 0 8px ${NEON})` : "none",
              transition: "opacity 0.3s",
            }} />
          );
        })}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1Shield: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  if (frame < 0 || frame > END + 8) return null;
  const fl = frame;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const zoomIn = interpolate(fl, [0, END], [1, 1.06], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="LEAD" f={fl} s="gh3g1" fs={350} x={-60} y={300} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh3dt1" />
      </div>
      {/* Z2 — Shield hero (INSTANT spring, visible by frame 3) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ShieldCrown frame={fl} delay={1} />
      </div>
      {/* Z3 — text OVERLAPPING shield (rule 15: zero gap) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1000 }}>
          <SplitReveal text="ONE SKILL" delay={5} fontSize={130} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1150 }}>
          {(() => {
            const acP = sp(fl, 12, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 120, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>SEPARATES</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh3bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Diamond: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44, END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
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
        <Ghost t="CLARITY" f={fl} s="gh3g2" fs={280} x={40} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(255,228,77,0.12)" sd="gh3dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Diamond frame={fl} delay={2} />
      </div>
      {/* Text overlapping diamond lower edge (rule 15) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 900 }}>
          <SplitReveal text="DECISIVE" delay={8} fontSize={130} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1060 }}>
          {(() => {
            const acP = sp(fl, 14, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.0, 1]);
            const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 120, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>THINKING</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={NEON} sd="gh3bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Scale: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.1], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DECIDE" f={fl} s="gh3g3" fs={400} x={-40} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh3dt3" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ScaleOfJustice frame={fl} delay={2} />
      </div>
      {/* Text overlapping scale's lower portion */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 950 }}>
          <SplitReveal text="DECIDE" delay={8} fontSize={140} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1120 }}>
          {(() => {
            const acP = sp(fl, 16, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 140, fontWeight: 900, color: RED,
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
        <Bokeh f={fl} n={6} c={NEON} sd="gh3bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GHIter3CEO: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      overflow: "hidden",
    }}>
      <Scene1Shield frame={frame} />
      <BlobTransition frame={frame} start={40} duration={18} label="The Skill" />
      <Scene2Diamond frame={frame} />
      <BlobTransition frame={frame} start={88} duration={18} label="Take Action" />
      <Scene3Scale frame={frame} />
      <CrownThread frame={frame} />
      <LightLeak progress={interpolate(frame, [0, 30, 60], [0, 0.4, 0], { extrapolateRight: "clamp" })} color={NEON} />
      <ScanLineFlash progress={interpolate(frame, [38, 44], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [86, 92], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
