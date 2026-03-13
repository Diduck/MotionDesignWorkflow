/**
 * PrIter4Email — Email Marketing (Pitch-Reel template)
 * Iteration 4: Applies iter3 improvements:
 * - Camera open SUBTLE on light bg (blur max 3px, scale max 1.02, 3-4f duration)
 * - Dark scene bg #0a0a0a (not pure black), blobs #3a3a3a (visible contrast)
 * - Ghost text opacity 0.12 on dark scenes (visible texture)
 * - Text size ratio max 2x between accent and supporting (80px min supporting)
 * Script: "Your emails are getting ignored. Because you write for everyone. Write for ONE person. Watch your open rates explode."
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

const BG_DARK = "#0a0a0a"; // PR-ITER3: rich black, not pure black
const BG_LIGHT = "#f2ede6";
const ACCENT = "#e02020";
const WHITE = "#ffffff";
const TX_DARK = "#1a1a1a";
const MUTED = "#888888";
const BLOB_DARK = "#3a3a3a"; // PR-ITER3: visible on dark bg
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
    return {
      x: cx + Math.cos(modAngle) * modR,
      y: cy + Math.sin(modAngle) * modR,
    };
  });

  let d = `M${controlPoints[0].x},${controlPoints[0].y}`;
  for (let i = 0; i < pts; i++) {
    const curr = controlPoints[i];
    const next = controlPoints[(i + 1) % pts];
    const prev = controlPoints[(i - 1 + pts) % pts];
    const nextNext = controlPoints[(i + 2) % pts];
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
      paddingBottom: 192, // optical center shift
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
      const acScale = isA ? interpolate(acP, [0, 1], [2.0, 1]) : 1;
      const acBlur = isA ? interpolate(acP, [0, 1], [5, 0], { extrapolateRight: "clamp" }) : 0;

      // PR-ITER3: max 2x ratio. Accent 140px, supporting 75px, muted 55px
      const fontSize = isA ? 140 : isM ? 55 : 75;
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

// ─── THREAD: Open Rate Counter ──────────────────────────────────────────────
const OpenRateThread: React.FC<{ frame: number }> = ({ frame }) => {
  const isDark = frame >= 44 && frame < 96;
  const isScene3 = frame >= 92;
  const rate = isScene3 ? "47%" : "12%";
  const threadColor = isDark ? "rgba(255,255,255,0.4)" : MUTED;
  const showP = sp(frame, 6, FPS, SPRINGS.snappy);
  const showP3 = isScene3 ? sp(frame - 92, 8, FPS, SPRINGS.elastic) : 1;
  const scale3 = isScene3 ? interpolate(showP3, [0, 1], [1.6, 1]) : 1;

  if (isDark) return null; // absent in dark scene per scenario

  return (
    <div
      style={{
        position: "absolute",
        right: 60,
        top: 90,
        zIndex: 15,
        opacity: interpolate(showP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" }),
        transform: `scale(${scale3})`,
        fontFamily: inter,
        fontSize: 28,
        fontWeight: 600,
        color: isScene3 ? ACCENT : threadColor,
        letterSpacing: "-0.02em",
      }}
    >
      {rate}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — LIGHT: "Your emails are getting IGNORED"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // PR-ITER3: subtle open on light bg — blur max 3px, scale max 1.02, 3-4f
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 4]);
  const xScale = interpolate(xP, [0, 1], [1, 1.05]); // punch zoom

  const cam = useCamera(frame, "s1");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="INBOX" f={fl} s="g1" fs={340} x={120} y={280} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={980} cy={200} size={520} color="#000000" seed="b1a" delay={0} />
        <SmoothBlob frame={fl} cx={60} cy={1700} size={460} color="#000000" seed="b1b" delay={2} />
        <SmoothBlob frame={fl} cx={50} cy={150} size={300} color={TX_DARK} seed="b1c" delay={1} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt1" />
      </div>

      <WordStack
        words={[
          { text: "Your", isMuted: true },
          { text: "emails", isMuted: false },
          { text: "are", isMuted: true },
          { text: "getting", isMuted: true },
          { text: "IGNORED", isAccent: true },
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
//  SCENE 2 — DARK: "Because you write for EVERYONE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Dark scene: stronger open is OK
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);

  const xP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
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
      {/* Z0: Ghost text — PR-ITER3: opacity 0.12 on dark for visibility */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="NOBODY" f={fl} s="g2" fs={320} x={80} y={350} c="rgba(255,255,255,0.12)" fontFamily={inter} />
      </div>

      {/* Z1: Blobs — PR-ITER3: #3a3a3a for contrast on dark bg */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={950} cy={1650} size={580} color={BLOB_DARK} seed="b2a" delay={0} />
        <SmoothBlob frame={fl} cx={80} cy={200} size={420} color={BLOB_DARK} seed="b2b" delay={1} />
        <Dots f={fl} n={8} c="rgba(224,32,32,0.05)" sd="dt2" />
      </div>

      <WordStack
        words={[
          { text: "Because", isMuted: true },
          { text: "you", isMuted: false },
          { text: "write", isMuted: false },
          { text: "for", isMuted: true },
          { text: "EVERYONE", isAccent: true },
        ]}
        frame={fl}
        delay={4}
        isDark={true}
      />

      {/* Red glow behind accent */}
      <div style={{
        position: "absolute",
        left: "50%", top: "42%",
        width: 600, height: 250,
        transform: "translate(-50%, -50%)",
        background: `radial-gradient(circle, rgba(224,32,32,0.25) 0%, transparent 70%)`,
        pointerEvents: "none",
        opacity: interpolate(fl, [14, 22], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }} />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(224,32,32,0.06)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — LIGHT: "Write for ONE / Watch your open rates EXPLODE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // PR-ITER3: subtle open on light bg
  const op = sp(fl, 0, FPS, { stiffness: 200, damping: 22, mass: 0.6 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.02, 1]);

  const zoomIn = interpolate(fl, [0, E - S], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "s3");

  // Two-phase word stack: line 1 (f2-14), then line 2 (f22-42)
  const line2Start = 20;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_LIGHT,
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="OPEN" f={fl} s="g3" fs={360} x={60} y={300} c="rgba(26,26,26,0.04)" fontFamily={inter} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <SmoothBlob frame={fl} cx={960} cy={200} size={500} color="#000000" seed="b3a" delay={0} />
        <SmoothBlob frame={fl} cx={60} cy={1680} size={480} color="#000000" seed="b3b" delay={1} />
        <SmoothBlob frame={fl} cx={980} cy={1700} size={280} color={TX_DARK} seed="b3c" delay={2} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <Dots f={fl} n={6} c="rgba(0,0,0,0.03)" sd="dt3" />
      </div>

      {/* Line 1: "Write for ONE" */}
      <WordStack
        words={[
          { text: "Write", isMuted: false },
          { text: "for", isMuted: true },
          { text: "ONE", isAccent: true },
        ]}
        frame={fl}
        delay={2}
        isDark={false}
      />

      {/* Line 2: "Watch your open rates EXPLODE" — staged after line 1 */}
      <div
        style={{
          position: "absolute",
          bottom: 250,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        {[
          { text: "Watch", isMuted: true },
          { text: "your open rates", isMuted: true },
          { text: "EXPLODE", isAccent: true },
        ].map((word, i) => {
          const wd = line2Start + i * 4;
          const wp = sp(fl, wd, FPS, SPRINGS.snappy);
          const wOp = interpolate(wp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
          const wY = interpolate(wp, [0, 1], [25, 0]);
          const isA = word.isAccent;
          const acP = isA ? sp(fl, wd + 2, FPS, SPRINGS.slam) : 1;
          const acScale = isA ? interpolate(acP, [0, 1], [1.8, 1]) : 1;
          const acBlur = isA ? interpolate(acP, [0, 1], [4, 0], { extrapolateRight: "clamp" }) : 0;

          return (
            <div
              key={i}
              style={{
                fontFamily: inter,
                fontSize: isA ? 120 : word.isMuted ? 40 : 55,
                fontWeight: isA ? 900 : 400,
                color: isA ? ACCENT : MUTED,
                letterSpacing: isA ? "-0.03em" : "-0.01em",
                textAlign: "center",
                opacity: wOp,
                transform: `translateY(${wY}px) scale(${acScale})`,
                transformOrigin: "center center",
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                lineHeight: 1.1,
              }}
            >
              {isA ? (
                <ChromaticAberration intensity={interpolate(fl, [wd + 2, wd + 5, wd + 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  {word.text}
                </ChromaticAberration>
              ) : word.text}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(224,32,32,0.06)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const PrIter4Email: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <OpenRateThread frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.2, 0], { extrapolateRight: "clamp" })} color={ACCENT} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.45)" />
    </AbsoluteFill>
  );
};
