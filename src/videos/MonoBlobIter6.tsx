import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  sp,
  CharStagger,
  SplitReveal,
  SPRINGS,
} from "../lib/toolkit";
import type { SpringConfig } from "../lib/toolkit";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ChromaticAberration,
  ScanLineFlash,
} from "../lib/effects";

const { fontFamily: outfit } = loadOutfit();
const { fontFamily: inter } = loadInter();

const PALETTE = {
  BG: "#f2f2f2",
  PRIMARY: "#1a1a1a",
  SECONDARY: "#888888",
  TERTIARY: "#b0b0b0",
  BLOB: "#0a0a0a",
  GRID_DOTS: "#c8c8c8",
  GRID_LINES: "#e0e0e0",
};

const ML = 240;
const MR = 240;
const MT = 320;
const MB = 320;

/* ── Organic Blob SVG paths (asymmetric, 8 control points, cubics) ── */
const BLOB_PATHS = [
  "M120,10 C190,0 260,50 280,120 C300,190 270,270 200,290 C130,310 50,280 20,210 C-10,140 30,60 80,30 C95,20 105,15 120,10Z",
  "M100,5 C170,-15 250,30 290,100 C330,170 310,260 240,300 C170,340 70,310 25,240 C-20,170 0,80 50,35 C65,20 85,10 100,5Z",
  "M130,15 C200,-10 280,40 310,110 C340,180 300,280 230,310 C160,340 60,300 20,230 C-20,160 10,70 70,30 C90,18 110,15 130,15Z",
];

const OrganicBlob: React.FC<{
  x: number;
  y: number;
  size: number;
  pathIndex: number;
  frame: number;
  seed: string;
}> = ({ x, y, size, pathIndex, frame, seed }) => {
  const morph = noise2D(seed, frame / 200, 0) * 6;
  const rot = noise2D(seed + "r", 0, frame / 300) * 8;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 320 320"
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        transform: `rotate(${rot}deg) translate(${morph}px, ${morph * 0.7}px)`,
        filter: "blur(20px)",
      }}
    >
      <path d={BLOB_PATHS[pathIndex % BLOB_PATHS.length]} fill={PALETTE.BLOB} />
    </svg>
  );
};

/* ── Dot Grid Circle ── */
const DotGridCircle: React.FC<{
  cx: number;
  cy: number;
  diameter: number;
  frame: number;
  seed: string;
  delay?: number;
}> = ({ cx, cy, diameter, frame, seed, delay = 0 }) => {
  const r = diameter / 2;
  const spacing = 14;
  const dots: React.ReactNode[] = [];
  const prog = sp(frame, delay, 24, SPRINGS.gentle);
  const drift = noise2D(seed, frame / 400, 0) * 3;

  for (let gx = -r; gx <= r; gx += spacing) {
    for (let gy = -r; gy <= r; gy += spacing) {
      if (gx * gx + gy * gy <= r * r) {
        dots.push(
          <circle
            key={`${gx}_${gy}`}
            cx={cx + gx + drift}
            cy={cy + gy + drift * 0.6}
            r={1.8}
            fill={PALETTE.GRID_DOTS}
            opacity={prog * 0.7}
          />
        );
      }
    }
  }
  return (
    <svg
      width={1320}
      height={2160}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
    >
      {dots}
    </svg>
  );
};

/* ── Dashed Selection Box ── */
const DashedBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  frame: number;
  delay: number;
}> = ({ x, y, w, h, frame, delay }) => {
  const prog = sp(frame, delay, 24, SPRINGS.snappy);
  const dashOffset = frame * 0.6;
  return (
    <svg
      width={1320}
      height={2160}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
    >
      <rect
        x={x}
        y={y}
        width={w * prog}
        height={h * prog}
        rx={4}
        fill="none"
        stroke={PALETTE.PRIMARY}
        strokeWidth={2}
        strokeDasharray="8 6"
        strokeDashoffset={dashOffset}
        opacity={prog}
      />
      {/* Cursor arrow at bottom-right */}
      <g
        transform={`translate(${x + w * prog - 8}, ${y + h * prog - 8}) scale(${prog})`}
        opacity={prog}
      >
        <path
          d="M0 0 L12 12 L8 12 L12 20 L8 20 L4 12 L0 12Z"
          fill={PALETTE.PRIMARY}
          transform="scale(0.9)"
        />
      </g>
    </svg>
  );
};

