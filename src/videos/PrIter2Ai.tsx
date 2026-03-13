/**
 * PrIter2Ai — AI Replaces Manual Tasks (Pitch-Reel template)
 * Iteration 2: Applies iter1 improvements:
 * - CENTER-SCREEN text (not lower-third)
 * - Word-per-line vertical stacking
 * - Large organic blob shapes at edges
 * - Minimal decoration (no grids, no barcode)
 * - Hero text 120-160px
 * Script: "AI is replacing every manual task. Adapt or become irrelevant. Learn automation now."
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600", "700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_DARK = "#000000";
const BG_LIGHT = "#f2ede6";
const ACCENT = "#e02020";
const WHITE = "#ffffff";
const TX_DARK = "#1a1a1a";
const MUTED = "#888888";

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

// ─── ORGANIC BLOB (SIGNATURE ELEMENT) ───────────────────────────────────────
const OrganicBlob: React.FC<{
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
  const entryScale = interpolate(entryP, [0, 1], [0.6, 1]);
  const entryOp = interpolate(entryP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Generate organic blob path with noise-modulated control points
  const points = 12;
  const pathData = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const noiseVal = noise2D(`${seed}-${i}`, fl * 0.015, i * 0.5);
    const r = (size / 2) * (0.8 + noiseVal * 0.25);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    return { x, y };
  });

  // Create smooth path using quadratic curves
  let d = `M${pathData[0].x},${pathData[0].y}`;
  for (let i = 0; i < points; i++) {
    const curr = pathData[i];
    const next = pathData[(i + 1) % points];
    const cpx = (curr.x + next.x) / 2;
    const cpy = (curr.y + next.y) / 2;
    d += ` Q${curr.x},${curr.y} ${cpx},${cpy}`;
  }
  d += "Z";

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${entryScale})`,
        opacity: entryOp,
      }}
    >
      <defs>
        <filter id={`blob-shadow-${seed}`}>
          <feDropShadow dx="0" dy="15" stdDeviation="25" floodColor="rgba(0,0,0,0.25)" />
        </filter>
      </defs>
      <path d={d} fill={color} filter={`url(#blob-shadow-${seed})`} />
    </svg>
  );
};

// ─── WORD-PER-LINE TEXT COMPONENT ───────────────────────────────────────────
const WordStack: React.FC<{
  words: Array<{ text: string; isAccent?: boolean; isMuted?: boolean }>;
  frame: number;
  delay: number;
  isDark: boolean;
}> = ({ words, frame, delay, isDark }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
    >
      {words.map((word, i) => {
        const wordDelay = delay + i * 3;
        const wp = sp(frame, wordDelay, FPS, SPRINGS.snappy);
        const wordOp = interpolate(wp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
        const wordY = interpolate(wp, [0, 1], [25, 0]);

        const isAccent = word.isAccent;
        const isMuted = word.isMuted;

        // Accent word: larger, slam scale, red
        const accentP = isAccent ? sp(frame, wordDelay + 2, FPS, SPRINGS.slam) : 1;
        const accentScale = isAccent ? interpolate(accentP, [0, 1], [2.2, 1]) : 1;
        const accentBlur = isAccent ? interpolate(accentP, [0, 1], [6, 0], { extrapolateRight: "clamp" }) : 0;

        let fontSize = 65;
        let fontWeight = 700;
        let color = isDark ? WHITE : TX_DARK;

        if (isAccent) {
          fontSize = 140;
          fontWeight = 900;
          color = ACCENT;
        } else if (isMuted) {
          fontSize = 55;
          fontWeight = 400;
          color = MUTED;
        }

        return (
          <div
            key={i}
            style={{
              fontFamily: inter,
              fontSize,
              fontWeight,
              color,
              letterSpacing: isAccent ? "-0.03em" : "-0.01em",
              textAlign: "center",
              opacity: wordOp,
              transform: `translateY(${wordY}px) scale(${accentScale})`,
              transformOrigin: "center center",
              filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
              lineHeight: 1.05,
            }}
          >
            {isAccent ? (
              <ChromaticAberration intensity={interpolate(frame, [wordDelay + 2, wordDelay + 5, wordDelay + 12], [0, 1.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                {word.text}
              </ChromaticAberration>
            ) : (
              word.text
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── THREAD ELEMENT: Progress bar ───────────────────────────────────────────
const ProgressThread: React.FC<{ frame: number }> = ({ frame }) => {
  const progress = interpolate(frame, [0, 144], [0, 1], { extrapolateRight: "clamp" });
  const isDark = frame >= 44 && frame < 92;
  const barColor = isDark ? WHITE : TX_DARK;
  const bgColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

  return (
    <div
      style={{
        position: "absolute",
        top: 60,
        left: 100,
        right: 100,
        height: 3,
        backgroundColor: bgColor,
        borderRadius: 2,
        zIndex: 15,
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          backgroundColor: barColor,
          borderRadius: 2,
          opacity: 0.6,
        }}
      />
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: "AI is replacing every manual Task"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [30, 0]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);
  const xScale = interpolate(xP, [0, 1], [1, 0.96]);

  const cam = useCamera(frame, "s1");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="AI" f={fl} s="g1" fs={400} x={200} y={300} c="rgba(224,32,32,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — Organic blobs (SIGNATURE) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <OrganicBlob frame={fl} cx={950} cy={200} size={550} color="#000000" seed="b1a" delay={0} />
        <OrganicBlob frame={fl} cx={130} cy={1700} size={480} color="#000000" seed="b1b" delay={2} />
      </div>

      {/* Z2 — Dots (subtle) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={8} c="rgba(0,0,0,0.04)" sd="dt1" />
      </div>

      {/* Z3 — Text (center-screen, word-per-line) */}
      <WordStack
        words={[
          { text: "AI", isMuted: false },
          { text: "is", isMuted: true },
          { text: "replacing", isMuted: true },
          { text: "every", isMuted: true },
          { text: "manual", isMuted: false },
          { text: "Task", isAccent: true },
        ]}
        frame={fl}
        delay={2}
        isDark={false}
      />

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.08)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: "Adapt or become Irrelevant"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);

  const cam = useCamera(frame, "s2");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_DARK,
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="ADAPT" f={fl} s="g2" fs={350} x={-30} y={400} c="rgba(255,255,255,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — Cream blob on dark */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <OrganicBlob frame={fl} cx={100} cy={250} size={550} color="rgba(242,237,230,0.08)" seed="b2a" delay={0} />
        <Dots f={fl} n={10} c="rgba(224,32,32,0.06)" sd="dt2" />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }} />

      {/* Z3 — Text */}
      <WordStack
        words={[
          { text: "Adapt", isMuted: false },
          { text: "or", isMuted: true },
          { text: "become", isMuted: true },
          { text: "Irrelevant", isAccent: true },
        ]}
        frame={fl}
        delay={3}
        isDark={true}
      />

      {/* Red backglow behind accent */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "55%",
          width: 500,
          height: 200,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, rgba(224,32,32,0.2) 0%, transparent 70%)`,
          pointerEvents: "none",
          opacity: interpolate(fl, [14, 22], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      />

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.06)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "Learn Automation Now"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const oX = interpolate(op, [0, 1], [-30, 0]);

  const zoomIn = interpolate(fl, [0, E - S], [1, 1.04], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * zoomIn * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="NOW" f={fl} s="g3" fs={380} x={100} y={350} c="rgba(224,32,32,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — Blobs */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <OrganicBlob frame={fl} cx={950} cy={1650} size={520} color="#000000" seed="b3a" delay={0} />
        <OrganicBlob frame={fl} cx={80} cy={200} size={420} color="#000000" seed="b3b" delay={1} />
      </div>

      {/* Z2 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt3" />
      </div>

      {/* Z3 — Text */}
      <WordStack
        words={[
          { text: "Learn", isMuted: false },
          { text: "Automation", isAccent: true },
          { text: "Now", isMuted: false },
        ]}
        frame={fl}
        delay={3}
        isDark={false}
      />

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(224,32,32,0.06)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const PrIter2Ai: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <ProgressThread frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 25, 50], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.45)" />
    </AbsoluteFill>
  );
};
