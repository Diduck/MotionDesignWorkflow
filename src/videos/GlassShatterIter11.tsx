/**
 * GlassShatterIter11 — "Soie d'Araignée" (glass-shatter template)
 * Transcription: La soie d'araignée est cinq fois plus résistante que l'acier
 * à poids égal. Et elle est biodégradable. L'ingénierie naturelle bat tout.
 *
 * ITER11 — ALL 11 systemic fixes from adversarial reviews iter7-10:
 * FIX1: All text matches transcription (soie/acier/bio/naturel)
 * FIX2: SZ_L_ALIGNED=130 for left-aligned, SZ_L_CENTER=108 for centered
 * FIX3: Camera spring uniform {120,18,0.8} ALL scenes
 * FIX4: wZ = noise2D (not Math.sin)
 * FIX5: Grid opacity 0.08 (not 0.04)
 * FIX6: Smooth exit for Mag/Shatter/circO (no sudden disappearance)
 * FIX7: Mag positions within safe zone (x≥130)
 * FIX8: S4 has camera exit phase (eP)
 * FIX9: Pill labels match transcription
 * FIX10: SplitReveal delays are RELATIVE (not S2S+n)
 * FIX11: 5 distinct layouts across scenes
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
import { sp, SPRINGS } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (glass-shatter template) ────────────────────────────────────────
const BG = "#eae7e2"; const BG_E = "#b0ada8";
const PRI = "#1a1a1a"; const ACC = "#1B8C4E"; const PINK = "#F2A0B7";
const WHITE = "#ffffff"; const SUB = "#555555";
const FPS = 24;
const eAcc = Easing.bezier(0.4, 0, 1, 1);
const MASK = "radial-gradient(ellipse at center, black 70%, transparent 100%)"; // FIX: 70% not 55%

// ─── SAFE ZONES — FIX2 ──────────────────────────────────────────────────────
const SZ_L_C = 108;  // 10% of 1080 — for centered text
const SZ_L_A = 130;  // for left-aligned text (108 + camera wander buffer)
const SZ_T = 200;    // slightly more than 10% of 1920 for safety
const SZ_B = 200;
const TXT_W = 1080 - SZ_L_C - SZ_L_C; // 864px centered text width

// ─── SCENE BOUNDS (with 4-frame overlap) ─────────────────────────────────────
const S1S = 0, S1E = 36, S2S = 32, S2E = 60, S3S = 56, S3E = 80;
const S4S = 76, S4E = 124, S5S = 116, S5E = 144;
// Fade-out buffer: elements fade 8 frames before next scene's S5S
const FADE_BUF = 8;

// ─── CAMERA HELPER — FIX3+FIX4 ──────────────────────────────────────────────
const CAM_SPRING = { stiffness: 120, damping: 18, mass: 0.8 }; // FIX3: uniform
const cm = (fl: number, s: string) => ({
  wX: noise2D(`c${s}x`, fl * 0.012, 0) * 10,
  wY: noise2D(`c${s}y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`c${s}r`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + noise2D(`c${s}z`, fl * 0.05, 0.8) * 0.003, // FIX4: noise2D not sin
});

// ─── GRID — FIX5 ─────────────────────────────────────────────────────────────
const Grid: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.08} />)}
    {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={PRI} strokeWidth={0.5} opacity={0.08} />)}
  </svg>
);

const Reg: React.FC = () => (<>{[[40, 40], [1030, 40], [40, 1870]].map(([x, y], i) => (
  <div key={i} style={{ position: "absolute", left: x, top: y }}>
    <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRI, opacity: 0.3 }} />
    <div style={{ width: 1, height: 30, backgroundColor: PRI, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
  </div>
))}</>);

const Pend: React.FC<{ fl: number; d: number }> = ({ fl, d }) => {
  const p = sp(fl, d, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const h = interpolate(p, [0, 1], [-100, 0]); const sw = Math.sin(fl * 0.04) * 3;
  return (<>
    <div style={{ position: "absolute", left: "15%", top: 0, width: 1, height: 180 + h, backgroundColor: PRI, opacity: 0.15, transform: `rotate(${sw}deg)`, transformOrigin: "top center" }}>
      <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRI, opacity: 0.4 }} />
    </div>
    <div style={{ position: "absolute", right: "15%", top: 0, width: 1, height: 150 + h, backgroundColor: PRI, opacity: 0.12, transform: `rotate(${-sw * 0.7}deg)`, transformOrigin: "top center" }}>
      <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRI, opacity: 0.35 }} />
    </div>
  </>);
};

// ─── MAGNIFYING GLASS — FIX6+FIX7 ───────────────────────────────────────────
const Mag: React.FC<{ x: number; y: number; sz: number; frame: number; d: number }> = ({ x, y, sz, frame, d }) => {
  // FIX6: smooth fade instead of instant return null
  const fadeStart = S5S - FADE_BUF;
  const fadeO = frame >= fadeStart ? interpolate(frame, [fadeStart, S5S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (fadeO <= 0) return null;
  const p = sp(frame, d, FPS, SPRINGS.gentle);
  const oX = Math.cos(frame * 0.5 * Math.PI / 180) * 10;
  const oY = Math.sin(frame * 0.5 * Math.PI / 180) * 10;
  return (<div style={{ position: "absolute", left: x + oX, top: y + oY, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) * fadeO }}>
    <svg width={sz} height={sz} viewBox="0 0 100 100"><circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" /><circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" /><line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" /></svg>
  </div>);
};

// ─── SHATTER — FIX6 ─────────────────────────────────────────────────────────
const Shatter: React.FC<{ frame: number; trig: number; cx: number; cy: number; r: number }> = ({ frame, trig, cx, cy, r }) => {
  // FIX6: smooth fade near S5S
  const fadeStart = S5S - 6;
  const fadeO = frame >= fadeStart ? interpolate(frame, [fadeStart, S5S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (fadeO <= 0) return null;
  const el = frame - trig; if (el < 0) return null;
  if (el < 3) {
    const cp = el / 3;
    return (<svg style={{ position: "absolute", left: cx - r, top: cy - r, opacity: fadeO }} width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`}>
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={r} y1={r} x2={r + Math.cos(a) * r * cp} y2={r + Math.sin(a) * r * cp} stroke={WHITE} strokeWidth={1.5} opacity={0.9} />; })}
    </svg>);
  }
  if (el < 35) {
    const t = (el - 3) / 32;
    return (<div style={{ opacity: fadeO }}>{Array.from({ length: 55 }, (_, i) => {
      const a = random(`s11a${i}`) * Math.PI * 2; const spd = 400 + random(`s11sp${i}`) * 800;
      const fx = cx + Math.cos(a) * spd * t; const fy = cy + Math.sin(a) * spd * t + 400 * t * t;
      const bO = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
      const w = 15 + random(`s11w${i}`) * 35, h2 = 12 + random(`s11h${i}`) * 25;
      return <div key={i} style={{ position: "absolute", left: fx - w / 2, top: fy - h2 / 2, width: w, height: h2, backgroundColor: random(`s11c${i}`) > 0.35 ? ACC : (random(`s11c2${i}`) > 0.5 ? PRI : PINK), transform: `rotate(${(random(`s11r${i}`) - 0.5) * 720 * t}deg)`, opacity: bO, clipPath: `polygon(${random(`p1${i}`) * 30}% 0%, 100% ${random(`p2${i}`) * 40}%, ${60 + random(`p3${i}`) * 40}% 100%, 0% ${60 + random(`p4${i}`) * 40}%)` }} />;
    })}</div>);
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
//  S1 — "SOIE" — LAYOUT: hero LEFT + text RIGHT + green band (FIX11)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1S; if (fl < 0 || frame > S1E + 2) return null;
  const c = cm(fl, "1a11");
  const op = sp(fl, 0, FPS, CAM_SPRING); // FIX3
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.1, 1]);
  const eP = interpolate(fl, [S1E - S1S - 4, S1E - S1S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAcc });
  const IMP = 4; const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = c.wX + interpolate(op, [0, 1], [-40, 0]) + eP * 350 + skX;
  const camY = c.wY + interpolate(op, [0, 1], [25, 0]) + eP * -200 + skY;
  const camZ = c.wZ * oS * (1 + eP * 0.15); const camBl = Math.max(oB, eP * 12);
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const acP = sp(fl, 2, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const acS = interpolate(acP, [0, 1], [2.2, 1]);
  const acO = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acB = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acC = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [4, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bandP = sp(fl, 0, FPS, { stiffness: 180, damping: 16, mass: 0.6 });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_E} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`, filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="WEB" f={fl} s="g1a11" fs={450} x={-60} y={250} r={-5} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{ position: "absolute", left: 250, top: 550, width: 500, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${ACC}12 0%, transparent 70%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <Grid /><Pend fl={fl} d={6} />
        </div>

        {/* Z2 — LAYOUT: hero LEFT (FIX11: different from S2-S5) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={PRI} sp={0.3} sd="s1i11" />

          {/* Spider web hero — LEFT side, 550px */}
          <div style={{ position: "absolute", left: 30, top: 280, filter: "grayscale(100%) contrast(1.2)", maskImage: MASK, WebkitMaskImage: MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter5-cells.png" width={550} height={550} entrance="scale-up" delay={S1S + 1} exitFrame={S1E - 2} seed="si11" shadow />
          </div>

          {/* Green band at y=780, overlapping hero bottom */}
          <div style={{ position: "absolute", left: 0, top: 780, width: 1080, height: 160, backgroundColor: ACC, clipPath: `inset(0 ${100 - bandP * 100}% 0 0)` }} />

          {/* FIX1: Body filler ON band — about SPIDER SILK */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 800, width: 350, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: WHITE, opacity: 0.5, lineHeight: 1.5 }}>
            Les fils de soie d'araignée surpassent l'acier en résistance. Un matériau microscopique aux propriétés extraordinaires.
          </div>

          {/* Lower-zone: progress line */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 40, width: TXT_W - 22, height: 3 }}>
            <div style={{ width: `${interpolate(fl, [8, 28], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, height: "100%", backgroundColor: ACC, opacity: 0.4, borderRadius: 2 }} />
          </div>

          {/* FIX1: Lower filler — about transcription topic */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 120, width: 400, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: SUB, opacity: 0.3, lineHeight: 1.5 }}>
            Résistance naturelle. Fil par fil. Ingénierie sans usine.
          </div>

          <Reg />
        </div>

        {/* Z3 — TEXT: RIGHT side (FIX11: hero left, text right) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "SOIE" accent — RIGHT aligned within safe zone (FIX1) */}
          <div style={{ position: "absolute", top: 420, left: 490, width: 460, textAlign: "right" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{ transform: `scale(${acS})`, opacity: acO, filter: acB > 0.1 ? `blur(${acB}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 110, fontWeight: 900, color: cF < 1 ? WHITE : PRI, textShadow: cF >= 1 ? `0 0 60px ${ACC}50, 0 0 120px ${ACC}25` : "none", letterSpacing: -2 }}>
                  SOIE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "d'araignée" on band — right side (FIX1) */}
          <div style={{ position: "absolute", top: 810, left: 540, opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 700, color: PINK }}>
              d'araignée
            </span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACC} sd="bk1a11" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S2 — "ACIER" — LAYOUT: fullbleed hero bg + diagonal beam + centered overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2S; if (fl < 0 || frame > S2E + 2) return null;
  const c = cm(fl, "2b11");
  const op = sp(fl, 0, FPS, CAM_SPRING); // FIX3
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.12, 1]);
  const eP = interpolate(fl, [S2E - S2S - 4, S2E - S2S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAcc });
  const camX = c.wX + interpolate(op, [0, 1], [60, 0]) + eP * -350;
  const camY = c.wY + interpolate(op, [0, 1], [-30, 0]) + eP * 250;
  const camZ = c.wZ * oS * (1 + eP * 0.15); const camBl = Math.max(oB, eP * 12);
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const beamP = sp(fl, 0, FPS, { stiffness: 120, damping: 15, mass: 0.8 });
  const acP = sp(fl, 4, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const acC = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const acS = interpolate(acP, [0, 1], [2.2, 1]);
  const acO = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acB = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_E} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`, filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp }}>
        {/* Z0 — FULLBLEED steel hero as background (FIX11: different layout) */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="Fe" f={fl} s="g2b11" fs={400} x={700} y={350} r={4} fontFamily={inter} c="rgba(0,0,0,0.03)" />
          <div style={{ position: "absolute", left: 140, top: 250, width: 800, height: 900, filter: "grayscale(100%) contrast(0.8)", opacity: 0.2, maskImage: MASK, WebkitMaskImage: MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter2-scale.png" width={800} height={900} entrance="ken-burns" delay={S2S} kenBurns={{ zoomFrom: 1, zoomTo: 1.12, panX: 15, panY: -10 }} seed="st11" restOpacity={0.2} />
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}><Grid /></div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={PRI} sp={0.25} sd="s2i11" />

          {/* Diagonal beam */}
          <div style={{ position: "absolute", left: -50, top: 250, width: 480, height: 1000, backgroundColor: ACC, opacity: 0.75, transform: `rotate(-18deg) scale(${interpolate(beamP, [0, 1], [0, 1])})`, transformOrigin: "top left" }} />

          {/* FIX9: Pill labels matching transcription */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 60, display: "flex", gap: 12 }}>
            {["SOIE", "5×ACIER", "BIO"].map((t, i) => <div key={i} style={{ padding: "4px 12px", border: `1px solid ${PRI}`, borderRadius: 20, fontFamily: inter, fontSize: 14, fontWeight: 700, color: PRI, opacity: 0.4 }}>{t}</div>)}
          </div>

          {/* FIX1: Body filler about STEEL COMPARISON */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 140, width: 380, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: SUB, opacity: 0.35, lineHeight: 1.5 }}>
            La résistance à la traction de la soie dépasse celle de l'acier haute performance à masse égale.
          </div>
          <Reg />
        </div>

        {/* Z3 — text CENTERED OVERLAY on beam (FIX11: different layout from S1) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 500, left: SZ_L_C, width: TXT_W, textAlign: "center" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{ transform: `scale(${acS})`, opacity: acO, filter: acB > 0.1 ? `blur(${acB}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 100, fontWeight: 900, color: PINK, textShadow: `0 0 60px ${PINK}60, 0 0 120px ${PINK}30`, letterSpacing: -2 }}>ACIER</span>
              </div>
            </ChromaticAberration>
          </div>

          {/* FIX10: delay is RELATIVE (fl-based via sp) */}
          <div style={{ position: "absolute", top: 640, left: SZ_L_C, width: TXT_W, textAlign: "center", opacity: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 700, color: WHITE, textShadow: "0 2px 12px rgba(0,0,0,0.3)" }}>5 fois</span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PINK} sd="bk2b11" />
        </div>
      </div>
      <LightLeak progress={llP} color={PINK} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S3 — "BIO" — LAYOUT: split VERTICAL (hero top + text bottom) + triangle
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3S; if (fl < 0 || frame > S3E + 2) return null;
  const c = cm(fl, "3c11");
  const op = sp(fl, 0, FPS, CAM_SPRING); // FIX3
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.08, 1]);
  const eP = interpolate(fl, [S3E - S3S - 4, S3E - S3S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAcc });
  const camX = c.wX + eP * 300; const camY = c.wY + interpolate(op, [0, 1], [50, 0]) + eP * -200;
  const camZ = c.wZ * oS * (1 + eP * 0.15); const camBl = Math.max(oB, eP * 10);
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const acP = sp(fl, 3, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const acS = interpolate(acP, [0, 1], [2.2, 1]); const acO = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acB = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acC = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cF = interpolate(fl, [5, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const triP = sp(fl, 0, FPS, { stiffness: 140, damping: 14, mass: 0.7 });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_E} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`, filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="∞" f={fl} s="g3c11" fs={400} x={-80} y={500} r={-3} fontFamily={inter} c="rgba(0,0,0,0.04)" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <Grid /><Pend fl={fl} d={4} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={PRI} sp={0.3} sd="s3i11" />

          {/* Green triangle — diagonal accent */}
          <div style={{ position: "absolute", left: 300, top: 580, width: 650, height: 400, backgroundColor: ACC, clipPath: `polygon(0% 15%, 100% 0%, 100% 100%, 0% 85%)`, transform: `scaleX(${interpolate(triP, [0, 1], [0, 1])})`, transformOrigin: "left center" }} />

          {/* HERO TOP — skeleton leaf (FIX11: split vertical layout) */}
          <div style={{ position: "absolute", left: 540 - 280, top: SZ_T + 20, filter: "grayscale(100%) contrast(1.2)", maskImage: MASK, WebkitMaskImage: MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter4-fossil.png" width={560} height={560} entrance="slide-up" delay={S3S + 1} exitFrame={S3E - 2} seed="lf11" shadow />
          </div>

          {/* Dot separator within safe zone */}
          <div style={{ position: "absolute", left: 0, top: 1920 - SZ_B - 60, width: 1080, textAlign: "center" }}>
            <span style={{ fontFamily: inter, fontSize: 14, color: PRI, opacity: 0.25, letterSpacing: 20 }}>• • • • •</span>
          </div>
          {/* FIX1: Body filler about BIODEGRADABILITY */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 130, width: 400, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: SUB, opacity: 0.35, lineHeight: 1.5 }}>
            Biodégradable, légère, flexible. La nature produit ce que l'industrie ne sait pas reproduire.
          </div>
          <Reg />
        </div>

        {/* Z3 — text BOTTOM zone (FIX11: hero top, text bottom) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 680, left: SZ_L_C, width: TXT_W, textAlign: "center" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{ transform: `scale(${acS})`, opacity: acO, filter: acB > 0.1 ? `blur(${acB}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 120, fontWeight: 900, color: cF < 1 ? WHITE : PINK, textShadow: cF >= 1 ? `0 0 60px ${PINK}60, 0 0 120px ${PINK}30` : "none", letterSpacing: -2 }}>BIO</span>
              </div>
            </ChromaticAberration>
          </div>

          <div style={{ position: "absolute", top: 830, left: SZ_L_C, width: TXT_W, textAlign: "center", opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: WHITE, textShadow: "0 2px 12px rgba(0,0,0,0.3)" }}>dégradable</span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACC} sd="bk3c11" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S4 — "NATUREL" + SHATTER — LAYOUT: circle badge centered (FIX8: has eP)
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4S; if (fl < 0 || frame > S4E + 2) return null;
  const c = cm(fl, "4d11");
  const op = sp(fl, 0, FPS, CAM_SPRING); // FIX3
  const oB = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(op, [0, 1], [1.06, 1]);
  // FIX8: exit phase for S4 (was missing in iter7-10)
  const eP = interpolate(fl, [S4E - S4S - 4, S4E - S4S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAcc });
  const TRIG = S4S + 36; const shOn = frame >= TRIG;
  const skD = shOn ? Math.max(0, 1 - (frame - TRIG) / 12) : 0;
  const skX = shOn ? Math.sin(frame * 4.2) * 10 * skD : 0;
  const skY = shOn ? Math.cos(frame * 5.5) * 8 * skD : 0;
  const camX = c.wX + interpolate(op, [0, 1], [-25, 0]) + skX + eP * 200;
  const camY = c.wY + interpolate(op, [0, 1], [15, 0]) + skY + eP * -150;
  const camZ = c.wZ * oS * (1 + eP * 0.15);
  const camBl = Math.max(oB, eP * 10); // FIX8: exit blur
  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const circP = sp(fl, 0, FPS, SPRINGS.elastic);
  const circS = interpolate(circP, [0, 1], [0, 1]);
  // FIX6: smooth circle fade (not instant 0)
  const fadeStart = S5S - FADE_BUF;
  const circFade = frame >= fadeStart ? interpolate(frame, [fadeStart, S5S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const circO = shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * circFade : circFade;
  const CX = 540, CY = 680, CR = 275;

  const ws = [
    { t: "la nature", d: 4, sz: 42, c: PINK, w: 700 },
    { t: "bat", d: 8, sz: 48, c: WHITE, w: 900 },
    { t: "TOUT", d: 12, sz: 52, c: WHITE, w: 900 },
  ];
  const intP = sp(fl, 18, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const intC = interpolate(intP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #eae7e2 0%, #b8b5b0 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`, filter: camBl > 0.1 ? `blur(${camBl}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}><Ghost t="→" f={fl} s="g4d11" fs={500} x={250} y={350} r={3} fontFamily={inter} c="rgba(0,0,0,0.03)" /></div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}><Grid /></div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={PRI} sp={0.2} sd="s4i11" />
          <div style={{ position: "absolute", left: CX - CR, top: CY - CR, width: CR * 2, height: CR * 2, borderRadius: "50%", backgroundColor: ACC, transform: `scale(${circS})`, opacity: circO, boxShadow: "0 8px 30px rgba(0,0,0,0.3)" }} />
          {/* FIX7: magnifying glasses within safe zone (x≥130) */}
          <Mag x={680} y={360} sz={120} frame={frame} d={S4S} />
          <Mag x={140} y={880} sz={140} frame={frame} d={S4S + 3} />
          <Mag x={720} y={920} sz={100} frame={frame} d={S4S + 6} />
          <Shatter frame={frame} trig={TRIG} cx={CX} cy={CY} r={CR} />
          {/* FIX1: lower filler about natural engineering */}
          <div style={{ position: "absolute", left: SZ_L_A, top: 1920 - SZ_B - 100, width: 380, fontFamily: playfair, fontSize: 16, fontStyle: "italic", color: SUB, opacity: 0.25, lineHeight: 1.5 }}>L'ingénierie naturelle surpasse la technologie humaine.</div>
          <Reg />
        </div>
        {/* Z3 — all text within safe zones */}
        <div style={{ position: "absolute", inset: 0 }}>
          {circFade > 0 && ws.map((w, i) => {
            const wP = sp(fl, w.d, FPS, SPRINGS.snappy); const wO = interpolate(wP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
            const wY = interpolate(wP, [0, 1], [20, 0]); const sF = shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            return <div key={i} style={{ position: "absolute", top: CY - 60 + i * 50, left: CX - 100, width: 200, textAlign: "center", opacity: wO * sF * circFade, transform: `translateY(${wY}px)` }}><span style={{ fontFamily: inter, fontSize: w.sz, fontWeight: w.w, color: w.c }}>{w.t}</span></div>;
          })}
          {circFade > 0 && <div style={{ position: "absolute", top: CY + 80, left: SZ_L_C, width: TXT_W, textAlign: "center" }}>
            <ChromaticAberration intensity={intC}>
              <div style={{ transform: `scale(${interpolate(intP, [0, 1], [2.2, 1])})`, opacity: interpolate(intP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }) * (shOn ? interpolate(frame, [TRIG, TRIG + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1) * circFade, filter: interpolate(intP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" }) > 0.1 ? `blur(${interpolate(intP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" })}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 64, fontWeight: 900, color: WHITE, textShadow: `0 0 60px ${ACC}50, 0 0 120px ${ACC}25` }}>NATUREL</span>
              </div>
            </ChromaticAberration>
          </div>}
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}><Bokeh f={fl} n={6} c={ACC} sd="bk4d11" /></div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S5 — "Ingénierie / naturelle" — LAYOUT: clean centered punchline
// ═════════════════════════════════════════════════════════════════════════════
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5S; if (fl < 0 || frame > S5E) return null;
  const c = cm(fl, "5e11"); const op = sp(fl, 0, FPS, CAM_SPRING); // FIX3
  const oB = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const typeP = interpolate(fl, [2, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const typeN = Math.floor(typeP * 11); // "Ingénierie" = 10 chars + 1
  const fondP = sp(fl, 8, FPS, SPRINGS.snappy); const fondO = interpolate(fondP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const fondY = interpolate(fondP, [0, 1], [20, 0]);
  const atO = interpolate(fl, [14, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #f5f2ed 0%, ${BG_E} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-c.wX}px, ${-(c.wY + interpolate(op, [0, 1], [-15, 0]))}px) rotate(${c.wR}deg) scale(${c.wZ * interpolate(op, [0, 1], [1.04, 1])})`, filter: oB > 0.1 ? `blur(${oB}px)` : undefined, transformOrigin: "540px 960px", opacity: cOp }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${c.wX * 0.15}px, ${c.wY * 0.15}px)`, filter: "blur(4px)" }}>
          <div style={{ position: "absolute", left: 340, top: 750, width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${ACC}08 0%, transparent 70%)` }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${c.wX * 0.3}px, ${c.wY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.08} />)}</svg>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${c.wX * 0.55}px, ${c.wY * 0.55}px)` }}><Dots f={fl} n={8} c={PRI} sp={0.15} sd="s5i11" /></div>

        {/* Z3 — clean centered text in safe zone (FIX1: matches transcription) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 840, left: SZ_L_C, width: TXT_W, textAlign: "center" }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: SUB }}>
              {"Ingénierie".slice(0, typeN)}
              {typeN < 10 && <span style={{ opacity: Math.sin(fl * 0.5) > 0 ? 0.8 : 0 }}>|</span>}
            </span>
            <div style={{ marginTop: 10, opacity: fondO, transform: `translateY(${fondY}px)` }}>
              <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: PRI }}>naturelle</span>
            </div>
          </div>
          <Swoosh x={280} y={940} w={520} fl={fl} d={10} />
          <div style={{ position: "absolute", top: 970, left: SZ_L_C, width: TXT_W, textAlign: "center", opacity: atO }}>
            <span style={{ fontFamily: playfair, fontSize: 28, fontStyle: "italic", color: SUB }}>—spider loop</span>
          </div>
        </div>

        <div style={{ position: "absolute", inset: 0, transform: `translate(${c.wX * -0.3}px, ${c.wY * -0.3}px)`, filter: "blur(3px)" }}><Bokeh f={fl} n={4} c={PRI} sd="bk5e11" /></div>
      </div>
      <LightLeak progress={llP} color={WHITE} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

export const GlassShatterIter11: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG} 0%, ${BG_E} 100%)` }}>
      <Scene1 frame={frame} /><Scene2 frame={frame} /><Scene3 frame={frame} />
      <Scene4 frame={frame} /><Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
