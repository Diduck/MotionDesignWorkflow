/**
 * Iter4Hustle2 — 5 Rules of Wealth (Golden Hustle template)
 * Iteration 4: Applies ALL improvements from boucles 1-3
 * Key improvements:
 * - Silhouette uses AI-style detailed SVG (20+ control points, detail)
 * - DOUBLE drop-shadow neon glow everywhere
 * - Blob transition with organic noise-based path
 * - Headlines at 100-130px (not 72px)
 * - Lower third filled with decorative elements
 * - Number formatting with commas
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash } from "../lib/effects";
import { CharStagger, SplitReveal, CounterRoll, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const BLOB_FEATHER = "#6B5A1A";

const FPS = 24;

// ─── CAMERA (always) ────────────────────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("cX", frame * 0.012, 0) * 10,
  wY: noise2D("cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── DETAILED BUSINESSMAN SILHOUETTE (20+ control points per BIBLE) ─────────
const DetailedSilhouette: React.FC<{
  width: number; height: number; frame: number; pose?: "standing" | "confident";
}> = ({ width, height, frame, pose = "standing" }) => {
  const neonPulse = 0.4 + Math.sin(frame * 0.1) * 0.1;
  const breathe = Math.sin(frame * 0.06) * 1.5;

  return (
    <svg viewBox="0 0 500 1100" width={width} height={height} style={{ transform: `translateY(${breathe}px)` }}>
      <defs>
        {/* DOUBLE drop-shadow per BIBLE rule */}
        <filter id="neon-dbl">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.6" />
          <feDropShadow dx="0" dy="0" stdDeviation="25" floodColor={NEON} floodOpacity="0.25" />
        </filter>
        <filter id="neon-dbl-strong">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor={NEON} floodOpacity="0.7" />
          <feDropShadow dx="0" dy="0" stdDeviation="35" floodColor={NEON} floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Main body — high detail suit silhouette */}
      <path
        d={pose === "confident"
          ? `M250 55 C270 55, 300 65, 320 85 L335 120 L355 175 L380 250 L410 320 L430 290 L445 300 L420 360 L395 330 L375 380 L365 450 L375 550 L380 650 L385 750 L375 850 L355 950 L330 1000 L300 1010 L280 900 L265 780 L250 900 L235 1010 L205 1000 L180 950 L165 850 L155 750 L160 650 L165 550 L175 450 L155 380 L130 330 L105 360 L80 300 L95 290 L120 320 L150 250 L175 175 L195 120 L210 85 C230 65, 250 55, 250 55Z`
          : `M250 55 C275 55, 310 70, 325 95 L340 140 L355 200 L370 280 L380 360 L375 450 L370 550 L375 650 L380 750 L375 850 L360 950 L340 1020 L310 1040 L285 950 L270 850 L255 950 L240 1040 L210 1020 L195 950 L180 850 L175 750 L180 650 L175 550 L170 450 L165 360 L175 280 L190 200 L205 140 L220 95 C235 70, 250 55, 250 55Z`
        }
        fill="#080604"
      />

      {/* Neon edge stroke — SIGNATURE ELEMENT */}
      <path
        d={pose === "confident"
          ? `M250 55 C270 55, 300 65, 320 85 L335 120 L355 175 L380 250 L410 320 L430 290 L445 300 L420 360 L395 330 L375 380 L365 450 L375 550 L380 650 L385 750 L375 850 L355 950 L330 1000 L300 1010 L280 900 L265 780 L250 900 L235 1010 L205 1000 L180 950 L165 850 L155 750 L160 650 L165 550 L175 450 L155 380 L130 330 L105 360 L80 300 L95 290 L120 320 L150 250 L175 175 L195 120 L210 85 C230 65, 250 55, 250 55Z`
          : `M250 55 C275 55, 310 70, 325 95 L340 140 L355 200 L370 280 L380 360 L375 450 L370 550 L375 650 L380 750 L375 850 L360 950 L340 1020 L310 1040 L285 950 L270 850 L255 950 L240 1040 L210 1020 L195 950 L180 850 L175 750 L180 650 L175 550 L170 450 L165 360 L175 280 L190 200 L205 140 L220 95 C235 70, 250 55, 250 55Z`
        }
        fill="none"
        stroke={NEON}
        strokeWidth={4}
        opacity={neonPulse}
        filter="url(#neon-dbl-strong)"
      />

      {/* Head */}
      <ellipse cx="250" cy="35" rx="35" ry="38" fill="#080604" />
      <ellipse cx="250" cy="35" rx="35" ry="38" fill="none" stroke={NEON} strokeWidth={4} filter="url(#neon-dbl)" opacity={neonPulse} />

      {/* Suit collar / lapels — white negative space */}
      <path d="M220 100 L250 160 L280 100" fill="none" stroke={TX_WHITE} strokeWidth={2} opacity={0.5} />
      {/* Tie */}
      <path d="M245 130 L250 250 L255 130" fill="#080604" stroke={TX_WHITE} strokeWidth={0.8} opacity={0.3} />
      {/* Belt */}
      <rect x="200" y="420" width="100" height="10" rx="3" fill="#111" stroke={NEON} strokeWidth={1} opacity={0.3} />
      {/* Pocket square */}
      <polygon points="310,170 325,170 320,155 315,155" fill={TX_WHITE} opacity={0.3} />
      {/* Shoe details */}
      <path d="M310 1020 L315 1045 L340 1050 L360 1040" fill="#050505" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
      <path d="M240 1020 L235 1045 L210 1050 L195 1040" fill="#050505" stroke={NEON} strokeWidth={1.5} opacity={0.3} />
    </svg>
  );
};

