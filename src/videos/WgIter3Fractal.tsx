/**
 * WgIter3Fractal — "Fractales" (White Gallery template)
 * Iteration 3: Fractal patterns in nature, 2 scenes, 144 frames @ 24fps
 * Transcription: "Les fractales sont partout : poumons, brocolis, côtes.
 *   La nature optimise avec un seul pattern répété à l'infini."
 *
 * CUMULATIVE IMPROVEMENTS (iter1+iter2):
 * - AnimText for all secondary text (no SplitReveal visibility issues)
 * - Larger AI image prompts ("filling 80-85% of frame")
 * - Secondary object per scene (fern leaf S1, small romanesco S2)
 * - Starburst positioned to NOT overlap text accent first char
 * - Better vertical fill: lower decorations + secondary elements
 * - Layout A (Object-Dominant Top) for S1, Layout C (Diagonal Balance) for S2
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  staticFile,
  Img,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["400", "700", "900"], subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400", "700"], subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#0a0a0a";
const NAVY = "#1a1a5e";
const GOLD = "#c9a84c";
const GRID = "#c8c8c8";
const FPS = 24;
const DBL_SHADOW = "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}X`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}Y`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}R`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
const pxT = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px)`;
};

// ─── REUSABLE COMPONENTS ────────────────────────────────────────────────────
const SvgGrid: React.FC<{ x: number; y: number; w: number; h: number; op: number }> = ({ x, y, w, h, op }) => {
  const sp2 = 25, cols = Math.ceil(w / sp2), rows = Math.ceil(h / sp2);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line key={`h${i}`} x1={x} y1={y + i * sp2} x2={x + w} y2={y + i * sp2} stroke={GRID} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line key={`v${i}`} x1={x + i * sp2} y1={y} x2={x + i * sp2} y2={y + h} stroke={GRID} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: rows + 1 }, (_, r) =>
        Array.from({ length: cols + 1 }, (_, c2) => (
          <circle key={`d${r}_${c2}`} cx={x + c2 * sp2} cy={y + r * sp2} r={1.5} fill={GRID} opacity={op} />
        )),
      )}
    </svg>
  );
};

const LightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
    background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`,
  }} />
);

const DecArc: React.FC<{ frame: number; delay: number; d: string; x: number; y: number }> = ({ frame, delay, d, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <svg width={500} height={400} viewBox="0 0 500 400" style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={GRID} strokeWidth={2} strokeDasharray={`${p * 900}`} />
    </svg>
  );
};

const Star: React.FC<{ color: string; size: number; x: number; y: number }> = ({ color, size, x, y }) => {
  const oR = size / 2, iR = oR * 0.38;
  const pts = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? oR : iR;
    return `${oR + Math.cos(a) * r},${oR + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      <polygon points={pts} fill={color} />
    </svg>
  );
};

// AnimText — reliable spring text (learned from iter1)
const AnimText: React.FC<{
  text: string; delay: number; fontSize: number; fontWeight: number;
  fontFamily: string; color: string; fontStyle?: string; style?: React.CSSProperties;
}> = ({ text, delay, fontSize, fontWeight, fontFamily, color, fontStyle = "normal", style }) => {
  const frame = useCurrentFrame();
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const y2 = interpolate(p, [0, 1], [30, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const clip = interpolate(p, [0, 1], [100, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ transform: `translateY(${y2}px)`, opacity: op, clipPath: `inset(0 ${clip}% 0 0)`, ...style }}>
      <span style={{ fontFamily, fontSize, fontWeight, color, fontStyle: fontStyle as "normal" | "italic", display: "block", lineHeight: 1.2 }}>{text}</span>
    </div>
  );
};

const LowerDeco: React.FC<{ frame: number; delay: number; color: string; x: number; y: number }> = ({ frame, delay, color, x, y }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 320, opacity: p }}>
      <div style={{ width: `${p * 100}%`, height: 2, backgroundColor: color, opacity: 0.4 }} />
      <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: color, opacity: i <= Math.ceil(p * 4) ? 0.4 : 0.12 }} />
        ))}
      </div>
    </div>
  );
};

const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 280], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <circle cx={540} cy={880} r={r} fill="none" stroke={GRID} strokeWidth={3} opacity={0.3} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "FRACTALE, partout" (0-72) — LAYOUT A: Object-Dominant Top
//  Hero romanesco top area, text lower-left, starburst left (no text overlap)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const E = 72;
  const fl = frame;
  if (fl < 0 || fl > E + 6) return null;

  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.08, 1]);
  const oX = interpolate(opn, [0, 1], [-30, 0]);

  const xP = interpolate(fl, [E - 12, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const cam = useCam(frame, "c1");

  // Hero romanesco — scale-rotate entrance
  const heroP = sp(fl, 2, FPS, SPRINGS.elastic);
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1]);
  const heroRot = interpolate(heroP, [0, 1], [-15, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.11) * 5;

  // Secondary fern leaf — enters later, top-left corner
  const fernP = sp(fl, 14, FPS, SPRINGS.gentle);
  const fernY = interpolate(fernP, [0, 1], [-200, 0]);
  const fernOp = interpolate(fernP, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" });
  const fernSway = Math.sin(fl * 0.08) * 1.5;

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "FRACTALE"
  const accentChroma = interpolate(sp(fl, 6, FPS, { stiffness: 220, damping: 13, mass: 1.1 }), [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`, opacity: xOp,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="NATURE" f={fl} s="g1" fs={300} x={-40} y={120} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={130} y={150} w={780} h={750} op={gridOp} />
        <LightBeam angle={128} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Star (left, gold, NOT overlapping text area) + Hero romanesco (upper-right) + Fern (top-left) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Star color={GOLD} size={800} x={-320} y={700} />
        <DecArc frame={fl} delay={8} d="M0,100 Q250,0 500,200 Q450,350 300,380" x={450} y={550} />

        {/* Hero romanesco — upper area (Layout A: y=200-700) */}
        <div style={{
          position: "absolute", left: 360, top: 200,
          transform: `scale(${heroScale}) rotate(${heroRot}deg) translateY(${heroFloat}px)`,
          opacity: heroOp, filter: DBL_SHADOW, transformOrigin: "center center",
        }}>
          <Img src={staticFile("generated/romanesco-broccoli.png")} width={580} height={580} style={{ objectFit: "contain" }} />
        </div>

        {/* Secondary fern leaf — top-left corner, 200px */}
        <div style={{
          position: "absolute", left: 60, top: 100,
          transform: `translateY(${fernY}px) rotate(${fernSway}deg)`,
          opacity: fernOp, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))",
        }}>
          <Img src={staticFile("generated/fern-leaf-small.png")} width={220} height={220} style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text lower-left (Layout A: y=1000-1400) — WELL BELOW starburst */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="partout" delay={2} fontSize={58} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 180, top: 1000 }} />

        <div style={{ position: "absolute", left: 180, top: 1080 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger text="FRACTALE" delay={6} charGap={2} fontSize={130} fontWeight={900}
              fontFamily={playfair} color={NAVY} from="bottom" springConfig={SPRINGS.elastic}
              style={{ textShadow: `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25`, letterSpacing: "-1px" }} />
          </ChromaticAberration>
        </div>

        <AnimText text="un seul pattern" delay={14} fontSize={76} fontWeight={700} fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 200, top: 1240 }} />

        <LowerDeco frame={fl} delay={20} color={NAVY} x={180} y={1520} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "INFINI" (68-144) — LAYOUT C: Diagonal Balance
