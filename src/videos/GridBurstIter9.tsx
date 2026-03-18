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
const TK = "#2d2d2d"; const TL = "#6b6560"; const CREAM = "#f4f0ea"; const GRID_C = "#d0ccc6"; const GRID_DK = "#3a2010";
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
// S1 — Text-grid: fiber-optic-cable image RIGHT + "DETTE" staircase LEFT
// iter9 / dette technique: "La dette technique est comme le cholestérol."
// Layout: image right, text left-staircase
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 62;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c9s1", { st: 118, da: 19, ma: 0.8, sc: 1.15, x: 50, y: 15, ro: -1 }, [-270, -180, 2], 14, 8, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const lines = [
    { t: "La dette", fs: 58, fw: 400, c: TL, d: 2, ind: 0 },
    { t: "technique est", fs: 50, fw: 500, c: TK, d: 5, ind: 40 },
    { t: "comme", fs: 66, fw: 700, c: TK, d: 8, ind: 80 },
  ];
  const la = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 14);
  const sb1 = sp(fl, 5, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 8, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="DETTE" f={fl} s="g9s1" fs={340} x={-50} y={260} r={3} c="rgba(168,25,46,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 100, top: 500, width: 700, height: 700, background: `radial-gradient(circle, ${PRIMARY}0c 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={460} y={310} w={430} h={560} />
            <DiagLight fl={fl} />
            <SLine fl={fl} d={16} x1={300} y1={160} x2={400} y2={1740} />
            <Star size={450} color={PRIMARY} fl={fl} seed="9s1a" style={{ bottom: -170, right: -170, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={530} color={TK} fl={fl} seed="9s1b" style={{ top: -205, left: -205, transform: `scale(${sb2})`, opacity: sb2 * 0.6 }} />
          </div>
          {/* Z2 — fiber optic image RIGHT */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={15} c={TK} sp={0.2} sd="d9s1" />
            <div style={{ position: "absolute", left: 470, top: 328 }}>
              <AnimatedImage src="generated/fiber-optic-cable.png" entrance="scale-rotate"
                width={420} height={530} delay={S + 3} exitFrame={E - 6}
                seed="foc91" shadow borderRadius="6px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>
          {/* Z3 — text LEFT staircase */}
          <div style={{ position: "absolute", inset: 0 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ position: "absolute", left: ML + l.ind, top: MT + i * 100, opacity: la[i].op, transform: `translateY(${la[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>{l.t}</span>
              </div>
            ))}
            {/* "DETTE" accent */}
            <div style={{ position: "absolute", left: ML, right: MR, top: 530 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 125, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? TK : PRIMARY, textShadow: a.flash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none", letterSpacing: "-0.02em" }}>DETTE</span>
                </div>
              </ChromaticAberration>
            </div>
            {/* sub-lines */}
            <div style={{ position: "absolute", left: ML + 40, top: 700, opacity: interpolate(sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 1 }), [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 44, fontWeight: 400, fontStyle: "italic", color: TL }}>le cholestérol.</span>
            </div>
            <div style={{ position: "absolute", left: ML + 80, top: 790, opacity: interpolate(sp(fl, 22, fps, { stiffness: 100, damping: 22, mass: 1 }), [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 52, fontWeight: 700, fontStyle: "italic", color: TK }}>Un peu, c'est normal.</span>
            </div>
            {/* Bottom bar */}
            <div style={{ position: "absolute", left: ML, top: 1500, opacity: interpolate(sp(fl, 28, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.6]) }}>
              <div style={{ width: 340, height: 4, backgroundColor: PRIMARY, marginBottom: 8 }} />
              <span style={{ fontFamily: PF, fontSize: 24, fontWeight: 400, fontStyle: "italic", color: TL }}>architecture logicielle</span>
            </div>
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk9s1" />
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
// S2 — PHOTO: cracked-concrete + upper-left text + "CHOLESTÉROL"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60, E = 134;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c9s2", { st: 110, da: 20, ma: 0.88, sc: 1.09, x: -40, y: -20, ro: 0.8 }, [300, 190, -1.8], 10, 6, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kbS = interpolate(fl, [0, E - S], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbX = interpolate(fl, [0, E - S], [0, -12], { extrapolateRight: "clamp" });
  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const a = useAccent(fl, fps, 9);
  const t3 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t4 = sp(fl, 22, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0808", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="SANTE" f={fl} s="g9s2" fs={350} x={-40} y={300} r={-3} c="rgba(244,240,234,0.04)" fontFamily={PF} />
          </div>
          <div style={{ position: "absolute", inset: -60, transform: `translate(${cam.x * 0.15 + kbX}px, ${cam.y * 0.15}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/cracked-concrete.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0.75) 100%)" }} />
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.09 }}>
            <FullGrid lc="#ffffff" op={1} />
          </div>
          {/* Z1 — stars diagonal pair */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Star size={420} color="#ffffff" fl={fl} seed="9s2a" style={{ top: -160, right: -160, transform: `scale(${sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 })})`, opacity: sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 }) * 0.5 }} />
            <Star size={360} color="#ffffff" fl={fl} seed="9s2b" style={{ bottom: -138, left: -138, transform: `scale(${sp(fl, 6, fps, { stiffness: 200, damping: 8, mass: 0.6 })})`, opacity: sp(fl, 6, fps, { stiffness: 200, damping: 8, mass: 0.6 }) * 0.35 }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={11} c="#ffffff" sp={0.13} sd="d9s2" />
          </div>
          {/* Z3 — Text UPPER-LEFT */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: ML, top: MT, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 40, fontWeight: 400, fontStyle: "italic", color: CREAM, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>trop, ça tue</span>
            </div>
            <div style={{ position: "absolute", left: ML, right: MR, top: MT + 55 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 78, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? "#ffffff" : ACCENT, textShadow: `${a.flash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25,` : ""} 0 4px 24px rgba(0,0,0,0.9)`, letterSpacing: "-0.02em" }}>CHOLESTÉROL</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: ML + 50, top: MT + 185, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 52, fontWeight: 500, fontStyle: "italic", color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>le projet entier.</span>
            </div>
            <div style={{ position: "absolute", left: ML + 100, top: MT + 268, opacity: interpolate(t4, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 40, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>endettement silencieux.</span>
            </div>
            <div style={{ position: "absolute", left: ML, top: 1515, width: 200, height: 4, backgroundColor: ACCENT, opacity: 0.6, transform: `scaleX(${sp(fl, 28, fps, { stiffness: 80, damping: 20, mass: 1 })})`, transformOrigin: "left" }} />
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk9s2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.5)" />
      <Grain opacity={0.045} />
      <Vignette i={0.22} />
    </AbsoluteFill>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
// S3 — INVERTED: "TUE" + factory-smoke image 520px
// Brown-dark background, cream text
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 132, E = 182;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c9s3", { st: 132, da: 16, ma: 0.73, sc: 1.13, x: 0, y: 15, ro: 1 }, [300, 0, -1.5], 12, 10, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sb1 = sp(fl, 3, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 5, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const a = useAccent(fl, fps, 12, 2.6);
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t3 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="CRASH" f={fl} s="g9s3" fs={390} x={-70} y={230} r={-2} c="rgba(244,240,234,0.03)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 180, top: 460, width: 740, height: 740, background: "radial-gradient(circle, rgba(168,25,46,0.12) 0%, transparent 60%)", borderRadius: "50%" }} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid lc={GRID_DK} op={0.2} />
            <Star size={465} color={CREAM} fl={fl} seed="9s3a" style={{ top: -178, left: -178, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={395} color={CREAM} fl={fl} seed="9s3b" style={{ bottom: -148, right: -148, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>
          {/* Z2 — factory image */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={10} c={CREAM} sp={0.2} sd="d9s3" />
            <div style={{ position: "absolute", left: 230, top: MT }}>
              <AnimatedImage src="generated/factory-smoke.png" entrance="scale-up"
                width={540} height={450} delay={S + 3} exitFrame={E - 6}
                seed="fs93" borderRadius="8px" shadow
                springConfig={{ stiffness: 100, damping: 14, mass: 0.8 }} />
            </div>
          </div>
          {/* Z3 — text centered below image */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 755, textAlign: "center", paddingLeft: ML, paddingRight: MR, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 48, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.85 }}>trop de dette</span>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 845, textAlign: "center", paddingLeft: ML, paddingRight: MR }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: PF, fontSize: 140, fontWeight: 800, fontStyle: "italic", color: CREAM, textShadow: "0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)", letterSpacing: "-0.02em" }}>TUE</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 1025, textAlign: "center", paddingLeft: ML, paddingRight: MR, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 58, fontWeight: 700, fontStyle: "italic", color: CREAM, opacity: 0.8 }}>le projet.</span>
            </div>
            <div style={{ position: "absolute", left: 380, right: 380, top: 1510, height: 4, backgroundColor: CREAM, opacity: 0.55 }} />
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={CREAM} sd="bk9s3" />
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
// S4 — Text-grid: industrial-silhouette image LEFT + "REFACTORING" staircase RIGHT
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 180, E = 242;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c9s4", { st: 98, da: 21, ma: 0.92, sc: 1.13, x: -55, y: 25, ro: 1.3 }, [0, 0, 0], 11, 7, E, frame);
  const fadeOut = interpolate(frame, [E - 8, E], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;
  const sb1 = sp(fl, 19, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 21, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  const tLines = [
    { t: "Le refactoring", fs: 48, fw: 400, c: TL, d: 3, ind: 0 },
    { t: "est ton", fs: 64, fw: 700, c: TK, d: 6, ind: 50 },
  ];
  const tA = tLines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 11);
  const t5 = sp(fl, 17, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="CLEAN" f={fl} s="g9s4" fs={270} x={-30} y={300} r={-3} c="rgba(168,25,46,0.03)" fontFamily={PF} />
          </div>
          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={ML - 20} y={250} w={420} h={580} />
            <DiagLight fl={fl} />
            <SLine fl={fl} d={15} x1={850} y1={200} x2={750} y2={1720} />
            <Star size={430} color={PRIMARY} fl={fl} seed="9s4a" style={{ top: -165, right: -165, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={510} color={TK} fl={fl} seed="9s4b" style={{ bottom: -195, left: -195, transform: `scale(${sb2})`, opacity: sb2 * 0.6 }} />
          </div>
          {/* Z2 — industrial silhouette image LEFT */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={14} c={TK} sp={0.2} sd="d9s4" />
            <div style={{ position: "absolute", left: ML - 20, top: 268 }}>
              <AnimatedImage src="generated/industrial-silhouette.png" entrance="parallax-rise"
                width={410} height={550} delay={S + 2} exitFrame={E - 8}
                seed="is94" shadow borderRadius="10px"
                springConfig={{ stiffness: 80, damping: 16, mass: 1 }} />
            </div>
          </div>
          {/* Z3 — text RIGHT staircase */}
          <div style={{ position: "absolute", inset: 0 }}>
            {tLines.map((l, i) => (
              <div key={i} style={{ position: "absolute", left: 490 + l.ind * 0.5, top: MT + 180 + i * 92, opacity: tA[i].op, transform: `translateY(${tA[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c }}>{l.t}</span>
              </div>
            ))}
            {/* "REFACTORING" accent — smaller font to fit within margin */}
            <div style={{ position: "absolute", left: ML, right: MR, top: 590 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 88, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? TK : PRIMARY, textShadow: a.flash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none", letterSpacing: "-0.02em" }}>REFACTORING</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: ML + 40, top: 740, opacity: interpolate(t5, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: TL }}>cardiologue du code.</span>
            </div>
            {/* Bottom dots */}
            <div style={{ position: "absolute", left: ML, top: 1505, display: "flex", gap: 14, opacity: 0.65 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: interpolate(sp(fl, 22 + i * 2, fps, { stiffness: 200, damping: 12, mass: 0.5 }), [0, 1], [0, 1]) }} />
              ))}
            </div>
          </div>
          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk9s4" />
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


export const GridBurstIter9: React.FC = () => {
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
