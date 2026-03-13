/**
 * PrIter3Sleep — Sleep Kills Focus (Pitch-Reel template)
 * Iteration 3: Applies iter2 improvements:
 * - SMOOTH cubic bezier blobs (C/S commands, not Q/L)
 * - Text at optical center y=45% (864px)
 * - Deeper blob shadows (stdDeviation=30)
 * Script: "Your sleep schedule is killing your focus. Fix it tonight. Wake up dangerous."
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

// ─── SMOOTH ORGANIC BLOB (CUBIC BEZIER — iter3 improvement) ─────────────────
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

  // Generate smooth control points with noise modulation
  const controlPoints = Array.from({ length: pts }, (_, i) => {
    const angle = (i / pts) * Math.PI * 2;
    const noiseR = noise2D(`${seed}-r${i}`, fl * 0.012, i * 0.7);
    const noiseA = noise2D(`${seed}-a${i}`, fl * 0.01, i * 0.3 + 5);
    const modR = r * (0.85 + noiseR * 0.2);
    const modAngle = angle + noiseA * 0.08;
    return {
      x: cx + Math.cos(modAngle) * modR,
      y: cy + Math.sin(modAngle) * modR,
    };
  });

  // Build smooth cubic bezier path
  let d = `M${controlPoints[0].x},${controlPoints[0].y}`;
  for (let i = 0; i < pts; i++) {
    const curr = controlPoints[i];
    const next = controlPoints[(i + 1) % pts];
    const prev = controlPoints[(i - 1 + pts) % pts];
    const nextNext = controlPoints[(i + 2) % pts];

    // Catmull-Rom to cubic bezier conversion for smooth curves
    const tension = 0.3;
    const cp1x = curr.x + (next.x - prev.x) * tension;
    const cp1y = curr.y + (next.y - prev.y) * tension;
    const cp2x = next.x - (nextNext.x - curr.x) * tension;
    const cp2y = next.y - (nextNext.y - curr.y) * tension;

    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${next.x},${next.y}`;
  }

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
        <filter id={`bs-${seed}`}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="30" />
          <feOffset dx="0" dy="20" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.35" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} fill={color} filter={`url(#bs-${seed})`} />
    </svg>
  );
};

// ─── WORD-PER-LINE TEXT (optical center y=45%) ──────────────────────────────
const WordStack: React.FC<{
  words: Array<{ text: string; isAccent?: boolean; isMuted?: boolean }>;
  frame: number;
  delay: number;
  isDark: boolean;
}> = ({ words, frame, delay, isDark }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 1920,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      // Shift up to optical center (45% instead of 50%)
      paddingBottom: 192,
      gap: 6,
    }}
  >
    {words.map((word, i) => {
      const wd = delay + i * 3;
      const wp = sp(frame, wd, FPS, SPRINGS.snappy);
      const wOp = interpolate(wp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      const wY = interpolate(wp, [0, 1], [30, 0]);

      const isA = word.isAccent;
      const isM = word.isMuted;

      const acP = isA ? sp(frame, wd + 2, FPS, SPRINGS.slam) : 1;
      const acScale = isA ? interpolate(acP, [0, 1], [2.2, 1]) : 1;
      const acBlur = isA ? interpolate(acP, [0, 1], [6, 0], { extrapolateRight: "clamp" }) : 0;

      const fontSize = isA ? 140 : isM ? 50 : 65;
      const fontWeight = isA ? 900 : isM ? 400 : 700;
      let color = isDark ? WHITE : TX_DARK;
      if (isA) color = ACCENT;
      if (isM) color = MUTED;

      return (
        <div
          key={i}
          style={{
            fontFamily: inter,
            fontSize,
            fontWeight,
            color,
            letterSpacing: isA ? "-0.03em" : "-0.01em",
            textAlign: "center",
            opacity: wOp,
            transform: `translateY(${wY}px) scale(${acScale})`,
            transformOrigin: "center center",
            filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
            lineHeight: 1.05,
          }}
        >
          {isA ? (
            <ChromaticAberration intensity={interpolate(frame, [wd + 2, wd + 5, wd + 12], [0, 1.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              {word.text}
            </ChromaticAberration>
          ) : word.text}
        </div>
      );
    })}
  </div>
);

// ─── THREAD: Moon phase ─────────────────────────────────────────────────────
const MoonThread: React.FC<{ frame: number }> = ({ frame }) => {
  const phase = interpolate(frame, [0, 144], [0, 1], { extrapolateRight: "clamp" });
  const isDark = frame >= 44 && frame < 92;
  const moonColor = isDark ? WHITE : TX_DARK;
  const showP = sp(frame, 5, FPS, SPRINGS.snappy);

  // Moon gradually fills (crescent → full)
  const clipX = interpolate(phase, [0, 1], [25, 0]);

  return (
    <div
      style={{
        position: "absolute",
        right: 80,
        top: 100,
        zIndex: 15,
        opacity: interpolate(showP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${interpolate(showP, [0, 1], [0.5, 1])})`,
      }}
    >
      <svg width={40} height={40} viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={18} fill={moonColor} opacity={0.3} />
        <clipPath id="moon-clip">
          <rect x={clipX} y={0} width={40 - clipX} height={40} />
        </clipPath>
        <circle cx={20} cy={20} r={18} fill={moonColor} opacity={0.8} clipPath="url(#moon-clip)" />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: "Your sleep schedule is killing your Focus"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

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
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SLEEP" f={fl} s="g1" fs={380} x={100} y={250} c="rgba(224,32,32,0.03)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={980} cy={250} size={520} color="#000000" seed="b1a" delay={0} />
        <SmoothBlob frame={fl} cx={80} cy={1700} size={460} color="#000000" seed="b1b" delay={2} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt1" />
      </div>

      <WordStack
        words={[
          { text: "Your", isMuted: true },
          { text: "sleep", isMuted: false },
          { text: "schedule", isMuted: true },
          { text: "is killing", isMuted: true },
          { text: "your", isMuted: true },
          { text: "Focus", isAccent: true },
        ]}
        frame={fl}
        delay={2}
        isDark={false}
      />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.06)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DARK: "Fix it Tonight"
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
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="FIX" f={fl} s="g2" fs={400} x={100} y={350} c="rgba(255,255,255,0.03)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={80} cy={300} size={500} color="rgba(242,237,230,0.06)" seed="b2a" delay={0} />
        <Dots f={fl} n={8} c="rgba(224,32,32,0.05)" sd="dt2" />
      </div>

      <WordStack
        words={[
          { text: "Fix it", isMuted: false },
          { text: "Tonight", isAccent: true },
        ]}
        frame={fl}
        delay={4}
        isDark={true}
      />

      {/* Red glow */}
      <div style={{
        position: "absolute",
        left: "50%", top: "40%",
        width: 500, height: 200,
        transform: "translate(-50%, -50%)",
        background: `radial-gradient(circle, rgba(224,32,32,0.15) 0%, transparent 70%)`,
        pointerEvents: "none",
        opacity: interpolate(fl, [10, 18], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.05)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "Wake up Dangerous"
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
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="WAKE" f={fl} s="g3" fs={380} x={0} y={300} c="rgba(224,32,32,0.03)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={950} cy={1650} size={550} color="#000000" seed="b3a" delay={0} />
        <SmoothBlob frame={fl} cx={100} cy={200} size={400} color="#000000" seed="b3b" delay={1} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt3" />
      </div>

      <WordStack
        words={[
          { text: "Wake up", isMuted: false },
          { text: "Dangerous", isAccent: true },
        ]}
        frame={fl}
        delay={3}
        isDark={false}
      />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(224,32,32,0.06)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const PrIter3Sleep: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <MoonThread frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 25, 50], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.45)" />
    </AbsoluteFill>
  );
};
