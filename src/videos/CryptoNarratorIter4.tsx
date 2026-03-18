/**
 * CryptoNarratorIter4 — "Les négociateurs du FBI utilisent le mirroring"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 4/5 — miroir/psychologie/influence
 *
 * Scene 1: Mirrored silhouettes facing each other + globe bright + "MIRRORING" center
 * Scene 2: Build-up — "Simple. Désarmant. Efficace." stacking words
 * Scene 3: Hero-peek — silhouette from right edge + "3 MOTS" accent left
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
const SIL_FILL = "#1a2a50";

const FPS = 24;
const W = 1080;
const H = 1920;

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
  frame, count = 10, seed = "cni4-lr",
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

// ─── MIRRORED SILHOUETTE (half-body, facing direction) ──────────────────────
const SilhouetteHalf: React.FC<{
  frame: number; w: number; h: number; facing: "left" | "right"; opacity?: number;
}> = ({ frame, w, h, facing, opacity = 1 }) => {
  const eyeGlow = 0.7 + Math.sin(frame * 0.08) * 0.15;
  const scaleX = facing === "left" ? -1 : 1;

  return (
    <div style={{ width: w, height: h, transform: `scaleX(${scaleX})`, opacity }}>
      <svg viewBox="0 0 300 500" width={w} height={h}>
        <defs>
          <filter id={`cni4-glow-${facing}`}>
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.35" />
          </filter>
          <filter id={`cni4-eye-${facing}`}><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <path d="M150 100 C110 100 70 120 55 150 L35 230 L25 310 L45 340 L60 280 L75 210 L95 170 L115 155 L135 145 L150 142 L165 145 L185 155 L205 170 L225 210 L240 280 L255 340 L275 310 L265 230 L245 150 C230 120 190 100 150 100Z"
          fill={SIL_FILL} />
        <path d="M75 210 L60 380 L95 440 L130 450 L145 380 L150 385 L155 380 L170 450 L205 440 L240 380 L225 210"
          fill={SIL_FILL} />
        <path d="M135 145 L150 180 L165 145" fill="none" stroke="#2a3a5a" strokeWidth="2" />
        <ellipse cx="150" cy="65" rx="38" ry="45" fill={SIL_FILL} />
        <ellipse cx="138" cy="62" rx="10" ry="3.5" fill={TX} opacity={eyeGlow} filter={`url(#cni4-eye-${facing})`} />
        <ellipse cx="162" cy="62" rx="10" ry="3.5" fill={TX} opacity={eyeGlow} filter={`url(#cni4-eye-${facing})`} />
        <path d="M150 100 C110 100 70 120 55 150 L35 230 L25 310 L45 340 L60 280 L75 210 L95 170 L115 155 L135 145 L150 142 L165 145 L185 155 L205 170 L225 210 L240 280 L255 340 L275 310 L265 230 L245 150 C230 120 190 100 150 100Z"
          fill="none" stroke={GLOW} strokeWidth="2" opacity={0.4} filter={`url(#cni4-glow-${facing})`} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Mirrored Silhouettes + "MIRRORING" center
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

  const cam = useCamera(frame, "i4s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });

  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Silhouettes entrance
  const silLP = sp(fl, 2, FPS, SPRINGS.snappy);
  const silRP = sp(fl, 4, FPS, SPRINGS.snappy);
  const silLX = interpolate(silLP, [0, 1], [-150, 0]);
  const silRX = interpolate(silRP, [0, 1], [150, 0]);

  // "MIRRORING" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Mirror line (vertical center)
  const mirrorLineOp = interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 1], [0, 0.5]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="MIRROR" f={fl} s="cni4g1" fs={240} x={-40} y={500}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni4-lr1" />
          {/* BRIGHT GLOW — visible frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 500 + 60,
            width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}60, transparent 70%)`,
            opacity: 0.3, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — grid lines */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam), opacity: 0.05 }}>
          <svg width={W + 240} height={H + 240}>
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 150} x2={W + 240} y2={i * 150}
                stroke={GLOW} strokeWidth={0.5} />
            ))}
          </svg>
        </div>

        {/* Z2 — Two mirrored silhouettes */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Left silhouette (facing right) */}
          <div style={{
            position: "absolute", left: 60 + 60, top: 350 + 60,
            transform: `translateX(${silLX}px)`,
            opacity: interpolate(silLP, [0, 0.15], [0.6, 1], { extrapolateRight: "clamp" }),
          }}>
            <SilhouetteHalf frame={fl} w={350} h={580} facing="right" />
          </div>

          {/* Right silhouette (facing left — mirror) */}
          <div style={{
            position: "absolute", right: 60 + 60, top: 350 + 60,
            transform: `translateX(${silRX}px)`,
            opacity: interpolate(silRP, [0, 0.15], [0.6, 1], { extrapolateRight: "clamp" }),
          }}>
            <SilhouetteHalf frame={fl} w={350} h={580} facing="left" />
          </div>

          {/* Mirror line (vertical center) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 1, top: 300 + 60,
            width: 2, height: 700,
            background: `linear-gradient(to bottom, transparent, ${GOLD}60, ${GOLD}60, transparent)`,
            opacity: mirrorLineOp,
          }} />

          {/* Dashed circle accent */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 150, top: 500 + 60,
            width: 300, height: 300,
          }} viewBox="0 0 300 300">
            <circle cx="150" cy="150" r="130" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.4}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text center between silhouettes */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "FBI" word */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 200 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 36, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            Les négociateurs du FBI
          </div>

          {/* "MIRRORING" accent center */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 680 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 78, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                letterSpacing: "0.06em",
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                MIRRORING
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

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 200 + 60, top: 1500 + 60,
          width: 680, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni4bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni4dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Build-up: "Simple. Désarmant. Efficace."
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

  const cam = useCamera(frame, "i4s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const words = [
    { text: "Simple.", delay: 8, color: TX_MUTED, size: 56 },
    { text: "Désarmant.", delay: 20, color: TX, size: 64 },
    { text: "Efficace.", delay: 32, color: GOLD, size: 80 },
  ];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="REPEAT" f={fl} s="cni4g2" fs={220} x={-30} y={550}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni4-lr2" />
          {/* Globe glow thread */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 1200 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}, transparent 70%)`,
            opacity: 0.08, filter: "blur(50px)",
          }} />
        </div>

        {/* Z1 — decorative lines */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          {/* Three horizontal lines (one per word) */}
          {words.map((w, i) => {
            const lineP = sp(fl, w.delay - 2, FPS, SPRINGS.snappy);
            return (
              <div key={i} style={{
                position: "absolute",
                left: 140 + 60,
                top: 600 + 60 + i * 150,
                width: interpolate(lineP, [0, 1], [0, 60]),
                height: 3, borderRadius: 2,
                background: w.color,
                opacity: 0.5,
              }} />
            );
          })}
        </div>

        {/* Z2 — stacking words */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Intro text */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 350 + 60,
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.4,
            opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            Répéter les trois{"\n"}derniers mots.
          </div>
        </div>

        {/* Z3 — Words center-left, stacking */}
        <div style={{ position: "absolute", inset: 0 }}>
          {words.map((w, i) => {
            const wP = sp(fl, w.delay, FPS, SPRINGS.elastic);
            const isAccent = i === 2;
            const shakeF2 = w.delay + 6;
            const skD2 = Math.max(0, 1 - (fl - shakeF2) / 8);
            const wordShakeX = fl >= shakeF2 && isAccent ? Math.sin(fl * 4.2) * 4 * skD2 : 0;

            return (
              <div key={i} style={{
                position: "absolute",
                left: 220 + 60,
                top: 580 + 60 + i * 150,
                fontFamily: inter,
                fontSize: w.size,
                fontWeight: 900,
                color: w.color,
                lineHeight: 1.1,
                opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateX(${interpolate(wP, [0, 1], [80, 0]) + wordShakeX}px) scale(${interpolate(wP, [0, 1], [0.7, 1])})`,
                textShadow: isAccent ? `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` : undefined,
              }}>
                {isAccent ? (
                  <ChromaticAberration intensity={interpolate(fl, [w.delay + 4, w.delay + 8, w.delay + 14], [0, 1.3, 0], {
                    extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  })}>
                    <span>{w.text}</span>
                  </ChromaticAberration>
                ) : w.text}
              </div>
            );
          })}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1550 + 60,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          NEGOTIATION
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni4bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni4dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Hero-peek: silhouette from right + "3 MOTS" left
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i4s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Silhouette peek from right
  const peekP = sp(fl, 3, FPS, SPRINGS.snappy);
  const peekX = interpolate(peekP, [0, 1], [200, 0]);

  // "3 MOTS" accent
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3.5, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="THREE" f={fl} s="cni4g3" fs={200} x={-20} y={450}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni4-lr3" />
        </div>

        {/* Z1 — glow behind peek silhouette */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", right: -100 + 60, top: 300 + 60,
            width: 500, height: 800, borderRadius: "50%",
            background: `radial-gradient(ellipse at 70% 40%, ${GLOW}40, transparent 70%)`,
            opacity: 0.2, filter: "blur(30px)",
          }} />
        </div>

        {/* Z2 — Silhouette peeking from right edge */}
        <div style={{
          position: "absolute", right: -80 + 60, top: 250 + 60,
          transform: pxZ(2, cam, `translateX(${peekX}px)`),
          opacity: interpolate(peekP, [0, 0.15], [0.5, 1], { extrapolateRight: "clamp" }),
        }}>
          <SilhouetteHalf frame={fl} w={400} h={700} facing="left" />
        </div>

        {/* Dashed accent circle over silhouette */}
        <svg style={{
          position: "absolute", right: 40 + 60, top: 250 + 60,
          width: 300, height: 300,
        }} viewBox="0 0 300 300">
          <circle cx="150" cy="150" r="130" fill="none"
            stroke={GOLD} strokeWidth="2.5" strokeDasharray="14 9"
            opacity={0.45 + Math.sin(fl * 0.08) * 0.1}
            style={{ transform: `rotate(${-fl * 0.6}deg)`, transformOrigin: "center" }}
          />
        </svg>

        {/* Z3 — Text LEFT (opposite of hero peek right) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Répéter les" intro */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 550 + 60,
            fontFamily: inter, fontSize: 36, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            Répéter les
          </div>

          {/* "3 MOTS" — BIG accent left */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 620 + 60,
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 100, fontWeight: 900,
                color: GOLD, lineHeight: 1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                3 MOTS
              </div>
            </ChromaticAberration>
          </div>

          {/* "de l'autre." subtitle */}
          <div style={{
            position: "absolute", left: 180 + 60, top: 750 + 60,
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            de l'autre.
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

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 350 + 60, top: 1600 + 60,
          fontFamily: inter, fontSize: 14, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          FBI TECHNIQUE
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni4bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni4dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter4: React.FC = () => {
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
