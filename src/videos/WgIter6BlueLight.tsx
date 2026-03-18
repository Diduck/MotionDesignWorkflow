/**
 * WgIter6BlueLight — "Lumière bleue" (White Gallery template)
 * Iteration 6: Phone blue light & body clock, 2 scenes, 144 frames @ 24fps
 * Transcription: "La lumière bleue de ton écran trompe ton horloge interne.
 *   Ton corps pense qu'il fait jour à minuit."
 *
 * S1: hero CENTER-RIGHT, text LEFT — Layout E (asymmetric)
 * S2: hero BOTTOM-LEFT, text RIGHT — Layout A (object-dominant)
 */
import React from "react";
import { useCurrentFrame, staticFile, Img } from "remotion";
import { CharStagger } from "../lib/toolkit";
import {
  BG, TX, NAVY, GOLD, GRID, FPS, DBL, SAFE,
  useCam, pxT, SvgGrid, LightBeam, DecArc, Star,
  AnimText, LowerDeco, WgEffects, Ghost, Dots, Bokeh,
  ChromaticAberration, sp, SPRINGS, AbsoluteFill,
  interpolate, Easing, noise2D, pf, pfIt,
} from "../videos/wg-shared";

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 1 — "MINUIT" (0-72) — Layout E: hero CENTER-RIGHT, text LEFT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [30, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "b1");

  // Hero phone — CENTER-RIGHT, elastic scale entrance
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.4, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="NUIT" f={fl} s="g61" fs={320} x={-20} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={120} y={200} w={400} h={600} op={gridOp} />
        <LightBeam angle={130} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d61" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={750} x={-200} y={-180} />
        <DecArc frame={fl} delay={8} d="M50,350 Q200,150 380,250 Q450,80 420,30" x={80} y={500} />
        {/* Hero phone — CENTER-RIGHT */}
        <div style={{ position: "absolute", left: 450, top: 400, transform: `scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/phone-bluelight.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="lumière bleue" delay={2} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 310 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 390 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="MINUIT" delay={10} charGap={2} fontSize={130} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        <AnimText text="horloge interne" delay={16} fontSize={66} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 540 }} />
        <LowerDeco frame={fl} delay={22} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk61" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "BLEUE" (68-144) — Layout A: hero BOTTOM-LEFT, text RIGHT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [-30, 0]);
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const cam = useCam(frame, "b2");

  // Hero clock — BOTTOM-LEFT, heavy slide entrance
  const heroP = sp(fl, 2, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [350, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.09) * 5;
  // Secondary moon — top-right
  const secP = sp(fl, 18, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentP = sp(fl, 12, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur}px)`, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="ÉCRAN" f={fl} s="g62" fs={300} x={80} y={300} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={450} y={300} w={500} h={600} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d62" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={780} x={600} y={-200} />
        <DecArc frame={fl} delay={8} d="M0,200 Q180,50 380,160 Q460,290 340,370" x={500} y={650} />
        {/* Hero clock — BOTTOM-LEFT */}
        <div style={{ position: "absolute", left: 80, top: 950, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/clock-midnight.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary moon — top-right */}
        <div style={{ position: "absolute", left: 780, top: 250, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/moon-small.png")} width={180} height={180} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="ton corps" delay={6} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 500, top: 400 }} />
        <div style={{ position: "absolute", left: 500, top: 480 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: pf, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? TX : GOLD, textShadow: colorFlash >= 1 ? `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` : "none", letterSpacing: -1 }}>BLEUE</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="pense qu'il fait jour" delay={18} fontSize={60} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 500, top: 640, maxWidth: 460 }} />
        <LowerDeco frame={fl} delay={24} color={GOLD} x={500} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk62" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter6BlueLight: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
