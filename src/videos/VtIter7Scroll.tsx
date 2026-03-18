/**
 * VtIter7Scroll — "Quatre secondes pour capter l'attention"
 * velvet-throne — Iteration 7 (attention/scroll/temps)
 * 144f @ 24fps
 *
 * S1: Giant hourglass with sand flowing — left-aligned "4 SECONDES"
 * S2: Phone with scrolling feed, thumb — center "SCROLL"
 * S3: Eye/pupil dilating — right-aligned "SANS TOI"
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SILHOUETTE = "#0d0d1a";
const HIGHLIGHT = "#b8a0d4";
const ACCENT = "#5c2d91";
const FG = "#ffffff";
const SECONDARY = "#e8e0f0";
const MARGIN = 200;

const useCamera = (fl: number, seed: string) => ({
  wX: noise2D(`${seed}X`, fl * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

const HERO_SCALE = 1.3;

const GroundPlane: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: -120, right: -120, top: 1100, bottom: -120, opacity }}>
    <div style={{ position: "absolute", inset: 0,
      background: `linear-gradient(180deg, transparent 0%, ${ACCENT}15 20%, ${BG}80 60%, ${BG} 100%)` }} />
    <div style={{ position: "absolute", left: 100, right: 100, top: 0, height: 12,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}30, transparent)` }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 80, height: 10,
      background: `linear-gradient(90deg, transparent, ${ACCENT}25, transparent)` }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 160, height: 8,
      background: `linear-gradient(90deg, transparent, ${SECONDARY}18, transparent)` }} />
  </div>
);

const FigureGlow: React.FC<{ x: number; y: number; rx?: number; ry?: number }> = ({
  x, y, rx = 250, ry = 350,
}) => (
  <div style={{
    position: "absolute", left: x - rx, top: y - ry,
    width: rx * 2, height: ry * 2,
    background: `radial-gradient(ellipse, ${BG_MID}B0 0%, ${BG_MID}40 50%, transparent 100%)`,
    pointerEvents: "none",
  }} />
);

// ═══ SVG: Giant Hourglass (S1) ═══════════════════════════════════════════
const Hourglass: React.FC<{ fl: number }> = ({ fl }) => {
  const sandProgress = interpolate(fl, [0, 42], [0.2, 0.8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const sandWobble = Math.sin(fl * 0.15) * 2;
  const topSandY = 160 + sandProgress * 140;
  const bottomSandY = 590 - sandProgress * 100;

  return (
    <svg viewBox="0 0 400 800" width={440} height={880}>
      <defs>
        <linearGradient id="vt7-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.15" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.08" />
        </linearGradient>
        <filter id="vt7-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#vt7-glow)">
        {/* Top cap */}
        <rect x="80" y="60" width="240" height="18" rx="6" fill={ACCENT} opacity={0.5} />
        <line x1="80" y1="60" x2="320" y2="60" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.25} />

        {/* Top glass bulb */}
        <path d="M100 78 L100 250 C100 320, 170 360, 200 380 C230 360, 300 320, 300 250 L300 78 Z"
          fill="url(#vt7-glass)" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.4} />

        {/* Sand in top (shrinks) */}
        <path d={`M110 ${topSandY} C110 ${topSandY - 10}, 180 ${topSandY - 5 + sandWobble}, 200 ${topSandY + sandWobble} C220 ${topSandY - 5 + sandWobble}, 290 ${topSandY - 10}, 290 ${topSandY} L290 78 L110 78 Z`}
          fill={ACCENT} opacity={0.35} />

        {/* Falling sand stream */}
        <rect x="197" y="340" width="6" height="100" rx="3" fill={HIGHLIGHT} opacity={0.25} />
        {/* Sand particles falling */}
        {[0, 1, 2].map(i => {
          const py = 350 + ((fl * 3 + i * 30) % 90);
          const px = 200 + noise2D(`sd${i}`, fl * 0.05, i) * 4;
          return <circle key={i} cx={px} cy={py} r="2" fill={HIGHLIGHT} opacity={0.2} />;
        })}

        {/* Neck */}
        <path d="M170 350 C180 370, 185 380, 200 390 C215 380, 220 370, 230 350"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.2} />

        {/* Bottom glass bulb */}
        <path d="M100 720 L100 550 C100 480, 170 440, 200 420 C230 440, 300 480, 300 550 L300 720 Z"
          fill="url(#vt7-glass)" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.4} />

        {/* Sand in bottom (grows) */}
        <path d={`M110 720 L110 ${bottomSandY} C140 ${bottomSandY - 20 + sandWobble}, 260 ${bottomSandY - 20 - sandWobble}, 290 ${bottomSandY} L290 720 Z`}
          fill={ACCENT} opacity={0.4} />

        {/* Bottom cap */}
        <rect x="80" y="720" width="240" height="18" rx="6" fill={ACCENT} opacity={0.5} />
        <line x1="80" y1="738" x2="320" y2="738" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.25} />

        {/* "4s" countdown text */}
        <text x="200" y="170" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="48" fontWeight="900" fill={HIGHLIGHT} opacity={0.15}>
          4s
        </text>
      </g>

      {/* Floor shadow */}
      <ellipse cx="200" cy="760" rx="120" ry="14" fill="#12082a" opacity={0.4} />
    </svg>
  );
};

