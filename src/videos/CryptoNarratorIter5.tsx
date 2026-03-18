/**
 * CryptoNarratorIter5 — "La règle des 10 000 heures est un mythe"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 5/5 FINALE — discipline/maîtrise/artisanat
 *
 * Scene 1: Full-bleed counter 10,000 + globe bright + "MYTHE" crossed out
 * Scene 2: Progress ring + mascot + "DÉLIBÉRÉE" accent
 * Scene 3: Split vertical (deliberate vs passive bars) + text overlay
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
import { ProgressRing } from "../lib/visuals";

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
  frame, count = 10, seed = "cni5-lr",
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

// ─── MASCOT ─────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;
  return (
    <div style={{
      position: "relative", width: size, height: size * 1.2,
      transform: `scale(${breathe})`,
    }}>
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
          <path d="M2 2 Q10 8, 18 2" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Giant 10,000 Counter + "MYTHE" crossed out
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

  const cam = useCamera(frame, "i5s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });

  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "MYTHE" red X strikethrough
  const strikeP = sp(fl, 30, FPS, SPRINGS.snappy);
  const strikeW = interpolate(strikeP, [0, 1], [0, 280]);

  // Screen shake on "MYTHE" strike
  const shakeF = 32;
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
          <Ghost t="10000" f={fl} s="cni5g1" fs={280} x={-60} y={500}
            c="rgba(64,176,255,0.03)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni5-lr1" />
          {/* BRIGHT GLOW visible frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 350 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.3, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — Globe centered (bright anchor) */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 250, top: 1100 + 60,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.5, 0.8], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={500} />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Dashed circle */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 180, top: 500 + 60,
            width: 360, height: 360,
          }} viewBox="0 0 360 360">
            <circle cx="180" cy="180" r="155" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.4}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Giant counter + "MYTHE" struck */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "La règle des" intro */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 220 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            La règle des
          </div>

          {/* Giant "10,000" counter */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 300 + 60,
            textAlign: "center",
          }}>
            <CounterRoll
              from={0} to={10000} delay={6} duration={30}
              fontSize={130} fontWeight={900} fontFamily={inter}
              color={TX}
              style={{
                textShadow: `0 0 60px ${GLOW}40`,
                display: "inline-block",
              }}
            />
          </div>

          {/* "heures" subtitle */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 460 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 36, fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(sp(fl, 16, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            heures
          </div>

          {/* "MYTHE" + red strikethrough */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 560 + 60,
            textAlign: "center",
          }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <span style={{
                fontFamily: inter, fontSize: 72, fontWeight: 900,
                color: RED_ACCENT,
                opacity: interpolate(sp(fl, 24, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.8], {
                  extrapolateRight: "clamp",
                }),
              }}>
                MYTHE
              </span>
              {/* Strikethrough line */}
              <div style={{
                position: "absolute", left: -20, top: "50%",
                width: strikeW, height: 6, borderRadius: 3,
                background: RED_ACCENT,
                transform: "rotate(-5deg)",
              }} />
            </div>
          </div>

          {/* Red flash */}
          {fl >= 30 && fl <= 33 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(224,80,64,${interpolate(fl, [30, 33], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 200 + 60, top: 1600 + 60,
          width: 680, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni5bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni5dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — ProgressRing + Mascot + "DÉLIBÉRÉE"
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

  const cam = useCamera(frame, "i5s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "DÉLIBÉRÉE" accent
  const accentP = sp(fl, 16, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [3.5, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [12, 0]);
  const chromaI = interpolate(fl, [20, 24, 32], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 22;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Mascot entrance from bottom
  const mascotP = sp(fl, 10, FPS, SPRINGS.elastic);
  const mascotY = interpolate(mascotP, [0, 1], [200, 0]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="PRACTICE" f={fl} s="cni5g2" fs={220} x={-30} y={550}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni5-lr2" />
        </div>

        {/* Z1 — grid subtle */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam), opacity: 0.04 }}>
          <svg width={W + 240} height={H + 240}>
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 150} x2={W + 240} y2={i * 150}
                stroke={GLOW} strokeWidth={0.5} />
            ))}
          </svg>
        </div>

        {/* Z2 — ProgressRing + Mascot */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Progress Ring center */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 550 + 60,
          }}>
            <ProgressRing
              percent={interpolate(fl, [6, 50], [0, 100], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })}
              size={400} strokeWidth={12}
              color={GOLD}
              delay={4}
            />
          </div>

          {/* Mascot bottom-center (enters from below) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 80, top: 1100 + 60,
            transform: `translateY(${mascotY}px)`,
            opacity: interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <Mascot frame={fl} size={160} />
          </div>

          {/* Dashed circle accent */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 230, top: 520 + 60,
            width: 460, height: 460,
          }} viewBox="0 0 460 460">
            <circle cx="230" cy="230" r="210" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="14 9"
              opacity={0.35}
              style={{ transform: `rotate(${fl * 0.4}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Pratique" intro */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 250 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 36, fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            10 000 heures de pratique
          </div>

          {/* "DÉLIBÉRÉE" accent */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 330 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 80, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                letterSpacing: "0.04em",
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                DÉLIBÉRÉE
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 20 && fl <= 23 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [20, 23], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1550 + 60,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          MASTERY
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni5bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni5dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — Split vertical: deliberate vs passive
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i5s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Deliberate bars grow tall, passive bars stay short
  const barAnimP = sp(fl, 8, FPS, { stiffness: 80, damping: 14, mass: 1.2 });

  // "PASSIVE" accent (negative)
  const accentP = sp(fl, 24, FPS, SPRINGS.elastic);
  const chromaI = interpolate(fl, [28, 32, 40], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const shakeF = 30;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 4 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="10K" f={fl} s="cni5g3" fs={300} x={-40} y={450}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni5-lr3" />
        </div>

        {/* Z1 — vertical split bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          {/* Left zone — gold tint (deliberate) */}
          <div style={{
            position: "absolute", left: 0, top: 0, width: "50%", height: "100%",
            background: `linear-gradient(180deg, ${GOLD}08, transparent 60%)`,
          }} />
          {/* Right zone — muted (passive) */}
          <div style={{
            position: "absolute", right: 0, top: 0, width: "50%", height: "100%",
            background: `linear-gradient(180deg, ${TX_MUTED}06, transparent 60%)`,
          }} />
          {/* Divider */}
          <div style={{
            position: "absolute", left: "50%", top: 300 + 60, width: 2, height: 900,
            background: `linear-gradient(to bottom, transparent, ${GLOW}30, transparent)`,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 1], [0, 0.5]),
          }} />
        </div>

        {/* Z2 — Bars comparison */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* LEFT: Deliberate bars (grow tall) */}
          {[0, 1, 2, 3, 4].map(i => {
            const h = interpolate(barAnimP, [0, 1], [20, 80 + i * 60]);
            return (
              <div key={`d${i}`} style={{
                position: "absolute",
                left: 120 + 60 + i * 80,
                top: 1100 + 60 - h,
                width: 50, height: h,
                borderRadius: "8px 8px 0 0",
                background: `linear-gradient(to top, ${BG}, ${GOLD})`,
                boxShadow: `0 0 15px ${GOLD}30`,
              }} />
            );
          })}

          {/* RIGHT: Passive bars (stay flat) */}
          {[0, 1, 2, 3, 4].map(i => {
            const h = interpolate(barAnimP, [0, 1], [20, 40 + random(`pb${i}`) * 30]);
            return (
              <div key={`p${i}`} style={{
                position: "absolute",
                left: W / 2 + 120 + 60 + i * 80,
                top: 1100 + 60 - h,
                width: 50, height: h,
                borderRadius: "8px 8px 0 0",
                background: `linear-gradient(to top, ${BG}, ${TX_MUTED})`,
                opacity: 0.5,
              }} />
            );
          })}

          {/* Labels */}
          <div style={{
            position: "absolute", left: 200 + 60, top: 520 + 60,
            fontFamily: inter, fontSize: 28, fontWeight: 700,
            color: GOLD, letterSpacing: "0.1em",
            opacity: interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.8], {
              extrapolateRight: "clamp",
            }),
          }}>
            DÉLIBÉRÉE
          </div>
          <div style={{
            position: "absolute", left: W / 2 + 160 + 60, top: 520 + 60,
            fontFamily: inter, fontSize: 28, fontWeight: 700,
            color: TX_MUTED, letterSpacing: "0.1em",
            opacity: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.6], {
              extrapolateRight: "clamp",
            }),
          }}>
            PASSIVE
          </div>
        </div>

        {/* Z3 — Text overlay bottom */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 280 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 34, fontWeight: 300,
            color: TX_MUTED,
            opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            Pas de répétition
          </div>

          {/* "PASSIVE" with red X accent */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 350 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 72, fontWeight: 900,
                color: RED_ACCENT, lineHeight: 1.1,
                textShadow: `0 0 60px ${RED_ACCENT}40`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                textDecoration: "line-through",
                textDecorationColor: RED_ACCENT,
                display: "inline-block",
              }}>
                PASSIVE
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 28 && fl <= 31 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(224,80,64,${interpolate(fl, [28, 31], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 350 + 60, top: 1550 + 60,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          10,000 HOURS
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni5bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni5dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter5: React.FC = () => {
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
