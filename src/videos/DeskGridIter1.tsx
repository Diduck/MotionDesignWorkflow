/**
 * DeskGridIter1 — 3 Productivity Hacks (desk-grid template)
 * Iteration 1: Baseline quality test for desk-grid workflow
 */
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
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, Typewriter, SplitReveal, MaskExpand,
  ArcEntrance, PathFollower, sp, SPRINGS,
} from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (from desk-grid template) ──────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const SECONDARY = "#6a8cad";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE RULE: ALWAYS) ─────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PARALLAX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3]; // Z0..Z4
const parallax = (z: number, camX: number, camY: number) => {
  const f = PARALLAX_FACTORS[z] ?? 0;
  return { x: camX * f, y: camY * f };
};
const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const p = parallax(z, cam.wX, cam.wY);
  return { transform: `translate(${p.x}px, ${p.y}px)` };
};
const pxTransform = (z: number, cam: { wX: number; wY: number }, extra: string) => {
  const p = parallax(z, cam.wX, cam.wY);
  return `translate(${p.x}px, ${p.y}px) ${extra}`;
};

// ─── GRID PAPER BACKGROUND ──────────────────────────────────────────────────
const GridPaper: React.FC<{ frame: number }> = ({ frame }) => {
  const spacing = 40;
  const cols = Math.ceil(1080 / spacing) + 1;
  const rows = Math.ceil(1920 / spacing) + 1;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* Grid lines */}
        {Array.from({ length: cols }, (_, i) => (
          <line key={`v${i}`} x1={i * spacing} y1={0} x2={i * spacing} y2={1920}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * spacing} x2={1080} y2={i * spacing}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {/* Intersection dots */}
        {Array.from({ length: cols }, (_, c) =>
          Array.from({ length: rows }, (_, r) => (
            <rect key={`d${c}-${r}`} x={c * spacing - 1} y={r * spacing - 1}
              width={2} height={2} fill={GRID_DOT} />
          ))
        )}
      </svg>
    </div>
  );
};

// ─── TORN NOTE CARD ─────────────────────────────────────────────────────────
const TornNote: React.FC<{
  x: number; y: number; w: number; h: number;
  rotation?: number; frame: number; delay?: number;
}> = ({ x, y, w, h, rotation = 3, frame, delay = 0 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.wobbly);
  const wobble = interpolate(p, [0, 1], [8, 0]);
  const scale = interpolate(p, [0, 1], [0.9, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      transform: `rotate(${rotation + wobble}deg) scale(${scale})`,
      opacity,
    }}>
      {/* Paper card with torn edges */}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {/* Torn edge path */}
        <path
          d={`M10 5 ${Array.from({ length: 20 }, (_, i) => {
            const tx = (i / 20) * w;
            const ty = 2 + Math.sin(i * 1.3) * 4;
            return `L${tx} ${ty}`;
          }).join(" ")} L${w - 5} 5 ${Array.from({ length: 30 }, (_, i) => {
            const ty = (i / 30) * h;
            const tx = w - 3 + Math.sin(i * 0.9) * 3;
            return `L${tx} ${ty}`;
          }).join(" ")} L${w - 5} ${h - 5} ${Array.from({ length: 20 }, (_, i) => {
            const tx = w - (i / 20) * w;
            const ty = h - 2 + Math.sin(i * 1.1) * 4;
            return `L${tx} ${ty}`;
          }).join(" ")} L5 ${h - 5} ${Array.from({ length: 30 }, (_, i) => {
            const ty = h - (i / 30) * h;
            const tx = 3 + Math.sin(i * 0.7) * 3;
            return `L${tx} ${ty}`;
          }).join(" ")} Z`}
          fill={SURFACE}
          filter="drop-shadow(0 8px 15px rgba(0,0,0,0.12))"
        />
      </svg>
      {/* Red thumbtack */}
      <div style={{
        position: "absolute",
        top: -12,
        left: w / 2 - 10,
        width: 20,
        height: 20,
      }}>
        <svg width={20} height={20} viewBox="0 0 20 20">
          <circle cx={10} cy={10} r={8} fill={ACCENT} />
          <circle cx={8} cy={8} r={3} fill="#e85a50" opacity={0.6} />
          <circle cx={10} cy={10} r={2} fill="#8b1a1a" />
        </svg>
      </div>
    </div>
  );
};