// ─── ORGANIC BLOB TRANSITION (noise-based, NOT circle()) ─────────────────────
const OrganicBlob: React.FC<{
  frame: number; start: number; duration?: number; label?: string;
}> = ({ frame, start, duration = 28, label }) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;

  const expandEnd = duration * 0.4;
  const holdEnd = expandEnd + duration * 0.25;

  let radius: number;
  if (fl < expandEnd) {
    radius = interpolate(fl, [0, expandEnd], [0, 1200], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (fl < holdEnd) {
    radius = 1200;
  } else {
    radius = interpolate(fl, [holdEnd, duration], [1200, 0], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }

  if (radius < 5) return null;

  // Generate organic blob path with 20 points + noise modulation
  const cx = 540;
  const cy = 960;
  const points = 20;
  const pathPoints = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const noiseVal = noise2D(`blob-${i}`, fl * 0.03, i * 0.5);
    const r = radius * (0.85 + noiseVal * 0.2);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    return `${x},${y}`;
  });

  const pathD = `M${pathPoints[0]} ${pathPoints.slice(1).map((p) => `L${p}`).join(" ")} Z`;

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      {/* Feather layer (larger, blurred) — per BIBLE */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path
          d={(() => {
            const featherPoints = Array.from({ length: points }, (_, i) => {
              const angle = (i / points) * Math.PI * 2;
              const noiseVal = noise2D(`blob-${i}`, fl * 0.03, i * 0.5);
              const r = (radius + 15) * (0.85 + noiseVal * 0.2);
              return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
            });
            return `M${featherPoints[0]} ${featherPoints.slice(1).map((p) => `L${p}`).join(" ")} Z`;
          })()}
          fill={BLOB_FEATHER}
          filter="url(#blob-blur)"
          opacity={0.6}
        />
        <defs>
          <filter id="blob-blur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
      </svg>

      {/* Main blob */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={pathD} fill={BLOB_COLOR} />
      </svg>

      {/* Label during hold phase */}
      {label && fl >= expandEnd && fl < holdEnd && (
        <div
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            zIndex: 101,
          }}
        >
          <span style={{ fontFamily: inter, fontWeight: 300, fontSize: 90, color: TX_WHITE }}>
            {label.split(" ")[0]}{" "}
          </span>
          <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 90, color: TX_PRIMARY }}>
            {label.split(" ").slice(1).join(" ")}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── NUMBERED CARD (with dark fill + strong glow) ───────────────────────────
const NumberedCard: React.FC<{
  num: number; x: number; y: number; frame: number; delay: number;
}> = ({ num, x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const op = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const slideX = interpolate(p, [0, 1], [num % 2 === 0 ? 160 : -160, 0]);
  const glowOp = 0.3 + Math.sin(frame * 0.13 + num) * 0.15;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 135,
        top: y - 135,
        width: 270,
        height: 270,
        border: `6px solid ${NEON}`,
        borderRadius: 18,
        backgroundColor: "rgba(10,8,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale}) translateX(${slideX}px)`,
        opacity: op,
        boxShadow: `0 0 27px 9px rgba(255,228,77,${glowOp}), 0 0 60px 15px rgba(255,228,77,${glowOp * 0.3})`,
      }}
    >
      <span
        style={{
          fontFamily: inter,
          fontWeight: 800,
          fontSize: 162,
          color: TX_WHITE,
          textShadow: `0 2px 18px rgba(0,0,0,0.65), 0 0 30px rgba(255,228,77,0.2)`,
        }}
      >
        {num}
      </span>
    </div>
  );
};

