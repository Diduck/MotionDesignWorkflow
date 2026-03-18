/**
 * WgIter14Salt — "Le sel" (White Gallery template)
 * Iteration 14: Salt as invisible design, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le sel renforce les saveurs sans en être une.
 *   Le design fonctionne pareil : les détails invisibles portent l'ensemble."
 *
 * S1: hero TOP-RIGHT, text BOTTOM-LEFT → starburst BOTTOM-RIGHT (text left, star right → OK)
 * S2: hero CENTER-LEFT, text RIGHT → starburst TOP-LEFT (clearance OK)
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
  const oX = interpolate(opn, [0, 1], [35, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "s14a");

  // Hero salt — TOP-RIGHT, elastic scale
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.4, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 4;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, IMPACT, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SEL" f={fl} s="g14a" fs={400} x={-20} y={300} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={650} w={400} h={500} op={gridOp} />
        <LightBeam angle={130} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d14a" />
      </div>
      {/* Z2 — starburst BOTTOM-RIGHT (text BOTTOM-LEFT at x=108, star at x=600 → clearance ~500px ✓) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={700} x={600} y={1100} />
        <DecArc frame={fl} delay={8} d="M50,350 Q180,100 350,250 Q420,80 400,30" x={130} y={400} />
        {/* Hero salt — TOP-RIGHT */}
        <div style={{ position: "absolute", left: 400, top: 200, transform: `scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/salt-crystals.png")} width={550} height={550} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary pepper — center-right lower */}
        <div style={{ position: "absolute", left: 750, top: 1200, opacity: interpolate(fl, [22, 30], [0, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `scale(${interpolate(fl, [22, 32], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Img src={staticFile("generated/pepper-grains.png")} width={180} height={180} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="les saveurs" delay={2} fontSize={46} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 740 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 820 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="SEL" delay={IMPACT} charGap={2} fontSize={150} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        {/* fontSize 150 * 0.6 * 3 = 270px. left=108 + 270 = 378 < 972 ✓ */}
        <AnimText text="renforce sans être" delay={16} fontSize={58} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 990 }} />
        <LowerDeco frame={fl} delay={22} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(26,26,94,0.04)" sd="b14a" />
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
  const cam = useCam(frame, "s14b");

  const heroP = sp(fl, 3, FPS, { stiffness: 100, damping: 16, mass: 1.2 });
  const heroX = interpolate(heroP, [0, 1], [-160, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.07) * 5;
  const gridOp = interpolate(fl, [0, 15], [0, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const IMPACT2 = 13;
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
        <Ghost t="DESIGN" f={fl} s="g14b" fs={260} x={350} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={420} y={300} w={450} h={500} op={gridOp} />
        <LightBeam angle={155} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.05)" sd="d14b" />
      </div>
      {/* Z2 — starburst TOP-LEFT (text RIGHT at x=420, star at x=-300 → clearance ~720px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={800} x={-300} y={-200} />
        <DecArc frame={fl} delay={6} d="M30,280 Q150,60 300,180 Q400,40 380,10" x={350} y={600} />
        {/* Hero magnifying glass — CENTER-LEFT */}
        <div style={{ position: "absolute", left: 80, top: 550, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/magnifying-glass.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="détails invisibles" delay={0} fontSize={42} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 420, top: 400 }} />
        <div style={{ position: "absolute", left: 400, top: 480, transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "left center" }}>
          <ChromaticAberration intensity={accentChroma2}>
            <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: GOLD, letterSpacing: "-2px", textShadow: `0 0 60px ${GOLD}50` }}>PORTENT</span>
          </ChromaticAberration>
        </div>
        {/* fontSize 120 * 0.6 * 7 = 504px. left=400 + 504 = 904 < 972 ✓ */}
        <AnimText text="l'ensemble" delay={19} fontSize={60} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 440, top: 630 }} />
        <LowerDeco frame={fl} delay={25} color={GOLD} x={420} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={7} c="rgba(201,168,76,0.04)" sd="b14b" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter14Salt: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
