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
const TK = "#2d2d2d"; const TL = "#6b6560"; const CREAM = "#f4f0ea"; const GRID_C = "#d0ccc6"; const GRID_DK = "#7a1525";
const W = 1080; const H = 1920;

// ─── SHARED (consolidated from iter2/3) ──────────────────────────────────────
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

// Camera helper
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
  const skX = fl >= imp ? Math.sin(fl * 4.2) * impI * skD : 0;
  const skY = fl >= imp ? Math.cos(fl * 5.5) * impI * 0.75 * skD : 0;
  return { x: wX + fl * 0.35 + oXv + eP * ex[0] + skX, y: wY + fl * 0.15 + oYv + eP * ex[1] + skY, r: wR + oRv + eP * ex[2], z: wZ * oS * (1 + eP * 0.12), b: Math.max(oB, eP * 20), eP };
};

// Accent helper — on light bg: TK→PRIMARY, on dark: white→ACCENT
const useAccent = (fl: number, fps: number, imp: number, maxScale: number = 2.2) => {
  const aP = sp(fl, imp, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  return {
    s: interpolate(aP, [0, 1], [maxScale, 1]),
    op: interpolate(aP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }),
    bl: interpolate(aP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" }),
    chr: interpolate(aP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" }),
    flash: interpolate(fl, [imp + 2, imp + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  };
};


// ═════════════════════════════════════════════════════════════════════════════
// S1 — Concrete texture BG (Z0 ken-burns) + text overlay staircase + "BÉTON"
// Layout: full-bleed texture + text staircase + star-burst extending into bottom
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 62;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c1", { st: 120, da: 18, ma: 0.8, sc: 1.15, x: -60, y: 30, ro: 1.5 }, [350, -200, 2], 14, 8, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kbS = interpolate(fl, [0, E], [1.0, 1.08], { extrapolateRight: "clamp" });
  const kbX = interpolate(fl, [0, E], [0, -20], { extrapolateRight: "clamp" });

  const lines = [
    { t: "Le matériau", fs: 48, fw: 400, c: CREAM, d: 2, ind: 0 },
    { t: "le plus utilisé", fs: 66, fw: 700, c: "#ffffff", d: 5, ind: 50 },
    { t: "sur Terre", fs: 54, fw: 500, c: CREAM, d: 8, ind: 100 },
    { t: "après l'eau", fs: 42, fw: 400, c: CREAM, d: 11, ind: 150 },
  ];
  const la = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 14);
  const sb1 = sp(fl, 6, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 8, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1a1a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          {/* Z0 — Concrete texture full-bleed with ken-burns */}
          <div style={{ position: "absolute", inset: -60, transform: `translate(${cam.x * 0.15 + kbX}px, ${cam.y * 0.15}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/concrete-texture.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 40%, rgba(0,0,0,0.65) 100%)" }} />

          {/* Z1 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.08 }}>
            <FullGrid lc="#ffffff" op={1} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)` }}>
            {/* Star-burst pair — bottom-right is LARGE (500px) extending into lower third */}
            <Star size={380} color={PRIMARY} fl={fl} seed="s1a" style={{ top: -150, left: -150, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={500} color={CREAM} fl={fl} seed="s1b" style={{ bottom: -180, right: -180, transform: `scale(${sb2})`, opacity: sb2 * 0.6 }} />
          </div>

          {/* Z2 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={14} c="#ffffff" sp={0.2} sd="d1" />
          </div>

          {/* Z3 — Text with warm-white halo (lesson iter3) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ position: "absolute", left: 180 + l.ind, top: 300 + i * 100, opacity: la[i].op, transform: `translateY(${la[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, textShadow: "0 2px 12px rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.3)", letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>{l.t}</span>
              </div>
            ))}
            {/* "BÉTON" accent */}
            <div style={{ position: "absolute", left: 180, right: 80, top: 720 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 144, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? "#ffffff" : ACCENT, textShadow: `${a.flash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25,` : ""} 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.02em" }}>BÉTON</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 180, top: 1400, opacity: interpolate(sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.5]) }}>
              <div style={{ width: 300, height: 2, backgroundColor: ACCENT, marginBottom: 8 }} />
              <span style={{ fontFamily: PF, fontSize: 24, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7 }}>le plus utilisé sur Terre</span>
            </div>
          </div>

          {/* Z4 */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk1" />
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
// S2 — Text-grid: Factory smoke image + "CO2" accent + large star bottom
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 60, E = 134;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c2", { st: 110, da: 20, ma: 0.9, sc: 1.12, x: 70, y: -30, ro: -1 }, [-350, 200, -2], 10, 7, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const lines = [
    { t: "sa production", fs: 54, fw: 400, c: TL, d: 3, ind: 0 },
    { t: "génère", fs: 78, fw: 700, c: TK, d: 6, ind: 50 },
    { t: "des émissions", fs: 54, fw: 400, c: TL, d: 14, ind: 100 },
    { t: "mondiales", fs: 66, fw: 500, c: TK, d: 17, ind: 150 },
  ];
  const la = lines.map(l => {
    const p = sp(fl, l.d, fps, { stiffness: 100, damping: 22, mass: 1 });
    return { op: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), y: interpolate(p, [0, 1], [20, 0], { extrapolateRight: "clamp" }) };
  });
  const a = useAccent(fl, fps, 10);
  const sb1 = sp(fl, 4, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 6, fps, { stiffness: 200, damping: 8, mass: 0.6 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="CO2" f={fl} s="g2co" fs={450} x={-40} y={250} r={-3} c="rgba(168,25,46,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 300, top: 500, width: 500, height: 500, background: `radial-gradient(circle, ${PRIMARY}10 0%, transparent 60%)`, borderRadius: "50%" }} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid />
            <GridRect x={100} y={700} w={480} h={550} />
            <DiagLight fl={fl} />
            <SLine fl={fl} d={12} x1={800} y1={200} x2={700} y2={1800} />
            <Star size={400} color={PRIMARY} fl={fl} seed="s2a" style={{ top: -150, right: -150, transform: `scale(${sb1})`, opacity: sb1 }} />
            {/* Large star extending into bottom-third (lesson iter3) */}
            <Star size={520} color={TK} fl={fl} seed="s2b" style={{ bottom: -200, left: -200, transform: `scale(${sb2})`, opacity: sb2 * 0.7 }} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={14} c={TK} sp={0.2} sd="d2" />
            {/* Factory smoke image overlapping grid rect */}
            <div style={{ position: "absolute", left: 80, top: 720 }}>
              <AnimatedImage src="generated/factory-smoke.png" entrance="scale-rotate"
                width={500} height={500} delay={S + 3} exitFrame={E - 6}
                seed="fac1" shadow borderRadius="8px"
                springConfig={{ stiffness: 80, damping: 14, mass: 1 }} />
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ position: "absolute", left: 180 + l.ind, top: 250 + i * 100, opacity: la[i].op, transform: `translateY(${la[i].y}px)` }}>
                <span style={{ fontFamily: PF, fontSize: l.fs, fontWeight: l.fw, fontStyle: "italic", color: l.c, letterSpacing: l.fs > 60 ? "-0.02em" : "-0.01em" }}>{l.t}</span>
              </div>
            ))}
            {/* "CO2" accent — dark→red on light bg */}
            <div style={{ position: "absolute", left: 180, right: 80, top: 450 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 160, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? TK : PRIMARY, textShadow: a.flash >= 1 ? `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25` : "none", letterSpacing: "-0.02em" }}>CO₂</span>
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower label */}
            <div style={{ position: "absolute", left: 180, top: 1480, opacity: interpolate(sp(fl, 20, fps, { stiffness: 80, damping: 20, mass: 1 }), [0, 1], [0, 0.4]) }}>
              <div style={{ width: 280, height: 2, backgroundColor: PRIMARY, marginBottom: 6 }} />
              <span style={{ fontFamily: PF, fontSize: 24, fontWeight: 400, fontStyle: "italic", color: TL }}>émissions mondiales</span>
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={PRIMARY} sd="bk2" />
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
// S3 — INVERTED: "8%" accent + industrial silhouette (500px)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 132, E = 182;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c3", { st: 130, da: 16, ma: 0.7, sc: 1.12, x: -40, y: 0, ro: 1 }, [0, 300, 0], 12, 10, E, frame);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sb1 = sp(fl, 2, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const sb2 = sp(fl, 3, fps, { stiffness: 200, damping: 8, mass: 0.6 });
  const a = useAccent(fl, fps, 12, 2.5);
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t2 = sp(fl, 16, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_ALT, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="8%" f={fl} s="g3" fs={500} x={-60} y={200} r={-3} c="rgba(244,240,234,0.04)" fontFamily={PF} />
            <div style={{ position: "absolute", left: 200, top: 450, width: 700, height: 700, background: "radial-gradient(circle, rgba(244,240,234,0.08) 0%, transparent 60%)", borderRadius: "50%" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)" }}>
            <FullGrid lc={GRID_DK} op={0.15} />
            <Star size={450} color={CREAM} fl={fl} seed="s3a" style={{ top: -170, left: -170, transform: `scale(${sb1})`, opacity: sb1 }} />
            <Star size={380} color={CREAM} fl={fl} seed="s3b" style={{ bottom: -140, right: -140, transform: `scale(${sb2})`, opacity: sb2 }} />
          </div>

          {/* Z2 — Industrial silhouette 500px */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={10} c={CREAM} sp={0.2} sd="d3" />
            <div style={{ position: "absolute", left: 270, top: 250 }}>
              <AnimatedImage src="generated/industrial-silhouette.png" entrance="scale-up"
                width={500} height={500} delay={S + 3} exitFrame={E - 6}
                seed="ind1" borderRadius="0"
                springConfig={{ stiffness: 100, damping: 14, mass: 0.8 }} />
            </div>
          </div>

          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 100, right: 100, top: 800, textAlign: "center", opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 48, fontWeight: 400, fontStyle: "italic", color: CREAM }}>des émissions</span>
            </div>
            <div style={{ position: "absolute", left: 100, right: 100, top: 870, textAlign: "center" }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "center center" }}>
                  <span style={{ fontFamily: PF, fontSize: 180, fontWeight: 800, fontStyle: "italic", color: CREAM, textShadow: "0 0 60px rgba(244,240,234,0.4), 0 0 120px rgba(244,240,234,0.2)", letterSpacing: "-0.02em" }}>8%</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 100, right: 100, top: 1080, textAlign: "center", opacity: interpolate(t2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 60, fontWeight: 700, fontStyle: "italic", color: CREAM, opacity: 0.85 }}>du CO₂ mondial.</span>
            </div>
            <div style={{ position: "absolute", left: 350, right: 350, top: 1400, height: 2, backgroundColor: CREAM, opacity: 0.3 }} />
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
// S4 — PHOTO: Construction aerial + upper-left text + "ÉMISSIONS"
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 180, E = 242;
  if (frame < S - 1 || frame > E) return null;
  const fl = Math.max(0, frame - S);
  const cam = useCam(fl, fps, "c4", { st: 100, da: 20, ma: 0.9, sc: 1.12, x: 50, y: -40, ro: -1 }, [0, 0, 0], 10, 7, E, frame);
  const fadeOut = interpolate(frame, [E - 8, E], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fadeOut;
  const kbS = interpolate(fl, [0, E - S], [1.0, 1.07], { extrapolateRight: "clamp" });
  const kbY = interpolate(fl, [0, E - S], [0, -20], { extrapolateRight: "clamp" });

  const t1 = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 1 });
  const a = useAccent(fl, fps, 10);
  const t3 = sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 1 });
  const t4 = sp(fl, 22, fps, { stiffness: 100, damping: 22, mass: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-cam.x}px, ${-cam.y}px) rotate(${cam.r}deg) scale(${cam.z})`, filter: cam.b > 0.1 ? `blur(${cam.b}px)` : undefined, transformOrigin: "540px 960px" }}>
        <div style={{ opacity: cOp }}>
          <div style={{ position: "absolute", inset: -60, transform: `translate(${cam.x * 0.15}px, ${cam.y * 0.15 + kbY}px) scale(${kbS})` }}>
            <Img src={staticFile("generated/construction-aerial.png")} style={{ width: W + 240, height: H + 240, objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 30%, rgba(0,0,0,0.6) 100%)" }} />
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.3}px, ${cam.y * 0.3}px)`, filter: "blur(1.5px)", opacity: 0.05 }}>
            <FullGrid lc="#ffffff" op={1} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * 0.55}px, ${cam.y * 0.55}px)` }}>
            <Dots f={fl} n={12} c="#ffffff" sp={0.15} sd="d4" />
          </div>

          {/* Z3 — Text UPPER-LEFT */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 100, top: 280, opacity: interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: CREAM, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>le béton génère</span>
            </div>
            <div style={{ position: "absolute", left: 100, right: 80, top: 340 }}>
              <ChromaticAberration intensity={a.chr}>
                <div style={{ transform: `scale(${a.s})`, opacity: a.op, filter: a.bl > 0.1 ? `blur(${a.bl}px)` : undefined, transformOrigin: "left center" }}>
                  <span style={{ fontFamily: PF, fontSize: 84, fontWeight: 800, fontStyle: "italic", color: a.flash < 1 ? "#ffffff" : ACCENT, textShadow: `${a.flash >= 1 ? `0 0 60px ${ACCENT}50,` : ""} 0 4px 24px rgba(0,0,0,0.8)`, letterSpacing: "-0.02em" }}>ÉMISSIONS</span>
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 150, top: 450, opacity: interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 54, fontWeight: 500, fontStyle: "italic", color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>de CO₂ massives</span>
            </div>
            <div style={{ position: "absolute", left: 200, top: 525, opacity: interpolate(t4, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: PF, fontSize: 42, fontWeight: 400, fontStyle: "italic", color: CREAM, opacity: 0.7, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>8% du total mondial</span>
            </div>
            <div style={{ position: "absolute", left: 100, top: 1450, width: 200, height: 3, backgroundColor: ACCENT, opacity: 0.5, transform: `scaleX(${sp(fl, 26, fps, { stiffness: 80, damping: 20, mass: 1 })})`, transformOrigin: "left" }} />
          </div>

          <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * -0.3}px, ${cam.y * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffffff" sd="bk4" />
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


export const GridBurstIter4: React.FC = () => {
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
