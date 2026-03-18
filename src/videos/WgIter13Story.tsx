/**
 * WgIter13Story — "Storytelling" (White Gallery template)
 * Iteration 13: Brain zones activated by stories, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le storytelling active cinq zones du cerveau. Les faits en activent deux.
 *   Raconte une histoire si tu veux qu'on retienne."
 *
 * S1: hero CENTER-RIGHT, text LEFT → starburst TOP-LEFT (text at y=700, star at y=-200, clearance >150px)
 * S2: hero BOTTOM-LEFT, text TOP-RIGHT → starburst BOTTOM-RIGHT (clearance OK)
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
  const oX = interpolate(opn, [0, 1], [30, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "s13a");

  // Hero book — CENTER-RIGHT, rotation entrance
  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroRot = interpolate(heroP, [0, 1], [-15, 0]);
  const heroScale = interpolate(heroP, [0, 1], [0.6, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.09) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, IMPACT, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="CINQ" f={fl} s="g13a" fs={360} x={-30} y={250} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={600} w={400} h={500} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d13a" />
      </div>
      {/* Z2 — starburst TOP-LEFT (text is at y≥700, star at y=-200 → clearance ~900px ✓) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={700} x={-280} y={-200} />
        <DecArc frame={fl} delay={8} d="M40,320 Q200,80 370,230 Q430,70 410,25" x={350} y={400} />
        {/* Hero book — CENTER-RIGHT */}
        <div style={{ position: "absolute", left: 420, top: 300, transform: `rotate(${heroRot}deg) scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/open-book.png")} width={550} height={550} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary lightbulb — bottom-left */}
        <div style={{ position: "absolute", left: 160, top: 1300, opacity: interpolate(fl, [20, 28], [0, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `scale(${interpolate(fl, [20, 30], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Img src={staticFile("generated/lightbulb.png")} width={180} height={180} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text LEFT (y starting at 720, well below starburst) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="storytelling active" delay={3} fontSize={44} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 720 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 800 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="CINQ" delay={IMPACT} charGap={2} fontSize={140} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        {/* fontSize 140 * 0.6 * 4 = 336px. left=108 + 336 = 444 < 972 ✓ */}
        <AnimText text="zones du cerveau" delay={18} fontSize={60} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 960 }} />
        <LowerDeco frame={fl} delay={24} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(26,26,94,0.04)" sd="b13a" />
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
  const oX = interpolate(opn, [0, 1], [-35, 0]);
  const cam = useCam(frame, "s13b");

  const heroP = sp(fl, 3, FPS, { stiffness: 100, damping: 16, mass: 1.2 });
  const heroX = interpolate(heroP, [0, 1], [-150, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.07) * 5;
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
        <Ghost t="HISTOIRE" f={fl} s="g13b" fs={240} x={300} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={350} y={250} w={450} h={400} op={gridOp} />
        <LightBeam angle={160} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.05)" sd="d13b" />
      </div>
      {/* Z2 — starburst BOTTOM-RIGHT (text TOP-RIGHT at y=300, star at y=1150 → clearance >700px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={800} x={600} y={1150} />
        <DecArc frame={fl} delay={6} d="M30,280 Q150,60 300,180 Q400,40 380,10" x={SAFE.left} y={650} />
        {/* Hero brain-glow — BOTTOM-LEFT */}
        <div style={{ position: "absolute", left: 80, top: 900, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/brain-glow.png")} width={530} height={530} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text TOP-RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="raconte une histoire" delay={0} fontSize={42} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 380, top: 300 }} />
        <div style={{ position: "absolute", left: 360, top: 400, transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "left center" }}>
          <ChromaticAberration intensity={accentChroma2}>
            <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: GOLD, letterSpacing: "-2px", textShadow: `0 0 60px ${GOLD}50` }}>RETIENNE</span>
          </ChromaticAberration>
        </div>
        {/* fontSize 120 * 0.6 * 8 = 576px. left=360 + 576 = 936 < 972 ✓ */}
        <AnimText text="qu'on retienne" delay={20} fontSize={56} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 400, top: 530 }} />
        <LowerDeco frame={fl} delay={26} color={GOLD} x={400} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={7} c="rgba(201,168,76,0.04)" sd="b13b" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter13Story: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
