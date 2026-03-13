/**
 * IterLI1Fear — "The fear of failure keeps you small"
 * Design: leather-iris | Iteration 1 baseline
 * 6 seconds = 144 frames @ 24fps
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
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { CharStagger, Typewriter, sp, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/design";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "900"],
  subsets: ["latin"],
});

// ─── PALETTE (leather-iris) ─────────────────────────────────────────────────
const DARK_BG = "#0a0a0a";
const LIGHT_BG = "#d8d4ce";
const SPOTLIGHT = "#f0ece6";
const ACCENT = "#e03028";
const ACCENT_SOFT = "#d86070";
const DARK_RED_GLOW = "#8b1a1a";
const TEXT_ON_DARK = "#f0ece6";
const TEXT_ON_LIGHT = "#1a1a1a";
const ORNAMENT_STROKE = "#2a2a2a";
const QUESTION_GRAY = "#4a4a4a";
const EYE_SCLERA = "#f5f5f0";
const EYE_PUPIL = "#1a0808";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ──────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}cX`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PARALLAX_FACTORS = [0.15, 0.3, 0.55, 0, -0.3]; // Z0..Z4
const parallaxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PARALLAX_FACTORS[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};
const pxTransform = (
  z: number,
  cam: { wX: number; wY: number },
  extra: string
) => {
  const f = PARALLAX_FACTORS[z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── LEATHER TEXTURE (procedural CSS) ───────────────────────────────────────
const LeatherTexture: React.FC<{ opacity?: number }> = ({
  opacity = 0.7,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundColor: "#1a1816",
      opacity,
    }}
  >
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="leather-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.65}
          numOctaves={3}
          seed={7}
          stitchTiles="stitch"
        />
      </filter>
      <rect
        width="100%"
        height="100%"
        filter="url(#leather-grain)"
        opacity={0.5}
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  </div>
);

// ─── EYE ICON ───────────────────────────────────────────────────────────────
const EyeIcon: React.FC<{
  openAmount: number; // 0=closed slit, 1=fully open
  size: number;
  irisScale?: number;
  pulseFrame?: number;
}> = ({ openAmount, size, irisScale = 1, pulseFrame = 0 }) => {
  const w = size;
  const h = size * 0.47 * openAmount;
  const irisR = size * 0.18 * irisScale;
  const pupilR = size * 0.08;
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.03;

  return (
    <svg
      width={w}
      height={Math.max(h, 4)}
      viewBox={`0 0 ${w} ${Math.max(h, 4)}`}
      style={{ overflow: "visible" }}
    >
      {/* Glow behind */}
      <defs>
        <filter id="eye-glow">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="12"
            floodColor={ACCENT}
            floodOpacity="0.5"
          />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="24"
            floodColor={DARK_RED_GLOW}
            floodOpacity="0.3"
          />
        </filter>
      </defs>
      {/* Sclera — almond/vesica shape */}
      <ellipse
        cx={w / 2}
        cy={Math.max(h, 4) / 2}
        rx={w / 2}
        ry={Math.max(h, 4) / 2}
        fill={EYE_SCLERA}
        filter="url(#eye-glow)"
      />
      {/* Iris */}
      <circle
        cx={w / 2}
        cy={Math.max(h, 4) / 2}
        r={irisR * pulse}
        fill={ACCENT}
      />
      {/* Pupil */}
      <circle
        cx={w / 2}
        cy={Math.max(h, 4) / 2}
        r={pupilR}
        fill={EYE_PUPIL}
      />
    </svg>
  );
};

// ─── LASER BEAM ─────────────────────────────────────────────────────────────
const LaserBeam: React.FC<{
  frame: number;
  delay: number;
  x: number;
  y: number;
}> = ({ frame, delay, x, y }) => {
  const fl = Math.max(0, frame - delay);
  const scaleY = sp(fl, 0, FPS, { stiffness: 200, damping: 20, mass: 1.5 });
  const glowPulse = 10 + Math.sin(fl * 0.17) * 10;
  if (scaleY < 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 40,
        top: y,
        width: 80,
        height: 1520,
        backgroundColor: ACCENT,
        transformOrigin: "top center",
        transform: `scaleY(${scaleY})`,
        boxShadow: `0 0 ${glowPulse}px ${ACCENT}, 0 0 ${glowPulse * 2}px ${DARK_RED_GLOW}`,
        opacity: 0.9,
      }}
    />
  );
};

