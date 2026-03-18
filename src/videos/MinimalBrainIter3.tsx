/**
 * MinimalBrainIter3 — 30-minute meetings lose 50% attention
 * Design: minimal-brain | Iteration 3/5
 * Transcript: « Un meeting de plus de 30 minutes perd 50% de l'attention
 * des participants. Coupe. Tranche. Va à l'essentiel. »
 *
 * ALL ITER1+ITER2 FIXES:
 * - Ghost #d5d5d5, x≥0 (no truncation)
 * - NO SplitReveal, manual stagger
 * - contentOp ramp 2 frames (not 4) to fix dead white frames
 * - Lower-third filler always
 * - Dot-grid strokeWidth 0.8, opacity 0.25, dots r=2
 * - Image maskImage radial fade to hide opaque edges
 *
 * Layout: S1=text-first, S2=split(hero-left/text-right), S3=hero-peek-top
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
import { CharStagger } from "../lib/toolkit";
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
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const W = 1080;
const H = 1920;

// ─── DOT GRID (iter2 fix: strokeWidth 0.8, opacity 0.25, dots r=2) ─────
const DotGrid: React.FC<{ op?: number }> = ({ op = 0.25 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: op, pointerEvents: "none" }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke={DECO} strokeWidth={0.8} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={DECO} strokeWidth={0.8} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={2} fill={DECO} />
      ))
    )}
  </svg>
);

const SwooshCurve: React.FC<{ side: "left" | "right" }> = ({ side }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <linearGradient id={`sw3-${side}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e0e0e0" />
        <stop offset="100%" stopColor="#d0d0d0" stopOpacity={0.3} />
      </linearGradient>
    </defs>
    <path
      d={side === "left" ? "M 0 200 C 80 400, 180 1000, 60 1700" : "M 1080 200 C 1000 400, 900 1000, 1020 1700"}
      stroke={`url(#sw3-${side})`} strokeWidth={200} fill="none" opacity={0.45}
    />
  </svg>
);

const AccentCircle: React.FC<{ x: number; y: number; size: number; frame: number }> = ({ x, y, size, frame }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{
    position: "absolute", left: x - size / 2, top: y - size / 2,
    transform: `rotate(${frame * 0.5}deg)`, pointerEvents: "none",
  }}>
    <circle cx={100} cy={100} r={90} fill={`${ACCENT}18`} stroke={DECO} strokeWidth={1.5} strokeDasharray="12 8" />
  </svg>
);

const ZigzagDecor: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <svg width={40} height={40} viewBox="0 0 40 40"
    style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <polyline points="0,10 10,0 20,10 30,0 40,10" stroke={ZIGZAG} strokeWidth={2} fill="none" />
    <polyline points="0,30 10,20 20,30 30,20 40,30" stroke={ZIGZAG} strokeWidth={2} fill="none" />
  </svg>
);

const LowerFiller: React.FC<{ label: string; y?: number }> = ({ label, y = 1500 }) => (
  <>
    <div style={{ position: "absolute", top: y, left: 200, right: 200, height: 1, backgroundColor: DECO, opacity: 0.5 }} />
    <div style={{ position: "absolute", top: y + 30, left: 0, right: 0, textAlign: "center", opacity: 0.4 }}>
      <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 700, color: TX, letterSpacing: 3 }}>{label}</span>
    </div>
  </>
);

// Image wrapper with radial mask (iter2 fix: hide opaque edges)
const MaskedImage: React.FC<{
  children: React.ReactNode;
  left: number; top: number;
  maskDir?: string;
}> = ({ children, left, top, maskDir }) => (
  <div style={{
    position: "absolute", left, top,
    maskImage: maskDir || "radial-gradient(ellipse at center, black 65%, transparent 95%)",
    WebkitMaskImage: maskDir || "radial-gradient(ellipse at center, black 65%, transparent 95%)",
    borderRadius: 12,
  }}>
    {children}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — TEXT-FIRST: "30 MIN" big title → hourglass slides in
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 82;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb3c1x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb3c1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb3c1r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 350; const eY = eP * -150; const eS = 1 + eP * 0.15; const eRot = eP * 2; const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // FIX iter2: contentOp ramp 2 frames (not 4)
  const contentOp = interpolate(fl, [1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "30 MIN" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Setup text
  const setupP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Support
  const supP = sp(fl, 16, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const supY = interpolate(supP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="temps" f={fl} s="mb3g1" fs={140} x={40} y={300} r={-2} c={TX_GHOST} fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 500, width: 500, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT}08 0%, transparent 70%)` }} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
          <ZigzagDecor x={50} y={120} />
        </div>
        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={DECO} sp={0.2} sd="mb3d1" />
          <MaskedImage left={500} top={400}>
            <AnimatedImage src="generated/hourglass-attention.png" width={500} height={650}
              entrance="arc-entrance" delay={START + 4} exitFrame={END - 5}
              float seed="mb3h1" shadow springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }} />
          </MaskedImage>
          <div style={{ opacity: interpolate(sp(fl, 6, fps, { stiffness: 80, damping: 16, mass: 1 }), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <AccentCircle x={750} y={720} size={380} frame={fl} />
          </div>
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 250, left: 100, right: 100, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TX }}>un meeting de plus de</span>
          </div>
          <div style={{ position: "absolute", top: 320, left: 80, right: 80, textAlign: "left" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 96, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow }}>30 MIN</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 460, left: 100, right: 100, opacity: supOp, transform: `translateY(${supY}px)` }}>
            <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 32, fontWeight: 700, color: TX }}>perd l'attention</span>
          </div>
          <LowerFiller label="PRODUCTIVITÉ" y={1450} />
        </div>
        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb3bk1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — SPLIT: hero left + bullets right
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 78;
  const END = 162;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb3c2x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb3c2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb3c2r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -350; const eY = eP * 200; const eS = 1 + eP * 0.15; const eRot = eP * -2; const eB = eP * 20;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bullets = ["Coupe", "Tranche", "Essentiel"];
  const catP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 1 });
  const catOp = interpolate(catP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="focus" f={fl} s="mb3g2" fs={130} x={40} y={200} r={-3} c={TX_GHOST} fontFamily={inter} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <DotGrid op={0.25} />
          <SwooshCurve side="left" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={DECO} sp={0.2} sd="mb3d2" />
          <MaskedImage left={40} top={250} maskDir="linear-gradient(to left, black 80%, transparent 100%)">
            <AnimatedImage src="generated/hourglass-attention.png" width={500} height={700}
              entrance="parallax-rise" delay={START + 2} exitFrame={END - 5}
              float seed="mb3h2" shadow springConfig={{ stiffness: 180, damping: 16, mass: 0.7 }} />
          </MaskedImage>
          <div style={{ opacity: interpolate(sp(fl, 4, fps, { stiffness: 80, damping: 16, mass: 1 }), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <AccentCircle x={290} y={580} size={350} frame={fl} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 350, left: 560, opacity: catOp }}>
            <span style={{ fontFamily: inter, fontSize: 28, fontWeight: 700, color: ACCENT, letterSpacing: 2 }}>attention</span>
          </div>
          {bullets.map((text, i) => {
            const bDelay = 6 + i * 7;
            const bP = sp(fl, bDelay, fps, { stiffness: 200, damping: 18, mass: 0.6 });
            const bOp = interpolate(bP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{
                position: "absolute", top: 420 + i * 65, left: 560,
                display: "flex", alignItems: "center", gap: 16,
                opacity: bOp, transform: `translateY(${bY}px)`,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
                <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 44, fontWeight: 700, color: TX }}>{text}</span>
              </div>
            );
          })}
          <div style={{ position: "absolute", top: 700, left: 500, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 72, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow }}>50%</span>
              </div>
            </ChromaticAberration>
          </div>
          <LowerFiller label="GESTION DU TEMPS" y={1450} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={DECO} sd="mb3bk2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — HERO-PEEK-TOP: hourglass peeks from top, text center-bottom
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 158;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("mb3c3x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb3c3y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb3c3r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.06; const eB = eP * 6;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + skX;
  const camY = wY + fl * 0.2 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const setupP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  const supP = sp(fl, 16, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="essentiel" f={fl} s="mb3g3" fs={120} x={20} y={400} r={-2} c={TX_GHOST} fontFamily={inter} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
            {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89} stroke={TX} strokeWidth={0.5} opacity={0.03} />)}
          </svg>
          <ZigzagDecor x={950} y={1700} rot={180} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={10} c={DECO} sp={0.2} sd="mb3d3" />
          {/* Hero hourglass peeking from top */}
          <MaskedImage left={240} top={-200} maskDir="linear-gradient(to top, black 70%, transparent 100%)">
            <AnimatedImage src="generated/hourglass-attention.png" width={600} height={780}
              entrance="slide-up" delay={START + 0} exitFrame={END - 4}
              float={false} seed="mb3h3" shadow springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }} />
          </MaskedImage>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 700, left: 100, right: 100, textAlign: "center", opacity: setupOp }}>
            <span style={{ fontFamily: playfair, fontStyle: "italic", fontSize: 48, fontWeight: 700, color: TX }}>va à</span>
          </div>
          <div style={{ position: "absolute", top: 800, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 84, fontWeight: 900, color: cFlash < 1 ? "#ffffff" : ACCENT, textShadow: acGlow, lineHeight: 1.1 }}>
                  L'ESSENTIEL
                </span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 940, left: 100, right: 100, textAlign: "center", opacity: supOp }}>
            <span style={{ fontFamily: inter, fontSize: 24, fontWeight: 400, color: TX }}>pas de réunion inutile.</span>
          </div>
          <LowerFiller label="EFFICACITÉ" y={1300} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={DECO} sd="mb3bk3" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

export const MinimalBrainIter3: React.FC = () => {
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
