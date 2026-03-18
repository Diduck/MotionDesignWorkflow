/**
 * GlassShatterIter3 — "Raconte une Histoire" (glass-shatter template)
 * Transcription: Le storytelling active cinq zones du cerveau. Les faits en
 * activent deux. Raconte une histoire si tu veux qu'on retienne.
 *
 * ITER1+2 FIXES: 500px+ images, rembg on all, maskImage radial fade,
 *   text-hero overlap, center transformOrigin, proper triangle, lower-third fill
 * NEW LAYOUTS: S1=full-bleed-bg, S2=split-diagonal+CounterRoll, S3=circle+hero
 * NEW TEXT TECHNIQUES: TextScramble, CounterRoll (not used in iter1/iter2)
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import {
  TextScramble, CounterRoll, SplitReveal, CharStagger,
  Typewriter, sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#eae7e2";
const BG_EDGE = "#b0ada8";
const PRI = "#1a1a1a";
const ACC = "#1B8C4E";
const PINK = "#F2A0B7";
const WHITE = "#ffffff";
const SUB = "#555555";
const FPS = 24;

// ─── SCENE BOUNDS ───────────────────────────────────────────────────────────
const S1S = 0, S1E = 36;
const S2S = 32, S2E = 60;
const S3S = 56, S3E = 80;
const S4S = 76, S4E = 124;
const S5S = 116, S5E = 144;

// ─── HELPERS ────────────────────────────────────────────────────────────────
const cam = (fl: number, s: string) => ({
  wX: noise2D(`c${s}x`, fl * 0.012, 0) * 10,
  wY: noise2D(`c${s}y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`c${s}r`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

const eAccel = Easing.bezier(0.4, 0, 1, 1);

const Grid: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.04} />)}
    {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={PRI} strokeWidth={0.5} opacity={0.04} />)}
  </svg>
);

const Reg: React.FC = () => (
  <>
    {[[40, 40], [1030, 40], [40, 1870]].map(([x, y], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRI, opacity: 0.3 }} />
        <div style={{ width: 1, height: 30, backgroundColor: PRI, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
      </div>
    ))}
  </>
);

const Fill: React.FC<{ x: number; y: number; w: number; o: number; c?: string }> = ({ x, y, w, o, c = SUB }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: c, opacity: o, lineHeight: 1.5 }}>
    Le storytelling transforme l'information en experience. Les mots deviennent des images, les faits deviennent des emotions, et le cerveau s'illumine.
  </div>
);

const Pendulums: React.FC<{ fl: number; d: number }> = ({ fl, d }) => {
  const p = sp(fl, d, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const h = interpolate(p, [0, 1], [-100, 0]);
  const sw = Math.sin(fl * 0.04) * 3;
  return (<>
    <div style={{ position: "absolute", left: "15%", top: 0, width: 1, height: 180 + h, backgroundColor: PRI, opacity: 0.15, transform: `rotate(${sw}deg)`, transformOrigin: "top center" }}>
      <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRI, opacity: 0.4 }} />
    </div>
    <div style={{ position: "absolute", right: "15%", top: 0, width: 1, height: 150 + h, backgroundColor: PRI, opacity: 0.12, transform: `rotate(${-sw * 0.7}deg)`, transformOrigin: "top center" }}>
      <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRI, opacity: 0.35 }} />
    </div>
  </>);
};

// Mask for image edge fade (ITER2 FIX)
const IMG_MASK = "radial-gradient(ellipse at center, black 55%, transparent 100%)";

const Mag: React.FC<{ x: number; y: number; sz: number; frame: number; d: number }> = ({ x, y, sz, frame, d }) => {
  if (frame >= S5S) return null;
  const p = sp(frame, d, FPS, SPRINGS.gentle);
  const oX = Math.cos(frame * 0.5 * Math.PI / 180) * 10;
  const oY = Math.sin(frame * 0.5 * Math.PI / 180) * 10;
  return (
    <div style={{ position: "absolute", left: x + oX, top: y + oY, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
      <svg width={sz} height={sz} viewBox="0 0 100 100">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" />
        <circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" />
        <line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" />
        <path d="M25 28 C28 22, 35 20, 38 22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

const Shatter: React.FC<{ frame: number; trig: number; cx: number; cy: number; r: number }> = ({ frame, trig, cx, cy, r }) => {
  if (frame >= S5S) return null;
  const el = frame - trig;
  if (el < 0) return null;
  const CL = S5S - 6;
  if (el < 3) {
    const cp = el / 3;
    return (<svg style={{ position: "absolute", left: cx - r, top: cy - r }} width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`}>
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={r} y1={r} x2={r + Math.cos(a) * r * cp} y2={r + Math.sin(a) * r * cp} stroke={WHITE} strokeWidth={1.5} opacity={0.9} />; })}
    </svg>);
  }
  if (el < 35) {
    const t = (el - 3) / 32;
    return (<>{Array.from({ length: 55 }, (_, i) => {
      const a = random(`s3a${i}`) * Math.PI * 2;
      const sp2 = 400 + random(`s3sp${i}`) * 800;
      const x = cx + Math.cos(a) * sp2 * t;
      const y = cy + Math.sin(a) * sp2 * t + 400 * t * t;
      const bO = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
      const fO = frame >= CL ? Math.max(0, bO * (1 - (frame - CL) / 6)) : bO;
      const w = 15 + random(`s3w${i}`) * 35, h = 12 + random(`s3h${i}`) * 25;
      return <div key={i} style={{
        position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
        backgroundColor: random(`s3c${i}`) > 0.35 ? ACC : (random(`s3c2${i}`) > 0.5 ? PRI : PINK),
        transform: `rotate(${(random(`s3r${i}`) - 0.5) * 720 * t}deg)`, opacity: fO,
        clipPath: `polygon(${random(`p1${i}`) * 30}% 0%, 100% ${random(`p2${i}`) * 40}%, ${60 + random(`p3${i}`) * 40}% 100%, 0% ${60 + random(`p4${i}`) * 40}%)`,
      }} />;
    })}</>);
  }
  return null;
};

const Swoosh: React.FC<{ x: number; y: number; w: number; fl: number; d: number }> = ({ x, y, w, fl, d }) => {
  const p = interpolate(fl, [d, d + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (<svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={w} height={20} viewBox={`0 0 ${w} 20`}>
    <path d={`M0 10 C${w * 0.2} 2, ${w * 0.5} 18, ${w} 8`} fill="none" stroke={PRI} strokeWidth={2.5} strokeDasharray={w * 1.5} strokeDashoffset={w * 1.5 * (1 - p)} opacity={0.8} />
  </svg>);
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "STORYTELLING" (FULL-BLEED hero bg + text overlay — NEW layout)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1S;
  if (fl < 0 || frame > S1E + 2) return null;
  const c = cam(fl, "1a");
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [-50, 0]);

  const eP = interpolate(fl, [S1E - S1S - 4, S1E - S1S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = c.wX + oX + eP * 350 + skX;
  const camY = c.wY + eP * -200 + skY;
  const camZ = c.wZ * oS * (1 + eP * 0.15);
  const camB = Math.max(oB, eP * 12);
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // TextScramble for "STORYTELLING" (NEW technique — not used in iter1/2)
  // Accent
  const acP = sp(fl, 2, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const acS = interpolate(acP, [0, 1], [2.2, 1]);
  const acO = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acB = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acC = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [4, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "5 zones" CounterRoll
  const bandP = sp(fl, 0, FPS, { stiffness: 180, damping: 16, mass: 0.6 });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 — FULL-BLEED book hero in background (NEW layout) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="STORY" f={fl} s="g1a3" fs={380} x={-80} y={200} r={-4} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{
            position: "absolute", left: 140, top: 300, width: 800, height: 1000,
            filter: "grayscale(100%) contrast(0.8)", opacity: 0.15,
            maskImage: IMG_MASK, WebkitMaskImage: IMG_MASK,
          }}>
            <AnimatedImage src="generated/glass-shatter-iter3-book.png"
              width={800} height={1000} entrance="ken-burns" delay={S1S}
              kenBurns={{ zoomFrom: 1, zoomTo: 1.15, panX: 20, panY: -15 }}
              seed="bk1" restOpacity={0.15} />
          </div>
          <div style={{ position: "absolute", left: 300, top: 700, width: 480, height: 480, borderRadius: "50%", background: `radial-gradient(circle, ${ACC}15 0%, transparent 70%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <Grid />
          <Pendulums fl={fl} d={6} />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={PRI} sp={0.3} sd="s1i3" />
          {/* Green band at y=700 */}
          <div style={{ position: "absolute", left: 0, top: 700, width: 1080, height: 180, backgroundColor: ACC, clipPath: `inset(0 ${100 - bandP * 100}% 0 0)` }} />
          {/* "5 zones" CounterRoll on band — NEW data-viz technique */}
          <Fill x={100} y={740} w={350} o={0.5} c={WHITE} />
          <Fill x={100} y={1450} w={400} o={0.3} />
          <div style={{ position: "absolute", left: 550, top: 1400, width: 350, height: 1, backgroundColor: PRI, opacity: 0.12 }} />
          <Reg />
        </div>

        {/* Z3 — Text overlay ON the full-bleed hero (text-hero overlap) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "STORYTELLING" accent — TextScramble (NEW technique) */}
          <div style={{ position: "absolute", top: 450, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{
                transform: `scale(${acS})`, opacity: acO,
                filter: acB > 0.1 ? `blur(${acB}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <TextScramble text="STORYTELLING" delay={S1S + 2} duration={18}
                  fontSize={95} fontWeight={900} fontFamily={inter}
                  color={cF < 1 ? WHITE : PRI}
                  scrambleColor={ACC}
                  style={{ textShadow: cF >= 1 ? `0 0 60px ${ACC}50, 0 0 120px ${ACC}25` : "none", letterSpacing: -2 }}
                />
              </div>
            </ChromaticAberration>
          </div>

          {/* "5 zones" CounterRoll on the band */}
          <div style={{ position: "absolute", top: 730, left: 550, opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <CounterRoll from={0} to={5} delay={S1S + 6} duration={18}
                fontSize={72} fontWeight={900} fontFamily={inter} color={PINK} />
              <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 700, color: PINK }}>zones</span>
            </div>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACC} sd="bk1a3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "DEUX" (brain hero + diagonal split + CounterRoll)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2S;
  if (fl < 0 || frame > S2E + 2) return null;
  const c = cam(fl, "2b3");
  const op = sp(fl, 0, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.12, 1]);

  const eP = interpolate(fl, [S2E - S2S - 4, S2E - S2S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = c.wX + interpolate(op, [0, 1], [60, 0]) + eP * -350 + skX;
  const camY = c.wY + interpolate(op, [0, 1], [-30, 0]) + eP * 250 + skY;
  const camZ = c.wZ * oS * (1 + eP * 0.15);
  const camBl = Math.max(oB, eP * 12);
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "DEUX" accent
  const deuxP = sp(fl, 4, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const deuxS = interpolate(deuxP, [0, 1], [2.2, 1]);
  const deuxO = interpolate(deuxP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const deuxB = interpolate(deuxP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const deuxC = interpolate(deuxP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  // Speech triangle
  const triP = sp(fl, 0, FPS, { stiffness: 140, damping: 14, mass: 0.7 });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="2" f={fl} s="g2b3" fs={600} x={700} y={300} r={5} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <Grid />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={PRI} sp={0.25} sd="s2i3" />
          {/* Green triangle — proper polygon */}
          <div style={{
            position: "absolute", left: 0, top: 350, width: 600, height: 450,
            backgroundColor: ACC,
            clipPath: `polygon(0% 15%, 100% 0%, 100% 100%, 0% 85%)`,
            transform: `scaleX(${interpolate(triP, [0, 1], [0, 1])})`, transformOrigin: "left center",
          }} />
          {/* Brain hero — LARGE 520px, radial mask, text overlapping bottom */}
          <div style={{
            position: "absolute", left: 500, top: 280,
            filter: "grayscale(100%) contrast(1.2)",
            maskImage: IMG_MASK, WebkitMaskImage: IMG_MASK,
          }}>
            <AnimatedImage src="generated/glass-shatter-iter3-brain.png"
              width={520} height={520} entrance="scale-rotate" delay={S2S + 1}
              exitFrame={S2E - 2} seed="br2" shadow />
          </div>
          <Fill x={80} y={1400} w={400} o={0.3} />
          <div style={{ position: "absolute", left: 550, y: 1380, width: 350, height: 1, backgroundColor: PRI, opacity: 0.12 }} />
          <Reg />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "les faits" support */}
          <div style={{ position: "absolute", top: 420, left: 100, opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 700, color: WHITE }}>les faits</span>
          </div>
          {/* "DEUX" accent — overlapping bottom of brain image (ITER2 FIX: text-hero overlap) */}
          <div style={{ position: "absolute", top: 650, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={deuxC}>
              <div style={{
                transform: `scale(${deuxS})`, opacity: deuxO,
                filter: deuxB > 0.1 ? `blur(${deuxB}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: PINK,
                  textShadow: `0 0 60px ${PINK}60, 0 0 120px ${PINK}30`,
                }}>DEUX</span>
              </div>
            </ChromaticAberration>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PINK} sd="bk2b3" />
        </div>
      </div>
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "RACONTE" (green circle badge + mic hero ON circle)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3S;
  if (fl < 0 || frame > S3E + 2) return null;
  const c = cam(fl, "3c3");
  const op = sp(fl, 0, FPS, { stiffness: 90, damping: 17, mass: 1.0 });
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.08, 1]);

  const eP = interpolate(fl, [S3E - S3S - 4, S3E - S3S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const camX = c.wX + eP * 300;
  const camY = c.wY + interpolate(op, [0, 1], [50, 0]) + eP * -200;
  const camZ = c.wZ * oS * (1 + eP * 0.15);
  const camBl = Math.max(oB, eP * 10);
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Circle badge
  const circP = sp(fl, 0, FPS, SPRINGS.elastic);
  const circS = interpolate(circP, [0, 1], [0, 1]);

  // "RACONTE" accent
  const racP = sp(fl, 4, FPS, { stiffness: 200, damping: 12, mass: 1.0 });
  const racO = interpolate(racP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });

  const CX = 540, CY = 620, CR = 280;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="..." f={fl} s="g3c3" fs={400} x={-50} y={500} r={-3} fontFamily={inter} c="rgba(0,0,0,0.04)" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <Grid />
          <Pendulums fl={fl} d={4} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={PRI} sp={0.3} sd="s3i3" />
          {/* Green circle badge */}
          <div style={{
            position: "absolute", left: CX - CR, top: CY - CR,
            width: CR * 2, height: CR * 2, borderRadius: "50%",
            backgroundColor: ACC, transform: `scale(${circS})`,
            boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
          }} />
          {/* Mic hero ON the circle (hero-on-shape — NEW layout) */}
          <div style={{
            position: "absolute", left: CX - 120, top: CY - 200,
            filter: "grayscale(100%) contrast(1.1)",
            maskImage: IMG_MASK, WebkitMaskImage: IMG_MASK,
          }}>
            <AnimatedImage src="generated/glass-shatter-iter3-mic.png"
              width={240} height={400} entrance="parallax-rise" delay={S3S + 2}
              exitFrame={S3E - 2} seed="mc3" shadow />
          </div>
          <Fill x={100} y={1350} w={380} o={0.3} />
          <Fill x={550} y={1500} w={350} o={0.25} c={WHITE} />
          <Reg />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "RACONTE" clip-path reveal */}
          <div style={{
            position: "absolute", top: CY + CR - 40, left: 80, right: 80, textAlign: "center",
            clipPath: `inset(0 ${100 - racO * 100}% 0 0)`, opacity: racO,
          }}>
            <span style={{ fontFamily: inter, fontSize: 90, fontWeight: 900, color: PRI, letterSpacing: 3 }}>RACONTE</span>
          </div>
          {/* "une histoire" */}
          <div style={{ position: "absolute", top: CY + CR + 60, left: 80, right: 80, textAlign: "center", opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: SUB }}>une histoire</span>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACC} sd="bk3c3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 4 — "RETIENNE" + SHATTER
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4S;
  if (fl < 0 || frame > S4E + 2) return null;
  const s5K = frame >= S5S;
  const c = cam(fl, "4d3");
  const op = sp(fl, 0, FPS, { stiffness: 80, damping: 15, mass: 1.1 });
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.06, 1]);

  const TRIG = S4S + 36;
  const shOn = frame >= TRIG;
  const skD = shOn ? Math.max(0, 1 - (frame - TRIG) / 12) : 0;
  const skX = shOn ? Math.sin(frame * 4.2) * 10 * skD : 0;
  const skY = shOn ? Math.cos(frame * 5.5) * 8 * skD : 0;

  const camX = c.wX + interpolate(op, [0, 1], [30, 0]) + skX;
  const camY = c.wY + interpolate(op, [0, 1], [20, 0]) + skY;
  const camZ = c.wZ * oS;
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const circP = sp(fl, 0, FPS, SPRINGS.elastic);
  const circS = interpolate(circP, [0, 1], [0, 1]);
  const circO = s5K ? 0 : (shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1);

  const CX = 540, CY = 680, CR = 275;

  const ws = [
    { t: "si tu", d: 4, sz: 42, c: PINK, w: 700 },
    { t: "veux", d: 8, sz: 42, c: PINK, w: 700 },
    { t: "qu'on", d: 12, sz: 48, c: WHITE, w: 700 },
  ];

  const retP = sp(fl, 18, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const retC = interpolate(retP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #eae7e2 0%, #b8b5b0 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: oB > 0.1 ? `blur(${oB}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="∞" f={fl} s="g4d3" fs={500} x={250} y={350} r={3} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}><Grid /></div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={PRI} sp={0.2} sd="s4i3" />
          <div style={{
            position: "absolute", left: CX - CR, top: CY - CR,
            width: CR * 2, height: CR * 2, borderRadius: "50%",
            backgroundColor: ACC, transform: `scale(${circS})`,
            opacity: circO, boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
          }} />
          <Mag x={720} y={360} sz={120} frame={frame} d={S4S} />
          <Mag x={40} y={880} sz={140} frame={frame} d={S4S + 3} />
          <Mag x={740} y={920} sz={100} frame={frame} d={S4S + 6} />
          <Shatter frame={frame} trig={TRIG} cx={CX} cy={CY} r={CR} />
          <Fill x={100} y={1400} w={380} o={0.25} />
          <Reg />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {!s5K && ws.map((w, i) => {
            const wP = sp(fl, w.d, FPS, SPRINGS.snappy);
            const wO = interpolate(wP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
            const wY = interpolate(wP, [0, 1], [20, 0]);
            const sF = shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            return (<div key={i} style={{ position: "absolute", top: CY - 60 + i * 50, left: CX - 100, width: 200, textAlign: "center", opacity: wO * sF, transform: `translateY(${wY}px)` }}>
              <span style={{ fontFamily: inter, fontSize: w.sz, fontWeight: w.w, color: w.c }}>{w.t}</span>
            </div>);
          })}
          {!s5K && (
            <div style={{ position: "absolute", top: CY + 80, left: 0, width: 1080, textAlign: "center" }}>
              <ChromaticAberration intensity={retC}>
                <div style={{
                  transform: `scale(${interpolate(retP, [0, 1], [2.2, 1])})`,
                  opacity: interpolate(retP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }) * (shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1),
                  filter: interpolate(retP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" }) > 0.1 ? `blur(${interpolate(retP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" })}px)` : undefined,
                  transformOrigin: "center center",
                }}>
                  <span style={{ fontFamily: inter, fontSize: 64, fontWeight: 900, color: WHITE, textShadow: `0 0 60px ${ACC}50, 0 0 120px ${ACC}25` }}>RETIENNE</span>
                </div>
              </ChromaticAberration>
            </div>
          )}
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACC} sd="bk4d3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 5 — "une histoire" (clean)
// ═════════════════════════════════════════════════════════════════════════════
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5S;
  if (fl < 0 || frame > S5E) return null;
  const c = cam(fl, "5e3");
  const op = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.7 });
  const oB = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const camX = c.wX;
  const camY = c.wY + interpolate(op, [0, 1], [-15, 0]);
  const camZ = c.wZ * interpolate(op, [0, 1], [1.04, 1]);
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const typeP = interpolate(fl, [2, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const typeN = Math.floor(typeP * 7);
  const fondP = sp(fl, 8, FPS, SPRINGS.snappy);
  const fondO = interpolate(fondP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const fondY = interpolate(fondP, [0, 1], [20, 0]);
  const atO = interpolate(fl, [14, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #f5f2ed 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: oB > 0.1 ? `blur(${oB}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <div style={{ position: "absolute", left: 340, top: 750, width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${ACC}08 0%, transparent 70%)` }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={PRI} sp={0.15} sd="s5i3" />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 840, left: 0, width: 1080, textAlign: "center", padding: "0 60px" }}>
            <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 400, color: SUB }}>
              {"Raconte".slice(0, typeN)}
              {typeN < 7 && <span style={{ opacity: Math.sin(fl * 0.5) > 0 ? 0.8 : 0 }}>|</span>}
            </span>
            <div style={{ marginTop: 10, opacity: fondO, transform: `translateY(${fondY}px)` }}>
              <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: PRI }}>une histoire</span>
            </div>
          </div>
          <Swoosh x={300} y={940} w={480} fl={fl} d={10} />
          <div style={{ position: "absolute", top: 970, left: 0, width: 1080, textAlign: "center", opacity: atO }}>
            <span style={{ fontFamily: playfair, fontSize: 28, fontStyle: "italic", color: SUB }}>—story loop</span>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={PRI} sd="bk5e3" />
        </div>
      </div>
      <LightLeak progress={llP} color={WHITE} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GlassShatterIter3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_EDGE} 100%)` }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
