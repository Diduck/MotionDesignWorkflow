import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { Typewriter, CharStagger } from "../lib/toolkit";

/* Palette from crypto-narrator template */
const BG = "#0a0e1a", GLOW = "#40b0ff", PRI = "#2196F3", GOLD = "#c8a832";
const TX = "#FFFFFF", TX_MUT = "#8899aa", SURF = "#142040";
const { fontFamily: INTER } = loadInter("normal", { weights: ["300", "700", "900"], subsets: ["latin"] });

/* Reference: dark-crypto-narrator.json
   S1: Silhouette with glowing eyes BEHIND a luminous blue 3D globe. Text word-by-word.
   Silhouette: 60-80% frame height = 1150-1540px. Globe: 400-800px diameter.
   Light streaks in background. */

/* CSS Globe — reference: "3D glowing blue globe, Europe-centered, continent outlines" */
const Globe: React.FC<{ fl: number; fps: number; d: number }> = ({ fl, fps, d }) => {
  const p = sp(fl, d, fps, { stiffness: 50, damping: 20, mass: 1.2 });
  const s = interpolate(p, [0, 1], [0.6, 1], { extrapolateRight: "clamp" });
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const rot = fl * 0.3; // continuous slow rotation
  const SZ = 480; // reference: globe ≥ 400px
  return (
    <div style={{
      width: SZ, height: SZ, borderRadius: "50%",
      background: `radial-gradient(circle at 40% 35%, ${GLOW}40, ${PRI}30, ${SURF}80, ${BG})`,
      boxShadow: `0 0 60px ${GLOW}40, 0 0 120px ${GLOW}20, inset 0 0 40px ${GLOW}15`,
      transform: `scale(${s})`, opacity: op,
      position: "relative", overflow: "hidden",
    }}>
      {/* Continent outlines — simplified arcs */}
      <svg width={SZ} height={SZ} style={{ position: "absolute", inset: 0 }} viewBox="0 0 480 480">
        <g transform={`rotate(${rot}, 240, 240)`} opacity={0.3}>
          <ellipse cx={240} cy={240} rx={200} ry={200} fill="none" stroke={GLOW} strokeWidth={1} strokeDasharray="8 12" />
          <ellipse cx={240} cy={240} rx={140} ry={200} fill="none" stroke={GLOW} strokeWidth={0.8} strokeDasharray="6 10" />
          <ellipse cx={240} cy={240} rx={200} ry={140} fill="none" stroke={GLOW} strokeWidth={0.8} />
          {/* Landmass hints */}
          <path d="M180 160 Q200 140 240 145 Q280 150 290 180 Q260 200 220 190Z" fill={GLOW} opacity={0.15} />
          <path d="M150 250 Q170 230 200 240 Q190 280 160 270Z" fill={GLOW} opacity={0.12} />
          <path d="M280 220 Q310 210 320 240 Q310 270 290 260Z" fill={GLOW} opacity={0.12} />
        </g>
      </svg>
      {/* Glow hotspot */}
      <div style={{
        position: "absolute", width: SZ * 0.5, height: SZ * 0.5,
        top: SZ * 0.15, left: SZ * 0.2, borderRadius: "50%",
        background: `radial-gradient(circle, ${GLOW}20, transparent)`,
      }} />
    </div>
  );
};

/* Silhouette — reference: "dark silhouette with glowing white slit-eyes, 60-80% frame height" */
const Silhouette: React.FC<{ fl: number; fps: number }> = ({ fl, fps }) => {
  const H = 1300; // 68% of 1920
  const W = H * 0.45;
  const p = sp(fl, 0, fps, { stiffness: 25, damping: 16, mass: 1.5 });
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  // Slit eyes glow
  const eyeGlow = 0.6 + Math.sin(fl * 0.08) * 0.2;
  return (
    <div style={{ opacity: op }}>
      <svg width={W} height={H} viewBox="0 0 292 1300">
        {/* Body */}
        <path d="M100 200 Q80 400 85 700 Q90 900 95 1300 H197 Q202 900 207 700 Q212 400 192 200Z"
          fill="#1a2a45" />
        {/* Head */}
        <ellipse cx={146} cy={130} rx={55} ry={70} fill="#1a2a45" />
        {/* Shoulders */}
        <path d="M50 250 Q80 200 146 190 Q212 200 242 250 L230 320 H62Z" fill="#1a2a45" />
        {/* Glowing slit eyes */}
        <line x1={120} y1={120} x2={140} y2={120} stroke={TX}
          strokeWidth={3} style={{ filter: `drop-shadow(0 0 8px white) drop-shadow(0 0 16px ${GLOW})` }} />
        <line x1={152} y1={120} x2={172} y2={120} stroke={TX}
          strokeWidth={3} style={{ filter: `drop-shadow(0 0 8px white) drop-shadow(0 0 16px ${GLOW})` }} />
        {/* Edge glow */}
        <path d="M50 250 Q80 200 146 190 Q212 200 242 250" fill="none"
          stroke={GLOW} strokeWidth={2} opacity={0.3}
          style={{ filter: `drop-shadow(0 0 12px ${GLOW})` }} />
      </svg>
    </div>
  );
};

