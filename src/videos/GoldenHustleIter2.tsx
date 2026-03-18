/**
 * GoldenHustleIter2 — "Senior dev supprime plus"
 * Golden Hustle iteration 2/5 — soustraction/épuration/expertise
 * Transcription: « Un développeur senior écrit moins de code qu'un junior.
 * Il supprime plus. La qualité, c'est ce que tu enlèves. »
 *
 * CORRECTIONS ITER1:
 * - Hero fills 65-80% frame height (1400px)
 * - Frame 0 content visible at 0.6 opacity
 * - Blob: scene visible under blob at coverage 0.5
 * - Layout varied: right-asymmetric / top-full / center-large
 * - Text entrances varied: SplitReveal / scale-explode / fade-up
 * - Text scrim opacity 0.65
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
import { AnimatedImage } from "../lib/visuals";
import { SplitReveal, sp } from "../lib/toolkit";
import { eOut, eAccel } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: bebas } = loadBebas("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (Golden Hustle) ───────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED_ACCENT = "#D43030";
const W = 1080;
const H = 1920;

// ═════════════════════════════════════════════════════════════════════════════
// CODE LINES SVG — animated strikethrough
// ═════════════════════════════════════════════════════════════════════════════
const CodeLines: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const lines = [
    { y: 0, w: 0.85, delay: 0 },
    { y: 50, w: 0.6, delay: 3 },
    { y: 100, w: 0.95, delay: 6 },
    { y: 150, w: 0.5, delay: 9 },
    { y: 200, w: 0.75, delay: 12 },
    { y: 250, w: 0.4, delay: 15 },
    { y: 300, w: 0.88, delay: 18 },
    { y: 350, w: 0.55, delay: 21 },
    { y: 400, w: 0.7, delay: 24 },
    { y: 450, w: 0.45, delay: 27 },
  ];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <filter id="code-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={NEON} floodOpacity="0.3" />
        </filter>
      </defs>
      {lines.map((line, i) => {
        // Code line (gold)
        const lineW = width * line.w;
        const lineOp = interpolate(frame, [line.delay, line.delay + 8], [0, 0.6], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        // Strikethrough (red) — delayed
        const strikeDelay = line.delay + 15;
        const strikeP = interpolate(frame, [strikeDelay, strikeDelay + 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        // Fade after strike
        const fadeOp = strikeP > 0.8
          ? interpolate(strikeP, [0.8, 1], [1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : 1;

        return (
          <g key={i} opacity={lineOp * fadeOp}>
            {/* Code line */}
            <rect
              x={40 + (i % 3) * 30}
              y={line.y + 18}
              width={lineW - 40 - (i % 3) * 30}
              height={6}
              rx={3}
              fill={NEON}
              opacity={0.5}
            />
            {/* Indent blocks */}
            <rect
              x={40 + (i % 3) * 30}
              y={line.y + 30}
              width={lineW * 0.3}
              height={4}
              rx={2}
              fill={TX_PRIMARY}
              opacity={0.25}
            />
            {/* Strikethrough */}
            {strikeP > 0 && (
              <line
                x1={30}
                y1={line.y + 22}
                x2={30 + (lineW - 20) * strikeP}
                y2={line.y + 22}
                stroke={RED_ACCENT}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={0.8}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// DIAMOND SHAPE — refined quality metaphor
// ═════════════════════════════════════════════════════════════════════════════
const DiamondShape: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;
  const breathe = Math.sin(frame * 0.04) * 0.01;
  const glowPulse = 0.4 + Math.sin(frame * 0.08) * 0.1;

  // Diamond points (octagonal gem)
  const pts = [
    [cx, cy - r],
    [cx + r * 0.7, cy - r * 0.4],
    [cx + r, cy],
    [cx + r * 0.7, cy + r * 0.4],
    [cx, cy + r],
    [cx - r * 0.7, cy + r * 0.4],
    [cx - r, cy],
    [cx - r * 0.7, cy - r * 0.4],
  ];
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";

  // Internal facet lines
  const facets = [
    [pts[0], [cx, cy]],
    [pts[2], [cx, cy]],
    [pts[4], [cx, cy]],
    [pts[6], [cx, cy]],
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ transform: `scale(${1 + breathe})` }}>
      <defs>
        <filter id="diamond-glow">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <radialGradient id="diamond-halo" cx="50%" cy="50%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.2" />
          <stop offset="50%" stopColor={NEON} stopOpacity="0.05" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="diamond-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1A1500" />
          <stop offset="40%" stopColor="#0a0804" />
          <stop offset="100%" stopColor="#1A1500" />
        </linearGradient>
      </defs>
      {/* Halo */}
      <circle cx={cx} cy={cy} r={r * 1.3} fill="url(#diamond-halo)" />
      {/* Glow outline */}
      <path d={pathD} fill="none" stroke={NEON} strokeWidth={3}
        filter="url(#diamond-glow)" opacity={glowPulse} />
      {/* Main fill */}
      <path d={pathD} fill="url(#diamond-fill)" stroke={NEON} strokeWidth={4} />
      {/* Facets */}
      {facets.map((f, i) => (
        <line key={i} x1={f[0][0]} y1={f[0][1]} x2={f[1][0]} y2={f[1][1]}
          stroke={NEON} strokeWidth={1} opacity={0.25} />
      ))}
      {/* Highlight */}
      <path
        d={`M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${cx} ${cy} Z`}
        fill={NEON} opacity={0.06}
      />
      {/* Outer ring deco */}
      <circle cx={cx} cy={cy} r={r * 1.1} fill="none" stroke={NEON}
        strokeWidth={1} opacity={0.15} strokeDasharray="8 12" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION (improved — scene visible under blob at coverage 0.5)
// ═════════════════════════════════════════════════════════════════════════════
const BlobTransition: React.FC<{
  frame: number;
  startFrame: number;
  duration: number;
  fromDirection?: "left" | "right" | "top";
}> = ({ frame, startFrame, duration, fromDirection = "left" }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;

  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);

  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) })
    : fl <= holdEnd
    ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  if (coverage < 0.01) return null;

  const offsetX = fromDirection === "left" ? -200 : fromDirection === "right" ? 200 : 0;
  const offsetY = fromDirection === "top" ? -300 : 0;
  const cx = 540 + offsetX * (1 - coverage);
  const cy = 960 + offsetY * (1 - coverage);
  const baseR = 1300 * coverage;

  const points = 24;
  const pathParts: string[] = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const noiseVal = noise2D("blb2", i * 0.35, (fl + startFrame) * 0.025);
    const r = baseR * (1 + noiseVal * 0.4);
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    pathParts.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
  }
  pathParts.push("Z");

  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="blob2-feather"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        <path d={pathParts.join(" ")} fill="#6B5A1A" filter="url(#blob2-feather)" opacity={0.6} />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={pathParts.join(" ")} fill={BLOB_COLOR} opacity={0.92} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: Developer silhouette RIGHT + text LEFT