// ─── DECORATIVE LOWER ELEMENT ───────────────────────────────────────────────
const LowerDecoration: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div style={{ position: "absolute", left: 180, bottom: 120, right: 180, opacity: p }}>
      {/* Progress-like horizontal line */}
      <div style={{ width: "100%", height: 2, backgroundColor: NEON, opacity: 0.3, borderRadius: 1 }}>
        <div
          style={{
            width: `${p * 60}%`,
            height: "100%",
            backgroundColor: NEON,
            opacity: 0.7,
            borderRadius: 1,
          }}
        />
      </div>
      {/* Small decorative dots */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: NEON,
              opacity: i <= Math.ceil(p * 5) ? 0.5 : 0.1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame);
  const silP = sp(fl, 3, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="WEALTH" f={fl} s="g1" fs={320} x={-50} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z2 — LARGE silhouette (60-80% frame height per template) */}
      <div
        style={{
          position: "absolute",
          left: 165,
          top: 80,
          transform: pxT(2, cam, `scale(${interpolate(silP, [0, 1], [0.85, 1])})`),
          opacity: interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <DetailedSilhouette width={550} height={1210} frame={fl} pose="confident" />
      </div>

      {/* Z3 — text at 120px+ */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <SplitReveal
            text="STOP WASTING"
            delay={6}
            fontSize={120}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1490 }}>
          {(() => {
            const ap = sp(fl, 12, FPS, SPRINGS.elastic);
            return (
              <div style={{
                fontFamily: bebas, fontSize: 140, fontWeight: 900, color: TX_WHITE,
                transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                transformOrigin: "center center",
                filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
              }}>
                TIME
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk1" />
      </div>

      <LowerDecoration frame={fl} delay={16} />
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 98;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="RULES" f={fl} s="g2" fs={300} x={40} y={500} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      {/* Z1 — hourglass */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <svg
          style={{ position: "absolute", left: 320, top: 350, opacity: 0.35 }}
          width={440} height={660} viewBox="0 0 220 330"
        >
          <path d="M40 10 L180 10 L130 155 L180 320 L40 320 L90 155 Z" fill="none" stroke={NEON} strokeWidth={3} />
          <path d="M90 155 L110 230 L130 155 Z" fill={TX_PRIMARY} opacity={0.4} />
        </svg>
      </div>

      {/* Z2 — numbered cards 1-5 zigzag */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <NumberedCard num={1} x={280} y={280} frame={fl} delay={4} />
        <NumberedCard num={2} x={720} y={530} frame={fl} delay={6} />
        <NumberedCard num={3} x={320} y={780} frame={fl} delay={8} />
        <NumberedCard num={4} x={700} y={1030} frame={fl} delay={10} />
        <NumberedCard num={5} x={340} y={1280} frame={fl} delay={12} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1500 }}>
          <CharStagger
            text="WEALTH RULES"
            delay={14}
            fontSize={110}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c={NEON} sd="bk2" />
        <Dots f={fl} n={10} c="rgba(255,228,77,0.12)" sd="dt2" />
      </div>

      <LowerDecoration frame={fl} delay={18} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 94, E = 150;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCamera(frame);
  const zoom = interpolate(fl, [0, E - S], [1, 1.15], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const silP = sp(fl, 3, FPS, SPRINGS.heavy);

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur + xBlur}px)`,
        transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="INVEST" f={fl} s="g3" fs={350} x={-40} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(255,228,77,0.1)" sd="dt3" />
      </div>

      {/* Z2 — standing silhouette, LARGE */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 50,
          transform: pxT(2, cam, `scale(${interpolate(silP, [0, 1], [0.8, 1])})`),
          opacity: interpolate(silP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <DetailedSilhouette width={500} height={1100} frame={fl} pose="standing" />
        {/* Neon spiral around hand */}
        {(() => {
          const angle = (fl * 3 * Math.PI) / 180;
          const r = 70 + Math.sin(fl * 0.05) * 15;
          return (
            <div
              style={{
                position: "absolute",
                left: 380 + Math.cos(angle) * r,
                top: 200 + Math.sin(angle) * r,
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: NEON,
                filter: `drop-shadow(0 0 8px ${NEON}) drop-shadow(0 0 16px rgba(255,228,77,0.3))`,
              }}
            />
          );
        })()}
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1320 }}>
          <SplitReveal
            text="INVEST EARLY"
            delay={8}
            fontSize={120}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1460 }}>
          {(() => {
            const ap = sp(fl, 14, FPS, SPRINGS.elastic);
            return (
              <div style={{
                fontFamily: bebas, fontSize: 140, fontWeight: 900, color: TX_WHITE,
                transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                transformOrigin: "center center",
                filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                textShadow: `0 2px 18px rgba(0,0,0,0.65)`,
              }}>
                ALWAYS
              </div>
            );
          })()}
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk3" />
      </div>

      <LowerDecoration frame={fl} delay={18} />
    </AbsoluteFill>
  );
};

const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 146, E = 192;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const cam = useCamera(frame);

  // Drill illustration
  const drP = sp(fl, 4, FPS, SPRINGS.snappy);
  const drScale = interpolate(drP, [0, 1], [0.4, 1]);
  const drOp = interpolate(drP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const vibrate = fl > 12 ? Math.sin(fl * 0.8) * 4 : 0;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${oBlur}px)`,
        transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="GRIND" f={fl} s="g4" fs={320} x={-60} y={400} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={12} c="rgba(255,228,77,0.08)" sd="dt4" />
      </div>

      {/* Z2 — drill illustration with proper size */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 200,
          transform: pxT(2, cam, `scale(${drScale}) translateX(${vibrate}px)`),
          opacity: drOp,
        }}
      >
        <svg width={700} height={700} viewBox="0 0 350 350">
          <defs>
            <filter id="drill-glow">
              <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={NEON} floodOpacity="0.4" />
              <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.15" />
            </filter>
          </defs>
          <rect x="60" y="120" width="200" height="90" rx="12" fill="#0a0804" stroke={NEON} strokeWidth={3} filter="url(#drill-glow)" />
          <polygon points="260,140 340,165 260,190" fill={NEON} opacity={0.8} />
          <rect x="60" y="210" width="70" height="70" rx="10" fill="#0a0804" stroke={NEON} strokeWidth={2} />
          <path d="M100 210 L100 190 L120 190" fill="none" stroke={TX_WHITE} strokeWidth={1.5} opacity={0.3} />
          <circle cx="320" cy="165" r="25" fill={NEON} opacity={0.1} />
        </svg>
      </div>

      {/* Z3 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1350 }}>
          <CharStagger
            text="STAY CONSISTENT"
            delay={10}
            fontSize={100}
            fontWeight={900}
            fontFamily={bebas}
            color={TX_PRIMARY}
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: `0 2px 18px rgba(0,0,0,0.65)` }}
          />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="bk4" />
      </div>

      <LowerDecoration frame={fl} delay={16} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const Iter4Hustle2: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
        overflow: "hidden",
      }}
    >
      <Scene1 frame={frame} />
      <OrganicBlob frame={frame} start={44} duration={24} label="5 Rules" />
      <Scene2 frame={frame} />
      <OrganicBlob frame={frame} start={90} duration={24} label="1st Rule" />
      <Scene3 frame={frame} />
      <OrganicBlob frame={frame} start={142} duration={24} label="2nd Rule" />
      <Scene4 frame={frame} />

      {/* Thread — rule counter */}
      <div style={{ position: "absolute", right: 80, top: 80, zIndex: 15 }}>
        {(() => {
          const rule = frame < 94 ? 0 : frame < 146 ? 1 : 2;
          if (!rule) return null;
          return (
            <span style={{
              fontFamily: inter, fontWeight: 800, fontSize: 36, color: TX_WHITE,
              textShadow: `0 0 12px ${NEON}, 0 0 24px rgba(255,228,77,0.3)`,
            }}>
              {rule}/5
            </span>
          );
        })()}
      </div>

      <LightLeak progress={interpolate(frame, [0, 30, 60], [0, 0.4, 0], { extrapolateRight: "clamp" })} color={NEON} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 98], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,8,0,0.6)" />
    </AbsoluteFill>
  );
};