/* ── SVG Crosshair ── */
const Crosshair: React.FC<{
  cx: number;
  cy: number;
  size: number;
  frame: number;
  delay: number;
}> = ({ cx, cy, size, frame, delay }) => {
  const prog = sp(frame, delay, 24, SPRINGS.snappy);
  const rot = interpolate(prog, [0, 1], [-90, 0], {
    easing: Easing.out(Easing.cubic),
  });
  const r = size / 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        transform: `rotate(${rot}deg)`,
        opacity: prog,
        pointerEvents: "none",
      }}
    >
      {/* Concentric circles */}
      {[0.9, 0.6, 0.3].map((s, i) => (
        <circle
          key={i}
          cx={r}
          cy={r}
          r={r * s}
          fill="none"
          stroke={PALETTE.PRIMARY}
          strokeWidth={2}
          opacity={0.5 + i * 0.15}
        />
      ))}
      {/* Cross lines */}
      <line x1={r} y1={10} x2={r} y2={size - 10} stroke={PALETTE.PRIMARY} strokeWidth={2} />
      <line x1={10} y1={r} x2={size - 10} y2={r} stroke={PALETTE.PRIMARY} strokeWidth={2} />
    </svg>
  );
};

/* ── SVG Curly Braces ── */
const CurlyBraces: React.FC<{
  cx: number;
  cy: number;
  height: number;
  gap: number;
  frame: number;
  delay: number;
}> = ({ cx, cy, height, gap, frame, delay }) => {
  const prog = sp(frame, delay, 24, SPRINGS.elastic);
  const h2 = height / 2;
  const leftX = cx - gap / 2;
  const rightX = cx + gap / 2;
  const scX = interpolate(prog, [0, 1], [0, 1], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <svg
      width={1320}
      height={2160}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        pointerEvents: "none",
        opacity: prog,
      }}
    >
      <g transform={`translate(${leftX}, ${cy}) scale(${scX}, 1)`}>
        <path
          d={`M0,${-h2} C-30,${-h2} -40,${-h2 * 0.5} -40,0 C-40,${h2 * 0.5} -30,${h2} 0,${h2}`}
          fill="none"
          stroke={PALETTE.PRIMARY}
          strokeWidth={3}
          transform={`translate(${-leftX + cx - gap / 2}, 0) scale(-1,1) translate(${leftX - cx + gap / 2}, 0)`}
        />
      </g>
      {/* Left brace */}
      <path
        d={`M${leftX},${cy - h2} C${leftX - 35},${cy - h2} ${leftX - 50},${cy - h2 * 0.4} ${leftX - 50},${cy} C${leftX - 50},${cy + h2 * 0.4} ${leftX - 35},${cy + h2} ${leftX},${cy + h2}`}
        fill="none"
        stroke={PALETTE.PRIMARY}
        strokeWidth={3}
        opacity={prog}
        transform={`translate(${cx}, ${cy}) scale(${scX}, 1) translate(${-cx}, ${-cy})`}
      />
      {/* Right brace */}
      <path
        d={`M${rightX},${cy - h2} C${rightX + 35},${cy - h2} ${rightX + 50},${cy - h2 * 0.4} ${rightX + 50},${cy} C${rightX + 50},${cy + h2 * 0.4} ${rightX + 35},${cy + h2} ${rightX},${cy + h2}`}
        fill="none"
        stroke={PALETTE.PRIMARY}
        strokeWidth={3}
        opacity={prog}
        transform={`translate(${cx}, ${cy}) scale(${scX}, 1) translate(${-cx}, ${-cy})`}
      />
    </svg>
  );
};

