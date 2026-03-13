/**
 * PrIter1Pricing — Stop Underpricing (Pitch-Reel template)
 * Iteration 1: Baseline — first pass with pitch-reel design
 * Script: "Stop underpricing yourself. Your skills have real value. Charge what you're worth."
 * 6 seconds = 144 frames @ 24fps, 3 scenes (LIGHT→DARK→LIGHT)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { CharStagger, SplitReveal, ArcEntrance, PerspectiveTilt, MaskExpand, sp, SPRINGS, CounterRoll } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600", "700", "900"], subsets: ["latin"] });

// ─── PALETTE (pitch-reel) ───────────────────────────────────────────────────
const BG_DARK = "#000000";
const BG_LIGHT = "#f2ede6";
const ACCENT = "#e02020";
const WHITE = "#ffffff";
const TX_DARK = "#1a1a1a";
const SUBTLE = "#c0bcb6";
const GHOST_PINK = "#f5c8c8";
const RED_GLOW = "rgba(224,32,32,0.3)";

const FPS = 24;

// ─── CAMERA (always) ────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// Parallax transform per Z-layer
const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const factors = [0.15, 0.3, 0.55, 0, -0.3];
  const f = factors[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── S-CURVE RIBBON (decorative, cream scenes) ──────────────────────────────
const SCurveRibbon: React.FC = () => (
  <svg
    width={1080}
    height={1920}
    style={{ position: "absolute", inset: 0, opacity: 0.15 }}
    viewBox="0 0 1080 1920"
  >
    <path
      d="M540 0 C300 400, 780 600, 540 960 C300 1320, 780 1520, 540 1920"
      stroke={SUBTLE}
      strokeWidth={80}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

// ─── WIREFRAME DOT-GRID ─────────────────────────────────────────────────────
const WireframeGrid: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const gridColor = dark ? "rgba(255,255,255,0.12)" : "#c8c8c8";
  const op = dark ? 0.15 : 0.3;
  return (
    <svg
      width={432}
      height={576}
      style={{ position: "absolute", left: 324, top: 672, opacity: op }}
      viewBox="0 0 432 576"
    >
      {Array.from({ length: 22 }, (_, i) => (
        <line key={`v${i}`} x1={i * 20} y1={0} x2={i * 20} y2={576} stroke={gridColor} strokeWidth={1} />
      ))}
      {Array.from({ length: 29 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 20} x2={432} y2={i * 20} stroke={gridColor} strokeWidth={1} />
      ))}
      {Array.from({ length: 22 }, (_, col) =>
        Array.from({ length: 29 }, (_, row) => (
          <circle key={`d${col}-${row}`} cx={col * 20} cy={row * 20} r={2} fill={gridColor} />
        ))
      )}
    </svg>
  );
};

// ─── BARCODE ORNAMENT ────────────────────────────────────────────────────────
const BarcodeOrnament: React.FC = () => (
  <svg
    width={194}
    height={115}
    style={{ position: "absolute", right: 80, top: 120 }}
    viewBox="0 0 194 115"
  >
    {[2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 3, 2].map((w, i) => (
      <rect
        key={i}
        x={i * 11}
        y={random(`bc${i}`) > 0.5 ? 0 : 8}
        width={w}
        height={28 + random(`bch${i}`) * 8}
        fill={TX_DARK}
        opacity={0.6}
      />
    ))}
  </svg>
);

// ─── HD/4K BADGE BAR ─────────────────────────────────────────────────────────
const BadgeBar: React.FC = () => (
  <div
    style={{
      position: "absolute",
      bottom: "6%",
      left: "30%",
      width: "40%",
      height: "3%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 16,
      fontFamily: inter,
      fontSize: 8,
      color: "#888888",
    }}
  >
    <span>🌐</span>
    <span style={{ border: "1px solid #888", borderRadius: 2, padding: "1px 4px" }}>HD</span>
    <span>VIDEO</span>
    <span style={{ border: "1px solid #888", borderRadius: 2, padding: "1px 4px" }}>4K</span>
  </div>
);

// ─── 3D LIGHTBULB (SVG placeholder — mixed template) ────────────────────────
const Lightbulb3D: React.FC<{ frame: number }> = ({ frame }) => {
  const floatY = Math.sin(frame / 50) * 8;
  const glowPulse = 0.4 + Math.sin(frame * 0.08) * 0.15;

  return (
    <svg width={450} height={550} viewBox="0 0 450 550" style={{ transform: `translateY(${floatY}px)` }}>
      <defs>
        <radialGradient id="bulb-glow" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#fff8e1" stopOpacity={glowPulse} />
          <stop offset="100%" stopColor="#fff8e1" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0f0f0" stopOpacity={0.9} />
          <stop offset="50%" stopColor="#e8e8e8" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#d0d0d0" stopOpacity={0.8} />
        </linearGradient>
      </defs>
      {/* Outer glow */}
      <circle cx={225} cy={220} r={200} fill="url(#bulb-glow)" />
      {/* Glass bulb */}
      <path
        d="M225 30 C130 30, 60 120, 60 220 C60 300, 100 350, 150 380 L150 420 L300 420 L300 380 C350 350, 390 300, 390 220 C390 120, 320 30, 225 30Z"
        fill="url(#glass-grad)"
        stroke="#c0c0c0"
        strokeWidth={2}
      />
      {/* Filament with $ shape */}
      <text
        x={225}
        y={250}
        textAnchor="middle"
        fontSize={120}
        fontFamily={inter}
        fontWeight={900}
        fill="#ffb300"
        opacity={0.7 + Math.sin(frame * 0.1) * 0.15}
      >
        $
      </text>
      {/* Screw base */}
      <rect x={160} y={420} width={130} height={15} rx={3} fill="#b0b0b0" />
      <rect x={165} y={435} width={120} height={12} rx={3} fill="#a0a0a0" />
      <rect x={170} y={447} width={110} height={12} rx={3} fill="#909090" />
      <rect x={175} y={459} width={100} height={15} rx={7} fill="#808080" />
      {/* Specular highlights */}
      <ellipse cx={180} cy={150} rx={30} ry={60} fill="white" opacity={0.25} transform="rotate(-15, 180, 150)" />
      <ellipse cx={300} cy={200} rx={15} ry={40} fill="white" opacity={0.15} transform="rotate(10, 300, 200)" />
    </svg>
  );
};

