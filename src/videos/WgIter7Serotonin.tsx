/**
 * WgIter7Serotonin — "Sérotonine" (White Gallery template)
 * Iteration 7: Gut bacteria & serotonin, 2 scenes, 144 frames @ 24fps
 * Transcription: "Ton intestin produit 95% de ta sérotonine.
 *   Le bonheur commence dans ton ventre. Pas dans ta tête."
 *
 * S1: hero TOP-LEFT, text BOTTOM-RIGHT — Layout C (diagonal)
 * S2: hero BOTTOM-RIGHT, text TOP-LEFT — Layout D (full-width)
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
// SCENE 1 — "95%" (0-72) — Layout C: hero TOP-LEFT, text BOTTOM-RIGHT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [-25, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "s71");

  // Hero gut bacteria — TOP-LEFT, heavy slide from left
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroX = interpolate(heroP, [0, 1], [-400, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.11) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="GUT" f={fl} s="g71" fs={340} x={-30} y={180} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={400} y={700} w={500} h={500} op={gridOp} />
        <LightBeam angle={125} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d71" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={750} x={550} y={700} />
        <DecArc frame={fl} delay={8} d="M80,350 Q230,120 400,220 Q470,60 440,20" x={400} y={550} />
        {/* Hero gut bacteria — TOP-LEFT */}
        <div style={{ position: "absolute", left: 60, top: 250, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/gut-bacteria.png")} width={550} height={550} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="ton intestin" delay={2} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 450, top: 850 }} />
        <div style={{ position: "absolute", left: 450, top: 930 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="95%" delay={10} charGap={2} fontSize={140} fontWeight={900} fontFamily={pf} color={GOLD} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        <AnimText text="sérotonine" delay={16} fontSize={72} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 450, top: 1100 }} />
        <LowerDeco frame={fl} delay={22} color={GOLD} x={450} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk71" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "BONHEUR" (68-144) — Layout D: hero BOTTOM-RIGHT, text TOP-LEFT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [25, 0]);
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const cam = useCam(frame, "s72");

  // Hero smiley pill — BOTTOM-RIGHT, elastic scale entrance
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroRot = interpolate(heroP, [0, 1], [-12, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  // Secondary brain — center-left
  const secP = sp(fl, 18, FPS, SPRINGS.gentle);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.75], { extrapolateRight: "clamp" });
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
        <Ghost t="JOY" f={fl} s="g72" fs={340} x={100} y={250} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={120} y={200} w={500} h={500} op={gridOp} />
        <LightBeam angle={135} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d72" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={780} x={-250} y={850} />
        <DecArc frame={fl} delay={8} d="M0,180 Q200,40 380,140 Q470,280 320,360" x={120} y={650} />
        {/* Hero smiley pill — BOTTOM-RIGHT */}
        <div style={{ position: "absolute", left: 480, top: 1000, transform: `scale(${heroScale}) rotate(${heroRot}deg) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/smiley-pill.png")} width={480} height={480} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary brain — center-left */}
        <div style={{ position: "absolute", left: 120, top: 950, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/brain-small.png")} width={180} height={180} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text TOP-LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="le bonheur" delay={6} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 300 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 380 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: colorFlash < 1 ? TX : NAVY, textShadow: colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none", letterSpacing: -1 }}>BONHEUR</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="commence dans" delay={18} fontSize={66} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 520 }} />
        <AnimText text="ton ventre" delay={22} fontSize={54} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 600 }} />
        <LowerDeco frame={fl} delay={26} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk72" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter7Serotonin: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
