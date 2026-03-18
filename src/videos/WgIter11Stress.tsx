/**
 * WgIter11Stress — "Stress chronique" (White Gallery template)
 * Iteration 11: Brain shrink under stress, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le stress chronique rétrécit ton hippocampe. Littéralement.
 *   Ton cerveau perd du volume quand tu ne gères pas ta charge mentale."
 *
 * S1: hero TOP-LEFT, text BOTTOM-RIGHT → starburst BOTTOM-LEFT (clearance OK)
 * S2: hero BOTTOM-RIGHT, text TOP-LEFT → starburst TOP-RIGHT (clearance OK)
 * SAFE: left≥108, right≤972, top≥192, bottom≤1728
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
// SCENE 1 — "RÉTRÉCIT" (0-72) — hero TOP-LEFT, text BOTTOM-RIGHT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72, fl = frame;
  if (fl < 0 || fl > E + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [-30, 0]);
  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "s11a");

  // Hero brain — TOP-LEFT, drop-in from top
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroY = interpolate(heroP, [0, 1], [-120, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.08) * 4;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, IMPACT, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="STRESS" f={fl} s="g11a" fs={280} x={-30} y={250} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={380} y={700} w={500} h={600} op={gridOp} />
        <LightBeam angle={145} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d11a" />
      </div>
      {/* Z2 — starburst BOTTOM-LEFT (away from text BOTTOM-RIGHT) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={750} x={-280} y={1200} />
        <DecArc frame={fl} delay={8} d="M50,350 Q200,50 380,200 Q420,80 400,30" x={350} y={500} />
        {/* Hero brain — TOP-LEFT */}
        <div style={{ position: "absolute", left: 60, top: 220, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/brain-shrink.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary pill — bottom center-left */}
        <div style={{ position: "absolute", left: 200, top: 1350, opacity: interpolate(fl, [20, 28], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `scale(${interpolate(fl, [20, 30], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Img src={staticFile("generated/pill-capsule.png")} width={160} height={160} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-RIGHT (safe zone) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="stress chronique" delay={3} fontSize={44} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 420, top: 780 }} />
        <div style={{ position: "absolute", left: 400, top: 860 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="RÉTRÉCIT" delay={IMPACT} charGap={2} fontSize={110} fontWeight={900} fontFamily={pf} color={NAVY} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${NAVY}50`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        {/* fontSize 110 * 0.6 * 8 chars = 528px. left=400 + 528 = 928 < 972 ✓ */}
        <AnimText text="ton hippocampe" delay={18} fontSize={60} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 420, top: 1000 }} />
        <LowerDeco frame={fl} delay={24} color={NAVY} x={420} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={6} c="rgba(26,26,94,0.04)" sd="b11a" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "VOLUME" (68-144) — hero BOTTOM-RIGHT, text TOP-LEFT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;
  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [40, 0]);
  const cam = useCam(frame, "s11b");

  // Hero pressure gauge — BOTTOM-RIGHT, slide from right
  const heroP = sp(fl, 3, FPS, { stiffness: 100, damping: 16, mass: 1.2 });
  const heroX = interpolate(heroP, [0, 1], [200, 0]);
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
        <Ghost t="CERVEAU" f={fl} s="g11b" fs={260} x={-10} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={SAFE.left} y={250} w={450} h={500} op={gridOp} />
        <LightBeam angle={160} />
        <Dots f={fl} n={8} c="rgba(10,10,10,0.05)" sd="d11b" />
      </div>
      {/* Z2 — starburst TOP-RIGHT (away from text TOP-LEFT) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={800} x={720} y={-400} />
        <DecArc frame={fl} delay={6} d="M30,300 Q150,80 320,200 Q400,50 380,20" x={120} y={600} />
        {/* Hero pressure gauge — BOTTOM-RIGHT */}
        <div style={{ position: "absolute", left: 430, top: 950, transform: `translateX(${heroX}px) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/pressure-gauge.png")} width={520} height={520} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text TOP-LEFT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="ton cerveau" delay={0} fontSize={44} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 320 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 400, transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "left center" }}>
          <ChromaticAberration intensity={accentChroma2}>
            <span style={{ fontFamily: pf, fontSize: 120, fontWeight: 900, color: GOLD, letterSpacing: "-2px", textShadow: `0 0 60px ${GOLD}50` }}>VOLUME</span>
          </ChromaticAberration>
        </div>
        {/* fontSize 120 * 0.6 * 6 chars = 432px. left=108 + 432 = 540 < 972 ✓ */}
        <AnimText text="charge mentale" delay={20} fontSize={58} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 550 }} />
        <LowerDeco frame={fl} delay={26} color={GOLD} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={7} c="rgba(201,168,76,0.04)" sd="b11b" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
export const WgIter11Stress: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
