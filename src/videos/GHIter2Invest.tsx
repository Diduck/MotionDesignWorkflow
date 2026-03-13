/**
 * GHIter2Invest — Why Smart Investors Buy Now (Golden Hustle template)
 * Iteration 2: Applying iter1 fixes — fast camera open, text on visual, no SVG humans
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
import { CharStagger, SplitReveal, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED = "#D43030";
const SUBTLE_DARK = "rgba(26,21,0,0.6)";
const FPS = 24;

// ─── CAMERA (FAST open per iter1 fix) ───────────────────────────────────────
const FAST_OPEN = { stiffness: 120, damping: 18, mass: 0.8 };

const useCamera = (frame: number) => ({
  wX: noise2D("gh2cX", frame * 0.012, 0) * 10,
  wY: noise2D("gh2cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("gh2cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const parallax = (z: number, cx: number, cy: number) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { x: cx * f, y: cy * f };
};
const pxStyle = (z: number, c: { wX: number; wY: number }) => {
  const p = parallax(z, c.wX, c.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};
const pxT = (z: number, c: { wX: number; wY: number }, extra: string) => {
  const p = parallax(z, c.wX, c.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── RISING BAR CHART (fills 60% of frame) ──────────────────────────────────
const BarChart: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const barCount = 6;
  const barW = 100;
  const gap = 30;
  const totalW = barCount * barW + (barCount - 1) * gap;
  const startX = (1080 - totalW) / 2;
  const maxH = 1100;

  return (
    <div style={{ position: "absolute", left: 0, top: 200, width: 1080, height: maxH }}>
      {Array.from({ length: barCount }, (_, i) => {
        const targetH = 300 + (i / (barCount - 1)) * (maxH - 300);
        const barDelay = delay + i * 3;
        const p = sp(frame, barDelay, FPS, SPRINGS.heavy);
        const h = interpolate(p, [0, 1], [0, targetH]);
        const glowPulse = 0.3 + Math.sin(frame * 0.1 + i * 0.8) * 0.15;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: startX + i * (barW + gap),
              bottom: 0,
              width: barW,
              height: h,
              background: `linear-gradient(to top, ${BG_BOTTOM}, ${NEON})`,
              border: `3px solid ${NEON}`,
              borderRadius: "8px 8px 0 0",
              boxShadow: `0 0 20px 6px rgba(255,228,77,${glowPulse}), inset 0 0 30px rgba(255,228,77,0.15)`,
            }}
          />
        );
      })}
    </div>
  );
};

// ─── LARGE ARROW (abstract, fills 70%) ──────────────────────────────────────
const LargeArrow: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });
  const breathe = Math.sin(frame * 0.06) * 8;

  return (
    <svg
      width={500}
      height={900}
      viewBox="0 0 300 500"
      style={{
        position: "absolute",
        left: 290,
        top: 200 + breathe,
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <defs>
        <filter id="gh2-arrow-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
        </filter>
      </defs>
      <path
        d="M150 20 L260 200 L200 200 L200 480 L100 480 L100 200 L40 200 Z"
        fill="none"
        stroke={NEON}
        strokeWidth={4}
        filter="url(#gh2-arrow-glow)"
      />
    </svg>
  );
};

// ─── CLOCK FACE ─────────────────────────────────────────────────────────────
const ClockFace: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const scale = interpolate(p, [0, 1], [0.5, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const hourAngle = (frame * 2) % 360;
  const minAngle = (frame * 12) % 360;
  const glowPulse = 0.4 + Math.sin(frame * 0.08) * 0.15;

  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        top: 200,
        width: 700,
        height: 700,
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <svg width={700} height={700} viewBox="0 0 400 400">
        <defs>
          <filter id="gh2-clock-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.25" />
          </filter>
        </defs>
        {/* Outer rim */}
        <circle cx="200" cy="200" r="180" fill="none" stroke={NEON} strokeWidth={6}
          filter="url(#gh2-clock-glow)" opacity={glowPulse + 0.4} />
        {/* Inner circle */}
        <circle cx="200" cy="200" r="170" fill="rgba(10,8,0,0.6)" stroke={NEON} strokeWidth={2} opacity={0.3} />
        {/* Hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 200 + Math.cos(angle) * 150;
          const y1 = 200 + Math.sin(angle) * 150;
          const x2 = 200 + Math.cos(angle) * 165;
          const y2 = 200 + Math.sin(angle) * 165;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NEON} strokeWidth={3} opacity={0.7} />;
        })}
        {/* Hour hand */}
        <line
          x1="200" y1="200"
          x2={200 + Math.cos((hourAngle - 90) * Math.PI / 180) * 80}
          y2={200 + Math.sin((hourAngle - 90) * Math.PI / 180) * 80}
          stroke={TX_WHITE} strokeWidth={6} strokeLinecap="round"
        />
        {/* Minute hand */}
        <line
          x1="200" y1="200"
          x2={200 + Math.cos((minAngle - 90) * Math.PI / 180) * 120}
          y2={200 + Math.sin((minAngle - 90) * Math.PI / 180) * 120}
          stroke={NEON} strokeWidth={4} strokeLinecap="round"
        />
        {/* Center dot */}
        <circle cx="200" cy="200" r="8" fill={NEON} />
        {/* Radial lines */}
        {Array.from({ length: 24 }, (_, i) => {
          const angle = (i * 15 * Math.PI) / 180 + frame * 0.005;
          const x1 = 200 + Math.cos(angle) * 185;
          const y1 = 200 + Math.sin(angle) * 185;
          const x2 = 200 + Math.cos(angle) * 220;
          const y2 = 200 + Math.sin(angle) * 220;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NEON} strokeWidth={1} opacity={0.15} />;
        })}
      </svg>
    </div>
  );
};