// ─── QUESTION MARKS (dark scenes) ───────────────────────────────────────────
const QuestionMarks: React.FC<{ frame: number; seed: string }> = ({
  frame,
  seed,
}) => {
  const marks = [
    { x: 150, y: 300, size: 200, phase: 0 },
    { x: 800, y: 500, size: 160, phase: 1.2 },
    { x: 250, y: 900, size: 180, phase: 2.5 },
    { x: 700, y: 1100, size: 140, phase: 3.8 },
  ];

  return (
    <>
      {marks.map((m, i) => {
        const dx = noise2D(`${seed}qx${i}`, frame * 0.015, i * 0.7) * 15;
        const dy = noise2D(`${seed}qy${i}`, frame * 0.012, i * 0.5) * 12;
        const op =
          0.3 + Math.sin(frame * 0.1 + m.phase) * 0.15;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.x + dx,
              top: m.y + dy,
              fontSize: m.size,
              fontFamily: inter,
              fontWeight: 900,
              color: "transparent",
              WebkitTextStroke: `3px ${QUESTION_GRAY}`,
              opacity: op,
              pointerEvents: "none",
            }}
          >
            ?
          </div>
        );
      })}
    </>
  );
};

// ─── ASTERISK ORNAMENTS (light scenes) ──────────────────────────────────────
const AsteriskOrnaments: React.FC<{ frame: number }> = ({ frame }) => {
  const rot1 = (frame / FPS) * 30; // CW 30deg/s
  const rot2 = -(frame / FPS) * 30; // CCW
  const dx1 = noise2D("astX1", frame * 0.008, 0) * 5;
  const dy1 = noise2D("astY1", frame * 0.006, 0.5) * 5;
  const dx2 = noise2D("astX2", frame * 0.009, 1) * 5;
  const dy2 = noise2D("astY2", frame * 0.007, 1.5) * 5;

  const AsteriskSVG: React.FC<{ rotation: number }> = ({ rotation }) => (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <g
        transform={`rotate(${rotation} 60 60)`}
        stroke={ORNAMENT_STROKE}
        strokeWidth={3}
        fill="none"
      >
        <line x1="60" y1="10" x2="60" y2="110" />
        <line x1="10" y1="60" x2="110" y2="60" />
        <line x1="25" y1="25" x2="95" y2="95" />
        <line x1="95" y1="25" x2="25" y2="95" />
      </g>
    </svg>
  );

  return (
    <>
      {/* Top-right */}
      <div
        style={{
          position: "absolute",
          right: 60 + dx1,
          top: 100 + dy1,
        }}
      >
        <AsteriskSVG rotation={rot1} />
      </div>
      {/* Bottom-left */}
      <div
        style={{
          position: "absolute",
          left: 60 + dx2,
          bottom: 100 + dy2,
        }}
      >
        <AsteriskSVG rotation={rot2} />
      </div>
    </>
  );
};

