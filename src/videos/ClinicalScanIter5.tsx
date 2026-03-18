/**
 * ClinicalScanIter5 — "L'ADN humain mesure deux mètres de long"
 * Clinical-scan template, iteration 5 — ADN/origami theme
 * ALL ACCUMULATED FIXES:
 * - contentOp 0.6, grid independent, ghost 0.10
 * - CharStagger for labels (NOT SplitReveal)
 * - SVG lines ≥3px strokeWidth
 * - Lower-third filler every scene
 * - Camera seeds: "i5c1", "i5c2", "i5c3"
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, Typewriter, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const interIt = loadInter("italic", { weights: ["400", "600", "700", "900"], subsets: ["latin"] }).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const W = 1080;
const H = 1920;
const FPS = 24;

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

const GridOverlay: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#96b4aa" />
      )),
    )}
  </svg>
);

const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const bx = 220 + i * 280;
        return <path key={i} d={`M${bx},0 C${bx + Math.sin(i * 2.2) * 200},480 ${bx - Math.sin(i * 2.2 + 1) * 190},960 ${bx + Math.sin(i * 2.2 + 2) * 170},1920`}
          fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.35}
          strokeDasharray="800 400" strokeDashoffset={-offset + i * 230} />;
      })}
    </svg>
  );
};

const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left" ? { left: 60, top: 60 }
    : corner === "top-right" ? { right: 60, top: 60 } : { right: 60, bottom: 120 };
  return (
    <div style={{ position: "absolute", ...pos }}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35} fill="#2a2a2a" opacity={0.7} />
        ))}
      </svg>
    </div>
  );
};

const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const circ = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circ, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={drawP} />
    </svg>
  );
};

const MintGlow: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const showP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: showP * (0.7 + Math.sin(frame * 0.13) * 0.15),
      transform: `scale(${showP * (1 + Math.sin(frame * 0.13) * 0.03)})`,
      pointerEvents: "none", mixBlendMode: "screen",
    }} />
  );
};

const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({ cx, cy, r, frame, delay }) => {
  const drawP = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40} style={{
      position: "absolute", left: cx - r - 20, top: cy - r - 20,
      transform: `rotate(${frame * 0.5}deg)`, transformOrigin: "center", pointerEvents: "none",
    }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke={HIGHLIGHT} strokeWidth={2.5} strokeDasharray="16 12" opacity={drawP * 0.8} />
    </svg>
  );
};

// ─── DNA DOUBLE HELIX HERO (750px center) ────────────────────────────────────
const DNAHelixHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const rotAngle = frame * 0.8; // slow rotation in degrees
  const breathe = Math.sin(frame * 0.035) * 3;

  // Generate helix rungs (base pairs)
  const NUM_RUNGS = 18;
  const helixHeight = 560;
  const helixTop = 90;
  const amplitude = 100;

  const rungs = Array.from({ length: NUM_RUNGS }, (_, i) => {
    const t = i / (NUM_RUNGS - 1);
    const y1 = helixTop + t * helixHeight;
    // two strands offset by PI
    const phase = (t * Math.PI * 4) + (rotAngle * Math.PI) / 180;
    const x1 = 375 + Math.sin(phase) * amplitude;          // strand A
    const x2 = 375 + Math.sin(phase + Math.PI) * amplitude; // strand B
    const depth = Math.sin(phase); // -1 to 1, determines front/back
    return { t, y1, x1, x2, depth, phase };
  });

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 750 750">
        <defs>
          <linearGradient id="dnaStrandA" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c0c0c0" />
            <stop offset="50%" stopColor="#989898" />
            <stop offset="100%" stopColor="#606060" />
          </linearGradient>
          <linearGradient id="dnaStrandB" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b0b0b0" />
            <stop offset="50%" stopColor="#787878" />
            <stop offset="100%" stopColor="#505050" />
          </linearGradient>
          <radialGradient id="dnaHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.06" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="dnaShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="14" floodColor="rgba(0,0,0,0.1)" />
          </filter>
        </defs>

        {/* Background halo */}
        <circle cx={375} cy={375} r={300} fill="url(#dnaHalo)" />

        {/* Backbone strand A path */}
        <path
          d={`M ${rungs[0].x1},${rungs[0].y1} ` +
            rungs.slice(1).map(r => `L ${r.x1},${r.y1}`).join(" ")}
          fill="none" stroke="url(#dnaStrandA)" strokeWidth={7}
          strokeLinecap="round" strokeLinejoin="round"
          filter="url(#dnaShadow)" opacity={0.85}
        />

        {/* Backbone strand B path */}
        <path
          d={`M ${rungs[0].x2},${rungs[0].y1} ` +
            rungs.slice(1).map(r => `L ${r.x2},${r.y1}`).join(" ")}
          fill="none" stroke="url(#dnaStrandB)" strokeWidth={7}
          strokeLinecap="round" strokeLinejoin="round"
          filter="url(#dnaShadow)" opacity={0.75}
        />

        {/* Base pair rungs */}
        {rungs.map((r, i) => {
          const isAccent = i % 5 === Math.floor(frame / 6) % 5;
          const rungOpacity = 0.35 + Math.abs(r.depth) * 0.3;
          const rungStroke = isAccent ? ACCENT : "#909090";
          return (
            <g key={i}>
              <line
                x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y1}
                stroke={rungStroke} strokeWidth={isAccent ? 4 : 3}
                opacity={rungOpacity}
                strokeDasharray={r.depth < 0 ? "6 4" : undefined}
              />
              {/* Nucleotide dots on each end */}
              <circle cx={r.x1} cy={r.y1} r={6}
                fill={isAccent ? ACCENT : "#a0a0a0"} opacity={rungOpacity + 0.1} />
              <circle cx={r.x2} cy={r.y1} r={6}
                fill={isAccent ? ACCENT : "#888888"} opacity={rungOpacity + 0.1} />
            </g>
          );
        })}

        {/* Phosphate backbone detail dots — strand A */}
        {Array.from({ length: 30 }, (_, i) => {
          const t = i / 29;
          const yp = helixTop + t * helixHeight;
          const phase = (t * Math.PI * 4) + (rotAngle * Math.PI) / 180;
          const xp = 375 + Math.sin(phase) * amplitude;
          const pulse = Math.sin(frame * 0.07 + i * 0.3) * 0.1;
          return (
            <circle key={`pd${i}`} cx={xp} cy={yp} r={2.5}
              fill="#c8c8c8" opacity={0.4 + pulse} />
          );
        })}

        {/* Strand label ticks */}
        <text x={490} y={120} fontSize={16} fontFamily={interIt} fill={ACCENT} opacity={0.45} style={{ fontStyle: "italic" }}>A</text>
        <text x={250} y={180} fontSize={16} fontFamily={interIt} fill={ACCENT} opacity={0.45} style={{ fontStyle: "italic" }}>B</text>
        <text x={490} y={640} fontSize={16} fontFamily={interIt} fill="#909090" opacity={0.3} style={{ fontStyle: "italic" }}>2m déroulé</text>
      </svg>
    </div>
  );
};