/* ═══════════════ SCENE 1 — Hook: Domine son marché ═══════════════ */
const S1_Hook: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const local = f;
  const enter = sp(f, 0, fps, SPRINGS.snappy);

  // Exit (scene ends ~82, overlap at 80)
  const exit = interpolate(f, [72, 82], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const exitY = interpolate(f, [72, 82], [0, -60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Image entry — scale up snappy
  const imgScale = interpolate(sp(f, 4, fps, SPRINGS.snappy), [0, 1], [0.3, 1], {
    easing: Easing.out(Easing.cubic),
  });
  const imgOp = sp(f, 2, fps, SPRINGS.snappy);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: exit }}>
      {/* Z1 — Dot grid circle behind figure */}
      <DotGridCircle cx={660} cy={680} diameter={380} frame={f} seed="dg1" delay={6} />

      {/* Z2 — Crown figure image */}
      <div
        style={{
          position: "absolute",
          left: 660 - 192,
          top: 380,
          width: 384,
          height: 512,
          transform: `scale(${imgScale}) translateY(${exitY}px)`,
          opacity: imgOp,
          transformOrigin: "center bottom",
        }}
      >
        <Img
          src={staticFile("generated/mono-blob-iter6-crown-figure.png")}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>

      {/* Z3 — Text overlapping figure lower body (TEXTE-VISUEL PROXIMITY) */}
      <div
        style={{
          position: "absolute",
          left: ML,
          right: MR,
          top: 760,
          textAlign: "center",
          transform: `translateY(${exitY}px)`,
        }}
      >
        <ChromaticAberration intensity={interpolate(enter, [0, 1], [0, 3])}>
          <CharStagger
            text="domine"
            delay={6}
            charGap={2}
            fontSize={88}
            fontWeight={800}
            fontFamily={outfit}
            color={PALETTE.PRIMARY}
            from="scale"
          />
        </ChromaticAberration>
        <div style={{ marginTop: 8 }}>
          <CharStagger
            text="son marché"
            delay={14}
            charGap={2}
            fontSize={44}
            fontWeight={300}
            fontFamily={outfit}
            color={PALETTE.SECONDARY}
            from="scale"
          />
        </div>
      </div>
    </div>
  );
};