// ═══ SVG: Phone with scrolling feed (S2) ═════════════════════════════════
const ScrollPhone: React.FC<{ fl: number }> = ({ fl }) => {
  const scrollY = fl * 4;
  const thumbY = 500 + Math.sin(fl * 0.2) * 8;

  return (
    <svg viewBox="0 0 400 800" width={430} height={860}>
      <defs>
        <clipPath id="vt7-screen-clip">
          <rect x="110" y="65" width="180" height="590" rx="4" />
        </clipPath>
        <linearGradient id="vt7-phone-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={SILHOUETTE} />
          <stop offset="100%" stopColor="#15102a" />
        </linearGradient>
        <filter id="vt7-phone-glow">
          <feDropShadow dx="0" dy="5" stdDeviation="18" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#vt7-phone-glow)">
        {/* Phone body */}
        <rect x="95" y="40" width="210" height="640" rx="24" fill="url(#vt7-phone-body)"
          stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.6} />

        {/* Screen content — scrolling feed */}
        <g clipPath="url(#vt7-screen-clip)">
          <rect x="110" y="65" width="180" height="590" fill="#0a0318" />
          {/* Feed cards scrolling up */}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const cardY = 80 + i * 130 - (scrollY % 130);
            return (
              <g key={i}>
                <rect x="120" y={cardY} width="160" height="100" rx="6"
                  fill={ACCENT} opacity={0.12} />
                <rect x="130" y={cardY + 12} width="80" height="8" rx="3"
                  fill={HIGHLIGHT} opacity={0.15} />
                <rect x="130" y={cardY + 28} width="120" height="6" rx="2"
                  fill={HIGHLIGHT} opacity={0.08} />
                <rect x="130" y={cardY + 40} width="100" height="6" rx="2"
                  fill={HIGHLIGHT} opacity={0.06} />
                <rect x="130" y={cardY + 60} width="140" height="30" rx="4"
                  fill={ACCENT} opacity={0.08} />
              </g>
            );
          })}
          {/* Screen reflection */}
          <rect x="110" y="65" width="80" height="590"
            fill="white" opacity={0.02}
            transform="skewX(-5)" />
        </g>

        {/* Notch */}
        <rect x="170" y="48" width="60" height="8" rx="4" fill={SILHOUETTE} />

        {/* Home indicator */}
        <rect x="170" y="660" width="60" height="4" rx="2" fill={HIGHLIGHT} opacity={0.15} />
      </g>

      {/* Thumb */}
      <ellipse cx="290" cy={thumbY} rx="40" ry="50"
        fill={SILHOUETTE} stroke={HIGHLIGHT} strokeWidth="0.5" opacity={0.5}
        transform={`rotate(-15, 290, ${thumbY})`} />

      {/* Floor shadow */}
      <ellipse cx="200" cy="710" rx="100" ry="12" fill="#12082a" opacity={0.35} />
    </svg>
  );
};