// ─── NUMBERED CARD ──────────────────────────────────────────────────────────
const NumberedCard: React.FC<{
  num: number; x: number; y: number; frame: number; delay: number;
}> = ({ num, x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const slideX = interpolate(p, [0, 1], [num % 2 === 0 ? 160 : -160, 0]);
  const glowOp = 0.3 + Math.sin(frame * 0.13 + num) * 0.15;

  return (
    <div style={{
      position: "absolute", left: x - 135, top: y - 135, width: 270, height: 270,
      border: `6px solid ${NEON}`, borderRadius: 18,
      display: "flex", alignItems: "center", justifyContent: "center",
      transform: `scale(${scale}) translateX(${slideX}px)`, opacity,
      boxShadow: `0 0 27px 9px rgba(255,228,77,${glowOp})`,
    }}>
      <span style={{
        fontFamily: inter, fontWeight: 800, fontSize: 162, color: TX_WHITE,
        textShadow: "0 2px 18px rgba(0,0,0,0.65)",
      }}>{num}</span>
    </div>
  );
};

// ─── BLOB TRANSITION (IMPROVED: more organic) ───────────────────────────────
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
  } else if (localF < expandPhase + holdPhase) {
    coverage = 1;
  } else {
    coverage = interpolate(localF, [expandPhase + holdPhase, duration], [1, 0], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }

  if (coverage < 0.01) return null;

  // IMPROVED: 24 points with ±40% variation for truly organic blob
  const numPoints = 24;
  const cx = 540, cy = 960;
  const baseR = coverage * 1400;
  const points: string[] = [];
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const noiseVal = noise2D("gh2blob", i * 0.25, localF * 0.06) * 0.4; // ±40% variation
    const r = baseR * (1 + noiseVal);
    points.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
  }

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gh2-blob-feather"><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id="gh2-blob-clip"><polygon points={points.join(" ")} /></clipPath>
        </defs>
        <polygon points={points.join(" ")} fill="#6B5A1A" filter="url(#gh2-blob-feather)" opacity={0.7} />
        <rect width={1080} height={1920} fill={BLOB_COLOR} clipPath="url(#gh2-blob-clip)" />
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

