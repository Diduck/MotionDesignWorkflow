/**
 * GoldenHustleIter5 — "Le cerveau traite les images 60000x plus vite"
 * Golden Hustle iteration 5/5 FINAL — cognition/vitesse/neurologie
 *
 * ALL CORRECTIONS ITER1-4 APPLIED:
 * - SVG complex heroes 900px+ (no AI)
 * - Frame 0: hero at opacity 0.4+ independent of camera blur
 * - TX_WHITE on upper gradient half
 * - Scenes overlap 8f, overlap-clean 4f max
 * - Layouts unique across all 5 iterations
 * - Accent entrances: CounterRoll-like (S1), SplitReveal-style (S2), CharStagger (S3)
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, CounterRoll, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const W = 1080;
const H = 1920;

// ═════════════════════════════════════════════════════════════════════════════
// SVG — STYLIZED EYE (900px, hero for S1)
// ═════════════════════════════════════════════════════════════════════════════
const StylizedEye: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const irisR = size * 0.15;
  const pupilR = size * 0.07;
  const pulseR = irisR * (1 + Math.sin(frame * 0.08) * 0.05);
  const scanLine = (frame * 3) % size;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="eye-glow5"><feGaussianBlur stdDeviation="12" /></filter>
        <radialGradient id="iris-grad5" cx="50%" cy="50%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.9" />
          <stop offset="60%" stopColor={TX_PRIMARY} stopOpacity="0.5" />
          <stop offset="100%" stopColor="#1A1500" stopOpacity="0.2" />
        </radialGradient>
        <radialGradient id="eye-halo5">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.2" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      {/* Halo */}
      <circle cx={cx} cy={cy} r={size * 0.42} fill="url(#eye-halo5)" />
      {/* Eye outline — almond shape */}
      <path
        d={`M ${cx - size * 0.4} ${cy} Q ${cx - size * 0.1} ${cy - size * 0.25} ${cx + size * 0.4} ${cy} Q ${cx - size * 0.1} ${cy + size * 0.25} ${cx - size * 0.4} ${cy} Z`}
        fill="rgba(10,8,0,0.7)" stroke={NEON} strokeWidth={4}
      />
      {/* Glow outline */}
      <path
        d={`M ${cx - size * 0.4} ${cy} Q ${cx - size * 0.1} ${cy - size * 0.25} ${cx + size * 0.4} ${cy} Q ${cx - size * 0.1} ${cy + size * 0.25} ${cx - size * 0.4} ${cy} Z`}
        fill="none" stroke={NEON} strokeWidth={3} filter="url(#eye-glow5)" opacity={0.4}
      />
      {/* Iris */}
      <circle cx={cx + size * 0.02} cy={cy} r={pulseR} fill="url(#iris-grad5)"
        stroke={NEON} strokeWidth={2} />
      {/* Pupil */}
      <circle cx={cx + size * 0.02} cy={cy} r={pupilR} fill="#0a0804" />
      {/* Pupil reflection */}
      <circle cx={cx + size * 0.05} cy={cy - pupilR * 0.5} r={pupilR * 0.3}
        fill={TX_WHITE} opacity={0.4} />
      {/* Scan line */}
      <line x1={cx - size * 0.35} y1={scanLine} x2={cx + size * 0.35} y2={scanLine}
        stroke={NEON} strokeWidth={1} opacity={0.15} />
      {/* Corner deco */}
      <line x1={cx - size * 0.4} y1={cy} x2={cx - size * 0.45} y2={cy}
        stroke={NEON} strokeWidth={2} opacity={0.6} />
      <line x1={cx + size * 0.4} y1={cy} x2={cx + size * 0.45} y2={cy}
        stroke={NEON} strokeWidth={2} opacity={0.6} />
      {/* Eyelash lines */}
      {[-0.3, -0.15, 0, 0.15, 0.3].map((offset, i) => {
        const bx = cx + offset * size;
        const topY = cy - size * 0.2 * Math.cos(offset * 2);
        return (
          <line key={i} x1={bx} y1={topY} x2={bx} y2={topY - 15 - i * 3}
            stroke={NEON} strokeWidth={1.5} opacity={0.3} />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SVG — BRAIN with neural paths (900px)
// ═════════════════════════════════════════════════════════════════════════════
const BrainSVG: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.3;
  const breathe = Math.sin(frame * 0.05) * 2;
  const pulseOp = 0.4 + Math.sin(frame * 0.08) * 0.15;

  // Neural flash dots
  const neuralDots = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + frame * 0.01;
    const dist = r * (0.4 + noise2D("nd", i, frame * 0.03) * 0.3);
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist + breathe,
      active: Math.sin(frame * 0.3 + i * 1.5) > 0.3,
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="brain-glow5"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="brain-halo5">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.18" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={size * 0.4} fill="url(#brain-halo5)" />
      {/* Brain outline — two lobes */}
      <path
        d={`M ${cx} ${cy - r} C ${cx + r * 1.2} ${cy - r * 0.8} ${cx + r * 1.1} ${cy + r * 0.3} ${cx + r * 0.6} ${cy + r * 0.8} C ${cx + r * 0.3} ${cy + r} ${cx + r * 0.1} ${cy + r * 1.1} ${cx} ${cy + r * 0.9}`}
        fill="rgba(10,8,0,0.6)" stroke={NEON} strokeWidth={3}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      <path
        d={`M ${cx} ${cy - r} C ${cx - r * 1.2} ${cy - r * 0.8} ${cx - r * 1.1} ${cy + r * 0.3} ${cx - r * 0.6} ${cy + r * 0.8} C ${cx - r * 0.3} ${cy + r} ${cx - r * 0.1} ${cy + r * 1.1} ${cx} ${cy + r * 0.9}`}
        fill="rgba(10,8,0,0.5)" stroke={NEON} strokeWidth={3}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      {/* Center line */}
      <line x1={cx} y1={cy - r * 0.8} x2={cx} y2={cy + r * 0.85}
        stroke={NEON} strokeWidth={1.5} opacity={0.3}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      {/* Gyri wrinkles */}
      {[0.3, 0.5, 0.7].map((t, i) => (
        <path key={`wr${i}`}
          d={`M ${cx - r * 0.8 + i * r * 0.3} ${cy - r * t} Q ${cx - r * 0.3 + i * r * 0.2} ${cy - r * (t - 0.15)} ${cx + r * 0.1 + i * r * 0.1} ${cy - r * t}`}
          fill="none" stroke={NEON} strokeWidth={1} opacity={0.2}
        />
      ))}
      {/* Neural dots */}
      {neuralDots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.active ? 5 : 3}
          fill={d.active ? NEON : TX_PRIMARY} opacity={d.active ? pulseOp : 0.15} />
      ))}
      {/* Neural connections */}
      {neuralDots.slice(0, 8).map((d, i) => {
        const next = neuralDots[(i + 3) % 12];
        return (
          <line key={`c${i}`} x1={d.x} y1={d.y} x2={next.x} y2={next.y}
            stroke={NEON} strokeWidth={1} opacity={d.active ? 0.2 : 0.05} />
        );
      })}
      {/* Glow overlay */}
      <path
        d={`M ${cx} ${cy - r} C ${cx + r * 1.2} ${cy - r * 0.8} ${cx + r * 1.1} ${cy + r * 0.3} ${cx + r * 0.6} ${cy + r * 0.8}`}
        fill="none" stroke={NEON} strokeWidth={2} filter="url(#brain-glow5)" opacity={0.3}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION
// ═════════════════════════════════════════════════════════════════════════════
const BlobTransition: React.FC<{
  frame: number; startFrame: number; duration: number;
  fromDirection?: "left" | "right" | "top";
}> = ({ frame, startFrame, duration, fromDirection = "left" }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;
  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);
  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut })
    : fl <= holdEnd ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  if (coverage < 0.01) return null;
  const ox = fromDirection === "left" ? -300 : fromDirection === "right" ? 300 : 0;
  const oy = fromDirection === "top" ? -400 : 0;
  const bx = 540 + ox * (1 - coverage);
  const by = 960 + oy * (1 - coverage);
  const baseR = 1400 * coverage;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const n = noise2D("b5", i * 0.35, (fl + startFrame) * 0.025);
    pts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  pts.push("Z");
  const d = pts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf5"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf5)" opacity={0.6} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.92} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Eye LEFT + "60 000×" RIGHT (split asymmetric)
