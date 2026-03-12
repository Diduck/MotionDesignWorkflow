import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { sp } from "../lib/design";
import type { SpringConfig } from "../lib/design";

// ─── Olive-Network Design System ─────────────────────────────────────
const { fontFamily: mont } = loadMontserrat("normal", {
  weights: ["500", "700", "800"], subsets: ["latin"],
});

const PRIMARY = "#e8a012";
const WHITE = "#ffffff";
const BLUE = "#4a9edb";
const CYAN = "#3dd8d8";
const GREEN = "#5cb338";
const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const TS = "2px 3px 6px rgba(0,0,0,0.5)";

const snappy: SpringConfig = { stiffness: 200, damping: 18, mass: 0.6 };
const elastic: SpringConfig = { stiffness: 300, damping: 8, mass: 0.4 };
const gentle: SpringConfig = { stiffness: 40, damping: 20, mass: 2 };
const eOut = Easing.bezier(0.16, 1, 0.3, 1);

// ─── Noise Texture (olive-network: no Grain, just subtle anti-banding) ──
const NoiseTexture: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.04 }}>
    <filter id="olive-noise">
      <feTurbulence baseFrequency={0.65} numOctaves={4} seed={42} />
    </filter>
    <rect width="100%" height="100%" filter="url(#olive-noise)" />
  </svg>
);


// ═══════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "L'espace est INFINI" (f0–f96, 4s)
// Layout: centered-hero. Concentric rings + underline wipe.
// ═══════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  if (frame >= 96) return null;
  const fl = frame;

  // ── Underline wipe (olive-network signature) ──
  const ulP = sp(fl, 0, fps, snappy);
  const ulW = interpolate(ulP, [0, 1], [0, 640]);

  // ── "L'espace est" — slide from right ──
  const t1 = sp(fl, 8, fps, snappy);
  const t1x = interpolate(t1, [0, 1], [40, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── "INFINI" — elastic scale pop ──
  const t2 = sp(fl, 20, fps, elastic);
  const t2s = interpolate(t2, [0, 1], [0.8, 1]);
  const t2op = interpolate(t2, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // ── Concentric circles (elastic overshoot — olive-network badge style) ──
  const c1 = sp(fl, 24, fps, elastic);
  const c2 = sp(fl, 28, fps, elastic);
  const c3 = sp(fl, 32, fps, elastic);

  // ── ExpandingRing on INFINI impact ──
  const ring = sp(fl, 22, fps, gentle);
  const ringOp = interpolate(ring, [0, 0.2, 1], [0, 0.5, 0], { extrapolateRight: "clamp" });

  // ── "s'étend sans fin" — delayed slide from right ──
  const t3 = sp(fl, 42, fps, snappy);
  const t3x = interpolate(t3, [0, 1], [40, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // ── StarBurst decoration (subtle, top-right corner) ──
  const star = sp(fl, 30, fps, gentle);
  const starRot = fl * 0.3;

  // ── Glow behind INFINI ──
  const glowOp = interpolate(t2, [0, 0.5, 1], [0, 0.25, 0.15], { extrapolateRight: "clamp" });

  // ── Exit fade ──
  const exitOp = interpolate(fl, [88, 96], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitOp }}>
      {/* Z0 — Deep background glow */}
      <div style={{
        position: "absolute", left: 140, top: 560, width: 800, height: 800,
        background: `radial-gradient(circle, ${PRIMARY}${Math.round(glowOp * 255).toString(16).padStart(2, "0")} 0%, transparent 55%)`,
        borderRadius: "50%", filter: "blur(4px)",
      }} />

      {/* Z1 — Grid + underline */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`v${i}`} x1={i * 180} y1={0} x2={i * 180} y2={1920}
            stroke={WHITE} strokeWidth={0.5} opacity={0.03} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 192} x2={1080} y2={i * 192}
            stroke={WHITE} strokeWidth={0.5} opacity={0.03} />
        ))}
        {/* Underline wipe */}
        <line x1={(1080 - ulW) / 2} y1={845} x2={(1080 + ulW) / 2} y2={845}
          stroke={WHITE} strokeWidth={2} opacity={0.5} />
      </svg>

      {/* Z2 — Concentric circles + ring + starburst */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Inner — blue */}
        <circle cx={540} cy={930} r={interpolate(c1, [0, 1], [0, 160])}
          fill="none" stroke={BLUE} strokeWidth={2} opacity={c1 * 0.4} />
        {/* Middle — white */}
        <circle cx={540} cy={930} r={interpolate(c2, [0, 1], [0, 240])}
          fill="none" stroke={WHITE} strokeWidth={1.5} opacity={c2 * 0.25} />
        {/* Outer — cyan subtle */}
        <circle cx={540} cy={930} r={interpolate(c3, [0, 1], [0, 320])}
          fill="none" stroke={CYAN} strokeWidth={1} opacity={c3 * 0.15} />
        {/* ExpandingRing — amber */}
        <circle cx={540} cy={930} r={interpolate(ring, [0, 1], [0, 420])}
          fill="none" stroke={PRIMARY} strokeWidth={2} opacity={ringOp} />
        {/* StarBurst — top-right, decorative */}
        <g transform={`translate(920, 320) rotate(${starRot})`} opacity={star * 0.12}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line key={i} x1={0} y1={0}
                x2={Math.cos(a) * 90} y2={Math.sin(a) * 90}
                stroke={PRIMARY} strokeWidth={1.5} strokeLinecap="round" />
            );
          })}
        </g>
      </svg>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", top: 780, width: 1080, textAlign: "center" }}>
        {/* "L'espace est" */}
        <div style={{
          fontFamily: mont, fontSize: 58, fontWeight: 700, color: WHITE,
          textShadow: TS, transform: `translateX(${t1x}px)`, opacity: t1op,
          marginBottom: 12,
        }}>
          L&apos;espace est
        </div>
        {/* "INFINI" */}
        <div style={{
          fontFamily: mont, fontSize: 120, fontWeight: 800, color: PRIMARY,
          textShadow: TS, transform: `scale(${t2s})`, opacity: t2op,
          lineHeight: 1,
        }}>
          INFINI
        </div>
        {/* "s'étend sans fin" */}
        <div style={{
          fontFamily: mont, fontSize: 38, fontWeight: 500, color: WHITE,
          textShadow: TS, transform: `translateX(${t3x}px)`, opacity: t3op,
          marginTop: 50, letterSpacing: "0.06em",
        }}>
          s&apos;étend sans fin
        </div>
      </div>
    </AbsoluteFill>
  );
};


