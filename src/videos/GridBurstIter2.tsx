import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random, staticFile, Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { AnimatedImage } from "../lib/visuals";

// ─── DESIGN: grid-burst palette & typo ───────────────────────────────────────
const { fontFamily: PF } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"], subsets: ["latin"],
});

const BG = "#f5f2ee";
const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e";
const ACCENT = "#e8192c";
const TK = "#2d2d2d";
const TL = "#6b6560";
const CREAM = "#f4f0ea";
const GRID_C = "#d0ccc6";
const GRID_DK = "#7a1525";
const W = 1080;
const H = 1920;

// ─── FULL-SCENE GRID (lesson iter1: must be persistent, not floating) ────────
const FullGrid: React.FC<{
  lineColor?: string; opacity?: number; cellSize?: number;
}> = ({ lineColor = GRID_C, opacity = 0.25, cellSize = 30 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
    {Array.from({ length: Math.ceil(H / cellSize) + 1 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * cellSize} x2={W} y2={i * cellSize}
        stroke={lineColor} strokeWidth={1} />
    ))}
    {Array.from({ length: Math.ceil(W / cellSize) + 1 }, (_, i) => (
      <line key={`v${i}`} x1={i * cellSize} y1={0} x2={i * cellSize} y2={H}
        stroke={lineColor} strokeWidth={1} />
    ))}
    {/* Intersection dots for precision feel */}
    {Array.from({ length: Math.ceil(H / cellSize) + 1 }, (_, r) =>
      Array.from({ length: Math.ceil(W / cellSize) + 1 }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * cellSize} cy={r * cellSize}
          r={1} fill={lineColor} />
      ))
    )}
  </svg>
);

// ─── FLOATING GRID RECT (accent, ON TOP of full grid) ───────────────────────
const GridRect: React.FC<{
  x: number; y: number; w: number; h: number; lineColor?: string;
}> = ({ x, y, w, h, lineColor = GRID_C }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w, height: h,
    backgroundImage: `repeating-linear-gradient(${lineColor} 0 1px, transparent 1px 30px),
                      repeating-linear-gradient(90deg, ${lineColor} 0 1px, transparent 1px 30px)`,
    backgroundSize: "30px 30px", opacity: 0.5,
  }} />
);

// ─── STAR-BURST ──────────────────────────────────────────────────────────────
const StarBurst: React.FC<{
  size: number; color: string; fl: number; seed: string;
  style?: React.CSSProperties;
}> = ({ size, color, fl, seed, style }) => {
  const rot = Math.sin(fl * 0.03) * 2;
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const r = i % 2 === 0
      ? size / 2 * (0.9 + random(`${seed}r${i}`) * 0.2)
      : size / 2 * (0.35 + random(`${seed}ir${i}`) * 0.15);
    pts.push(`${size / 2 + r * Math.cos(a)},${size / 2 + r * Math.sin(a)}`);
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", transform: `rotate(${rot}deg)`, ...style }}>
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
};

// ─── DIAGONAL LIGHT ──────────────────────────────────────────────────────────
const DiagLight: React.FC<{ fl: number }> = ({ fl }) => (
  <div style={{
    position: "absolute", inset: 0,
    background: `linear-gradient(135deg,
      transparent 20%, rgba(255,255,255,0.15) 25%,
      rgba(255,255,255,0.15) 35%, transparent 40%,
      transparent 55%, rgba(255,255,255,0.12) 60%,
      rgba(255,255,255,0.12) 68%, transparent 73%)`,
    filter: "blur(12px)",
    transform: `translateX(${interpolate(fl, [0, 80], [0, 15], { extrapolateRight: "clamp" })}px)`,
  }} />
);

// ─── CURVED S-LINE ───────────────────────────────────────────────────────────
const SLine: React.FC<{
  fl: number; delay: number; x1: number; y1: number; x2: number; y2: number;
}> = ({ fl, delay, x1, y1, x2, y2 }) => {
  const p = interpolate(fl, [delay, delay + 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });
  const cx1 = x1 + (x2 - x1) * 0.3 + 100;
  const cy1 = y1 + (y2 - y1) * 0.3;
  const cx2 = x2 - (x2 - x1) * 0.3 - 80;
  const cy2 = y1 + (y2 - y1) * 0.7;
  const d = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke="#c0bbb5" strokeWidth={1.5}
        strokeDasharray={2200} strokeDashoffset={2200 * (1 - p)} strokeLinecap="round" />
    </svg>
  );
};

