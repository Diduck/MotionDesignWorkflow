/**
 * CryptoNarratorIter3 — "Un client satisfait en parle à trois personnes"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 3/5 — réseau/propagation/amplification
 *
 * Fixes from iter2:
 * - Frame 0 BRIGHT element (globe glow visible immediately)
 * - Mid-frame gap filler (connecting lines, particles)
 * - Larger visual elements (30%+ frame height)
 * - Silhouette bg with glow halo
 *
 * Scene 1: Network diagram — happy mascot → 3 connected nodes
 * Scene 2: Full-bleed stat — giant "11" with exploding angry nodes
 * Scene 3: Diagonal split — asymmetry concept, text overlapping split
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
import { sp, SPRINGS, CounterRoll } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GOLD = "#c8a832";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";
const RED_ACCENT = "#e05040";
const SIL_FILL = "#1a2a50";

const FPS = 24;
const W = 1080;
const H = 1920;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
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

// ─── LIGHT RAIN ─────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni3-lr",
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

// ─── MASCOT (happy vs angry) ────────────────────────────────────────────────
const MascotFace: React.FC<{
  frame: number; size: number; mood: "happy" | "angry";
}> = ({ frame, size, mood }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.7;
  const eyeColor = mood === "happy" ? TX : RED_ACCENT;
  const glowColor = mood === "happy" ? GLOW : RED_ACCENT;

  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 40% 35%, #050a15 40%, ${mood === "happy" ? "#2060a0" : "#602020"} 100%)`,
      boxShadow: `0 0 50px ${glowColor}40`,
      transform: `scale(${breathe})`,
      position: "relative",
    }}>
      {/* Eyes */}
      <div style={{
        position: "absolute", top: "38%", left: "28%",
        width: headSize * 0.08, height: headSize * 0.08,
        borderRadius: "50%", backgroundColor: eyeColor,
      }} />
      <div style={{
        position: "absolute", top: "38%", right: "28%",
        width: headSize * 0.08, height: headSize * 0.08,
        borderRadius: "50%", backgroundColor: eyeColor,
      }} />
      {/* Mouth */}
      <svg style={{
        position: "absolute", top: "55%", left: "30%",
        width: "40%", height: "20%",
      }} viewBox="0 0 20 10">
        {mood === "happy" ? (
          <path d="M2 3 Q10 10, 18 3" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        ) : (
          <path d="M2 8 Q10 2, 18 8" fill="none" stroke={RED_ACCENT} strokeWidth="1.5" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

// ─── NETWORK NODE ───────────────────────────────────────────────────────────
const NetworkNode: React.FC<{
  x: number; y: number; size: number; color: string;
  frame: number; delay: number; label?: string;
}> = ({ x, y, size, color, frame, delay, label }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const sc = interpolate(p, [0, 1], [0, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2,
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 40% 35%, ${color}40, ${color})`,
      boxShadow: `0 0 20px ${color}40`,
      transform: `scale(${sc})`, opacity: op,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {label && (
        <span style={{
          fontFamily: inter, fontSize: size * 0.3, fontWeight: 700,
          color: TX, opacity: 0.8,
        }}>
          {label}
        </span>
      )}
    </div>
  );
};

// ─── CONNECTOR LINE ─────────────────────────────────────────────────────────
const ConnectorLine: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  color: string; frame: number; delay: number;
}> = ({ x1, y1, x2, y2, color, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const drawLen = interpolate(p, [0, 1], [0, len]);

  return (
    <div style={{
      position: "absolute", left: x1, top: y1,
      width: drawLen, height: 2, borderRadius: 1,
      background: color, opacity: 0.5,
      transform: `rotate(${angle}deg)`,
      transformOrigin: "0 50%",
    }} />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Happy Client → 3 People (network diagram)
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

  const cam = useCamera(frame, "i3s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], {
    extrapolateRight: "clamp",
  });

  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Network center
  const cx = 540 + 60;
  const cy = 700 + 60;

  // 3 target positions (triangle)
  const targets = [
    { x: cx - 250, y: cy - 220 },
    { x: cx + 280, y: cy - 100 },
    { x: cx - 100, y: cy + 280 },
  ];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="SHARE" f={fl} s="cni3g1" fs={240} x={-40} y={500}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni3-lr1" />
          {/* BRIGHT GLOW — visible frame 0 (fix from iter2) */}
          <div style={{
            position: "absolute", left: cx - 200, top: cy - 200,
            width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}60, transparent 70%)`,
            opacity: 0.25, filter: "blur(30px)",
          }} />
        </div>

        {/* Z1 — grid */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam), opacity: 0.05 }}>
          <svg width={W + 240} height={H + 240}>
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 150} x2={W + 240} y2={i * 150}
                stroke={GLOW} strokeWidth={0.5} />
            ))}
          </svg>
        </div>

        {/* Z2 — Network diagram */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Connector lines */}
          {targets.map((t, i) => (
            <ConnectorLine key={i}
              x1={cx} y1={cy} x2={t.x} y2={t.y}
              color={GLOW} frame={fl} delay={12 + i * 4}
            />
          ))}

          {/* Center mascot (happy) */}
          <div style={{
            position: "absolute", left: cx - 60, top: cy - 60,
            transform: `scale(${interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 1], [0.5, 1])})`,
            opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.6, 1], { extrapolateRight: "clamp" }),
          }}>
            <MascotFace frame={fl} size={120} mood="happy" />
          </div>

          {/* 3 target nodes */}
          {targets.map((t, i) => (
            <NetworkNode key={i}
              x={t.x} y={t.y} size={60}
              color={GLOW} frame={fl} delay={16 + i * 4}
              label={`${i + 1}`}
            />
          ))}

          {/* Dashed accent circle */}
          <svg style={{
            position: "absolute", left: cx - 200, top: cy - 200,
            width: 400, height: 400,
          }} viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="180" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.4}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text LEFT-ALIGNED (varied position) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word-by-word */}
          {["Un", "client", "satisfait", "→", "trois"].map((word, i) => {
            const wP = sp(fl, 4 + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
            const isEm = ["satisfait", "trois"].includes(word);
            const colShift = interpolate(wP, [0.5, 1], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            return (
              <span key={i} style={{
                position: "absolute", left: 180 + 60 + i * (isEm ? 0 : 0), top: 180 + 60 + Math.floor(i / 3) * 60,
                fontFamily: inter, fontSize: isEm ? 56 : 40,
                fontWeight: isEm ? 700 : 300,
                color: isEm ? TX : `rgb(${136 + colShift * 119}, ${153 + colShift * 102}, ${170 + colShift * 85})`,
                opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${interpolate(wP, [0, 1], [0.8, 1])})`,
                display: "inline-block",
              }}>
                {word}{" "}
              </span>
            );
          })}

          {/* Counter "3" accent */}
          <div style={{
            position: "absolute", right: 150 + 60, top: 160 + 60,
          }}>
            <CounterRoll
              from={0} to={3} delay={20} duration={18}
              fontSize={100} fontWeight={900} fontFamily={inter}
              color={GOLD}
              style={{ textShadow: `0 0 60px ${GOLD}50` }}
            />
          </div>
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 200 + 60, top: 1500 + 60,
          width: 680, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni3bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni3dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Angry Client → 11 People (full-bleed stat)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80, END = 164;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i3s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on "11" counter impact
  const shakeF = 18;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 4 * skD : 0;

  // Chroma on "11"
  const chromaI = interpolate(fl, [16, 20, 28], [0, 1.8, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Exploding nodes — 11 circles expanding outward
  const cx = W / 2 + 60;
  const cy = H / 2 + 60 - 100;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="ANGRY" f={fl} s="cni3g2" fs={280} x={-50} y={600}
            c="rgba(224,80,64,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni3-lr2" />
          {/* Red warning glow */}
          <div style={{
            position: "absolute", left: cx - 300, top: cy - 200,
            width: 600, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, ${RED_ACCENT}30, transparent 70%)`,
            opacity: 0.15 + Math.sin(frame * 0.08) * 0.05,
            filter: "blur(40px)",
          }} />
        </div>

        {/* Z1 — Silhouette bg with glow halo (fix from iter2) */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <svg viewBox="0 0 450 600" width={500} height={700} style={{
            position: "absolute", left: cx - 250, top: 200,
            opacity: 0.12,
          }}>
            <defs>
              <radialGradient id="cni3-silhalo" cx="50%" cy="30%" r="50%">
                <stop offset="0%" stopColor={RED_ACCENT} stopOpacity={0.3} />
                <stop offset="100%" stopColor="transparent" stopOpacity={0} />
              </radialGradient>
            </defs>
            <ellipse cx="225" cy="250" rx="220" ry="280" fill="url(#cni3-silhalo)" />
            <path d="M225 140 C175 140 110 165 90 200 L65 300 L50 400 L75 440 L95 370 L110 290 L135 230 L160 208 L185 195 L210 185 L225 182 L240 185 L265 195 L290 208 L315 230 L340 290 L355 370 L375 440 L400 400 L385 300 L360 200 C340 165 275 140 225 140Z"
              fill={SIL_FILL} />
            <ellipse cx="225" cy="90" rx="45" ry="52" fill={SIL_FILL} />
          </svg>
        </div>

        {/* Z2 — Exploding nodes */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {Array.from({ length: 11 }, (_, i) => {
            const angle = (i / 11) * Math.PI * 2 + Math.PI / 6;
            const dist = 200 + random(`en-d${i}`) * 180;
            const nodeP = sp(fl, 10 + i * 2, FPS, SPRINGS.elastic);
            const nx = cx + Math.cos(angle) * dist * nodeP;
            const ny = cy + Math.sin(angle) * dist * nodeP;
            const sz = 25 + random(`en-s${i}`) * 20;
            return (
              <div key={i} style={{
                position: "absolute", left: nx - sz / 2, top: ny - sz / 2,
                width: sz, height: sz, borderRadius: "50%",
                background: `radial-gradient(circle, ${RED_ACCENT}80, ${RED_ACCENT})`,
                boxShadow: `0 0 15px ${RED_ACCENT}40`,
                transform: `scale(${nodeP})`,
                opacity: interpolate(nodeP, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }),
              }} />
            );
          })}

          {/* Center angry mascot */}
          <div style={{
            position: "absolute", left: cx - 50, top: cy - 50,
            transform: `scale(${interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 1], [0.5, 1])})`,
          }}>
            <MascotFace frame={fl} size={100} mood="angry" />
          </div>
        </div>

        {/* Z3 — Giant "11" center + text bottom-right */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* GIANT "11" */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: cy - 80,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <CounterRoll
                from={0} to={11} delay={8} duration={20}
                fontSize={180} fontWeight={900} fontFamily={inter}
                color={GOLD}
                style={{
                  textShadow: `0 0 100px ${GOLD}60, 0 0 200px ${GOLD}30`,
                  display: "inline-block",
                }}
              />
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 16 && fl <= 19 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(224,80,64,${interpolate(fl, [16, 19], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}

          {/* Text bottom-right */}
          {["mécontent", "→", "onze"].map((word, i) => {
            const wP = sp(fl, 20 + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
            const isEm = ["mécontent", "onze"].includes(word);
            return (
              <span key={i} style={{
                position: "absolute", right: 120 + 60, top: 1200 + 60 + i * 55,
                fontFamily: inter, fontSize: isEm ? 52 : 36,
                fontWeight: isEm ? 700 : 300,
                color: isEm ? (word === "mécontent" ? RED_ACCENT : GOLD) : TX_MUTED,
                opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                textAlign: "right", display: "block",
                textShadow: isEm ? `0 0 30px ${word === "mécontent" ? RED_ACCENT : GOLD}40` : undefined,
              }}>
                {word}
              </span>
            );
          })}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1600 + 60,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          WORD OF MOUTH
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={RED_ACCENT} sd="cni3bk2" />
          <Dots f={fl} n={8} c={GLOW} sd="cni3dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Asymmetry (diagonal split + text overlay)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-30, 0]);
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i3s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "ASYMÉTRIE" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3.5, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Shake
  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Diagonal split animation
  const splitP = sp(fl, 4, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + openY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="3v11" f={fl} s="cni3g3" fs={300} x={-60} y={500}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni3-lr3" />
        </div>

        {/* Z1 — Diagonal split bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          {/* Top-left: calm blue zone */}
          <div style={{
            position: "absolute", inset: 0,
            clipPath: `polygon(0 0, ${interpolate(splitP, [0, 1], [50, 100])}% 0, 0 ${interpolate(splitP, [0, 1], [50, 100])}%)`,
            background: `linear-gradient(135deg, ${GLOW}15, transparent)`,
          }} />
          {/* Bottom-right: intense gold zone */}
          <div style={{
            position: "absolute", inset: 0,
            clipPath: `polygon(100% 100%, ${interpolate(splitP, [0, 1], [50, 0])}% 100%, 100% ${interpolate(splitP, [0, 1], [50, 0])}%)`,
            background: `linear-gradient(135deg, transparent, ${GOLD}12)`,
          }} />
          {/* Diagonal line */}
          <div style={{
            position: "absolute",
            left: 0, top: 0, width: "141.4%", height: 2,
            background: `linear-gradient(to right, ${GLOW}40, ${GOLD}60)`,
            transform: `rotate(45deg)`,
            transformOrigin: "0 0",
            opacity: interpolate(splitP, [0.5, 1], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }} />
        </div>

        {/* Z2 — Numbers on each side */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* "3" — top-left, small, calm */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 500 + 60,
            fontFamily: inter, fontSize: 120, fontWeight: 900,
            color: GLOW, opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.6], {
              extrapolateRight: "clamp",
            }),
          }}>
            3
          </div>
          {/* "11" — bottom-right, large, intense */}
          <div style={{
            position: "absolute", right: 180 + 60, top: 1100 + 60,
            fontFamily: inter, fontSize: 160, fontWeight: 900,
            color: GOLD,
            textShadow: `0 0 60px ${GOLD}50`,
            opacity: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.9], {
              extrapolateRight: "clamp",
            }),
          }}>
            11
          </div>
        </div>

        {/* Z3 — "ASYMÉTRIE" overlapping the diagonal */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 780 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 72, fontWeight: 900,
                color: TX, lineHeight: 1.1,
                textShadow: `0 0 60px ${GOLD}40, 0 0 120px ${GOLD}20`,
                letterSpacing: "0.08em",
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                ASYMÉTRIE
              </div>
            </ChromaticAberration>
          </div>

          {/* Subtitle */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 880 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            du bouche-à-oreille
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

        {/* Dashed accent circle */}
        <svg style={{
          position: "absolute", left: W / 2 + 60 - 180, top: 750 + 60,
          width: 360, height: 360,
        }} viewBox="0 0 360 360">
          <circle cx="180" cy="180" r="155" fill="none"
            stroke={GOLD} strokeWidth="2.5" strokeDasharray="14 9"
            opacity={0.4 + Math.sin(fl * 0.08) * 0.1}
            style={{ transform: `rotate(${-fl * 0.6}deg)`, transformOrigin: "center" }}
          />
        </svg>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 350 + 60, top: 1650 + 60,
          fontFamily: inter, fontSize: 14, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          3 × vs 11 ×
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni3bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni3dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter3: React.FC = () => {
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