// Layout: hero-right-asymmetric (VARIED from iter1 centered)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 82;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("gh2s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh2s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh2s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from RIGHT (varied from iter1 left)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Camera exit — LEFT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * -180;
  const eS = 1 + eP * 0.12;
  const eRot = eP * -2;
  const eB = eP * 20;

  // Shake on "SENIOR" (fl=10)
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // CORRECTION ITER1: contentOp starts at 0.6 (not 0)
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Hero entrance — snappy
  const heroP = sp(fl, 0, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const heroScale = interpolate(heroP, [0, 1], [0.9, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.1], [0.6, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(fl * 0.06) * 3;

  // "MOINS DE CODE" — CharStagger-like progressive
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1x = interpolate(t1, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "SENIOR" — SplitReveal style (scale Y from center)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScaleY = interpolate(accentP, [0, 1], [0, 1]);
  const accentScaleX = interpolate(accentP, [0, 1], [1.4, 1]);
  const accentOp = interpolate(accentP, [0, 0.05], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 — Ghost */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="CODE" f={fl} s="gh2g1" fs={350} x={-80} y={250} r={-4}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{
            position: "absolute", left: 200, top: 700, width: 500, height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${NEON}12 0%, transparent 65%)`,
          }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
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

        {/* Z2 — Developer hero RIGHT (CORRECTION: 1400px tall, asymmetric) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="gh2d1" />
          <div style={{
            position: "absolute", left: 300, top: 150 + breathe,
            transform: `scale(${heroScale})`,
            opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.3))`,
            transformOrigin: "center center",
          }}>
            <AnimatedImage
              src="generated/dev-standing.png"
              entrance="fade-float"
              width={700} height={1400}
              delay={START} exitFrame={END - 8}
            />
          </div>
        </div>

        {/* Text scrim — CORRECTION: opacity 0.65 */}
        <div style={{
          position: "absolute", left: 0, top: 850, width: W, height: 600,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 35%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text LEFT aligned (VARIED from iter1 centered) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "MOINS DE CODE" */}
          <div style={{
            position: "absolute", top: 980, left: 100, right: 200,
            transform: `translateX(${t1x}px)`,
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: bebas, fontWeight: 400, fontSize: 80,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
              letterSpacing: "-0.01em",
            }}>
              MOINS DE CODE
            </span>
          </div>

          {/* "SENIOR" — SplitReveal style */}
          <div style={{
            position: "absolute", top: 1100, left: 100, right: 200,
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scaleY(${accentScaleY}) scaleX(${accentScaleX})`,
                opacity: accentOp,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 150,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  SENIOR
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="gh2bk1" />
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
// SCENE 2 — CONTENT: Code lines + strikethrough + "SUPPRIME"
// Layout: hero-top-full + text-bottom (VARIED from iter1 cards-zigzag)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 78;
  const END = 168;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("gh2s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh2s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh2s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from BOTTOM (varied from iter1)
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [90, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Exit — RIGHT-DOWN
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eYv = eP * 200;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 2;
  const eB = eP * 20;

  // Shake on "SUPPRIME" (fl=20)
  const IMPACT = 20;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "SUPPRIME" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25` : "none";

  // "IL" small text
  const t1 = sp(fl, 14, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="DELETE" f={fl} s="gh2g2" fs={280} x={-50} y={180} r={-3}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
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
          {/* Eraser illustration behind code */}
          <div style={{
            position: "absolute", left: 240, top: 200,
            opacity: interpolate(fl, [0, 20], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            <AnimatedImage
              src="generated/eraser-tool.png"
              entrance="fade-float"
              width={600} height={600}
              delay={START} exitFrame={END - 6}
            />
          </div>
        </div>

        {/* Z2 — Code lines with strikethrough */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="gh2d2" />
          <div style={{ position: "absolute", left: 100, top: 300 }}>
            <CodeLines frame={fl} width={880} height={550} />
          </div>
        </div>

        {/* Text scrim */}
        <div style={{
          position: "absolute", left: 0, top: 950, width: W, height: 600,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 30%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "IL" */}
          <div style={{
            position: "absolute", top: 1100, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`,
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 60,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8)",
            }}>
              IL
            </span>
          </div>

          {/* "SUPPRIME" accent */}
          <div style={{
            position: "absolute", top: 1200, left: 80, right: 80, textAlign: "center",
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
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  SUPPRIME
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="gh2bk2" />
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
// SCENE 3 — PUNCH: Diamond shape + "QUALITÉ" / "ENLÈVES"
// Layout: hero-center-large + text-overlay (VARIED from iter1)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 164;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("gh2s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh2s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh2s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from LEFT (varied)
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit — fade-zoom
  const eP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 8;
  const exitOp = 1 - eP;

  // Shake on "ENLÈVES" (fl=12)
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) * exitOp;

  // Diamond hero entrance
  const diamP = sp(fl, 0, fps, { stiffness: 200, damping: 15, mass: 0.8 });
  const diamScale = interpolate(diamP, [0, 1], [0.4, 1]);
  const diamOp = interpolate(diamP, [0, 0.08], [0.6, 1], { extrapolateRight: "clamp" });
  const diamRot = interpolate(diamP, [0, 1], [45, 0]);

  // "CE QUE TU" fade-up
  const t1 = sp(fl, 5, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "ENLÈVES" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="QUALITY" f={fl} s="gh2g3" fs={380} x={-100} y={300} r={-5}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{
            position: "absolute", left: 340, top: 500, width: 400, height: 400,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${NEON}15 0%, transparent 60%)`,
          }} />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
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

        {/* Z2 — Diamond hero */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={18} c={NEON} sp={0.3} sd="gh2d3" />
          <div style={{
            position: "absolute", left: 540 - 375, top: 350,
            transform: `scale(${diamScale}) rotate(${diamRot}deg)`,
            opacity: diamOp,
            transformOrigin: "center center",
            filter: `drop-shadow(0 0 15px ${NEON}) drop-shadow(0 0 30px rgba(255,228,77,0.25))`,
          }}>
            <DiamondShape frame={fl} size={750} />
          </div>
        </div>

        {/* Text scrim */}
        <div style={{
          position: "absolute", left: 0, top: 900, width: W, height: 650,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.65) 25%, rgba(10,8,0,0.7) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text centered */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1050, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`,
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontSize: 60,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
            }}>
              CE QUE TU
            </span>
          </div>

          <div style={{
            position: "absolute", top: 1170, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 162,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  ENLÈVES
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={NEON} sd="gh2bk3" />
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
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_BOTTOM, overflow: "hidden" }}>
      <Scene1 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={70} duration={22} fromDirection="right" />
      <Scene2 frame={frame} fps={fps} />
      <BlobTransition frame={frame} startFrame={156} duration={22} fromDirection="top" />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