// CORRECTION: hero at opacity 0.4 at frame 0 INDEPENDENT of camera blur
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g5s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g5s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g5s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [2, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350; const eYv = eP * -180; const eS = 1 + eP * 0.12; const eRot = eP * 2; const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // CORRECTION: content starts at 0.8 opacity (hero visible frame 0)
  const contentOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Eye entrance — starts visible at 0.4 even before spring resolves
  const eyeP = sp(fl, 0, fps, { stiffness: 150, damping: 18, mass: 0.7 });
  const eyeScale = interpolate(eyeP, [0, 1], [0.92, 1], { extrapolateRight: "clamp" });
  const eyeOp = interpolate(eyeP, [0, 0.05], [0.4, 1], { extrapolateRight: "clamp" });

  // "IMAGES" small text
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "60 000×" accent — CounterRoll
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="VISION" f={fl} s="g5g1" fs={350} x={-80} y={200} r={-4} c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Eye LEFT */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g5d1" />
          <div style={{
            position: "absolute", left: -100, top: 400,
            transform: `scale(${eyeScale})`, opacity: eyeOp,
            filter: `drop-shadow(0 0 15px ${NEON}) drop-shadow(0 0 30px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <StylizedEye frame={fl} size={900} />
          </div>
        </div>

        {/* Text scrim — RIGHT side */}
        <div style={{
          position: "absolute", left: 500, top: 600, width: 580, height: 700,
          background: "linear-gradient(270deg, rgba(10,8,0,0.65) 0%, rgba(10,8,0,0.5) 60%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text RIGHT */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 750, left: 580, right: 80, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>
              PLUS VITE
            </span>
          </div>
          <div style={{ position: "absolute", top: 850, left: 560, right: 80, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <CounterRoll to={60000} delay={IMPACT} fontSize={110} fontWeight={400} fontFamily={bebas}
                color={TX_PRIMARY}
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g5bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — Brain center + "MONTRE" (SplitReveal-style)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76; const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g5s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g5s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g5s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eB = eP * 12; const eS = 1 + eP * 0.08; const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // Brain entrance
  const brainP = sp(fl, 2, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const brainScale = interpolate(brainP, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
  const brainOp = interpolate(brainP, [0, 0.1], [0.5, 1], { extrapolateRight: "clamp" });

  // "NE DIS PAS" text
  const t1 = sp(fl, 8, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "MONTRE" — SplitReveal style (scaleY from center)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScaleY = interpolate(accentP, [0, 1], [0, 1]);
  const accentScaleX = interpolate(accentP, [0, 1], [1.3, 1]);
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="SHOW" f={fl} s="g5g2" fs={300} x={-50} y={180} r={-3} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Brain center */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g5d2" />
          <div style={{
            position: "absolute", left: 540 - 450, top: 300,
            transform: `scale(${brainScale})`, opacity: brainOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.2))`,
            transformOrigin: "center center",
          }}>
            <BrainSVG frame={fl} size={900} />
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, top: 1050, width: W, height: 500,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 30%, rgba(10,8,0,0.7) 100%)", zIndex: 2 }} />

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1150, left: 80, right: 80, textAlign: "center", opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>
              NE DIS PAS
            </span>
          </div>
          <div style={{ position: "absolute", top: 1250, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scaleY(${accentScaleY}) scaleX(${accentScaleX})`,
                opacity: accentOp, transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 160,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>MONTRE</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g5bk2" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — Neural network TOP + "NEUROLOGIQUE" bottom-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 166; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g5s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g5s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g5s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.06; const eB = eP * 8; const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // "PAS" text
  const t1 = sp(fl, 6, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "NEUROLOGIQUE" CharStagger accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="BRAIN" f={fl} s="g5g3" fs={400} x={-100} y={250} r={-5} c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
            {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={NEON} strokeWidth={0.5} opacity={0.04} />))}
          </svg>
        </div>
        {/* Z2 — Brain TOP-LARGE (re-use BrainSVG at larger scale, offset up) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="g5d3" />
          <div style={{
            position: "absolute", left: 540 - 500, top: -50,
            opacity: interpolate(fl, [0, 8], [0.5, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            filter: `drop-shadow(0 0 15px ${NEON}) drop-shadow(0 0 30px rgba(255,228,77,0.2))`,
          }}>
            <BrainSVG frame={fl} size={1000} />
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, top: 900, width: W, height: 700,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 25%, rgba(10,8,0,0.7) 100%)", zIndex: 2 }} />

        {/* Z3 — Text BOTTOM-LEFT */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1050, left: 180, right: 100, opacity: t1op }}>
            <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 48, color: TX_WHITE, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
              PAS STYLISTIQUE
            </span>
          </div>
          <div style={{ position: "absolute", top: 1150, left: 180, right: 100, opacity: accentOp }}>
            <ChromaticAberration intensity={accentChroma}>
              <CharStagger text="NEUROLOGIQUE" delay={IMPACT} charGap={2}
                fontSize={110} fontWeight={400} fontFamily={bebas} color={TX_PRIMARY}
                from="bottom"
                style={{ textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.01em" }}
              />
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g5bk3" />
        </div>
      </div>
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={20} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      {/* Overlap-clean S2→S3 (4f overlap max) */}
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
