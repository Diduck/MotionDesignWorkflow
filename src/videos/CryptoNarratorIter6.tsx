/**
 * CryptoNarratorIter6 — "Les algorithmes de recommandation... cage dorée"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 6/10 — algo/cage/filtre bulle
 *
 * SAFE MARGINS: left≥120px, right≥120px, top≥200px, bottom≥200px
 * All text uses flex layout (no position absolute overlap)
 * Frame 0 bright element (globe glow)
 * Visual anchor in every scene
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GOLD = "#c8a832";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";
const RED_ACCENT = "#e05040";
const GREEN = "#40c080";
const SIL_FILL = "#1a2a50";

const FPS = 24;
const W = 1080;
const H = 1920;

// Safe margins (10% min)
const ML = 120; // margin left
const MR = 120; // margin right
const MT = 200; // margin top
const MB = 200; // margin bottom

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni6-lr",
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`${seed}x${i}`) * W;
      const h = 100 + random(`${seed}h${i}`) * 300;
      const speed = 100 + random(`${seed}s${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`${seed}y${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`${seed}o${i}`) * 0.09;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ─── GLOBE ──────────────────────────────────────────────────────────────────
const Globe: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const rotY = frame * 0.5;
  const driftY = Math.sin(frame * 0.03) * 5;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0 60%, #0a2050 100%)`,
      boxShadow: `0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`,
      position: "relative", transform: `translateY(${driftY}px)`, overflow: "hidden",
    }}>
      <svg viewBox="0 0 400 400" width={size} height={size} style={{
        position: "absolute", inset: 0, transform: `rotateY(${rotY}deg)`, opacity: 0.5,
      }}>
        <path d="M200 60 Q230 100 220 140 Q250 170 235 210 Q260 240 240 280 Q230 310 210 330 Q195 310 190 270 Q175 240 185 200 Q170 160 180 120 Z"
          fill="none" stroke={TX} strokeWidth="2" opacity="0.6" />
      </svg>
      <div style={{
        position: "absolute", top: "15%", left: "25%",
        width: "30%", height: "20%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
      }} />
    </div>
  );
};

// ─── MASCOT ─────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.2, transform: `scale(${breathe})` }}>
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      <div style={{
        position: "absolute", top: 0, left: (size - headSize) / 2,
        width: headSize, height: headSize, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
        boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
      }}>
        <div style={{ position: "absolute", top: "42%", left: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <div style={{ position: "absolute", top: "42%", right: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <svg style={{ position: "absolute", top: "58%", left: "38%", width: "24%", height: "12%" }} viewBox="0 0 20 8">
          <path d="M2 4 Q10 0, 18 4" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── CAGE BARS (golden vertical bars descending) ────────────────────────────
const CageBars: React.FC<{ frame: number; delay: number; count: number }> = ({
  frame, delay, count,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const barP = sp(frame, delay + i * 2, FPS, SPRINGS.snappy);
      const x = ML + 60 + i * ((W - ML - MR) / (count - 1));
      const barH = interpolate(barP, [0, 1], [0, H]);
      return (
        <div key={i} style={{
          position: "absolute", left: x + 60, top: 60,
          width: 4, height: barH, borderRadius: 2,
          background: `linear-gradient(to bottom, ${GOLD}80, ${GOLD}20, transparent)`,
          opacity: 0.4,
        }} />
      );
    })}
  </>
);

// ─── GOLDEN BIRDCAGE SVG ────────────────────────────────────────────────────
const GoldenCage: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const pulse = 0.4 + Math.sin(frame * 0.06) * 0.05;
  return (
    <svg viewBox="0 0 400 500" width={size} height={size * 1.25}>
      <defs>
        <filter id="cni6-cage-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={GOLD} floodOpacity="0.3" />
        </filter>
      </defs>
      {/* Top dome */}
      <ellipse cx="200" cy="100" rx="150" ry="80" fill="none" stroke={GOLD} strokeWidth="3" opacity={pulse} filter="url(#cni6-cage-glow)" />
      {/* Top knob */}
      <circle cx="200" cy="30" r="15" fill={GOLD} opacity={pulse * 0.8} />
      <line x1="200" y1="45" x2="200" y2="100" stroke={GOLD} strokeWidth="3" opacity={pulse} />
      {/* Vertical bars */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI;
        const x = 200 + Math.cos(angle) * 140;
        const topY = 100 + Math.sin(angle) * 20;
        return (
          <line key={i} x1={x} y1={topY} x2={x} y2={430}
            stroke={GOLD} strokeWidth="2.5" opacity={pulse * 0.7} />
        );
      })}
      {/* Bottom ring */}
      <ellipse cx="200" cy="430" rx="140" ry="30" fill="none" stroke={GOLD} strokeWidth="3" opacity={pulse} />
      {/* Horizontal rings */}
      <ellipse cx="200" cy="200" rx="148" ry="25" fill="none" stroke={GOLD} strokeWidth="1.5" opacity={pulse * 0.5} />
      <ellipse cx="200" cy="320" rx="145" ry="22" fill="none" stroke={GOLD} strokeWidth="1.5" opacity={pulse * 0.5} />
      {/* Base */}
      <ellipse cx="200" cy="460" rx="100" ry="15" fill="none" stroke={GOLD} strokeWidth="2" opacity={pulse * 0.6} />
    </svg>
  );
};

