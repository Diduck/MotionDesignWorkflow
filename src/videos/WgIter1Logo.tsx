/**
 * WgIter1Logo — "Bon Logo" (White Gallery template)
 * Iteration 1: Logo design essentials, 2 scenes, 144 frames @ 24fps
 * Transcription: "Un bon logo fonctionne en noir et blanc, à 16 pixels,
 *   et retourné. Si ça marche encore, c'est un bon logo."
 *
 * Layout variation:
 * - S1: Layout C (Diagonal Balance) — hero top-right, text center-left
 * - S2: Layout D (Full-Width Statement) — text upper-third, hero center-bottom
 *
 * White-gallery signature elements:
 * - Cross-hatch grid with intersection dots (800x800px)
 * - Bold accent starburst (800px, partially off-screen)
 * - Diagonal light beam
 * - Decorative arc line
 * - Playfair Display only — hero 900, secondary 700 italic, connector 400 italic
 * - Hero keyword uses scene accent color (navy/gold)
 * - Minimal effects (grain 0.012, vignette 0.08, edgeBlur 3)
 * - AI-generated hero images with double drop shadow
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  staticFile,
  Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { SplitReveal, CharStagger, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

// ─── PALETTE (white-gallery) ────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#0a0a0a";
const NAVY = "#1a1a5e";
const GOLD = "#c9a84c";
const GRID_COLOR = "#c8c8c8";
const FPS = 24;

const DOUBLE_SHADOW =
  "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── CAMERA SYSTEM (BIBLE compliant) ────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SVG LINE GRID WITH INTERSECTION DOTS ───────────────────────────────────
const SvgLineGridDots: React.FC<{
  x: number; y: number; w: number; h: number; opacity: number;
}> = ({ x, y, w, h, opacity: op }) => {
  const spacing = 25;
  const cols = Math.ceil(w / spacing);
  const rows = Math.ceil(h / spacing);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line key={`h${i}`} x1={x} y1={y + i * spacing} x2={x + w} y2={y + i * spacing}
          stroke={GRID_COLOR} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line key={`v${i}`} x1={x + i * spacing} y1={y} x2={x + i * spacing} y2={y + h}
          stroke={GRID_COLOR} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: rows + 1 }, (_, r) =>
        Array.from({ length: cols + 1 }, (_, c) => (
          <circle key={`d${r}_${c}`} cx={x + c * spacing} cy={y + r * spacing}
            r={1.5} fill={GRID_COLOR} opacity={op} />
        )),
      )}
    </svg>
  );
};

// ─── DIAGONAL LIGHT BEAM ────────────────────────────────────────────────────
const DiagonalLightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none",
    background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`,
  }} />
);

// ─── DECORATIVE ARC ─────────────────────────────────────────────────────────
const DecorativeArc: React.FC<{
  frame: number; delay: number; d: string; x: number; y: number;
}> = ({ frame, delay, d, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={500} height={400} viewBox="0 0 500 400"
      style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={GRID_COLOR} strokeWidth={2} strokeDasharray={`${p * 900}`} />
    </svg>
  );
};

// ─── STARBURST (10-pointed) ─────────────────────────────────────────────────
const Starburst: React.FC<{
  color: string; size: number; x: number; y: number;
}> = ({ color, size, x, y }) => {
  const outerR = size / 2;
  const innerR = outerR * 0.38;
  const pts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${outerR + Math.cos(a) * r},${outerR + Math.sin(a) * r}`);
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}
      style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{
  frame: number; delay: number; color: string; x: number; y: number;
}> = ({ frame, delay, color, x, y }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, opacity: p }}>
      <div style={{ width: `${p * 100}%`, height: 1, backgroundColor: color, opacity: 0.3 }} />
      <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 5, height: 5, borderRadius: "50%",
            backgroundColor: color, opacity: i <= Math.ceil(p * 3) ? 0.35 : 0.1,
          }} />
        ))}
      </div>
    </div>
  );
};

// ─── EXPANDING THREAD RING ──────────────────────────────────────────────────
const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 260], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <circle cx={540} cy={850} r={r} fill="none" stroke={GRID_COLOR} strokeWidth={3} opacity={0.35} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "16px, noir et blanc" (frames 0-72) — LAYOUT C: Diagonal Balance
//  Hero: top-right, starburst: bottom-left, text: center-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  // Camera open
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [-30, 0]);

  // Exit: blur + scale + opacity fade
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });

  // Shake on accent "16px"
  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const cam = useCamera(frame, "c1");

  // Hero image — slide from right (Layout C: top-right)
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroX = interpolate(heroP, [0, 1], [600, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.114) * 5;

  // Grid fade-in
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent "16px" — scale-explode
  const accentP = sp(fl, 4, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [6, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none";

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      opacity: xOp,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="LOGO" f={fl} s="g1" fs={350} x={80} y={150} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + Light beam + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={180} y={200} w={750} h={780} opacity={gridOp} />
        <DiagonalLightBeam angle={135} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Starburst (bottom-left) + Arc + Hero image (top-right) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Starburst — GOLD, bottom-left, 40% cropped */}
        <Starburst color={GOLD} size={800} x={-300} y={950} />

        {/* Decorative arc — fills diagonal gap */}
        <DecorativeArc frame={fl} delay={8} d="M0,200 Q250,0 500,100 Q480,300 350,380" x={80} y={600} />

        {/* Hero AI image — top-right (Layout C) */}
        <div style={{
          position: "absolute", left: 480, top: 220,
          transform: `translateX(${heroX}px) translateY(${heroFloat}px)`,
          opacity: heroOp,
          filter: DOUBLE_SHADOW,
        }}>
          <Img src={staticFile("generated/logo-mark.png")} width={520} height={520}
            style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text (center-left, Layout C: y=800-1100) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "16px" — hero accent, NAVY, scale-explode */}
        <div style={{ position: "absolute", left: 180, top: 860 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              transform: `scale(${accentScale})`,
              opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "left center",
            }}>
              <span style={{
                fontFamily: playfair, fontSize: 140, fontWeight: 900,
                color: colorFlash < 1 ? TX : NAVY,
                textShadow: accentGlow, letterSpacing: -1,
              }}>
                16px
              </span>
            </div>
          </ChromaticAberration>
        </div>

        {/* "noir et blanc" — secondary italic */}
        <div style={{ position: "absolute", left: 190, top: 1020 }}>
          <SplitReveal
            text="noir et blanc"
            delay={10}
            fontSize={80}
            fontWeight={700}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* Lower deco */}
        <LowerDeco frame={fl} delay={18} color={NAVY} x={180} y={1550} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "BON logo" (frames 68-144) — LAYOUT D: Full-Width Statement
