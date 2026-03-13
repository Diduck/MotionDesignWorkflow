/**
 * PrIter6Fitness — Your Body Keeps Score (Pitch-Reel template)
 * Iteration 6 (FINAL): Applies all workflow improvements:
 * - Scene 1: LIGHT + left-heavy layout + scale-in per word + single massive right blob
 * - Scene 2: DARK + reveal-cascade (scattered positions) + fade-through + top-left/bottom-center blobs
 * - Scene 3: LIGHT + single-word drop-in + 3-corner blobs
 * - Subtle camera open on light, chromatic aberration capped
 * Script: "Your body keeps score of every skipped workout. Three months from now you'll wish you started today. Move. Now."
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

// ─── SMOOTH ORGANIC BLOB ────────────────────────────────────────────────────
const SmoothBlob: React.FC<{
  frame: number; cx: number; cy: number; size: number;
  color: string; seed: string; delay?: number;
}> = ({ frame, cx, cy, size, color, seed, delay = 0 }) => {
  const fl = Math.max(0, frame - delay);
  const entryP = sp(fl, 0, FPS, SPRINGS.heavy);
  const entryScale = interpolate(entryP, [0, 1], [0.5, 1]);
  const entryOp = interpolate(entryP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const r = size / 2;
  const pts = 8;
  const cp = Array.from({ length: pts }, (_, i) => {
    const a = (i / pts) * Math.PI * 2;
    const nr = noise2D(`${seed}-r${i}`, fl * 0.012, i * 0.7);
    const na = noise2D(`${seed}-a${i}`, fl * 0.01, i * 0.3 + 5);
    return { x: cx + Math.cos(a + na * 0.08) * r * (0.85 + nr * 0.2), y: cy + Math.sin(a + na * 0.08) * r * (0.85 + nr * 0.2) };
  });
  let d = `M${cp[0].x},${cp[0].y}`;
  for (let i = 0; i < pts; i++) {
    const c = cp[i], n = cp[(i + 1) % pts], p = cp[(i - 1 + pts) % pts], nn = cp[(i + 2) % pts];
    const t = 0.3;
    d += ` C${c.x + (n.x - p.x) * t},${c.y + (n.y - p.y) * t} ${n.x - (nn.x - c.x) * t},${n.y - (nn.y - c.y) * t} ${n.x},${n.y}`;
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, transform: `scale(${entryScale})`, opacity: entryOp }}>
      <defs>
        <filter id={`bs-${seed}`}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="30" /><feOffset dx="0" dy="20" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={d} fill={color} filter={`url(#bs-${seed})`} />
    </svg>
  );
};

// ─── THREAD: Heartbeat Pulse ────────────────────────────────────────────────
const HeartbeatThread: React.FC<{ frame: number }> = ({ frame }) => {
  const isDark = frame >= 44 && frame < 96;
  // Pulse speed: slow S1, medium S2, fast S3
  const bpm = frame < 48 ? 0.06 : frame < 96 ? 0.12 : 0.22;
  const pulse = 1 + Math.sin(frame * bpm * Math.PI * 2) * 0.15;
  const showP = sp(Math.max(0, frame - 6), 0, FPS, SPRINGS.snappy);
  const heartColor = isDark ? "rgba(255,255,255,0.5)" : "rgba(224,32,32,0.6)";

  return (
    <div style={{
      position: "absolute", right: 55, top: 85, zIndex: 15,
      opacity: interpolate(showP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      transform: `scale(${pulse})`,
      transformOrigin: "center center",
    }}>
      <svg width={36} height={32} viewBox="0 0 36 32">
        <path d="M18 28 C6 18 0 12 0 7 0 3 3 0 7 0 11 0 14 2 18 6 22 2 25 0 29 0 33 0 36 3 36 7 36 12 30 18 18 28Z" fill={heartColor} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: Left-heavy "Your body keeps SCORE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Subtle open on light bg
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xScale = interpolate(xP, [0, 1], [1, 1.05]);
  const xBlur = interpolate(xP, [0, 1], [0, 4]);

  const cam = useCamera(frame, "s1");

  const words: Array<{ text: string; isAccent: boolean }> = [
    { text: "Your", isAccent: false },
    { text: "body", isAccent: false },
    { text: "keeps", isAccent: false },
    { text: "SCORE", isAccent: true },
  ];

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0: Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="BODY" f={fl} s="g1" fs={380} x={500} y={500} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      {/* Z1: Single massive blob right edge */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={1050} cy={900} size={650} color="#000000" seed="b1a" delay={0} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt1" />
      </div>

      {/* Z3: Left-heavy text */}
      <div style={{
        position: "absolute", left: 80, top: 0, width: 600, height: 1920,
        display: "flex", flexDirection: "column", justifyContent: "center",
        paddingBottom: 192, gap: 8,
      }}>
        {words.map((word, i) => {
          const wd = 2 + i * 4;
          const wP = sp(fl, wd, FPS, SPRINGS.snappy);
          // Scale-in per word (not slide)
          const wScale = interpolate(wP, [0, 1], [0, 1]);
          const wOp = interpolate(wP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

          const isA = word.isAccent;
          const acP = isA ? sp(fl, wd + 2, FPS, SPRINGS.slam) : 1;
          const acScale = isA ? interpolate(acP, [0, 1], [1.8, 1]) : 1;

          return (
            <div key={i} style={{
              fontFamily: inter,
              fontSize: isA ? 150 : 80,
              fontWeight: isA ? 900 : 700,
              color: isA ? ACCENT : TX_DARK,
              letterSpacing: isA ? "-0.03em" : "-0.01em",
              opacity: wOp,
              transform: `scale(${wScale * acScale})`,
              transformOrigin: "left center",
              lineHeight: 1.05,
            }}>
              {isA ? (
                <ChromaticAberration intensity={interpolate(fl, [wd + 2, wd + 4, wd + 10], [0, 1.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  {word.text}
                </ChromaticAberration>
              ) : word.text}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.06)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: Reveal-cascade "Three months... you STARTED"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);

  const cam = useCamera(frame, "s2");

  // Scattered words at different positions — fade-through only
  const positions = [
    { text: "Three", x: 120, y: 380, size: 55, weight: 400, color: MUTED, delay: 2 },
    { text: "months", x: 350, y: 470, size: 65, weight: 700, color: WHITE, delay: 7 },
    { text: "from now", x: 80, y: 590, size: 50, weight: 400, color: MUTED, delay: 11 },
    { text: "you'll wish", x: 220, y: 730, size: 55, weight: 400, color: MUTED, delay: 15 },
    { text: "you", x: 420, y: 860, size: 70, weight: 700, color: WHITE, delay: 19 },
    { text: "STARTED", x: 100, y: 1000, size: 130, weight: 900, color: ACCENT, delay: 24 },
  ];

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0: Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="WISH" f={fl} s="g2" fs={350} x={300} y={1300} c="rgba(255,255,255,0.12)" fontFamily={inter} />
      </div>

      {/* Z1: Blobs — top-left + bottom-center */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={80} cy={150} size={450} color={BLOB_DARK} seed="b2a" delay={0} />
        <SmoothBlob frame={fl} cx={540} cy={1800} size={380} color={BLOB_DARK} seed="b2b" delay={2} />
        <Dots f={fl} n={8} c="rgba(224,32,32,0.04)" sd="dt2" />
      </div>

      {/* Z3: Reveal-cascade — words at scattered positions, fade-through only */}
      {positions.map((pos, i) => {
        const fadeP = interpolate(fl, [pos.delay, pos.delay + 5], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        const isAccent = pos.text === "STARTED";

        const acP = isAccent ? sp(fl, pos.delay, FPS, SPRINGS.slam) : 1;
        const acScale = isAccent ? interpolate(acP, [0, 1], [2, 1]) : 1;
        const acBlur = isAccent ? interpolate(acP, [0, 1], [6, 0], { extrapolateRight: "clamp" }) : 0;

        return (
          <div key={i} style={{
            position: "absolute",
            left: pos.x, top: pos.y,
            fontFamily: inter,
            fontSize: pos.size,
            fontWeight: pos.weight,
            color: pos.color,
            letterSpacing: isAccent ? "-0.03em" : "-0.01em",
            opacity: fadeP,
            transform: `scale(${acScale})`,
            transformOrigin: "left center",
            filter: acBlur > 0.5 ? `blur(${acBlur}px)` : undefined,
            lineHeight: 1,
          }}>
            {isAccent ? (
              <ChromaticAberration intensity={interpolate(fl, [pos.delay, pos.delay + 3, pos.delay + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                {pos.text}
              </ChromaticAberration>
            ) : pos.text}
          </div>
        );
      })}

      {/* Red glow behind STARTED */}
      <div style={{
        position: "absolute", left: 200, top: 1000,
        width: 500, height: 200,
        background: `radial-gradient(circle, rgba(224,32,32,0.2) 0%, transparent 70%)`,
        pointerEvents: "none",
        opacity: interpolate(fl, [24, 30], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.05)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: Drop-in "MOVE" + "Now."
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Subtle open on light
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const zoomIn = interpolate(fl, [0, E - S], [1, 1.05], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  // Drop-in: "MOVE" comes from above
  const dropP = sp(fl, 0, FPS, SPRINGS.heavy);
  const dropY = interpolate(dropP, [0, 1], [-500, 0]);
  const dropOp = interpolate(dropP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Screen shake on impact (when drop lands ~frame 8)
  const impactFrame = 8;
  const skD = Math.max(0, 1 - (fl - impactFrame) / 10);
  const skX = fl >= impactFrame ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= impactFrame ? Math.cos(fl * 5.5) * 4 * skD : 0;

  // "Now." fade
  const nowP = interpolate(fl, [16, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoomIn * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0: Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: "50%", top: "40%",
          transform: "translate(-50%, -50%)",
          fontFamily: inter, fontSize: 500, fontWeight: 900,
          color: "rgba(26,26,26,0.04)", lineHeight: 1, letterSpacing: "-0.04em",
        }}>
          GO
        </div>
      </div>

      {/* Z1: 3-corner blobs */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={60} cy={200} size={350} color="#000000" seed="b3a" delay={0} />
        <SmoothBlob frame={fl} cx={80} cy={1700} size={400} color="#000000" seed="b3b" delay={1} />
        <SmoothBlob frame={fl} cx={980} cy={1680} size={320} color={TX_DARK} seed="b3c" delay={2} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt3" />
      </div>

      {/* Z3: "MOVE" drop-in */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 0, bottom: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        paddingBottom: 192,
      }}>
        <div style={{
          fontFamily: inter, fontSize: 250, fontWeight: 900,
          color: ACCENT, letterSpacing: "-0.04em",
          opacity: dropOp,
          transform: `translateY(${dropY}px)`,
          lineHeight: 0.9,
        }}>
          <ChromaticAberration intensity={interpolate(fl, [impactFrame, impactFrame + 2, impactFrame + 8], [0, 1.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            MOVE
          </ChromaticAberration>
        </div>

        <div style={{
          fontFamily: inter, fontSize: 80, fontWeight: 700,
          color: TX_DARK, letterSpacing: "-0.02em",
          opacity: nowP, marginTop: 20,
        }}>
          Now.
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(224,32,32,0.06)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const PrIter6Fitness: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <HeartbeatThread frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 35], [0, 0.2, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.45)" />
    </AbsoluteFill>
  );
};
