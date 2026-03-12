import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, Img, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, TextScramble } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

/* Palette — glass-shatter (editorial) */
const BG_C = "#eae7e2", BG_E = "#b0ada8", PRI = "#1a1a1a", ACC = "#1B8C4E";
const HI = "#F2A0B7", TX = "#ffffff", SUB = "#888888", YEL = "#D4C94A";
const { fontFamily: INTER } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

/* Reference: editorial-shatter.json
   S1: Grayscale businessmen photos + green horizontal band + "Look" labels + bold headline
       Body filler text (serif 10px) as editorial texture
       Registration marks (pendulum lines)
   S2: Green triangle + megaphone + "attention" in pink highlight
   S3: Green circle badge that shatters into fragments + "only your results"
*/

/* Editorial body filler — reference signature: "small serif body text, decorative texture" */
const BodyFiller: React.FC<{ x: number; y: number; w: number; lines?: number; color?: string }> = ({ x, y, w, lines = 5, color = SUB }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w,
    fontSize: 10, fontFamily: PLAYFAIR, fontStyle: "italic",
    color, lineHeight: 1.4, opacity: 0.45,
  }}>
    {Array.from({ length: lines }, (_, i) => (
      <div key={i}>
        {["A businessman is an individual engaged in commercial activities",
          "with the aim of generating profit through strategic ventures",
          "and calculated risk-taking in competitive markets worldwide",
          "The pursuit of excellence drives innovation and growth beyond",
          "conventional boundaries into uncharted territories of success"][i % 5]}
      </div>
    ))}
  </div>
);

/* Registration marks — reference: "pendulum lines, thin vertical with small circles" */
const RegMarks: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {/* Top-left */}
    <circle cx={60} cy={60} r={4} fill="none" stroke={PRI} strokeWidth={0.5} opacity={0.15} />
    <line x1={60} y1={64} x2={60} y2={180} stroke={PRI} strokeWidth={0.5} opacity={0.08} />
    {/* Top-right */}
    <circle cx={1020} cy={60} r={4} fill="none" stroke={PRI} strokeWidth={0.5} opacity={0.15} />
    <line x1={1020} y1={64} x2={1020} y2={180} stroke={PRI} strokeWidth={0.5} opacity={0.08} />
    {/* Bottom-left */}
    <circle cx={60} cy={1860} r={4} fill="none" stroke={PRI} strokeWidth={0.5} opacity={0.15} />
    <line x1={60} y1={1740} x2={60} y2={1856} stroke={PRI} strokeWidth={0.5} opacity={0.08} />
    {/* Bottom-right */}
    <circle cx={1020} cy={1860} r={4} fill="none" stroke={PRI} strokeWidth={0.5} opacity={0.15} />
    <line x1={1020} y1={1740} x2={1020} y2={1856} stroke={PRI} strokeWidth={0.5} opacity={0.08} />
  </svg>
);

/* Green horizontal band — reference: "100% width, 8% height, MaskExpand left→right" */
const GreenBand: React.FC<{ fl: number; fps: number; y: number; h: number; d: number }> = ({ fl, fps, y, h, d }) => {
  const p = sp(fl, d, fps, { stiffness: 60, damping: 22, mass: 1 });
  const scX = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: 0, top: y, width: 1080, height: h,
      backgroundColor: ACC, transformOrigin: "left center",
      transform: `scaleX(${scX})`,
    }} />
  );
};