// ═══════════════════════════════════════════════════════════════════════
// SCENE 2 — DEVELOPMENT: "Au-delà des ÉTOILES" (f96–f184, 3.67s)
// Layout: left-aligned with vertical accent line. Constellation network.
// ═══════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96;
  const END = 184;
  if (frame < START || frame >= END) return null;
  const fl = frame - START;

  // ── Vertical accent line (olive-network signature — draws top→bottom) ──
  const vline = sp(fl, 0, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const vlineH = interpolate(vline, [0, 1], [0, 700]);

  // ── "Au-delà des" — slide from right ──
  const t1 = sp(fl, 10, fps, snappy);
  const t1x = interpolate(t1, [0, 1], [40, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── "ÉTOILES" — TextScramble inline ──
  const scramText = "ÉTOILES";
  const scramStart = 22;
  const scramDur = 20;
  const scramProgress = interpolate(fl, [scramStart, scramStart + scramDur], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const scramOp = interpolate(fl, [scramStart, scramStart + 3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const scramChars = scramText.split("").map((char, i) => {
    if (char === " ") return { char: " ", resolved: true };
    const charP = interpolate(
      scramProgress,
      [i / scramText.length, Math.min((i + 3) / scramText.length, 1)],
      [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    if (charP >= 1) return { char, resolved: true };
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789★·◆";
    const rIdx = Math.floor(random(`scr-${i}-${fl}`) * charset.length);
    return { char: charset[rIdx], resolved: false };
  });

  // ── Underline under ÉTOILES ──
  const ulP = sp(fl, 36, fps, snappy);
  const ulW = interpolate(ulP, [0, 1], [0, 420]);

  // ── Constellation lines ──
  const starPoints = [
    { x: 680, y: 440 }, { x: 850, y: 380 }, { x: 940, y: 530 },
    { x: 860, y: 700 }, { x: 720, y: 660 }, { x: 650, y: 540 },
    { x: 780, y: 560 },
  ];
  const connections: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 1], [6, 3],
  ];

  // ── Exit fade ──
  const exitOp = interpolate(fl, [80, 88], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitOp }}>
      {/* Z0 — Glow behind constellation */}
      <div style={{
        position: "absolute", left: 480, top: 280, width: 600, height: 600,
        background: `radial-gradient(circle, ${CYAN}18 0%, transparent 60%)`,
        borderRadius: "50%", filter: "blur(6px)",
      }} />

      {/* Z1 — Grid + vertical accent line */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`v${i}`} x1={i * 180} y1={0} x2={i * 180} y2={1920}
            stroke={WHITE} strokeWidth={0.5} opacity={0.03} />
        ))}
        {/* Vertical accent line — left edge */}
        <line x1={140} y1={580} x2={140} y2={580 + vlineH}
          stroke={WHITE} strokeWidth={2} opacity={0.5} />
        {/* Underline under ÉTOILES */}
        <line x1={180} y1={1000} x2={180 + ulW} y2={1000}
          stroke={PRIMARY} strokeWidth={2} opacity={0.4} />
      </svg>

      {/* Z2 — Constellation lines + star dots */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {connections.map(([a, b], i) => {
          const lineP = sp(fl, 30 + i * 2, fps, gentle);
          const p1 = starPoints[a];
          const p2 = starPoints[b];
          const len = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
          return (
            <line key={`con-${i}`}
              x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
              stroke={CYAN} strokeWidth={1.5}
              strokeDasharray={len}
              strokeDashoffset={len * (1 - lineP)}
              strokeLinecap="round" opacity={0.35} />
          );
        })}
        {starPoints.map((pt, i) => {
          const dotP = sp(fl, 38 + i * 2, fps, elastic);
          return (
            <g key={`star-${i}`}>
              <circle cx={pt.x} cy={pt.y} r={5 * dotP}
                fill={CYAN} opacity={dotP * 0.6} />
              <circle cx={pt.x} cy={pt.y} r={12 * dotP}
                fill="none" stroke={CYAN} strokeWidth={1}
                opacity={dotP * 0.2} />
            </g>
          );
        })}
      </svg>

      {/* Z3 — Text */}
      <div style={{ position: "absolute", left: 180, top: 820, right: 80 }}>
        {/* "Au-delà des" */}
        <div style={{
          fontFamily: mont, fontSize: 58, fontWeight: 700, color: WHITE,
          textShadow: TS, transform: `translateX(${t1x}px)`, opacity: t1op,
          marginBottom: 16,
        }}>
          Au-delà des
        </div>
        {/* "ÉTOILES" — scramble */}
        <div style={{
          fontFamily: mont, fontSize: 96, fontWeight: 800,
          textShadow: TS, opacity: scramOp, lineHeight: 1,
        }}>
          {scramChars.map((sc, i) => (
            <span key={i} style={{
              color: sc.resolved ? PRIMARY : CYAN,
              opacity: sc.resolved ? 1 : 0.6,
            }}>
              {sc.char}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};


// ═══════════════════════════════════════════════════════════════════════
// SCENE 3 — CONCLUSION: "MONDES INEXPLORÉS" (f184–f264, 3.33s)
// Layout: network-hub with planet burst. Slow zoom-in.
// ═══════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 184;
  const END = 264;
  if (frame < START || frame >= END) return null;
  const fl = frame - START;

  // ── Camera: slow zoom-in (olive-network S4 style) ──
  const zoomP = sp(fl, 12, fps, gentle);
  const zoom = interpolate(zoomP, [0, 1], [1, 1.12]);

  // ── Hub circle (olive-network signature — MaskExpand elastic) ──
  const hub = sp(fl, 0, fps, elastic);
  const hubR = interpolate(hub, [0, 1], [0, 55]);
  const hubOuter = sp(fl, 4, fps, elastic);
  const hubOuterR = interpolate(hubOuter, [0, 1], [0, 70]);

  // ── Planet circles burst from hub ──
  const planets = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const dist = 180 + random(`pd${i}`) * 60;
    const burstP = sp(fl, 10 + i * 2, fps, elastic);
    return {
      x: 540 + Math.cos(angle) * dist * burstP,
      y: 700 + Math.sin(angle) * dist * burstP,
      scale: burstP,
      color: i % 3 === 0 ? CYAN : i % 3 === 1 ? PRIMARY : GREEN,
    };
  });

  // ── Connector lines from hub to planets ──
  const connectors = planets.map((_, i) => sp(fl, 20 + i * 2, fps, gentle));

  // ── "se cachent des" ──
  const t1 = sp(fl, 14, fps, snappy);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1y = interpolate(t1, [0, 1], [30, 0]);

  // ── "MONDES" — scale pop ──
  const t2 = sp(fl, 26, fps, elastic);
  const t2s = interpolate(t2, [0, 1], [0.8, 1]);
  const t2op = interpolate(t2, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // ── "inexplorés" — fade float ──
  const t3 = sp(fl, 38, fps, snappy);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t3y = interpolate(t3, [0, 1], [20, 0]);

  // ── Horizontal rule above text ──
  const hrP = sp(fl, 10, fps, snappy);
  const hrW = interpolate(hrP, [0, 1], [0, 500]);

  // ── Exit fade ──
  const exitOp = interpolate(fl, [72, 80], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitOp }}>
      <div style={{
        position: "absolute", inset: 0,
        transform: `scale(${zoom})`,
        transformOrigin: "center 55%",
      }}>
        {/* Z0 — Glow behind hub */}
        <div style={{
          position: "absolute", left: 190, top: 350, width: 700, height: 700,
          background: `radial-gradient(circle, ${BLUE}25 0%, transparent 55%)`,
          borderRadius: "50%", filter: "blur(8px)",
        }} />

        {/* Z1 — Grid */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v${i}`} x1={i * 180} y1={0} x2={i * 180} y2={1920}
              stroke={WHITE} strokeWidth={0.5} opacity={0.03} />
          ))}
          {/* Horizontal rule above text area */}
          <line x1={(1080 - hrW) / 2} y1={1010} x2={(1080 + hrW) / 2} y2={1010}
            stroke={WHITE} strokeWidth={2} opacity={0.35} />
        </svg>

        {/* Z2 — Hub + planets + connectors */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Connector lines (green — olive-network signature) */}
          {planets.map((p, i) => {
            const lineP = connectors[i];
            const len = Math.sqrt((p.x - 540) ** 2 + (p.y - 700) ** 2);
            return (
              <line key={`con-${i}`}
                x1={540} y1={700} x2={p.x} y2={p.y}
                stroke={GREEN} strokeWidth={1.5}
                strokeDasharray={len}
                strokeDashoffset={len * (1 - lineP)}
                strokeLinecap="round" opacity={0.35} />
            );
          })}
          {/* Hub — inner fill (blue) + outer ring (white) */}
          <circle cx={540} cy={700} r={hubR}
            fill={BLUE} opacity={hub * 0.6} />
          <circle cx={540} cy={700} r={hubOuterR}
            fill="none" stroke={WHITE} strokeWidth={2}
            opacity={hubOuter * 0.4} />
          {/* Planet circles */}
          {planets.map((p, i) => (
            <g key={`planet-${i}`}>
              <circle cx={p.x} cy={p.y} r={14 * p.scale}
                fill="none" stroke={p.color} strokeWidth={2}
                opacity={p.scale * 0.6} />
              <circle cx={p.x} cy={p.y} r={5 * p.scale}
                fill={p.color} opacity={p.scale * 0.5} />
            </g>
          ))}
        </svg>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", width: 1080, textAlign: "center" }}>
          {/* "se cachent des" */}
          <div style={{
            position: "absolute", top: 1040, width: 1080,
            fontFamily: mont, fontSize: 48, fontWeight: 700, color: WHITE,
            textShadow: TS, transform: `translateY(${t1y}px)`, opacity: t1op,
          }}>
            se cachent des
          </div>
          {/* "MONDES" */}
          <div style={{
            position: "absolute", top: 1110, width: 1080,
            fontFamily: mont, fontSize: 110, fontWeight: 800, color: PRIMARY,
            textShadow: TS, transform: `scale(${t2s})`, opacity: t2op,
            lineHeight: 1,
          }}>
            MONDES
          </div>
          {/* "inexplorés" */}
          <div style={{
            position: "absolute", top: 1240, width: 1080,
            fontFamily: mont, fontSize: 42, fontWeight: 500, color: WHITE,
            textShadow: TS, transform: `translateY(${t3y}px)`, opacity: t3op,
            letterSpacing: "0.08em",
          }}>
            inexplorés
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};


// ═══════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════
export const EspaceInfini: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <NoiseTexture />
    </AbsoluteFill>
  );
};
