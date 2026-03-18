/**
 * VtIter8Story — "Le storytelling active cinq zones du cerveau"
 * velvet-throne — Iteration 8 (cerveau/storytelling/mémoire)
 * 144f @ 24fps
 *
 * S1: Brain with 5 glowing zones — centré. Text left "5 ZONES"
 * S2: Open book with story flowing out — tiers-gauche. Text center "HISTOIRE"
 * S3: Figure speaking to audience — right-aligned. Text left "RETIENNE"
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

// ═══ SVG: Brain with 5 glowing zones (S1) ════════════════════════════════
const BrainZones: React.FC<{ fl: number }> = ({ fl }) => {
  const zones = [
    { cx: 200, cy: 220, label: "1" },
    { cx: 310, cy: 180, label: "2" },
    { cx: 350, cy: 300, label: "3" },
    { cx: 180, cy: 360, label: "4" },
    { cx: 270, cy: 430, label: "5" },
  ];

  return (
    <svg viewBox="0 0 500 650" width={540} height={700}>
      <defs>
        <filter id="vt8-brain-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="18" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
        <radialGradient id="vt8-zone-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.6" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
        </radialGradient>
      </defs>

      <g filter="url(#vt8-brain-glow)">
        {/* Brain outline — left hemisphere */}
        <path d="M250 100 C150 100, 80 160, 70 250 C60 340, 90 420, 130 470 C160 510, 200 530, 250 540"
          fill={SILHOUETTE} stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.4} />
        {/* Brain outline — right hemisphere */}
        <path d="M250 100 C350 100, 420 160, 430 250 C440 340, 410 420, 370 470 C340 510, 300 530, 250 540"
          fill={SILHOUETTE} stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.4} />

        {/* Central fissure */}
        <path d="M250 110 C248 200, 252 300, 250 400 C249 450, 251 500, 250 535"
          fill="none" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.15} />

        {/* Brain folds (sulci) */}
        <path d="M130 200 C160 210, 200 190, 240 200" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />
        <path d="M260 200 C300 190, 340 210, 380 200" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />
        <path d="M120 300 C160 290, 190 310, 240 300" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />
        <path d="M260 300 C300 310, 340 290, 390 300" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />
        <path d="M150 400 C180 390, 210 410, 240 400" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />
        <path d="M260 400 C290 410, 320 390, 360 400" fill="none" stroke={HIGHLIGHT} strokeWidth="0.8" opacity={0.1} />

        {/* Brain stem */}
        <path d="M235 530 C235 560, 240 580, 250 600 C260 580, 265 560, 265 530"
          fill={SILHOUETTE} stroke={HIGHLIGHT} strokeWidth="1" opacity={0.3} />

        {/* 5 glowing zones — sequential activation */}
        {zones.map((z, i) => {
          const activateFrame = 5 + i * 5;
          const zoneOp = interpolate(fl, [activateFrame, activateFrame + 4], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const pulse = 1 + Math.sin((fl - activateFrame) * 0.2) * 0.15 * zoneOp;
          return (
            <g key={i}>
              <circle cx={z.cx} cy={z.cy} r={35 * pulse} fill="url(#vt8-zone-glow)" opacity={zoneOp * 0.7} />
              <circle cx={z.cx} cy={z.cy} r={18 * pulse} fill={ACCENT} opacity={zoneOp * 0.5} />
              <text x={z.cx} y={z.cy + 5} textAnchor="middle" fontFamily="Inter, sans-serif"
                fontSize="14" fontWeight="900" fill={FG} opacity={zoneOp * 0.6}>
                {z.label}
              </text>
            </g>
          );
        })}

        {/* Neural connection lines between zones */}
        {[[0, 1], [1, 2], [2, 3], [3, 4], [0, 3], [1, 4]].map(([a, b], i) => {
          const lineOp = interpolate(fl, [10 + i * 3, 14 + i * 3], [0, 0.15], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return (
            <line key={i}
              x1={zones[a].cx} y1={zones[a].cy}
              x2={zones[b].cx} y2={zones[b].cy}
              stroke={HIGHLIGHT} strokeWidth="1" opacity={lineOp}
              strokeDasharray="4 4"
            />
          );
        })}
      </g>

      {/* Floor shadow */}
      <ellipse cx="250" cy="630" rx="130" ry="14" fill="#12082a" opacity={0.4} />
    </svg>
  );
};