/* Light streaks — reference: "vertical translucent white light streak lines" */
const LightStreaks: React.FC<{ fl: number; n?: number }> = ({ fl, n = 5 }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const x = 100 + i * (880 / n) + Math.sin(i * 2.1) * 40;
    const speed = 1 + i * 0.4;
    const h = 100 + i * 30;
    const yPos = (fl * speed * 2.5 + i * 200) % 2200 - 200;
    return (
      <div key={i} style={{
        position: "absolute", left: x, top: yPos,
        width: 1, height: h, opacity: 0.06 + i * 0.015,
        background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.4), transparent)",
      }} />
    );
  })}</>
);

/* News card with mirror reflection — reference signature */
const NewsCard: React.FC<{ fl: number; fps: number; d: number }> = ({ fl, fps, d }) => {
  const p = sp(fl, d, fps, { stiffness: 80, damping: 16, mass: 1 });
  const s = interpolate(p, [0, 1], [0.6, 1]);
  const op = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const W = 800, H = 200; // reference: DataCard ≥ 756px
  const floatY = Math.sin(fl * 0.05) * 4;
  return (
    <div style={{ transform: `scale(${s}) translateY(${floatY}px)`, opacity: op }}>
      {/* Card */}
      <div style={{
        width: W, height: H, borderRadius: 20, overflow: "hidden",
        background: `linear-gradient(135deg, ${SURF}, #1a2a45)`,
        boxShadow: `0 4px 30px rgba(0,0,0,0.5), 0 0 20px ${GLOW}15`,
        display: "flex", alignItems: "center", padding: 20, gap: 16,
      }}>
        {/* Fake photo */}
        <div style={{
          width: 120, height: 160, borderRadius: 12,
          background: `linear-gradient(135deg, ${PRI}40, ${SURF})`,
          flexShrink: 0,
        }} />
        {/* Headline */}
        <div>
          <div style={{ fontSize: 24, fontWeight: 800, color: TX, fontFamily: INTER, lineHeight: 1.2, textTransform: "uppercase" }}>
            L&apos;ESPACE AU-DELÀ
          </div>
          <div style={{ fontSize: 16, fontWeight: 300, color: TX_MUT, fontFamily: INTER, marginTop: 8 }}>
            Des mondes cachés dans l&apos;univers...
          </div>
        </div>
      </div>
      {/* Mirror reflection — reference signature */}
      <div style={{
        width: W, height: H * 0.6, overflow: "hidden", opacity: 0.2,
        transform: "scaleY(-1)", marginTop: -4,
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)",
      }}>
        <div style={{
          width: W, height: H, borderRadius: 20,
          background: `linear-gradient(135deg, ${SURF}, #1a2a45)`,
        }} />
      </div>
    </div>
  );
};