//  Text: upper-third, hero: center-bottom, starburst: top-right (dark)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  // Camera open — from right this time
  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);
  const oX = interpolate(op, [0, 1], [25, 0]);

  // Shake on accent "BON"
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const cam = useCamera(frame, "c2");

  // Hero image — slide from bottom (Layout D: center-bottom)
  const heroP = sp(fl, 5, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [700, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.105) * 5;

  // Grid fade-in
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent "BON" — CharStagger explosive
  const accentP = sp(fl, 12, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BON" f={fl} s="g2" fs={280} x={-20} y={220} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + Light beam (different angle) + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={100} y={100} w={820} h={800} opacity={gridOp} />
        <DiagonalLightBeam angle={142} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Starburst (top-right, DARK) + Arc + Hero image (center-bottom) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Dark starburst — top-right, 30% cropped */}
        <Starburst color={TX} size={780} x={650} y={-280} />

        {/* Decorative arc */}
        <DecorativeArc frame={fl} delay={10} d="M500,300 Q300,50 100,200 Q30,300 80,380" x={500} y={350} />

        {/* Hero AI image — center-bottom (Layout D: y=900-1300, 650px) */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 880,
          transform: `translateY(${heroY + heroFloat}px)`,
          opacity: heroOp,
          filter: DOUBLE_SHADOW,
        }}>
          <Img src={staticFile("generated/pixel-grid-logo.png")} width={600} height={600}
            style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text upper-third (Layout D: y=300-700, LARGE) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "si ça marche" — connector italic 60px */}
        <div style={{ position: "absolute", left: 180, top: 340 }}>
          <SplitReveal
            text="si ça marche"
            delay={6}
            fontSize={60}
            fontWeight={400}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* "BON" — hero accent 150px, GOLD, CharStagger */}
        <div style={{ position: "absolute", left: 180, top: 430 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger
              text="BON"
              delay={12}
              charGap={3}
              fontSize={150}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              from="scale"
              springConfig={SPRINGS.elastic}
              style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` }}
            />
          </ChromaticAberration>
        </div>

        {/* "logo" — secondary italic 90px */}
        <div style={{ position: "absolute", left: 200, top: 610 }}>
          <SplitReveal
            text="logo"
            delay={16}
            fontSize={90}
            fontWeight={700}
            fontFamily={playfairIt}
            color={TX}
            springConfig={SPRINGS.snappy}
          />
        </div>

        {/* Lower deco */}
        <LowerDeco frame={fl} delay={22} color={GOLD} x={180} y={1550} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const WgIter1Logo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      {/* Thread ring — persistent across both scenes */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
        <ThreadRing frame={frame} />
      </div>

      {/* Effects — MINIMAL per white-gallery template */}
      <LightLeak
        progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.25], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.012} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
