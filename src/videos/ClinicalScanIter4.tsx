/**
 * ClinicalScanIter4 — "Le microbiome intestinal pèse deux kilos"
 * Clinical-scan template, iteration 4 — microbiome/gut theme
 * ALL ACCUMULATED FIXES:
 * - contentOp 0.6, grid independent, ghost 0.10
 * - CharStagger for labels (confirmed iter3)
 * - S1 hero = CONCRETE OBJECT (gut organ, not abstraction)
 * - SVG lines ≥3px strokeWidth
 * - Lower-third filler every scene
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

// ─── GUT ORGAN HERO (700px) — CONCRETE OBJECT ──────────────────────────────
const GutOrganHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 4;
  const peristalsis = Math.sin(frame * 0.08) * 3;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="gutGrad" cx="45%" cy="35%">
            <stop offset="0%" stopColor="#c0c0c0" />
            <stop offset="50%" stopColor="#989898" />
            <stop offset="100%" stopColor="#606060" />
          </radialGradient>
          <linearGradient id="gutHL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <filter id="gutShadow">
            <feDropShadow dx="0" dy="10" stdDeviation="20" floodColor="rgba(0,0,0,0.12)" />
          </filter>
          <radialGradient id="gutHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <circle cx={350} cy={380} r={280} fill="url(#gutHalo)" />
        {/* Stomach */}
        <path d={`M280 ${160 + peristalsis} C320 140, 400 150, 420 ${190 + peristalsis} C440 230, 430 300, 400 ${340 + peristalsis} C380 370, 340 380, 300 ${360 - peristalsis} C260 340, 240 290, 260 ${230 - peristalsis} C270 190, 260 170, 280 ${160 + peristalsis}Z`}
          fill="url(#gutGrad)" filter="url(#gutShadow)" />
        <path d={`M280 ${160 + peristalsis} C320 140, 400 150, 420 ${190 + peristalsis} C440 230, 430 300, 400 ${340 + peristalsis} C380 370, 340 380, 300 ${360 - peristalsis} C260 340, 240 290, 260 ${230 - peristalsis} C270 190, 260 170, 280 ${160 + peristalsis}Z`}
          fill="url(#gutHL)" />
        {/* Intestine coils */}
        <path d={`M300 ${360 - peristalsis} C340 400, 420 ${420 + peristalsis}, 400 460 C380 500, 300 ${500 - peristalsis}, 280 520 C260 540, 340 ${560 + peristalsis}, 380 560 C420 560, 440 ${540 - peristalsis}, 420 520 C400 500, 350 ${490 + peristalsis}, 320 500 C290 510, 240 ${530 - peristalsis}, 260 560`}
          fill="none" stroke="#888" strokeWidth={28} strokeLinecap="round" opacity={0.7} />
        {/* Intestine highlight */}
        <path d={`M300 ${360 - peristalsis} C340 400, 420 ${420 + peristalsis}, 400 460 C380 500, 300 ${500 - peristalsis}, 280 520`}
          fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={10} strokeLinecap="round" />
        {/* Bacteria dots on intestine */}
        {Array.from({ length: 15 }, (_, i) => {
          const bx = 260 + random(`gb${i}x`) * 200;
          const by = 380 + random(`gb${i}y`) * 200;
          const br = 4 + random(`gb${i}r`) * 8;
          const pulse = Math.sin(frame * 0.06 + i * 0.5) * 0.15;
          const isAccent = i % 4 === Math.floor(frame / 8) % 4;
          return (
            <circle key={i} cx={bx + noise2D(`gb${i}`, frame * 0.01, 0) * 5}
              cy={by + peristalsis * 0.3} r={br}
              fill={isAccent ? ACCENT : "#888"} opacity={isAccent ? 0.5 + pulse : 0.2 + pulse} />
          );
        })}
        {/* Esophagus tube */}
        <path d="M300 160 C310 120, 320 80, 330 40" fill="none"
          stroke="#888" strokeWidth={16} strokeLinecap="round" opacity={0.5} />
        {/* Inner fold details */}
        <path d="M290 200 C310 230, 350 250, 370 230" fill="none" stroke="#777" strokeWidth={2} opacity={0.3} />
        <path d="M270 260 C300 280, 340 290, 380 270" fill="none" stroke="#777" strokeWidth={2} opacity={0.25} />
        <path d="M260 310 C290 330, 330 340, 370 320" fill="none" stroke="#777" strokeWidth={1.5} opacity={0.2} />
      </svg>
    </div>
  );
};