/* Mascot sphere — reference: "cute blue sphere mascot, dot eyes, tiny smile" */
const Mascot: React.FC<{ fl: number; fps: number; d: number; x: number; y: number }> = ({ fl, fps, d, x, y }) => {
  const p = sp(fl, d, fps, { stiffness: 120, damping: 14, mass: 0.8 });
  const s = interpolate(p, [0, 1], [0.3, 1], { easing: eOutBack });
  const op = interpolate(p, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const bounce = Math.sin(fl * 0.1) * 5;
  const SZ = 120;
  return (
    <div style={{
      position: "absolute", left: x - SZ / 2, top: y - SZ / 2 + bounce,
      transform: `scale(${s})`, opacity: op,
    }}>
      <div style={{
        width: SZ, height: SZ, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, ${GLOW}60, ${PRI})`,
        boxShadow: `0 0 20px ${GLOW}40`,
        position: "relative",
      }}>
        {/* Eyes */}
        <div style={{ position: "absolute", top: SZ * 0.38, left: SZ * 0.3, width: 8, height: 8, borderRadius: "50%", backgroundColor: "#0a0e1a" }} />
        <div style={{ position: "absolute", top: SZ * 0.38, left: SZ * 0.58, width: 8, height: 8, borderRadius: "50%", backgroundColor: "#0a0e1a" }} />
        {/* Smile */}
        <svg width={30} height={15} style={{ position: "absolute", top: SZ * 0.55, left: SZ * 0.35 }}>
          <path d="M5 2 Q15 14 25 2" fill="none" stroke="#0a0e1a" strokeWidth={2.5} />
        </svg>
      </div>
    </div>
  );
};

/* ═══ SCENE 1 — Globe + Silhouette + "INFINI" ═══ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 72; if (frame > END) return null; const fl = frame;
  const wX = noise2D("c1x", fl * 0.012, 0) * 6;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 5;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.3;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 30, damping: 16, mass: 1.5 });
  const oS = interpolate(oP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.15, 1], [12, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 300, eB = eP * 18;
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

  const tP = sp(fl, 8, fps, { stiffness: 80, damping: 20, mass: 1 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 20%, #1a2340, ${BG})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ESPACE" f={fl} s="c1g" fs={200} x={-40} y={250} r={3} c={`${GLOW}08`} fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <LightStreaks fl={fl} n={5} />
          {/* Silhouette BEHIND globe at Z1 — reference: "silhouette looms behind globe" */}
          <div style={{ position: "absolute", left: 540 - 292 / 2, top: 200 }}>
            <Silhouette fl={fl} fps={fps} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={10} c={GLOW} sp={0.25} sd="c1d" />
          {/* Globe IN FRONT of silhouette at Z2 */}
          <div style={{ position: "absolute", left: 540 - 240, top: 500 }}>
            <Globe fl={fl} fps={fps} d={3} />
          </div>
          <Mascot fl={fl} fps={fps} d={20} x={820} y={700} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1350, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <span style={{ fontSize: 36, fontFamily: INTER, fontWeight: 300, color: TX_MUT, letterSpacing: "0.06em" }}>L&apos;ESPACE</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{ position: "absolute", top: 1420, left: 80, right: 80, textAlign: "center", transform: `scale(${acScale})`, opacity: acOp, filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "center center" }}>
            <span style={{ fontSize: 110, fontFamily: INTER, fontWeight: 900, color: cFlash < 1 ? TX : GLOW,
              textShadow: cFlash >= 1 ? `0 0 40px ${GLOW}50, 0 0 80px ${GLOW}25` : "none" }}>INFINI</span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="c1b" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={22} color="rgba(10,14,26,0.6)" /><Grain opacity={0.05} /><Vignette i={0.65} />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 2 — News Card + Mirror Reflection + "ÉTOILES" ═══ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 68, END = 144; if (frame < START - 1 || frame > END) return null; const fl = Math.max(0, frame - START);
  const wX = noise2D("c2x", fl * 0.01, 0) * 5;
  const wY = noise2D("c2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("c2r", fl * 0.006, 0.3) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;
  const oP = sp(fl, 0, fps, { stiffness: 45, damping: 20, mass: 1.2 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -300, eB = eP * 16;
  const IMP = 16;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const camX = wX + oX + eX + skX, camY = wY, camZ = wZ * oS * (1 + eP * 0.06), camB = Math.max(oB, eB);

  const acP = sp(fl, 16, fps, { stiffness: 180, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });

  const tP = sp(fl, 8, fps, { stiffness: 90, damping: 22, mass: 0.9 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, #1a2340, ${BG})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="ÉTOILES" f={fl} s="c2g" fs={160} x={100} y={200} r={-3} c={`${GLOW}06`} fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <LightStreaks fl={fl} n={4} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={GLOW} sp={0.2} sd="c2d" />
          {/* News card — centered, 800px wide, with mirror reflection */}
          <div style={{ position: "absolute", left: 540 - 400, top: 450 }}>
            <NewsCard fl={fl} fps={fps} d={4} />
          </div>
          <Mascot fl={fl} fps={fps} d={12} x={180} y={850} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1350, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <CharStagger text="AU-DELÀ DES" delay={8} charGap={2} fontSize={36} fontWeight={300} fontFamily={INTER} color={TX_MUT} style={{ letterSpacing: "0.06em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{ position: "absolute", top: 1420, left: 80, right: 80, textAlign: "center", transform: `scale(${acScale})`, opacity: acOp, filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "center center" }}>
            <span style={{ fontSize: 110, fontFamily: INTER, fontWeight: 900, color: GLOW,
              textShadow: `0 0 40px ${GLOW}50, 0 0 80px ${GLOW}25` }}>ÉTOILES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="c2b" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={22} color="rgba(10,14,26,0.6)" /><Grain opacity={0.05} /><Vignette i={0.65} />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 3 — Comparison bars + "MONDES" ═══ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 140, END = 216; if (frame < START - 1 || frame > END) return null; const fl = Math.max(0, frame - START);
  const wX = noise2D("c3x", fl * 0.01, 0) * 4;
  const wY = noise2D("c3y", fl * 0.008, 0.4) * 3;
  const wR = noise2D("c3r", fl * 0.006, 0.5) * 0.2;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.002;
  const oP = sp(fl, 0, fps, { stiffness: 35, damping: 18, mass: 1.4 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oB = interpolate(oP, [0, 0.12, 1], [10, 2, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 14, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const IMP = 18;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 3.3) * 5 * skD : 0;
  const camX = wX + skX, camY = wY + oY, camZ = wZ * oS, camB = Math.max(oB, eP > 0.3 ? eP * 6 : 0);

  // Bars — reference: "vertical bar columns, gradient gold-to-dark, growing upward"
  const barData = [
    { label: "A", h: 600, color: GOLD, d: 4 },
    { label: "B", h: 900, color: GLOW, d: 8 },
  ];

  const acP = sp(fl, 18, fps, { stiffness: 130, damping: 14, mass: 1.2 });
  const acScale = interpolate(acP, [0, 1], [1.8, 1]);
  const acOp = interpolate(acP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.5, 0.2, 0, 0], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });

  const tP = sp(fl, 10, fps, { stiffness: 70, damping: 20, mass: 1.1 });
  const tOp = interpolate(tP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: eOp }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 60%, #1a2340, ${BG})` }} />
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px,${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="MONDES" f={fl} s="c3g" fs={180} x={-20} y={300} r={2} c={`${GLOW}06`} fontFamily={INTER} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px,${camY * 0.3}px)` }}>
          <LightStreaks fl={fl} n={6} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px,${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={GLOW} sp={0.2} sd="c3d" />
          {/* Comparison bars */}
          {barData.map((b, i) => {
            const bP = sp(fl, b.d, fps, { stiffness: 60, damping: 16, mass: 1.2 });
            const bH = interpolate(bP, [0, 1], [0, b.h]);
            const bOp = interpolate(bP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <div key={i} style={{
                position: "absolute",
                left: i === 0 ? 260 : 600,
                bottom: 1920 - 1300,
                width: 180, height: bH,
                borderRadius: "12px 12px 0 0", opacity: bOp,
                background: `linear-gradient(to top, ${b.color}30, ${b.color})`,
                boxShadow: `0 0 20px ${b.color}30`,
              }}>
                {/* Avatar circle on top */}
                <div style={{
                  position: "absolute", top: -50, left: 90 - 35,
                  width: 70, height: 70, borderRadius: "50%",
                  border: `3px ${i === 0 ? "dashed" : "solid"} ${b.color}`,
                  background: `${SURF}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, fontWeight: 700, color: b.color, fontFamily: INTER,
                }}>
                  {b.label}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1350, left: 80, right: 80, textAlign: "center", opacity: tOp }}>
            <Typewriter text="SE CACHENT DES" delay={10} speed={2} fontSize={36} fontWeight={300} fontFamily={INTER} color={TX_MUT} cursorColor={GLOW} style={{ display: "inline-block", letterSpacing: "0.06em" }} />
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{ position: "absolute", top: 1430, left: 80, right: 80, textAlign: "center", transform: `scale(${acScale})`, opacity: acOp, filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined, transformOrigin: "center center" }}>
            <span style={{ fontSize: 110, fontFamily: INTER, fontWeight: 900, color: GLOW,
              textShadow: `0 0 40px ${GLOW}50, 0 0 80px ${GLOW}25` }}>MONDES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px,${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="c3b" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={22} color="rgba(10,14,26,0.6)" /><Grain opacity={0.05} /><Vignette i={0.65} />
    </AbsoluteFill>
  );
};

export const Iter1CryptoNarrator: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (<AbsoluteFill style={{ backgroundColor: BG }}>
    <Scene1 frame={f} fps={fps} /><Scene2 frame={f} fps={fps} /><Scene3 frame={f} fps={fps} />
  </AbsoluteFill>);
};
