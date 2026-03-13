/**
 * IterLI6Obsession — "Money follows obsession"
 * Design: leather-iris | Iteration 6 — STRUCTURAL VARIETY
 * 6 seconds = 144 frames @ 24fps
 *
 * CHOREOGRAPHY DIFFERENCES from LI1-5:
 * - S1 (dark): Eye as CLOSED-SLIT WATERMARK (800px, opacity 0.08, bg element)
 *   KineticLine for connector, keyword slam LEFT-aligned, y≈650
 * - S2 (light): Eye OPENS + VERTICAL BEAM DROPS = APEX mid-video (not S3!)
 *   CharStagger keyword CENTER, eye close to text
 * - S3 (dark): IRIS-ONLY ZOOM (giant pulsing red circle 50% frame, opacity 0.08)
 *   Keyword "obsession" with GlitchSlice, RIGHT-aligned, connector AFTER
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
import { KineticLine, CharStagger, GlitchSlice, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });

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

const LeatherTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.7 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#1a1816", opacity }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="li6-leather"><feTurbulence type="fractalNoise" baseFrequency={0.65} numOctaves={3} seed={61} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#li6-leather)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </div>
);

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
        <filter id="li6-eye-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={DARK_RED_GLOW} floodOpacity="0.3" />
        </filter>
      </defs>
      <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={EYE_SCLERA} filter="url(#li6-eye-glow)" />
      <circle cx={w / 2} cy={h / 2} r={irisR * pulse} fill={ACCENT} />
      <circle cx={w / 2} cy={h / 2} r={pupilR} fill={EYE_PUPIL} />
    </svg>
  );
};

const DecoLine: React.FC<{ y: number; frame: number; color?: string; width?: number; left?: number }> = ({
  y, frame, color = TEXT_ON_DARK, width = 600, left = 180,
}) => {
  const drawP = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{ position: "absolute", left, top: y, width: width * drawP, height: 1.5, backgroundColor: color, opacity: 0.12 }} />
  );
};

const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <svg width="100%" height="100%">
      <defs>
        <pattern id="li6-dotgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.5" fill={TEXT_ON_LIGHT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#li6-dotgrid)" />
    </svg>
  </div>
);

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
//  SCENE 1 — DARK: "money" keyword LEFT-aligned
//  Eye as CLOSED-SLIT WATERMARK (huge 800px, opacity 0.08)
//  KineticLine for connector, keyword slam
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0; const END = 48; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const exitP = interpolate(fl, [38, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const cam = useCamera(frame, "li6s1");

  const spotCx = 400 + noise2D("li6sp1x", frame * 0.005, 0) * 4;
  const spotCy = 650 + noise2D("li6sp1y", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.07) 0%, transparent 45%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1600px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.2 }} />

      {/* Z0 — CLOSED-SLIT EYE WATERMARK (huge, faint bg element) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        {/* Closed eye slit — horizontal line with slight almond shape */}
        <svg width="800" height="20" viewBox="0 0 800 20" style={{
          position: "absolute", left: 140, top: 400, opacity: 0.08, overflow: "visible",
        }}>
          <defs>
            <filter id="li6-slit-glow">
              <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={ACCENT} floodOpacity="0.4" />
            </filter>
          </defs>
          <ellipse cx="400" cy="10" rx="400" ry="10" fill={EYE_SCLERA} filter="url(#li6-slit-glow)" />
          <circle cx="400" cy="10" r="8" fill={ACCENT} />
        </svg>
        <Ghost t="CHASE" f={fl} s="li6g1a" fs={300} x={-40} y={180} c="rgba(255,255,255,0.04)" fontFamily={inter} />
        <Ghost t="GREED" f={fl} s="li6g1b" fs={250} x={200} y={1430} c="rgba(255,255,255,0.035)" fontFamily={inter} />
      </div>

      {/* Z1 — question marks + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        {[
          { x: 130, y: 200, size: 190, phase: 0 },
          { x: 820, y: 380, size: 155, phase: 1.3 },
          { x: 100, y: 1100, size: 175, phase: 2.5 },
          { x: 750, y: 1300, size: 145, phase: 3.8 },
          { x: 350, y: 1550, size: 165, phase: 0.7 },
        ].map((m, i) => {
          const dx = noise2D(`li6q1x${i}`, fl * 0.015, i * 0.7) * 12;
          const dy = noise2D(`li6q1y${i}`, fl * 0.012, i * 0.5) * 10;
          const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
          return (
            <div key={i} style={{
              position: "absolute", left: m.x + dx, top: m.y + dy,
              fontSize: m.size, fontFamily: inter, fontWeight: 900,
              color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
            }}>?</div>
          );
        })}
        <DecoLine y={1510} frame={fl} color={TEXT_ON_DARK} width={600} left={80} />
        <DecoLine y={300} frame={fl} color={TEXT_ON_DARK} width={400} left={80} />
      </div>

      {/* Z3 — text LEFT-aligned, keyword at y≈650 */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* KineticLine connector */}
        <div style={{ position: "absolute", left: 80, top: 600 }}>
          <KineticLine
            words={[
              { text: "when", speed: 1.2, color: TEXT_ON_DARK },
              { text: "you", speed: 0.8, color: TEXT_ON_DARK },
              { text: "chase", speed: 1.5, color: ACCENT, bold: true },
            ]}
            delay={3} fontSize={38} fontFamily={inter} baseColor={TEXT_ON_DARK} direction="right"
          />
        </div>
        {/* Keyword slam */}
        <div style={{ position: "absolute", left: 80, top: 650 }}>
          {(() => {
            const p = sp(fl, 10, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
            const ca = interpolate(fl, [10, 14, 22], [0, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={ca}>
                <div style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "left center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 20px ${DARK_RED_GLOW}`, letterSpacing: "-0.02em" }}>money</div>
              </ChromaticAberration>
            );
          })()}
        </div>
        {/* BASSE stamp */}
        <div style={{ position: "absolute", left: 80, top: 1430 }}>
          {(() => { const p = sp(fl, 22, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 26, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
              letterSpacing: "0.18em", textTransform: "uppercase" as const }}>it runs from you</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="li6bk1" />
        <Dots f={fl} n={10} c="rgba(224,48,40,0.1)" sd="li6dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: "runs" keyword CENTER + BEAM APEX (mid-video!)
//  Eye opens fully + beam drops = dramatic center moment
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
  const cam = useCamera(frame, "li6s2");

  const eyeOpen = interpolate(fl, [4, 16], [0.3, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const irisScale = sp(fl, 8, FPS, SPRINGS.elastic);
  const spotCx = 540 + noise2D("li6sp2x", frame * 0.005, 0) * 4;
  const spotCy = 800 + noise2D("li6sp2y", frame * 0.004, 0.5) * 3;

  // BEAM — vertical drop from eye, APEX moment
  const beamScY = sp(fl, 14, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const beamGlow = 10 + Math.sin(fl * 0.17) * 8;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 55%)` }} />

      {/* Z0 — ghosts */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="FLEE" f={fl} s="li6g2a" fs={320} x={50} y={200} c="rgba(26,26,26,0.06)" fontFamily={inter} />
        <Ghost t="AWAY" f={fl} s="li6g2c" fs={220} x={300} y={1100} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <Ghost t="RUN" f={fl} s="li6g2b" fs={280} x={-20} y={1420} c="rgba(26,26,26,0.04)" fontFamily={inter} />
        <DotGrid opacity={0.05} />
      </div>

      {/* Z1 — asterisks + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <div style={{ position: "absolute", right: 60, top: 100 }}>
          <svg width={120} height={120} viewBox="0 0 120 120">
            <g transform={`rotate(${(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
              <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
              <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
            </g>
          </svg>
        </div>
        <div style={{ position: "absolute", left: 60, bottom: 100 }}>
          <svg width={120} height={120} viewBox="0 0 120 120">
            <g transform={`rotate(${-(frame / FPS) * 30} 60 60)`} stroke={ORNAMENT_STROKE} strokeWidth={2.5} fill="none">
              <line x1="60" y1="10" x2="60" y2="110" /><line x1="10" y1="60" x2="110" y2="60" />
              <line x1="25" y1="25" x2="95" y2="95" /><line x1="95" y1="25" x2="25" y2="95" />
            </g>
          </svg>
        </div>
        <DecoLine y={500} frame={fl} color={TEXT_ON_LIGHT} width={500} left={290} />
        <DecoLine y={1150} frame={fl} color={TEXT_ON_LIGHT} width={400} left={340} />
        <DecoLine y={1550} frame={fl} color={TEXT_ON_LIGHT} width={600} left={240} />
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.05 }}>
          <line x1="200" y1="100" x2="880" y2="1820" stroke={ORNAMENT_STROKE} strokeWidth={1.5} />
        </svg>
      </div>

      {/* Z2 — Eye opens + BEAM drops (APEX) + red dots */}
      <div style={{ position: "absolute", left: 540 - 150, top: 700, ...pxStyle(2, cam) }}>
        <EyeIcon openAmount={eyeOpen} size={300} irisScale={irisScale} pulseFrame={fl} />
      </div>
      <div style={{ ...pxStyle(2, cam) }}>
        <RedDotArray frame={fl} delay={6} cx={540} cy={660} />
      </div>
      {/* BEAM — vertical drop from eye center */}
      {beamScY > 0.01 && (
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{
            position: "absolute", left: 500, top: 870, width: 80, height: 1050,
            backgroundColor: ACCENT, transformOrigin: "top center", transform: `scaleY(${beamScY})`,
            boxShadow: `0 0 ${beamGlow}px ${ACCENT}, 0 0 ${beamGlow * 2}px ${DARK_RED_GLOW}`,
            opacity: 0.7,
          }} />
        </div>
      )}

      {/* Z3 — text CENTER, keyword at y≈950 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", width: "100%", top: 900, textAlign: "center" }}>
          {(() => { const p = sp(fl, 4, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 40, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [-15, 0])}px)` }}>it always</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", width: "100%", top: 940, textAlign: "center" }}>
          <CharStagger text="runs" delay={10} charGap={3} fontSize={150} fontWeight={900}
            fontFamily={inter} color={ACCENT} from="scale" springConfig={SPRINGS.slam} />
        </div>
        {/* BASSE label */}
        <div style={{ position: "absolute", width: "100%", top: 1480, textAlign: "center" }}>
          {(() => { const p = sp(fl, 22, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TEXT_ON_LIGHT,
              opacity: interpolate(p, [0, 0.3], [0, 0.35], { extrapolateRight: "clamp" }),
              letterSpacing: "0.15em", textTransform: "uppercase" as const }}>always.</div>
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.06)" sd="li6bk2" />
        <Dots f={fl} n={8} c="rgba(26,26,26,0.04)" sd="li6dt2" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#ffffff", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — DARK: "obsession" with GlitchSlice
//  IRIS-ONLY ZOOM (giant red circle, 50% frame, opacity 0.08 per ITER-LI5)
//  Keyword RIGHT-aligned at y≈800, connector appears AFTER keyword
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 94; const END = 144; const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const flashOp = fl < 2 ? 1 : interpolate(fl, [2, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const exitP = interpolate(fl, [38, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);
  const cam = useCamera(frame, "li6s3");

  const spotCx = 540 + noise2D("li6sp3x", frame * 0.005, 0) * 3;
  const spotCy = 800 + noise2D("li6sp3y", frame * 0.004, 0.5) * 3;

  // Giant iris zoom — pulsing red circle
  const irisR = 350 + Math.sin(fl * 0.1) * 15;
  const glitchI = interpolate(fl, [6, 12, 20, 30], [0, 0.6, 0.8, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: exitOp,
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}><LeatherTexture opacity={0.7} /></div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.08) 0%, transparent 40%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 540px 800px, ${DARK_RED_GLOW} 0%, transparent 45%)`, opacity: 0.3 }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 540px 1600px, ${DARK_RED_GLOW} 0%, transparent 50%)`, opacity: 0.2 }} />

      {/* Z0 — IRIS-ONLY ZOOM (giant red circle, opacity 0.08 per ITER-LI5 rule) */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <div style={{
          position: "absolute", left: 540 - irisR, top: 750 - irisR,
          width: irisR * 2, height: irisR * 2, borderRadius: "50%",
          backgroundColor: ACCENT, opacity: 0.08,
          boxShadow: `0 0 80px ${DARK_RED_GLOW}`,
        }} />
        {/* Pupil center dot */}
        <div style={{
          position: "absolute", left: 540 - 40, top: 750 - 40,
          width: 80, height: 80, borderRadius: "50%",
          backgroundColor: EYE_PUPIL, opacity: 0.12,
        }} />
        <Ghost t="FOCUS" f={fl} s="li6g3a" fs={320} x={-60} y={200} c="rgba(255,255,255,0.04)" fontFamily={inter} />
        <Ghost t="LOCK" f={fl} s="li6g3b" fs={260} x={300} y={1400} c="rgba(255,255,255,0.035)" fontFamily={inter} />
      </div>

      {/* Z1 — question marks + deco */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        {[
          { x: 100, y: 150, size: 185, phase: 0 },
          { x: 820, y: 400, size: 150, phase: 1.5 },
          { x: 150, y: 1250, size: 170, phase: 2.8 },
          { x: 780, y: 1100, size: 140, phase: 4 },
        ].map((m, i) => {
          const dx = noise2D(`li6q3x${i}`, fl * 0.015, i * 0.7) * 12;
          const dy = noise2D(`li6q3y${i}`, fl * 0.012, i * 0.5) * 10;
          const op = 0.2 + (m.size / 220) * 0.35 + Math.sin(fl * 0.1 + m.phase) * 0.08;
          return (
            <div key={i} style={{
              position: "absolute", left: m.x + dx, top: m.y + dy,
              fontSize: m.size, fontFamily: inter, fontWeight: 900,
              color: "transparent", WebkitTextStroke: `3px ${QUESTION_GRAY}`, opacity: op,
            }}>?</div>
          );
        })}
        <DecoLine y={1530} frame={fl} color={ACCENT} width={500} left={450} />
        <DecoLine y={350} frame={fl} color={TEXT_ON_DARK} width={400} left={500} />
      </div>

      {/* Z3 — keyword "obsession" RIGHT-aligned with GlitchSlice, connector AFTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Keyword first with GlitchSlice */}
        <div style={{ position: "absolute", right: 80, top: 780 }}>
          {(() => {
            const p = sp(fl, 6, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [15, 0], { extrapolateRight: "clamp" });
            return (
              <GlitchSlice intensity={glitchI} slices={6}>
                <div style={{ fontFamily: inter, fontSize: 110, fontWeight: 900, color: ACCENT,
                  transform: `scale(${scale})`, transformOrigin: "right center", filter: `blur(${blur}px)`,
                  textShadow: `0 0 25px ${DARK_RED_GLOW}`, letterSpacing: "-0.02em" }}>obsession</div>
              </GlitchSlice>
            );
          })()}
        </div>
        {/* Connector appears AFTER keyword (14 frames later) */}
        <div style={{ position: "absolute", right: 80, top: 920 }}>
          {(() => { const p = sp(fl, 20, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 38, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(p, [0, 1], [15, 0])}px)` }}>but it follows</div>
          ); })()}
        </div>
        {/* BASSE stamp */}
        <div style={{ position: "absolute", right: 80, top: 1440 }}>
          {(() => { const p = sp(fl, 26, FPS, SPRINGS.snappy); return (
            <div style={{ fontFamily: inter, fontSize: 26, fontWeight: 400, color: TEXT_ON_DARK,
              opacity: interpolate(p, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
              letterSpacing: "0.18em", textTransform: "uppercase" as const }}>become obsessed</div>
          ); })()}
        </div>
        <div style={{ position: "absolute", right: 80, top: 1505 }}>
          {(() => { const p = sp(fl, 30, FPS, SPRINGS.snappy); return (
            <div style={{ width: 150, height: 3, backgroundColor: ACCENT, opacity: interpolate(p, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" }) }} />
          ); })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="li6bk3" />
        <Dots f={fl} n={14} c="rgba(224,48,40,0.1)" sd="li6dt3" />
      </div>

      {flashOp > 0.01 && <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterLI6Obsession: React.FC = () => {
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