// ─── MICROBIOME CLUSTER HERO (650px) ────────────────────────────────────────
const MicrobiomeCluster: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.05) * 3;
  // Generate bacteria shapes
  const bacteria: Array<{ cx: number; cy: number; rx: number; ry: number; rot: number; type: "rod" | "cocci" | "spiral" }> = [];
  for (let i = 0; i < 25; i++) {
    const angle = random(`ba${i}`) * Math.PI * 2;
    const dist = 40 + random(`bd${i}`) * 200;
    bacteria.push({
      cx: 325 + dist * Math.cos(angle),
      cy: 325 + dist * Math.sin(angle),
      rx: 10 + random(`br${i}`) * 20,
      ry: 5 + random(`bh${i}`) * 10,
      rot: random(`brot${i}`) * 360,
      type: i % 3 === 0 ? "rod" : i % 3 === 1 ? "cocci" : "spiral",
    });
  }

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 650 650">
        <defs>
          <radialGradient id="bioGrad" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#b0b0b0" />
            <stop offset="100%" stopColor="#707070" />
          </radialGradient>
          <radialGradient id="bioHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="bioShadow">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(0,0,0,0.1)" />
          </filter>
        </defs>
        <circle cx={325} cy={325} r={270} fill="url(#bioHalo)" />
        {/* Bacteria */}
        {bacteria.map((b, i) => {
          const drift = noise2D(`bm${i}`, frame * 0.008, i * 0.1) * 8;
          const pulse = 1 + Math.sin(frame * 0.06 + i * 0.4) * 0.1;
          const isActive = i % 6 === Math.floor(frame / 10) % 6;
          const fill = isActive ? ACCENT : "url(#bioGrad)";
          const op = isActive ? 0.6 : 0.4;
          if (b.type === "rod") {
            return <ellipse key={i} cx={b.cx + drift} cy={b.cy} rx={b.rx * pulse} ry={b.ry * pulse}
              fill={fill} opacity={op} transform={`rotate(${b.rot} ${b.cx + drift} ${b.cy})`}
              filter="url(#bioShadow)" />;
          } else if (b.type === "cocci") {
            return <circle key={i} cx={b.cx + drift} cy={b.cy} r={b.ry * pulse * 1.2}
              fill={fill} opacity={op} filter="url(#bioShadow)" />;
          } else {
            const sp = `M${b.cx + drift - 15},${b.cy} Q${b.cx + drift},${b.cy - 10} ${b.cx + drift + 5},${b.cy} Q${b.cx + drift + 10},${b.cy + 10} ${b.cx + drift + 20},${b.cy}`;
            return <path key={i} d={sp} fill="none" stroke={isActive ? ACCENT : "#888"}
              strokeWidth={3 * pulse} opacity={op} />;
          }
        })}
        {/* Central cluster highlight */}
        <circle cx={325} cy={325} r={60} fill="rgba(255,255,255,0.05)" />
      </svg>
    </div>
  );
};

