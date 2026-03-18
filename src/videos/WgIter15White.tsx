/**
 * WgIter15White — "Whitespace" (White Gallery template)
 * Iteration 15: Whitespace as breathing room, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le whitespace n'est pas du vide. C'est de la respiration visuelle.
 *   Les meilleurs designs ont plus de blanc que de contenu."
 *
 * S1: hero BOTTOM-CENTER, text TOP → starburst TOP-RIGHT (text TOP-LEFT, star TOP-RIGHT → OK)
 * S2: hero TOP-RIGHT, text BOTTOM-LEFT → starburst BOTTOM-RIGHT (text left, star right → OK)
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

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [20, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 11;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const cam = useCam(frame, "s15a");

  // Hero frame — BOTTOM-CENTER, float up
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroY = interpolate(heroP, [0, 1], [100, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.08) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, IMPACT, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BLANC" f={fl} s="g15a" fs={360} x={-30} y={250} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={200} w={400} h={350} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.06)" sd="d15a" />
      </div>
      {/* Z2 — starburst TOP-RIGHT (text TOP-LEFT at x=108, star at x=650 → clearance ~540px ✓) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={700} x={650} y={-250} />
        <DecArc frame={fl} delay={8} d="M40,320 Q180,80 350,240 Q420,70 400,25" x={200} y={500} />
        {/* Hero frame — BOTTOM-CENTER */}
        <div style={{ position: "absolute", left: 220, top: 850, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/empty-frame.png")} width={580} height={580} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary breath cloud — top center-right */}
        <div style={{ position: "absolute", left: 650, top: 500, opacity: interpolate(fl, [20, 28], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `scale(${interpolate(fl, [20, 30], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Img src={staticFile("generated/breath-cloud.png")} width={200} height={200} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text TOP-LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="whitespace" delay={2} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 280 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 360 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="VIDE" delay={IMPACT} charGap={2} fontSize={150} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        {/* fontSize 150 * 0.6 * 4 = 360px. left=108 + 360 = 468 < 972 ✓ */}
        <AnimText text="respiration visuelle" delay={17} fontSize={56} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 530 }} />
        <LowerDeco frame={fl} delay={23} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(26,26,94,0.04)" sd="b15a" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [-30, 0]);
  const cam = useCam(frame, "s15b");

  // Hero dot — TOP-RIGHT, scale-up from nothing
  const heroP = sp(fl, 3, FPS, { stiffness: 80, damping: 14, mass: 1.4 });
  const heroScale = interpolate(heroP, [0, 1], [0.1, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.06) * 4;
  const gridOp = interpolate(fl, [0, 15], [0, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const IMPACT2 = 14;
  const skD2 = Math.max(0, 1 - (fl - IMPACT2) / 10);
  const skX2 = fl >= IMPACT2 ? Math.sin(fl * 3.8) * 5 * skD2 : 0;
  const skY2 = fl >= IMPACT2 ? Math.cos(fl * 5.1) * 3 * skD2 : 0;
  const accentP = sp(fl, IMPACT2, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 0.3, 1], [3, 1.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentOp = interpolate(accentP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma2 = interpolate(sp(fl, IMPACT2, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur}px)`, opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX2}px, ${cam.wY + skY2}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="MEILLEUR" f={fl} s="g15b" fs={230} x={-10} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={800} w={450} h={500} op={gridOp} />
        <LightBeam angle={160} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.05)" sd="d15b" />
      </div>
      {/* Z2 — starburst BOTTOM-RIGHT (text BOTTOM-LEFT at x=108, star at x=620 → clearance ~512px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={800} x={620} y={1100} />
        <DecArc frame={fl} delay={6} d="M30,280 Q150,60 300,180 Q400,40 380,10" x={120} y={500} />
        {/* Hero dot — TOP-RIGHT — bg circle for contrast on white */}
        <div style={{ position: "absolute", left: 430, top: 220, transform: `scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,0,0,0.04) 0%, transparent 70%)" }} />
          <Img src={staticFile("generated/single-dot.png")} width={500} height={500} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="les meilleurs designs" delay={0} fontSize={42} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 750 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 830, transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "left center" }}>
          <ChromaticAberration intensity={accentChroma2}>
            <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: GOLD, letterSpacing: "-2px", textShadow: `0 0 60px ${GOLD}50` }}>BLANC</span>
          </ChromaticAberration>
        </div>
        {/* fontSize 120 * 0.6 * 5 = 360px. left=108 + 360 = 468 < 972 ✓ */}
        <AnimText text="plus de blanc que" delay={20} fontSize={56} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 1050 }} />
        <AnimText text="de contenu" delay={24} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 1130 }} />
        <LowerDeco frame={fl} delay={28} color={GOLD} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={7} c="rgba(201,168,76,0.04)" sd="b15b" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter15White: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
