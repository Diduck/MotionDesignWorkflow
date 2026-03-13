/**
 * IterHT1Focus — "Your phone steals 4 hours a day. Reclaim your focus. Deep work wins."
 * Design: halftone-editorial
 * Iteration 1 of halftone-editorial improvement loop
 * 144 frames (6s @ 24fps), 3 scenes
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
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadRobotoMono } from "@remotion/google-fonts/RobotoMono";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, MaskExpand, GlitchSlice, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ─────────────────────────────────────────────────────────────────
const { fontFamily: barlow } = loadBarlow("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: robotoMono } = loadRobotoMono("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (halftone-editorial) ──────────────────────────────────────────
const BG_LIGHT = "#f0ece4";
const BG_DARK = "#0a0a0a";
const ACCENT = "#1B6B5A";
const TX_DARK = "#1a1a1a";
const TX_WHITE = "#FFFFFF";
const SCRIPT_GREEN = "#2D5A47";
const GHOST_COLOR = "rgba(26,26,26,0.15)";
const CHROMA_RED = "#D44030";
const CHROMA_BLUE = "#2850A0";
const UI_GREY = "#888888";

const FPS = 24;

// ─── CAMERA (always — per BIBLE) ──────────────────────────────────────────
const useCamera = (frame: number) => ({
  wX: noise2D("htcX", frame * 0.012, 0) * 8,
  wY: noise2D("htcY", frame * 0.01, 0.5) * 5,
  wR: noise2D("htcR", frame * 0.008, 0.2) * 0.3,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// Parallax helper — 5 Z-layers per BIBLE
const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── HALFTONE DOT PATTERN (SVG) ──────────────────────────────────────────
const HalftonePattern: React.FC<{ opacity?: number; size?: number }> = ({
  opacity = 0.3, size = 400,
}) => (
  <svg width={size * 2} height={size * 2} style={{ position: "absolute", left: 540 - size, top: 600 - size }}>
    <defs>
      <pattern id="halftone-dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2" fill={ACCENT} />
      </pattern>
      <radialGradient id="halftone-fade">
        <stop offset="0%" stopColor="white" stopOpacity="1" />
        <stop offset="70%" stopColor="white" stopOpacity="0.3" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="halftone-mask">
        <rect width={size * 2} height={size * 2} fill="url(#halftone-fade)" />
      </mask>
    </defs>
    <rect
      width={size * 2} height={size * 2}
      fill="url(#halftone-dots)"
      mask="url(#halftone-mask)"
      opacity={opacity}
    />
  </svg>
);

// ─── LEAF SHADOW OVERLAY ─────────────────────────────────────────────────
const LeafShadow: React.FC<{ frame: number }> = ({ frame }) => {
  const x = interpolate(frame, [0, 300], [-200, 1200], { extrapolateRight: "extend" });
  return (
    <svg
      width={600} height={800}
      style={{
        position: "absolute", left: x, top: 200,
        opacity: 0.08, pointerEvents: "none",
      }}
      viewBox="0 0 300 400"
    >
      <path
        d="M150 20 C80 60, 30 140, 40 220 C50 300, 100 360, 150 380 C200 360, 250 300, 260 220 C270 140, 220 60, 150 20Z"
        fill="#000"
      />
      <path
        d="M150 40 L150 360 M100 120 L150 160 M200 120 L150 160 M80 200 L150 230 M220 200 L150 230 M100 280 L150 300 M200 280 L150 300"
        stroke="#000" strokeWidth="2" fill="none" opacity="0.5"
      />
    </svg>
  );
};

// ─── BARCODE DECORATION ──────────────────────────────────────────────────
const Barcode: React.FC = () => (
  <svg width={50} height={25} viewBox="0 0 50 25">
    {Array.from({ length: 15 }, (_, i) => {
      const w = random(`bar-${i}`) > 0.5 ? 2 : 1;
      const x = i * 3.2;
      return <rect key={i} x={x} y={0} width={w} height={25} fill={TX_DARK} opacity={0.6} />;
    })}
  </svg>
);

// ─── UI FRAMEWORK (persistent header/footer) ─────────────────────────────
const UIFramework: React.FC<{ frame: number; isDark?: boolean }> = ({ frame, isDark = false }) => {
  const fg = isDark ? TX_WHITE : TX_DARK;
  const uiColor = isDark ? "rgba(255,255,255,0.4)" : UI_GREY;
  const op = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, zIndex: 20 }}>
      {/* Header */}
      <div style={{
        position: "absolute", top: 40, left: 80, right: 80,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <span style={{
          fontFamily: robotoMono, fontSize: 10, fontWeight: 400,
          color: uiColor, textTransform: "uppercase", letterSpacing: "0.1em",
        }}>
          FOCUS REEL
        </span>
        <span style={{
          fontFamily: barlow, fontSize: 14, fontWeight: 700,
          color: fg, letterSpacing: "-0.02em",
        }}>
          00001
        </span>
      </div>

      {/* Footer */}
      <div style={{
        position: "absolute", bottom: 40, left: 80, right: 80,
        display: "flex", justifyContent: "space-between", alignItems: "flex-end",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Halftone step squares */}
          {[18, 14, 10, 7].map((s, i) => (
            <div key={i} style={{
              width: s, height: s,
              backgroundColor: i % 2 === 0 ? ACCENT : CHROMA_RED,
              opacity: 0.6,
            }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{
            fontFamily: robotoMono, fontSize: 8, fontWeight: 400,
            color: uiColor, textTransform: "uppercase", letterSpacing: "0.1em",
          }}>
            © 2026 EDITORIAL
          </span>
          <Barcode />
        </div>
      </div>
    </div>
  );
};

// ─── BRACKET FRAME (dark scenes) ─────────────────────────────────────────
const BracketFrame: React.FC<{
  frame: number; delay: number; width: number; height: number;
}> = ({ frame, delay, width, height }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const len = 60;
  const dashOffset = interpolate(p, [0, 1], [len * 2, 0]);

  return (
    <svg
      width={width} height={height}
      style={{ position: "absolute", left: (1080 - width) / 2, top: (1920 - height) / 2 }}
    >
      {/* Top-left */}
      <path d={`M${len} 0 L0 0 L0 ${len}`} fill="none" stroke={TX_WHITE} strokeWidth={1.5}
        strokeDasharray={len * 2} strokeDashoffset={dashOffset} />
      {/* Top-right */}
      <path d={`M${width - len} 0 L${width} 0 L${width} ${len}`} fill="none" stroke={TX_WHITE} strokeWidth={1.5}
        strokeDasharray={len * 2} strokeDashoffset={dashOffset} />
      {/* Bottom-left */}
      <path d={`M0 ${height - len} L0 ${height} L${len} ${height}`} fill="none" stroke={TX_WHITE} strokeWidth={1.5}
        strokeDasharray={len * 2} strokeDashoffset={dashOffset} />
      {/* Bottom-right */}
      <path d={`M${width} ${height - len} L${width} ${height} L${width - len} ${height}`} fill="none" stroke={TX_WHITE} strokeWidth={1.5}
        strokeDasharray={len * 2} strokeDashoffset={dashOffset} />
    </svg>
  );
};

// ─── PHONE SVG VISUAL (editorial product style) ──────────────────────────
const PhoneVisual: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const rotation = interpolate(p, [0, 1], [15, -3]);
  const breathe = Math.sin(frame * 0.06) * 2;

  return (
    <div style={{
      position: "absolute",
      left: 300, top: 450,
      transform: `scale(${scale}) rotate(${rotation}deg) translateY(${breathe}px)`,
      opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
      transformOrigin: "center center",
    }}>
      <svg width={480} height={720} viewBox="0 0 240 360">
        <defs>
          <filter id="phone-shadow">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#000" floodOpacity="0.25" />
          </filter>
        </defs>
        {/* Phone body */}
        <rect x="30" y="10" width="180" height="340" rx="24" ry="24"
          fill="#1a1a1a" filter="url(#phone-shadow)" />
        {/* Screen */}
        <rect x="40" y="30" width="160" height="280" rx="4"
          fill="#e8e4dc" />
        {/* Screen content — time bars */}
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <rect x={55} y={60 + i * 55} width={110} height={8} rx={4}
              fill={ACCENT} opacity={0.6 - i * 0.1} />
            <rect x={55} y={75 + i * 55} width={80 - i * 10} height={5} rx={2.5}
              fill={TX_DARK} opacity={0.15} />
          </React.Fragment>
        ))}
        {/* Notch */}
        <rect x="90" y="14" width="60" height="8" rx="4" fill="#0a0a0a" />
        {/* Home indicator */}
        <rect x="90" y="325" width="60" height="4" rx="2" fill="#555" />
      </svg>
    </div>
  );
};