// ═══ SVG: Open book with story flowing (S2) ══════════════════════════════
const OpenBook: React.FC<{ fl: number }> = ({ fl }) => {
  const pageFlutter = Math.sin(fl * 0.12) * 3;
  const storyFlow = interpolate(fl, [0, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg viewBox="0 0 600 750" width={650} height={810}>
      <defs>
        <filter id="vt8-book-glow">
          <feDropShadow dx="0" dy="5" stdDeviation="15" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
        <linearGradient id="vt8-page-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SECONDARY} stopOpacity="0.06" />
          <stop offset="100%" stopColor={SECONDARY} stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="vt8-page-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SECONDARY} stopOpacity="0.12" />
          <stop offset="100%" stopColor={SECONDARY} stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <g filter="url(#vt8-book-glow)">
        {/* Book spine */}
        <rect x="295" y="350" width="10" height="300" rx="2" fill={ACCENT} opacity={0.4} />

        {/* Left page */}
        <path d={`M300 350 L80 ${370 + pageFlutter} L80 ${650 + pageFlutter} L300 650 Z`}
          fill="url(#vt8-page-left)" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.5} />

        {/* Right page */}
        <path d={`M300 350 L520 ${370 - pageFlutter} L520 ${650 - pageFlutter} L300 650 Z`}
          fill="url(#vt8-page-right)" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.5} />

        {/* Text lines on left page */}
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <rect key={`ll${i}`}
            x={100} y={390 + i * 30 + pageFlutter * (i / 7)}
            width={80 + Math.random() * 80} height={4} rx={2}
            fill={HIGHLIGHT} opacity={0.08}
          />
        ))}

        {/* Text lines on right page */}
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <rect key={`rl${i}`}
            x={315} y={390 + i * 30 - pageFlutter * (i / 7)}
            width={80 + Math.random() * 80} height={4} rx={2}
            fill={HIGHLIGHT} opacity={0.08}
          />
        ))}

        {/* Story particles flowing upward from book */}
        {Array.from({ length: 8 }, (_, i) => {
          const particleProgress = ((fl * 2 + i * 15) % 120) / 120;
          const px = 300 + noise2D(`sp${i}`, fl * 0.03, i) * 80;
          const py = 340 - particleProgress * 250;
          const pop = interpolate(particleProgress, [0, 0.1, 0.7, 1], [0, 0.4, 0.2, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          }) * storyFlow;
          return (
            <g key={i}>
              <circle cx={px} cy={py} r={3 + i % 3} fill={HIGHLIGHT} opacity={pop} />
              {i % 3 === 0 && (
                <rect x={px - 8} y={py - 1} width={16} height={2} rx={1}
                  fill={SECONDARY} opacity={pop * 0.5} />
              )}
            </g>
          );
        })}

        {/* Book cover edges */}
        <path d="M75 365 L75 655 C75 660, 78 665, 85 665 L300 655"
          fill="none" stroke={ACCENT} strokeWidth="3" opacity={0.3} />
        <path d="M525 365 L525 655 C525 660, 522 665, 515 665 L300 655"
          fill="none" stroke={ACCENT} strokeWidth="3" opacity={0.3} />
      </g>

      {/* Floor shadow */}
      <ellipse cx="300" cy="680" rx="150" ry="14" fill="#12082a" opacity={0.35} />
    </svg>
  );
};

