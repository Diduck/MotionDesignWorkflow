/**
 * IterLI4Permission — "Stop waiting for permission"
 * Design: leather-iris | Iteration 4 — STRUCTURAL VARIETY applied
 * 6 seconds = 144 frames @ 24fps
 *
 * CHOREOGRAPHY DIFFERENCES from LI1-3:
 * - Polarity: DARK → DARK → LIGHT (not the usual dark→light→dark)
 * - S1: Beam already visible as faint BG strip, eye peeks from BOTTOM-RIGHT
 *   TextScramble for keyword (not Typewriter), RIGHT-aligned text
 * - S2: Mini-eye GRID (6×80px) instead of single large eye, CharStagger
 *   text CENTER-aligned, question marks clustered LEFT only
 * - S3: LIGHT — keyword "NOW" appears FIRST alone (slam), connector fades
 *   in ABOVE after. NO eye — only horizontal red bar remnant. 4-corner asterisks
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
import { TextScramble, CharStagger, sp, SPRINGS } from "../lib/toolkit";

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
      <filter id="li4-leather"><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={41} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#li4-leather)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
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
        <filter id="li4-eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter="url(#li4-eye-glow)" />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

// ─── MINI EYE GRID (6 tiny eyes in 2×3) ────────────────────────────────────
const MiniEyeGrid: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => {
  const positions = [
    { col: 0, row: 0 }, { col: 1, row: 0 },
    { col: 0, row: 1 }, { col: 1, row: 1 },
    { col: 0, row: 2 }, { col: 1, row: 2 },
  ];
  return (
    <>
      {positions.map((pos, i) => {
        const stagger = sp(frame, 4 + i * 3, FPS, SPRINGS.snappy);
        const open = interpolate(frame, [6 + i * 2, 20 + i * 2], [0.1, 0.6], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const drift = noise2D(`li4me${i}`, frame * 0.02, i) * 3;
        return (
          <div key={i} style={{
            position: "absolute",
            left: x + pos.col * 120 + drift,
            top: y + pos.row * 100,
            opacity: stagger,
            transform: `scale(${interpolate(stagger, [0, 1], [0.5, 1])})`,
          }}>
            <EyeIcon openAmount={open} size={80} pulseFrame={frame + i * 10} />
          </div>
        );
      })}
    </>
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

// ─── DOT GRID PATTERN ───────────────────────────────────────────────────────
const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li4-dotgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li4-dotgrid)" />
    </svg>
  </div>
);

// ─── 4-CORNER ASTERISKS ────────────────────────────────────────────────────
const FourCornerAsterisks: React.FC<{ frame: number }> = ({ frame }) => {
  const rot = (frame / FPS) * 25;
  const corners = [
    { x: 60, y: 80, dir: 1 },
    { x: 920, y: 80, dir: -1 },
    { x: 60, y: 1740, dir: -1 },
    { x: 920, y: 1740, dir: 1 },
  ];
  return (
    <>
      {corners.map((c, i) => {
        const dx = noise2D(`li4c${i}x`, frame * 0.008, i) * 5;
        const dy = noise2D(`li4c${i}y`, frame * 0.006, i + 0.5) * 5;
        return (
          <div key={i} style={{ position: "absolute", left: c.x + dx, top: c.y + dy }}>
            <svg width={100} height={100} viewBox="0 0 100 100">
              <g transform={`rotate(${rot * c.dir} 50 50)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
                <line x1="50" y1="8" x2="50" y2="92" /><line x1="8" y1="50" x2="92" y2="50" />
                <line x1="20" y1="20" x2="80" y2="80" /><line x1="80" y1="20" x2="20" y2="80" />
              </g>
            </svg>
          </div>
        );
      })}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: "permission" via TextScramble
//  Beam already visible as faint BG strip from frame 0
//  Eye PEEKS from bottom-right (half-visible, clipped)
//  Giant single "?" as composition focal point
//  Text RIGHT-aligned, keyword at y≈550
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0; const END = 48; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const exitP = interpolate(fl, [38, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "li4s1");

  const eyeOpen = interpolate(fl, [8, 28], [0.2, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spotCx = 750 + noise2D("li4sp1x", frame * 0.005, 0) * 4;
  const spotCy = 700 + noise2D("li4sp1y", frame * 0.004, 0.5) * 3;

  // Beam BG strip — already visible, faint, pulsing
  const beamOp = 0.15 + Math.sin(fl * 0.12) * 0.05;
  const beamGlow = 8 + Math.sin(fl * 0.17) * 5;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.07) 0%, transparent 45%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 800px 1500px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.2 }} />

      {/* BEAM as faint BG vertical strip — already present from frame 0 */}
      <div style={{
        position: "absolute", left: 500, top: 0, width: 60, height: 1920,
        backgroundColor: ACCENT, opacity: beamOp,
        boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
      }} />

      {/* Z0 — ghosts */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="ALLOW" f={fl} s="li4g1a" fs={300} x={-40} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
        <Ghost t="WAIT" f={fl} s="li4g1b" fs={250} x={200} y={1450} c="rgba(255,255,255,0.035)" fontFamily={inter} />
      </div>

      {/* Z1 — ONE giant "?" as compositional focal + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        {/* Giant single question mark */}
        <div style={{
          position: "absolute", left: 80, top: 300,
          fontSize: 400, fontFamily: inter, fontWeight: 900,
          color: "transparent", WebkitTextStroke: `4px ${QUESTION_GRAY}`,
          opacity: 0.15 + Math.sin(fl * 0.08) * 0.05,
        }}>?</div>
        {/* Small scattered ?s for depth */}
        <div style={{ position: "absolute", left: 150, top: 1300, fontSize: 140, fontFamily: inter, fontWeight: 900, color: "transparent", WebkitTextStroke: `2px ${QUESTION_GRAY}`, opacity: 0.2 }}>?</div>
        <div style={{ position: "absolute", left: 850, top: 250, fontSize: 120, fontFamily: inter, fontWeight: 900, color: "transparent", WebkitTextStroke: `2px ${QUESTION_GRAY}`, opacity: 0.15 }}>?</div>
        <DecoLine y={1520} frame={fl} color={TEXT_ON_DARK} width={500} left={400} />
        <DecoLine y={280} frame={fl} color={TEXT_ON_DARK} width={350} left={550} />
      </div>

      {/* Z2 — Eye peeking from BOTTOM-RIGHT (clipped, only ~40% visible) */}
      <div style={{ position: "absolute", left: 780, top: 1550, ...pxStyle(2, cam), overflow: "visible" }}>
        <EyeIcon openAmount={eyeOpen} size={320} pulseFrame={fl} />
      </div>

      {/* Z3 — text: RIGHT-aligned, keyword at y≈550 via TextScramble */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", right: 100, top: 510 }}>
          {(() => { const p = sp(fl, 3, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" }),
              transform: `translateX(${interpolate(p, [0, 1], [30, 0])}px)`,
              textAlign: "right" as const }}>you keep waiting for</div>
          ); })()}
        </div>
        {/* Keyword via TextScramble — hacker decode effect */}
        <div style={{ position: "absolute", right: 100, top: 550 }}>
          <TextScramble text="permission" delay={8} duration={18} fontSize={115} fontWeight={900}
            fontFamily={inter} color={ACCENT} scrambleColor={DARK_RED_GLOW}
            style={{ textShadow: `0 0 20px ${DARK_RED_GLOW}`, textAlign: "right" }} />
        </div>
        {/* BASSE stamp */}
        <div style={{ position: "absolute", right: 100, top: 1420 }}>
          {(() => { const p = sp(fl, 24, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 26, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
              letterSpacing: "0.18em", textTransform: "uppercase" as const }}>from who exactly?</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", right: 100, top: 1490 }}>
          {(() => { const p = sp(fl, 28, FPS, SPRINGS.snappy); return (
            <div style={{ width: 120, height: 3, backgroundColor: ACCENT, opacity: interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" }) }} />
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="li4bk1" />
        <Dots f={fl} n={10} c="rgba(224,48,40,0.1)" sd="li4dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: "coming" via CharStagger
//  Mini-eye grid (6 tiny eyes in 2×3) instead of single large
//  Text CENTER-aligned, keyword at y≈900
//  Question marks clustered LEFT only (asymmetric)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 46; const END = 96; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const exitP = interpolate(fl, [40, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "li4s2");

  const spotCx = 540 + noise2D("li4sp2x", frame * 0.005, 0) * 5;
  const spotCy = 800 + noise2D("li4sp2y", frame * 0.004, 0.5) * 4;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.65} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.09) 0%, transparent 45%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 400px 750px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.15 }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1600px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.18 }} />

      {/* Z0 — ghosts */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="SAVE" f={fl} s="li4g2a" fs={320} x={300} y={150} c="rgba(255,255,255,0.04)" fontFamily={inter} />
        <Ghost t="ALONE" f={fl} s="li4g2b" fs={240} x={100} y={1500} c="rgba(255,255,255,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — question marks CLUSTERED LEFT only + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        {[
          { x: 50, y: 200, size: 200, phase: 0 },
          { x: 100, y: 600, size: 170, phase: 1.3 },
          { x: 30, y: 1050, size: 190, phase: 2.6 },
          { x: 120, y: 1450, size: 155, phase: 3.9 },
        ].map((m, i) => {
          const dx = noise2D(`li4q2x${i}`, fl * 0.015, i * 0.7) * 12;
          const dy = noise2D(`li4q2y${i}`, fl * 0.012, i * 0.5) * 10;
          const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
          return (
            <div key={i} style={{
              position: "absolute", left: m.x + dx, top: m.y + dy,
              fontSize: m.size, fontFamily: inter, fontWeight: 900,
              color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
            }}>?</div>
          );
        })}
        <DecoLine y={1550} frame={fl} color={TEXT_ON_DARK} width={650} left={200} />
        <DecoLine y={350} frame={fl} color={TEXT_ON_DARK} width={400} left={350} />
      </div>

      {/* Z2 — Mini-eye GRID instead of single large eye */}
      <div style={{ ...pxStyle(2, cam) }}>
        <MiniEyeGrid frame={fl} x={680} y={600} />
      </div>

      {/* Z3 — text: CENTER-aligned, keyword at y≈900 via CharStagger */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Connector — center */}
        <div style={{ position: "absolute", width: "100%", top: 850, textAlign: "center" }}>
          <CharStagger text="nobody is" delay={4} charGap={2} fontSize={42} fontWeight={400}
            fontFamily={inter} color={TEXT_ON_DARK} from="top" springConfig={SPRINGS.snappy} />
        </div>
        {/* Keyword slam — center via CharStagger from bottom */}
        <div style={{ position: "absolute", width: "100%", top: 900, textAlign: "center" }}>
          {(() => {
            const p = sp(fl, 10, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [10, 14, 22], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 130, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "center center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 20px ${DARK_RED_GLOW}` }}>coming</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* Closer below keyword */}
        <div style={{ position: "absolute", width: "100%", top: 1050, textAlign: "center" }}>
          {(() => { const p = sp(fl, 16, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 36, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)` }}>to save you.</div>
          ); })()}
        </div>
        {/* BASSE zone fill */}
        <div style={{ position: "absolute", width: "100%", top: 1440, textAlign: "center" }}>
          {(() => { const p = sp(fl, 22, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" }),
              letterSpacing: "0.2em", textTransform: "uppercase" as const }}>accept it</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", left: 460, top: 1510 }}>
          {(() => { const p = sp(fl, 26, FPS, SPRINGS.snappy); return (
            <div style={{ width: 160, height: 2, backgroundColor: ACCENT, opacity: interpolate(p, [0, 0.3], [0, 0.3], { extrapolateRight: "clamp" }) }} />
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="li4bk2" />
        <Dots f={fl} n={10} c="rgba(224,48,40,0.08)" sd="li4dt2" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "NOW" keyword appears FIRST alone, then connector above
//  NO eye icon — only horizontal red bar remnant
//  4-corner asterisks instead of diagonal pair
//  Keyword at y≈850, text CENTER-aligned
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 94; const END = 144; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const exitP = interpolate(fl, [38, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 3]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);
  const cam = useCamera(frame, "li4s3");

  const spotCx = 540 + noise2D("li4sp3x", frame * 0.005, 0) * 4;
  const spotCy = 850 + noise2D("li4sp3y", frame * 0.004, 0.5) * 3;

  // Horizontal red bar — remnant of beam energy
  const barW = sp(fl, 4, FPS, { stiffness: 120, damping: 18, mass: 1 });
  const barGlow = 6 + Math.sin(fl * 0.15) * 4;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

      {/* Z0 — ghosts */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="GO" f={fl} s="li4g3a" fs={380} x={50} y={250} c="rgba(26,26,26,0.06)" fontFamily={inter} />
        <Ghost t="BEGIN" f={fl} s="li4g3b" fs={260} x={-30} y={1400} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <DotGrid opacity={0.05} />
      </div>

      {/* Z1 — 4-corner asterisks + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <FourCornerAsterisks frame={frame} />
        <DecoLine y={500} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
        <DecoLine y={1550} frame={fl} color={TEXT_ON_LIGHT} width={600} left={240} />
        {/* Diagonal accent */}
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.05 }}>
          <line x1="200" y1="100" x2="880" y2="1820" stroke={ORNAMENT_STROKE} strokeWidth={1.5} />
        </svg>
      </div>

      {/* Z2 — HORIZONTAL red bar instead of eye (beam remnant) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <div style={{
          position: "absolute", left: 540 - 400 * barW, top: 780, width: 800 * barW, height: 6,
          backgroundColor: ACCENT, opacity: 0.6,
          boxShadow: `0 0 ${barGlow}px ${ACCENT}, 0 0 ${barGlow * 2}px ${DARK_RED_GLOW}`,
        }} />
      </div>

      {/* Z3 — keyword FIRST, connector AFTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Keyword "NOW" appears FIRST — huge, centered, alone */}
        <div style={{ position: "absolute", width: "100%", top: 820, textAlign: "center" }}>
          {(() => {
            const p = sp(fl, 4, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [15, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [4, 8, 16], [0, 4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 200, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "center center", filter: `blur(${blur}px)`,
                  letterSpacing: "-0.03em" }}>NOW</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* Connector "so start" fades in ABOVE the keyword, 10 frames later */}
        <div style={{ position: "absolute", width: "100%", top: 760, textAlign: "center" }}>
          {(() => { const p = sp(fl, 14, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 40, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.4], [0, 0.9], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [15, 0])}px)` }}>so start</div>
          ); })()}
        </div>
        {/* BASSE zone label */}
        <div style={{ position: "absolute", width: "100%", top: 1480, textAlign: "center" }}>
          {(() => { const p = sp(fl, 20, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 26, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" }),
              letterSpacing: "0.15em", textTransform: "uppercase" as const }}>right now. today.</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.07)" sd="li4bk3" />
        <Dots f={fl} n={8} c="rgba(26,26,26,0.05)" sd="li4dt3" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterLI4Permission: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 15, 40], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={35} color="rgba(10,10,10,0.7)" />
    </AbsoluteFill>
  );
};