// ─── RED STRINGS ────────────────────────────────────────────────────────────
const RedStrings: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2000;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path
        d="M-50 400 C300 350, 600 500, 1130 380"
        fill="none" stroke={STRING_RED} strokeWidth={4}
        strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
        strokeLinecap="round"
      />
      <path
        d="M-30 650 C250 700, 700 550, 1110 700"
        fill="none" stroke={STRING_RED} strokeWidth={3}
        strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
        strokeLinecap="round" opacity={0.8}
      />
    </svg>
  );
};

// ─── LEAF SHADOW OVERLAY ────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("leaf", frame * 0.003, 0) * 15;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.10,
      transform: `translate(${drift}px, ${drift * 0.5}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* Abstract leaf shadows */}
        <ellipse cx={300} cy={400} rx={200} ry={80} fill="#000" transform="rotate(-25 300 400)" />
        <ellipse cx={800} cy={300} rx={150} ry={50} fill="#000" transform="rotate(15 800 300)" />
        <ellipse cx={200} cy={900} rx={180} ry={60} fill="#000" transform="rotate(-10 200 900)" />
        <ellipse cx={700} cy={1100} rx={220} ry={70} fill="#000" transform="rotate(20 700 1100)" />
        <ellipse cx={400} cy={1500} rx={160} ry={55} fill="#000" transform="rotate(-15 400 1500)" />
      </svg>
    </div>
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ x: number; y: number; frame: number; delay: number }> = ({ x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const opacity = interpolate(p, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      <svg width={60} height={30} viewBox="0 0 60 30">
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 3} y={0} width={i % 3 === 0 ? 2 : 1} height={25}
            fill={PRIMARY} opacity={0.7} />
        ))}
        <text x={0} y={30} fontSize={6} fill={MUTED} fontFamily={inter}>4820371</text>
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open spring
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s1");

  // Drift right per template
  const driftX = interpolate(fl, [0, END - START], [0, 4], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX + driftX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — deep bg: grid + leaf shadows + oversized letter */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper frame={fl} />
        <LeafShadows frame={fl} />
        <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-P">
          <div style={{
            position: "absolute", left: 500, top: 100,
            fontFamily: inter, fontWeight: 900, fontSize: 380,
            color: PRIMARY, opacity: 0.07, lineHeight: 1,
          }}>
            P
          </div>
        </MaskExpand>
        <Ghost t="HACK" f={fl} s="dg1gh" fs={300} x={-40} y={500}
          c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — props + red strings */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <RedStrings frame={fl} delay={12} />
        {/* Fountain pen placeholder (top-left) */}
        <div style={{
          position: "absolute", left: 60, top: 130,
          width: 200, height: 40,
          background: `linear-gradient(135deg, #333 0%, #1a1a1a 100%)`,
          borderRadius: 4,
          transform: "rotate(45deg)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }} />
        {/* Paperclip placeholder (bottom-left) */}
        <svg width={40} height={80} style={{ position: "absolute", left: 80, top: 1680 }}>
          <path d="M20 5 L20 60 C20 70, 30 70, 30 60 L30 15 C30 10, 20 10, 20 15 L20 50"
            fill="none" stroke="#b0b0b0" strokeWidth={3} />
        </svg>
      </div>

      {/* Z2 — torn note card */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <TornNote x={540} y={750} w={650} h={700} rotation={2.5} frame={fl} delay={2} />
        <Barcode x={680} y={1050} frame={fl} delay={22} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 260, top: 580 }}>
          <Typewriter
            text="STILL WASTING"
            delay={6}
            speed={1.2}
            fontSize={64}
            fontWeight={900}
            fontFamily={inter}
            color={PRIMARY}
            style={{ letterSpacing: "-0.02em" }}
          />
        </div>
        <div style={{ position: "absolute", left: 280, top: 660 }}>
          <ChromaticAberration intensity={fl > 12 && fl < 30 ? 0.4 : 0}>
            <CharStagger
              text="your mornings?"
              delay={14}
              fontSize={38}
              fontWeight={400}
              fontFamily={playfairIt}
              color={MUTED}
              from="bottom"
              charGap={1}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(212,56,44,0.15)" sd="bk1dg" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Hack1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s2");
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — grid + oversized letter */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper frame={fl} />
        <LeafShadows frame={fl} />
        <MaskExpand delay={2} shape="circle" springConfig={SPRINGS.heavy} id="mask-T">
          <div style={{
            position: "absolute", left: 80, top: 200,
            fontFamily: inter, fontWeight: 900, fontSize: 350,
            color: PRIMARY, opacity: 0.07, lineHeight: 1,
          }}>
            T
          </div>
        </MaskExpand>
        <Ghost t="TIME" f={fl} s="dg2gh" fs={280} x={50} y={600}
          c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — decorative elements */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(180,170,160,0.15)" sd="dt2dg" sp={0.3} />
        {/* Small torn note behind product */}
        <TornNote x={540} y={550} w={400} h={350} rotation={-2} frame={fl} delay={1} />
      </div>

      {/* Z2 — hero product: desk clock placeholder */}
      <div style={{
        position: "absolute", inset: 0,
        ...parallaxStyle(2, cam),
      }}>
        <ArcEntrance delay={4} fromX={400} fromY={-200} springConfig={SPRINGS.heavy}>
          <div style={{
            width: 300, height: 300,
            borderRadius: "50%",
            border: `8px solid ${PRIMARY}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: `radial-gradient(circle, ${SURFACE} 0%, #d8d4cc 100%)`,
            boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
            position: "relative",
          }}>
            {/* Clock face */}
            <svg width={200} height={200} viewBox="0 0 200 200">
              <circle cx={100} cy={100} r={90} fill="none" stroke={PRIMARY} strokeWidth={2} />
              {/* Hour markers */}
              {Array.from({ length: 12 }, (_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 100 + 75 * Math.cos(angle);
                const y1 = 100 + 75 * Math.sin(angle);
                const x2 = 100 + 85 * Math.cos(angle);
                const y2 = 100 + 85 * Math.sin(angle);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={PRIMARY} strokeWidth={i % 3 === 0 ? 3 : 1} />;
              })}
              {/* Hands */}
              <line x1={100} y1={100} x2={100} y2={40} stroke={PRIMARY} strokeWidth={3} strokeLinecap="round" />
              <line x1={100} y1={100} x2={140} y2={90} stroke={ACCENT} strokeWidth={2} strokeLinecap="round" />
              <circle cx={100} cy={100} r={4} fill={ACCENT} />
            </svg>
          </div>
        </ArcEntrance>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1180 }}>
          <ChromaticAberration intensity={fl > 10 && fl < 28 ? 0.5 : 0}>
            <CharStagger
              text="TIME BLOCK"
              delay={10}
              fontSize={72}
              fontWeight={900}
              fontFamily={inter}
              color={ACCENT}
              from="scale"
              charGap={2}
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 220, top: 1270 }}>
          <SplitReveal
            text="everything."
            delay={20}
            fontSize={36}
            fontWeight={400}
            fontFamily={playfairIt}
            color={PRIMARY}
            springConfig={SPRINGS.gentle}
            style={{ fontStyle: "italic" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk2dg" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Hack2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "s3");
  const driftLeft = interpolate(fl, [0, END - START], [0, -5], { extrapolateRight: "clamp" });
  const microZoom = interpolate(fl, [0, END - START], [1, 1.02], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * microZoom * cam.wZ}) translate(${cam.wX + driftLeft}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <GridPaper frame={fl} />
        <LeafShadows frame={fl} />
        <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-D">
          <div style={{
            position: "absolute", left: 550, top: 150,
            fontFamily: inter, fontWeight: 900, fontSize: 380,
            color: PRIMARY, opacity: 0.07, lineHeight: 1,
          }}>
            D
          </div>
        </MaskExpand>
        <Ghost t="FOCUS" f={fl} s="dg3gh" fs={300} x={-60} y={450}
          c="rgba(26,26,26,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — torn note + strings */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <TornNote x={540} y={600} w={500} h={400} rotation={-1.5} frame={fl} delay={1} />
        <RedStrings frame={fl} delay={8} />
      </div>

      {/* Z2 — hero: headphones placeholder */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(2, cam) }}>
        <ArcEntrance delay={4} fromX={-350} fromY={200} springConfig={SPRINGS.heavy}>
          <div style={{ position: "relative" }}>
            {/* Headphones SVG */}
            <svg width={400} height={350} viewBox="0 0 400 350">
              {/* Band */}
              <path d="M80 180 C80 60, 320 60, 320 180"
                fill="none" stroke={PRIMARY} strokeWidth={12} strokeLinecap="round" />
              {/* Left cup */}
              <rect x={50} y={160} width={60} height={90} rx={15}
                fill={PRIMARY} stroke={SURFACE} strokeWidth={2} />
              <rect x={60} y={170} width={40} height={70} rx={10}
                fill={SURFACE} opacity={0.3} />
              {/* Right cup */}
              <rect x={290} y={160} width={60} height={90} rx={15}
                fill={PRIMARY} stroke={SURFACE} strokeWidth={2} />
              <rect x={300} y={170} width={40} height={70} rx={10}
                fill={SURFACE} opacity={0.3} />
              {/* Padding */}
              <ellipse cx={80} cy={205} rx={25} ry={35} fill={SURFACE} opacity={0.5} />
              <ellipse cx={320} cy={205} rx={25} ry={35} fill={SURFACE} opacity={0.5} />
            </svg>
          </div>
        </ArcEntrance>
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1200 }}>
          <ChromaticAberration intensity={fl > 12 && fl < 30 ? 0.5 : 0}>
            <CharStagger
              text="DEEP WORK"
              delay={12}
              fontSize={72}
              fontWeight={900}
              fontFamily={inter}
              color={ACCENT}
              from="scale"
              charGap={2}
              springConfig={SPRINGS.elastic}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 220, top: 1300 }}>
          <SplitReveal
            text="no distractions."
            delay={22}
            fontSize={32}
            fontWeight={400}
            fontFamily={playfairIt}
            color={MUTED}
            springConfig={SPRINGS.gentle}
            style={{ fontStyle: "italic" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(212,56,44,0.12)" sd="bk3dg" />
        <Dots f={fl} n={8} c="rgba(180,170,160,0.1)" sd="dt3dg" sp={0.3} />
      </div>
    </AbsoluteFill>
  );
};