// ─── BRAIN-GUT AXIS HERO (600px) ────────────────────────────────────────────
const BrainGutAxis: React.FC<{ frame: number; x: number; y: number; size: number }> = ({ frame, x, y, size }) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Signal traveling along axis
  const signalT = (frame * 0.04) % 1;
  const signalY = 120 + signalT * 360;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + breathe, width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="axGrad" cx="45%" cy="35%">
            <stop offset="0%" stopColor="#b8b8b8" />
            <stop offset="100%" stopColor="#686868" />
          </radialGradient>
          <filter id="axShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="12" floodColor="rgba(0,0,0,0.1)" />
          </filter>
        </defs>
        {/* Brain (top) */}
        <path d="M300 80 C350 80, 400 110, 410 160 C420 210, 400 240, 380 260 C360 275, 340 270, 300 265 C260 270, 240 275, 220 260 C200 240, 180 210, 190 160 C200 110, 250 80, 300 80Z"
          fill="url(#axGrad)" filter="url(#axShadow)" />
        {/* Brain fissure */}
        <path d="M300 85 L300 260" fill="none" stroke="#777" strokeWidth={2} opacity={0.4} strokeDasharray="6 4" />
        <path d="M240 130 C260 160, 280 170, 290 200" fill="none" stroke="#888" strokeWidth={1.5} opacity={0.3} />
        <path d="M360 130 C340 160, 320 170, 310 200" fill="none" stroke="#888" strokeWidth={1.5} opacity={0.3} />
        {/* Vagus nerve (connection) */}
        <path d={`M300 265 C310 300, 280 340, 300 380 C320 420, 280 450, 300 480`}
          fill="none" stroke="#808080" strokeWidth={4} opacity={0.5} strokeDasharray="8 6" />
        {/* Signal dots on nerve */}
        {Array.from({ length: 4 }, (_, i) => {
          const sy = signalY + i * 25;
          if (sy > 480 || sy < 265) return null;
          return <circle key={i} cx={300 + Math.sin(sy * 0.02) * 15} cy={sy}
            r={5 - i} fill={ACCENT} opacity={0.6 - i * 0.12} />;
        })}
        {/* Gut (bottom) */}
        <ellipse cx={300} cy={530} rx={80} ry={50} fill="url(#axGrad)" filter="url(#axShadow)" />
        <path d="M240 530 C260 510, 300 505, 340 510 C360 515, 350 530, 330 540"
          fill="none" stroke="#888" strokeWidth={2} opacity={0.3} />
        {/* Bacteria dots on gut */}
        {Array.from({ length: 8 }, (_, i) => {
          const bx = 260 + random(`agb${i}`) * 80;
          const by = 520 + random(`agy${i}`) * 25;
          const isActive = i % 3 === Math.floor(frame / 12) % 3;
          return <circle key={i} cx={bx + noise2D(`agd${i}`, frame * 0.01, 0) * 4}
            cy={by} r={4 + random(`agr${i}`) * 4}
            fill={isActive ? ACCENT : "#888"} opacity={isActive ? 0.5 : 0.25} />;
        })}
        {/* Labels */}
        <text x={400} y={180} fontSize={18} fontFamily={interIt} fill={ACCENT} opacity={0.4} style={{ fontStyle: "italic" }}>cerveau</text>
        <text x={400} y={535} fontSize={18} fontFamily={interIt} fill={ACCENT} opacity={0.4} style={{ fontStyle: "italic" }}>intestin</text>
        {/* Bidirectional arrows */}
        <polygon points="290,290 300,275 310,290" fill={ACCENT} opacity={0.3} />
        <polygon points="290,460 300,475 310,460" fill={ACCENT} opacity={0.3} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCamera(frame, "i4c1");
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="POIDS" f={fl} s="i4g1" fs={380} x={200} y={280} r={-4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i4d1" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <GutOrganHero frame={fl} x={300} y={650} size={700} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 550, top: 550, right: 80 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: interIt, fontSize: 140, fontWeight: 900, fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` }}>2KG</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: 550, top: 720 }}>
            <Typewriter text="plus que ton cerveau." delay={10} speed={1.5} fontSize={28} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, right: 180, top: 1500, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="top-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i4b1" />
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
  const cam = useCamera(frame, "i4c2");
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="FLORE" f={fl} s="i4g2" fs={350} x={-20} y={500} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i4d2" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <MintGlow cx={540} cy={650} r={110} frame={fl} delay={4} />
          <MicrobiomeCluster frame={fl} x={540} y={650} size={650} />
          <DashedCircle cx={540} cy={650} r={130} frame={fl} delay={3} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 180, top: 380 }}>
            <CharStagger text="microbiome" delay={3} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={interIt} color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {[
            { text: "> flore intestinale", delay: 10 },
            { text: "> 2 kilos actifs", delay: 22 },
            { text: "> décisions pilotées", delay: 34 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 180, top: 490 + i * 55 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2} fontSize={28} fontWeight={400}
                fontFamily={interIt} color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i4b2" />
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
  const cam = useCamera(frame, "i4c3");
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
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="AXE" f={fl} s="i4g3" fs={350} x={-30} y={600} r={5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i4d3" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <BrainGutAxis frame={fl} x={700} y={600} size={600} />
          <DashedArc cx={700} cy={500} r={140} frame={fl} delay={3} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, top: 550, right: 450 }}>
            <TextScramble text="influence" delay={4} duration={18} fontSize={100} fontWeight={900}
              fontFamily={interIt} color={ACCENT} scrambleColor={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, top: 690 }}>
            <Typewriter text="tes choix alimentaires." delay={14} speed={1.5} fontSize={26} fontWeight={400}
              fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, right: 180, top: 1450, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="bottom-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center",
            fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i4b3" />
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

export const ClinicalScanIter4: React.FC = () => {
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
