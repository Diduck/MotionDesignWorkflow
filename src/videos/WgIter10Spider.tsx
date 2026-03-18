/**
 * WgIter10Spider — "Soie d'araignée" (White Gallery template)
 * Iteration 10: Spider silk vs steel, 2 scenes, 144 frames @ 24fps
 * Transcription: "La soie d'araignée est cinq fois plus résistante que l'acier
 *   à poids égal. Et elle est biodégradable. L'ingénierie naturelle bat tout."
 *
 * S1: hero CENTER, text BOTTOM — Layout B (text-centered)
 * S2: hero TOP-RIGHT, text LEFT — Layout E (asymmetric)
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
// SCENE 1 — "5 FOIS" (0-72) — Layout B: hero CENTER, text BOTTOM
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [-20, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "sp1");

  // Hero spider silk — CENTER, elastic scale entrance
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroRot = interpolate(heroP, [0, 1], [-10, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SILK" f={fl} s="gA1" fs={340} x={-20} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={130} y={850} w={800} h={500} op={gridOp} />
        <LightBeam angle={130} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dA1" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={780} x={600} y={-250} />
        <DecArc frame={fl} delay={8} d="M60,340 Q220,120 400,230 Q470,60 440,15" x={60} y={600} />
        {/* Hero spider silk — CENTER */}
        <div style={{ position: "absolute", left: 250, top: 350, transform: `scale(${heroScale}) rotate(${heroRot}deg) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/spider-silk.png")} width={580} height={580} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="soie d'araignée" delay={2} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 1000 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 1080 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="5 FOIS" delay={10} charGap={2} fontSize={140} fontWeight={900} fontFamily={pf} color={GOLD} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        <AnimText text="plus résistante" delay={16} fontSize={66} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 1240 }} />
        <LowerDeco frame={fl} delay={22} color={GOLD} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bkA1" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "NATURELLE" (68-144) — Layout E: hero TOP-RIGHT, text LEFT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [30, 0]);
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const cam = useCam(frame, "sp2");

  // Hero steel beam — TOP-RIGHT, heavy slide from right
  const heroP = sp(fl, 2, FPS, SPRINGS.heavy);
  const heroX = interpolate(heroP, [0, 1], [400, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.09) * 5;
  // Secondary spider — bottom-left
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
        <Ghost t="STEEL" f={fl} s="gA2" fs={310} x={80} y={300} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={120} y={700} w={450} h={500} op={gridOp} />
        <LightBeam angle={142} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dA2" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={760} x={-200} y={900} />
        <DecArc frame={fl} delay={8} d="M0,200 Q180,50 360,150 Q450,280 330,360" x={500} y={650} />
        {/* Hero steel beam — TOP-RIGHT */}
        <div style={{ position: "absolute", left: 420, top: 250, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/steel-beam.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary spider — bottom-left */}
        <div style={{ position: "absolute", left: 120, top: 1350, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/spider-small.png")} width={200} height={200} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="ingénierie" delay={6} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 770 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 850 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: pf, fontSize: 105, fontWeight: 900, color: colorFlash < 1 ? TX : NAVY, textShadow: colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none", letterSpacing: -1 }}>NATURELLE</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="bat tout" delay={18} fontSize={72} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 980 }} />
        <LowerDeco frame={fl} delay={24} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bkA2" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter10Spider: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
