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

const { fontFamily: PF } = loadPlayfair("italic", {
  weights: ["400", "500", "700", "800"], subsets: ["latin"],
});

const BG = "#f5f2ee"; const BG_ALT = "#8b1a2b";
const PRIMARY = "#a8192e"; const ACCENT = "#e8192c";
const TK = "#2d2d2d"; const TL = "#6b6560"; const CREAM = "#f4f0ea";
const GRID_C = "#d0ccc6"; const GRID_DK = "#7a1525";
const W = 1080; const H = 1920;

// ─── SHARED COMPONENTS (same as iter2 but with improvements) ─────────────────
const FullGrid: React.FC<{ lineColor?: string; opacity?: number }> = ({
  lineColor = GRID_C, opacity = 0.3,
}) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
    {Array.from({ length: Math.ceil(H / 30) + 1 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 30} x2={W} y2={i * 30} stroke={lineColor} strokeWidth={1.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 30) + 1 }, (_, i) => (
      <line key={`v${i}`} x1={i * 30} y1={0} x2={i * 30} y2={H} stroke={lineColor} strokeWidth={1.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 30) + 1 }, (_, r) =>
      Array.from({ length: Math.ceil(W / 30) + 1 }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 30} cy={r * 30} r={1.2} fill={lineColor} />
      ))
    )}
  </svg>
);

const GridRect: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w, height: h,
    backgroundImage: `repeating-linear-gradient(${GRID_C} 0 1px, transparent 1px 30px), repeating-linear-gradient(90deg, ${GRID_C} 0 1px, transparent 1px 30px)`,
    backgroundSize: "30px 30px", opacity: 0.5,
  }} />
);

const StarBurst: React.FC<{
  size: number; color: string; fl: number; seed: string; style?: React.CSSProperties;
}> = ({ size, color, fl, seed, style }) => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const r = i % 2 === 0 ? size / 2 * (0.9 + random(`${seed}r${i}`) * 0.2) : size / 2 * (0.35 + random(`${seed}ir${i}`) * 0.15);
    pts.push(`${size / 2 + r * Math.cos(a)},${size / 2 + r * Math.sin(a)}`);
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", transform: `rotate(${Math.sin(fl * 0.03) * 2}deg)`, ...style }}>
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
};

const DiagLight: React.FC<{ fl: number }> = ({ fl }) => (
  <div style={{
    position: "absolute", inset: 0,
    background: `linear-gradient(135deg, transparent 20%, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.15) 35%, transparent 40%, transparent 55%, rgba(255,255,255,0.12) 60%, rgba(255,255,255,0.12) 68%, transparent 73%)`,
    filter: "blur(12px)", transform: `translateX(${interpolate(fl, [0, 80], [0, 15], { extrapolateRight: "clamp" })}px)`,
  }} />
);

