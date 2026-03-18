import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random, staticFile, Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { AnimatedImage } from "../lib/visuals";

// ─── DESIGN: grid-burst palette & typo ───────────────────────────────────────
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin"],
});

const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const ACCENT = "#e8192c";
const TEXT_DARK = "#2d2d2d";
const TEXT_LIGHT = "#6b6560";
const TEXT_CREAM = "#f4f0ea";
const GRID_LINE = "#e8e4e0";
const GRID_DARK = "#7a1525";
const W = 1080;
const H = 1920;

// ─── STAR-BURST SVG (irregular 8-pointed) ────────────────────────────────────
const StarBurst: React.FC<{
  size: number; color: string; fl: number; seed: string;
  style?: React.CSSProperties;
}> = ({ size, color, fl, seed, style }) => {
  const rot = Math.sin(fl * 0.03) * 2;
  const points: string[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI * 2) / 16;
    const r = i % 2 === 0
      ? size / 2 * (0.9 + random(`${seed}r${i}`) * 0.2)
      : size / 2 * (0.35 + random(`${seed}ir${i}`) * 0.15);
    points.push(`${size / 2 + r * Math.cos(angle)},${size / 2 + r * Math.sin(angle)}`);
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", transform: `rotate(${rot}deg)`, ...style }}>
      <polygon points={points.join(" ")} fill={color} />
    </svg>
  );
};

// ─── FLOATING GRID RECTANGLE ─────────────────────────────────────────────────
const GridRect: React.FC<{
  x: number; y: number; w: number; h: number; lineColor?: string; opacity?: number;
}> = ({ x, y, w, h, lineColor = GRID_LINE, opacity = 1 }) => {
  const cellSize = 30;
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h, opacity,
      backgroundImage: `repeating-linear-gradient(${lineColor} 0 1px, transparent 1px ${cellSize}px),
                        repeating-linear-gradient(90deg, ${lineColor} 0 1px, transparent 1px ${cellSize}px)`,
      backgroundSize: `${cellSize}px ${cellSize}px`,
    }} />
  );
};

// ─── DIAGONAL LIGHT OVERLAY ──────────────────────────────────────────────────
const DiagonalLight: React.FC<{ fl: number; opacity?: number }> = ({ fl, opacity = 1 }) => {
  const drift = interpolate(fl, [0, 80], [0, 15], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", inset: 0, opacity,
      background: `linear-gradient(135deg,
        transparent 20%, rgba(255,255,255,0.15) 25%,
        rgba(255,255,255,0.15) 35%, transparent 40%,
        transparent 55%, rgba(255,255,255,0.12) 60%,
        rgba(255,255,255,0.12) 68%, transparent 73%)`,
      filter: "blur(12px)",
      transform: `translateX(${drift}px)`,
    }} />
  );
};

// ─── CURVED S-LINE ───────────────────────────────────────────────────────────
const CurvedSLine: React.FC<{
  fl: number; delay: number; x1: number; y1: number; x2: number; y2: number;
}> = ({ fl, delay, x1, y1, x2, y2 }) => {
  const progress = interpolate(fl, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });
  const cx1 = x1 + (x2 - x1) * 0.3 + 120;
  const cy1 = y1 + (y2 - y1) * 0.3;
  const cx2 = x2 - (x2 - x1) * 0.3 - 100;
  const cy2 = y1 + (y2 - y1) * 0.7;
  const d = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  const totalLen = 2200;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke="#c0bbb5" strokeWidth={1.5}
        strokeDasharray={totalLen} strokeDashoffset={totalLen * (1 - progress)}
        strokeLinecap="round" />
    </svg>
  );
};

