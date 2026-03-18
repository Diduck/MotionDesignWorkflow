/**
 * CryptoNarratorIter11 — "La lumière bleue de ton écran trompe ton horloge interne"
 *
 * FIXES from adversarial reviews iter7-10:
 * 1. NO LightLeak/ChromaticAberration/ScanLineFlash (template "Do not use")
 * 2. Frame 0 BRIGHT (globe 650px, opacity 0.7)
 * 3. Globe ≥ 600px
 * 4. Silhouette present (500x900px) in S1
 * 5. Zero dead space in lower zone (light rain + decorative elements)
 * 6. Safe margins: ML/MR=240 (120px real), MT/MB=320 (200px real) inside inset:-120
 * 7. 3 DIFFERENT layouts (center globe / split horizontal / bottom-anchored)
 * 8. Ghost opacity ≥ 0.12
 * 9. wZ with noise2D (not Math.sin)
 * 10. Bokeh n≥8
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont } from "@remotion/google-fonts/Inter";
import { sp, eOut, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
} from "../lib/effects";
import { SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadFont();

// ── PALETTE (crypto-narrator template) ──────────────────────────
const BG = "#0a0e1a";
const BG_GRAD = "radial-gradient(ellipse at 50% 20%, #1a2340, #0a0e1a)";
const GOLD = "#c8a832";
const GLOW = "#40b0ff";
const SURFACE = "#142040";
const SILO = "#1a2a50";
const TX = "#ffffff";
const TX_MUTED = "#8899aa";

// ── DIMENSIONS ──────────────────────────────────────────────────
const W = 1080;
const H = 1920;
// Inside inset:-120 container: real_pos = container_pos - 120
// ML=240 → 120px real left margin. MT=320 → 200px real top margin.
const ML = 240;
const MR = 240;
const MT = 320;
const MB = 320;

// ── CAMERA HOOK (noise2D on ALL 4 axes) ─────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + noise2D(`${seed}Z`, frame * 0.05, 0.7) * 0.003,
});

// ── PARALLAX ────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxT = (z: number, cam: ReturnType<typeof useCamera>) =>
  `translate(${cam.wX * PX[z]}px, ${cam.wY * PX[z]}px)`;

// ── FLEX WORDS ──────────────────────────────────────────────────
const FlexWords: React.FC<{
  words: Array<{ text: string; em?: boolean; gold?: boolean }>;
  frame: number; delay: number;
  x: number; y: number; maxW?: number;
  align?: "left" | "center";
  ns?: number; es?: number;
}> = ({ words, frame, delay, x, y, maxW = 600, align = "left", ns = 40, es = 64 }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: maxW,
    display: "flex", flexWrap: "wrap", gap: "8px 12px",
    justifyContent: align === "center" ? "center" : "flex-start",
  }}>
    {words.map((w, i) => {
      const p = sp(frame, delay + i * 5, 24, SPRINGS.snappy);
      const sc = interpolate(p, [0, 1], [0.6, 1]);
      const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      const c = w.gold ? GOLD : w.em ? TX : TX_MUTED;
      const fs = w.em ? es : ns;
      const fw = w.em ? 900 : 300;
      const glow = w.gold
        ? `0 0 40px ${GOLD}50, 0 0 80px ${GOLD}25`
        : w.em ? `0 0 20px ${GLOW}30` : "none";
      return (
        <span key={i} style={{
          fontSize: fs, fontFamily: inter, fontWeight: fw, color: c,
          lineHeight: 1.2, transform: `scale(${sc})`, opacity: op,
          textShadow: glow, display: "inline-block",
        }}>{w.text}</span>
      );
    })}
  </div>
);

// ── LIGHT RAIN (atmospheric, fills lower zone) ──────────────────
const LightRain: React.FC<{ frame: number; n?: number }> = ({ frame, n = 10 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = random(`rn_x${i}`) * (W + 240);
      const h = 100 + random(`rn_h${i}`) * 300;
      const spd = 2 + random(`rn_s${i}`) * 4;
      const py = (random(`rn_y${i}`) * (H + 240) - frame * spd + (H + 240) * 2) % ((H + 240) + h) - h;
      const op = 0.08 + random(`rn_o${i}`) * 0.07;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: py, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ═════════════════════════════════════════════════════════════════
// SCENE 1 — Mystery Opener: Globe 650px center + Silhouette left
// Layout: CENTER-DOMINANT globe, silhouette left-of-center
// ═════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "i11s1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });
  const drift = interpolate(fl, [0, END - START], [0, -25]);

  // Exit
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const exitOp = 1 - eP;
  const exitBlur = eP * 12;

  // Shake on accent
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + drift + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, exitBlur);

  // Content fade-in (prevent bleed-through)
  const contentOp = interpolate(fl, [2, 6], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Globe visible from frame 0 (650px, opacity ramp 0.7→1)
  const globeP = sp(fl, 0, fps, SPRINGS.elastic);
  const globeScale = interpolate(globeP, [0, 1], [0.85, 1]);
  const globeOp = interpolate(fl, [0, 4], [0.7, 1], { extrapolateRight: "clamp" });
  const globeRot = fl * 0.5;
  const globePulse = 0.3 + Math.sin(fl * 0.04) * 0.08;

  // Silhouette (follow-through 4f after globe)
  const silP = sp(fl, 4, fps, SPRINGS.snappy);
  const silScale = interpolate(silP, [0, 1], [0.7, 1]);
  const silOp = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const silEyePulse = 0.6 + Math.sin(fl * 0.08) * 0.2;

  // Accent "LUMIÈRE" — gold glow + scale (NO ChromaticAberration)
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = acFlash >= 1
    ? `0 0 60px ${GOLD}60, 0 0 120px ${GOLD}30, 0 0 200px ${GOLD}15` : "none";

  return (
    <AbsoluteFill style={{ background: BG_GRAD, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: exitOp,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — Ghost + glow (parallax 0.15x, blur 4px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
            <Ghost t="ÉCRAN" f={fl} s="g1i11" fs={350} x={-60} y={300} r={-3}
              c="rgba(64,176,255,0.12)" fontFamily={inter} />
            <div style={{
              position: "absolute",
              left: (W + 240) / 2 + 80 - 450, top: 450,
              width: 900, height: 900, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(64,176,255,${globePulse}) 0%, transparent 65%)`,
            }} />
          </div>

          {/* Z1 — Grid lines (parallax 0.3x, blur 1.5px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
            <svg width={W + 240} height={H + 240} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 15 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H + 240}
                  stroke={GLOW} strokeWidth={0.5} opacity={0.03} />
              ))}
              {Array.from({ length: 24 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={W + 240} y2={i * 89}
                  stroke={GLOW} strokeWidth={0.5} opacity={0.03} />
              ))}
            </svg>
          </div>

          {/* Z2 — Visuals (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
            <Dots f={fl} n={20} c={GLOW} sp={0.3} sd="d1i11" />

            {/* Globe — 650px CENTER, visible frame 0 */}
            <div style={{
              position: "absolute",
              left: (W + 240) / 2 + 60 - 325, top: 350,
              width: 650, height: 650, borderRadius: "50%",
              background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0)`,
              boxShadow: `0 0 80px rgba(64,176,255,${globePulse}), 0 0 160px rgba(64,176,255,${globePulse * 0.4})`,
              transform: `scale(${globeScale}) rotateY(${globeRot}deg)`,
              opacity: globeOp,
            }}>
              {/* Specular */}
              <div style={{
                position: "absolute", inset: 0, borderRadius: "50%",
                background: "radial-gradient(ellipse at 25% 15%, rgba(255,255,255,0.15), transparent 60%)",
              }} />
              {/* Continent SVG */}
              <svg width={650} height={650} viewBox="0 0 650 650" style={{ position: "absolute", inset: 0, opacity: 0.3 }}>
                <path d="M220 160 Q270 130 350 150 Q380 170 360 220 Q340 260 300 250 Q260 240 240 200 Z"
                  fill="none" stroke={TX} strokeWidth={1.5} />
                <path d="M380 300 Q430 280 450 320 Q460 370 430 400 Q390 420 370 390 Q350 350 380 300 Z"
                  fill="none" stroke={TX} strokeWidth={1.5} />
                <path d="M200 330 Q240 310 270 340 Q280 380 250 400 Q210 390 200 360 Z"
                  fill="none" stroke={TX} strokeWidth={1} />
              </svg>
            </div>

            {/* Silhouette — left of globe, 500x900px */}
            <svg width={500} height={900} viewBox="0 0 500 900" style={{
              position: "absolute", left: 120, top: 250,
              transform: `scale(${silScale})`, opacity: silOp,
              filter: `drop-shadow(0 0 12px ${GLOW}) drop-shadow(0 0 30px rgba(64,176,255,0.15))`,
            }}>
              <path d="M250 60 Q310 60 330 120 Q350 200 340 280 Q335 340 350 400 Q370 500 360 600 Q350 700 330 780 Q310 850 280 880 L220 880 Q190 850 170 780 Q150 700 140 600 Q130 500 150 400 Q165 340 160 280 Q150 200 170 120 Q190 60 250 60 Z"
                fill={SILO} stroke={GLOW} strokeWidth={2} strokeOpacity={0.5} />
              <circle cx={250} cy={90} r={70} fill={SILO}
                stroke={GLOW} strokeWidth={2} strokeOpacity={0.5} />
              <ellipse cx={230} cy={85} rx={12} ry={5} fill={TX} opacity={silEyePulse}
                style={{ filter: "blur(3px)" }} />
              <ellipse cx={270} cy={85} rx={12} ry={5} fill={TX} opacity={silEyePulse}
                style={{ filter: "blur(3px)" }} />
            </svg>

            {/* Light rain — fills lower zone */}
            <LightRain frame={fl} n={10} />
          </div>

          {/* Z3 — Text (no parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <FlexWords
              words={[
                { text: "La" }, { text: "lumière", em: true },
                { text: "bleue", em: true, gold: true },
                { text: "de" }, { text: "ton" }, { text: "écran", em: true },
              ]}
              frame={fl} delay={4}
              x={ML} y={MT} maxW={W + 240 - ML - MR}
            />

            {/* Accent "LUMIÈRE" — scale explosion + gold glow */}
            <div style={{
              position: "absolute",
              top: 960 + 120, left: ML, right: MR, textAlign: "center",
            }}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontSize: 84, fontFamily: inter, fontWeight: 900,
                  color: acFlash < 1 ? TX : GOLD,
                  textShadow: acGlow,
                }}>LUMIÈRE</span>
              </div>
            </div>

            {/* Sub-text lower */}
            <FlexWords
              words={[
                { text: "trompe" }, { text: "ton" },
                { text: "horloge", em: true }, { text: "interne" },
              ]}
              frame={fl} delay={20}
              x={ML} y={1200 + 120} maxW={W + 240 - ML - MR}
              ns={36} es={52}
            />

            {/* Decorative lower label */}
            <div style={{
              position: "absolute", bottom: MB + 40, left: ML, right: MR,
              textAlign: "center", opacity: interpolate(fl, [30, 40], [0, 0.5], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{
                fontSize: 12, fontFamily: inter, fontWeight: 300,
                color: TX_MUTED, letterSpacing: "0.15em", textTransform: "uppercase",
              }}>REF: CN-11 — BLUE LIGHT SPECTRUM</span>
            </div>
          </div>

          {/* Z4 — Bokeh (parallax -0.3x, blur 3px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
            <Bokeh f={fl} n={10} c={GLOW} sd="bk1i11" />
          </div>

        </div>
      </div>

      {/* POST-PROCESS (NO LightLeak/ScanLineFlash per template) */}
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════
// SCENE 2 — Split Horizontal: Screen SVG left + Clock right
// Layout: SPLIT (different from S1 center-dominant)
// ═════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 80;
  const END = 164;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "i11s2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const drift = interpolate(fl, [0, END - START], [0, 20]);

  // Exit
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const exitOp = 1 - eP;
  const exitBlur = eP * 12;

  // Shake on accent
  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + skX;
  const camY = cam.wY + drift + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, exitBlur);
  const contentOp = interpolate(fl, [2, 6], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen SVG entrance (left side)
  const screenP = sp(fl, 2, fps, SPRINGS.snappy);
  const screenScale = interpolate(screenP, [0, 1], [0.5, 1]);
  const screenOp = interpolate(screenP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const screenGlow = 0.3 + Math.sin(fl * 0.06) * 0.1;

  // Clock entrance (right side, follow-through 6f)
  const clockP = sp(fl, 8, fps, SPRINGS.snappy);
  const clockScale = interpolate(clockP, [0, 1], [0.4, 1]);
  const clockOp = interpolate(clockP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Accent "HORLOGE"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.0, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = acFlash >= 1
    ? `0 0 60px ${GOLD}60, 0 0 120px ${GOLD}30` : "none";

  // VS divider
  const vsP = sp(fl, 12, fps, SPRINGS.elastic);
  const vsOp = interpolate(vsP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Half widths for split
  const halfW = (W + 240) / 2;

  return (
    <AbsoluteFill style={{ background: BG_GRAD, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: exitOp,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — Ghost (parallax 0.15x, blur 4px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
            <Ghost t="NUIT" f={fl} s="g2i11" fs={400} x={200} y={600} r={4}
              c="rgba(200,168,50,0.12)" fontFamily={inter} />
          </div>

          {/* Z1 — Grid (parallax 0.3x, blur 1.5px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
            {/* Center divider line */}
            <div style={{
              position: "absolute", left: halfW - 1, top: MT, width: 2,
              height: H + 240 - MT - MB, opacity: vsOp * 0.3,
              background: `linear-gradient(to bottom, transparent, ${GLOW}, transparent)`,
            }} />
          </div>

          {/* Z2 — Visuals (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
            <Dots f={fl} n={18} c={GLOW} sp={0.4} sd="d2i11" />

            {/* Screen SVG — left half, large */}
            <div style={{
              position: "absolute", left: 120, top: 450,
              transform: `scale(${screenScale})`, opacity: screenOp,
            }}>
              <svg width={480} height={340} viewBox="0 0 480 340">
                <rect x={20} y={10} width={440} height={260} rx={14} fill={SURFACE}
                  stroke={GLOW} strokeWidth={2} strokeOpacity={0.4} />
                <rect x={40} y={30} width={400} height={220} rx={8}
                  fill="url(#scrGr11)" />
                <defs>
                  <linearGradient id="scrGr11" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1a3a6a" />
                    <stop offset="50%" stopColor={GLOW} stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#0a2040" />
                  </linearGradient>
                </defs>
                <rect x={195} y={270} width={90} height={35} rx={5} fill={SURFACE}
                  stroke={GLOW} strokeWidth={1} strokeOpacity={0.3} />
                <rect x={155} y={305} width={170} height={10} rx={5} fill={SURFACE}
                  stroke={GLOW} strokeWidth={1} strokeOpacity={0.3} />
                {/* Blue light rays */}
                {[0, 1, 2, 3, 4].map(i => {
                  const angle = -30 + i * 15;
                  const len = 140 + Math.sin(fl * 0.05 + i) * 25;
                  return (
                    <line key={i} x1={240} y1={140}
                      x2={240 + Math.cos(angle * Math.PI / 180) * len}
                      y2={140 + Math.sin(angle * Math.PI / 180) * len}
                      stroke={GLOW} strokeWidth={2}
                      strokeOpacity={0.12 + Math.sin(fl * 0.08 + i * 0.5) * 0.05} />
                  );
                })}
              </svg>
              {/* Screen glow halo */}
              <div style={{
                position: "absolute", left: -60, top: -60, width: 600, height: 460,
                borderRadius: "50%",
                background: `radial-gradient(circle, rgba(64,176,255,${screenGlow * 0.3}) 0%, transparent 60%)`,
                pointerEvents: "none",
              }} />
            </div>

            {/* Clock SVG — right half */}
            <div style={{
              position: "absolute", left: halfW + 80, top: 420,
              transform: `scale(${clockScale})`, opacity: clockOp,
            }}>
              <svg width={350} height={350} viewBox="0 0 300 300">
                <circle cx={150} cy={150} r={140} fill="none"
                  stroke={GOLD} strokeWidth={3} strokeOpacity={0.5} />
                <circle cx={150} cy={150} r={130} fill={BG} fillOpacity={0.8} />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = i * 30 * Math.PI / 180;
                  return (
                    <line key={i}
                      x1={150 + Math.cos(a) * 115} y1={150 + Math.sin(a) * 115}
                      x2={150 + Math.cos(a) * 125} y2={150 + Math.sin(a) * 125}
                      stroke={TX} strokeWidth={2} strokeOpacity={0.6} />
                  );
                })}
                {/* Hands pointing to midnight (12 o'clock) */}
                <line x1={150} y1={150} x2={150} y2={70}
                  stroke={TX} strokeWidth={4} strokeLinecap="round" />
                <line x1={150} y1={150} x2={150} y2={50}
                  stroke={TX} strokeWidth={2} strokeLinecap="round" />
                <circle cx={150} cy={150} r={5} fill={GOLD} />
                <text x={150} y={210} textAnchor="middle" fill={GOLD}
                  fontSize={20} fontFamily={inter} fontWeight={700}>00:00</text>
              </svg>
            </div>

            {/* Light rain — fills bottom */}
            <LightRain frame={fl} n={8} />
          </div>

          {/* Z3 — Text (no parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Top text — left aligned */}
            <FlexWords
              words={[
                { text: "Ton" }, { text: "corps", em: true },
                { text: "pense" }, { text: "qu'il" },
                { text: "fait", em: true }, { text: "jour", em: true, gold: true },
              ]}
              frame={fl} delay={4}
              x={ML} y={MT} maxW={halfW - ML - 40}
            />

            {/* VS label center */}
            <div style={{
              position: "absolute", left: halfW - 40, top: 800, width: 80,
              textAlign: "center", opacity: vsOp,
            }}>
              <span style={{
                fontSize: 28, fontFamily: inter, fontWeight: 900, color: GOLD,
                textShadow: `0 0 20px ${GOLD}40`,
              }}>VS</span>
            </div>

            {/* Left label */}
            <div style={{
              position: "absolute", left: ML, top: 870, opacity: interpolate(fl, [20, 28], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{ fontSize: 24, fontFamily: inter, fontWeight: 700, color: GLOW }}>
                ÉCRAN
              </span>
              <br />
              <span style={{ fontSize: 16, fontFamily: inter, fontWeight: 300, color: TX_MUTED }}>
                Lumière bleue 460nm
              </span>
            </div>

            {/* Right label */}
            <div style={{
              position: "absolute", left: halfW + 80, top: 870, opacity: interpolate(fl, [24, 32], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{ fontSize: 24, fontFamily: inter, fontWeight: 700, color: GOLD }}>
                HORLOGE
              </span>
              <br />
              <span style={{ fontSize: 16, fontFamily: inter, fontWeight: 300, color: TX_MUTED }}>
                Rythme circadien
              </span>
            </div>

            {/* Accent "HORLOGE" center */}
            <div style={{
              position: "absolute", top: 1050, left: ML, right: MR, textAlign: "center",
            }}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontSize: 78, fontFamily: inter, fontWeight: 900,
                  color: acFlash < 1 ? TX : GOLD,
                  textShadow: acGlow,
                }}>HORLOGE</span>
              </div>
            </div>

            {/* Lower sub-text */}
            <FlexWords
              words={[
                { text: "à" }, { text: "minuit", em: true, gold: true },
              ]}
              frame={fl} delay={24}
              x={ML} y={1250} maxW={W + 240 - ML - MR}
              align="center" ns={42} es={68}
            />

            {/* Decorative lower label */}
            <div style={{
              position: "absolute", bottom: MB + 40, left: ML, right: MR,
              textAlign: "center", opacity: interpolate(fl, [30, 40], [0, 0.4], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{
                fontSize: 11, fontFamily: inter, fontWeight: 300,
                color: TX_MUTED, letterSpacing: "0.15em", textTransform: "uppercase",
              }}>CIRCADIAN DISRUPTION — 460NM WAVELENGTH</span>
            </div>
          </div>

          {/* Z4 — Bokeh (parallax -0.3x, blur 3px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
            <Bokeh f={fl} n={8} c={GLOW} sd="bk2i11" />
          </div>

        </div>
      </div>

      <EdgeBlur intensity={35} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════
// SCENE 3 — Statement: "MINUIT" hero text + mascot bottom-left
// Layout: TEXT-CENTER-HERO + mascot anchored bottom (different from S1/S2)
// ═════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 160;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera
  const cam = useCamera(fl, "i11s3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 22, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const drift = interpolate(fl, [0, END - START], [0, -15]);

  // No exit on last scene — fade only
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const exitOp = 1 - eP * 0.6;

  // Shake
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + openY + drift + skY;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;
  const contentOp = interpolate(fl, [2, 6], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "MINUIT" accent — BIG
  const acP = sp(fl, IMPACT, fps, { stiffness: 250, damping: 12, mass: 1.0 });
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const acFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = acFlash >= 1
    ? `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30, 0 0 240px ${GOLD}15` : "none";

  // Mascot entrance (bottom-left, follow-through)
  const mascP = sp(fl, 6, fps, SPRINGS.elastic);
  const mascScale = interpolate(mascP, [0, 1], [0.5, 1]);
  const mascOp = interpolate(mascP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const mascBreathe = 1 + Math.sin(fl * 0.08) * 0.03;

  // Faded globe (background callback to S1)
  const bgGlobeOp = interpolate(fl, [0, 20], [0, 0.15], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: BG_GRAD, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: exitOp,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — Ghost + faded globe bg (parallax 0.15x, blur 4px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
            <Ghost t="MINUIT" f={fl} s="g3i11" fs={300} x={100} y={200} r={-2}
              c="rgba(200,168,50,0.12)" fontFamily={inter} />
            {/* Faded globe background (callback to S1) */}
            <div style={{
              position: "absolute",
              left: (W + 240) / 2 - 350, top: 300,
              width: 700, height: 700, borderRadius: "50%",
              background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0)`,
              opacity: bgGlobeOp, filter: "blur(8px)",
            }} />
          </div>

          {/* Z1 — Dashed circle accent (parallax 0.3x, blur 1.5px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
            <svg width={W + 240} height={H + 240} style={{ position: "absolute", inset: 0 }}>
              <circle cx={(W + 240) / 2} cy={750}
                r={220} fill="none" stroke={GOLD} strokeWidth={2}
                strokeDasharray="14 10" strokeOpacity={0.3}
                style={{ transform: `rotate(${fl * 0.4}deg)`, transformOrigin: `${(W + 240) / 2}px 750px` }} />
            </svg>
          </div>

          {/* Z2 — Visuals (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
            <Dots f={fl} n={20} c={GLOW} sp={0.25} sd="d3i11" />

            {/* Mascot — bottom-left */}
            <div style={{
              position: "absolute", left: 180, top: 1200,
              transform: `scale(${mascScale * mascBreathe})`, opacity: mascOp,
            }}>
              {/* Head */}
              <div style={{
                width: 180, height: 180, borderRadius: "50%",
                background: "radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)",
                boxShadow: `0 0 40px rgba(64,176,255,0.3)`,
                position: "relative",
              }}>
                {/* Eyes */}
                <div style={{
                  position: "absolute", left: 55, top: 72,
                  width: 10, height: 10, borderRadius: "50%",
                  background: TX,
                }} />
                <div style={{
                  position: "absolute", left: 115, top: 72,
                  width: 10, height: 10, borderRadius: "50%",
                  background: TX,
                }} />
                {/* Smile */}
                <svg width={60} height={30} style={{ position: "absolute", left: 60, top: 100 }}>
                  <path d="M5 5 Q30 25 55 5" fill="none" stroke={TX} strokeWidth={2} strokeLinecap="round" />
                </svg>
              </div>
              {/* Body */}
              <div style={{
                width: 120, height: 160, borderRadius: "60px 60px 30px 30px",
                background: "radial-gradient(circle at 50% 30%, #1a3060, #0a1530)",
                marginTop: -20, marginLeft: 30,
                boxShadow: `0 0 20px rgba(64,176,255,0.15)`,
              }} />
            </div>

            {/* Light rain lower zone */}
            <LightRain frame={fl} n={12} />
          </div>

          {/* Z3 — Text (no parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Setup text top */}
            <FlexWords
              words={[
                { text: "Ton" }, { text: "corps" },
                { text: "croit", em: true },
                { text: "qu'il" }, { text: "fait" }, { text: "jour", em: true },
              ]}
              frame={fl} delay={2}
              x={ML + 120} y={MT + 40} maxW={W + 240 - ML - MR - 120}
              align="center"
            />

            {/* HERO ACCENT "MINUIT" — center screen, gold */}
            <div style={{
              position: "absolute", top: 700, left: ML, right: MR, textAlign: "center",
            }}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontSize: 120, fontFamily: inter, fontWeight: 900,
                  color: acFlash < 1 ? TX : GOLD,
                  textShadow: acGlow,
                }}>MINUIT</span>
              </div>
            </div>

            {/* Sub-text below accent */}
            <FlexWords
              words={[
                { text: "ton" }, { text: "horloge", em: true },
                { text: "est" }, { text: "trompée", em: true, gold: true },
              ]}
              frame={fl} delay={18}
              x={ML + 60} y={950} maxW={W + 240 - ML - MR - 60}
              align="center" ns={38} es={56}
            />

            {/* Decorative lower separator */}
            <div style={{
              position: "absolute", top: 1120, left: (W + 240) / 2 - 80, width: 160,
              height: 2, background: `linear-gradient(to right, transparent, ${GOLD}60, transparent)`,
              opacity: interpolate(fl, [25, 35], [0, 0.6], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }} />

            {/* Bottom decorative label */}
            <div style={{
              position: "absolute", bottom: MB, left: ML, right: MR,
              textAlign: "center", opacity: interpolate(fl, [30, 40], [0, 0.4], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <span style={{
                fontSize: 11, fontFamily: inter, fontWeight: 300,
                color: TX_MUTED, letterSpacing: "0.15em", textTransform: "uppercase",
              }}>MELATONIN SUPPRESSION — CIRCADIAN RESET</span>
            </div>
          </div>

          {/* Z4 — Bokeh (parallax -0.3x, blur 3px) */}
          <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
            <Bokeh f={fl} n={10} c={GLOW} sd="bk3i11" />
          </div>

        </div>
      </div>

      <EdgeBlur intensity={35} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════
export const CryptoNarratorIter11: React.FC = () => {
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