/* ═══ SCENE 1 — Editorial: Green band + grayscale images + "INFINI" ═══ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 72; if (frame > END) return null; const fl = frame;
  const wX = noise2D("s1x", fl * 0.012, 0) * 6;
  const wY = noise2D("s1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("s1r", fl * 0.008, 0.2) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 40, damping: 18, mass: 1.3 });
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.15, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350, eB = eP * 18;
  const IMP = 14;
  const skD = Math.max(0, 1 - (fl - IMP) / 8);
  const skX = fl >= IMP ? Math.sin(fl * 3.8) * 6 * skD : 0;
  const camX = wX + oX + eX + skX, camY = wY, camZ = wZ * oS * (1 + eP * 0.08), camB = Math.max(oB, eB);

  const acP = sp(fl, 14, fps, { stiffness: 200, damping: 14, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.6, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tP = sp(fl, 6, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, ${BG_C}, ${BG_E})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ESPACE" f={fl} s="s1g" fs={200} x={-40} y={200} r={-3} c="rgba(26,26,26,0.04)" fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <RegMarks />
          {/* Green band — reference: 40% from top, 8% height */}
          <GreenBand fl={fl} fps={fps} y={700} h={150} d={3} />
          {/* Body filler text ON the green band — editorial signature */}
          <BodyFiller x={80} y={710} w={400} lines={5} color={TX} />
          {/* Grayscale image — using existing with CSS filter */}
          <div style={{
            position: "absolute", left: 540, top: 350, width: 450, height: 550,
            filter: "grayscale(100%) contrast(1.1)",
            overflow: "hidden", borderRadius: 4,
          }}>
            <AnimatedImage
              src="generated/telescope-3d.png"
              entrance="parallax-rise"
              width={450} height={550}
              delay={4} exitFrame={END - 10} exitDuration={8}
              objectFit="cover"
            />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={10} c={ACC} sp={0.3} sd="s1d" />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Headline — reference: "The way" at top, bold 72px */}
          <div style={{ position: "absolute", top: 200, left: 80, opacity: tOp }}>
            <span style={{ fontSize: 72, fontFamily: INTER, fontWeight: 900, color: PRI, letterSpacing: "-2px" }}>L&apos;espace</span>
          </div>
          {/* Drop-cap first letter — reference signature */}
          <ChromaticAberration intensity={acChroma}><div style={{
            position: "absolute", top: 1100, left: 80, right: 80, textAlign: "left",
            transform: `scale(${acScale})`, opacity: acOp,
            filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
            transformOrigin: "left center",
          }}>
            <span style={{ fontSize: 160, fontFamily: INTER, fontWeight: 900, color: PRI }}>
              <span style={{ color: HI }}>I</span>NFINI
            </span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACC} sd="s1b" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)" /><Grain opacity={0.035} /><Vignette i={0.5} />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 2 — Green triangle + image + "ÉTOILES" ═══ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 68, END = 144; if (frame < START - 1 || frame > END) return null; const fl = Math.max(0, frame - START);
  const wX = noise2D("s2x", fl * 0.01, 0) * 5;
  const wY = noise2D("s2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("s2r", fl * 0.006, 0.3) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;
  const oP = sp(fl, 0, fps, { stiffness: 45, damping: 20, mass: 1.2 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -300, eB = eP * 16;
  const IMP = 16;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4) * 7 * skD : 0;
  const camX = wX + oX + eX + skX, camY = wY, camZ = wZ * oS * (1 + eP * 0.06), camB = Math.max(oB, eB);

  const acP = sp(fl, 16, fps, { stiffness: 180, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });

  // Green triangle — reference: "speech bubble triangle shape"
  const triP = sp(fl, 3, fps, { stiffness: 80, damping: 18, mass: 1 });
  const triS = interpolate(triP, [0, 1], [0, 1], { extrapolateRight: "clamp" });
  const triOp = interpolate(triP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const tP = sp(fl, 8, fps, { stiffness: 90, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${BG_C}, ${BG_E})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ÉTOILES" f={fl} s="s2g" fs={140} x={200} y={180} r={3} c="rgba(26,26,26,0.035)" fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <RegMarks />
          {/* Green triangle */}
          <svg width={500} height={600} style={{ position: "absolute", left: 80, top: 350, opacity: triOp, transform: `scale(${triS})`, transformOrigin: "center center" }}>
            <polygon points="250,0 500,600 0,600" fill={ACC} />
          </svg>
          <BodyFiller x={120} y={600} w={350} lines={4} color={TX} />
          {/* Grayscale image */}
          <div style={{
            position: "absolute", left: 500, top: 300, width: 480, height: 600,
            filter: "grayscale(100%) contrast(1.1)", overflow: "hidden", borderRadius: 4,
          }}>
            <AnimatedImage
              src="generated/nebula-orb.png"
              entrance="mask-circle"
              width={480} height={600}
              delay={START + 6} exitFrame={END - 10} exitDuration={8}
              objectFit="cover"
            />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={ACC} sp={0.25} sd="s2d" />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1200, left: 80, opacity: tOp }}>
            <TextScramble text="au-delà des" delay={8} fontSize={36} fontWeight={400} fontFamily={INTER} color={SUB} />
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position: "absolute", top: 1280, left: 80, right: 80,
            transform: `scale(${acScale})`, opacity: acOp,
            filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "left center",
          }}>
            <span style={{ fontSize: 120, fontFamily: INTER, fontWeight: 900, color: PRI }}>
              <span style={{ color: HI }}>É</span>TOILES
            </span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACC} sd="s2b" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)" /><Grain opacity={0.035} /><Vignette i={0.5} />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 3 — Green circle + shatter + "MONDES" ═══ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 140, END = 216; if (frame < START - 1 || frame > END) return null; const fl = Math.max(0, frame - START);
  const wX = noise2D("s3x", fl * 0.01, 0) * 4;
  const wY = noise2D("s3y", fl * 0.008, 0.4) * 3;
  const wR = noise2D("s3r", fl * 0.006, 0.5) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;
  const oP = sp(fl, 0, fps, { stiffness: 35, damping: 18, mass: 1.4 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 14, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const IMP = 20;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.3) * 5 * skD : 0;
  const camX = wX + skX, camY = wY + oY, camZ = wZ * oS, camB = Math.max(oB, eP > 0.3 ? eP * 6 : 0);

  // Green circle that shatters
  const circP = sp(fl, 3, fps, { stiffness: 50, damping: 16, mass: 1.2 });
  const circS = interpolate(circP, [0, 1], [0, 1], { extrapolateRight: "clamp" });
  const circOp = interpolate(circP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  // Shatter at IMPACT — fragments fly outward
  const SHATTER = 20;
  const shP = Math.max(0, fl - SHATTER) / 20;
  const shattered = fl >= SHATTER;

  const acP = sp(fl, 20, fps, { stiffness: 160, damping: 14, mass: 1.2 });
  const acScale = interpolate(acP, [0, 1], [1.8, 1]);
  const acOp = interpolate(acP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [20, 23], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tP = sp(fl, 10, fps, { stiffness: 80, damping: 20, mass: 1.1 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Shatter fragments
  const fragments = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const dist = shP * (150 + (i % 3) * 80);
    const rot = shP * (i % 2 === 0 ? 45 : -30);
    const fOp = Math.max(0, 1 - shP * 1.5);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, r: rot, op: fOp, sz: 30 + (i % 4) * 15 };
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, ${BG_C}, ${BG_E})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="MONDES" f={fl} s="s3g" fs={180} x={-30} y={300} r={2} c="rgba(26,26,26,0.035)" fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <RegMarks />
          <BodyFiller x={80} y={1350} w={400} lines={3} color={SUB} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={ACC} sp={0.2} sd="s3d" />
          {/* Green circle — 500px, center */}
          <div style={{ position: "absolute", left: 540 - 250, top: 400, opacity: circOp, transform: `scale(${circS})` }}>
            {!shattered && (
              <div style={{
                width: 500, height: 500, borderRadius: "50%", backgroundColor: ACC,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <span style={{ fontSize: 48, fontFamily: INTER, fontWeight: 900, color: TX }}>ESPACE</span>
              </div>
            )}
            {shattered && (
              <div style={{ position: "relative", width: 500, height: 500 }}>
                {fragments.map((f, i) => (
                  <div key={i} style={{
                    position: "absolute",
                    left: 250 + f.x - f.sz / 2, top: 250 + f.y - f.sz / 2,
                    width: f.sz, height: f.sz,
                    backgroundColor: ACC, opacity: f.op,
                    transform: `rotate(${f.r}deg)`,
                    clipPath: i % 3 === 0 ? "polygon(50% 0%, 100% 100%, 0% 100%)" : i % 3 === 1 ? "polygon(0% 0%, 100% 50%, 0% 100%)" : "polygon(50% 0%, 100% 100%, 0% 50%)",
                  }} />
                ))}
              </div>
            )}
          </div>
          {/* Image behind circle */}
          <div style={{
            position: "absolute", left: 80, top: 500, width: 350, height: 350,
            filter: "grayscale(100%) contrast(1.1)", borderRadius: 4,
          }}>
            <AnimatedImage
              src="generated/planet-rings.png"
              entrance="scale-up"
              width={350} height={350}
              delay={START + 8} exitFrame={END - 10} exitDuration={8}
            />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1050, left: 80, opacity: tOp }}>
            <SplitReveal text="se cachent des" delay={10} fontSize={36} fontWeight={400} fontFamily={INTER} color={SUB} />
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position: "absolute", top: 1130, left: 80, right: 80,
            transform: `scale(${acScale})`, opacity: acOp,
            filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "left center",
          }}>
            <span style={{ fontSize: 130, fontFamily: INTER, fontWeight: 900, color: cFlash < 1 ? PRI : HI }}>MONDES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={ACC} sd="s3b" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)" /><Grain opacity={0.035} /><Vignette i={0.5} />
    </AbsoluteFill>
  );
};

export const Iter1GlassShatter: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (<AbsoluteFill style={{ backgroundColor: BG_E }}>
    <Scene1 frame={f} fps={fps} /><Scene2 frame={f} fps={fps} /><Scene3 frame={f} fps={fps} />
  </AbsoluteFill>);
};