//  Hero nautilus top-right, text center-left, starburst bottom-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const opn = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(opn, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(opn, [0, 1], [1.06, 1]);
  const oX = interpolate(opn, [0, 1], [25, 0]);

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const cam = useCam(frame, "c2");

  // Hero nautilus — slide from right
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroX2 = interpolate(heroP, [0, 1], [600, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.105) * 5;

  // Secondary small romanesco bottom-right
  const secP = sp(fl, 16, FPS, SPRINGS.gentle);
  const secY = interpolate(secP, [0, 1], [100, 0]);
  const secOp = interpolate(secP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Accent "INFINI"
  const accentP = sp(fl, 10, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [12, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="∞" f={fl} s="g2" fs={400} x={200} y={250} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgGrid x={180} y={250} w={720} h={700} op={gridOp} />
        <LightBeam angle={140} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Star (bottom-left, dark) + Hero nautilus (top-right) + Secondary romanesco */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {/* Dark starburst bottom-left — away from text area */}
        <Star color={TX} size={780} x={-300} y={1050} />
        <DecArc frame={fl} delay={8} d="M500,300 Q300,50 100,200 Q30,300 80,380" x={100} y={500} />

        {/* Hero nautilus — top-right (Layout C) */}
        <div style={{
          position: "absolute", left: 450, top: 220,
          transform: `translateX(${heroX2}px) translateY(${heroFloat}px)`,
          opacity: heroOp, filter: DBL_SHADOW,
        }}>
          <Img src={staticFile("generated/nautilus-shell.png")} width={560} height={560} style={{ objectFit: "contain" }} />
        </div>

        {/* Secondary small romanesco — bottom-right, 180px */}
        <div style={{
          position: "absolute", left: 760, top: 1350,
          transform: `translateY(${secY}px)`, opacity: secOp,
          filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.1))",
        }}>
          <Img src={staticFile("generated/romanesco-broccoli.png")} width={200} height={200} style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text center-left (Layout C: y=800-1100) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <AnimText text="la nature répète" delay={4} fontSize={56} fontWeight={400} fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 180, top: 820 }} />

        <div style={{ position: "absolute", left: 180, top: 910 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              transform: `scale(${accentScale})`, opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "left center",
            }}>
              <span style={{
                fontFamily: playfair, fontSize: 140, fontWeight: 900,
                color: colorFlash < 1 ? TX : GOLD,
                textShadow: colorFlash >= 1 ? `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25` : "none",
                letterSpacing: -1,
              }}>
                INFINI
              </span>
            </div>
          </ChromaticAberration>
        </div>

        <LowerDeco frame={fl} delay={18} color={GOLD} x={180} y={1100} />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const WgIter3Fractal: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
        <ThreadRing frame={frame} />
      </div>
      <LightLeak progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
      <LightLeak progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color="rgba(255,255,255,0.9)" />
      <ScanLineFlash progress={interpolate(frame, [66, 72], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.012} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
