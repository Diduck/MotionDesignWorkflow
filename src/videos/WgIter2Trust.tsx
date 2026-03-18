/**
 * WgIter2Trust — "Confiance" (White Gallery template)
 * Iteration 2: Trust/patience theme, 2 scenes, 144 frames @ 24fps
 * Transcription: "Le marché de l'attention est saturé. La seule monnaie
 *   qui reste, c'est la confiance. Et elle se construit lentement."
 *
 * ITER-1 LEARNINGS APPLIED:
 * - Use direct spring-animated text for secondary lines (not just SplitReveal)
 * - Verify all text blocks are visible — add opacity debug if needed
 * - Larger image containers + objectFit cover for better AI image rendering
 * - Add secondary decorative element per scene to fill vertical gaps
 *
 * Layout variation:
 * - S1: Layout B (Text-Centered) — text center, hero bottom-right cropped
 * - S2: Layout E (Asymmetric Wrap) — hero left, text wraps right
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
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: playfair } = loadPlayfair("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#0a0a0a";
const NAVY = "#1a1a5e";
const GOLD = "#c9a84c";
const GRID_COLOR = "#c8c8c8";
const FPS = 24;

const DOUBLE_SHADOW =
  "drop-shadow(0 5px 25px rgba(0,0,0,0.2)) drop-shadow(0 10px 60px rgba(0,0,0,0.08))";

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px)`;
};

// ─── SVG LINE GRID WITH INTERSECTION DOTS ───────────────────────────────────
const SvgLineGridDots: React.FC<{
  x: number; y: number; w: number; h: number; opacity: number;
}> = ({ x, y, w, h, opacity: op }) => {
  const spacing = 25;
  const cols = Math.ceil(w / spacing);
  const rows = Math.ceil(h / spacing);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line key={`h${i}`} x1={x} y1={y + i * spacing} x2={x + w} y2={y + i * spacing}
          stroke={GRID_COLOR} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line key={`v${i}`} x1={x + i * spacing} y1={y} x2={x + i * spacing} y2={y + h}
          stroke={GRID_COLOR} strokeWidth={1} opacity={op} />
      ))}
      {Array.from({ length: rows + 1 }, (_, r) =>
        Array.from({ length: cols + 1 }, (_, c) => (
          <circle key={`d${r}_${c}`} cx={x + c * spacing} cy={y + r * spacing}
            r={1.5} fill={GRID_COLOR} opacity={op} />
        )),
      )}
    </svg>
  );
};

// ─── DIAGONAL LIGHT BEAM ────────────────────────────────────────────────────
const DiagonalLightBeam: React.FC<{ angle?: number }> = ({ angle = 135 }) => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none",
    background: `linear-gradient(${angle}deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`,
  }} />
);

// ─── DECORATIVE ARC ─────────────────────────────────────────────────────────
const DecorativeArc: React.FC<{
  frame: number; delay: number; d: string; x: number; y: number;
}> = ({ frame, delay, d, x, y }) => {
  const p = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={500} height={400} viewBox="0 0 500 400"
      style={{ position: "absolute", left: x, top: y, opacity: 0.6 * p, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={GRID_COLOR} strokeWidth={2} strokeDasharray={`${p * 900}`} />
    </svg>
  );
};

// ─── STARBURST ──────────────────────────────────────────────────────────────
const Starburst: React.FC<{
  color: string; size: number; x: number; y: number;
}> = ({ color, size, x, y }) => {
  const outerR = size / 2;
  const innerR = outerR * 0.38;
  const pts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${outerR + Math.cos(a) * r},${outerR + Math.sin(a) * r}`);
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}
      style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
};

// ─── ANIMATED TEXT LINE (direct spring — more reliable than SplitReveal) ────
const AnimText: React.FC<{
  text: string;
  delay: number;
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  color: string;
  fontStyle?: string;
  letterSpacing?: number;
  style?: React.CSSProperties;
}> = ({ text, delay, fontSize, fontWeight, fontFamily, color, fontStyle = "normal", letterSpacing = 0, style }) => {
  const frame = useCurrentFrame();
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const y = interpolate(p, [0, 1], [30, 0]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const clipReveal = interpolate(p, [0, 1], [100, 0], { extrapolateRight: "clamp" });

  return (
    <div style={{
      transform: `translateY(${y}px)`,
      opacity: op,
      clipPath: `inset(0 ${clipReveal}% 0 0)`,
      ...style,
    }}>
      <span style={{
        fontFamily, fontSize, fontWeight, color,
        fontStyle: fontStyle as "normal" | "italic",
        letterSpacing, display: "block", lineHeight: 1.2,
      }}>
        {text}
      </span>
    </div>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{
  frame: number; delay: number; color: string; x: number; y: number;
}> = ({ frame, delay, color, x, y }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, opacity: p }}>
      <div style={{ width: `${p * 100}%`, height: 2, backgroundColor: color, opacity: 0.4 }} />
      <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%",
            backgroundColor: color, opacity: i <= Math.ceil(p * 4) ? 0.4 : 0.12,
          }} />
        ))}
      </div>
    </div>
  );
};

// ─── THREAD RING ────────────────────────────────────────────────────────────
const ThreadRing: React.FC<{ frame: number }> = ({ frame }) => {
  const r = interpolate(frame, [0, 144], [0, 280], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <circle cx={540} cy={900} r={r} fill="none" stroke={GRID_COLOR} strokeWidth={3} opacity={0.3} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "CONFIANCE, seule monnaie" (0-72) — LAYOUT B: Text-Centered
//  Text: CENTER frame y=550-900, hero: bottom-right cropped
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0;
  const E = 72;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [30, 0]);

  // Exit
  const xP = interpolate(fl, [E - S - 12, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);
  const xOp = interpolate(xP, [0, 0.8, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });

  // Shake on CONFIANCE
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const cam = useCamera(frame, "c1");

  // Hero hourglass — slide from bottom-right
  const heroP = sp(fl, 4, FPS, SPRINGS.heavy);
  const heroY = interpolate(heroP, [0, 1], [500, 0]);
  const heroX = interpolate(heroP, [0, 1], [200, 0]);
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.114) * 5;

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent CONFIANCE
  const accentChroma = interpolate(
    sp(fl, 8, FPS, { stiffness: 220, damping: 13, mass: 1.1 }),
    [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0],
    { extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      opacity: xOp,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="TRUST" f={fl} s="g1" fs={300} x={-60} y={200} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + Light + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={120} y={80} w={800} h={720} opacity={gridOp} />
        <DiagonalLightBeam angle={130} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt1" />
      </div>

      {/* Z2 — Starburst (top-right, gold) + Arc + Hero hourglass (bottom-right) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Starburst color={GOLD} size={800} x={640} y={-280} />
        <DecorativeArc frame={fl} delay={6} d="M100,350 Q250,100 480,200 Q500,350 400,380" x={400} y={600} />

        {/* Hero hourglass — bottom-right, partially cropped (Layout B) */}
        <div style={{
          position: "absolute", left: 480, top: 1100,
          transform: `translate(${heroX}px, ${heroY + heroFloat}px)`,
          opacity: heroOp, filter: DOUBLE_SHADOW,
        }}>
          <Img src={staticFile("generated/hourglass-trust.png")} width={600} height={600}
            style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text CENTER of frame (Layout B: y=550-900) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "l'attention" — connector italic */}
        <AnimText text="l'attention" delay={2} fontSize={60} fontWeight={400}
          fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 180, top: 560 }} />

        {/* "CONFIANCE" — hero accent, GOLD, CharStagger */}
        <div style={{ position: "absolute", left: 180, top: 640 }}>
          <ChromaticAberration intensity={accentChroma}>
            <CharStagger
              text="CONFIANCE"
              delay={8}
              charGap={2}
              fontSize={130}
              fontWeight={900}
              fontFamily={playfair}
              color={GOLD}
              from="bottom"
              springConfig={SPRINGS.elastic}
              style={{ textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`, letterSpacing: "-1px" }}
            />
          </ChromaticAberration>
        </div>

        {/* "seule monnaie" — secondary italic */}
        <AnimText text="seule monnaie" delay={14} fontSize={78} fontWeight={700}
          fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 200, top: 800 }} />

        <LowerDeco frame={fl} delay={20} color={GOLD} x={180} y={1500} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "se construit LENTEMENT" (68-144) — LAYOUT E: Asymmetric Wrap
//  Hero: left side, text wraps right
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 68;
  const E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const openCfg = { stiffness: 120, damping: 18, mass: 0.8 };
  const op = sp(fl, 0, FPS, openCfg);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);
  const oX = interpolate(op, [0, 1], [-25, 0]);

  // Shake on LENTEMENT
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const cam = useCamera(frame, "c2");

  // Hero coins — slide from left
  const heroP = sp(fl, 3, FPS, SPRINGS.heavy);
  const heroX = interpolate(heroP, [0, 1], [-500, 0]);
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.105) * 5;

  const gridOp = interpolate(fl, [0, 18], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Accent LENTEMENT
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
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SLOW" f={fl} s="g2" fs={260} x={50} y={300} c="rgba(10,10,10,0.03)" fontFamily={playfair} />
      </div>

      {/* Z1 — Grid + Light + Dots */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SvgLineGridDots x={150} y={200} w={750} h={750} opacity={gridOp} />
        <DiagonalLightBeam angle={145} />
        <Dots f={fl} n={10} c="rgba(10,10,10,0.06)" sd="dt2" />
      </div>

      {/* Z2 — Starburst (left, navy) + Arc + Hero coins (left side) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Starburst color={NAVY} size={780} x={-350} y={500} />
        <DecorativeArc frame={fl} delay={8} d="M0,100 Q200,0 400,150 Q480,250 450,380" x={80} y={350} />

        {/* Hero coins — left side (Layout E) */}
        <div style={{
          position: "absolute", left: 60, top: 380,
          transform: `translateX(${heroX}px) translateY(${heroFloat}px)`,
          opacity: heroOp, filter: DOUBLE_SHADOW,
        }}>
          <Img src={staticFile("generated/coin-stack.png")} width={480} height={480}
            style={{ objectFit: "contain" }} />
        </div>
      </div>

      {/* Z3 — Text wraps right of object (Layout E: y=500-900) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "se construit" — connector italic */}
        <AnimText text="se construit" delay={4} fontSize={58} fontWeight={400}
          fontFamily={playfairIt} color={TX} fontStyle="italic"
          style={{ position: "absolute", left: 520, top: 520 }} />

        {/* "LENTEMENT" — hero accent, NAVY, scale-explode */}
        <div style={{ position: "absolute", left: 180, top: 700 }}>
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              transform: `scale(${accentScale})`,
              opacity: accentOp,
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              transformOrigin: "left center",
            }}>
              <span style={{
                fontFamily: playfair, fontSize: 120, fontWeight: 900,
                color: colorFlash < 1 ? TX : NAVY,
                textShadow: colorFlash >= 1 ? `0 0 60px ${NAVY}50, 0 0 120px ${NAVY}25` : "none",
                letterSpacing: -1,
              }}>
                LENTEMENT
              </span>
            </div>
          </ChromaticAberration>
        </div>

        <LowerDeco frame={fl} delay={18} color={NAVY} x={520} y={850} />
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(10,10,10,0.04)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const WgIter2Trust: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />

      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
        <ThreadRing frame={frame} />
      </div>

      {/* Effects — MINIMAL per white-gallery */}
      <LightLeak
        progress={interpolate(frame, [0, 9, 18], [0, 0.2, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,255,255,0.9)"
      />
      <LightLeak
        progress={interpolate(frame, [68, 77, 86], [0, 0.2, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
        color="rgba(255,255,255,0.9)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [66, 72], [0, 0.25], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.012} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={3} color="rgba(0,0,0,0.06)" />
    </AbsoluteFill>
  );
};
