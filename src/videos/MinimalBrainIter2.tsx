/**
 * MinimalBrainIter2 — Pupil dilation when you love someone
 * Design: minimal-brain | Iteration 2/5
 * Transcript: « Tes pupilles se dilatent quand tu regardes quelqu'un que tu aimes.
 * C'est involontaire. Le corps ne ment jamais. »
 *
 * ITER1 FIXES APPLIED:
 * - Ghost text color #d5d5d5 (visible on white bg)
 * - NO SplitReveal (use manual stagger instead)
 * - Scene overlap 4 frames (no dead white frames)
 * - Lower-third filler in every scene
 * - Dot-grid SVG with intersection dots, opacity 0.2
 *
 * Layout: S1=hero-reveal, S2=asymmetric-classic, S3=hero-bottom-anchor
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
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/design";
import { CharStagger, TextScramble } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

// ─── PALETTE (minimal-brain) ────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#1a1a1a";
const TX_GHOST = "#d5d5d5"; // FIX iter1: visible ghost on white bg
const ACCENT = "#d4382c";
const DECO = "#c8c8c8";
const ZIGZAG = "#2a2a2a";

// ─── EASINGS ────────────────────────────────────────────────────────────────
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

const W = 1080;
const H = 1920;

// ═══════════════════════════════════════════════════════════════════════════
// DOT GRID — SVG line grid with intersection dots (FIX iter1)
// ═══════════════════════════════════════════════════════════════════════════
const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.2 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke={DECO} strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={DECO} strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill={DECO} />
      )),
    )}
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// SWOOSH CURVE
// ═══════════════════════════════════════════════════════════════════════════
const SwooshCurve: React.FC<{ side: "left" | "right" }> = ({ side }) => {
  const d = side === "left"
    ? "M 0 200 C 80 400, 180 1000, 60 1700"
    : "M 1080 200 C 1000 400, 900 1000, 1020 1700";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`sw2-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0e0e0" />
          <stop offset="100%" stopColor="#d0d0d0" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <path d={d} stroke={`url(#sw2-${side})`} strokeWidth={200} fill="none" opacity={0.45} />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// ACCENT DASHED CIRCLE
// ═══════════════════════════════════════════════════════════════════════════
const AccentCircle: React.FC<{ x: number; y: number; size: number; frame: number }> = ({
  x, y, size, frame,
}) => (
  <svg
    width={size} height={size} viewBox="0 0 200 200"
    style={{
      position: "absolute", left: x - size / 2, top: y - size / 2,
      transform: `rotate(${frame * 0.5}deg)`, pointerEvents: "none",
    }}
  >
    <circle cx={100} cy={100} r={90} fill={`${ACCENT}18`} stroke={DECO}
      strokeWidth={1.5} strokeDasharray="12 8" />
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// ZIGZAG DECOR
// ═══════════════════════════════════════════════════════════════════════════
const ZigzagDecor: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <svg width={40} height={40} viewBox="0 0 40 40"
    style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <polyline points="0,10 10,0 20,10 30,0 40,10" stroke={ZIGZAG} strokeWidth={2} fill="none" />
    <polyline points="0,30 10,20 20,30 30,20 40,30" stroke={ZIGZAG} strokeWidth={2} fill="none" />
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// LOWER-THIRD FILLER (FIX iter1: always present)
// ═══════════════════════════════════════════════════════════════════════════
const LowerFiller: React.FC<{ label: string; y?: number }> = ({ label, y = 1500 }) => (
  <>
    <div style={{
      position: "absolute", top: y, left: 200, right: 200,
      height: 1, backgroundColor: DECO, opacity: 0.5,
    }} />
    <div style={{
      position: "absolute", top: y + 30, left: 0, right: 0,
      textAlign: "center", opacity: 0.4,
    }}>
      <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 700, color: TX, letterSpacing: 3 }}>
        {label}
      </span>
    </div>
  </>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK — Hero-reveal layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 82;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb2c1x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb2c1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb2c1r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Exit LEFT-UP
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * -180;
  const eS = 1 + eP * 0.15;
  const eRot = eP * -2;
  const eB = eP * 20;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── "tes pupilles" setup text ──
  const setupP = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [-20, 0], { extrapolateRight: "clamp", easing: eOut });

  // ── ACCENT "DILATENT" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // ── "quand tu aimes" support ──
  const supP = sp(fl, 18, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const supY = interpolate(supP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });

  // ── Accent circle ──
  const acCircP = sp(fl, 6, fps, { stiffness: 80, damping: 16, mass: 1 });
  const acCircScale = interpolate(acCircP, [0, 1], [0.4, 1], { extrapolateRight: "clamp" });
  const acCircOp = interpolate(acCircP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="regard" f={fl} s="mb2g1" fs={140} x={-60} y={300} r={-2}
            c={TX_GHOST} fontFamily={inter} />
          <div style={{
            position: "absolute", left: 300, top: 450, width: 500, height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${ACCENT}08 0%, transparent 70%)`,
          }} />
        </div>

        {/* Z1 — Grid & deco */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={TX} strokeWidth={0.5} opacity={0.03} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={TX} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
          <ZigzagDecor x={950} y={130} />
        </div>

        {/* Z2 — Visuals */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={12} c={DECO} sp={0.2} sd="mb2d1" />
          {/* Hero eye — center, large */}
          <div style={{ position: "absolute", left: 190, top: 350 }}>
            <AnimatedImage
              src="generated/eye-pupil-dilated.png"
              width={700} height={550}
              entrance="scale-rotate"
              delay={START + 2}
              exitFrame={END - 5}
              float seed="mb2hero1"
              shadow
              springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }}
            />
          </div>
          {/* Accent dashed circle */}
          <div style={{ transform: `scale(${acCircScale})`, opacity: acCircOp }}>
            <AccentCircle x={540} y={620} size={420} frame={fl} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "tes pupilles" */}
          <div style={{
            position: "absolute", top: 200, left: 180,
            opacity: setupOp, transform: `translateY(${setupY}px)`,
          }}>
            <span style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TX }}>
              tes pupilles
            </span>
          </div>

          {/* ACCENT "DILATENT" */}
          <div style={{ position: "absolute", top: 1050, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 80, fontWeight: 900,
                  color: cFlash < 1 ? "#ffffff" : ACCENT,
                  textShadow: acGlow,
                }}>
                  DILATENT
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "quand tu aimes" */}
          <div style={{
            position: "absolute", top: 1160, left: 100, right: 100, textAlign: "center",
            opacity: supOp, transform: `translateY(${supY}px)`,
          }}>
            <span style={{
              fontFamily: playfair, fontStyle: "italic", fontSize: 36,
              fontWeight: 700, color: TX,
            }}>
              quand tu aimes
            </span>
          </div>

          <LowerFiller label="NEUROSCIENCE AFFECTIVE" y={1450} />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb2bk1" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — INVOLONTAIRE — Asymmetric-classic layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 78; // FIX iter1: overlap 4 frames with S1 (82-4=78)
  const END = 162;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb2c2x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb2c2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb2c2r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-DOWN
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * 200;
  const eS = 1 + eP * 0.15;
  const eRot = eP * 2;
  const eB = eP * 20;

  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Category label ──
  const catP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 1 });
  const catOp = interpolate(catP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── Bullets (manual stagger — FIX iter1: NO SplitReveal) ──
  const bullets = ["Automatique", "Instinctif", "Sincère"];

  // ── ACCENT "CORPS" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // ── Accent circle on hero ──
  const acCircP = sp(fl, 4, fps, { stiffness: 80, damping: 16, mass: 1 });
  const acCircOp = interpolate(acCircP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="vérité" f={fl} s="mb2g2" fs={130} x={-80} y={200} r={-3}
            c={TX_GHOST} fontFamily={inter} />
          <div style={{
            position: "absolute", left: 500, top: 300, width: 500, height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${ACCENT}06 0%, transparent 70%)`,
          }} />
        </div>

        {/* Z1 — Grid & deco */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <DotGrid opacity={0.2} />
          <SwooshCurve side="right" />
        </div>

        {/* Z2 — Visuals */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={DECO} sp={0.2} sd="mb2d2" />
          {/* Hero eye — right-center, partially cropped */}
          <div style={{
            position: "absolute", left: 450, top: 250,
            maskImage: "linear-gradient(to right, black 70%, transparent 100%)",
          }}>
            <AnimatedImage
              src="generated/eye-pupil-dilated.png"
              width={800} height={630}
              entrance="mask-horizontal"
              delay={START + 2}
              exitFrame={END - 5}
              float seed="mb2hero2"
              shadow
              springConfig={{ stiffness: 180, damping: 16, mass: 0.7 }}
            />
          </div>
          {/* Accent dashed circle on eye */}
          <div style={{ opacity: acCircOp }}>
            <AccentCircle x={750} y={520} size={350} frame={fl} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Category label */}
          <div style={{
            position: "absolute", top: 550, left: 180, opacity: catOp,
          }}>
            <span style={{
              fontFamily: inter, fontSize: 28, fontWeight: 700,
              color: ACCENT, letterSpacing: 2,
            }}>
              involontaire
            </span>
          </div>

          {/* Bullet list — manual stagger (FIX iter1) */}
          {bullets.map((text, i) => {
            const bulletDelay = 8 + i * 7;
            const bP = sp(fl, bulletDelay, fps, { stiffness: 200, damping: 18, mass: 0.6 });
            const bOp = interpolate(bP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{
                position: "absolute", top: 630 + i * 65, left: 180,
                display: "flex", alignItems: "center", gap: 16,
                opacity: bOp, transform: `translateY(${bY}px)`,
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%", backgroundColor: TX,
                }} />
                <span style={{
                  fontFamily: playfair, fontStyle: "italic", fontSize: 44,
                  fontWeight: 700, color: TX,
                }}>
                  {text}
                </span>
              </div>
            );
          })}

          {/* ACCENT "CORPS" */}
          <div style={{
            position: "absolute", top: 900, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 72, fontWeight: 900,
                  color: cFlash < 1 ? "#ffffff" : ACCENT,
                  textShadow: acGlow,
                }}>
                  CORPS
                </span>
              </div>
            </ChromaticAberration>
          </div>

          <LowerFiller label="PSYCHOLOGIE CORPORELLE" y={1450} />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={DECO} sd="mb2bk2" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — TRUTH — Hero-bottom-anchor layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 158; // FIX iter1: overlap 4 frames with S2 (162-4=158)
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb2c3x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb2c3y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb2c3r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Gentle fade exit
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + skX;
  const camY = wY + fl * 0.2 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── "le corps" setup ──
  const setupP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── ACCENT "NE MENT JAMAIS" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 — Deep background */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="jamais" f={fl} s="mb2g3" fs={140} x={-40} y={200} r={-2}
            c={TX_GHOST} fontFamily={inter} />
        </div>

        {/* Z1 — Grid & deco */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={TX} strokeWidth={0.5} opacity={0.03} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={TX} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
          <ZigzagDecor x={50} y={1700} rot={180} />
        </div>

        {/* Z2 — Visuals */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={10} c={DECO} sp={0.2} sd="mb2d3" />
          {/* Hero eye — bottom-anchor, partially cropped by bottom edge */}
          <div style={{
            position: "absolute", left: 40, top: 1100,
            maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
          }}>
            <AnimatedImage
              src="generated/eye-pupil-dilated.png"
              width={1000} height={820}
              entrance="parallax-rise"
              delay={START + 0}
              exitFrame={END - 4}
              float={false}
              seed="mb2hero3"
              shadow
              springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }}
            />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "le corps" */}
          <div style={{
            position: "absolute", top: 300, left: 100, right: 100, textAlign: "center",
            opacity: setupOp,
          }}>
            <span style={{
              fontFamily: playfair, fontStyle: "italic", fontSize: 48,
              fontWeight: 700, color: TX,
            }}>
              le corps
            </span>
          </div>

          {/* ACCENT "NE MENT JAMAIS" */}
          <div style={{
            position: "absolute", top: 420, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 72, fontWeight: 900,
                  color: cFlash < 1 ? "#ffffff" : ACCENT,
                  textShadow: acGlow, lineHeight: 1.1,
                }}>
                  NE MENT
                  <br />
                  JAMAIS
                </span>
              </div>
            </ChromaticAberration>
          </div>

          <LowerFiller label="VÉRITÉ CORPORELLE" y={1000} />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb2bk3" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════
export const MinimalBrainIter2: React.FC = () => {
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
