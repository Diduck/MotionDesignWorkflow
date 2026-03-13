/**
 * IterLI2Network — "Your network is your net worth"
 * Design: leather-iris | Iteration 2 — density improvements
 * 6 seconds = 144 frames @ 24fps
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { Typewriter, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const DARK_BG = "#0a0a0a";
const LIGHT_BG = "#d8d4ce";
const SPOTLIGHT = "#f0ece6";
const ACCENT = "#e03028";
const DARK_RED_GLOW = "#8b1a1a";
const TEXT_ON_DARK = "#f0ece6";
const TEXT_ON_LIGHT = "#1a1a1a";
const ORNAMENT_STROKE = "#2a2a2a";
const QUESTION_GRAY = "#4a4a4a";
const EYE_SCLERA = "#f5f5f0";
const EYE_PUPIL = "#1a0808";
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX ───────────────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PX[z] ?? 0)}px, ${cam.wY * (PX[z] ?? 0)}px)`,
});

// ─── LEATHER TEXTURE ────────────────────────────────────────────────────────
const LeatherTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.7 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="li2-leather"><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={13} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#li2-leather)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

// ─── EYE ICON ───────────────────────────────────────────────────────────────
const EyeIcon: React.FC<{
  openAmount: number; size: number; irisScale?: number; pulseFrame?: number;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0 }) => {
  const w = size;
  const h = Math.max(size * 0.47 * openAmount, 4);
  const irisR = size * 0.18 * irisScale;
  const pupilR = size * 0.08;
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.03;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id="li2-eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter="url(#li2-eye-glow)" />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

// ─── LASER BEAM ─────────────────────────────────────────────────────────────
const LaserBeam: React.FC<{ frame: number; delay: number; x: number; y: number }> = ({ frame, delay, x, y }) => {
  const fl = Math.max(0, frame - delay);
  const scY = sp(fl, 0, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const glow = 10 + Math.sin(fl * 0.17) * 10;
  if (scY < 0.01) return null;
  return (
    <div style={{
      position: "absolute", left: x - 40, top: y, width: 80, height: 1450,
      backgroundColor: ACCENT, transformOrigin: "top center", transform: `scaleY(${scY})`,
      boxShadow: `0 0 ${glow}px ${ACCENT}, 0 0 ${glow * 2}px ${DARK_RED_GLOW}`, opacity: 0.9,
    }} />
  );
};

// ─── QUESTION MARKS (varied sizes for depth) ────────────────────────────────
const QuestionMarks: React.FC<{ frame: number; seed: string; marks: Array<{ x: number; y: number; size: number; phase: number }> }> = ({ frame, seed, marks }) => (
  <>
    {marks.map((m, i) => {
      const dx = noise2D(`${seed}qx${i}`, frame * 0.015, i * 0.7) * 15;
      const dy = noise2D(`${seed}qy${i}`, frame * 0.012, i * 0.5) * 12;
      const op = 0.2 + (m.size / 220) * 0.4 + Math.sin(frame * 0.1 + m.phase) * 0.1;
      return (
        <div key={i} style={{
          position: "absolute", left: m.x + dx, top: m.y + dy,
          fontSize: m.size, fontFamily: inter, fontWeight: 900,
          color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
        }}>?</div>
      );
    })}
  </>
);

// ─── ASTERISKS ──────────────────────────────────────────────────────────────
const AsteriskOrnaments: React.FC<{ frame: number }> = ({ frame }) => {
  const rot1 = (frame / FPS) * 30;
  const rot2 = -(frame / FPS) * 30;
  const d1x = noise2D("li2aX1", frame * 0.008, 0) * 5;
  const d1y = noise2D("li2aY1", frame * 0.006, 0.5) * 5;
  const d2x = noise2D("li2aX2", frame * 0.009, 1) * 5;
  const d2y = noise2D("li2aY2", frame * 0.007, 1.5) * 5;
  const Ast: React.FC<{ r: number }> = ({ r }) => (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <g transform={`rotate(${r} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={3} fill="none">
        <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
        <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
      </g>
    </svg>
  );
  return (
    <>
      <div style={{ position: "absolute", right: 60 + d1x, top: 100 + d1y }}><Ast r={rot1} /></div>
      <div style={{ position: "absolute", left: 60 + d2x, bottom: 100 + d2y }}><Ast r={rot2} /></div>
    </>
  );
};

// ─── RED DOT ARRAY ──────────────────────────────────────────────────────────
const RedDotArray: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({ frame, delay, cx, cy }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const p = sp(frame, delay + i * 2, FPS, SPRINGS.snappy);
      const pulse = 1 + Math.sin(frame * 0.13 + i * 0.8) * 0.04;
      return (
        <div key={i} style={{
          position: "absolute",
          left: cx + Math.cos(angle) * 150 - 15, top: cy + Math.sin(angle) * 150 - 15,
          width: 30, height: 30, borderRadius: "50%", backgroundColor: ACCENT,
          boxShadow: `0 0 15px ${ACCENT}, 0 0 30px ${DARK_RED_GLOW}`,
          opacity: p, transform: `scale(${p * pulse})`,
        }} />
      );
    })}
  </>
);

// ─── DECORATIVE LINE (fills empty zones) ────────────────────────────────────
const DecoLine: React.FC<{ y: number; frame: number; color?: string; width?: number }> = ({ y, frame, color = TEXT_ON_DARK, width = 600 }) => {
  const drawP = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{
      position: "absolute", left: 180, top: y,
      width: width * drawP, height: 1.5,
      backgroundColor: color, opacity: 0.12,
    }} />
  );
};

// ─── DOT GRID PATTERN (light scene fill) ────────────────────────────────────
const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li2-dotgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li2-dotgrid)" />
    </svg>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: "your network is"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0; const END = 48; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const cam = useCamera(frame, "n1");

  const eyeOpen = interpolate(fl, [4, 20], [0.05, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const irisScale = sp(fl, 8, FPS, SPRINGS.elastic);
  const spotCx = 540 + noise2D("li2sX1", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li2sY1", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      {/* Spotlight */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.08) 0%, transparent 45%)` }} />
      {/* Red ambient glow BASSE */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1400px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.15 }} />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="NET" f={fl} s="li2g1" fs={350} x={-60} y={350} c="rgba(224,48,40,0.04)" fontFamily={inter} />
        <Ghost t="WORK" f={fl} s="li2g1b" fs={280} x={200} y={1400} c="rgba(224,48,40,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — question marks + deco line */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <QuestionMarks frame={fl} seed="n1" marks={[
          { x: 120, y: 250, size: 200, phase: 0 },
          { x: 780, y: 450, size: 160, phase: 1.2 },
          { x: 200, y: 850, size: 180, phase: 2.5 },
          { x: 700, y: 1200, size: 140, phase: 3.8 },
          { x: 400, y: 1550, size: 170, phase: 0.7 },
        ]} />
        <DecoLine y={1550} frame={fl} color={TEXT_ON_DARK} width={700} />
      </div>

      {/* Z2 — Eye + red dot constellation */}
      <div style={{ position: "absolute", left: 540 - 150, top: 300, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={300} irisScale={irisScale} pulseFrame={fl} />
      </div>
      <div style={{ ...pxStyle(2, cam) }}>
        <RedDotArray frame={fl} delay={6} cx={540} cy={250} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 830 }}>
          {(() => { const p = sp(fl, 6, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 50, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>your</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 890 }}>
          {(() => {
            const p = sp(fl, 10, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [10, 14, 22], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 160, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "left center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 20px ${DARK_RED_GLOW}`, letterSpacing: "-0.02em" }}>network</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 1080 }}>
          {(() => { const p = sp(fl, 16, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 50, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>is</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="li2bk1" />
        <Dots f={fl} n={12} c="rgba(224,48,40,0.12)" sd="li2dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: "your net worth"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 46; const END = 96; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openSwing = interpolate(openP, [0, 1], [-40, 0]);
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const cam = useCamera(frame, "n2");

  const eyeOpen = interpolate(fl, [4, 18], [0.45, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const spotCx = 540 + noise2D("li2sX2", frame * 0.005, 0) * 5;
  const spotCy = 800 + noise2D("li2sY2", frame * 0.004, 0.5) * 4;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openSwing}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 60%)` }} />

      {/* Z0 — ghost + dot grid */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="WORTH" f={fl} s="li2g2" fs={300} x={50} y={450} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <DotGrid opacity={0.05} />
      </div>

      {/* Z1 — asterisks + deco lines */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <AsteriskOrnaments frame={frame} />
        <DecoLine y={1500} frame={fl} color={TEXT_ON_LIGHT} width={600} />
        {/* Diagonal accent line */}
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.06 }}>
          <line x1="800" y1="200" x2="300" y2="1800" stroke={ORNAMENT_STROKE} strokeWidth={1.5} />
        </svg>
      </div>

      {/* Z2 — Eye half-open */}
      <div style={{ position: "absolute", left: 540 - 140, top: 250, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={280} irisScale={1} pulseFrame={fl} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 780 }}>
          {(() => { const p = sp(fl, 4, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 50, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>your</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", left: 180, top: 840 }}>
          {(() => {
            const p = sp(fl, 8, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [8, 12, 20], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "left center", filter: `blur(${blur}px)`,
                  letterSpacing: "-0.02em" }}>net worth</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.08)" sd="li2bk2" />
        <Dots f={fl} n={8} c="rgba(26,26,26,0.06)" sd="li2dt2" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — DARK: "build yours now" (apex)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 94; const END = 144; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openY = interpolate(openP, [0, 1], [-30, 0]);
  const exitP = interpolate(fl, [END - START - 12, END - START], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);
  const cam = useCamera(frame, "n3");

  const eyeOpen = interpolate(fl, [4, 14], [0.65, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const irisScale = sp(fl, 6, FPS, SPRINGS.elastic);
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.08], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const spotCx = 540 + noise2D("li2sX3", frame * 0.005, 0) * 3;
  const spotCy = 700 + noise2D("li2sY3", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY + openY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 30% 60% at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.1) 0%, transparent 50%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 540px 350px, ${DARK_RED_GLOW} 0%, transparent 40%)`, opacity: 0.35 }} />
      {/* Red glow BASSE */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1500px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.2 }} />

      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="CONNECT" f={fl} s="li2g3" fs={300} x={-80} y={500} c="rgba(224,48,40,0.04)" fontFamily={inter} />
        <Ghost t="BUILD" f={fl} s="li2g3b" fs={250} x={300} y={1450} c="rgba(224,48,40,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <QuestionMarks frame={fl} seed="n3" marks={[
          { x: 100, y: 200, size: 190, phase: 0 },
          { x: 800, y: 600, size: 150, phase: 1.5 },
          { x: 180, y: 1300, size: 170, phase: 2.8 },
          { x: 750, y: 1100, size: 145, phase: 4 },
        ]} />
        <RedDotArray frame={fl} delay={4} cx={540} cy={240} />
        <DecoLine y={1600} frame={fl} color={ACCENT} width={500} />
      </div>

      {/* Z2 — Eye fully open + beam */}
      <div style={{ position: "absolute", left: 540 - 190, top: 250, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={380} irisScale={irisScale} pulseFrame={fl} />
      </div>
      <div style={{ ...pxStyle(2, cam) }}>
        <LaserBeam frame={fl} delay={14} x={540} y={440} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <Typewriter text="build yours" delay={4} speed={2} fontSize={50} fontWeight={400}
            fontFamily={inter} color={TEXT_ON_DARK} cursorColor={ACCENT} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1120 }}>
          {(() => {
            const p = sp(fl, 12, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [12, 16, 24], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 170, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "left center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 20px ${DARK_RED_GLOW}`, letterSpacing: "-0.02em" }}>now</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="li2bk3" />
        <Dots f={fl} n={15} c="rgba(224,48,40,0.1)" sd="li2dt3" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterLI2Network: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={35} color="rgba(10,10,10,0.7)" />
    </AbsoluteFill>
  );
};