// ─── FOCUS METER (thread element) ────────────────────────────────────────
const FocusMeter: React.FC<{ frame: number }> = ({ frame }) => {
  const fill = interpolate(frame, [0, 144], [0.05, 1], { extrapolateRight: "clamp" });
  const op = interpolate(frame, [5, 15], [0, 1], { extrapolateRight: "clamp" });
  const pulse = 0.7 + Math.sin(frame * 0.15) * 0.1;

  return (
    <div style={{
      position: "absolute", right: 80, top: 80, zIndex: 25, opacity: op,
    }}>
      <div style={{
        fontFamily: robotoMono, fontSize: 9, color: UI_GREY,
        textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6,
        textAlign: "right",
      }}>
        FOCUS
      </div>
      <div style={{
        width: 120, height: 4, backgroundColor: "rgba(26,26,26,0.1)",
        borderRadius: 2, overflow: "hidden",
      }}>
        <div style={{
          width: `${fill * 100}%`, height: "100%",
          backgroundColor: ACCENT, borderRadius: 2,
          opacity: pulse,
        }} />
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: "YOUR PHONE STEALS 4 HOURS A DAY"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 52;
  const fl = frame - S;
  if (fl < 0 || fl > E + 8) return null;

  // Camera open (BIBLE: always)
  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);
  const oX = interpolate(op, [0, 1], [40, 0]);

  // Camera exit
  const xP = interpolate(fl, [E - 10, E], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const xScale = interpolate(xP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — deep background */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="PHONE" f={fl} s="ht1g" fs={350} x={-60} y={300} c={GHOST_COLOR} fontFamily={barlow} />
        <LeafShadow frame={frame} />
      </div>

      {/* Z1 — halftone pattern */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <HalftonePattern opacity={interpolate(op, [0, 1], [0, 0.3])} size={350} />
        <Dots f={fl} n={12} c="rgba(26,26,26,0.06)" sd="ht1d" />
      </div>

      {/* Z2 — phone visual (hero) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <PhoneVisual frame={fl} delay={3} />
      </div>

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "YOUR PHONE" */}
        <div style={{ position: "absolute", left: 180, top: 180 }}>
          <CharStagger
            text="YOUR PHONE"
            delay={6}
            fontSize={90}
            fontWeight={900}
            fontFamily={barlow}
            color={TX_DARK}
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }}
          />
        </div>

        {/* "STEALS" — accent with chromatic aberration */}
        <div style={{ position: "absolute", left: 180, top: 290 }}>
          {(() => {
            const ap = sp(fl, 12, FPS, SPRINGS.elastic);
            return (
              <ChromaticAberration intensity={interpolate(ap, [0.5, 1], [1.5, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: barlow, fontSize: 160, fontWeight: 900, color: TX_DARK,
                  textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${interpolate(ap, [0, 1], [2.2, 1])})`,
                  transformOrigin: "left center",
                  filter: `blur(${interpolate(ap, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                  opacity: interpolate(ap, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  STEALS
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>

        {/* Banner: "4 HOURS A DAY" */}
        <div style={{ position: "absolute", left: 80, top: 1350 }}>
          <MaskExpand delay={20} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{
              backgroundColor: ACCENT,
              padding: "12px 40px",
              display: "inline-block",
            }}>
              <span style={{
                fontFamily: barlow, fontSize: 32, fontWeight: 700,
                color: TX_WHITE, textTransform: "uppercase", letterSpacing: "-0.02em",
              }}>
                4 HOURS A DAY
              </span>
            </div>
          </MaskExpand>
        </div>

        {/* Script accent */}
        <div style={{ position: "absolute", left: 180, top: 1280 }}>
          {(() => {
            const sP = sp(fl, 24, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 48, fontWeight: 400, fontStyle: "italic",
                color: SCRIPT_GREEN,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [30, 0])}px)`,
              }}>
                every single day
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(27,107,90,0.15)" sd="ht1b" />
      </div>

      <UIFramework frame={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Statement: "RECLAIM YOUR FOCUS"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [-60, 0]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCamera(frame);

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_LIGHT,
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX + oX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 — ghost from previous scene */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="STEALS" f={fl} s="ht2g" fs={300} x={-40} y={350} c={GHOST_COLOR} fontFamily={barlow} />
        <LeafShadow frame={frame} />
      </div>

      {/* Z1 — dots + decoration */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(26,26,26,0.06)" sd="ht2d" />
      </div>

      {/* Z2 — editorial photo inserts (B&W style rectangles) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        {[0, 1, 2].map((i) => {
          const photoP = sp(fl, 6 + i * 4, FPS, SPRINGS.snappy);
          const slideX = interpolate(photoP, [0, 1], [200, 0]);
          const photoOp = interpolate(photoP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div key={i} style={{
              position: "absolute",
              right: 80,
              top: 350 + i * 220,
              width: 320,
              height: 190,
              backgroundColor: "#d4d0c8",
              border: `2px solid ${CHROMA_BLUE}`,
              transform: `translateX(${slideX}px)`,
              opacity: photoOp,
              filter: "grayscale(100%) contrast(1.1)",
              overflow: "hidden",
            }}>
              {/* Simulated B&W editorial photo content */}
              <div style={{
                width: "100%", height: "100%",
                background: `linear-gradient(135deg, #c8c4bc ${20 + i * 15}%, #a8a49c ${60 + i * 10}%, #888480 100%)`,
              }}>
                {/* Abstract shapes suggesting a workspace */}
                <div style={{
                  position: "absolute", left: 20 + i * 30, top: 30,
                  width: 100 - i * 15, height: 60, backgroundColor: "#999",
                  borderRadius: 4, opacity: 0.5,
                }} />
                <div style={{
                  position: "absolute", right: 20, bottom: 20,
                  width: 80, height: 40, backgroundColor: "#777",
                  borderRadius: 2, opacity: 0.4,
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Z3 — giant type left-aligned */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "RECLAIM" — massive condensed */}
        <div style={{ position: "absolute", left: 180, top: 250 }}>
          <SplitReveal
            text="RECLAIM"
            delay={4}
            fontSize={150}
            fontWeight={900}
            fontFamily={barlow}
            color={TX_DARK}
            springConfig={SPRINGS.snappy}
            style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }}
          />
        </div>

        {/* "YOUR FOCUS" — accent */}
        <div style={{ position: "absolute", left: 180, top: 420 }}>
          <ChromaticAberration intensity={0.5}>
            <CharStagger
              text="YOUR FOCUS"
              delay={10}
              fontSize={130}
              fontWeight={900}
              fontFamily={barlow}
              color={TX_DARK}
              from="bottom"
              springConfig={SPRINGS.elastic}
              style={{ textTransform: "uppercase", letterSpacing: "-0.02em" }}
            />
          </ChromaticAberration>
        </div>

        {/* Script accent: "take it back" */}
        <div style={{ position: "absolute", left: 200, top: 1300 }}>
          {(() => {
            const sP = sp(fl, 16, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 52, fontWeight: 400, fontStyle: "italic",
                color: SCRIPT_GREEN,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [25, 0])}px)`,
              }}>
                take it back
              </div>
            );
          })()}
        </div>

        {/* Banner */}
        <div style={{ position: "absolute", left: 80, top: 1400 }}>
          <MaskExpand delay={22} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{
              backgroundColor: ACCENT, padding: "10px 36px",
            }}>
              <span style={{
                fontFamily: barlow, fontSize: 28, fontWeight: 700,
                color: TX_WHITE, textTransform: "uppercase",
              }}>
                RECLAIM YOUR TIME
              </span>
            </div>
          </MaskExpand>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(27,107,90,0.12)" sd="ht2b" />
      </div>

      <UIFramework frame={fl} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — CTA: "DEEP WORK WINS" (dark mood)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const op = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oBlur = interpolate(op, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);

  const cam = useCamera(frame);
  // Reduced drift for dark authoritative scene
  const darkCam = {
    wX: cam.wX * 0.6,
    wY: cam.wY * 0.6,
    wR: cam.wR * 0.5,
    wZ: cam.wZ,
  };

  // Glitch CTA timing
  const glitchStart = 28;
  const glitchP = interpolate(fl, [glitchStart, glitchStart + 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const slamScale = fl >= glitchStart
    ? interpolate(sp(fl, glitchStart, FPS, SPRINGS.slam), [0, 1], [0.3, 1])
    : 0;

  // White flash exit
  const flashP = interpolate(fl, [E - S - 8, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_DARK,
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * darkCam.wZ}) translate(${darkCam.wX}px, ${darkCam.wY}px) rotate(${darkCam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, darkCam) }}>
        <Ghost t="FOCUS" f={fl} s="ht3g" fs={280} x={-20} y={500} c="rgba(255,255,255,0.04)" fontFamily={barlow} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, darkCam) }}>
        <Dots f={fl} n={8} c="rgba(255,255,255,0.04)" sd="ht3d" />
      </div>

      {/* Z2 — bracket frame */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, darkCam) }}>
        <BracketFrame frame={fl} delay={4} width={800} height={400} />
      </div>

      {/* Z3 — text */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "DEEP WORK" — banner */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", justifyContent: "center" }}>
          <MaskExpand delay={6} shape="horizontal" springConfig={SPRINGS.snappy}>
            <div style={{
              backgroundColor: ACCENT, padding: "14px 60px",
            }}>
              <span style={{
                fontFamily: barlow, fontSize: 64, fontWeight: 900,
                color: TX_WHITE, textTransform: "uppercase", letterSpacing: "-0.02em",
              }}>
                DEEP WORK
              </span>
            </div>
          </MaskExpand>
        </div>

        {/* Script: "is the only path" */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 880,
          display: "flex", justifyContent: "center",
        }}>
          {(() => {
            const sP = sp(fl, 14, FPS, SPRINGS.wobbly);
            return (
              <div style={{
                fontFamily: playfair, fontSize: 44, fontWeight: 400, fontStyle: "italic",
                color: SCRIPT_GREEN,
                opacity: interpolate(sP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(sP, [0, 1], [20, 0])}px)`,
              }}>
                is the only path
              </div>
            );
          })()}
        </div>

        {/* "WINS" — glitch CTA */}
        {fl >= glitchStart - 2 && (
          <div style={{
            position: "absolute", left: 0, right: 0, top: 1050,
            display: "flex", justifyContent: "center",
          }}>
            <GlitchSlice intensity={glitchP * 0.6} slices={6}>
              <ChromaticAberration intensity={glitchP * 1.5}>
                <div style={{
                  fontFamily: barlow, fontSize: 200, fontWeight: 900,
                  color: TX_WHITE, textTransform: "uppercase", letterSpacing: "-0.02em",
                  transform: `scale(${slamScale})`,
                  transformOrigin: "center center",
                  opacity: interpolate(slamScale, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  WINS
                </div>
              </ChromaticAberration>
            </GlitchSlice>
          </div>
        )}

        {/* UI labels */}
        <div style={{
          position: "absolute", top: 700, left: 0, right: 0,
          display: "flex", justifyContent: "center",
        }}>
          <span style={{
            fontFamily: robotoMono, fontSize: 10, fontWeight: 400,
            color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em",
          }}>
            FOCUS REEL // 2026 // EDITORIAL
          </span>
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, darkCam) }}>
        <Bokeh f={fl} n={8} c="rgba(27,107,90,0.2)" sd="ht3b" />
      </div>

      <UIFramework frame={fl} isDark />

      {/* White flash exit */}
      {flashP > 0.01 && (
        <div style={{
          position: "absolute", inset: 0, backgroundColor: TX_WHITE,
          opacity: flashP, zIndex: 50,
        }} />
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterHT1Focus: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: BG_LIGHT, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread element — focus meter */}
      <FocusMeter frame={frame} />

      {/* Global effects */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], { extrapolateRight: "clamp" })}
        color="rgba(240,236,228,0.8)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [48, 55], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [96, 103], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(26,26,26,0.4)" />
    </AbsoluteFill>
  );
};
