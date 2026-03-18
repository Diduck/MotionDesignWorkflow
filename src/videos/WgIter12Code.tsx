/**
 * WgIter12Code — "Dev senior" (White Gallery template)
 * Iteration 12: Less code = more quality, 2 scenes, 144 frames @ 24fps
 * Transcription: "Un développeur senior écrit moins de code qu'un junior.
 *   Il supprime plus. La qualité, c'est ce que tu enlèves."
 *
 * S1: hero CENTER, text TOP → starburst BOTTOM-RIGHT (clearance OK)
 * S2: hero TOP-LEFT, text BOTTOM-RIGHT → starburst TOP-RIGHT (clearance OK)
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
  const oX = interpolate(opn, [0, 1], [25, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 11;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 3 * skD : 0;
  const cam = useCam(frame, "s12a");

  const heroP = sp(fl, 3, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.5, 1]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.09) * 4;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, IMPACT, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="CODE" f={fl} s="g12a" fs={340} x={-20} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={200} w={450} h={400} op={gridOp} />
        <LightBeam angle={135} />
        <Dots f={fl} n={9} c="rgba(10,10,10,0.06)" sd="d12a" />
      </div>
      {/* Z2 — starburst BOTTOM-RIGHT (text is TOP) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={700} x={580} y={1100} />
        <DecArc frame={fl} delay={8} d="M40,300 Q180,80 350,220 Q420,60 400,20" x={150} y={450} />
        {/* Hero keyboard — CENTER */}
        <div style={{ position: "absolute", left: 250, top: 600, transform: `scale(${heroScale}) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/keyboard-minimal.png")} width={560} height={560} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary cursor — top right */}
        <div style={{ position: "absolute", left: 780, top: 350, opacity: interpolate(fl, [22, 30], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `scale(${interpolate(fl, [22, 32], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Img src={staticFile("generated/cursor-blink.png")} width={140} height={140} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text TOP (safe zone) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="développeur senior" delay={2} fontSize={42} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 250 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 320 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="MOINS" delay={IMPACT} charGap={2} fontSize={130} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        {/* fontSize 130 * 0.6 * 5 = 390px. left=108 + 390 = 498 < 972 ✓ */}
        <AnimText text="écrit moins de code" delay={17} fontSize={56} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 480 }} />
        <LowerDeco frame={fl} delay={24} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(26,26,94,0.04)" sd="b12a" />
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
  const cam = useCam(frame, "s12b");

  const heroP = sp(fl, 3, FPS, { stiffness: 100, damping: 16, mass: 1.2 });
  const heroX = interpolate(heroP, [0, 1], [-180, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.08) * 5;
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
        <Ghost t="QUALITÉ" f={fl} s="g12b" fs={260} x={300} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={420} y={800} w={450} h={500} op={gridOp} />
        <LightBeam angle={155} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.05)" sd="d12b" />
      </div>
      {/* Z2 — starburst TOP-RIGHT (text at y=900, star at y=-250 → clearance > 150px) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={800} x={620} y={-250} />
        <DecArc frame={fl} delay={6} d="M30,280 Q150,60 300,180 Q400,40 380,10" x={80} y={700} />
        {/* Hero eraser — TOP-LEFT */}
        <div style={{ position: "absolute", left: 80, top: 250, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/eraser-large.png")} width={500} height={500} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="la qualité" delay={0} fontSize={44} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 400, top: 870 }} />
        <div style={{ position: "absolute", left: 380, top: 940, transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "left center" }}>
          <ChromaticAberration intensity={accentChroma2}>
            <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: GOLD, letterSpacing: "-2px", textShadow: `0 0 60px ${GOLD}50` }}>ENLÈVE</span>
          </ChromaticAberration>
        </div>
        {/* fontSize 120 * 0.6 * 6 = 432px. left=380 + 432 = 812 < 972 ✓ */}
        <AnimText text="ce que tu enlèves" delay={19} fontSize={56} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 400, top: 1090 }} />
        <LowerDeco frame={fl} delay={25} color={GOLD} x={400} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={7} c="rgba(201,168,76,0.04)" sd="b12b" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter12Code: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