// ═══ SVG: Figure speaking to audience (S3) ═══════════════════════════════
const SpeakerFigure: React.FC<{ fl: number }> = ({ fl }) => {
  const gestureAngle = Math.sin(fl * 0.1) * 8;
  const soundWaveOp = interpolate(fl % 20, [0, 5, 15, 20], [0, 0.3, 0.15, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <svg viewBox="0 0 650 800" width={700} height={860}>
      <defs>
        <filter id="vt8-spk-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={HIGHLIGHT} floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Audience silhouettes (background) */}
      {[150, 250, 350, 450, 530].map((x, i) => (
        <g key={i} opacity={0.15}>
          <ellipse cx={x} cy={620} rx={25} ry={28} fill={SILHOUETTE} />
          <rect x={x - 22} y={645} width={44} height={70} rx={10} fill={SILHOUETTE} />
        </g>
      ))}

      <g filter="url(#vt8-spk-glow)">
        {/* Speaker — centered, elevated */}
        {/* Head */}
        <ellipse cx="340" cy="260" rx="38" ry="42" fill={SILHOUETTE} />

        {/* Torso */}
        <path d="M340 300 C305 305, 275 330, 270 370 L265 440 L415 440 L410 370 C405 330, 375 305, 340 300Z"
          fill={SILHOUETTE} />

        {/* Right arm — gesturing up */}
        <rect x="410" y="310" width="35" height="130" rx="12" fill={SILHOUETTE}
          transform={`rotate(${-30 + gestureAngle}, 410, 310)`} />
        {/* Hand */}
        <ellipse cx="430" cy="250" rx="12" ry="14" fill={SILHOUETTE}
          transform={`rotate(${gestureAngle * 0.5}, 430, 250)`} />

        {/* Left arm — at side */}
        <rect x="235" y="330" width="35" height="140" rx="12" fill={SILHOUETTE}
          transform="rotate(10, 235, 330)" />

        {/* Legs — rect-based */}
        <rect x="300" y="440" width="50" height="250" rx="14" fill={SILHOUETTE} />
        <rect x="355" y="440" width="50" height="250" rx="14" fill={SILHOUETTE} />

        {/* Suit detail */}
        <path d="M320 310 L340 340 L360 310" fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.3} />

        {/* Sound waves from mouth */}
        {[0, 1, 2].map(i => {
          const waveR = 15 + i * 18;
          const waveOp = soundWaveOp * (1 - i * 0.3);
          return (
            <path key={i}
              d={`M${375 + i * 8} ${255} A${waveR} ${waveR} 0 0 1 ${375 + i * 8} ${275}`}
              fill="none" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={waveOp}
            />
          );
        })}
      </g>

      {/* Podium */}
      <rect x="290" y="560" width="100" height="120" rx="4" fill={ACCENT} opacity={0.25} />
      <rect x="285" y="555" width="110" height="10" rx="3" fill={ACCENT} opacity={0.35} />
      <line x1="285" y1="555" x2="395" y2="555" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.2} />

      {/* Floor shadow */}
      <ellipse cx="340" cy="700" rx="160" ry="16" fill="#12082a" opacity={0.4} />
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

// ═══ SCENE 1 — Brain "5 ZONES" ═══════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt8c1");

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
            <Ghost t="CERVEAU" f={fl} s="vt8g1" fs={350} x={-30} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt8d1" />
            <FigureGlow x={540} y={550} rx={300} ry={380} />
            <div style={{ position: "absolute", left: 540 - 350, top: 240, transform: `scale(${heroScale * HERO_SCALE})`, opacity: heroOp, transformOrigin: "center top" }}>
              <BrainZones fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Storytelling active</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 50, opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>5 ZONES</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt8b1" />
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

// ═══ SCENE 2 — Open Book "HISTOIRE" (START=44) ═══════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt8c2");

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
            <Ghost t="RÉCIT" f={fl} s="vt8g2" fs={340} x={-60} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt8d2" />
            <FigureGlow x={540} y={520} rx={300} ry={370} />
            <div style={{ position: "absolute", left: 540 - 420, top: 250, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <OpenBook fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN, textAlign: "center", opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Raconte une</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN + 50, textAlign: "center", opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "center center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>HISTOIRE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt8b2" />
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

// ═══ SCENE 3 — Speaker "RETIENNE" (START=92) ═════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt8c3");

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

  const figP = sp(fl, 2, fps, SPRINGS.snappy);
  const figScale = interpolate(figP, [0, 1], [0.7, 1]);
  const figOp = interpolate(figP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 12);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="MÉMOIRE" f={fl} s="vt8g3" fs={320} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt8d3" />
            <FigureGlow x={540} y={500} rx={320} ry={380} />
            <div style={{ position: "absolute", left: 540 - 455, top: 220, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <SpeakerFigure fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: setupOp }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Qu'on</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 48, opacity: accent.op }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>RETIENNE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt8b3" />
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

export const VtIter8Story: React.FC = () => {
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
