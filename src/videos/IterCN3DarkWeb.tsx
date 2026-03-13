/**
 * IterCN3DarkWeb — "The dark web is 500 times larger than the surface web"
 * Template: crypto-narrator | Duration: 6s (144f @ 24fps)
 * Iteration 3: All CN1+CN2 fixes. NEW scene types: character→comparison-bars→black-breath+statement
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
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GLOW = "#40b0ff";
const GOLD = "#c8a832";
const TX = "#ffffff";
const TX_MUTED = "#8899aa";
const SURFACE = "#142040";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── MASCOT (CN1 fix: larger 350px) ─────────────────────────────────────────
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
        boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
      }} />
      <div style={{
        position: "absolute", top: 0, left: (size - headSize) / 2,
        width: headSize, height: headSize, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
        boxShadow: `0 0 60px rgba(64,176,255,0.3)`,
      }}>
        <div style={{ position: "absolute", top: "42%", left: "30%", width: 12, height: 12, borderRadius: "50%", backgroundColor: TX }} />
        <div style={{ position: "absolute", top: "42%", right: "30%", width: 12, height: 12, borderRadius: "50%", backgroundColor: TX }} />
        <svg style={{ position: "absolute", top: "60%", left: "36%", width: "28%", height: "14%" }} viewBox="0 0 20 8">
          <path d="M2 2 Q10 8, 18 2" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── COIN STACK ─────────────────────────────────────────────────────────────
const CoinStack: React.FC<{ x: number; y: number; height: number; frame: number; delay: number }> = ({ x, y, height, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const growH = interpolate(p, [0, 1], [0, height]);
  const coins = Math.floor(growH / 14);
  return (
    <div style={{ position: "absolute", left: x - 35, top: y - growH }}>
      {Array.from({ length: coins }, (_, i) => (
        <div key={i} style={{
          width: 70, height: 12, borderRadius: "50%",
          background: `linear-gradient(to bottom, #c8a832, #a08520)`,
          marginBottom: 2, boxShadow: i === 0 ? `0 -3px 10px rgba(200,168,50,0.3)` : undefined,
        }} />
      ))}
    </div>
  );
};

// ─── COMPARISON BAR ─────────────────────────────────────────────────────────
const CompBar: React.FC<{
  x: number; baseY: number; targetH: number; color: string;
  label: string; frame: number; delay: number;
}> = ({ x, baseY, targetH, color, label, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.heavy);
  const h = interpolate(p, [0, 1], [0, targetH]);
  const labelOp = interpolate(p, [0.5, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <div style={{
        position: "absolute", left: x, top: baseY - h, width: 140, height: h,
        borderRadius: "12px 12px 0 0",
        background: `linear-gradient(to top, #1a1a2a, ${color})`,
        boxShadow: `0 0 20px ${color}40`,
      }} />
      <div style={{
        position: "absolute", left: x, top: baseY - h - 40, width: 140,
        textAlign: "center", fontFamily: inter, fontSize: 24, fontWeight: 700,
        color, opacity: labelOp,
      }}>
        {label}
      </div>
    </>
  );
};

// ─── LIGHT RAIN ─────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number }> = ({ frame, count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`cn3-lrx${i}`) * 1080;
      const h = 100 + random(`cn3-lrh${i}`) * 300;
      const speed = 100 + random(`cn3-lrs${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`cn3-lry${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`cn3-lro${i}`) * 0.09;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ─── WORD BY WORD (all CN1+CN2 fixes) ───────────────────────────────────────
const WordByWord: React.FC<{
  words: string[]; emphasis: string[]; frame: number; delay: number; x: number; y: number;
}> = ({ words, emphasis, frame, delay, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, maxWidth: 800 }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 16px" }}>
      {words.map((word, i) => {
        const wDelay = delay + i * 6;
        const p = sp(frame, wDelay, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
        const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
        const sc = interpolate(p, [0, 1], [0.8, 1]);
        const isEm = emphasis.some(e => word.toLowerCase().includes(e.toLowerCase()));
        const colorShift = interpolate(frame, [wDelay + 12, wDelay + 24], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <span key={i} style={{
            fontFamily: inter, fontSize: isEm ? 62 : 40,
            fontWeight: isEm ? 700 : 300,
            color: isEm ? TX : `rgb(${136 + colorShift * 119}, ${153 + colorShift * 102}, ${170 + colorShift * 85})`,
            opacity: op, transform: `scale(${sc})`, display: "inline-block", lineHeight: 1.3,
          }}>
            {word}
          </span>
        );
      })}
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Character + Coin Stacks (NEW scene type vs CN1/CN2)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 56;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCam(frame, "cn3c1");

  // CN2 fix: mascot delay=1 (not 4)
  const mascotP = sp(fl, 1, FPS, SPRINGS.elastic);
  const mascotX = interpolate(mascotP, [0, 1], [250, 0]);
  const mascotOp = interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="WEB" f={fl} s="cn3g1" fs={350} x={-40} y={350} c="rgba(64,176,255,0.04)" fontFamily={inter} />
        <LightRain frame={fl} count={8} />
      </div>

      {/* Z1 — platform surface */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
        <div style={{
          position: "absolute", left: 60, top: 1000, width: 960, height: 500,
          borderRadius: "24px 24px 0 0",
          background: `linear-gradient(to bottom, #1a3060, ${SURFACE})`,
          opacity: interpolate(sp(fl, 0, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }} />
      </div>

      {/* Z2 — mascot (CN1 fix: 350px) + coin stacks */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
        <CoinStack x={220} y={1000} height={220} frame={fl} delay={4} />
        <CoinStack x={450} y={1000} height={300} frame={fl} delay={6} />
        <CoinStack x={680} y={1000} height={180} frame={fl} delay={8} />
        <div style={{
          position: "absolute", left: 540 - 175, top: 450,
          transform: `translateX(${mascotX}px)`, opacity: mascotOp,
        }}>
          <Mascot frame={fl} size={350} />
        </div>
      </div>

      {/* Z3 — text (CN2 fix: delay=4 after hero) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["The dark web", "is", "500 times", "larger"]}
          emphasis={["dark web", "500 times"]}
          frame={fl} delay={4} x={180} y={130}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={5} c={GLOW} sd="cn3bk1" />
        <Dots f={fl} n={8} c={GLOW} sd="cn3dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Comparison Bars (NEW scene type!)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 52, END = 100;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCam(frame, "cn3c2");

  // Slight upward pan as bars grow
  const panY = interpolate(fl, [6, 40], [0, -30], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY + panY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="500×" f={fl} s="cn3g2" fs={200} x={100} y={300} c="rgba(200,168,50,0.04)" fontFamily={inter} />
        <LightRain frame={fl} count={12} />
      </div>

      {/* Z2 — comparison bars */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
        {/* Surface web bar (small) */}
        <CompBar x={250} baseY={1400} targetH={120} color={GLOW} label="Surface" frame={fl} delay={2} />
        {/* Dark web bar (massive, overshoots) */}
        <CompBar x={620} baseY={1400} targetH={700} color={GOLD} label="Dark Web" frame={fl} delay={5} />

        {/* Labels below bars */}
        <div style={{
          position: "absolute", left: 250, top: 1420, width: 140, textAlign: "center",
          fontFamily: inter, fontSize: 18, fontWeight: 300, color: TX_MUTED,
          opacity: interpolate(fl, [12, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          4.5 billion pages
        </div>
        <div style={{
          position: "absolute", left: 620, top: 1420, width: 140, textAlign: "center",
          fontFamily: inter, fontSize: 18, fontWeight: 300, color: TX_MUTED,
          opacity: interpolate(fl, [15, 21], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          ???
        </div>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["than the", "surface", "web"]}
          emphasis={["surface"]}
          frame={fl} delay={4} x={180} y={140}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="cn3bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Black Breath + Bold Statement
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Black breath: first 12 frames are pure black fade-in
  const blackOp = interpolate(fl, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const openP = sp(Math.max(0, fl - 10), 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const cam = useCam(frame, "cn3c3");
  const subtleZoom = interpolate(fl, [12, END - START], [1, 1.015], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const lines = ["What lurks", "beneath", "the surface?"];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${subtleZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — atmospheric (CN1 fix: ALWAYS have bg density) */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="HIDDEN" f={Math.max(0, fl - 12)} s="cn3g3" fs={300} x={-40} y={350} c="rgba(64,176,255,0.04)" fontFamily={inter} />
        <LightRain frame={fl} count={6} />
        {/* Deep blue glow */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 500, width: 600, height: 600,
          borderRadius: "50%", background: `radial-gradient(circle, ${GLOW}, transparent 65%)`,
          opacity: Math.max(0, 0.12 - blackOp * 0.12) + Math.sin(frame * 0.04) * 0.04,
          filter: "blur(60px)",
        }} />
      </div>

      {/* Z3 — statement text (appears after black breath) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {lines.map((line, i) => {
          const lineP = sp(Math.max(0, fl - 14), 3 + i * 5, FPS, SPRINGS.snappy);
          const lineOp = interpolate(lineP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const lineY = interpolate(lineP, [0, 1], [15, 0]);
          const isAccent = i === 2;

          return (
            <div key={i} style={{
              position: "absolute", left: 180, top: 700 + i * 100,
              fontFamily: inter, fontSize: isAccent ? 88 : 68,
              fontWeight: 900, color: isAccent ? GOLD : TX,
              opacity: lineOp, transform: `translateY(${lineY}px)`,
              lineHeight: 1.15, letterSpacing: "-0.02em",
            }}>
              {isAccent ? (
                <ChromaticAberration intensity={interpolate(Math.max(0, fl - 14), [13, 17, 26], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  <span>{line}</span>
                </ChromaticAberration>
              ) : line}
            </div>
          );
        })}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Dots f={fl} n={5} c={GLOW} sd="cn3dt3" />
      </div>

      {/* Black breath overlay */}
      <div style={{
        position: "absolute", inset: 0, backgroundColor: BG,
        opacity: blackOp, pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterCN3DarkWeb: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 45], [0, 0.15, 0], { extrapolateRight: "clamp" })} color={GLOW} />
      <ScanLineFlash progress={interpolate(frame, [50, 56], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