// ─── FLEX WORD ROW ──────────────────────────────────────────────────────────
const FlexWords: React.FC<{
  words: Array<{ text: string; emphasis?: boolean }>;
  frame: number; delay: number;
  x: number; y: number; maxW?: number; align?: "left" | "center" | "right";
}> = ({ words, frame, delay, x, y, maxW = W - ML - MR, align = "left" }) => (
  <div style={{
    position: "absolute", left: x, top: y, maxWidth: maxW,
    display: "flex", flexWrap: "wrap", gap: "4px 14px",
    justifyContent: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
  }}>
    {words.map((w, i) => {
      const wP = sp(frame, delay + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
      const colShift = interpolate(wP, [0.5, 1], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
      return (
        <span key={i} style={{
          fontFamily: inter, fontSize: w.emphasis ? 54 : 38,
          fontWeight: w.emphasis ? 700 : 300,
          color: w.emphasis ? TX : `rgb(${136 + colShift * 119},${153 + colShift * 102},${170 + colShift * 85})`,
          opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          transform: `scale(${interpolate(wP, [0, 1], [0.85, 1])})`,
          display: "inline-block", lineHeight: 1.3,
        }}>
          {w.text}
        </span>
      );
    })}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Globe + cage bars + "ALGORITHMES"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 84;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i6s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "ALGORITHMES" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur2 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="FILTER" f={fl} s="cni6g1" fs={240} x={-40} y={500}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni6-lr1" />
          {/* BRIGHT GLOW frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 800 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.3, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — Globe centered */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 250, top: 900 + 60,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.5, 0.8], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={500} />
        </div>

        {/* Z2 — Cage bars descending */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <CageBars frame={fl} delay={8} count={9} />
          {/* Dashed circle accent */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 160, top: 600 + 60,
            width: 320, height: 320,
          }} viewBox="0 0 320 320">
            <circle cx="160" cy="160" r="140" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.4}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (safe margins enforced) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word-by-word flex */}
          <FlexWords
            words={[
              { text: "Les" }, { text: "algorithmes", emphasis: true },
              { text: "te" }, { text: "montrent" },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* "ALGORITHMES" accent center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 500 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 68, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur2}px)`,
                display: "inline-block",
              }}>
                ALGORITHMES
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [18, 21], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third (safe margin bottom) */}
        <div style={{
          position: "absolute", left: 300 + 60, top: H - MB + 60 - 40,
          width: 480, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni6bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni6dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Split: "VEUX VOIR" vs "BESOIN"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80, END = 164;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i6s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "BESOIN" accent
  const accentP = sp(fl, 24, FPS, SPRINGS.elastic);
  const chromaI2 = interpolate(fl, [28, 32, 40], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 30;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 4 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="NEED" f={fl} s="cni6g2" fs={220} x={-30} y={550}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni6-lr2" />
          {/* Silhouette bg with halo */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 250 + 60,
            width: 400, height: 600,
          }}>
            <svg viewBox="0 0 400 600" width={400} height={600} opacity={0.1}>
              <ellipse cx="200" cy="100" rx="50" ry="60" fill={SIL_FILL} />
              <path d="M200 160 C150 160 100 180 85 210 L60 300 L55 400 L80 420 L100 350 L120 270 L150 230 L175 215 L200 208 L225 215 L250 230 L280 270 L300 350 L320 420 L345 400 L340 300 L315 210 C300 180 250 160 200 160Z"
                fill={SIL_FILL} />
            </svg>
            {/* Glow halo */}
            <div style={{
              position: "absolute", left: 100, top: 0,
              width: 200, height: 200, borderRadius: "50%",
              background: `radial-gradient(circle, ${GLOW}40, transparent 70%)`,
              opacity: 0.2, filter: "blur(20px)",
            }} />
          </div>
        </div>

        {/* Z1 — divider */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: W / 2 + 60, top: MT + 60,
            width: 2, height: H - MT - MB,
            background: `linear-gradient(to bottom, transparent, ${GLOW}30, transparent)`,
            opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 0.5]),
          }} />
        </div>

        {/* Z2 — Icons (check vs X) */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* LEFT — green circle (what you want) */}
          <div style={{
            position: "absolute", left: ML + 60 + 60, top: 650 + 60,
            width: 100, height: 100, borderRadius: "50%",
            background: `radial-gradient(circle, ${GOLD}30, ${GOLD}10)`,
            border: `3px solid ${GOLD}60`,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0.5, 1])})`,
          }}>
            <span style={{ fontSize: 40, color: GOLD }}>✓</span>
          </div>

          {/* RIGHT — red circle (what you need) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 80, top: 650 + 60,
            width: 100, height: 100, borderRadius: "50%",
            background: `radial-gradient(circle, ${RED_ACCENT}20, ${RED_ACCENT}08)`,
            border: `3px solid ${RED_ACCENT}50`,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `scale(${interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0.5, 1])})`,
          }}>
            <span style={{ fontSize: 40, color: RED_ACCENT }}>✕</span>
          </div>
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* LEFT: "ce que tu VEUX VOIR" */}
          <div style={{
            position: "absolute", left: ML + 60, top: MT + 60,
            width: W / 2 - ML - 40,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 30, fontWeight: 300,
              color: TX_MUTED, lineHeight: 1.4,
              opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}>
              ce que tu
            </div>
            <div style={{
              fontFamily: inter, fontSize: 52, fontWeight: 900,
              color: GOLD, lineHeight: 1.1, marginTop: 8,
              opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}>
              VEUX VOIR
            </div>
          </div>

          {/* RIGHT: "ce dont tu as BESOIN" */}
          <div style={{
            position: "absolute", left: W / 2 + 40 + 60, top: MT + 60,
            width: W / 2 - MR - 40,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 30, fontWeight: 300,
              color: TX_MUTED, lineHeight: 1.4,
              opacity: interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}>
              ce dont tu as
            </div>
            <div style={{ position: "relative", marginTop: 8 }}>
              <ChromaticAberration intensity={chromaI2}>
                <span style={{
                  fontFamily: inter, fontSize: 52, fontWeight: 900,
                  color: GREEN, lineHeight: 1.1,
                  textShadow: `0 0 40px ${GREEN}40`,
                  opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  display: "inline-block",
                }}>
                  BESOIN
                </span>
              </ChromaticAberration>
            </div>
          </div>

          {/* "Pas" strikethrough between */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 900 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 44, fontWeight: 700,
            color: RED_ACCENT, opacity: interpolate(sp(fl, 18, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.7], {
              extrapolateRight: "clamp",
            }),
          }}>
            ≠
          </div>
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: H - MB + 60 - 30,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          FILTER BUBBLE
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni6bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni6dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Golden birdcage + mascot inside + "CAGE DORÉE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i6s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Cage entrance
  const cageP = sp(fl, 3, FPS, SPRINGS.snappy);
  const cageScale = interpolate(cageP, [0, 1], [0.6, 1]);

  // "CAGE DORÉE" accent
  const accentP = sp(fl, 16, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur3 = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI3 = interpolate(fl, [20, 24, 32], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 22;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Mascot inside cage
  const mascotP = sp(fl, 8, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="GOLDEN" f={fl} s="cni6g3" fs={220} x={-30} y={500}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni6-lr3" />
        </div>

        {/* Z1 — Glow behind cage */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 550 + 60,
            width: 400, height: 500, borderRadius: "50%",
            background: `radial-gradient(ellipse, ${GOLD}25, transparent 70%)`,
            opacity: 0.2, filter: "blur(30px)",
          }} />
        </div>

        {/* Z2 — Birdcage + mascot */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Golden cage centered */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 500 + 60,
            transform: `scale(${cageScale})`,
            opacity: interpolate(cageP, [0, 0.2], [0.5, 1], { extrapolateRight: "clamp" }),
          }}>
            <GoldenCage frame={fl} size={400} />
          </div>

          {/* Mascot inside cage */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 70, top: 850 + 60,
            opacity: interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(mascotP, [0, 1], [0.5, 1])})`,
          }}>
            <Mascot frame={fl} size={140} />
          </div>

          {/* Dashed circle */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 220, top: 550 + 60,
            width: 440, height: 440,
          }} viewBox="0 0 440 440">
            <circle cx="220" cy="220" r="200" fill="none"
              stroke={GOLD} strokeWidth="2.5" strokeDasharray="14 9"
              opacity={0.4}
              style={{ transform: `rotate(${-fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "C'est une" intro */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: MT + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 34, fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            C'est une
          </div>

          {/* "CAGE DORÉE" accent */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 300 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 80, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur3}px)`,
                display: "inline-block",
              }}>
                CAGE DORÉE
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 20 && fl <= 23 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(200,168,50,${interpolate(fl, [20, 23], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          RECOMMENDATION ALGO
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni6bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni6dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter6: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.15, 0], {
        extrapolateRight: "clamp",
      })} color={GLOW} />
      <ScanLineFlash progress={interpolate(frame, [78, 84], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [158, 164], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