// ─── RED DOT ARRAY ──────────────────────────────────────────────────────────
const RedDotArray: React.FC<{
  frame: number;
  delay: number;
  cx: number;
  cy: number;
}> = ({ frame, delay, cx, cy }) => {
  const dots = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return { x: cx + Math.cos(angle) * 150, y: cy + Math.sin(angle) * 150 };
  });

  return (
    <>
      {dots.map((d, i) => {
        const p = sp(frame, delay + i * 2, FPS, SPRINGS.snappy);
        const pulse = 1 + Math.sin(frame * 0.13 + i * 0.8) * 0.04;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x - 15,
              top: d.y - 15,
              width: 30,
              height: 30,
              borderRadius: "50%",
              backgroundColor: ACCENT,
              boxShadow: `0 0 15px ${ACCENT}, 0 0 30px ${DARK_RED_GLOW}`,
              opacity: p,
              transform: `scale(${p * pulse})`,
            }}
          />
        );
      })}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — DARK: "the fear of"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1DarkFear: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open spring (BIBLE: ALWAYS)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit accelerate (BIBLE: ALWAYS)
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s1");

  // Eye opening animation (thread element)
  const eyeOpen = interpolate(fl, [4, 20], [0.05, 0.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const irisScale = sp(fl, 8, FPS, SPRINGS.elastic);

  // Spotlight radial gradient with wander
  const spotCx = 540 + noise2D("spotX1", frame * 0.005, 0) * 4;
  const spotCy = 960 + noise2D("spotY1", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Dark background */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}>
        <LeatherTexture opacity={0.7} />
      </div>

      {/* Spotlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.08) 0%, transparent 45%)`,
        }}
      />

      {/* Z0 — Ghost text + deep bg */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="FEAR"
          f={fl}
          s="gh1"
          fs={350}
          x={-60}
          y={400}
          c={`rgba(224,48,40,0.04)`}
          fontFamily={inter}
        />
      </div>

      {/* Z1 — Question marks */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <QuestionMarks frame={fl} seed="s1" />
      </div>

      {/* Z2 — Eye icon (thread element) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 150,
          top: 350,
          ...parallaxStyle(2, cam),
        }}
      >
        <EyeIcon
          openAmount={eyeOpen}
          size={300}
          irisScale={irisScale}
          pulseFrame={fl}
        />
      </div>

      {/* Z3 — Text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "the" — small connector */}
        <div style={{ position: "absolute", left: 180, top: 780 }}>
          {(() => {
            const p = sp(fl, 6, FPS, SPRINGS.snappy);
            return (
              <div
                style={{
                  fontFamily: inter,
                  fontSize: 50,
                  fontWeight: 400,
                  color: TEXT_ON_DARK,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)`,
                }}
              >
                the
              </div>
            );
          })()}
        </div>

        {/* "fear" — keyword slam with chromatic aberration */}
        <div style={{ position: "absolute", left: 180, top: 830 }}>
          {(() => {
            const p = sp(fl, 10, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], {
              extrapolateRight: "clamp",
            });
            const caIntensity = interpolate(fl, [10, 14, 22], [0, 3, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <ChromaticAberration intensity={caIntensity}>
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 160,
                    fontWeight: 900,
                    color: ACCENT,
                    transform: `scale(${scale})`,
                    transformOrigin: "left center",
                    filter: `blur(${blur}px)`,
                    textShadow: `0 0 20px ${DARK_RED_GLOW}`,
                    letterSpacing: "-0.02em",
                  }}
                >
                  fear
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>

        {/* "of" — small connector */}
        <div style={{ position: "absolute", left: 180, top: 1020 }}>
          {(() => {
            const p = sp(fl, 16, FPS, SPRINGS.snappy);
            return (
              <div
                style={{
                  fontFamily: inter,
                  fontSize: 50,
                  fontWeight: 400,
                  color: TEXT_ON_DARK,
                  opacity: interpolate(p, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)`,
                }}
              >
                of
              </div>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh foreground */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={ACCENT} sd="bk1" />
        <Dots f={fl} n={10} c={`rgba(224,48,40,0.12)`} sd="dt1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — LIGHT: "failure"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2LightFailure: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 46; // 2-frame overlap for white flash
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // White flash transition (2 frames)
  const flashOp =
    fl < 2
      ? 1
      : interpolate(fl, [2, 6], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Camera open
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openSwing = interpolate(openP, [0, 1], [-40, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);

  const cam = useCamera(frame, "s2");

  // Eye (thread element — half open)
  const eyeOpen = interpolate(fl, [4, 18], [0.4, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Spotlight
  const spotCx = 540 + noise2D("spotX2", frame * 0.005, 0) * 5;
  const spotCy = 960 + noise2D("spotY2", frame * 0.004, 0.5) * 4;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openSwing}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Light background */}
      <div
        style={{ position: "absolute", inset: 0, backgroundColor: LIGHT_BG }}
      />

      {/* Spotlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at ${spotCx}px ${spotCy}px, ${SPOTLIGHT} 0%, transparent 60%)`,
        }}
      />

      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="FAIL"
          f={fl}
          s="gh2"
          fs={300}
          x={50}
          y={500}
          c="rgba(26,26,26,0.04)"
          fontFamily={inter}
        />
      </div>

      {/* Z1 — Asterisk ornaments */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <AsteriskOrnaments frame={frame} />
      </div>

      {/* Z2 — Eye icon (thread, half-open) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 125,
          top: 300,
          ...parallaxStyle(2, cam),
        }}
      >
        <EyeIcon openAmount={eyeOpen} size={250} irisScale={1} pulseFrame={fl} />
      </div>

      {/* Z3 — Text "failure" */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 850 }}>
          {(() => {
            const p = sp(fl, 6, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], {
              extrapolateRight: "clamp",
            });
            const caIntensity = interpolate(fl, [6, 10, 18], [0, 3, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <ChromaticAberration intensity={caIntensity}>
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 150,
                    fontWeight: 900,
                    color: ACCENT,
                    transform: `scale(${scale})`,
                    transformOrigin: "left center",
                    filter: `blur(${blur}px)`,
                    letterSpacing: "-0.02em",
                  }}
                >
                  failure
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,26,26,0.08)" sd="bk2" />
        <Dots f={fl} n={8} c="rgba(26,26,26,0.06)" sd="dt2" />
      </div>

      {/* White flash overlay */}
      {flashOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#ffffff",
            opacity: flashOp,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — DARK: "keeps you small"
// ═════════════════════════════════════════════════════════════════════════════
const Scene3DarkSmall: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 94; // 2-frame overlap for black flash
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Black flash transition
  const flashOp =
    fl < 2
      ? 1
      : interpolate(fl, [2, 6], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Camera open (drop-in vertical)
  const openP = sp(fl, 2, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openY = interpolate(openP, [0, 1], [-30, 0]);

  // Camera exit (fade to black for final scene)
  const exitP = interpolate(fl, [END - START - 12, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "s3");

  // Eye fully open (thread element — apex)
  const eyeOpen = interpolate(fl, [4, 14], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const irisScale = sp(fl, 6, FPS, SPRINGS.elastic);

  // Slow zoom-in during scene
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.08], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Spotlight narrow vertical
  const spotCx = 540 + noise2D("spotX3", frame * 0.005, 0) * 3;
  const spotCy = 800 + noise2D("spotY3", frame * 0.004, 0.5) * 3;

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY + openY}px) rotate(${cam.wR}deg)`,
        opacity: exitOp,
      }}
    >
      {/* Dark background */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: DARK_BG }}>
        <LeatherTexture opacity={0.7} />
      </div>

      {/* Narrow spotlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 30% 60% at ${spotCx}px ${spotCy}px, rgba(232,232,240,0.1) 0%, transparent 50%)`,
        }}
      />

      {/* Red ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 540px 400px, ${DARK_RED_GLOW} 0%, transparent 40%)`,
          opacity: 0.3,
        }}
      />

      {/* Z0 — Ghost text */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="SMALL"
          f={fl}
          s="gh3"
          fs={350}
          x={-40}
          y={450}
          c={`rgba(224,48,40,0.04)`}
          fontFamily={inter}
        />
      </div>

      {/* Z1 — Question marks + red dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <QuestionMarks frame={fl} seed="s3" />
        <RedDotArray frame={fl} delay={4} cx={540} cy={280} />
      </div>

      {/* Z2 — Eye fully open + Laser beam */}
      <div
        style={{
          position: "absolute",
          left: 540 - 175,
          top: 300,
          ...parallaxStyle(2, cam),
        }}
      >
        <EyeIcon
          openAmount={eyeOpen}
          size={350}
          irisScale={irisScale}
          pulseFrame={fl}
        />
      </div>
      <div style={{ ...parallaxStyle(2, cam) }}>
        <LaserBeam frame={fl} delay={16} x={540} y={470} />
      </div>

      {/* Z3 — Text "keeps you small" */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* "keeps you" — typewriter */}
        <div style={{ position: "absolute", left: 180, top: 1100 }}>
          <Typewriter
            text="keeps you"
            delay={4}
            speed={2}
            fontSize={50}
            fontWeight={400}
            fontFamily={inter}
            color={TEXT_ON_DARK}
            cursorColor={ACCENT}
          />
        </div>

        {/* "small" — keyword slam */}
        <div style={{ position: "absolute", left: 180, top: 1170 }}>
          {(() => {
            const p = sp(fl, 12, FPS, SPRINGS.slam);
            const scale = interpolate(p, [0, 1], [0, 1]);
            const blur = interpolate(p, [0, 0.5], [12, 0], {
              extrapolateRight: "clamp",
            });
            const caIntensity = interpolate(fl, [12, 16, 24], [0, 3, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <ChromaticAberration intensity={caIntensity}>
                <div
                  style={{
                    fontFamily: inter,
                    fontSize: 170,
                    fontWeight: 900,
                    color: ACCENT,
                    transform: `scale(${scale})`,
                    transformOrigin: "left center",
                    filter: `blur(${blur}px)`,
                    textShadow: `0 0 20px ${DARK_RED_GLOW}`,
                    letterSpacing: "-0.02em",
                  }}
                >
                  small
                </div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>

      {/* Z4 — Bokeh + particles */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={ACCENT} sd="bk3" />
        <Dots f={fl} n={12} c={`rgba(224,48,40,0.1)`} sd="dt3" />
      </div>

      {/* Black flash overlay */}
      {flashOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#000000",
            opacity: flashOp,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterLI1Fear: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DARK_BG,
        overflow: "hidden",
      }}
    >
      {/* Scenes */}
      <Scene1DarkFear frame={frame} />
      <Scene2LightFailure frame={frame} />
      <Scene3DarkSmall frame={frame} />

      {/* Global effects stack (BIBLE: ALWAYS) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.3, 0], {
          extrapolateRight: "clamp",
        })}
        color={ACCENT}
      />
      <ScanLineFlash
        progress={interpolate(frame, [44, 50], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [92, 98], [0, 0.4], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={35} color="rgba(10,10,10,0.7)" />
    </AbsoluteFill>
  );
};