// ─── HALFTONE BUSINESSMAN SILHOUETTE ────────────────────────────────────────
const HalftoneMan: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame * 0.06) * 1.5;
  const dotSize = 4;
  const spacing = 9;

  // Simple silhouette shape test
  const isInsideSilhouette = (x: number, y: number): boolean => {
    // Head
    if ((x - 250) ** 2 + (y - 80) ** 2 < 45 ** 2) return true;
    // Neck
    if (x > 235 && x < 265 && y > 120 && y < 150) return true;
    // Shoulders + torso (trapezoid)
    if (y > 150 && y < 500) {
      const shoulderW = interpolate(y, [150, 200], [30, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const waistW = interpolate(y, [350, 500], [160, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const w = y < 350 ? shoulderW : waistW;
      if (Math.abs(x - 250) < w / 2) return true;
    }
    // Arms (left)
    if (y > 180 && y < 380) {
      const armX = interpolate(y, [180, 280, 380], [70, 50, 80], { extrapolateRight: "clamp" });
      if (Math.abs(x - armX) < 25) return true;
    }
    // Arms (right)
    if (y > 180 && y < 380) {
      const armX = interpolate(y, [180, 280, 380], [430, 450, 420], { extrapolateRight: "clamp" });
      if (Math.abs(x - armX) < 25) return true;
    }
    // Legs
    if (y > 500 && y < 850) {
      const leftLeg = interpolate(y, [500, 850], [220, 190], { extrapolateRight: "clamp" });
      const rightLeg = interpolate(y, [500, 850], [280, 310], { extrapolateRight: "clamp" });
      if (Math.abs(x - leftLeg) < 30) return true;
      if (Math.abs(x - rightLeg) < 30) return true;
    }
    return false;
  };

  const dots: React.ReactNode[] = [];
  for (let y = 0; y < 900; y += spacing) {
    for (let x = 0; x < 500; x += spacing) {
      if (isInsideSilhouette(x, y)) {
        dots.push(
          <circle key={`${x}-${y}`} cx={x} cy={y} r={dotSize / 2} fill={WHITE} opacity={0.85} />
        );
      }
    }
  }

  return (
    <svg width={500} height={900} viewBox="0 0 500 900" style={{ transform: `translateY(${breathe}px)` }}>
      <defs>
        <filter id="man-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={WHITE} floodOpacity="0.15" />
        </filter>
      </defs>
      <g filter="url(#man-glow)">
        {dots}
      </g>
    </svg>
  );
};

// ─── MONEY BRIEFCASE (SVG placeholder) ──────────────────────────────────────
const Briefcase3D: React.FC<{ frame: number }> = ({ frame }) => {
  const floatY = Math.sin(frame / 50) * 6;

  return (
    <svg width={500} height={400} viewBox="0 0 500 400" style={{ transform: `translateY(${floatY}px)` }}>
      <defs>
        <linearGradient id="case-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0e0e0" />
          <stop offset="50%" stopColor="#c0c0c0" />
          <stop offset="100%" stopColor="#a0a0a0" />
        </linearGradient>
        <filter id="case-shadow">
          <feDropShadow dx="4" dy="8" stdDeviation="12" floodColor="rgba(0,0,0,0.35)" />
        </filter>
      </defs>
      {/* Case body */}
      <rect x={50} y={120} width={400} height={240} rx={12} fill="url(#case-grad)" filter="url(#case-shadow)" />
      {/* Lid (open) */}
      <path d="M50 120 L50 40 Q50 20, 70 20 L430 20 Q450 20, 450 40 L450 120" fill="#d0d0d0" stroke="#b0b0b0" strokeWidth={2} />
      {/* Handle */}
      <path d="M190 20 L190 0 Q190 -10, 200 -10 L300 -10 Q310 -10, 310 0 L310 20" fill="none" stroke="#909090" strokeWidth={6} strokeLinecap="round" />
      {/* Clasps */}
      <rect x={150} y={115} width={30} height={15} rx={3} fill="#808080" />
      <rect x={320} y={115} width={30} height={15} rx={3} fill="#808080" />
      {/* Dollar stacks inside */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={80 + i * 90} y={60 + i * 5} width={70} height={50} rx={4} fill="#4a8f4a" opacity={0.8} />
          <text x={115 + i * 90} y={92 + i * 5} textAnchor="middle" fontSize={24} fill={WHITE} fontFamily={inter} fontWeight={700}>$</text>
        </g>
      ))}
      {/* Specular highlight */}
      <ellipse cx={250} cy={200} rx={150} ry={20} fill={WHITE} opacity={0.08} />
    </svg>
  );
};

// ─── PRICE TAG THREAD ELEMENT ───────────────────────────────────────────────
const PriceTag: React.FC<{ frame: number }> = ({ frame }) => {
  const showP = sp(frame, 8, FPS, SPRINGS.snappy);
  const isDark = frame >= 44 && frame < 92;

  // Price increases across scenes
  const price = frame < 44 ? 15 : frame < 92 ? 50 : 150;
  const priceP = frame < 44
    ? sp(frame, 12, FPS, SPRINGS.elastic)
    : frame < 92
      ? sp(frame, 48, FPS, SPRINGS.elastic)
      : sp(frame, 96, FPS, SPRINGS.elastic);

  const displayPrice = Math.round(interpolate(priceP, [0, 1], [0, price]));

  const tagColor = isDark ? WHITE : TX_DARK;
  const bgColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)";

  return (
    <div
      style={{
        position: "absolute",
        right: 80,
        top: 120,
        zIndex: 15,
        opacity: interpolate(showP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${interpolate(showP, [0, 1], [0.5, 1])})`,
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          borderRadius: 12,
          padding: "8px 18px",
          border: `2px solid ${isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"}`,
        }}
      >
        <div style={{ fontFamily: inter, fontSize: 14, fontWeight: 400, color: tagColor, opacity: 0.6 }}>
          /hour
        </div>
        <div style={{ fontFamily: inter, fontSize: 36, fontWeight: 900, color: tagColor }}>
          ${displayPrice}
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: "Stop UNDERPRICING yourself"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open
  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit
  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s1");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="VALUE" f={fl} s="g1" fs={320} x={-50} y={350} c="rgba(224,32,32,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — Grid + S-curve */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SCurveRibbon />
        <WireframeGrid />
        <BarcodeOrnament />
      </div>

      {/* Z2 — Lightbulb hero */}
      <div
        style={{
          position: "absolute",
          left: 315,
          top: 150,
          transform: pxT(2, cam),
        }}
      >
        <ArcEntrance delay={3} fromX={0} fromY={-120} curvature={0.4} springConfig={SPRINGS.elastic}>
          <Lightbulb3D frame={fl} />
        </ArcEntrance>
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Setup */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <CharStagger
            text="Stop"
            delay={4}
            fontSize={48}
            fontWeight={600}
            fontFamily={inter}
            color={TX_DARK}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
        {/* Accent */}
        <div style={{ position: "absolute", left: 180, top: 1360 }}>
          <ChromaticAberration intensity={interpolate(fl, [12, 15, 22], [0, 1.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            {(() => {
              const ap = sp(fl, 10, FPS, SPRINGS.slam);
              return (
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 72,
                    fontWeight: 900,
                    color: ACCENT,
                    letterSpacing: "-0.03em",
                    transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                    transformOrigin: "center center",
                    filter: `blur(${interpolate(ap, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
                    opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                  }}
                >
                  UNDERPRICING
                </div>
              );
            })()}
          </ChromaticAberration>
        </div>
        {/* Support */}
        <div style={{ position: "absolute", left: 180, top: 1470 }}>
          <CharStagger
            text="yourself."
            delay={16}
            fontSize={40}
            fontWeight={400}
            fontFamily={inter}
            color={TX_DARK}
            from="bottom"
            springConfig={SPRINGS.gentle}
          />
        </div>

        {/* Lower decoration */}
        <div style={{ position: "absolute", left: 180, bottom: 200, right: 180 }}>
          {(() => {
            const dp = interpolate(fl, [20, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
            return (
              <>
                <div style={{ width: "100%", height: 2, backgroundColor: SUBTLE, opacity: dp * 0.4, borderRadius: 1 }}>
                  <div style={{ width: `${dp * 50}%`, height: "100%", backgroundColor: ACCENT, opacity: 0.6, borderRadius: 1 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, opacity: dp }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: ACCENT, opacity: i <= Math.ceil(dp * 3) ? 0.4 : 0.1 }} />
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="bk1" />
      </div>

      <BadgeBar />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: "Your skills have REAL VALUE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "s2");

  // Halftone man entrance
  const manP = sp(fl, 2, FPS, SPRINGS.heavy);
  const manScale = interpolate(manP, [0, 1], [0.85, 1]);
  const manOp = interpolate(manP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // White circle reveal
  const circleP = sp(fl, 8, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_DARK,
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost + glow */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SKILLS" f={fl} s="g2" fs={300} x={40} y={500} c="rgba(224,32,32,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — Grid + particles */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <WireframeGrid dark />
        <Dots f={fl} n={12} c="rgba(224,32,32,0.08)" sd="dt2" />
      </div>

      {/* Z2 — Halftone businessman */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 80,
          transform: pxT(2, cam, `scale(${manScale})`),
          opacity: manOp,
        }}
      >
        <HalftoneMan frame={fl} />

        {/* White circle head with question */}
        <MaskExpand delay={8} shape="circle" springConfig={SPRINGS.snappy} id="head-circle">
          <div
            style={{
              position: "absolute",
              left: 110,
              top: 20,
              width: 280,
              height: 280,
              borderRadius: "50%",
              backgroundColor: WHITE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
            }}
          >
            <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: TX_DARK, textAlign: "center", lineHeight: 1.2 }}>
              But your
            </span>
            <span style={{ fontFamily: inter, fontSize: 32, fontWeight: 900, color: ACCENT, textAlign: "center" }}>
              growth?
            </span>
          </div>
        </MaskExpand>
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <CharStagger
            text="Your skills have"
            delay={6}
            fontSize={40}
            fontWeight={600}
            fontFamily={inter}
            color={WHITE}
            from="bottom"
            springConfig={SPRINGS.snappy}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1380 }}>
          <ChromaticAberration intensity={interpolate(fl, [14, 17, 24], [0, 1.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            {(() => {
              const colorP = interpolate(fl, [10, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const color = colorP < 1 ? GHOST_PINK : ACCENT;
              const ap = sp(fl, 12, FPS, SPRINGS.slam);
              return (
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 64,
                    fontWeight: 900,
                    color,
                    letterSpacing: "-0.02em",
                    transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                    transformOrigin: "center center",
                    filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                    opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                  }}
                >
                  REAL VALUE
                </div>
              );
            })()}
          </ChromaticAberration>
        </div>

        {/* Red backglow behind accent */}
        {fl > 12 && (
          <div
            style={{
              position: "absolute",
              left: 180,
              top: 1350,
              width: 400,
              height: 120,
              background: `radial-gradient(circle, ${RED_GLOW} 0%, transparent 70%)`,
              pointerEvents: "none",
              opacity: interpolate(fl, [12, 20], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        )}

        {/* Lower decoration */}
        <div style={{ position: "absolute", left: 180, bottom: 200, right: 180 }}>
          {(() => {
            const dp = interpolate(fl, [20, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
            return (
              <div style={{ width: "100%", height: 2, backgroundColor: "rgba(255,255,255,0.1)", opacity: dp, borderRadius: 1 }}>
                <div style={{ width: `${dp * 60}%`, height: "100%", backgroundColor: ACCENT, opacity: 0.5, borderRadius: 1 }} />
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c={ACCENT} sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "Charge what YOU'RE WORTH"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [-40, 0]);

  // Slow zoom-in during scene
  const zoomIn = interpolate(fl, [0, E - S], [1, 1.05], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * zoomIn * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="WORTH" f={fl} s="g3" fs={350} x={-40} y={350} c="rgba(224,32,32,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — S-curve + dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SCurveRibbon />
        <Dots f={fl} n={10} c="rgba(224,32,32,0.06)" sd="dt3" />
      </div>

      {/* Z2 — Briefcase hero */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 200,
          transform: pxT(2, cam),
        }}
      >
        <PerspectiveTilt delay={3} axis="y" fromAngle={-90} perspective={800} springConfig={SPRINGS.heavy}>
          <Briefcase3D frame={fl} />
        </PerspectiveTilt>
      </div>

      {/* Sunglasses emoji scatter (depth layers) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {[
          { x: 120, y: 700, size: 60, op: 1, blur: 0 },
          { x: 800, y: 400, size: 40, op: 0.3, blur: 4 },
          { x: 900, y: 900, size: 35, op: 0.25, blur: 6 },
          { x: 50, y: 1100, size: 30, op: 0.2, blur: 8 },
        ].map((emoji, i) => {
          const ep = sp(fl, 6 + i * 3, FPS, SPRINGS.wobbly);
          const driftY = fl * 0.5;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: emoji.x,
                top: emoji.y - driftY * (i === 0 ? 0 : 0.3),
                fontSize: emoji.size,
                opacity: emoji.op * interpolate(ep, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                filter: `blur(${emoji.blur}px)`,
                transform: `scale(${interpolate(ep, [0, 1], [0, 1])}) rotate(${noise2D(`em${i}`, fl * 0.02, 0) * 10}deg)`,
              }}
            >
              😎
            </div>
          );
        })}
      </div>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="Charge what"
            delay={5}
            fontSize={44}
            fontWeight={600}
            fontFamily={inter}
            color={TX_DARK}
            springConfig={SPRINGS.snappy}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1380 }}>
          <ChromaticAberration intensity={interpolate(fl, [12, 15, 22], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            {(() => {
              // Color reveal: ghost pink → accent red
              const colorP = interpolate(fl, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const r = interpolate(colorP, [0, 1], [245, 224]);
              const g = interpolate(colorP, [0, 1], [200, 32]);
              const b = interpolate(colorP, [0, 1], [200, 32]);
              const color = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;

              const ap = sp(fl, 10, FPS, SPRINGS.slam);
              return (
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 64,
                    fontWeight: 900,
                    color,
                    letterSpacing: "-0.02em",
                    transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                    transformOrigin: "center center",
                    filter: `blur(${interpolate(ap, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
                    opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                  }}
                >
                  YOU'RE WORTH
                </div>
              );
            })()}
          </ChromaticAberration>
        </div>

        {/* Lower decoration */}
        <div style={{ position: "absolute", left: 180, bottom: 200, right: 180 }}>
          {(() => {
            const dp = interpolate(fl, [18, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
            return (
              <>
                <div style={{ width: "100%", height: 2, backgroundColor: SUBTLE, opacity: dp * 0.4, borderRadius: 1 }}>
                  <div style={{ width: `${dp * 80}%`, height: "100%", backgroundColor: ACCENT, opacity: 0.7, borderRadius: 1 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, opacity: dp }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: ACCENT, opacity: 0.5 }} />
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="bk3" />
      </div>

      <BadgeBar />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const PrIter1Pricing: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread element — price tag */}
      <PriceTag frame={frame} />

      {/* Global effects */}
      <LightLeak progress={interpolate(frame, [0, 30, 60], [0, 0.3, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.5)" />
    </AbsoluteFill>
  );
};