// ═══ SVG: Eye/Pupil (S3) ═════════════════════════════════════════════════
const EyePupil: React.FC<{ fl: number }> = ({ fl }) => {
  const pupilScale = interpolate(fl, [0, 15, 30], [0.7, 1.3, 0.9], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const irisPulse = 1 + Math.sin(fl * 0.1) * 0.02;
  const lookX = noise2D("eyeX", fl * 0.02, 0) * 8;
  const lookY = noise2D("eyeY", fl * 0.02, 1) * 5;

  return (
    <svg viewBox="0 0 600 500" width={650} height={540}>
      <defs>
        <radialGradient id="vt7-iris" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.9" />
          <stop offset="40%" stopColor={BG_MID} stopOpacity="0.7" />
          <stop offset="80%" stopColor={BG_LIGHT} stopOpacity="0.4" />
          <stop offset="100%" stopColor={HIGHLIGHT} stopOpacity="0.2" />
        </radialGradient>
        <radialGradient id="vt7-pupil-grad" cx="0.4" cy="0.35" r="0.5">
          <stop offset="0%" stopColor="#1a0833" />
          <stop offset="100%" stopColor={SILHOUETTE} />
        </radialGradient>
        <filter id="vt7-eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={BG_MID} floodOpacity="0.6" />
        </filter>
      </defs>

      <g filter="url(#vt7-eye-glow)">
        {/* Eye white (almond shape) */}
        <path d="M50 250 C100 120, 250 60, 300 60 C350 60, 500 120, 550 250 C500 380, 350 440, 300 440 C250 440, 100 380, 50 250Z"
          fill="#0e0825" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.4} />

        {/* Iris */}
        <g transform={`translate(${lookX}, ${lookY})`}>
          <circle cx="300" cy="250" r={140 * irisPulse} fill="url(#vt7-iris)" />
          {/* Iris texture rings */}
          {[60, 80, 100, 120].map(r => (
            <circle key={r} cx="300" cy="250" r={r * irisPulse} fill="none"
              stroke={HIGHLIGHT} strokeWidth="0.5" opacity={0.08} />
          ))}

          {/* Pupil */}
          <circle cx="300" cy="250" r={55 * pupilScale} fill="url(#vt7-pupil-grad)" />

          {/* Catchlight */}
          <ellipse cx="325" cy="225" rx="18" ry="22" fill={FG} opacity={0.15} />
          <circle cx="270" cy="265" r="6" fill={FG} opacity={0.08} />
        </g>

        {/* Eyelid crease top */}
        <path d="M60 240 C110 100, 260 40, 300 40 C340 40, 490 100, 540 240"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.12} />

        {/* Lower lid */}
        <path d="M80 260 C120 370, 250 420, 300 420 C350 420, 480 370, 520 260"
          fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.08} />

        {/* Lashes (top, sparse) */}
        {[100, 160, 220, 300, 380, 440, 500].map((x, i) => {
          const baseY = interpolate(x, [50, 300, 550], [245, 65, 245], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const angle = interpolate(x, [50, 300, 550], [30, 0, -30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <line key={i}
              x1={x} y1={baseY} x2={x + Math.sin(angle * Math.PI / 180) * 20} y2={baseY - 20}
              stroke={SILHOUETTE} strokeWidth="2" opacity={0.4} strokeLinecap="round" />
          );
        })}
      </g>
    </svg>
  );
};

