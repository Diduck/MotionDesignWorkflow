/**
 * VtIter9Dunning — "L'effet Dunning-Kruger"
 * velvet-throne — Iteration 9 (connaissance/doute/compétence)
 * 144f @ 24fps
 *
 * S1: Dunning-Kruger curve (mountain of ignorance) — left "SURESTIMENT"
 * S2: Figure with crown vs figure with books — center "EXPERTS"
 * S3: Scale/balance tipping — right "LE DOUTE"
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

// ═══ SVG: Dunning-Kruger Curve (S1) ═══════════════════════════════════════
const DKCurve: React.FC<{ fl: number }> = ({ fl }) => {
  const drawProgress = interpolate(fl, [3, 35], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const dotPulse = Math.sin(fl * 0.15) * 3;

  // DK curve points
  const curvePoints = "M60 500 C100 480, 130 200, 170 150 C210 100, 230 180, 260 350 C290 500, 350 550, 400 520 C430 500, 470 400, 520 350";

  return (
    <svg viewBox="0 0 580 680" width={620} height={730}>
      <defs>
        <linearGradient id="vt9-curve-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={HIGHLIGHT} stopOpacity="0.6" />
          <stop offset="50%" stopColor={ACCENT} stopOpacity="0.4" />
          <stop offset="100%" stopColor={HIGHLIGHT} stopOpacity="0.6" />
        </linearGradient>
        <filter id="vt9-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#vt9-glow)">
        {/* Axes */}
        <line x1="50" y1="560" x2="550" y2="560" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
        <line x1="50" y1="560" x2="50" y2="80" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />

        {/* Axis labels */}
        <text x="300" y="610" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="14" fontWeight="700" fill={HIGHLIGHT} opacity={0.25}>
          COMPÉTENCE →
        </text>
        <text x="30" y="320" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="14" fontWeight="700" fill={HIGHLIGHT} opacity={0.25}
          transform="rotate(-90, 30, 320)">
          CONFIANCE →
        </text>

        {/* The curve — animated draw */}
        <path d={curvePoints}
          fill="none" stroke="url(#vt9-curve-grad)" strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="900"
          strokeDashoffset={900 * (1 - drawProgress)}
        />

        {/* Peak of Mount Stupid */}
        <circle cx="170" cy={150 + dotPulse} r="8" fill={ACCENT} opacity={drawProgress > 0.3 ? 0.6 : 0} />
        <text x="170" y="115" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="12" fontWeight="700" fill={HIGHLIGHT}
          opacity={drawProgress > 0.3 ? 0.35 : 0}>
          Mt Stupide
        </text>

        {/* Valley of Despair */}
        <circle cx="290" cy={350 + dotPulse} r="8" fill={ACCENT} opacity={drawProgress > 0.6 ? 0.6 : 0} />
        <text x="290" y="385" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="12" fontWeight="700" fill={HIGHLIGHT}
          opacity={drawProgress > 0.6 ? 0.35 : 0}>
          Vallée du doute
        </text>

        {/* Plateau of sustainability */}
        <circle cx="520" cy={350 + dotPulse} r="8" fill={ACCENT} opacity={drawProgress > 0.9 ? 0.6 : 0} />
        <text x="510" y="325" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="12" fontWeight="700" fill={HIGHLIGHT}
          opacity={drawProgress > 0.9 ? 0.35 : 0}>
          Expertise
        </text>

        {/* Filled area under curve */}
        <path d={`${curvePoints} L520 560 L60 560 Z`}
          fill={ACCENT} opacity={0.06 * drawProgress}
        />
      </g>

      <ellipse cx="290" cy="640" rx="150" ry="14" fill="#12082a" opacity={0.3} />
    </svg>
  );
};