// ─── WHITE FLASH ─────────────────────────────────────────────────────────────
const Flash: React.FC<{ frame: number; center: number; dur?: number }> = ({
  frame, center, dur = 8,
}) => {
  const h = dur / 2;
  const op = interpolate(frame, [center - h, center, center + h], [0, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: BG, opacity: op, pointerEvents: "none" }} />;
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: Paper scroll image CENTER + staircase text overlay
// "Le papier" / "inventé" / "en Chine" / "il y a" / "2000 ANS" accent
// Layout: image center overlapping text, staircase 5 lines
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 62;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // CAMERA
  const wX = noise2D("c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const oS = interpolate(oP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 200; const eS = 1 + eP * 0.15; const eRt = eP * -2; const eB = eP * 20;
  const IMP = 16;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = wX + fl * 0.4 + oX + eX + skX;
  const camY = wY + fl * 0.2 + oY + eY + skY;
  const camR = wR + oR + eRt; const camZ = wZ * oS * eS; const camB = Math.max(oB, eB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // TEXT lines (5-line staircase — lesson iter1)
  const lines = [
    { t: "Le papier", fs: 54, fw: 400, c: TL, d: 2 },
    { t: "inventé", fs: 78, fw: 700, c: TK, d: 5 },
    { t: "en Chine", fs: 66, fw: 500, c: TK, d: 8 },
    { t: "il y a", fs: 48, fw: 400, c: TL, d: 11 },
  ];
  const lineAnims = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
      y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });

  // Accent: "2000 ANS"
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFl = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cFl >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";

  // Star-burst pair (TR + BL)
  const sb1 = sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 6, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="PAPIER" f={fl} s="g1p" fs={350} x={-40} y={300} r={-3} c="rgba(168,25,46,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 200, top: 400, width: 700, height: 700, background: `radial-gradient(circle, ${PRIMARY}10 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>

          {/* Z1 — FULL-SCENE GRID + floating rect + stars + diag light + S-line */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={250} y={350} w={500} h={550} />
            <DiagLight fl={fl} />
            <SLine fl={fl} delay={14} x1={850} y1={150} x2={750} y2={1800} />
            <StarBurst size={420} color={PRIMARY} fl={fl} seed="s1a" style={{ top: -160, right: -160, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={350} color={TK} fl={fl} seed="s1b" style={{ bottom: -130, left: -130, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Paper scroll image CENTER (overlapping text zone) + dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={16} c={TK} sp={0.2} sd="d1" />
            <div style={{ position: "absolute", left: 280, top: 380 }}>
              <AnimatedImage src="generated/paper-scroll.png" entrance="scale-rotate"
                width={480} height={480} delay={START + 3} exitFrame={END - 6}
                seed="scr1" shadow borderRadius="8px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text (left≥180 for safe zone — lesson iter1) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* 5-line staircase starting at y=300, covering down to y=1100+ */}
            {lines.map((l, i) => (
              <div key={i} style={{
                position: "absolute", left: 180 + i * 50, top: 300 + i * 120,
                opacity: lineAnims[i].op, transform: `translateY(${lineAnims[i].y}px)`,
              }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>
                  {l.t}
                </span>
              </div>
            ))}

            {/* Accent "2000 ANS" at line 5 position */}
            <div style={{ position: "absolute", left: 180, right: 80, top: 780 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 120, fontWeight: 800, fontStyle: "italic", color: cFl < 1 ? "#ffffff" : PRIMARY, textShadow: aGlow, letterSpacing: "-0.02em" }}>
                    2000 ANS
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            {/* Lower-third: progress-like line + small text */}
            <div style={{ position: "absolute", left: 180, top: 1400, opacity: 0.5 }}>
              <div style={{ width: interpolate(sp(fl, 20, fps, { stiffness: 60, damping: 20, mass: 1 }), [0, 1], [0, 400]), height: 2, backgroundColor: PRIMARY }} />
            </div>
            <div style={{ position: "absolute", left: 180, top: 1420, opacity: interpolate(sp(fl, 24, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.35]) }}>
              <span style={{ fontFamily: PF, fontSize: 24, fontWeight: 400, fontStyle: "italic", color: TL }}>inventé en Chine</span>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.3)" />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — PHOTO: Gutenberg press + "GUTENBERG" overlay + lower text block
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 60, END = 134;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 110, damping: 20, mass: 0.9 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exX = eP * 300; const exY = eP * -250; const exS = 1 + eP * 0.12; const exR = eP * 2; const exB = eP * 20;
  const IMP = 8;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = wX + fl * 0.3 + oX + exX + skX;
  const camY = wY + fl * 0.15 + oY + exY + skY;
  const camR = wR + oR + exR; const camZ = wZ * oS * exS; const camB = Math.max(oB, exB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ken Burns
  const kbS = interpolate(fl, [0, END - START], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbX = interpolate(fl, [0, END - START], [0, 25], { extrapolateRight: "clamp" });

  // Text
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t1Op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "GUTENBERG" accent
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFl = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = cFl >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // "a changé le monde" + "1400 ans plus tard"
  const t3 = sp(fl, 16, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t3Op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t4 = sp(fl, 22, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t4Op = interpolate(t4, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 — Full-bleed photo */}
          <div style={{ position: "absolute", inset: -60, transform: `translate(${camX * 0.15 + kbX}px, ${camY * 0.15}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/gutenberg-press.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          {/* Scrim */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.5) 35%, rgba(0,0,0,0.75) 100%)" }} />

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.06 }}>
            <FullGrid lineColor="#ffffff" opacity={1} />
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={12} c="#ffffff" sp={0.15} sd="d2" />
          </div>

          {/* Z3 — Text: lower-third block with staircase */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "l'imprimerie de" */}
            <div style={{ position: "absolute", left: 100, top: 950, opacity: t1Op }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: CREAM, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>l'imprimerie de</span>
            </div>

            {/* "GUTENBERG" accent */}
            <div style={{ position: "absolute", left: 100, right: 80, top: 1010 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 108, fontWeight: 800, fontStyle: "italic", color: cFl < 1 ? "#ffffff" : ACCENT, textShadow: `${glow}, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.02em" }}>
                    GUTENBERG
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            {/* "a changé le monde" */}
            <div style={{ position: "absolute", left: 150, top: 1150, opacity: t3Op }}>
              <span style={{ fontFamily: PF, fontSize: 54, fontWeight: 500, fontStyle: "italic", color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>a changé le monde</span>
            </div>

            {/* "1400 ans plus tard" */}
            <div style={{ position: "absolute", left: 200, top: 1230, opacity: t4Op }}>
              <span style={{ fontFamily: PF, fontSize: 48, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>1400 ans plus tard</span>
            </div>

            {/* Lower accent bar */}
            <div style={{ position: "absolute", left: 100, top: 1500, width: 250, height: 3, backgroundColor: ACCENT, opacity: interpolate(sp(fl, 26, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.6]), transform: `scaleX(${sp(fl, 26, fps, { stiffness: 80, damping: 20, mass: 1 })})`, transformOrigin: "left" }} />
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — INVERTED: "TIMING" + hourglass accent visual (lesson iter1)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 132, END = 182;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("c3x", fl * 0.012, 0) * 10;
  const wY = noise2D("c3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 130, damping: 16, mass: 0.7 });
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const exX = eP * -300; const exS = 1 + eP * 0.1; const exB = eP * 20;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 8 * skD : 0;
  const camX = wX + oX + exX + skX;
  const camY = wY + fl * 0.2 + oY + skY;
  const camR = wR + oR; const camZ = wZ * oS * exS; const camB = Math.max(oB, exB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Star-burst pairs
  const sb1 = sp(fl, 2, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 3, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  // Text
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t2 = sp(fl, 8, fps, { stiffness: 100, damping: 22, mass: 1 });

  // "TIMING" accent
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.5, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="TIMING" f={fl} s="g3t" fs={400} x={-80} y={200} r={-3} c="rgba(244,240,234,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 200, top: 500, width: 700, height: 700, background: "radial-gradient(circle, rgba(244,240,234,0.08) 0%, transparent 60%)", borderRadius: "50%" }} />
          </div>

          {/* Z1 — Inverted grid + stars */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid lineColor={GRID_DK} opacity={0.15} />
            <StarBurst size={400} color={CREAM} fl={fl} seed="s3a" style={{ top: -150, left: -150, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={340} color={CREAM} fl={fl} seed="s3b" style={{ bottom: -120, right: -120, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — HOURGLASS accent visual (lesson iter1: inverted must have visual) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={10} c={CREAM} sp={0.2} sd="d3" />
            <div style={{ position: "absolute", left: 350, top: 350 }}>
              <AnimatedImage src="generated/hourglass-accent.png" entrance="scale-up"
                width={350} height={350} delay={START + 4} exitFrame={END - 6}
                seed="hg1" borderRadius="0"
                springConfig={{ stiffness: 100, damping: 14, mass: 0.8 }} />
            </div>
          </div>

          {/* Z3 — Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "Le" */}
            <div style={{ position: "absolute", left: 100, right: 100, top: 780, textAlign: "center", opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 54, fontWeight: 400, fontStyle: "italic", color: CREAM }}>Le</span>
            </div>

            {/* "TIMING" accent */}
            <div style={{ position: "absolute", left: 100, right: 100, top: 850, textAlign: "center" }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: PF, fontSize: 144, fontWeight: 800, fontStyle: "italic", color: CREAM, textShadow: "0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)", letterSpacing: "-0.02em" }}>
                    TIMING
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            {/* "est tout." */}
            <div style={{ position: "absolute", left: 100, right: 100, top: 1020, textAlign: "center", opacity: interpolate(t2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 72, fontWeight: 700, fontStyle: "italic", color: CREAM, opacity: 0.85 }}>est tout.</span>
            </div>

            {/* Lower accent line */}
            <div style={{ position: "absolute", left: 350, right: 350, top: 1450, height: 2, backgroundColor: CREAM, opacity: 0.3 }} />
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={CREAM} sd="bk3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={CREAM} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.04} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 4 — CONCLUSION: Globe illustration LEFT + staircase text RIGHT
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 180, END = 242;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("c4x", fl * 0.012, 0) * 10;
  const wY = noise2D("c4y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c4r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const fadeOut = 1 - eP; const exS = 1 - eP * 0.05; const exB = eP * 6;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = wX + fl * 0.3 + oX + skX;
  const camY = wY + fl * 0.15 + oY + skY;
  const camR = wR + oR; const camZ = wZ * oS * exS; const camB = Math.max(oB, exB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;

  // Star-burst pair
  const sb1 = sp(fl, 20, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 22, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  // Text 5-line staircase (RIGHT side)
  const tLines = [
    { t: "l'imprimerie", fs: 48, fw: 400, c: TL, d: 3 },
    { t: "a changé", fs: 72, fw: 700, c: TK, d: 6 },
    { t: "le", fs: 42, fw: 400, c: TL, d: 9 },
  ];
  const tA = tLines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });

  // "MONDE" accent
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFl = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cFl >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";

  // closing note
  const t5 = sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t5Op = interpolate(t5, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="MONDE" f={fl} s="g4w" fs={350} x={-30} y={250} r={3} c="rgba(168,25,46,0.03)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 100, top: 400, width: 600, height: 600, background: `radial-gradient(circle, ${PRIMARY}08 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={80} y={300} w={450} h={600} />
            <DiagLight fl={fl} />
            <SLine fl={fl} delay={16} x1={600} y1={200} x2={500} y2={1700} />
            <StarBurst size={380} color={PRIMARY} fl={fl} seed="s4a" style={{ top: -140, left: -140, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={300} color={TK} fl={fl} seed="s4b" style={{ bottom: -110, right: -110, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Globe illustration LEFT */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
            <Dots f={fl} n={14} c={TK} sp={0.2} sd="d4" />
            <div style={{ position: "absolute", left: 80, top: 350 }}>
              <AnimatedImage src="generated/world-change.png" entrance="parallax-rise"
                width={480} height={550} delay={START + 2} exitFrame={END - 8}
                seed="wld1" shadow borderRadius="12px"
                springConfig={{ stiffness: 80, damping: 16, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text RIGHT staircase (overlapping image zone) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {tLines.map((l, i) => (
              <div key={i} style={{
                position: "absolute", left: 500 + i * 40, top: 450 + i * 100,
                opacity: tA[i].op, transform: `translateY(${tA[i].y}px)`,
              }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>
                  {l.t}
                </span>
              </div>
            ))}

            {/* "MONDE" accent */}
            <div style={{ position: "absolute", left: 480, right: 80, top: 780 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 120, fontWeight: 800, fontStyle: "italic", color: cFl < 1 ? "#ffffff" : PRIMARY, textShadow: aGlow, letterSpacing: "-0.02em" }}>
                    MONDE
                  </span>
                </div>
              </ChromaticAberration>
            </div>

            {/* "le timing est tout." closing */}
            <div style={{ position: "absolute", left: 520, top: 930, opacity: t5Op }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: TL }}>le timing est tout.</span>
            </div>

            {/* Lower-third dots + line */}
            <div style={{ position: "absolute", left: 500, top: 1450, display: "flex", gap: 14, opacity: 0.4 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: interpolate(sp(fl, 24 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]) }} />
              ))}
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk4" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.3)" />
      <Grain opacity={0.035} />
      <Vignette i={0.2} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const GridBurstIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
      <Flash frame={frame} center={58} />
      <Flash frame={frame} center={178} />
    </AbsoluteFill>
  );
};