// ═══ Camera + accent helper ═══════════════════════════════════════════════
const useAccent = (fl: number, fps: number, delay: number) => {
  const p = sp(fl, delay, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const scale = interpolate(p, [0, 1], [1.8, 1]);
  const op = interpolate(p, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const blur = interpolate(p, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const chroma = interpolate(p, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const flash = interpolate(fl, [delay + 2, delay + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = flash >= 1 ? `0 0 60px ${ACCENT}80, 0 0 120px ${ACCENT}40` : "none";
  return { scale, op, blur, chroma, flash, glow };
};

// ═══ SCENE 1 — Giant Hourglass "4 SECONDES" ══════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt7c1");

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * -400; const eScale = interpolate(exitP, [0, 1], [1, 2.5]); const eBlur = exitP * 12;

  const IMPACT = 8; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const heroP = sp(fl, 1, fps, { stiffness: 100, damping: 16, mass: 1 });
  const heroScale = interpolate(heroP, [0, 1], [0.85, 1]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExit = interpolate(fl, [END - 14, END - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 8);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_MID}, ${BG}, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="TEMPS" f={fl} s="vt7g1" fs={380} x={-30} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt7d1" />
            <FigureGlow x={540} y={550} rx={280} ry={420} />
            <div style={{ position: "absolute", left: 540 - 280, top: 170, transform: `scale(${heroScale * HERO_SCALE})`, opacity: heroOp, transformOrigin: "center top" }}>
              <Hourglass fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Capter en
              </span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 50, opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    4 SECONDES
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt7b1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═══ SCENE 2 — Phone scroll "SCROLL" (START=44) ══════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt7c2");

  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 10, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const eX = exitP * 350; const eScale = interpolate(exitP, [0, 1], [1, 2.2]); const eBlur = exitP * 12;

  const IMPACT = 10; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + eX + skX;
  const camY = cam.wY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const figP = sp(fl, 2, fps, { stiffness: 90, damping: 14, mass: 1.1 });
  const figScale = interpolate(figP, [0, 1], [0.85, 1]);
  const figOp = interpolate(figP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textExit = interpolate(fl, [END - START - 14, END - START - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 10);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, #3d1566, #1a0a3d, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="SCROLL" f={fl} s="vt7g2" fs={340} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt7d2" />
            <FigureGlow x={540} y={520} rx={280} ry={380} />
            <div style={{ position: "absolute", left: 540 - 280, top: 230, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <ScrollPhone fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN, textAlign: "center", opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Le feed défile
              </span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN + 50, textAlign: "center", opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "center center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    SCROLL
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt7b2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={BG_LIGHT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═══ SCENE 3 — Eye/Pupil "SANS TOI" (START=92) ══════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt7c3");

  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.6, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eScale = interpolate(exitP, [0, 1], [1, 1.3]); const eBlur = exitP * 8; const eOp = 1 - exitP;

  const IMPACT = 12; const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR + openRot;
  const camZ = cam.wZ * openScale * eScale;
  const camB = Math.max(openBlur, eBlur);
  const contentOp = interpolate(openP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * eOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const eyeP = sp(fl, 2, fps, SPRINGS.snappy);
  const eyeScale = interpolate(eyeP, [0, 1], [0.7, 1]);
  const eyeOp = interpolate(eyeP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 12);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="OUBLIÉ" f={fl} s="vt7g3" fs={360} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt7d3" />
            <FigureGlow x={540} y={550} rx={320} ry={300} />
            <div style={{ position: "absolute", left: 540 - 420, top: 350, transform: `scale(${eyeScale * HERO_SCALE})`, opacity: eyeOp, transformOrigin: "center center" }}>
              <EyePupil fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN, opacity: setupOp, textAlign: "right" }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>
                Continue
              </span>
            </div>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN + 48, opacity: accent.op, textAlign: "right" }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "right center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>
                    SANS TOI
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt7b3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,5,32,0.7)" />
      <Grain opacity={0.12} />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

export const VtIter7Scroll: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