// ─── WHITE FLASH TRANSITION ──────────────────────────────────────────────────
const WhiteFlash: React.FC<{ frame: number; center: number; duration?: number }> = ({
  frame, center, duration = 8,
}) => {
  const half = duration / 2;
  const op = interpolate(frame, [center - half, center, center + half], [0, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: BG, opacity: op, pointerEvents: "none" }} />
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: Text-grid + crumbling brain image
// Layout: staircase text left, image right overlapping grid rect
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 62;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ═══ CAMERA ═══
  const wX = noise2D("c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eS = 1 + eP * 0.15;
  const eRot = eP * 2;
  const eB = eP * 20;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Content opacity ramp
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ═══ TEXT ANIMATIONS ═══
  // Line 1: "Le stress"
  const l1P = sp(fl, 2, fps, { stiffness: 100, damping: 22, mass: 1 });
  const l1Y = interpolate(l1P, [0, 1], [20, 0], { extrapolateRight: "clamp" });
  const l1Op = interpolate(l1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Line 2: "chronique"
  const l2P = sp(fl, 9, fps, { stiffness: 100, damping: 22, mass: 1 });
  const l2Y = interpolate(l2P, [0, 1], [20, 0], { extrapolateRight: "clamp" });
  const l2Op = interpolate(l2P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Line 3: "RÉTRÉCIT" — accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";

  // Star-burst entries
  const star1P = sp(fl, 16, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const star2P = sp(fl, 22, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  // S-line
  const sLineDelay = 20;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 — Deep background */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="STRESS" f={fl} s="g1s" fs={350} x={-60} y={150} r={-4}
              c="rgba(168,25,46,0.04)" fontFamily={PLAYFAIR} />
            <div style={{
              position: "absolute", left: 300, top: 500, width: 600, height: 600,
              background: `radial-gradient(circle, ${PRIMARY}12 0%, transparent 60%)`,
              borderRadius: "50%",
            }} />
          </div>

          {/* Z1 — Grid & decorative (parallax 0.3x, blur 1.5px) */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            {/* Floating grid rectangle */}
            <GridRect x={520} y={280} w={450} h={600} />
            <DiagonalLight fl={fl} />
            <CurvedSLine fl={fl} delay={sLineDelay} x1={200} y1={100} x2={300} y2={1800} />

            {/* Star-bursts */}
            <StarBurst size={380} color={PRIMARY} fl={fl} seed="sb1"
              style={{
                top: -130, right: -130,
                transform: `scale(${interpolate(star1P, [0, 1], [0, 1])}) rotate(${Math.sin(fl * 0.03) * 2}deg)`,
                opacity: star1P,
              }} />
            <StarBurst size={280} color={TEXT_DARK} fl={fl} seed="sb2"
              style={{
                bottom: -100, left: -100,
                transform: `scale(${interpolate(star2P, [0, 1], [0, 1])}) rotate(${Math.sin(fl * 0.025) * 2}deg)`,
                opacity: star2P,
              }} />
          </div>

          {/* Z2 — Visuals: brain image + dots (parallax 0.55x) */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={14} c={TEXT_DARK} sp={0.2} sd="s1d" />
            <div style={{ position: "absolute", left: 480, top: 350 }}>
              <AnimatedImage src="generated/crumbling-brain.png"
                entrance="scale-rotate" width={420} height={420}
                delay={START + 4} exitFrame={END - 6} seed="brain1"
                shadow borderRadius="8px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text (no parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Line 1: "Le stress" */}
            <div style={{
              position: "absolute", left: 90, top: 350,
              opacity: l1Op, transform: `translateY(${l1Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 72, fontWeight: 500,
                fontStyle: "italic", color: TEXT_DARK, letterSpacing: "-0.01em",
              }}>Le stress</span>
            </div>

            {/* Line 2: "chronique" */}
            <div style={{
              position: "absolute", left: 140, top: 435,
              opacity: l2Op, transform: `translateY(${l2Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 108, fontWeight: 800,
                fontStyle: "italic", color: PRIMARY, letterSpacing: "-0.02em",
                lineHeight: 1.05,
              }}>chronique</span>
            </div>

            {/* Line 3: "RÉTRÉCIT" — ACCENT */}
            <div style={{
              position: "absolute", left: 90, right: 80, top: 570, textAlign: "left",
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: PLAYFAIR, fontSize: 144, fontWeight: 800,
                    fontStyle: "italic",
                    color: colorFlash < 1 ? "#ffffff" : PRIMARY,
                    textShadow: accentGlow,
                    letterSpacing: "-0.02em", lineHeight: 1.05,
                  }}>RÉTRÉCIT</span>
                </div>
              </ChromaticAberration>
            </div>

            {/* Lower-third filler: dot separator */}
            <div style={{
              position: "absolute", left: 120, top: 1500,
              display: "flex", gap: 12, opacity: 0.4,
            }}>
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  backgroundColor: PRIMARY,
                  opacity: interpolate(sp(fl, 18 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]),
                }} />
              ))}
            </div>
          </div>

          {/* Z4 — Foreground bokeh (parallax -0.3x, blur 3px) */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk1" />
          </div>
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.3)" />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — PHOTO: Full-bleed moody + "HIPPOCAMPE" overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 60;
  const END = 134;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ═══ CAMERA ═══
  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const exitX = eP * -300;
  const exitY = eP * 250;
  const eS = 1 + eP * 0.12;
  const eRot = eP * -2;
  const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.3 + openX + exitX + skX;
  const camY = wY + fl * 0.15 + openY + exitY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ken Burns on photo
  const kbScale = interpolate(fl, [0, END - START], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbPanX = interpolate(fl, [0, END - START], [0, -30], { extrapolateRight: "clamp" });
  const kbPanY = interpolate(fl, [0, END - START], [0, 15], { extrapolateRight: "clamp" });

  // Text
  const t1P = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t1Op = interpolate(t1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t1Y = interpolate(t1P, [0, 1], [20, 0], { extrapolateRight: "clamp" });

  // "HIPPOCAMPE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "Littéralement."
  const t3P = sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t3Op = interpolate(t3P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t3Y = interpolate(t3P, [0, 1], [20, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 — Full-bleed photo with Ken Burns */}
          <div style={{
            position: "absolute", inset: -60,
            transform: `translate(${camX * 0.15 + kbPanX}px, ${camY * 0.15 + kbPanY}px) scale(${kbScale})`,
          }}>
            <Img src={staticFile("generated/stressed-person.png")}
              style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>

          {/* Scrim overlay */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.7) 100%)",
          }} />

          {/* Z1 — Grid faint */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)", opacity: 0.06,
          }}>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 13 }, (_, i) => (
                <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                  stroke="#ffffff" strokeWidth={0.5} opacity={0.3} />
              ))}
              {Array.from({ length: 22 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                  stroke="#ffffff" strokeWidth={0.5} opacity={0.3} />
              ))}
            </svg>
          </div>

          {/* Z2 — Particles */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={12} c="#ffffff" sp={0.15} sd="s2d" />
          </div>

          {/* Z3 — Text overlay */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "ton" */}
            <div style={{
              position: "absolute", left: 100, top: 480,
              opacity: t1Op, transform: `translateY(${t1Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 48, fontWeight: 400,
                fontStyle: "italic", color: TEXT_CREAM,
              }}>ton</span>
            </div>

            {/* "HIPPOCAMPE" accent */}
            <div style={{
              position: "absolute", left: 100, right: 80, top: 540,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: PLAYFAIR, fontSize: 96, fontWeight: 800,
                    fontStyle: "italic",
                    color: cFlash < 1 ? "#ffffff" : ACCENT,
                    textShadow: `${glow}, 0 4px 24px rgba(0,0,0,0.8)`,
                    letterSpacing: "-0.02em",
                  }}>HIPPOCAMPE</span>
                </div>
              </ChromaticAberration>
            </div>

            {/* "Littéralement." */}
            <div style={{
              position: "absolute", left: 150, top: 660,
              opacity: t3Op, transform: `translateY(${t3Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 60, fontWeight: 500,
                fontStyle: "italic", color: "#ffffff",
                textShadow: "0 2px 12px rgba(0,0,0,0.6)",
              }}>Littéralement.</span>
            </div>

            {/* Lower-third accent bar */}
            <div style={{
              position: "absolute", left: 100, top: 1450, width: 200, height: 3,
              backgroundColor: ACCENT,
              opacity: interpolate(sp(fl, 22, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.6]),
              transform: `scaleX(${interpolate(sp(fl, 22, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 1])})`,
              transformOrigin: "left center",
            }} />
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk2" />
          </div>
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — INVERTED: Deep maroon BG + "VOLUME" accent
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 132;
  const END = 182;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ═══ CAMERA ═══
  const wX = noise2D("c3x", fl * 0.012, 0) * 10;
  const wY = noise2D("c3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 130, damping: 16, mass: 0.7 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const exitX = 0;
  const exitY = eP * 300;
  const eS = 1 + eP * 0.1;
  const eRot = 0;
  const eB = eP * 20;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 8 * skD : 0;

  const camX = wX + openX + exitX + skX;
  const camY = wY + fl * 0.2 + openY + exitY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Star-bursts (already present)
  const star1P = sp(fl, 2, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const star2P = sp(fl, 3, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  // Text
  const t1P = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t1Op = interpolate(t1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const t2P = sp(fl, 11, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t2Op = interpolate(t2P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "VOLUME" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.5, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 — Ghost text */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="VOLUME" f={fl} s="g3v" fs={400} x={-100} y={250} r={-3}
              c="rgba(244,240,234,0.04)" fontFamily={PLAYFAIR} />
            <div style={{
              position: "absolute", left: 200, top: 600, width: 700, height: 700,
              background: `radial-gradient(circle, rgba(244,240,234,0.08) 0%, transparent 60%)`,
              borderRadius: "50%",
            }} />
          </div>

          {/* Z1 — Inverted grid + stars */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            {/* Inverted grid lines */}
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.15 }}>
              {Array.from({ length: Math.ceil(H / 30) }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 30} x2={W} y2={i * 30}
                  stroke={GRID_DARK} strokeWidth={0.5} />
              ))}
              {Array.from({ length: Math.ceil(W / 30) }, (_, i) => (
                <line key={`v${i}`} x1={i * 30} y1={0} x2={i * 30} y2={H}
                  stroke={GRID_DARK} strokeWidth={0.5} />
              ))}
            </svg>

            {/* Cream star-bursts */}
            <StarBurst size={350} color={TEXT_CREAM} fl={fl} seed="sb3"
              style={{
                top: -120, left: -120,
                transform: `scale(${interpolate(star1P, [0, 1], [0, 1])})`,
                opacity: star1P,
              }} />
            <StarBurst size={300} color={TEXT_CREAM} fl={fl} seed="sb4"
              style={{
                bottom: -100, right: -100,
                transform: `scale(${interpolate(star2P, [0, 1], [0, 1])})`,
                opacity: star2P,
              }} />
          </div>

          {/* Z2 — Particles */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={10} c={TEXT_CREAM} sp={0.2} sd="s3d" />
          </div>

          {/* Z3 — Text centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "ton cerveau" */}
            <div style={{
              position: "absolute", left: 100, right: 100, top: 650,
              textAlign: "center", opacity: t1Op,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 72, fontWeight: 500,
                fontStyle: "italic", color: TEXT_CREAM,
              }}>ton cerveau</span>
            </div>

            {/* "perd du" */}
            <div style={{
              position: "absolute", left: 100, right: 100, top: 740,
              textAlign: "center", opacity: t2Op,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 54, fontWeight: 400,
                fontStyle: "italic", color: TEXT_CREAM, opacity: 0.8,
              }}>perd du</span>
            </div>

            {/* "VOLUME" accent */}
            <div style={{
              position: "absolute", left: 100, right: 100, top: 820,
              textAlign: "center",
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "center center",
                }}>
                  <span style={{
                    fontFamily: PLAYFAIR, fontSize: 144, fontWeight: 800,
                    fontStyle: "italic", color: TEXT_CREAM,
                    textShadow: `0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)`,
                    letterSpacing: "-0.02em",
                  }}>VOLUME</span>
                </div>
              </ChromaticAberration>
            </div>

            {/* Lower-third: thin accent line */}
            <div style={{
              position: "absolute", left: 300, right: 300, top: 1400,
              height: 2, backgroundColor: TEXT_CREAM, opacity: 0.3,
            }} />
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={TEXT_CREAM} sd="bk3" />
          </div>
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={TEXT_CREAM} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 4 — CONCLUSION: Text-grid + brain scan image
// Layout: image top, staircase text bottom
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 180;
  const END = 242;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ═══ CAMERA ═══
  const wX = noise2D("c4x", fl * 0.012, 0) * 10;
  const wY = noise2D("c4y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c4r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Fade-out exit
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.05;
  const eB = eP * 6;
  const fadeOut = 1 - eP;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;

  // S-line
  const sLineDelay = 22;

  // Star-burst
  const starP = sp(fl, 24, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  // Text
  const t1P = sp(fl, 7, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t1Op = interpolate(t1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t1Y = interpolate(t1P, [0, 1], [20, 0], { extrapolateRight: "clamp" });

  // "CHARGE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = cFlash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";

  // "mentale."
  const t3P = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t3Op = interpolate(t3P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t3Y = interpolate(t3P, [0, 1], [20, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>
        <div style={{ opacity: contentOp }}>
          {/* Z0 — Deep background */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}>
            <Ghost t="MENTAL" f={fl} s="g4m" fs={350} x={-50} y={200} r={3}
              c="rgba(168,25,46,0.03)" fontFamily={PLAYFAIR} />
            <div style={{
              position: "absolute", left: 250, top: 400, width: 600, height: 600,
              background: `radial-gradient(circle, ${PRIMARY}08 0%, transparent 60%)`,
              borderRadius: "50%",
            }} />
          </div>

          {/* Z1 — Grid & decorative */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}>
            <GridRect x={180} y={200} w={500} h={650} />
            <DiagonalLight fl={fl} />
            <CurvedSLine fl={fl} delay={sLineDelay} x1={800} y1={300} x2={700} y2={1700} />

            {/* Star-burst bottom-left */}
            <StarBurst size={320} color={PRIMARY} fl={fl} seed="sb5"
              style={{
                bottom: -110, left: -110,
                transform: `scale(${interpolate(starP, [0, 1], [0, 1])})`,
                opacity: starP,
              }} />
          </div>

          {/* Z2 — Brain scan image + dots */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}>
            <Dots f={fl} n={14} c={TEXT_DARK} sp={0.2} sd="s4d" />
            <div style={{ position: "absolute", left: 220, top: 250 }}>
              <AnimatedImage src="generated/brain-scan.png"
                entrance="parallax-rise" width={460} height={520}
                delay={START + 2} exitFrame={END - 8} seed="scan1"
                shadow borderRadius="12px"
                springConfig={{ stiffness: 80, damping: 16, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "gère ta" */}
            <div style={{
              position: "absolute", left: 100, top: 1050,
              opacity: t1Op, transform: `translateY(${t1Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 54, fontWeight: 400,
                fontStyle: "italic", color: TEXT_LIGHT,
              }}>gère ta</span>
            </div>

            {/* "CHARGE" accent */}
            <div style={{
              position: "absolute", left: 90, right: 80, top: 1120,
            }}>
              <ChromaticAberration intensity={accentChroma}>
                <div style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}>
                  <span style={{
                    fontFamily: PLAYFAIR, fontSize: 120, fontWeight: 800,
                    fontStyle: "italic",
                    color: cFlash < 1 ? TEXT_DARK : PRIMARY,
                    textShadow: accentGlow,
                    letterSpacing: "-0.02em",
                  }}>CHARGE</span>
                </div>
              </ChromaticAberration>
            </div>

            {/* "mentale." */}
            <div style={{
              position: "absolute", left: 160, top: 1270,
              opacity: t3Op, transform: `translateY(${t3Y}px)`,
            }}>
              <span style={{
                fontFamily: PLAYFAIR, fontSize: 84, fontWeight: 700,
                fontStyle: "italic", color: TEXT_DARK,
                letterSpacing: "-0.01em",
              }}>mentale.</span>
            </div>

            {/* Lower-third dot cluster */}
            <div style={{
              position: "absolute", left: 400, top: 1550,
              display: "flex", gap: 16, opacity: 0.35,
            }}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  backgroundColor: TEXT_DARK,
                  opacity: interpolate(sp(fl, 26 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]),
                }} />
              ))}
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{
            position: "absolute", inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk4" />
          </div>
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.3)" />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const GridBurstIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />

      {/* White flash transitions between scenes */}
      <WhiteFlash frame={frame} center={58} duration={8} />
      <WhiteFlash frame={frame} center={178} duration={8} />
    </AbsoluteFill>
  );
};
