/**
 * MinimalBrainIter8 — "Le storytelling active cinq zones du cerveau"
 * Design: minimal-brain | Iteration 8/10
 *
 * ALL FIXES (same as iter6):
 * - Opacity fade exit: exitOp = interpolate(frame, [END-3, END], [1, 0])
 * - NO camera exit (eP/eX/eY/eB removed)
 * - 10% margins: left/right ≥ 108px, top/bottom ≥ 192px
 * - Ghost #d5d5d5, x ≥ 120
 * - Manual stagger (no SplitReveal)
 * - maskImage radial on AI images
 * - Dot-grid 0.25/0.8/r2
 * - S_new START = S_old END - 4
 * - contentOp ramp [0, 2]
 *
 * Layout: S1=stat "5 ZONES" + CounterRoll hero center, S2=split hero-left + bullets, S3=hero-peek-top
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/design";
import { CounterRoll } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

const BG = "#f5f5f5";
const TX = "#1a1a1a";
const TX_GHOST = "#d5d5d5";
const ACCENT = "#d4382c";
const DECO = "#c8c8c8";
const ZIGZAG = "#2a2a2a";
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const W = 1080; const H = 1920;
const ML = 108; const MR = 108; const MT = 192; const MB = 192;

const DotGrid: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25, pointerEvents: "none" }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke={DECO} strokeWidth={0.8} />)}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={DECO} strokeWidth={0.8} />)}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) => Array.from({ length: Math.ceil(W / 40) }, (_, c) => <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={2} fill={DECO} />))}
  </svg>
);

const SwooshCurve: React.FC<{ side: "left" | "right" }> = ({ side }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs><linearGradient id={`sw8-${side}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e0e0e0" /><stop offset="100%" stopColor="#d0d0d0" stopOpacity={0.3} /></linearGradient></defs>
    <path d={side === "left" ? "M 0 200 C 80 400, 180 1000, 60 1700" : "M 1080 200 C 1000 400, 900 1000, 1020 1700"} stroke={`url(#sw8-${side})`} strokeWidth={200} fill="none" opacity={0.45} />
  </svg>
);

const AccentCircle: React.FC<{ x: number; y: number; size: number; frame: number }> = ({ x, y, size, frame }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `rotate(${frame * 0.5}deg)`, pointerEvents: "none" }}>
    <circle cx={100} cy={100} r={90} fill={`${ACCENT}18`} stroke={DECO} strokeWidth={1.5} strokeDasharray="12 8" />
  </svg>
);

const ZigzagDecor: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <polyline points="0,10 10,0 20,10 30,0 40,10" stroke={ZIGZAG} strokeWidth={2} fill="none" />
    <polyline points="0,30 10,20 20,30 30,20 40,30" stroke={ZIGZAG} strokeWidth={2} fill="none" />
  </svg>
);

const LowerFiller: React.FC<{ label: string; y?: number }> = ({ label, y = H - MB - 200 }) => (
  <>
    <div style={{ position: "absolute", top: y, left: 200, right: 200, height: 1, backgroundColor: DECO, opacity: 0.5 }} />
    <div style={{ position: "absolute", top: y + 30, left: 0, right: 0, textAlign: "center", opacity: 0.4 }}>
      <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 700, color: TX, letterSpacing: 3 }}>{label}</span>
    </div>
  </>
);

const MaskedImg: React.FC<{ children: React.ReactNode; left: number; top: number; mask?: string }> = ({ children, left, top, mask }) => (
  <div style={{ position: "absolute", left, top, borderRadius: 12, maskImage: mask || "radial-gradient(ellipse at center, black 65%, transparent 95%)", WebkitMaskImage: mask || "radial-gradient(ellipse at center, black 65%, transparent 95%)" }}>{children}</div>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — STAT: "5 ZONES" + CounterRoll + hero center
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 84;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb8c1x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb8c1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb8c1r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitOp = interpolate(frame, [END - 3, END], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.3 + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale;
  const camB = openBlur;

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finalOp = contentOp * exitOp;

  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const setupP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: finalOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="histoire" f={fl} s="mb8g1" fs={120} x={120} y={280} r={-2} c={TX_GHOST} fontFamily={inter} />
          <div style={{ position: "absolute", left: 280, top: 480, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT}08 0%, transparent 70%)` }} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
          <ZigzagDecor x={W - 90} y={MT - 60} />
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={DECO} sp={0.2} sd="mb8d1" />
          <MaskedImg left={170} top={380}>
            <AnimatedImage src="generated/hourglass-attention.png" width={740} height={740}
              entrance="scale-rotate" delay={START + 3} exitFrame={END - 5}
              float seed="mb8h1" shadow springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }} />
          </MaskedImg>
          <div style={{ opacity: interpolate(sp(fl, 6, fps, { stiffness: 80, damping: 16, mass: 1 }), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <AccentCircle x={540} y={750} size={400} frame={fl} />
          </div>
        </div>
        {/* Z3 — 10% margins */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: MT, left: ML, right: MR, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TX }}>le storytelling active</span>
          </div>
          <div style={{ position: "absolute", top: MT + 60, left: ML, right: MR, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 96, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow }}>5 ZONES</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 1060, left: ML, right: MR, textAlign: "center", opacity: supOp }}>
            <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 32, fontWeight: 700, color: TX }}>simultanément dans ton cerveau</span>
          </div>
          <LowerFiller label="NEUROSCIENCES NARRATIVE" />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb8bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" /><Grain opacity={0.02} /><Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — SPLIT HERO-LEFT + BULLETS: accent "HISTOIRE"
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 80; // END_S1 - 4
  const END = 164;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb8c2x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb8c2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb8c2r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitOp = interpolate(frame, [END - 3, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + skY;
  const camR = wR + openRot; const camZ = wZ * openScale; const camB = openBlur;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finalOp = contentOp * exitOp;

  const catP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 1 });
  const catOp = interpolate(catP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const bullets = ["Émotion", "Mémoire", "Empathie"];

  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px", opacity: finalOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="récit" f={fl} s="mb8g2" fs={130} x={120} y={200} r={-3} c={TX_GHOST} fontFamily={inter} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <DotGrid /><SwooshCurve side="left" />
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={DECO} sp={0.2} sd="mb8d2" />
          <MaskedImg left={40} top={300} mask="linear-gradient(to left, black 80%, transparent 100%)">
            <AnimatedImage src="generated/hourglass-attention.png" width={480} height={480} entrance="mask-horizontal" delay={START + 2} exitFrame={END - 5} float seed="mb8h2" shadow springConfig={{ stiffness: 180, damping: 16, mass: 0.7 }} />
          </MaskedImg>
          <div style={{ opacity: interpolate(sp(fl, 4, fps, { stiffness: 80, damping: 16, mass: 1 }), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <AccentCircle x={280} y={540} size={320} frame={fl} />
          </div>
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 380, left: 560, opacity: catOp }}>
            <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: ACCENT, letterSpacing: 2 }}>synchronisation</span>
          </div>
          {bullets.map((text, i) => {
            const bP = sp(fl, 6 + i * 7, fps, { stiffness: 200, damping: 18, mass: 0.6 });
            const bOp = interpolate(bP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{ position: "absolute", top: 450 + i * 65, left: 560, display: "flex", alignItems: "center", gap: 16, opacity: bOp, transform: `translateY(${bY}px)` }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
                <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 44, fontWeight: 700, color: TX }}>{text}</span>
              </div>
            );
          })}
          <div style={{ position: "absolute", top: 750, left: ML, right: MR, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 72, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow }}>HISTOIRE</span>
              </div>
            </ChromaticAberration>
          </div>
          <LowerFiller label="NEURAL COUPLING" />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={DECO} sd="mb8bk2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" /><Grain opacity={0.02} /><Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — HERO-PEEK-TOP: accent "RETIENNE"
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 160; // END_S2 - 4
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb8c3x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb8c3y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb8c3r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;
  const camX = wX + fl * 0.3 + skX; const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot; const camZ = wZ * openScale; const camB = openBlur;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finalOp = contentOp * exitOp;

  const setupP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";
  const supP = sp(fl, 14, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`, filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px", opacity: finalOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="mémoriser" f={fl} s="mb8g3" fs={130} x={120} y={350} r={-2} c={TX_GHOST} fontFamily={inter} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
          <ZigzagDecor x={50} y={H - MB} rot={180} />
        </div>
        {/* Z2 — hero peek from top */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={10} c={DECO} sp={0.2} sd="mb8d3" />
          <div style={{ position: "absolute", left: 100, top: 100, opacity: 0.18, maskImage: "linear-gradient(to bottom, black 40%, transparent 85%)", WebkitMaskImage: "linear-gradient(to bottom, black 40%, transparent 85%)" }}>
            <AnimatedImage src="generated/hourglass-attention.png" width={880} height={600}
              entrance="fade-float" delay={START + 0} exitFrame={END - 4} float={false}
              seed="mb8h3" restOpacity={0.18} springConfig={{ stiffness: 100, damping: 20, mass: 1 }} />
          </div>
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 500, left: ML, right: MR, textAlign: "center", opacity: setupOp }}>
            <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 44, fontWeight: 700, color: TX }}>pour que ton audience</span>
          </div>
          <div style={{ position: "absolute", top: 600, left: ML, right: MR, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 88, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow, lineHeight: 1.1 }}>
                  RETIENNE
                </span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 750, left: ML, right: MR, textAlign: "center", opacity: supOp }}>
            <span style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TX }}>raconte une histoire.</span>
          </div>
          <LowerFiller label="MÉMORISATION NARRATIVE" y={1200} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb8bk3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} /><ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" /><Grain opacity={0.02} /><Vignette i={0.08} />
    </AbsoluteFill>
  );
};

export const MinimalBrainIter8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