const SLine: React.FC<{ fl: number; delay: number; x1: number; y1: number; x2: number; y2: number }> = ({ fl, delay, x1, y1, x2, y2 }) => {
  const p = interpolate(fl, [delay, delay + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const d = `M ${x1} ${y1} C ${x1 + 100} ${y1 + (y2 - y1) * 0.3}, ${x2 - 80} ${y1 + (y2 - y1) * 0.7}, ${x2} ${y2}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke="#c0bbb5" strokeWidth={1.5} strokeDasharray={2200} strokeDashoffset={2200 * (1 - p)} strokeLinecap="round" />
    </svg>
  );
};

const Flash: React.FC<{ frame: number; center: number }> = ({ frame, center }) => {
  const op = interpolate(frame, [center - 4, center, center + 4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (op < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: BG, opacity: op, pointerEvents: "none" }} />;
};

// Camera helper
const useCam = (fl: number, fps: number, seeds: string, cfg: {
  oStiff: number; oDamp: number; oMass: number;
  oScale: number; oX: number; oY: number; oRot: number;
  eDir: [number, number]; eRot: number;
  imp: number; impI: number;
}, end: number, frame: number) => {
  const wX = noise2D(`${seeds}x`, fl * 0.012, 0) * 10;
  const wY = noise2D(`${seeds}y`, fl * 0.01, 0.5) * 7;
  const wR = noise2D(`${seeds}r`, fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: cfg.oStiff, damping: cfg.oDamp, mass: cfg.oMass });
  const oS = interpolate(oP, [0, 1], [cfg.oScale, 1], { extrapolateRight: "clamp" });
  const oxV = interpolate(oP, [0, 1], [cfg.oX, 0], { extrapolateRight: "clamp", easing: eOut });
  const oyV = interpolate(oP, [0, 1], [cfg.oY, 0], { extrapolateRight: "clamp", easing: eOut });
  const orV = interpolate(oP, [0, 1], [cfg.oRot, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [end - 4, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const skD = Math.max(0, 1 - (fl - cfg.imp) / 10);
  const skX = fl >= cfg.imp ? Math.sin(fl * 4.2) * cfg.impI * skD : 0;
  const skY = fl >= cfg.imp ? Math.cos(fl * 5.5) * cfg.impI * 0.75 * skD : 0;
  return {
    x: wX + fl * 0.35 + oxV + eP * cfg.eDir[0] + skX,
    y: wY + fl * 0.15 + oyV + eP * cfg.eDir[1] + skY,
    r: wR + orV + eP * cfg.eRot,
    z: wZ * oS * (1 + eP * 0.12),
    b: Math.max(oB, eP * 20),
    eP,
  };
};


// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Full-width staircase + magnesium crystal bottom-center
// "Le magnésium" / "régule" / "300" accent / "réactions" / "enzymatiques"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 62;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, fps, "c1", { oStiff: 120, oDamp: 18, oMass: 0.8, oScale: 1.15, oX: -70, oY: 40, oRot: 1.5, eDir: [350, -200], eRot: 2, imp: 12, impI: 8 }, END, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 5-line staircase
  const lines = [
    { t: "Le magnésium", fs: 54, fw: 400, c: TL, d: 2, indent: 0 },
    { t: "régule", fs: 84, fw: 700, c: TK, d: 5, indent: 50 },
    { t: "enzymatiques", fs: 54, fw: 400, c: TL, d: 16, indent: 100 },
    { t: "dans ton corps", fs: 48, fw: 400, c: TL, d: 19, indent: 150 },
  ];
  const la = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });

  // Accent "300" — on light bg use TK→PRIMARY flash (lesson iter2)
  const IMP = 12;
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFl = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cFl >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";

  const sb1 = sp(fl, 5, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 7, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="Mg" f={fl} s="g1mg" fs={500} x={-50} y={200} r={-4} c="rgba(168,25,46,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 250, top: 700, width: 600, height: 600, background: `radial-gradient(circle, ${PRIMARY}10 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={300} y={850} w={500} h={550} />
            <DiagLight fl={fl} />
            <SLine fl={fl} delay={16} x1={150} y1={200} x2={250} y2={1800} />
            <StarBurst size={420} color={PRIMARY} fl={fl} seed="s1a" style={{ top: -160, left: -160, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={340} color={TK} fl={fl} seed="s1b" style={{ bottom: -130, right: -130, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Magnesium crystal BOTTOM-CENTER (overlapping grid rect) + dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={16} c={TK} sp={0.2} sd="d1" />
            <div style={{ position: "absolute", left: 300, top: 900 }}>
              <AnimatedImage src="generated/magnesium-crystal.png" entrance="scale-rotate"
                width={480} height={480} delay={START + 3} exitFrame={END - 6}
                seed="mg1" shadow borderRadius="8px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            {lines.map((l, i) => (
              <div key={i} style={{
                position: "absolute", left: 180 + l.indent, top: 280 + i * 110,
                opacity: la[i].op, transform: `translateY(${la[i].y}px)`,
              }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>{l.t}</span>
              </div>
            ))}
            {/* "300" accent after line 2 */}
            <div style={{ position: "absolute", left: 180, right: 80, top: 480 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 144, fontWeight: 800, fontStyle: "italic", color: cFl < 1 ? TK : PRIMARY, textShadow: aGlow, letterSpacing: "-0.02em" }}>300</span>
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler: label */}
            <div style={{ position: "absolute", left: 180, top: 1500, opacity: interpolate(sp(fl, 22, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.4]) }}>
              <div style={{ width: 350, height: 2, backgroundColor: PRIMARY, marginBottom: 8 }} />
              <span style={{ fontFamily: PF, fontSize: 26, fontWeight: 400, fontStyle: "italic", color: TL }}>réactions enzymatiques</span>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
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
// SCENE 2 — PHOTO: Chemistry lab + text UPPER-LEFT (lesson iter2)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 60, END = 134;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, fps, "c2", { oStiff: 110, oDamp: 20, oMass: 0.9, oScale: 1.1, oX: 50, oY: -25, oRot: -1, eDir: [-300, 200], eRot: -2, imp: 10, impI: 6 }, END, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kbS = interpolate(fl, [0, END - START], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbX = interpolate(fl, [0, END - START], [0, -25], { extrapolateRight: "clamp" });

  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const IMP = 10;
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";
  const t3 = sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t4 = sp(fl, 24, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: -60, transform: `translate(${cam.x * 0.15 + kbX}px, ${cam.y * 0.15}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/chemistry-lab.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.3) 30%, rgba(0,0,0,0.6) 100%)" }} />
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.06 }}>
            <FullGrid lineColor="#ffffff" opacity={1} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={12} c="#ffffff" sp={0.15} sd="d2" />
          </div>

          {/* Z3 — Text UPPER-LEFT (lesson iter2: keep editorial anchor) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 100, top: 280, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: CREAM, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>dans ton corps</span>
            </div>
            <div style={{ position: "absolute", left: 100, right: 80, top: 340 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 96, fontWeight: 800, fontStyle: "italic", color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: `${glow}, 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.02em" }}>RÉACTIONS</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 150, top: 470, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 60, fontWeight: 500, fontStyle: "italic", color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>enzymatiques</span>
            </div>
            <div style={{ position: "absolute", left: 200, top: 550, opacity: interpolate(t4, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>le magnésium les régule</span>
            </div>
            <div style={{ position: "absolute", left: 100, top: 1450, width: 200, height: 3, backgroundColor: ACCENT, opacity: 0.5, transform: `scaleX(${sp(fl, 28, fps, { stiffness: 80, damping: 20, mass: 1 })})`, transformOrigin: "left" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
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
// SCENE 3 — INVERTED: "80%" accent + supplement pill visual
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 132, END = 182;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, fps, "c3", { oStiff: 130, oDamp: 16, oMass: 0.7, oScale: 1.12, oX: 0, oY: 50, oRot: -1, eDir: [300, 0], eRot: 1.5, imp: 12, impI: 10 }, END, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const sb1 = sp(fl, 2, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 3, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  const IMP = 12;
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.5, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t2 = sp(fl, 16, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="80%" f={fl} s="g3" fs={450} x={-60} y={250} r={-3} c="rgba(244,240,234,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 200, top: 500, width: 700, height: 700, background: "radial-gradient(circle, rgba(244,240,234,0.08) 0%, transparent 60%)", borderRadius: "50%" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid lineColor={GRID_DK} opacity={0.15} />
            <StarBurst size={420} color={CREAM} fl={fl} seed="s3a" style={{ top: -160, right: -160, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={350} color={CREAM} fl={fl} seed="s3b" style={{ bottom: -130, left: -130, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Supplement pill accent visual (400px — bigger than iter2's hourglass) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={10} c={CREAM} sp={0.2} sd="d3" />
            <div style={{ position: "absolute", left: 330, top: 300 }}>
              <AnimatedImage src="generated/supplement-pill.png" entrance="scale-up"
                width={400} height={400} delay={START + 3} exitFrame={END - 6}
                seed="pill1" borderRadius="0"
                springConfig={{ stiffness: 100, damping: 14, mass: 0.8 }} />
            </div>
          </div>

          {/* Z3 — Text LOWER (not centered like iter2, below visual) */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 100, right: 100, top: 780, textAlign: "center", opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 48, fontWeight: 400, fontStyle: "italic", color: CREAM }}>de la population</span>
            </div>
            <div style={{ position: "absolute", left: 100, right: 100, top: 850, textAlign: "center" }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: PF, fontSize: 160, fontWeight: 800, fontStyle: "italic", color: CREAM, textShadow: "0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)", letterSpacing: "-0.02em" }}>80%</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 100, right: 100, top: 1040, textAlign: "center", opacity: interpolate(t2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 66, fontWeight: 700, fontStyle: "italic", color: CREAM, opacity: 0.85 }}>en manque.</span>
            </div>
            <div style={{ position: "absolute", left: 380, right: 380, top: 1400, height: 2, backgroundColor: CREAM, opacity: 0.3 }} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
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
// SCENE 4 — CONCLUSION: Body enzymes illustration + right-aligned staircase
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 180, END = 242;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, fps, "c4", { oStiff: 100, oDamp: 20, oMass: 0.9, oScale: 1.12, oX: 60, oY: -50, oRot: -1.5, eDir: [0, 0], eRot: 0, imp: 10, impI: 7 }, END, frame);
  const fadeOut = interpolate(frame, [END - 8, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;

  const sb1 = sp(fl, 18, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 20, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  const tLines = [
    { t: "Et pourtant", fs: 48, fw: 400, c: TL, d: 3, indent: 0 },
    { t: "la population", fs: 66, fw: 500, c: TK, d: 7, indent: 40 },
  ];
  const tA = tLines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });

  const IMP = 10;
  const aP = sp(fl, IMP, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const aS = interpolate(aP, [0, 1], [2.2, 1]);
  const aOp = interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const aBlur = interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const aChr = interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFl = interpolate(fl, [IMP + 2, IMP + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aGlow = cFl >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none";
  const t5 = sp(fl, 16, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="CARENCE" f={fl} s="g4c" fs={300} x={-30} y={300} r={3} c="rgba(168,25,46,0.03)" fontFamily={PF} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={480} y={250} w={450} h={600} />
            <DiagLight fl={fl} />
            <SLine fl={fl} delay={14} x1={400} y1={150} x2={300} y2={1750} />
            <StarBurst size={380} color={PRIMARY} fl={fl} seed="s4a" style={{ bottom: -140, left: -140, transform: `scale(${sb1})`, opacity: sb1 }} />
            <StarBurst size={300} color={TK} fl={fl} seed="s4b" style={{ top: -110, right: -110, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Body enzymes image RIGHT (overlapping grid rect) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={14} c={TK} sp={0.2} sd="d4" />
            <div style={{ position: "absolute", left: 500, top: 280 }}>
              <AnimatedImage src="generated/body-enzymes.png" entrance="parallax-rise"
                width={460} height={550} delay={START + 2} exitFrame={END - 8}
                seed="body1" shadow borderRadius="12px"
                springConfig={{ stiffness: 80, damping: 16, mass: 1 }} />
            </div>
          </div>

          {/* Z3 — Text LEFT staircase */}
          <div style={{ position: "absolute", inset: 0 }}>
            {tLines.map((l, i) => (
              <div key={i} style={{
                position: "absolute", left: 180 + l.indent, top: 400 + i * 90,
                opacity: tA[i].op, transform: `translateY(${tA[i].y}px)`,
              }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c }}>{l.t}</span>
              </div>
            ))}
            {/* "CARENCE" accent */}
            <div style={{ position: "absolute", left: 180, right: 80, top: 610 }}>
              <ChromaticAberration intensity={aChr}>
                <div style={{ transform: `scale(${aS})`, opacity: aOp, filter: aBlur > 0.1 ? `blur(${aBlur}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 120, fontWeight: 800, fontStyle: "italic", color: cFl < 1 ? TK : PRIMARY, textShadow: aGlow, letterSpacing: "-0.02em" }}>CARENCE</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 220, top: 760, opacity: interpolate(t5, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: TL }}>la plus répandue.</span>
            </div>
            {/* Lower dots */}
            <div style={{ position: "absolute", left: 180, top: 1500, display: "flex", gap: 14, opacity: 0.4 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: interpolate(sp(fl, 22 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]) }} />
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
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


// ═══ MAIN ═══
export const GridBurstIter3: React.FC = () => {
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
