/**
 * PrIter5Crypto — Stop Trading Time for Money (Pitch-Reel template)
 * Iteration 5: Applies iter4 VARIETY rules:
 * - Scene 1: DARK + single-word layout (280px "STOP") + scale-in animation + single massive blob
 * - Scene 2: LIGHT + dashed-container layout + left-slide animation + reverse diagonal blobs
 * - Scene 3: LIGHT + split-two layout + reveal-cascade animation + scattered small blobs
 * Script: "Stop trading your time for money. Build systems that pay you while you sleep. One asset. Infinite leverage."
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600", "700", "900"], subsets: ["latin"] });

const BG_DARK = "#0a0a0a";
const BG_LIGHT = "#f2ede6";
const ACCENT = "#e02020";
const WHITE = "#ffffff";
const TX_DARK = "#1a1a1a";
const MUTED = "#888888";
const BLOB_DARK = "#3a3a3a";
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── SMOOTH ORGANIC BLOB (CATMULL-ROM → CUBIC BEZIER) ───────────────────────
const SmoothBlob: React.FC<{
  frame: number;
  cx: number;
  cy: number;
  size: number;
  color: string;
  seed: string;
  delay?: number;
}> = ({ frame, cx, cy, size, color, seed, delay = 0 }) => {
  const fl = Math.max(0, frame - delay);
  const entryP = sp(fl, 0, FPS, SPRINGS.heavy);
  const entryScale = interpolate(entryP, [0, 1], [0.5, 1]);
  const entryOp = interpolate(entryP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const r = size / 2;
  const pts = 8;
  const controlPoints = Array.from({ length: pts }, (_, i) => {
    const angle = (i / pts) * Math.PI * 2;
    const noiseR = noise2D(`${seed}-r${i}`, fl * 0.012, i * 0.7);
    const noiseA = noise2D(`${seed}-a${i}`, fl * 0.01, i * 0.3 + 5);
    const modR = r * (0.85 + noiseR * 0.2);
    const modAngle = angle + noiseA * 0.08;
    return { x: cx + Math.cos(modAngle) * modR, y: cy + Math.sin(modAngle) * modR };
  });

  let d = `M${controlPoints[0].x},${controlPoints[0].y}`;
  for (let i = 0; i < pts; i++) {
    const curr = controlPoints[i];
    const next = controlPoints[(i + 1) % pts];
    const prev = controlPoints[(i - 1 + pts) % pts];
    const nextNext = controlPoints[(i + 2) % pts];
    const t = 0.3;
    d += ` C${curr.x + (next.x - prev.x) * t},${curr.y + (next.y - prev.y) * t} ${next.x - (nextNext.x - curr.x) * t},${next.y - (nextNext.y - curr.y) * t} ${next.x},${next.y}`;
  }

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, transform: `scale(${entryScale})`, opacity: entryOp }}>
      <defs>
        <filter id={`bs-${seed}`}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="30" />
          <feOffset dx="0" dy="20" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={d} fill={color} filter={`url(#bs-${seed})`} />
    </svg>
  );
};

// ─── THREAD: Leverage Meter ─────────────────────────────────────────────────
const LeverageMeter: React.FC<{ frame: number }> = ({ frame }) => {
  const isDark = frame < 48;
  const isScene3 = frame >= 92;
  const fillPct = frame < 48 ? 0.1 : frame < 96 ? 0.5 : 1.0;
  const showP = sp(Math.max(0, frame - 8), 0, FPS, SPRINGS.snappy);
  const barColor = isDark ? "rgba(255,255,255,0.3)" : "rgba(26,26,26,0.15)";
  const fillColor = isScene3 ? ACCENT : isDark ? "rgba(255,255,255,0.6)" : TX_DARK;
  const barW = 80;

  return (
    <div style={{
      position: "absolute", left: 50, bottom: 80, zIndex: 15,
      opacity: interpolate(showP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
    }}>
      <div style={{ width: barW, height: 4, borderRadius: 2, backgroundColor: barColor, overflow: "hidden" }}>
        <div style={{
          width: barW * fillPct, height: "100%", borderRadius: 2,
          backgroundColor: fillColor,
          transition: "width 0.3s ease",
        }} />
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: Single-word "STOP" (scale-in, massive)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Dark scene: stronger open OK
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);

  const cam = useCamera(frame, "s1");

  // HERO WORD: scale-in from 4x → 1x
  const heroP = sp(fl, 0, FPS, SPRINGS.slam);
  const heroScale = interpolate(heroP, [0, 1], [4, 1]);
  const heroBlur = interpolate(heroP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Subtext: fade-through (opacity only, no motion)
  const subP = interpolate(fl, [12, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0: Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="TIME" f={fl} s="g1" fs={400} x={400} y={1200} c="rgba(255,255,255,0.12)" fontFamily={inter} />
      </div>

      {/* Z1: Single massive blob right edge */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={1050} cy={960} size={700} color={BLOB_DARK} seed="b1a" delay={0} />
      </div>

      {/* Z3: Single word "STOP" — scale-in */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        paddingBottom: 192,
      }}>
        <div style={{
          fontFamily: inter, fontSize: 280, fontWeight: 900,
          color: ACCENT, letterSpacing: "-0.04em",
          opacity: heroOp,
          transform: `scale(${heroScale})`,
          transformOrigin: "center center",
          filter: heroBlur > 0.5 ? `blur(${heroBlur}px)` : undefined,
          lineHeight: 0.9,
        }}>
          <ChromaticAberration intensity={interpolate(fl, [0, 4, 12], [0, 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            STOP
          </ChromaticAberration>
        </div>

        {/* Subtext: fade only */}
        <div style={{
          fontFamily: inter, fontSize: 45, fontWeight: 400,
          color: WHITE, letterSpacing: "-0.01em",
          opacity: subP, marginTop: 30,
          textAlign: "center",
        }}>
          trading your time for money
        </div>
      </div>

      {/* Red glow behind STOP */}
      <div style={{
        position: "absolute", left: "50%", top: "42%",
        width: 700, height: 400,
        transform: "translate(-50%, -50%)",
        background: `radial-gradient(circle, rgba(224,32,32,0.2) 0%, transparent 60%)`,
        pointerEvents: "none",
        opacity: interpolate(fl, [0, 8], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={3} c="rgba(224,32,32,0.06)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: Dashed-container "Build SYSTEMS that pay you"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Light bg: subtle open
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 4]);
  const xScale = interpolate(xP, [0, 1], [1, 1.05]);

  const cam = useCamera(frame, "s2");

  // Dashed container: stroke-dashoffset animation
  const dashP = interpolate(fl, [2, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dashOffset = interpolate(dashP, [0, 1], [2000, 0]);

  // Text: left-slide stagger
  const words = ["Build", "systems", "that", "pay you"];

  // Cursor icon
  const cursorP = interpolate(fl, [16, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Outside text
  const outsideP = interpolate(fl, [20, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BUILD" f={fl} s="g2" fs={350} x={-50} y={200} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1: Blobs reverse diagonal */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={80} cy={200} size={480} color="#000000" seed="b2a" delay={0} />
        <SmoothBlob frame={fl} cx={980} cy={1700} size={520} color="#000000" seed="b2b" delay={1} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt2" />
      </div>

      {/* Z3: Dashed container with text */}
      <div style={{
        position: "absolute",
        left: 100, right: 100,
        top: 550, height: 500,
        display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "flex-start",
        paddingLeft: 50, paddingRight: 50,
      }}>
        {/* Dashed border SVG */}
        <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%" viewBox="0 0 880 500" preserveAspectRatio="none">
          <rect
            x="2" y="2" width="876" height="496"
            fill="none" stroke={TX_DARK} strokeWidth="2.5"
            strokeDasharray="12 8"
            strokeDashoffset={dashOffset}
          />
        </svg>

        {/* Words: left-slide stagger */}
        {words.map((word, i) => {
          const wd = 4 + i * 3;
          const wP = sp(fl, wd, FPS, SPRINGS.snappy);
          const wX = interpolate(wP, [0, 1], [-100, 0]);
          const wOp = interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const isAccent = word === "systems";

          const acP = isAccent ? sp(fl, wd + 3, FPS, SPRINGS.slam) : 1;
          const acScale = isAccent ? interpolate(acP, [0, 1], [1.5, 1]) : 1;

          return (
            <div key={i} style={{
              fontFamily: inter,
              fontSize: isAccent ? 110 : 70,
              fontWeight: isAccent ? 900 : 700,
              color: isAccent ? ACCENT : TX_DARK,
              letterSpacing: isAccent ? "-0.03em" : "-0.01em",
              opacity: wOp,
              transform: `translateX(${wX}px) scale(${acScale})`,
              transformOrigin: "left center",
              lineHeight: 1.15,
            }}>
              {isAccent ? (
                <ChromaticAberration intensity={interpolate(fl, [wd + 3, wd + 6, wd + 14], [0, 1.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  {word}
                </ChromaticAberration>
              ) : word}
            </div>
          );
        })}

        {/* Cursor icon */}
        <svg
          width={24} height={24} viewBox="0 0 24 24"
          style={{
            position: "absolute", right: 20, bottom: 20,
            opacity: cursorP, fill: TX_DARK,
          }}
        >
          <path d="M4 2l16 10-7 2.5L10 22z" />
        </svg>
      </div>

      {/* Outside text: "while you sleep" */}
      <div style={{
        position: "absolute",
        left: 0, right: 0, top: 1100,
        textAlign: "center",
        fontFamily: inter, fontSize: 50, fontWeight: 400,
        color: MUTED, letterSpacing: "-0.01em",
        opacity: outsideP,
      }}>
        while you sleep
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.05)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: Split-two "One asset. / Infinite LEVERAGE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Light bg: subtle open
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const zoomIn = interpolate(fl, [0, E - S], [1, 1.04], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  // Top line: "One asset." — fade-through
  const topP = interpolate(fl, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Middle: "Infinite" — scale-in slam
  const midP = sp(fl, 8, FPS, SPRINGS.slam);
  const midScale = interpolate(midP, [0, 1], [2, 1]);
  const midBlur = interpolate(midP, [0, 1], [6, 0], { extrapolateRight: "clamp" });
  const midOp = interpolate(midP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // Accent: "LEVERAGE" — split-reveal (scale X from 0 → 1)
  const accP = sp(fl, 14, FPS, SPRINGS.elastic);
  const accScaleX = interpolate(accP, [0, 1], [0, 1]);
  const accOp = interpolate(accP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        {/* Ghost: infinity symbol */}
        <div style={{
          position: "absolute", left: "50%", top: "45%",
          transform: "translate(-50%, -50%)",
          fontFamily: inter, fontSize: 500, fontWeight: 100,
          color: "rgba(26,26,26,0.04)", lineHeight: 1,
        }}>
          ∞
        </div>
      </div>

      {/* Z1: 3 small scattered blobs */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={980} cy={200} size={280} color="#000000" seed="b3a" delay={0} />
        <SmoothBlob frame={fl} cx={60} cy={1650} size={320} color={TX_DARK} seed="b3b" delay={1} />
        <SmoothBlob frame={fl} cx={950} cy={1680} size={250} color="#000000" seed="b3c" delay={2} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt3" />
      </div>

      {/* Z3: Split-two text layout */}
      {/* Top: "One asset." */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 500,
        textAlign: "center",
        fontFamily: inter, fontSize: 55, fontWeight: 400,
        color: MUTED, letterSpacing: "-0.01em",
        opacity: topP,
      }}>
        One asset.
      </div>

      {/* Middle: "Infinite" */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 750,
        textAlign: "center",
        fontFamily: inter, fontSize: 160, fontWeight: 900,
        color: TX_DARK, letterSpacing: "-0.03em",
        opacity: midOp,
        transform: `scale(${midScale})`,
        transformOrigin: "center center",
        filter: midBlur > 0.5 ? `blur(${midBlur}px)` : undefined,
        lineHeight: 1,
      }}>
        Infinite
      </div>

      {/* Bottom: "LEVERAGE" — split-reveal */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 940,
        textAlign: "center",
        fontFamily: inter, fontSize: 150, fontWeight: 900,
        color: ACCENT, letterSpacing: "-0.04em",
        opacity: accOp,
        transform: `scaleX(${accScaleX})`,
        transformOrigin: "center center",
        lineHeight: 1,
      }}>
        <ChromaticAberration intensity={interpolate(fl, [14, 18, 26], [0, 1.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          LEVERAGE
        </ChromaticAberration>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(224,32,32,0.06)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const PrIter5Crypto: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LeverageMeter frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 15, 30], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.45)" />
    </AbsoluteFill>
  );
};