/* ═══════════════ SCENE 2 — Bridge: Point commun ═══════════════ */
const S2_Bridge: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const local = f - 80;
  const visible = f >= 78;
  if (!visible) return null;

  const enter = sp(f, 80, fps, SPRINGS.snappy);
  const exit = interpolate(f, [154, 164], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const exitScale = interpolate(f, [154, 164], [1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Typewriter effect — manual for variety from previous iters
  const typeDelay = 90;
  const text1 = "un point";
  const text2 = "commun";
  const t1Prog = interpolate(f, [typeDelay, typeDelay + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const t2Prog = interpolate(f, [typeDelay + 12, typeDelay + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const t1Chars = Math.floor(t1Prog * text1.length);
  const t2Chars = Math.floor(t2Prog * text2.length);

  // Cursor blink
  const cursorOn = Math.floor(f / 6) % 2 === 0;
  const showCursor1 = f >= typeDelay && f < typeDelay + 20;
  const showCursor2 = f >= typeDelay + 12 && f < typeDelay + 30;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: exit,
        transform: `scale(${exitScale})`,
      }}
    >
      {/* Z2 — Dashed box */}
      <DashedBox x={340} y={580} w={340} h={220} frame={f} delay={82} />

      {/* Z2 — Crosshair behind box */}
      <Crosshair cx={660} cy={540} size={300} frame={f} delay={84} />

      {/* Z3 — Text inside dashed area */}
      <div
        style={{
          position: "absolute",
          left: ML,
          right: MR,
          top: 620,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: outfit,
            fontWeight: 400,
            fontSize: 40,
            color: PALETTE.SECONDARY,
            lineHeight: 1.0,
            letterSpacing: 1,
          }}
        >
          {text1.slice(0, t1Chars)}
          {showCursor1 && cursorOn && (
            <span style={{ color: PALETTE.TERTIARY }}>|</span>
          )}
        </div>
        <div style={{ marginTop: 6 }}>
          <ChromaticAberration intensity={interpolate(t2Prog, [0, 1], [0, 2.5])}>
            <span
              style={{
                fontFamily: outfit,
                fontWeight: 800,
                fontSize: 82,
                color: PALETTE.PRIMARY,
                lineHeight: 0.95,
              }}
            >
              {text2.slice(0, t2Chars)}
              {showCursor2 && cursorOn && (
                <span style={{ color: PALETTE.TERTIARY, fontWeight: 400, fontSize: 40 }}>
                  |
                </span>
              )}
            </span>
          </ChromaticAberration>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════ SCENE 3 — Reveal: Catégorie pas produit ═══════════════ */
const S3_Reveal: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const visible = f >= 160;
  if (!visible) return null;

  const enter = sp(f, 162, fps, SPRINGS.snappy);

  // Strikethrough on "produit" for emphasis
  const strikeW = interpolate(f, [194, 206], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ position: "absolute", inset: 0, opacity: enter }}>
      {/* Z2 — Curly braces framing text */}
      <CurlyBraces cx={660} cy={820} height={400} gap={600} frame={f} delay={164} />

      {/* Z3 — Stacked text column */}
      <div
        style={{
          position: "absolute",
          left: ML,
          right: MR,
          top: 660,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <ChromaticAberration intensity={interpolate(enter, [0, 1], [0, 3.5])}>
          <SplitReveal
            text="catégorie"
            delay={164}
            fontSize={96}
            fontWeight={800}
            fontFamily={outfit}
            color={PALETTE.PRIMARY}
            axis="vertical"
            distance={50}
            springConfig={SPRINGS.elastic}
          />
        </ChromaticAberration>

        <div style={{ marginTop: 14 }}>
          <SplitReveal
            text="pas un"
            delay={174}
            fontSize={36}
            fontWeight={400}
            fontFamily={outfit}
            color={PALETTE.SECONDARY}
            axis="vertical"
            distance={30}
            springConfig={SPRINGS.gentle}
          />
        </div>

        <div style={{ position: "relative", marginTop: 10 }}>
          <SplitReveal
            text="produit"
            delay={180}
            fontSize={52}
            fontWeight={300}
            fontFamily={outfit}
            color={PALETTE.SECONDARY}
            axis="vertical"
            distance={35}
            springConfig={SPRINGS.gentle}
          />
          {/* Strikethrough line */}
          <div
            style={{
              position: "absolute",
              top: "52%",
              left: "10%",
              width: `${strikeW}%`,
              height: 3,
              background: PALETTE.PRIMARY,
              borderRadius: 2,
              transformOrigin: "left center",
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* ═══════════════ MAIN COMPONENT ═══════════════ */
export const MonoBlobIter6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Camera wander — 4 axes driven by noise2D (MANDATORY)
  const wX = noise2D("wX", frame / 250, 0) * 18;
  const wY = noise2D("wY", 0, frame / 280) * 14;
  const wR = noise2D("wR", frame / 300, 0.5) * 0.7;
  const wZ = 1 + noise2D("wZ", frame / 350, 1) * 0.012;

  // Camera open spring — blur + scale resolving in 6-8 frames
  const camOpen = interpolate(frame, [0, 7], [0, 1], { extrapolateRight: "clamp" });
  const camBlur = interpolate(camOpen, [0, 1], [4, 0]);
  const camScale = interpolate(camOpen, [0, 1], [1.08, 1], {
    easing: Easing.out(Easing.cubic),
  });

  // Camera exit accelerate (last 8 frames)
  const camExit = interpolate(frame, [232, 240], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const camExitBlur = camExit * 6;
  const camExitScale = 1 - camExit * 0.04;

  // 5 Z-layers with parallax multipliers
  const Z = [0.15, 0.3, 0.55, 0, -0.3];

  // Global light leak progress
  const llProg = interpolate(frame, [0, 240], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.BG }}>
      {/* Camera wrapper div */}
      <div
        style={{
          transform: `translate(${wX}px, ${wY}px) rotate(${wR}deg) scale(${wZ * camScale * camExitScale})`,
          filter: `blur(${camBlur + camExitBlur}px)`,
          position: "absolute",
          inset: -120,
          width: 1320,
          height: 2160,
        }}
      >
        {/* ─── Z0 — Deep background blobs ─── */}
        <div style={{ transform: `translate(${wX * Z[0]}px, ${wY * Z[0]}px)` }}>
          {/* S2 blob bottom-right */}
          <OrganicBlob x={1250} y={1900} size={340} pathIndex={1} frame={frame} seed="b0a" />
          {/* S3 blob bottom-left */}
          <OrganicBlob x={70} y={1800} size={320} pathIndex={2} frame={frame} seed="b0b" />
        </div>

        {/* ─── Z1 — Mid background (dot grids) ─── */}
        <div style={{ transform: `translate(${wX * Z[1]}px, ${wY * Z[1]}px)` }}>
          {frame < 84 && (
            <DotGridCircle cx={660} cy={680} diameter={380} frame={frame} seed="dg1" delay={6} />
          )}
          {frame >= 160 && (
            <DotGridCircle cx={500} cy={800} diameter={420} frame={frame} seed="dg3" delay={164} />
          )}
        </div>

        {/* ─── Z2 — Content layer ─── */}
        <div style={{ transform: `translate(${wX * Z[2]}px, ${wY * Z[2]}px)` }}>
          <S1_Hook f={frame} fps={fps} />
          <S2_Bridge f={frame} fps={fps} />
          <S3_Reveal f={frame} fps={fps} />
        </div>

        {/* ─── Z3 — Text anchored (no parallax) ─── */}
        <div>
          {/* Watermark */}
          <div
            style={{
              position: "absolute",
              bottom: MB + 20,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: inter,
              fontWeight: 400,
              fontSize: 20,
              color: PALETTE.TERTIARY,
              letterSpacing: 2,
              opacity: interpolate(frame, [20, 35], [0, 0.6], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }),
            }}
          >
            @monoblob
          </div>
        </div>

        {/* ─── Z4 — Foreground blobs ─── */}
        <div style={{ transform: `translate(${wX * Z[4]}px, ${wY * Z[4]}px)` }}>
          {/* S1 blob top-left (55% off-screen) */}
          <OrganicBlob x={-50} y={-40} size={280} pathIndex={0} frame={frame} seed="b4a" />
          {/* S2 blob top-right */}
          {frame >= 78 && (
            <OrganicBlob x={1260} y={-30} size={240} pathIndex={2} frame={frame} seed="b4b" />
          )}
        </div>
      </div>

      {/* ─── Mandatory Effects ─── */}
      <Grain opacity={0.03} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.08)" />
      <Ghost t="domine" f={frame} s="g1" fs={280} x={-60} y={400} r={-2} c="rgba(26,26,26,0.04)" fontFamily={outfit} />
      <Ghost t="catégorie" f={frame} s="g2" fs={240} x={80} y={1100} r={1.5} c="rgba(26,26,26,0.03)" fontFamily={outfit} />
      <Dots f={frame} n={12} c={PALETTE.GRID_DOTS} sp={0.4} sd="dt" />
      <Bokeh f={frame} n={5} c="rgba(200,200,200,0.25)" sd="bk" />
      <LightLeak progress={llProg} color="rgba(255,255,255,0.06)" />
      <ScanLineFlash progress={interpolate(frame, [0, 240], [0, 1])} />
    </AbsoluteFill>
  );
};