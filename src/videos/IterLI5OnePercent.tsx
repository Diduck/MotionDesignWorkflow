/**
 * IterLI5OnePercent — "One percent better every day"
 * Design: leather-iris | Iteration 5 — STRUCTURAL VARIETY
 * 6 seconds = 144 frames @ 24fps
 *
 * CHOREOGRAPHY DIFFERENCES from LI1-4:
 * - Polarity: LIGHT → DARK → LIGHT (bookend light, dark tension center)
 * - S1 (light): Eye peeks from RIGHT EDGE (half-visible), keyword center
 *   slam (not typewriter), ghost in mid-zone for density
 * - S2 (dark): HORIZONTAL beam sweep (not vertical), Typewriter text
 *   RIGHT-aligned, large centered eye
 * - S3 (light): Iris-only watermark (no sclera), keyword "day." FIRST
 *   alone huge via CharStagger, connector appears BELOW after.
 *   Triple deco lines in mid-basse zone for density
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { Typewriter, CharStagger, sp, SPRINGS } from "../lib/toolkit";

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

const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PX[z] ?? 0)}px, ${cam.wY * (PX[z] ?? 0)}px)`,
});

// ─── LEATHER TEXTURE ────────────────────────────────────────────────────────
const LeatherTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.7 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="li5-leather"><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={51} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#li5-leather)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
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
        <filter id="li5-eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter="url(#li5-eye-glow)" />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

// ─── DECORATIVE LINE ────────────────────────────────────────────────────────
const DecoLine: React.FC<{ y: number; frame: number; color?: string; width?: number; left?: number }> = ({
  y, frame, color = TEXT_ON_DARK, width = 600, left = 180,
}) => {
  const drawP = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{
      position: "absolute", left, top: y,
      width: width * drawP, height: 1.5,
      backgroundColor: color, opacity: 0.12,
    }} />
  );
};

// ─── DOT GRID ───────────────────────────────────────────────────────────────
const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li5-dotgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li5-dotgrid)" />
    </svg>
  </div>
);

// ─── ASTERISK ───────────────────────────────────────────────────────────────
const Asterisk: React.FC<{ x: number; y: number; frame: number; dir?: number; size?: number }> = ({
  x, y, frame, dir = 1, size = 120,
}) => {
  const rot = (frame / FPS) * 30 * dir;
  const dx = noise2D(`li5a${x}`, frame * 0.008, 0) * 5;
  const dy = noise2D(`li5a${y}`, frame * 0.006, 0.5) * 5;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + dy }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(${rot} ${size / 2} ${size / 2})`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
          <line x1={size / 2} y1={size * 0.08} x2={size / 2} y2={size * 0.92} />
          <line x1={size * 0.08} y1={size / 2} x2={size * 0.92} y2={size / 2} />
          <line x1={size * 0.2} y1={size * 0.2} x2={size * 0.8} y2={size * 0.8} />
          <line x1={size * 0.8} y1={size * 0.2} x2={size * 0.2} y2={size * 0.8} />
        </g>
      </svg>
    </div>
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: "revolution" keyword slam centered
//  Eye peeks from RIGHT EDGE (half-visible)
//  Mid-zone ghost text for ITER-LI4 density rule
//  Keyword at y≈750, CENTER-aligned
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0; const END = 48; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [38, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "li5s1");

  const eyeOpen = interpolate(fl, [6, 24], [0.15, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spotCx = 540 + noise2D("li5sp1x", frame * 0.005, 0) * 4;
  const spotCy = 750 + noise2D("li5sp1y", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

      {/* Z0 — ghosts (light: black opacity 0.04-0.08) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="REVOLT" f={fl} s="li5g1a" fs={300} x={-30} y={180} c="rgba(26,26,26,0.06)" fontFamily={inter} />
        {/* MID-ZONE ghost for ITER-LI4 density */}
        <Ghost t="CHANGE" f={fl} s="li5g1c" fs={220} x={200} y={1100} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <Ghost t="SHIFT" f={fl} s="li5g1b" fs={240} x={50} y={1450} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <DotGrid opacity={0.05} />
      </div>

      {/* Z1 — asterisks (diagonal pair) + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Asterisk x={880} y={90} frame={frame} dir={1} />
        <Asterisk x={40} y={1700} frame={frame} dir={-1} />
        <DecoLine y={480} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
        <DecoLine y={1200} frame={fl} color={TEXT_ON_LIGHT} width={400} left={340} />
        <DecoLine y={1550} frame={fl} color={TEXT_ON_LIGHT} width={600} left={240} />
        {/* Diagonal accent */}
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.05 }}>
          <line x1="300" y1="100" x2="780" y2="1820" stroke={ORNAMENT_STROKE} strokeWidth={1.5} />
        </svg>
      </div>

      {/* Z2 — Eye peeking from RIGHT EDGE (clipped) */}
      <div style={{ position: "absolute", left: 900, top: 620, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={300} pulseFrame={fl} />
      </div>

      {/* Z3 — text CENTER-aligned, keyword at y≈750 */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Connector above */}
        <div style={{ position: "absolute", width: "100%", top: 700, textAlign: "center" }}>
          {(() => { const p = sp(fl, 3, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>you don&apos;t need a</div>
          ); })()}
        </div>
        {/* Keyword slam — center */}
        <div style={{ position: "absolute", width: "100%", top: 740, textAlign: "center" }}>
          {(() => {
            const p = sp(fl, 8, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [8, 12, 20], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 105, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "center center", filter: `blur(${blur}px)`,
                  letterSpacing: "-0.02em" }}>revolution</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* BASSE zone label */}
        <div style={{ position: "absolute", width: "100%", top: 1500, textAlign: "center" }}>
          {(() => { const p = sp(fl, 20, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.35], { extrapolateRight: "clamp" }),
              letterSpacing: "0.18em", textTransform: "uppercase" as const }}>small steps compound</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.07)" sd="li5bk1" />
        <Dots f={fl} n={8} c="rgba(26,26,26,0.05)" sd="li5dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: "better" keyword via Typewriter
//  Large centered eye + HORIZONTAL beam sweep
//  Text RIGHT-aligned, keyword at y≈700
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 46; const END = 96; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const exitP = interpolate(fl, [40, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "li5s2");

  const eyeOpen = interpolate(fl, [4, 18], [0.4, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const irisScale = sp(fl, 8, FPS, SPRINGS.elastic);
  const spotCx = 540 + noise2D("li5sp2x", frame * 0.005, 0) * 4;
  const spotCy = 500 + noise2D("li5sp2y", frame * 0.004, 0.5) * 3;

  // HORIZONTAL beam sweep — extends from eye center to LEFT edge
  const beamP = sp(fl, 16, FPS, { stiffness: 150, damping: 22, mass: 1.2 });
  const beamGlow = 8 + Math.sin(fl * 0.17) * 6;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.08) 0%, transparent 45%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 400px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.2 }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1600px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.18 }} />

      {/* Z0 — ghosts (dark: white 0.03-0.05) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="GROW" f={fl} s="li5g2a" fs={340} x={-50} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
        <Ghost t="1%" f={fl} s="li5g2b" fs={400} x={600} y={1350} c="rgba(255,255,255,0.035)" fontFamily={inter} />
      </div>

      {/* Z1 — question marks scattered + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        {[
          { x: 120, y: 180, size: 190, phase: 0 },
          { x: 800, y: 300, size: 155, phase: 1.4 },
          { x: 80, y: 1100, size: 175, phase: 2.7 },
          { x: 750, y: 1350, size: 145, phase: 3.5 },
          { x: 400, y: 1550, size: 160, phase: 0.9 },
        ].map((m, i) => {
          const dx = noise2D(`li5q2x${i}`, fl * 0.015, i * 0.7) * 12;
          const dy = noise2D(`li5q2y${i}`, fl * 0.012, i * 0.5) * 10;
          const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
          return (
            <div key={i} style={{
              position: "absolute", left: m.x + dx, top: m.y + dy,
              fontSize: m.size, fontFamily: inter, fontWeight: 900,
              color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
            }}>?</div>
          );
        })}
        <DecoLine y={1520} frame={fl} color={TEXT_ON_DARK} width={600} left={350} />
        <DecoLine y={280} frame={fl} color={TEXT_ON_DARK} width={400} left={500} />
      </div>

      {/* Z2 — Large centered eye + red dots + HORIZONTAL beam */}
      <div style={{ position: "absolute", left: 540 - 175, top: 350, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={350} irisScale={irisScale} pulseFrame={fl} />
      </div>
      <div style={{ ...pxStyle(2, cam) }}>
        <RedDotArray frame={fl} delay={6} cx={540} cy={310} />
      </div>
      {/* Horizontal beam from eye to LEFT edge */}
      {beamP > 0.01 && (
        <div style={{
          position: "absolute", left: 0, top: 520 - 30, width: 540 * beamP, height: 60,
          backgroundColor: ACCENT, opacity: 0.7, transformOrigin: "right center",
          boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
          ...pxStyle(2, cam),
        }} />
      )}

      {/* Z3 — text RIGHT-aligned, keyword at y≈700 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", right: 80, top: 660 }}>
          <Typewriter text="just get one percent" delay={4} speed={1.8} fontSize={36} fontWeight={400}
            fontFamily={inter} color={TEXT_ON_DARK} cursorColor={ACCENT} />
        </div>
        <div style={{ position: "absolute", right: 80, top: 700 }}>
          {(() => {
            const p = sp(fl, 12, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [12, 16, 24], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "right center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 20px ${DARK_RED_GLOW}`, letterSpacing: "-0.02em" }}>better</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* BASSE stamp */}
        <div style={{ position: "absolute", right: 80, top: 1440 }}>
          {(() => { const p = sp(fl, 24, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 26, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
              letterSpacing: "0.18em", textTransform: "uppercase" as const }}>that&apos;s all it takes</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", right: 80, top: 1510 }}>
          {(() => { const p = sp(fl, 28, FPS, SPRINGS.snappy); return (
            <div style={{ width: 140, height: 3, backgroundColor: ACCENT, opacity: interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" }) }} />
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="li5bk2" />
        <Dots f={fl} n={12} c="rgba(224,48,40,0.1)" sd="li5dt2" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "day." keyword FIRST alone via CharStagger
//  Iris-only watermark (red circle, no sclera) as faint bg element
//  Connector "every single" appears BELOW 12 frames after keyword
//  Triple deco lines in mid-basse zone for density (ITER-LI4 rule)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 94; const END = 144; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const exitP = interpolate(fl, [38, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);
  const cam = useCamera(frame, "li5s3");

  const spotCx = 540 + noise2D("li5sp3x", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li5sp3y", frame * 0.004, 0.5) * 3;

  // Iris-only watermark (large red circle, very faint)
  const irisPulse = 1 + Math.sin(fl * 0.12) * 0.02;
  const irisR = 200 * irisPulse;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

      {/* Z0 — ghosts + iris watermark */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="DAILY" f={fl} s="li5g3a" fs={320} x={30} y={200} c="rgba(26,26,26,0.06)" fontFamily={inter} />
        {/* MID-ZONE ghost — ITER-LI4 density compensation */}
        <Ghost t="EVERY" f={fl} s="li5g3c" fs={200} x={350} y={1100} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <Ghost t="GROW" f={fl} s="li5g3b" fs={260} x={-20} y={1420} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <DotGrid opacity={0.06} />
        {/* Iris-only watermark — large red circle, no sclera */}
        <div style={{
          position: "absolute", left: 540 - irisR, top: 700 - irisR,
          width: irisR * 2, height: irisR * 2, borderRadius: "50%",
          backgroundColor: ACCENT, opacity: 0.04,
        }} />
      </div>

      {/* Z1 — asterisks in 3 positions + triple deco lines mid-basse */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Asterisk x={880} y={80} frame={frame} dir={1} />
        <Asterisk x={40} y={80} frame={frame} dir={-1} size={100} />
        <Asterisk x={40} y={1720} frame={frame} dir={1} />
        <DecoLine y={480} frame={fl} color={TEXT_ON_LIGHT} width={450} left={315} />
        {/* Triple deco lines in mid-basse (ITER-LI4 density) */}
        <DecoLine y={1100} frame={fl} color={TEXT_ON_LIGHT} width={350} left={365} />
        <DecoLine y={1200} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
        <DecoLine y={1550} frame={fl} color={TEXT_ON_LIGHT} width={600} left={240} />
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.04 }}>
          <line x1="750" y1="100" x2="330" y2="1820" stroke={ORNAMENT_STROKE} strokeWidth={1.5} />
        </svg>
      </div>

      {/* Z3 — keyword "day." FIRST alone, connector BELOW after */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Keyword "day." appears FIRST — large, centered */}
        <div style={{ position: "absolute", width: "100%", top: 750, textAlign: "center" }}>
          {(() => {
            const p = sp(fl, 4, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [15, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [4, 8, 16], [0, 4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 180, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "center center", filter: `blur(${blur}px)`,
                  letterSpacing: "-0.03em" }}>day.</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* Connector "every single" appears BELOW, 12 frames after keyword */}
        <div style={{ position: "absolute", width: "100%", top: 960, textAlign: "center" }}>
          <CharStagger text="every single" delay={16} charGap={2} fontSize={42} fontWeight={400}
            fontFamily={inter} color={TEXT_ON_LIGHT} from="bottom" springConfig={SPRINGS.snappy} />
        </div>
        {/* BASSE label */}
        <div style={{ position: "absolute", width: "100%", top: 1480, textAlign: "center" }}>
          {(() => { const p = sp(fl, 22, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.35], { extrapolateRight: "clamp" }),
              letterSpacing: "0.15em", textTransform: "uppercase" as const }}>no days off.</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.06)" sd="li5bk3" />
        <Dots f={fl} n={6} c="rgba(26,26,26,0.04)" sd="li5dt3" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterLI5OnePercent: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 12, 35], [0, 0.2, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(10,10,10,0.6)" />
    </AbsoluteFill>
  );
};
