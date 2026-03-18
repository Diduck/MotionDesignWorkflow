/**
 * GoldenHustleIter4 — "3 couleurs suffisent"
 * Golden Hustle iteration 4/5 — contrainte/palette/identité
 *
 * ALL CORRECTIONS ITER1-3:
 * - SVG complex heroes (no AI)
 * - TX_WHITE for text on upper gradient half
 * - Hero BG opacity max 0.15 in Z0
 * - Compound shapes 900px minimum
 * - Scenes overlap 8 frames
 * - Safe zone left ≥ 180px
 * - Varied layouts: full-bleed-stat / hero-diagonal / text-as-hero
 * - Varied accents: TextScramble-like / slide-left / scale-explode
 * - Blob: 1 blob + 1 overlap-clean (no blob for S2→S3)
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
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ChromaticAberration,
  ScanLineFlash,
} from "../lib/effects";
import { TextScramble, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const W = 1080;
const H = 1920;

// Brand palette colors for the swatches
const SWATCH_COLORS = ["#FFE44D", "#0A0A0A", "#D4382C"];
const DILUTE_COLORS = ["#FFE44D", "#0A0A0A", "#D4382C", "#5CAAEF", "#7B4DAA"];

// ═════════════════════════════════════════════════════════════════════════════
// COLOR SWATCH — animated rounded rect
// ═════════════════════════════════════════════════════════════════════════════
const ColorSwatch: React.FC<{
  color: string; x: number; y: number; size: number;
  frame: number; delay: number; fps: number;
  fadeOut?: boolean; fadeStart?: number;
}> = ({ color, x, y, size, frame, delay, fps, fadeOut, fadeStart = 40 }) => {
  const p = sp(frame, delay, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const rot = interpolate(p, [0, 1], [15, 0]);
  const glowOp = 0.3 + Math.sin(frame * 0.1 + delay) * 0.1;

  const fadeOpacity = fadeOut
    ? interpolate(frame, [fadeStart, fadeStart + 18], [1, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2,
      width: size, height: size, borderRadius: size * 0.15,
      backgroundColor: color,
      border: `4px solid ${NEON}`,
      boxShadow: `0 0 20px 6px rgba(255,228,77,${glowOp})`,
      transform: `scale(${scale}) rotate(${rot}deg)`,
      opacity: op * fadeOpacity,
      transformOrigin: "center center",
    }} />
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION
// ═════════════════════════════════════════════════════════════════════════════
const BlobTransition: React.FC<{
  frame: number; startFrame: number; duration: number;
  fromDirection?: "left" | "right" | "top";
}> = ({ frame, startFrame, duration, fromDirection = "left" }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;
  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);
  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut })
    : fl <= holdEnd ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  if (coverage < 0.01) return null;
  const ox = fromDirection === "left" ? -300 : fromDirection === "right" ? 300 : 0;
  const oy = fromDirection === "top" ? -400 : 0;
  const bx = 540 + ox * (1 - coverage);
  const by = 960 + oy * (1 - coverage);
  const baseR = 1400 * coverage;
  const pts = 24;
  const parts: string[] = [];
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const n = noise2D("b4", i * 0.35, (fl + startFrame) * 0.025);
    parts.push(`${i === 0 ? "M" : "L"} ${bx + Math.cos(a) * baseR * (1 + n * 0.4)} ${by + Math.sin(a) * baseR * (1 + n * 0.4)}`);
  }
  parts.push("Z");
  const d = parts.join(" ");
  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="bf4"><feGaussianBlur stdDeviation="10" /></filter></defs>
        <path d={d} fill="#6B5A1A" filter="url(#bf4)" opacity={0.6} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill={BLOB_COLOR} opacity={0.92} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — FULL-BLEED STAT: Giant "3" + 3 color swatches
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g4s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("g4s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g4s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.2, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -300;
  const eYv = eP * -200;
  const eS = 1 + eP * 0.12;
  const eRot = eP * -2;
  const eB = eP * 20;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Giant "3" — spring scale
  const bigP = sp(fl, 0, fps, { stiffness: 200, damping: 15, mass: 0.8 });
  const bigScale = interpolate(bigP, [0, 1], [3, 1]);
  const bigOp = interpolate(bigP, [0, 0.05], [0.7, 1], { extrapolateRight: "clamp" });
  const bigBlur = interpolate(bigP, [0, 0.1, 0.5, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });

  // "COULEURS" — TextScramble style
  const accentP = sp(fl, 14, fps, { stiffness: 180, damping: 16, mass: 1 });
  const accentOp = interpolate(accentP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.15, 0.5, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="BRAND" f={fl} s="g4g1" fs={350} x={-80} y={200} r={-4}
            c="rgba(244,212,66,0.05)" fontFamily={bebas} />
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Giant "3" + swatches */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="g4d1" />
          {/* Giant "3" */}
          <div style={{
            position: "absolute", left: 100, top: 250,
            transform: `scale(${bigScale})`,
            opacity: bigOp,
            filter: bigBlur > 0.1 ? `blur(${bigBlur}px)` : undefined,
            transformOrigin: "center center",
          }}>
            <span style={{
              fontFamily: bebas, fontSize: 600, fontWeight: 400,
              color: "rgba(255,228,77,0.12)",
              textShadow: `0 0 60px ${NEON}20`,
              lineHeight: 1,
            }}>
              3
            </span>
          </div>
          {/* 3 Color swatches — diagonal arrangement */}
          <ColorSwatch color={SWATCH_COLORS[0]} x={300} y={650} size={200} frame={fl} delay={4} fps={fps} />
          <ColorSwatch color={SWATCH_COLORS[1]} x={540} y={850} size={200} frame={fl} delay={7} fps={fps} />
          <ColorSwatch color={SWATCH_COLORS[2]} x={780} y={1050} size={200} frame={fl} delay={10} fps={fps} />
        </div>

        {/* Text scrim — lower portion (CORRECTION: text uses TX_WHITE on upper half) */}
        <div style={{
          position: "absolute", left: 0, top: 1050, width: W, height: 500,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 30%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "SUFFISENT" small */}
          <div style={{
            position: "absolute", top: 1150, left: 180, right: 100,
            opacity: interpolate(fl, [10, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 48,
              color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}>
              SUFFISENT
            </span>
          </div>

          {/* "COULEURS" — TextScramble */}
          <div style={{
            position: "absolute", top: 1250, left: 180, right: 100,
            opacity: accentOp,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <TextScramble
                text="COULEURS"
                delay={14}
                fontSize={140}
                fontWeight={400}
                fontFamily={bebas}
                color={TX_PRIMARY}
                style={{
                  textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}
              />
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g4bk1" />
        </div>
      </div>

      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — 5 swatches dissolving (dilution visual)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 76;
  const END = 170;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g4s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("g4s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g4s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 6, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 200;
  const eB = eP * 12;
  const eS = 1 + eP * 0.08;
  const exitOp = interpolate(eP, [0, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 18;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.3 + openX + eX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // "DILUES" accent — slide from left
  const accentP = sp(fl, IMPACT, fps, { stiffness: 200, damping: 16, mass: 0.8 });
  const accentX = interpolate(accentP, [0, 1], [-200, 0], { extrapolateRight: "clamp", easing: eOut });
  const accentOp = interpolate(accentP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });

  // Swatch positions — diagonal scatter
  const swatchPos = [
    { x: 200, y: 350 }, { x: 450, y: 500 }, { x: 700, y: 650 },
    { x: 350, y: 800 }, { x: 600, y: 950 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="DILUTE" f={fl} s="g4g2" fs={300} x={-60} y={180} r={-3}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — 5 swatches, 4th and 5th fade out */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="g4d2" />
          {DILUTE_COLORS.map((col, i) => (
            <ColorSwatch key={i} color={col}
              x={swatchPos[i].x} y={swatchPos[i].y}
              size={180} frame={fl} delay={3 + i * 3} fps={fps}
              fadeOut={i >= 3} fadeStart={35}
            />
          ))}
        </div>

        <div style={{
          position: "absolute", left: 0, top: 1000, width: W, height: 600,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 30%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1100, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(fl, [12, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 48,
              color: TX_WHITE,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}>
              TU
            </span>
          </div>

          <div style={{
            position: "absolute", top: 1200, left: 80, right: 80, textAlign: "center",
            transform: `translateX(${accentX}px)`, opacity: accentOp,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <span style={{
                fontFamily: bebas, fontWeight: 400, fontSize: 150,
                color: TX_PRIMARY,
                textShadow: `0 0 50px ${TX_PRIMARY}40, 0 0 100px ${TX_PRIMARY}20, 0 4px 24px rgba(0,0,0,0.8)`,
                letterSpacing: "-0.01em",
              }}>
                DILUES
              </span>
            </ChromaticAberration>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="g4bk2" />
        </div>
      </div>

      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — TEXT-AS-HERO: "CONTRAINTE" stacked center
// No blob transition — overlap-clean (S2 fades, S3 fades in)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 162;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("g4s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("g4s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("g4s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 8;
  const exitOp = 1 - eP;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;

  // "LA" small
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "CONTRAINTE" scale-explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${TX_PRIMARY}60, 0 0 160px ${TX_PRIMARY}30` : "none";

  // "FORCE" small below
  const t2 = sp(fl, 20, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t2y = interpolate(t2, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const t2op = interpolate(t2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // 3 locked swatches — small, decorative
  const lockP = sp(fl, 24, fps, { stiffness: 150, damping: 20, mass: 0.8 });
  const lockScale = interpolate(lockP, [0, 1], [0, 1]);
  const lockOp = interpolate(lockP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)",
        }}>
          <Ghost t="FORCE" f={fl} s="g4g3" fs={380} x={-100} y={250} r={-5}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{
            position: "absolute", left: 300, top: 500, width: 500, height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${NEON}10 0%, transparent 60%)`,
          }} />
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={18} c={NEON} sp={0.3} sd="g4d3" />
          {/* 3 locked swatches — decorative row */}
          <div style={{
            position: "absolute", left: 540 - 180, top: 1450,
            display: "flex", gap: 20,
            transform: `scale(${lockScale})`,
            opacity: lockOp,
            transformOrigin: "center center",
          }}>
            {SWATCH_COLORS.map((c, i) => (
              <div key={i} style={{
                width: 100, height: 100, borderRadius: 12,
                backgroundColor: c, border: `3px solid ${NEON}`,
                boxShadow: `0 0 12px 4px rgba(255,228,77,0.3)`,
              }} />
            ))}
          </div>
        </div>

        {/* Full center scrim for text-as-hero */}
        <div style={{
          position: "absolute", left: 0, top: 550, width: W, height: 800,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.6) 20%, rgba(10,8,0,0.65) 80%, transparent 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — TEXT-AS-HERO stacked center */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "LA" */}
          <div style={{
            position: "absolute", top: 700, left: 80, right: 80, textAlign: "center",
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 60,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.9)",
            }}>
              LA
            </span>
          </div>

          {/* "CONTRAINTE" — hero word */}
          <div style={{
            position: "absolute", top: 790, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 140,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.9)`,
                  letterSpacing: "-0.02em",
                }}>
                  CONTRAINTE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "FORCE LA COHÉRENCE" */}
          <div style={{
            position: "absolute", top: 980, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t2y}px)`, opacity: t2op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 700, fontSize: 42,
              color: TX_PRIMARY,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}>
              FORCE LA COHÉRENCE
            </span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={NEON} sd="g4bk3" />
        </div>
      </div>

      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={72} duration={20} fromDirection="left" />
      <Scene2 frame={frame} fps={fps} />
      {/* NO blob for S2→S3: overlap-clean transition */}
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
