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

const { fontFamily: PF } = loadPlayfair("italic", { weights: ["400", "500", "700", "800"], subsets: ["latin"] });
const BG = "#f5f2ee"; const BG_ALT = "#8b1a2b"; const PRIMARY = "#a8192e"; const ACCENT = "#e8192c";
const TK = "#2d2d2d"; const TL = "#6b6560"; const CREAM = "#f4f0ea"; const GRID_C = "#d0ccc6"; const GRID_DK = "#1a3a1a";
const W = 1080; const H = 1920;

// ═══ SAFE MARGINS (10% rule) ═══
const ML = 200; const MR = 120; const MT = 200; const MB = 200;

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────
const FullGrid: React.FC<{ lc?: string; op?: number }> = ({ lc = GRID_C, op = 0.3 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op }}>
    {Array.from({ length: 65 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 30} x2={W} y2={i * 30} stroke={lc} strokeWidth={1.5} />)}
    {Array.from({ length: 37 }, (_, i) => <line key={`v${i}`} x1={i * 30} y1={0} x2={i * 30} y2={H} stroke={lc} strokeWidth={1.5} />)}
    {Array.from({ length: 65 }, (_, r) => Array.from({ length: 37 }, (_, c) => <circle key={`d${r}_${c}`} cx={c * 30} cy={r * 30} r={1.2} fill={lc} />))}
  </svg>
);
const GridRect: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundImage: `repeating-linear-gradient(${GRID_C} 0 1px, transparent 1px 30px), repeating-linear-gradient(90deg, ${GRID_C} 0 1px, transparent 1px 30px)`, backgroundSize: "30px 30px", opacity: 0.5 }} />
);
const Star: React.FC<{ size: number; color: string; fl: number; seed: string; style?: React.CSSProperties }> = ({ size, color, fl, seed, style }) => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI * 2) / 16; const r = i % 2 === 0 ? size / 2 * (0.9 + random(`${seed}r${i}`) * 0.2) : size / 2 * (0.35 + random(`${seed}i${i}`) * 0.15); pts.push(`${size / 2 + r * Math.cos(a)},${size / 2 + r * Math.sin(a)}`); }
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", transform: `rotate(${Math.sin(fl * 0.03) * 2}deg)`, ...style }}><polygon points={pts.join(" ")} fill={color} /></svg>;
};
const DiagLight: React.FC<{ fl: number }> = ({ fl }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, transparent 20%, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.15) 35%, transparent 40%, transparent 55%, rgba(255,255,255,0.12) 60%, rgba(255,255,255,0.12) 68%, transparent 73%)`, filter: "blur(12px)", transform: `translateX(${interpolate(fl, [0, 80], [0, 15], { extrapolateRight: "clamp" })}px)` }} />
);
const SLine: React.FC<{ fl: number; d: number; x1: number; y1: number; x2: number; y2: number }> = ({ fl, d, x1, y1, x2, y2 }) => {
  const p = interpolate(fl, [d, d + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><path d={`M ${x1} ${y1} C ${x1 + 100} ${y1 + (y2 - y1) * 0.3}, ${x2 - 80} ${y1 + (y2 - y1) * 0.7}, ${x2} ${y2}`} fill="none" stroke="#c0bbb5" strokeWidth={1.5} strokeDasharray={2200} strokeDashoffset={2200 * (1 - p)} strokeLinecap="round" /></svg>;
};
const Flash: React.FC<{ frame: number; c: number }> = ({ frame, c }) => {
  const op = interpolate(frame, [c - 4, c, c + 4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return op < 0.01 ? null : <AbsoluteFill style={{ backgroundColor: BG, opacity: op, pointerEvents: "none" }} />;
};

const useCam = (fl: number, fps: number, s: string, o: { st: number; da: number; ma: number; sc: number; x: number; y: number; ro: number }, ex: [number, number, number], imp: number, impI: number, end: number, frame: number) => {
  const wX = noise2D(`${s}x`, fl * 0.012, 0) * 10; const wY = noise2D(`${s}y`, fl * 0.01, 0.5) * 7;
  const wR = noise2D(`${s}r`, fl * 0.008, 0.2) * 0.35; const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, { stiffness: o.st, damping: o.da, mass: o.ma });
  const oS = interpolate(oP, [0, 1], [o.sc, 1], { extrapolateRight: "clamp" });
  const oXv = interpolate(oP, [0, 1], [o.x, 0], { extrapolateRight: "clamp", easing: eOut });
  const oYv = interpolate(oP, [0, 1], [o.y, 0], { extrapolateRight: "clamp", easing: eOut });
  const oRv = interpolate(oP, [0, 1], [o.ro, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [end - 4, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const skD = Math.max(0, 1 - (fl - imp) / 10);
  const skX = fl >= imp ? Math.sin(fl * 4.2) * impI * skD : 0; const skY = fl >= imp ? Math.cos(fl * 5.5) * impI * 0.75 * skD : 0;
  return { x: wX + fl * 0.35 + oXv + eP * ex[0] + skX, y: wY + fl * 0.15 + oYv + eP * ex[1] + skY, r: wR + oRv + eP * ex[2], z: wZ * oS * (1 + eP * 0.12), b: Math.max(oB, eP * 20), eP };
};
const useAccent = (fl: number, fps: number, imp: number, maxS: number = 2.2) => {
  const aP = sp(fl, imp, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  return { s: interpolate(aP, [0, 1], [maxS, 1]), op: interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }), bl: interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" }), chr: interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" }), flash: interpolate(fl, [imp + 2, imp + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) };
};


// ═════════════════════════════════════════════════════════════════════════════
// S1 — Text-grid: brain-energy-glow image CENTER-LEFT + "CINQ" diagonal staircase
// iter8 / storytelling: "Le storytelling active cinq zones du cerveau."
// Layout: image center-left, staircase text right+below
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 62;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c8s1", { st: 120, da: 17, ma: 0.82, sc: 1.16, x: -45, y: 15, ro: 0.9 }, [290, -195, 1.8], 13, 8, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const lines = [
    { t: "Le storytelling", fs: 50, fw: 400, c: TL, d: 2, ind: 0 },
    { t: "active", fs: 72, fw: 700, c: TK, d: 5, ind: 50 },
    { t: "zones", fs: 52, fw: 500, c: TL, d: 20, ind: 130 },
    { t: "du cerveau.", fs: 44, fw: 400, c: TL, d: 24, ind: 80 },
  ];
  const la = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 13);
  const sb1 = sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 7, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="STORY" f={fl} s="g8s1" fs={310} x={-35} y={300} r={-3} c="rgba(168,25,46,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 250, top: 450, width: 650, height: 650, background: `radial-gradient(circle, ${PRIMARY}0e 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={ML - 20} y={360} w={450} h={520} />
            <DiagLight fl={fl} />
            <SLine fl={fl} d={15} x1={790} y1={180} x2={680} y2={1720} />
            <Star size={430} color={PRIMARY} fl={fl} seed="8s1a" style={{ top: -165, right: -165, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={510} color={TK} fl={fl} seed="8s1b" style={{ bottom: -195, left: -195, transform: `scale(${sb2})`, opacity: sb2 * 0.65 }} />
          </div>
          {/* Z2 — brain image left */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={15} c={TK} sp={0.22} sd="d8s1" />
            <div style={{ position: "absolute", left: ML - 20, top: 380 }}>
              <AnimatedImage src="generated/brain-energy-glow.png" entrance="scale-rotate"
                width={450} height={480} delay={S + 3} exitFrame={E - 6}
                seed="beg81" shadow borderRadius="8px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>
          {/* Z3 — text staircase right */}
          <div style={{ position: "absolute", inset: 0 }}>
            {lines.slice(0, 2).map((l, i) => (
              <div key={i} style={{ position: "absolute", left: 510 + l.ind * 0.4, top: MT + i * 95, opacity: la[i].op, transform: `translateY(${la[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>{l.t}</span>
              </div>
            ))}
            {/* "CINQ" accent */}
            <div style={{ position: "absolute", left: ML, right: MR, top: 490 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 130, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? TK : PRIMARY, textShadow: a.flash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none", letterSpacing: "-0.02em" }}>CINQ</span>
                </div>
              </ChromaticAberration>
            </div>
            {/* lines below accent */}
            {lines.slice(2).map((l, i) => (
              <div key={i + 2} style={{ position: "absolute", left: ML + l.ind, top: 670 + i * 80, opacity: la[i + 2].op, transform: `translateY(${la[i + 2].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c }}>{l.t}</span>
              </div>
            ))}
            <div style={{ position: "absolute", left: ML, top: 1490, opacity: interpolate(sp(fl, 27, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.55]) }}>
              <div style={{ width: 320, height: 4, backgroundColor: PRIMARY, marginBottom: 8 }} />
              <span style={{ fontFamily: PF, fontSize: 24, fontWeight: 400, fontStyle: "italic", color: TL }}>neuro-narration</span>
            </div>
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk8s1" />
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
// S2 — PHOTO: glass-shatter-iter3-brain + upper-left text + "CERVEAU"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60, E = 134;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c8s2", { st: 108, da: 19, ma: 0.88, sc: 1.1, x: 45, y: -22, ro: -0.9 }, [-290, 190, -2], 9, 6, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kbS = interpolate(fl, [0, E - S], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbX = interpolate(fl, [0, E - S], [0, 18], { extrapolateRight: "clamp" });
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const a = useAccent(fl, fps, 9);
  const t3 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t4 = sp(fl, 22, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a0f", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 — deep bg ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="STORY" f={fl} s="g2s8" fs={350} x={-40} y={300} r={-3} c="rgba(244,240,234,0.04)" fontFamily={PF} />
          </div>
          <div style={{ position: "absolute", inset: -60, transform: `translate(${cam.x * 0.15 + kbX}px, ${cam.y * 0.15}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/glass-shatter-iter3-brain.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 45%, rgba(0,0,0,0.7) 100%)" }} />
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.1 }}>
            <FullGrid lc="#ffffff" op={1} />
            {/* Z1 stars — diagonal pair */}
            <Star size={320} color="rgba(255,255,255,0.12)" fl={fl} seed="8s2a" style={{ top: -120, right: -120 }} />
            <Star size={260} color="rgba(232,25,44,0.15)" fl={fl} seed="8s2b" style={{ bottom: -100, left: -100 }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={11} c="#ffffff" sp={0.14} sd="d8s2" />
          </div>
          {/* Z3 — Text UPPER-LEFT */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: ML, top: MT, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 40, fontWeight: 400, fontStyle: "italic", color: CREAM, textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>les faits en activent</span>
            </div>
            <div style={{ position: "absolute", left: ML, right: MR, top: MT + 58 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 96, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? "#ffffff" : ACCENT, textShadow: `${a.flash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25,` : ""} 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.02em" }}>CERVEAU</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: ML + 50, top: MT + 190, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 52, fontWeight: 500, fontStyle: "italic", color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>à pleine puissance</span>
            </div>
            <div style={{ position: "absolute", left: ML + 100, top: MT + 275, opacity: interpolate(t4, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 40, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>raconte une histoire.</span>
            </div>
            <div style={{ position: "absolute", left: ML, top: 1510, width: 190, height: 4, backgroundColor: ACCENT, opacity: 0.55, transform: `scaleX(${sp(fl, 27, fps, { stiffness: 80, damping: 20, mass: 1 })})`, transformOrigin: "left" }} />
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk8s2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.04} />
      <Vignette i={0.22} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// S3 — INVERTED: "DEUX" + glass-shatter-iter3-book image 520px
// Forest-dark background, cream text
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 132, E = 182;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c8s3", { st: 128, da: 16, ma: 0.72, sc: 1.13, x: 0, y: 15, ro: -1 }, [310, 0, 1.6], 11, 9, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sb1 = sp(fl, 2, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const a = useAccent(fl, fps, 11, 2.5);
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t3 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="MEMOIRE" f={fl} s="g8s3" fs={360} x={-55} y={260} r={-2.5} c="rgba(244,240,234,0.035)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 200, top: 480, width: 720, height: 720, background: "radial-gradient(circle, rgba(100,200,100,0.06) 0%, transparent 60%)", borderRadius: "50%" }} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid lc={GRID_DK} op={0.2} />
            <Star size={455} color={CREAM} fl={fl} seed="8s3a" style={{ top: -172, left: -172, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={385} color={CREAM} fl={fl} seed="8s3b" style={{ bottom: -142, right: -142, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>
          {/* Z2 — image center */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={10} c={CREAM} sp={0.19} sd="d8s3" />
            <div style={{ position: "absolute", left: 250, top: MT }}>
              <AnimatedImage src="generated/glass-shatter-iter3-book.png" entrance="scale-up"
                width={530} height={430} delay={S + 3} exitFrame={E - 6}
                seed="gsb83" borderRadius="8px" shadow
                springConfig={{ stiffness: 100, damping: 14, mass: 0.8 }} />
            </div>
          </div>
          {/* Z3 — text centered below image */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center", paddingLeft: ML, paddingRight: MR, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 46, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.85 }}>les faits seuls activent</span>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", paddingLeft: ML, paddingRight: MR }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: PF, fontSize: 128, fontWeight: 800, fontStyle: "italic", color: CREAM, textShadow: "0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)", letterSpacing: "-0.02em" }}>DEUX</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", paddingLeft: ML, paddingRight: MR, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 56, fontWeight: 700, fontStyle: "italic", color: CREAM, opacity: 0.8 }}>zones seulement.</span>
            </div>
            <div style={{ position: "absolute", left: 360, right: 360, top: 1505, height: 4, backgroundColor: CREAM, opacity: 0.55 }} />
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={CREAM} sd="bk8s3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={CREAM} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(0,0,0,0.4)" />
      <Grain opacity={0.04} />
      <Vignette i={0.22} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// S4 — Text-grid: book-spread image CENTER + "HISTOIRE" bottom staircase
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 180, E = 242;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c8s4", { st: 102, da: 20, ma: 0.88, sc: 1.11, x: 58, y: -28, ro: -1.4 }, [0, 0, 0], 9, 7, E, frame);
  const fadeOut = interpolate(frame, [E - 8, E], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;
  const sb1 = sp(fl, 17, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 19, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  const tLines = [
    { t: "Raconte une", fs: 50, fw: 400, c: TL, d: 3, ind: 0 },
  ];
  const tA = tLines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 10);
  const t5 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t6 = sp(fl, 21, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="HISTOIRE" f={fl} s="g8s4" fs={240} x={-25} y={310} r={2.5} c="rgba(168,25,46,0.03)" fontFamily={PF} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={ML} y={MT + 100} w={680} h={520} />
            <DiagLight fl={fl} />
            <SLine fl={fl} d={13} x1={220} y1={220} x2={340} y2={1730} />
            <Star size={410} color={PRIMARY} fl={fl} seed="8s4a" style={{ bottom: -155, left: -155, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={490} color={TK} fl={fl} seed="8s4b" style={{ top: -185, right: -185, transform: `scale(${sb2})`, opacity: sb2 * 0.6 }} />
          </div>
          {/* Z2 — image centered in grid rect */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={14} c={TK} sp={0.2} sd="d8s4" />
            <div style={{ position: "absolute", left: ML + 10, top: MT + 115 }}>
              <AnimatedImage src="generated/book-spread.png" entrance="parallax-rise"
                width={660} height={490} delay={S + 2} exitFrame={E - 8}
                seed="bks84" shadow borderRadius="12px"
                springConfig={{ stiffness: 80, damping: 16, mass: 1 }} />
            </div>
          </div>
          {/* Z3 — text below image, left staircase */}
          <div style={{ position: "absolute", inset: 0 }}>
            {tLines.map((l, i) => (
              <div key={i} style={{ position: "absolute", left: ML + l.ind, top: 760 + i * 85, opacity: tA[i].op, transform: `translateY(${tA[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c }}>{l.t}</span>
              </div>
            ))}
            {/* "HISTOIRE" accent */}
            <div style={{ position: "absolute", left: ML, right: MR, top: 840 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 108, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? TK : PRIMARY, textShadow: a.flash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none", letterSpacing: "-0.02em" }}>HISTOIRE</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: ML + 50, top: 1010, opacity: interpolate(t5, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 44, fontWeight: 400, fontStyle: "italic", color: TL }}>si tu veux qu'on retienne.</span>
            </div>
            <div style={{ position: "absolute", left: ML + 90, top: 1090, opacity: interpolate(t6, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 36, fontWeight: 400, fontStyle: "italic", color: TL, opacity: 0.7 }}>cinq zones contre deux.</span>
            </div>
            {/* Bottom dots */}
            <div style={{ position: "absolute", left: ML, top: 1510, display: "flex", gap: 14, opacity: 0.6 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: interpolate(sp(fl, 22 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]) }} />
              ))}
            </div>
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk8s4" />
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


export const GridBurstIter8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
      <Flash frame={frame} c={58} />
      <Flash frame={frame} c={178} />
    </AbsoluteFill>
  );
};