// ─── THREAD: Progress bar ───────────────────────────────────────────────────
const ProgressThread: React.FC<{ frame: number }> = ({ frame }) => {
  const target = frame < 48 ? 0.33 : frame < 96 ? 0.66 : 1;
  const smoothTarget = interpolate(frame, [0, 144], [0, 1], { extrapolateRight: "clamp" });
  const width = Math.min(target, smoothTarget) * 920;
  const opacity = interpolate(frame, [4, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", left: 80, bottom: 100, zIndex: 15, opacity,
    }}>
      {/* Track */}
      <div style={{
        width: 920, height: 6, borderRadius: 3,
        backgroundColor: "rgba(255,228,77,0.15)",
      }} />
      {/* Fill */}
      <div style={{
        position: "absolute", top: 0, left: 0,
        width, height: 6, borderRadius: 3,
        backgroundColor: NEON,
        boxShadow: `0 0 12px 4px rgba(255,228,77,0.3)`,
      }} />
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Chart: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  if (frame < 0 || frame > END + 8) return null;
  const fl = frame;
  const cam = useCamera(frame);

  // FAST open (iter1 fix)
  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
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
        <Ghost t="INVEST" f={fl} s="gh2g1" fs={350} x={-60} y={300} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh2dt1" />
      </div>
      {/* Z2 — bar chart (fills 60% of frame) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BarChart frame={fl} delay={2} />
      </div>
      {/* Z3 — text ON the chart (iter1 fix: text at 55% not bottom) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <SplitReveal text="SMART MONEY" delay={6} fontSize={130} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1200 }}>
          {(() => {
            const acP = sp(fl, 14, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 110, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>MOVES FIRST</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh2bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Cards: React.FC<{ frame: number }> = ({ frame }) => {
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
        <Ghost t="GROWTH" f={fl} s="gh2g2" fs={300} x={50} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <LargeArrow frame={fl} delay={4} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <NumberedCard num={1} x={300} y={380} frame={fl} delay={6} />
        <NumberedCard num={2} x={720} y={720} frame={fl} delay={9} />
        <NumberedCard num={3} x={360} y={1060} frame={fl} delay={12} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1400 }}>
          <CharStagger text="3 REASONS" delay={14} fontSize={120} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} from="bottom" springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c={NEON} sd="gh2bk2" />
        <Dots f={fl} n={10} c="rgba(255,228,77,0.15)" sd="gh2dt2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Clock: React.FC<{ frame: number }> = ({ frame }) => {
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
        <Ghost t="TIME" f={fl} s="gh2g3" fs={400} x={-40} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh2dt3" />
      </div>
      {/* Z2 — clock (fills center) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <ClockFace frame={fl} delay={3} />
      </div>
      {/* Z3 — text overlaid on clock area (iter1 fix) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <SplitReveal text="ACT NOW" delay={8} fontSize={140} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.65)" }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1220 }}>
          {(() => {
            const acP = sp(fl, 16, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>OR LOSE</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={NEON} sd="gh2bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GHIter2Invest: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      overflow: "hidden",
    }}>
      <Scene1Chart frame={frame} />
      <BlobTransition frame={frame} start={40} duration={18} label="3 Reasons" />
      <Scene2Cards frame={frame} />
      <BlobTransition frame={frame} start={88} duration={18} label="Act Now" />
      <Scene3Clock frame={frame} />

      <ProgressThread frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 30, 60], [0, 0.4, 0], { extrapolateRight: "clamp" })} color={NEON} />
      <ScanLineFlash progress={interpolate(frame, [38, 44], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [86, 92], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color={SUBTLE_DARK} />
    </AbsoluteFill>
  );
};