// ═══ SVG: Two contrasting figures (S2) ════════════════════════════════════
const TwoFigures: React.FC<{ fl: number }> = ({ fl }) => {
  const crownBob = Math.sin(fl * 0.2) * 3;
  const bookPulse = Math.sin(fl * 0.12) * 2;

  return (
    <svg viewBox="0 0 700 800" width={750} height={860}>
      <defs>
        <filter id="vt9-fig-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={HIGHLIGHT} floodOpacity="0.3" />
        </filter>
      </defs>

      <g filter="url(#vt9-fig-glow)">
        {/* === LEFT FIGURE: Ignorant with crown === */}
        <g>
          {/* Crown */}
          <path d={`M150 ${200 + crownBob} L135 ${175 + crownBob} L155 ${190 + crownBob} L175 ${170 + crownBob} L195 ${190 + crownBob} L215 ${175 + crownBob} L200 ${200 + crownBob} Z`}
            fill={ACCENT} opacity={0.5} stroke={HIGHLIGHT} strokeWidth="1" />
          {/* Head */}
          <ellipse cx="175" cy={240 + crownBob * 0.5} rx="32" ry="36" fill={SILHOUETTE} />
          {/* Torso — puffed up chest */}
          <path d="M175 275 C145 280, 120 310, 118 350 L115 420 L235 420 L232 350 C230 310, 205 280, 175 275Z"
            fill={SILHOUETTE} />
          {/* Arms on hips (power pose) — rect */}
          <rect x="90" y="320" width="35" height="100" rx="12" fill={SILHOUETTE}
            transform="rotate(-15, 90, 320)" />
          <rect x="225" y="320" width="35" height="100" rx="12" fill={SILHOUETTE}
            transform="rotate(15, 225, 320)" />
          {/* Legs — wide stance */}
          <rect x="125" y="420" width="50" height="230" rx="14" fill={SILHOUETTE}
            transform="rotate(-5, 125, 420)" />
          <rect x="180" y="420" width="50" height="230" rx="14" fill={SILHOUETTE}
            transform="rotate(5, 180, 420)" />

          {/* Confidence bar (full) */}
          <rect x="115" y="680" width="120" height="10" rx="4" fill={ACCENT} opacity={0.4} />
          <rect x="115" y="680" width="120" height="10" rx="4" fill={HIGHLIGHT} opacity={0.2} />
        </g>

        {/* VS separator */}
        <text x="350" y="420" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="24" fontWeight="900" fill={HIGHLIGHT} opacity={0.12}>VS</text>
        <line x1="350" y1="250" x2="350" y2="650" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.06} strokeDasharray="6 4" />

        {/* === RIGHT FIGURE: Expert, humble, books === */}
        <g>
          {/* Head — slightly tilted down (humble) */}
          <ellipse cx="525" cy="255" rx="32" ry="36" fill={SILHOUETTE} />
          {/* Torso — normal, relaxed */}
          <path d="M525 290 C500 295, 480 315, 478 345 L475 420 L575 420 L572 345 C570 315, 550 295, 525 290Z"
            fill={SILHOUETTE} />
          {/* Right arm holding books */}
          <rect x="565" y="310" width="35" height="130" rx="12" fill={SILHOUETTE}
            transform="rotate(5, 565, 310)" />
          {/* Stack of books */}
          {[0, 1, 2].map(i => (
            <rect key={i} x={585} y={400 - i * 22 + bookPulse * i * 0.3}
              width={55} height={18} rx={3}
              fill={ACCENT} opacity={0.35 + i * 0.08}
              stroke={HIGHLIGHT} strokeWidth="0.5"
            />
          ))}
          {/* Left arm */}
          <rect x="445" y="320" width="35" height="130" rx="12" fill={SILHOUETTE}
            transform="rotate(-5, 445, 320)" />
          {/* Legs */}
          <rect x="490" y="420" width="50" height="230" rx="14" fill={SILHOUETTE} />
          <rect x="530" y="420" width="50" height="230" rx="14" fill={SILHOUETTE} />

          {/* Confidence bar (half) */}
          <rect x="475" y="680" width="120" height="10" rx="4" fill={ACCENT} opacity={0.15} />
          <rect x="475" y="680" width="55" height="10" rx="4" fill={HIGHLIGHT} opacity={0.2} />
          {/* Question mark above */}
          <text x="525" y="225" textAnchor="middle" fontFamily="Inter, sans-serif"
            fontSize="28" fontWeight="900" fill={HIGHLIGHT} opacity={0.2}>?</text>
        </g>
      </g>

      <ellipse cx="350" cy="710" rx="200" ry="16" fill="#12082a" opacity={0.35} />
    </svg>
  );
};