// ─── CHROMATIN FOLD HERO (650px right) ───────────────────────────────────────
const ChromatinFoldHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.045) * 3;

  // Histone cores with DNA wrapped around
  const histones: Array<{ cx: number; cy: number; r: number; label: string }> = [
    { cx: 160, cy: 180, r: 28, label: "H1" },
    { cx: 310, cy: 130, r: 28, label: "H2A" },
    { cx: 460, cy: 180, r: 28, label: "H2B" },
    { cx: 220, cy: 300, r: 28, label: "H3" },
    { cx: 390, cy: 300, r: 28, label: "H4" },
    { cx: 300, cy: 420, r: 32, label: "H1" },
  ];

  // Fold level indicators
  const foldLevels = [
    { y: 500, label: "2 nm — ADN nu", w: 320 },
    { y: 555, label: "11 nm — collier perles", w: 260 },
    { y: 610, label: "30 nm — solénoïde", w: 200 },
    { y: 665, label: "700 nm — chromosome", w: 150 },
  ];

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 750">
        <defs>
          <radialGradient id="histoneGrad" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#c8c8c8" />
            <stop offset="100%" stopColor="#707070" />
          </radialGradient>
          <radialGradient id="chromHalo" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="histShadow">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(0,0,0,0.1)" />
          </filter>
        </defs>

        <circle cx={325} cy={320} r={280} fill="url(#chromHalo)" />

        {/* DNA backbone winding between histones */}
        <path
          d={`M60,200 C100,120 ${histones[0].cx - 30},${histones[0].cy - 20}
              ${histones[0].cx + 30},${histones[0].cy - 20}
              C${histones[0].cx + 60},${histones[0].cy - 10} ${histones[1].cx - 40},${histones[1].cy - 15}
              ${histones[1].cx + 40},${histones[1].cy - 15}
              C${histones[1].cx + 70},${histones[1].cy} ${histones[2].cx - 40},${histones[2].cy - 20}
              ${histones[2].cx + 40},${histones[2].cy - 20}
              C${histones[2].cx + 60},${histones[2].cy + 10} 530,220 560,280`}
          fill="none" stroke="#909090" strokeWidth={3.5} opacity={0.5}
          strokeDasharray="none"
        />
        {/* Second DNA strand from histones 4-5-6 */}
        <path
          d={`M80,350 C130,320 ${histones[3].cx - 30},${histones[3].cy - 15}
              ${histones[3].cx + 30},${histones[3].cy - 15}
              C${histones[3].cx + 70},${histones[3].cy} ${histones[4].cx - 50},${histones[4].cy - 15}
              ${histones[4].cx + 40},${histones[4].cy - 15}
              C${histones[4].cx + 60},${histones[4].cy + 10} ${histones[5].cx - 40},${histones[5].cy - 20}
              ${histones[5].cx + 40},${histones[5].cy - 20}
              C${histones[5].cx + 70},${histones[5].cy + 10} 590,460 580,490`}
          fill="none" stroke="#909090" strokeWidth={3.5} opacity={0.4}
        />

        {/* Histone octamers */}
        {histones.map((h, i) => {
          const pulse = 1 + Math.sin(frame * 0.05 + i * 0.6) * 0.04;
          const isActive = i === Math.floor(frame / 14) % histones.length;
          return (
            <g key={i}>
              {/* DNA wrapped around histone — curved arcs */}
              <circle cx={h.cx} cy={h.cy} r={h.r + 12}
                fill="none" stroke="#b0b0b0" strokeWidth={3}
                strokeDasharray="20 8" opacity={0.3} />
              {/* Histone core */}
              <circle cx={h.cx} cy={h.cy} r={h.r * pulse}
                fill="url(#histoneGrad)" filter="url(#histShadow)"
                opacity={isActive ? 0.9 : 0.65} />
              {/* Accent glow on active */}
              {isActive && (
                <circle cx={h.cx} cy={h.cy} r={h.r * pulse + 8}
                  fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.4} />
              )}
              {/* Label */}
              <text x={h.cx} y={h.cy + 5} fontSize={10} fontFamily={interIt}
                fill={isActive ? ACCENT : "#e0e0e0"} textAnchor="middle"
                opacity={0.7} style={{ fontStyle: "italic" }}>{h.label}</text>
            </g>
          );
        })}

        {/* Fold level scale */}
        {foldLevels.map((lv, i) => {
          const showP = interpolate(frame, [i * 6, i * 6 + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <g key={i} opacity={showP}>
              <line x1={60} y1={lv.y} x2={60 + lv.w * showP} y2={lv.y}
                stroke={i === 0 ? ACCENT : "#909090"} strokeWidth={i === 0 ? 3 : 2.5} />
              <text x={70 + lv.w} y={lv.y + 5} fontSize={13} fontFamily={interIt}
                fill={i === 0 ? ACCENT : "#888"} opacity={0.6} style={{ fontStyle: "italic" }}>{lv.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ─── ORIGAMI FOLD HERO (600px bottom-peek) ───────────────────────────────────
const OrigamiFoldHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  const slowRot = frame * 0.3; // degrees, slow tumble

  // Origami facets — angular polyhedron inspired by folded paper
  const facets = [
    // front face group
    { pts: "300,100 440,200 300,280 160,200", fill: "#b0b0b0", stroke: "#707070", opacity: 0.75 },
    { pts: "300,280 440,200 480,340 300,380", fill: "#989898", stroke: "#606060", opacity: 0.65 },
    { pts: "300,280 160,200 120,340 300,380", fill: "#c0c0c0", stroke: "#808080", opacity: 0.70 },
    { pts: "300,380 480,340 460,500 300,520", fill: "#909090", stroke: "#585858", opacity: 0.60 },
    { pts: "300,380 120,340 140,500 300,520", fill: "#a8a8a8", stroke: "#686868", opacity: 0.55 },
    // top cap
    { pts: "300,100 440,200 380,60 240,60", fill: "#d0d0d0", stroke: "#909090", opacity: 0.80 },
    { pts: "300,100 160,200 220,60 380,60", fill: "#c8c8c8", stroke: "#888888", opacity: 0.75 },
  ];

  // fold lines
  const foldLines = [
    { x1: 300, y1: 100, x2: 300, y2: 520 },
    { x1: 160, y1: 200, x2: 480, y2: 340 },
    { x1: 440, y1: 200, x2: 120, y2: 340 },
  ];

  // decorative stars
  const stars = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + (frame * 0.015);
    const dist = 230 + random(`osd${i}`) * 40;
    return {
      cx: 300 + dist * Math.cos(angle),
      cy: 310 + dist * Math.sin(angle) * 0.7,
      r: 2.5 + random(`osr${i}`) * 3,
      op: 0.3 + random(`oso${i}`) * 0.4,
    };
  });

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 700">
        <defs>
          <filter id="origShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="rgba(0,0,0,0.12)" />
          </filter>
          <radialGradient id="origHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.05" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <circle cx={300} cy={310} r={260} fill="url(#origHalo)" />

        {/* Origami facets */}
        <g filter="url(#origShadow)" transform={`rotate(${slowRot % 6 - 3}, 300, 310)`}>
          {facets.map((f, i) => (
            <polygon key={i} points={f.pts}
              fill={f.fill} stroke={f.stroke} strokeWidth={2.5}
              opacity={f.opacity} />
          ))}
          {/* Fold crease lines */}
          {foldLines.map((l, i) => (
            <line key={i}
              x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
              stroke="#707070" strokeWidth={1.5} opacity={0.4}
              strokeDasharray="8 5"
            />
          ))}
        </g>

        {/* Decorative stars / dots around */}
        {stars.map((s, i) => (
          <g key={i}>
            <circle cx={s.cx} cy={s.cy} r={s.r} fill={ACCENT} opacity={s.op} />
            {i % 2 === 0 && (
              <line x1={s.cx - s.r * 2} y1={s.cy} x2={s.cx + s.r * 2} y2={s.cy}
                stroke={ACCENT} strokeWidth={1} opacity={s.op * 0.5} />
            )}
            {i % 2 === 1 && (
              <line x1={s.cx} y1={s.cy - s.r * 2} x2={s.cx} y2={s.cy + s.r * 2}
                stroke={ACCENT} strokeWidth={1} opacity={s.op * 0.5} />
            )}
          </g>
        ))}

        {/* Measurement annotations */}
        <line x1={480} y1={100} x2={530} y2={520} stroke="#909090" strokeWidth={1.5} opacity={0.25} strokeDasharray="4 4" />
        <text x={535} y={200} fontSize={13} fontFamily={interIt} fill="#909090" opacity={0.35} style={{ fontStyle: "italic" }}>6 μm</text>
        <text x={535} y={420} fontSize={13} fontFamily={interIt} fill={ACCENT} opacity={0.4} style={{ fontStyle: "italic" }}>noyau</text>
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i5c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + openX + eP * 300;
  const camY = cam.wY + eP * -200;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eP * 12);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-(camX + skX)}px, ${-(camY + skY)}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep bg: ghost text */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="HÉLICE" f={fl} s="i5g1" fs={340} x={160} y={300} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 — Deco: curves, dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i5d1" />
        </div>
        {/* Z2 — Hero: DNA helix center-dominant */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <DNAHelixHero frame={fl} x={540} y={680} size={750} />
        </div>
        {/* Z3 — Text layer: anchored */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "2M" accent below hero left */}
          <div style={{ position: "absolute", left: 180, top: 1050 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 150, fontWeight: 900,
                  fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`,
                }}>2M</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Subtitle */}
          <div style={{ position: "absolute", left: 180, top: 1230 }}>
            <Typewriter text="dans 6 micromètres." delay={10} speed={1.5} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, right: 180, top: 1500, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="top-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 — Foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i5b1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46; const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i5c2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const zoom = interpolate(fl, [0, END - START], [1.0, 1.04], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const camX = cam.wX + eP * -350;
  const camY = cam.wY + eP * 200;
  const camZ = cam.wZ * openScale * zoom;
  const camB = Math.max(openBlur, eP * 12);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="DENSE" f={fl} s="i5g2" fs={310} x={-20} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i5d2" />
        </div>
        {/* Z2 — ChromatinFold hero right */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={720} cy={600} r={110} frame={fl} delay={4} />
          <ChromatinFoldHero frame={fl} x={720} y={600} size={650} />
          <DashedCircle cx={720} cy={600} r={130} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 180, top: 400 }}>
            <CharStagger text="repliement" delay={3} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {[
            { text: "> double hélice", delay: 10 },
            { text: "> nucléosomes", delay: 22 },
            { text: "> chromosome", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 180, top: 510 + i * 55 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={28} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1500, display: "flex", gap: 16 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{ width: i === 2 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 2 ? ACCENT : TX, opacity: i === 2 ? 0.5 : 0.15 }} />
            ))}
          </div>
          <Barcode corner="top-left" />
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center",
            fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i5b2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96; const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i5c3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = cam.wX + openX + skX;
  const camY = cam.wY + skY;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glitchOp = interpolate(fl, [END - START - 8, END - START], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="UNIVERS" f={fl} s="i5g3" fs={290} x={-30} y={600} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i5d3" />
        </div>
        {/* Z2 — Origami hero bottom-peek */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <OrigamiFoldHero frame={fl} x={540} y={1400} size={600} />
          <DashedArc cx={540} cy={1350} r={140} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, top: 400, right: 100 }}>
            <TextScramble text="origami" delay={4} duration={18} fontSize={100} fontWeight={900}
              fontFamily={interIt} color={ACCENT} scrambleColor={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, top: 540 }}>
            <Typewriter text="le plus dense de l'univers." delay={14} speed={1.5} fontSize={26} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, right: 180, top: 1450, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="bottom-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center",
            fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i5b3" />
        </div>
      </div>
      {glitchOp > 0.01 && (
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(46,232,165,0.03) 4px, rgba(46,232,165,0.03) 6px)", opacity: glitchOp, pointerEvents: "none" }} />
      )}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

export const ClinicalScanIter5: React.FC = () => {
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
