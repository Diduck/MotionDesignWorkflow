/**
 * IterCN2OceanGold — "The ocean holds $771 trillion in gold — but no one can reach it"
 * Template: crypto-narrator | Duration: 6s (144f @ 24fps)
 * Iteration 2: Applies CN1 workflow fixes (blur max 6px, hero sizes, emphasis ratio, statement density)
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
import { sp, SPRINGS, CounterRoll } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GLOW = "#40b0ff";
const GOLD = "#c8a832";
const TX = "#ffffff";
const TX_MUTED = "#8899aa";
const SIL_FILL = "#1a2a50"; // CN1 fix: brighter fill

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

// ─── SILHOUETTE (deep-sea explorer) ─────────────────────────────────────────
const Silhouette: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => {
  const eyeGlow = 0.6 + Math.sin(frame * 0.08) * 0.2;
  const edgeGlow = 0.35 + Math.sin(frame * 0.06) * 0.05;

  return (
    <div style={{ width: w, height: h, position: "relative" }}>
      <svg viewBox="0 0 520 950" width={w} height={h}>
        <defs>
          <radialGradient id="cn2-aura" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor={GLOW} stopOpacity={edgeGlow} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <filter id="cn2-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.4" />
            <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.15" />
          </filter>
          <filter id="cn2-eye"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <ellipse cx="260" cy="300" rx="260" ry="350" fill="url(#cn2-aura)" />
        {/* Head — helmet-like dome */}
        <ellipse cx="260" cy="110" rx="55" ry="60" fill={SIL_FILL} />
        <path d="M205 95 L315 95 L310 70 L210 70 Z" fill={SIL_FILL} />
        {/* Visor slit eyes */}
        <ellipse cx="240" cy="105" rx="14" ry="5" fill={TX} opacity={eyeGlow} filter="url(#cn2-eye)" />
        <ellipse cx="280" cy="105" rx="14" ry="5" fill={TX} opacity={eyeGlow} filter="url(#cn2-eye)" />
        {/* Broad shoulders + body */}
        <path
          d="M260 155 C200 155, 120 180, 95 220 L65 330 L50 440 L75 470 L100 400 L115 330
           L140 250 L165 225 L200 210 L235 200 L260 195
           L285 200 L320 210 L355 225 L380 250 L405 330 L420 400 L445 470 L470 440 L455 330
           L425 220 C400 180, 320 155, 260 155Z"
          fill={SIL_FILL}
        />
        {/* Lower body — legs apart */}
        <path
          d="M115 330 L95 560 L80 720 L110 760 L145 770 L170 700 L185 560 L200 480
           L260 490
           L320 480 L335 560 L350 700 L375 770 L410 760 L440 720 L425 560 L405 330"
          fill={SIL_FILL}
        />
        {/* Suit collar V */}
        <path d="M230 200 L260 250 L290 200" fill="none" stroke="#2a3a5a" strokeWidth="2.5" />
        {/* Edge glow */}
        <path
          d="M260 155 C200 155, 120 180, 95 220 L65 330 L50 440 L75 470 L100 400 L115 330 L140 250 L165 225 L200 210 L235 200 L260 195 L285 200 L320 210 L355 225 L380 250 L405 330 L420 400 L445 470 L470 440 L455 330 L425 220 C400 180, 320 155, 260 155Z"
          fill="none" stroke={GLOW} strokeWidth="2" opacity={0.5} filter="url(#cn2-glow)"
        />
      </svg>
    </div>
  );
};

// ─── OCEAN SPHERE (water caustics instead of continents) ────────────────────
const OceanSphere: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const driftY = Math.sin(frame * 0.03) * 6;
  const causticPhase = frame * 0.02;

  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 38% 35%, #40c8ff, #1060a0 55%, #0a2050 100%)`,
      boxShadow: `0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`,
      position: "relative", transform: `translateY(${driftY}px)`, overflow: "hidden",
    }}>
      {/* Water caustic lines */}
      <svg viewBox="0 0 400 400" width={size} height={size} style={{ position: "absolute", inset: 0, opacity: 0.4 }}>
        {Array.from({ length: 8 }, (_, i) => {
          const yBase = 50 + i * 40;
          const wave = Math.sin(causticPhase + i * 0.8) * 20;
          return (
            <path
              key={i}
              d={`M${30 + wave} ${yBase} Q${100 + wave * 1.5} ${yBase - 15}, ${200 + wave} ${yBase + 10} Q${300 - wave} ${yBase + 25}, ${370 + wave * 0.5} ${yBase}`}
              fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
            />
          );
        })}
      </svg>
      {/* Specular highlight */}
      <div style={{
        position: "absolute", top: "12%", left: "22%", width: "35%", height: "22%",
        borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.2), transparent)",
      }} />
      {/* Gold particles inside sphere */}
      {Array.from({ length: 12 }, (_, i) => {
        const px = 30 + random(`cn2gp-x${i}`) * 340;
        const py = 30 + random(`cn2gp-y${i}`) * 340;
        const sz = 2 + random(`cn2gp-s${i}`) * 3;
        const drift = noise2D(`cn2gp${i}`, frame * 0.01, i * 0.3) * 8;
        return (
          <div key={i} style={{
            position: "absolute", left: px + drift, top: py + drift * 0.5,
            width: sz, height: sz, borderRadius: "50%",
            backgroundColor: GOLD, opacity: 0.3 + random(`cn2gp-o${i}`) * 0.3,
          }} />
        );
      })}
    </div>
  );
};

