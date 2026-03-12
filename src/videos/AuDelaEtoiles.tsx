import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger } from "../lib/toolkit";

// ─── minimal-brain palette ──────────────────────────────────────────
const BG = "#f5f5f5";
const ACCENT = "#d4382c";
const HERO_COL = "#e8706a";
const HERO_SH = "#c94f4a";
const HERO_HL = "#f0918b";
const TX = "#1a1a1a";
const SUBTLE = "#d5d5d5";
const GRID_DOT = "#c8c8c8";
const PIN_COL = "#b0b0b0";
const ZIG_COL = "#2a2a2a";
const WHITE = "#ffffff";

// ─── Fonts ──────────────────────────────────────────────────────────
const { fontFamily: INTER } = loadInter("normal", {
  weights: ["400", "900"], subsets: ["latin"],
});
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", {
  weights: ["700"], subsets: ["latin"],
});

// ─── CelestialRing Hero (armillary sphere) ──────────────────────────
const CelestialRing: React.FC<{
  size: number; grey: number; frame: number; style?: React.CSSProperties;
}> = ({ size, grey, frame, style }) => {
  const floatY = Math.sin(frame * 0.07) * 5;
  const floatR = Math.sin(frame * 0.05) * 2;
  const innerSpin = frame * 0.4;
  return (
    <div style={{
      width: size, height: size,
      transform: `translateY(${floatY}px) rotate(${floatR}deg)`,
      filter: `grayscale(${grey}) drop-shadow(0px 10px 12px rgba(0,0,0,0.06))`,
      ...style,
    }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        <defs>
          <radialGradient id="cr-grad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor={HERO_HL} />
            <stop offset="55%" stopColor={HERO_COL} />
            <stop offset="100%" stopColor={HERO_SH} />
          </radialGradient>
        </defs>
        {/* Outer ring */}
        <circle cx={100} cy={100} r={88} fill="none" stroke={HERO_COL}
          strokeWidth={3.5} opacity={0.85} />
        {/* Middle tilted ellipse */}
        <ellipse cx={100} cy={100} rx={72} ry={30} fill="none"
          stroke={HERO_COL} strokeWidth={2.5} opacity={0.6}
          transform={`rotate(${22 + Math.sin(innerSpin * 0.02) * 3}, 100, 100)`} />
        {/* Inner tilted ellipse (counter) */}
        <ellipse cx={100} cy={100} rx={58} ry={22} fill="none"
          stroke={HERO_SH} strokeWidth={1.8} opacity={0.45}
          transform={`rotate(${-18 + Math.sin(innerSpin * 0.015) * 2}, 100, 100)`} />
        {/* Center orb */}
        <circle cx={100} cy={100} r={14} fill="url(#cr-grad)" />
        <circle cx={96} cy={96} r={5} fill={HERO_HL} opacity={0.5} />
        {/* Cardinal points */}
        {[0, 90, 180, 270].map((a, i) => {
          const rad = (a * Math.PI) / 180;
          return (
            <circle key={i} cx={100 + 88 * Math.cos(rad)} cy={100 + 88 * Math.sin(rad)}
              r={3} fill={HERO_COL} opacity={0.35} />
          );
        })}
        {/* Decorative ray ticks */}
        {[45, 135, 225, 315].map((a, i) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line key={i}
              x1={100 + 78 * Math.cos(rad)} y1={100 + 78 * Math.sin(rad)}
              x2={100 + 92 * Math.cos(rad)} y2={100 + 92 * Math.sin(rad)}
              stroke={HERO_SH} strokeWidth={1.2} opacity={0.25} />
          );
        })}
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "L'espace est INFINI" + "s'étend sans fin"
// Layout: diagonal-weighted (hero top-right, text bottom-left)
// Camera: zoom-out reveal from LEFT | Exit: RIGHT-UP
// Reveal: scale-explode on "INFINI"
// ═════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 84;
  if (frame > END) return null;
  const fl = frame;

  // ══ CAMERA ══════════════════════════════════════════════════════════
  const wX = noise2D("c1x", fl * 0.015, 0) * 12;
  const wY = noise2D("c1y", fl * 0.012, 0.5) * 8;
  const wR = noise2D("c1r", fl * 0.01, 0.3) * 0.5;
  const wZ = 1 + Math.sin(fl * 0.06) * 0.004;

  // Open — zoom-out reveal from LEFT
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.6, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-150, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [15, 3, 0], { extrapolateRight: "clamp" });

  // Exit — accelerate RIGHT-UP
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 600;
  const eY = eP * -400;
  const eS = 1 + eP * 0.3;
  const eRot = eP * 3;
  const eB = eP * 25;

  // Shake on INFINI (frame 10)
  const IMPACT1 = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT1) / 10);
  const skX = fl >= IMPACT1 ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT1 ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ══ HERO — CelestialRing entrance ═════════════════════════════════
  const heroP = sp(fl, 2, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const heroOp = interpolate(heroP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const heroScale = interpolate(heroP, [0, 1], [0.5, 1], { extrapolateRight: "clamp", easing: eOutBack });

  // Pin-needle
  const pinOp = interpolate(fl, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ghost watermark fade
  const ghostOp = interpolate(fl, [5, 20], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Swoosh draw-on
  const swooshDraw = interpolate(fl, [8, 40], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });

  // Zigzag corners
  const zigP = sp(fl, 5, fps, { stiffness: 180, damping: 18, mass: 0.6 });
  const zigSlide = interpolate(zigP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const zigOp = interpolate(zigP, [0, 0.5], [0, 0.7], { extrapolateRight: "clamp" });

  // Dot-grid fade
  const dotGridOp = interpolate(fl, [6, 22], [0, 0.25], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ══ TEXT — "l'espace est" setup ═══════════════════════════════════
  const t1P = sp(fl, 4, fps, { stiffness: 80, damping: 22, mass: 1 });
  const t1Y = interpolate(t1P, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1Op = interpolate(t1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "INFINI" scale-explode accent
  const t2P = sp(fl, IMPACT1, fps, { stiffness: 300, damping: 10, mass: 1.3 });
  const t2S = interpolate(t2P, [0, 1], [4, 1], { extrapolateRight: "clamp" });
  const t2Op = interpolate(t2P, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2Bl = interpolate(t2P, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
  const t2Chroma = interpolate(t2P, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const t2Col = interpolate(fl, [IMPACT1 + 2, IMPACT1 + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow1 = t2Col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // "s'étend sans fin" support
  const t3P = sp(fl, 22, fps, { stiffness: 60, damping: 22, mass: 1.2 });
  const t3Y = interpolate(t3P, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const t3Op = interpolate(t3P, [0, 0.5], [0, 0.7], { extrapolateRight: "clamp" });

  // Expanding ring on accent
  const ringP = sp(fl, IMPACT1, fps, { stiffness: 30, damping: 20, mass: 1 });
  const ringOp = interpolate(ringP, [0.1, 0.5, 1], [0, 0.35, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Coral glow pulse
  const glowPulse = 0.025 + Math.sin(fl * 0.06) * 0.01;

  // LightLeak
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background (parallax 0.15x, blur 4px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="VIDE" f={fl} s="g1" fs={400} x={-60} y={350} r={-4}
            c={SUBTLE} fontFamily={INTER} />
          <div style={{
            position: "absolute", left: 400, top: 500, width: 700, height: 700,
            background: `radial-gradient(circle, rgba(232,112,106,${glowPulse}) 0%, transparent 60%)`,
            borderRadius: "50%", opacity: ghostOp,
          }} />
        </div>

        {/* Z1 — Grid & decorative (parallax 0.3x, blur 1.5px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          {/* Grid lines */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
          </svg>
          {/* Dot-grid left half */}
          <div style={{
            position: "absolute", left: 0, top: 0, width: "50%", height: "100%",
            opacity: dotGridOp, pointerEvents: "none",
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "22px 22px",
          }} />
          {/* Swoosh curve right */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M 940 200 Q 1000 960 940 1720" fill="none" stroke="#e0e0e0"
              strokeWidth={1.5} opacity={0.3}
              strokeDasharray={1580} strokeDashoffset={1580 * (1 - swooshDraw)} />
          </svg>
        </div>

        {/* Z2 — Visuels principaux (parallax 0.55x, sharp) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={GRID_DOT} sp={0.25} sd="s1d" />

          {/* CelestialRing hero — top-right diagonal */}
          <div style={{
            position: "absolute", left: 640, top: 380,
            opacity: heroOp, transform: `scale(${heroScale})`,
            transformOrigin: "60px 60px",
          }}>
            <CelestialRing size={130} grey={1} frame={fl} />
          </div>

          {/* Pin-needle under hero */}
          <div style={{
            position: "absolute", left: 700 - 1, top: 520,
            display: "flex", flexDirection: "column", alignItems: "center",
            opacity: pinOp,
          }}>
            <svg width={14} height={10} viewBox="0 0 14 10">
              <polygon points="0,0 14,0 7,10" fill={PIN_COL} />
            </svg>
            <div style={{ width: 2, height: 220, backgroundColor: PIN_COL }} />
          </div>

          {/* Zigzag top-left */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", left: 85 + zigSlide, top: 160,
            opacity: zigOp,
          }}>
            <polyline points="0,10 10,2 20,10 30,2 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>
          {/* Zigzag bottom-right */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", right: 85 - zigSlide, bottom: 400,
            opacity: zigOp,
          }}>
            <polyline points="0,10 10,18 20,10 30,18 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>

          {/* Expanding ring on INFINI */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={540} cy={960} r={200 * ringP} fill="none"
              stroke={ACCENT} strokeWidth={2} opacity={ringOp} />
            <circle cx={540} cy={960} r={260 * ringP} fill="none"
              stroke={ACCENT} strokeWidth={1} opacity={ringOp * 0.5} />
          </svg>
        </div>

        {/* Z3 — Text (no parallax, safe zone) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "l'espace est" — setup label */}
          <div style={{
            position: "absolute", top: 820, left: 100,
            transform: `translateY(${t1Y}px)`, opacity: t1Op,
          }}>
            <span style={{
              fontSize: 22, fontFamily: INTER, fontWeight: 400,
              color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const,
            }}>
              l'espace est
            </span>
          </div>

          {/* "INFINI" — scale-explode accent */}
          <ChromaticAberration intensity={t2Chroma}>
            <div style={{
              position: "absolute", top: 870, left: 80, right: 80,
              textAlign: "left",
              transform: `scale(${t2S})`,
              opacity: t2Op,
              filter: t2Bl > 0.1 ? `blur(${t2Bl}px)` : undefined,
              transformOrigin: "left center",
            }}>
              <span style={{
                fontSize: 80, fontFamily: PLAYFAIR, fontStyle: "italic",
                fontWeight: 700,
                color: t2Col < 1 ? TX : ACCENT,
                textShadow: accentGlow1,
              }}>
                infini
              </span>
            </div>
          </ChromaticAberration>

          {/* "s'étend sans fin" — support text */}
          <div style={{
            position: "absolute", top: 980, left: 100,
            transform: `translateY(${t3Y}px)`, opacity: t3Op,
          }}>
            <span style={{
              fontSize: 20, fontFamily: INTER, fontWeight: 400,
              color: TX, opacity: 0.5,
            }}>
              il s'étend sans fin
            </span>
          </div>
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x inverse, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={GRID_DOT} sd="bk1" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={HERO_COL} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(200,196,190,0.4)" />
      <Grain opacity={0.03} />
      <Vignette i={0.05} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 2 — DEVELOPMENT: "Au-delà des ÉTOILES"
// Layout: split-horizontal (hero left large coral, text right)
// Camera: swing-in from RIGHT | Exit: LEFT-UP
// Reveal: CharStagger "rotate" on "ÉTOILES"
// ═════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 80; const END = 164;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ══ CAMERA ══════════════════════════════════════════════════════════
  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.6) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open — swing-in from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.4 });
  const openX = interpolate(openP, [0, 1], [500, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [350, 0], { extrapolateRight: "clamp", easing: eOut });
  const openScale = interpolate(openP, [0, 1], [1.25, 1], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-4, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [18, 3, 0], { extrapolateRight: "clamp" });

  // Exit — LEFT-UP accelerate
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -550;
  const eY = eP * -420;
  const eS = 1 + eP * 0.25;
  const eRot = eP * 4;
  const eB = eP * 28;

  // Shake on ÉTOILES (frame 14)
  const IMPACT2 = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT2) / 10);
  const skX = fl >= IMPACT2 ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const skY = fl >= IMPACT2 ? Math.cos(fl * 4.7) * 4 * skD : 0;

  const camX = wX + fl * -0.4 + openX + eX + skX;
  const camY = wY + fl * -0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ══ HERO — morph small grey → large coral, left side ══════════════
  const morphP = sp(fl, 0, fps, { stiffness: 30, damping: 16, mass: 1.4 });
  const heroScale = interpolate(morphP, [0, 1], [0.22, 1], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const heroGrey = interpolate(morphP, [0, 0.6, 1], [1, 0.3, 0], { extrapolateRight: "clamp" });
  const heroX = interpolate(morphP, [0, 1], [540, 220], { extrapolateRight: "clamp", easing: eOut });
  const heroY = interpolate(morphP, [0, 1], [700, 580], { extrapolateRight: "clamp", easing: eOut });
  const heroSize = 450;

  // Ghost watermark
  const ghostIn = interpolate(fl, [4, 16], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ghostOut = interpolate(fl, [END - START - 14, END - START], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Dot-grid right half
  const dotGridOp = interpolate(fl, [4, 20], [0, 0.3], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Swoosh curve left
  const swooshP2 = interpolate(fl, [3, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });

  // Coral glow
  const glowPulse2 = 0.03 + Math.sin(fl * 0.05) * 0.012;

  // ══ TEXT ═══════════════════════════════════════════════════════════
  // "au-delà des" — slide-up
  const t1P = sp(fl, 6, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t1Y = interpolate(t1P, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1Op = interpolate(t1P, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "ÉTOILES" accent — ChromaticAberration + glow
  const t2P = sp(fl, IMPACT2, fps, { stiffness: 280, damping: 11, mass: 1.2 });
  const t2Chroma = interpolate(t2P, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const t2Col = interpolate(fl, [IMPACT2 + 2, IMPACT2 + 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow2 = t2Col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30` : "none";

  // Bullets stagger
  const bullets = ["Cachées", "Brillantes", "Éternelles"];
  const bulletDelays = [26, 33, 40];

  // LightLeak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background (parallax 0.15x, blur 4px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="LOIN" f={fl} s="g2" fs={350} x={420} y={280} r={5}
            c={SUBTLE} fontFamily={INTER} />
          <div style={{
            position: "absolute", left: 50, top: 400, width: 700, height: 700,
            background: `radial-gradient(circle, rgba(232,112,106,${glowPulse2}) 0%, transparent 60%)`,
            borderRadius: "50%",
          }} />
        </div>

        {/* Z1 — Grid & decorative (parallax 0.3x, blur 1.5px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
          </svg>
          {/* Dot-grid right half */}
          <div style={{
            position: "absolute", left: "50%", top: 0, width: "50%", height: "100%",
            opacity: dotGridOp, pointerEvents: "none",
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
          }} />
          {/* Swoosh curve left */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <linearGradient id="sw2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0e0e0" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#e0e0e0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d="M 140 140 Q 70 960 140 1780" fill="none" stroke="url(#sw2)"
              strokeWidth={80} opacity={0.12}
              strokeDasharray={1700} strokeDashoffset={1700 * (1 - swooshP2)} />
          </svg>
        </div>

        {/* Z2 — Visuels principaux (parallax 0.55x, sharp) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={12} c={GRID_DOT} sp={0.3} sd="s2d" />

          {/* CelestialRing — large coral, left-center, partially cropped */}
          <div style={{
            position: "absolute",
            left: heroX - heroSize / 2,
            top: heroY - heroSize / 2,
            transform: `scale(${heroScale})`,
            transformOrigin: "center center",
          }}>
            <CelestialRing size={heroSize} grey={heroGrey} frame={fl} />
          </div>
        </div>

        {/* Z3 — Text (no parallax, safe zone) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "au-delà des" — setup */}
          <div style={{
            position: "absolute", top: 530, right: 100,
            transform: `translateY(${t1Y}px)`, opacity: t1Op,
            textAlign: "right",
          }}>
            <span style={{
              fontSize: 22, fontFamily: INTER, fontWeight: 400,
              color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const,
            }}>
              au-delà des
            </span>
          </div>

          {/* "ÉTOILES" — CharStagger accent */}
          <div style={{ position: "absolute", top: 570, right: 100 }}>
            <ChromaticAberration intensity={t2Chroma}>
              <CharStagger
                text="étoiles"
                delay={IMPACT2}
                charGap={2}
                fontSize={52}
                fontWeight={700}
                fontFamily={PLAYFAIR}
                color={t2Col < 1 ? TX : ACCENT}
                from="rotate"
                springConfig={{ stiffness: 280, damping: 11, mass: 1.2 }}
                style={{
                  fontStyle: "italic",
                  textShadow: accentGlow2,
                  justifyContent: "flex-end",
                }}
              />
            </ChromaticAberration>
          </div>

          {/* Bullet list — right-aligned, staggered */}
          {bullets.map((b, i) => {
            const bP = sp(fl, bulletDelays[i], fps, { stiffness: 80, damping: 20, mass: 1 });
            const bOp = interpolate(bP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{
                position: "absolute", top: 670 + i * 55, right: 100,
                opacity: bOp, transform: `translateY(${bY}px)`,
                textAlign: "right",
              }}>
                <span style={{
                  fontSize: 38, fontFamily: PLAYFAIR, fontStyle: "italic",
                  fontWeight: 700, color: TX,
                }}>
                  {b}&nbsp;&nbsp;•
                </span>
              </div>
            );
          })}
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x inverse, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={GRID_DOT} sd="bk2" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={HERO_COL} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(200,196,190,0.4)" />
      <Grain opacity={0.03} />
      <Vignette i={0.05} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 3 — RESOLUTION: "Des MONDES inexplorés"
// Layout: centered-monument (hero centered, text framed below)
// Camera: drop-in from TOP | Exit: gentle fade
// Reveal: clip-reveal on "INEXPLORÉS"
// ═════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 160; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ══ CAMERA ══════════════════════════════════════════════════════════
  const wX = noise2D("c3x", fl * 0.01, 0) * 8;
  const wY = noise2D("c3y", fl * 0.008, 0.4) * 6;
  const wR = noise2D("c3r", fl * 0.006, 0.6) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.003;

  // Open — drop-in from TOP
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.35, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-250, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.25, 1], [18, 4, 0], { extrapolateRight: "clamp" });

  // Exit — gentle fade
  const eP = interpolate(frame, [END - 14, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eS = 1 - eP * 0.08;
  const eB = eP * 6;

  // Shake on INEXPLORÉS (frame 18)
  const IMPACT3 = 18;
  const skD = Math.max(0, 1 - (fl - IMPACT3) / 12);
  const skX = fl >= IMPACT3 ? Math.sin(fl * 3.5) * 4 * skD : 0;
  const skY = fl >= IMPACT3 ? Math.cos(fl * 4.2) * 3 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.1 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ══ HERO — centered CelestialRing ═════════════════════════════════
  const heroP = sp(fl, 2, fps, { stiffness: 40, damping: 16, mass: 1.3 });
  const heroScale3 = interpolate(heroP, [0, 1], [0.3, 1], {
    extrapolateRight: "clamp", easing: eOutBack,
  });
  const heroOp = interpolate(heroP, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const heroSize3 = 380;

  // Ghost watermark
  const ghostIn = interpolate(fl, [3, 14], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ghostOut = interpolate(fl, [END - START - 16, END - START], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Frame rectangle (draw-on)
  const fX = 200; const fY = 900; const fW = 680; const fH = 350;
  const fTop = sp(fl, 6, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const fRight = sp(fl, 9, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const fBottom = sp(fl, 12, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const fLeft = sp(fl, 15, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const fPulse = fl >= 28 ? 1 + Math.sin((fl - 28) * 0.8) * 0.008 : 1;

  // Coral glow
  const glowPulse3 = 0.02 + Math.sin(fl * 0.05) * 0.01;

  // ══ TEXT ═══════════════════════════════════════════════════════════
  // "des mondes" — setup
  const t1P = sp(fl, 8, fps, { stiffness: 80, damping: 24, mass: 1 });
  const t1Y = interpolate(t1P, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1Op = interpolate(t1P, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  // "INEXPLORÉS" — clip-reveal accent
  const t2P = sp(fl, IMPACT3, fps, { stiffness: 100, damping: 16, mass: 1.2 });
  const t2Clip = interpolate(t2P, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const t2Op = interpolate(t2P, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const t2Bl = interpolate(t2P, [0, 0.15, 0.5, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const t2Col = interpolate(fl, [IMPACT3 + 2, IMPACT3 + 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const t2Chroma = interpolate(t2P, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const accentGlow3 = t2Col >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

  // "que nul n'a vus" — support
  const t3P = sp(fl, 28, fps, { stiffness: 70, damping: 22, mass: 1 });
  const t3Y = interpolate(t3P, [0, 1], [15, 0], { extrapolateRight: "clamp", easing: eOut });
  const t3Op = interpolate(t3P, [0, 0.5], [0, 0.6], { extrapolateRight: "clamp" });

  // Expanding ring on accent
  const ringP = sp(fl, IMPACT3, fps, { stiffness: 30, damping: 20, mass: 1 });
  const ringOp = interpolate(ringP, [0.1, 0.5, 1], [0, 0.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Underline draw-on
  const ulP = sp(fl, 24, fps, { stiffness: 60, damping: 20, mass: 1 });
  const ulW = interpolate(ulP, [0, 1], [0, fW - 60], { extrapolateRight: "clamp" });

  // Branding watermark
  const brandOp = interpolate(fl, [45, 55], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) * eOp;

  // LightLeak
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: eOp }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background (parallax 0.15x, blur 4px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="RÊVE" f={fl} s="g3" fs={320} x={-30} y={500} r={3}
            c={SUBTLE} fontFamily={INTER} />
          <div style={{
            position: "absolute", left: 200, top: 600, width: 800, height: 800,
            background: `radial-gradient(circle, rgba(232,112,106,${glowPulse3}) 0%, transparent 55%)`,
            borderRadius: "50%",
          }} />
        </div>

        {/* Z1 — Grid & decorative (parallax 0.3x, blur 1.5px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={GRID_DOT} strokeWidth={0.5} opacity={0.06} />
            ))}
          </svg>
          {/* Full dot-grid (subtle) */}
          <div style={{
            position: "absolute", inset: 0, opacity: 0.2, pointerEvents: "none",
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "22px 22px",
          }} />
          {/* Decorative arcs */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {(() => {
              const arc1P = sp(fl, 4, fps, { stiffness: 30, damping: 16, mass: 1.3 });
              const arc2P = sp(fl, 10, fps, { stiffness: 35, damping: 18, mass: 1.1 });
              return (
                <>
                  <path d="M 160 850 A 130 130 0 0 1 290 720" fill="none"
                    stroke={HERO_COL} strokeWidth={1.5} strokeLinecap="round"
                    strokeDasharray={200} strokeDashoffset={200 * (1 - arc1P)} opacity={0.15} />
                  <path d="M 920 1200 A 110 110 0 0 0 810 1090" fill="none"
                    stroke={GRID_DOT} strokeWidth={1} strokeLinecap="round"
                    strokeDasharray={170} strokeDashoffset={170 * (1 - arc2P)} opacity={0.1} />
                </>
              );
            })()}
          </svg>
        </div>

        {/* Z2 — Visuels principaux (parallax 0.55x, sharp) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={15} c={GRID_DOT} sp={0.2} sd="s3d" />

          {/* CelestialRing — centered, medium */}
          <div style={{
            position: "absolute",
            left: 540 - heroSize3 / 2,
            top: 480 - heroSize3 / 2,
            transform: `scale(${heroScale3})`,
            opacity: heroOp,
            transformOrigin: "center center",
          }}>
            <CelestialRing size={heroSize3} grey={0} frame={fl} />
          </div>

          {/* Frame rectangle — draw-on around text */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g transform={`translate(${fX + fW / 2}, ${fY + fH / 2}) scale(${fPulse}) translate(${-(fX + fW / 2)}, ${-(fY + fH / 2)})`}>
              <line x1={fX + 8} y1={fY} x2={fX + fW - 8} y2={fY}
                stroke={HERO_COL} strokeWidth={1.5} strokeLinecap="round" opacity={0.4}
                strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - fTop)} />
              <line x1={fX + fW} y1={fY + 8} x2={fX + fW} y2={fY + fH - 8}
                stroke={HERO_COL} strokeWidth={1.5} strokeLinecap="round" opacity={0.4}
                strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - fRight)} />
              <line x1={fX + fW - 8} y1={fY + fH} x2={fX + 8} y2={fY + fH}
                stroke={HERO_COL} strokeWidth={1.5} strokeLinecap="round" opacity={0.4}
                strokeDasharray={fW - 16} strokeDashoffset={(fW - 16) * (1 - fBottom)} />
              <line x1={fX} y1={fY + fH - 8} x2={fX} y2={fY + 8}
                stroke={HERO_COL} strokeWidth={1.5} strokeLinecap="round" opacity={0.4}
                strokeDasharray={fH - 16} strokeDashoffset={(fH - 16) * (1 - fLeft)} />
              {/* Rounded corners */}
              <path d={`M ${fX + 8} ${fY} Q ${fX} ${fY} ${fX} ${fY + 8}`}
                fill="none" stroke={HERO_COL} strokeWidth={1.5}
                opacity={Math.min(fTop, fLeft) * 0.4} />
              <path d={`M ${fX + fW - 8} ${fY} Q ${fX + fW} ${fY} ${fX + fW} ${fY + 8}`}
                fill="none" stroke={HERO_COL} strokeWidth={1.5}
                opacity={Math.min(fTop, fRight) * 0.4} />
              <path d={`M ${fX + fW} ${fY + fH - 8} Q ${fX + fW} ${fY + fH} ${fX + fW - 8} ${fY + fH}`}
                fill="none" stroke={HERO_COL} strokeWidth={1.5}
                opacity={Math.min(fRight, fBottom) * 0.4} />
              <path d={`M ${fX + 8} ${fY + fH} Q ${fX} ${fY + fH} ${fX} ${fY + fH - 8}`}
                fill="none" stroke={HERO_COL} strokeWidth={1.5}
                opacity={Math.min(fBottom, fLeft) * 0.4} />
            </g>
            {/* Expanding rings on accent */}
            <circle cx={540} cy={fY + fH / 2} r={180 * ringP} fill="none"
              stroke={ACCENT} strokeWidth={2} opacity={ringOp} />
            <circle cx={540} cy={fY + fH / 2} r={240 * ringP} fill="none"
              stroke={ACCENT} strokeWidth={1} opacity={ringOp * 0.5} />
          </svg>
        </div>

        {/* Z3 — Text (no parallax, safe zone) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "des mondes" — setup */}
          <div style={{
            position: "absolute", top: 940, width: 1080, textAlign: "center",
            transform: `translateY(${t1Y}px)`, opacity: t1Op,
          }}>
            <span style={{
              fontSize: 22, fontFamily: INTER, fontWeight: 400,
              color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const,
            }}>
              des mondes
            </span>
          </div>

          {/* "INEXPLORÉS" — clip-reveal accent */}
          <ChromaticAberration intensity={t2Chroma}>
            <div style={{
              position: "absolute", top: 1000, width: 1080, textAlign: "center",
              opacity: t2Op,
              filter: t2Bl > 0.1 ? `blur(${t2Bl}px)` : undefined,
              clipPath: `inset(${t2Clip}% 0)`,
            }}>
              <span style={{
                fontSize: 56, fontFamily: PLAYFAIR, fontStyle: "italic",
                fontWeight: 700,
                color: t2Col < 1 ? TX : ACCENT,
                textShadow: accentGlow3,
              }}>
                inexplorés
              </span>
            </div>
          </ChromaticAberration>

          {/* Underline */}
          <div style={{
            position: "absolute", top: 1075, left: (1080 - ulW) / 2,
            width: ulW, height: 2,
            backgroundColor: HERO_COL, opacity: 0.4,
          }} />

          {/* "que nul n'a vus" — support */}
          <div style={{
            position: "absolute", top: 1100, width: 1080, textAlign: "center",
            transform: `translateY(${t3Y}px)`, opacity: t3Op,
          }}>
            <span style={{
              fontSize: 20, fontFamily: INTER, fontWeight: 400,
              color: TX, opacity: 0.5,
            }}>
              que nul n'a explorés
            </span>
          </div>

          {/* Branding watermark */}
          <div style={{
            position: "absolute", bottom: 160, width: 1080, textAlign: "center",
            opacity: brandOp,
          }}>
            <span style={{
              fontSize: 14, fontFamily: INTER, fontWeight: 700,
              color: TX, letterSpacing: "0.15em",
              textTransform: "uppercase" as const,
            }}>
              au-delà · étoiles · infini
            </span>
          </div>
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x inverse, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={GRID_DOT} sd="bk3" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={HERO_COL} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(200,196,190,0.4)" />
      <Grain opacity={0.03} />
      <Vignette i={0.05} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// EXPORT
// ═════════════════════════════════════════════════════════════════════
export const AuDelaEtoiles: React.FC = () => {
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
