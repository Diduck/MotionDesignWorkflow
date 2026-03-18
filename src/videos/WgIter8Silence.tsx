/**
 * WgIter8Silence — "Silence" (White Gallery template)
 * Iteration 8: Music & silence, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le silence entre les notes fait la musique.
 *   Miles Davis jouait moins de notes que les autres. C'était le plus expressif."
 *
 * S1: hero CENTER-LEFT, text RIGHT — Layout E (asymmetric)
 * S2: hero TOP-CENTER, text BOTTOM-CENTER — Layout B (text-centered)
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
// SCENE 1 — "SILENCE" (0-72) — Layout E: hero CENTER-LEFT, text RIGHT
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
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const cam = useCam(frame, "si1");

  // Hero trumpet — CENTER-LEFT, heavy slide from bottom
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [350, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.09) * 5;
  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentChroma = interpolate(sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ filter: `blur(${oBlur + xBlur}px)`, opacity: xOp, transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)` }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="JAZZ" f={fl} s="g81" fs={330} x={-20} y={200} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={450} y={250} w={500} h={550} op={gridOp} />
        <LightBeam angle={128} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d81" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={780} x={600} y={-200} />
        <DecArc frame={fl} delay={8} d="M60,340 Q210,130 390,230 Q460,70 430,20" x={460} y={500} />
        {/* Hero trumpet — CENTER-LEFT */}
        <div style={{ position: "absolute", left: 80, top: 500, transform: `translateY(${heroY + heroFloat}px)`, opacity: heroOp, filter: DBL }}>
          <Img src={staticFile("generated/trumpet-gold.png")} width={550} height={550} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text RIGHT */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="entre les notes" delay={2} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 480, top: 350 }} />
        <div style={{ position: "absolute", left: 480, top: 430 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="SILENCE" delay={10} charGap={2} fontSize={120} fontWeight={900} fontFamily={pf} color={GOLD} from="bottom" springConfig={SPRINGS.elastic} style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>
        <AnimText text="fait la musique" delay={16} fontSize={66} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: 480, top: 570 }} />
        <LowerDeco frame={fl} delay={22} color={GOLD} x={480} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk81" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE 2 — "EXPRESSIF" (68-144) — Layout B: hero TOP-CENTER, text BOTTOM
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
  const cam = useCam(frame, "si2");

  // Hero vinyl — TOP-CENTER, elastic scale entrance with rotation
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroRot = interpolate(heroP, [0, 1], [15, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.1) * 5;
  // Secondary music note — bottom-right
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
        <Ghost t="MILES" f={fl} s="g82" fs={310} x={80} y={300} c="rgba(10,10,10,0.03)" fontFamily={pf} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={130} y={700} w={800} h={500} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="d82" />
      </div>
      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={NAVY} size={760} x={-200} y={950} />
        <DecArc frame={fl} delay={8} d="M0,200 Q180,50 360,150 Q450,280 330,370" x={550} y={700} />
        {/* Hero vinyl — TOP-CENTER */}
        <div style={{ position: "absolute", left: 250, top: 220, transform: `scale(${heroScale}) rotate(${heroRot}deg) translateY(${heroFloat}px)`, opacity: heroOp, filter: DBL, transformOrigin: "center center" }}>
          <Img src={staticFile("generated/vinyl-record.png")} width={560} height={560} style={{ objectFit: "contain" }} />
        </div>
        {/* Secondary music note — bottom-right */}
        <div style={{ position: "absolute", left: 780, top: 1400, opacity: secOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))" }}>
          <Img src={staticFile("generated/music-note.png")} width={160} height={160} style={{ objectFit: "contain" }} />
        </div>
      </div>
      {/* Z3 — Text BOTTOM-CENTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="Miles Davis" delay={6} fontSize={48} fontWeight={400} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 850 }} />
        <div style={{ position: "absolute", left: SAFE.left, top: 930 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
              <span style={{ fontFamily: pf, fontSize: 110, fontWeight: 900, color: colorFlash < 1 ? TX : NAVY, textShadow: colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none", letterSpacing: -1 }}>EXPRESSIF</span>
            </div>
          </ChromaticAberration>
        </div>
        <AnimText text="le plus" delay={18} fontSize={66} fontWeight={700} fontFamily={pfIt} color={TX} fontStyle="italic" style={{ position: "absolute", left: SAFE.left, top: 1060 }} />
        <LowerDeco frame={fl} delay={24} color={NAVY} x={SAFE.left} y={1550} />
      </div>
      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk82" />
      </div>
    </AbsoluteFill>
  );
};

export const WgIter8Silence: React.FC = () => {
  const frame = useCurrentFrame();
  return <WgEffects frame={frame}><Scene1 frame={frame} /><Scene2 frame={frame} /></WgEffects>;
};