// ─── CHART CARD ─────────────────────────────────────────────────────────────
const ChartCard: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.6, 1]);
  const rotX = interpolate(p, [0, 1], [15, 0]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const traceP = interpolate(frame, [delay + 8, delay + 48], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const floatY = Math.sin(frame * 0.04) * 4;

  return (
    <div style={{
      width: 840, height: 520, borderRadius: 24,
      background: `linear-gradient(135deg, #1a2a50, #2080c0)`,
      transform: `perspective(1000px) rotateX(${rotX}deg) scale(${scale}) translateY(${floatY}px)`,
      opacity: op,
      boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(64,176,255,0.15)`,
      padding: 40, position: "relative", overflow: "hidden",
    }}>
      {/* Gold concentration curve */}
      <svg width={760} height={380} viewBox="0 0 760 380">
        <defs>
          <linearGradient id="cn2-curveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GOLD} stopOpacity="0.3" />
            <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M20 350 C80 340, 150 320, 250 260 C350 190, 450 100, 550 50 L700 20"
          fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round"
          strokeDasharray={1200} strokeDashoffset={1200 * (1 - traceP)}
        />
        <path
          d="M20 350 C80 340, 150 320, 250 260 C350 190, 450 100, 550 50 L700 20 L760 20 L760 380 L0 380 Z"
          fill="url(#cn2-curveGrad)" opacity={traceP * 0.3}
        />
      </svg>
      {/* Label */}
      <div style={{
        position: "absolute", bottom: 30, left: 40, fontFamily: inter, fontSize: 22,
        fontWeight: 300, color: TX_MUTED, opacity: traceP,
      }}>
        Gold concentration (parts per trillion)
      </div>
      {/* Reflection */}
      <div style={{
        position: "absolute", bottom: -230, left: 0, right: 0, height: 200,
        background: `linear-gradient(135deg, #1a2a50, #2080c0)`, borderRadius: 24,
        transform: "scaleY(-1)", opacity: 0.15,
        maskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)",
      }} />
    </div>
  );
};

// ─── LIGHT RAIN ─────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number }> = ({ frame, count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`cn2-lrx${i}`) * 1080;
      const h = 100 + random(`cn2-lrh${i}`) * 300;
      const speed = 100 + random(`cn2-lrs${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`cn2-lry${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`cn2-lro${i}`) * 0.09;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ─── WORD BY WORD (CN1 fix: emphasis 1.5x, gray persists 12f) ──────────────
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
        // CN1 fix: gray persists longer (12f = 0.5s shift)
        const colorShift = interpolate(frame, [wDelay + 12, wDelay + 24], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <span key={i} style={{
            fontFamily: inter,
            fontSize: isEm ? 62 : 40, // CN1 fix: 1.55x ratio (was 1.3x)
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
//  SCENE 1 — Mystery Opener (silhouette + ocean sphere)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 56;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [6, 0], { extrapolateRight: "clamp" }); // CN1 fix: max 6px
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [35, 0]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.97]);

  const cam = useCam(frame, "cn2c1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const silP = sp(fl, 3, FPS, SPRINGS.heavy);
  const silOp = interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const silScale = interpolate(silP, [0, 1], [0.92, 1]);

  const sphereP = sp(fl, 2, FPS, SPRINGS.heavy);
  const sphereOp = interpolate(sphereP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const sphereScale = interpolate(sphereP, [0, 1], [0.85, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * pushZoom * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="OCEAN" f={fl} s="cn2g1" fs={320} x={-50} y={420} c="rgba(64,176,255,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={8} />
      </div>

      {/* Z1 — ocean sphere */}
      <div style={{
        position: "absolute", left: 540 - 325, top: 1000, // CN1 fix: sphere size 650px
        transform: pxZ(1, cam, `scale(${sphereScale})`), opacity: sphereOp,
      }}>
        <OceanSphere frame={fl} size={650} />
      </div>

      {/* Z2 — silhouette (CN1 fix: 520×950 = 49% frame height) */}
      <div style={{
        position: "absolute", left: 540 - 260, top: 250,
        transform: pxZ(2, cam, `scale(${silScale})`), opacity: silOp,
      }}>
        <Silhouette frame={fl} w={520} h={950} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["The ocean", "holds", "$771 trillion", "in gold"]}
          emphasis={["$771 trillion", "gold"]}
          frame={fl} delay={6} x={180} y={130}
        />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={5} c={GLOW} sd="cn2bk1" />
        <Dots f={fl} n={10} c={GLOW} sd="cn2dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Chart Card (gold concentration data)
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

  const cam = useCam(frame, "cn2c2");

  // Thread: ocean sphere glow in bg
  const bgGlowOp = interpolate(fl, [0, 8], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="GOLD" f={fl} s="cn2g2" fs={250} x={-20} y={480} c="rgba(200,168,50,0.03)" fontFamily={inter} />
        <LightRain frame={fl} count={6} />
        {/* Thread: sphere glow */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1200, width: 400, height: 400,
          borderRadius: "50%", background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
          opacity: bgGlowOp, filter: "blur(50px)",
        }} />
      </div>

      {/* Z2 — chart card (CN1 fix: 840px wide = 78% frame width) */}
      <div style={{
        position: "absolute", left: 120, top: 420,
        transform: pxZ(2, cam),
      }}>
        <ChartCard frame={fl} delay={3} />
      </div>

      {/* Z3 — text + counter */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WordByWord
          words={["but", "no one", "can", "reach it"]}
          emphasis={["no one", "reach"]}
          frame={fl} delay={4} x={180} y={140}
        />
        {/* Price counter */}
        <div style={{ position: "absolute", left: 180, top: 260 }}>
          <CounterRoll
            from={0} to={771} delay={10} duration={36}
            fontSize={76} fontWeight={900} fontFamily={inter}
            color={GOLD} prefix="$" suffix=" trillion"
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Bokeh f={fl} n={4} c={GLOW} sd="cn2bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Bold Statement (CN1 fix: atmospheric density)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, SPRINGS.heavy);
  const openBlur = interpolate(openP, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  const cam = useCam(frame, "cn2c3");
  const subtleZoom = interpolate(fl, [0, END - START], [1, 1.015], { extrapolateRight: "clamp" });

  const lines = ["Hidden", "in plain", "sight."];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * subtleZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — CN1 fix: statement scene MUST have atmospheric density */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
        <Ghost t="DEPTH" f={fl} s="cn2g3" fs={280} x={-30} y={380} c="rgba(64,176,255,0.04)" fontFamily={inter} />
        <LightRain frame={fl} count={8} />
        {/* Thread: ocean glow pulse */}
        <div style={{
          position: "absolute", left: 540 - 280, top: 550, width: 560, height: 560,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${GLOW}, transparent 65%)`,
          opacity: 0.1 + Math.sin(frame * 0.04) * 0.05,
          filter: "blur(60px)",
        }} />
        {/* Secondary: gold dust ambient */}
        <div style={{
          position: "absolute", left: 540 - 150, top: 750, width: 300, height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${GOLD}, transparent 70%)`,
          opacity: 0.06 + Math.sin(frame * 0.06) * 0.02,
          filter: "blur(40px)",
        }} />
      </div>

      {/* Z3 — statement text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {lines.map((line, i) => {
          const lineP = sp(fl, 3 + i * 5, FPS, SPRINGS.snappy);
          const lineOp = interpolate(lineP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const lineY = interpolate(lineP, [0, 1], [15, 0]);
          const isAccent = i === 2; // "sight."

          return (
            <div key={i} style={{
              position: "absolute", left: 180, top: 700 + i * 100,
              fontFamily: inter, fontSize: isAccent ? 88 : 68,
              fontWeight: 900, color: isAccent ? GOLD : TX,
              opacity: lineOp, transform: `translateY(${lineY}px)`,
              lineHeight: 1.15, letterSpacing: "-0.02em",
            }}>
              {isAccent ? (
                <ChromaticAberration intensity={interpolate(fl, [13, 17, 26], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  <span>{line}</span>
                </ChromaticAberration>
              ) : line}
            </div>
          );
        })}
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
        <Dots f={fl} n={8} c={GLOW} sd="cn2dt3" />
        <Bokeh f={fl} n={3} c={GLOW} sd="cn2bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterCN2OceanGold: React.FC = () => {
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