// ─── RIBBON WIPE TRANSITION ─────────────────────────────────────────────────
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 18,
}) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;

  const progress = interpolate(fl, [0, duration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50 }}>
      {[0, 4, 8].map((stagger, i) => {
        const p = interpolate(fl, [stagger, stagger + duration * 0.6], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const y = 300 + i * 500;
        return (
          <div key={i} style={{
            position: "absolute",
            left: -200 + p * 1480,
            top: y,
            width: 1480,
            height: 8,
            backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.9, 0.9, 0]),
            transform: `rotate(${-5 + i * 5}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter1: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Hack1 frame={frame} />
      <Scene3Hack2 frame={frame} />

      {/* Ribbon wipe transitions */}
      <RibbonWipe frame={frame} start={40} duration={16} />
      <RibbonWipe frame={frame} start={88} duration={16} />

      {/* Thread element — hack counter */}
      <div style={{ position: "absolute", right: 80, top: 80, zIndex: 15 }}>
        {(() => {
          let hackNum = 0;
          if (frame < 44) hackNum = 0;
          else if (frame < 92) hackNum = 1;
          else hackNum = 2;
          if (hackNum === 0) return null;

          const p = sp(frame, hackNum === 1 ? 44 : 92, FPS, SPRINGS.snappy);
          const scale = interpolate(p, [0, 1], [0.5, 1]);
          const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

          return (
            <div style={{
              transform: `scale(${scale})`,
              opacity,
              padding: "8px 16px",
              border: `2px solid ${ACCENT}`,
              borderRadius: 6,
              backgroundColor: "rgba(240,237,232,0.9)",
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 28,
                color: ACCENT,
              }}>
                #{hackNum}
              </span>
            </div>
          );
        })()}
      </div>

      {/* Global effects stack (BIBLE rules) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,248,230,0.8)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [40, 48], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [88, 96], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.15} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.15)" />
    </AbsoluteFill>
  );
};