// ═══ SVG: Balance/Scale tipping (S3) ═════════════════════════════════════
const BalanceScale: React.FC<{ fl: number }> = ({ fl }) => {
  const tiltAngle = interpolate(fl, [5, 25], [0, -12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const swingDamped = Math.sin(fl * 0.15) * Math.max(0, 1 - fl / 40) * 3;

  return (
    <svg viewBox="0 0 600 750" width={650} height={810}>
      <defs>
        <filter id="vt9-scale-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={BG_MID} floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#vt9-scale-glow)">
        {/* Base/Stand */}
        <rect x="265" y="550" width="70" height="120" rx="6" fill={ACCENT} opacity={0.3} />
        <rect x="240" y="660" width="120" height="18" rx="6" fill={ACCENT} opacity={0.4} />
        <line x1="240" y1="660" x2="360" y2="660" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />

        {/* Pillar */}
        <rect x="290" y="200" width="20" height="360" rx="4" fill={SILHOUETTE} />
        <circle cx="300" cy="200" r="12" fill={ACCENT} opacity={0.4} />

        {/* Beam (tilting) */}
        <g transform={`rotate(${tiltAngle + swingDamped}, 300, 200)`}>
          <rect x="80" y="195" width="440" height="10" rx="4" fill={SILHOUETTE} />
          <line x1="80" y1="195" x2="520" y2="195" stroke={HIGHLIGHT} strokeWidth="1" opacity={0.15} />

          {/* Left pan — "Connaissance" (heavier) */}
          <line x1="120" y1="205" x2="120" y2="290" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
          <path d="M60 290 L120 320 L180 290" fill={ACCENT} opacity={0.2}
            stroke={HIGHLIGHT} strokeWidth="1" />
          {/* Books/knowledge icons */}
          {[0, 1, 2, 3].map(i => (
            <rect key={i} x={95 + i % 2 * 20} y={270 - i * 12}
              width={30} height={10} rx={2}
              fill={ACCENT} opacity={0.4} />
          ))}

          {/* Right pan — "Confiance" (lighter) */}
          <line x1="480" y1="205" x2="480" y2="290" stroke={HIGHLIGHT} strokeWidth="1.5" opacity={0.2} />
          <path d="M420 290 L480 320 L540 290" fill={ACCENT} opacity={0.15}
            stroke={HIGHLIGHT} strokeWidth="1" />
          {/* Light feather / small icon */}
          <path d="M475 280 C478 270, 485 265, 480 255 C470 265, 472 270, 475 280Z"
            fill={HIGHLIGHT} opacity={0.2} />
        </g>

        {/* Labels */}
        <text x="120" y="380" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="13" fontWeight="700" fill={HIGHLIGHT} opacity={0.2}>
          SAVOIR
        </text>
        <text x="480" y="370" textAnchor="middle" fontFamily="Inter, sans-serif"
          fontSize="13" fontWeight="700" fill={HIGHLIGHT} opacity={0.2}>
          CERTITUDE
        </text>
      </g>

      <ellipse cx="300" cy="700" rx="140" ry="14" fill="#12082a" opacity={0.35} />
    </svg>
  );
};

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

const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt9c1");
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
            <Ghost t="KRUGER" f={fl} s="vt9g1" fs={380} x={-30} y={250} r={-3} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={HIGHLIGHT} sp={0.3} sd="vt9d1" />
            <FigureGlow x={540} y={580} rx={320} ry={400} />
            <div style={{ position: "absolute", left: 540 - 400, top: 280, transform: `scale(${heroScale * HERO_SCALE})`, opacity: heroOp, transformOrigin: "center top" }}>
              <DKCurve fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN, opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Les incompétents se</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, top: MARGIN + 50, opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "left center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>SURESTIMENT</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={HIGHLIGHT} sd="vt9b1" />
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

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 44; const END = 96;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt9c2");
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
            <Ghost t="VS" f={fl} s="vt9g2" fs={420} x={100} y={300} r={-2} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.03} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c={HIGHLIGHT} sp={0.35} sd="vt9d2" />
            <FigureGlow x={400} y={500} rx={350} ry={380} />
            <div style={{ position: "absolute", left: 540 - 488, top: 220, transform: `scale(${figScale * HERO_SCALE})`, opacity: figOp, transformOrigin: "center top" }}>
              <TwoFigures fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN, textAlign: "center", opacity: Math.min(setupOp, textExit) }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Les vrais</span>
            </div>
            <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: MARGIN + 50, textAlign: "center", opacity: Math.min(accent.op, textExit) }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "center center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 56, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>EXPERTS</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt9b2" />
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

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 92; const END = 143;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(fl, "vt9c3");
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
  const scaleP = sp(fl, 2, fps, SPRINGS.snappy);
  const scaleScale = interpolate(scaleP, [0, 1], [0.7, 1]);
  const scaleOp = interpolate(scaleP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const setupOp = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = useAccent(fl, fps, 12);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${BG_MID}, #2a0845, ${BG})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: contentOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DOUTE" f={fl} s="vt9g3" fs={360} x={-20} y={200} r={-4} c="rgba(138,92,184,0.04)" fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (<line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
              {Array.from({ length: 22 }, (_, i) => (<line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={HIGHLIGHT} strokeWidth={0.5} opacity={0.04} />))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={HIGHLIGHT} sp={0.25} sd="vt9d3" />
            <FigureGlow x={540} y={550} rx={300} ry={380} />
            <div style={{ position: "absolute", left: 540 - 420, top: 250, transform: `scale(${scaleScale * HERO_SCALE})`, opacity: scaleOp, transformOrigin: "center top" }}>
              <BalanceScale fl={fl} />
            </div>
          </div>
          <GroundPlane opacity={contentOp} />
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN, opacity: setupOp, textAlign: "right" }}>
              <span style={{ fontFamily: inter, fontSize: 36, fontWeight: 700, color: FG, letterSpacing: "-0.5px" }}>Engendre</span>
            </div>
            <div style={{ position: "absolute", right: MARGIN, top: MARGIN + 48, opacity: accent.op, textAlign: "right" }}>
              <ChromaticAberration intensity={accent.chroma}>
                <div style={{ transform: `scale(${accent.scale})`, transformOrigin: "right center", filter: accent.blur > 0.1 ? `blur(${accent.blur}px)` : undefined }}>
                  <span style={{ fontFamily: inter, fontSize: 58, fontWeight: 900, color: accent.flash < 1 ? FG : HIGHLIGHT, textShadow: accent.glow, letterSpacing: "-0.5px" }}>LE DOUTE</span>
                </div>
              </ChromaticAberration>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={HIGHLIGHT} sd="vt9b3" />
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

export const VtIter9Dunning: React.FC = () => {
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
