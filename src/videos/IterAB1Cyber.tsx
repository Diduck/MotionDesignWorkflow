/**
 * IterAB1Cyber — Cyber Shield Agency (agency-bold template)
 * Iteration 1: Baseline quality test for agency-bold workflow
 * 6s @ 24fps = 144 frames, 3 scenes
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
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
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
import { CharStagger, SplitReveal, CounterRoll, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: oswald } = loadOswald("normal", {
  weights: ["700"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

// ─── PALETTE (agency-bold) ──────────────────────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";
const PASTEL_A = "#b5d6c8";
const PASTEL_B = "#e8c9b8";

// ─── CONSTANTS ──────────────────────────────────────────────────────────────
const FPS = 24;

// ─── CAMERA WANDER (BIBLE: ALWAYS) ──────────────────────────────────────────
const useCamera = (frame: number, seed: string) => {
  const wX = noise2D(`${seed}X`, frame * 0.012, 0) * 10;
  const wY = noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7;
  const wR = noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(frame * 0.05) * 0.003;
  return { wX, wY, wR, wZ };
};

// ─── Z-LAYER PARALLAX (BIBLE: ALWAYS 5 layers) ─────────────────────────────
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

// ─── BLUEPRINT GRID (agency-bold element) ───────────────────────────────────
const BlueprintGrid: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 40) {
    lines.push(
      <line
        key={`v${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={1920}
        stroke={WHITE}
        strokeWidth={0.5}
        opacity={0.08}
      />
    );
  }
  for (let y = 0; y <= 1920; y += 40) {
    lines.push(
      <line
        key={`h${y}`}
        x1={0}
        y1={y}
        x2={1080}
        y2={y}
        stroke={WHITE}
        strokeWidth={0.5}
        opacity={0.08}
      />
    );
  }
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0 }}
    >
      {lines}
    </svg>
  );
};

// ─── 3D SHIELD SVG (hero visual S1) ────────────────────────────────────────
const ShieldIcon: React.FC<{
  size: number;
  frame: number;
  glow?: boolean;
}> = ({ size, frame, glow = true }) => {
  const breathe = Math.sin(frame * 0.08) * 2;
  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 200 230"
      fill="none"
      style={{ filter: glow ? `drop-shadow(0 0 12px ${BLUE}) drop-shadow(0 0 24px rgba(58,123,213,0.3))` : undefined }}
    >
      {/* Shield body */}
      <path
        d="M100 10 L185 55 L185 130 C185 175 150 210 100 225 C50 210 15 175 15 130 L15 55 Z"
        fill={BLUE}
        stroke={WHITE}
        strokeWidth={3}
        style={{ transform: `translateY(${breathe}px)` }}
      />
      {/* Inner shield gradient */}
      <path
        d="M100 30 L170 65 L170 125 C170 165 140 195 100 208 C60 195 30 165 30 125 L30 65 Z"
        fill="url(#shieldGrad)"
        opacity={0.8}
      />
      {/* Lock body */}
      <rect x="75" y="110" width="50" height="40" rx="6" fill={WHITE} opacity={0.95} />
      {/* Lock shackle */}
      <path
        d="M82 110 L82 95 C82 80 100 70 118 80 L118 95 L118 110"
        fill="none"
        stroke={WHITE}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Keyhole */}
      <circle cx="100" cy="125" r="6" fill={NAVY} />
      <rect x="97" y="128" width="6" height="12" rx="2" fill={NAVY} />
      <defs>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={BLUE_LIGHT} />
          <stop offset="100%" stopColor={BLUE} />
        </linearGradient>
      </defs>
    </svg>
  );
};

// ─── SERVER RACK SVG (hero visual S2) ───────────────────────────────────────
const ServerRack: React.FC<{ frame: number; size: number }> = ({
  frame,
  size,
}) => {
  const led1 = Math.sin(frame * 0.3) > 0 ? 1 : 0.3;
  const led2 = Math.sin(frame * 0.25 + 1) > 0 ? 1 : 0.3;
  const led3 = Math.sin(frame * 0.35 + 2) > 0 ? 1 : 0.3;
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 200 240"
      fill="none"
      style={{
        filter: `drop-shadow(0 0 15px rgba(58,123,213,0.4)) drop-shadow(0 0 30px rgba(58,123,213,0.2))`,
      }}
    >
      {/* Rack frame */}
      <rect
        x="20"
        y="10"
        width="160"
        height="220"
        rx="12"
        fill="#2a2f3a"
        stroke={BLUE}
        strokeWidth={2}
      />
      {/* Server unit 1 */}
      <rect x="35" y="25" width="130" height="55" rx="6" fill="#1a1f2a" stroke="#4a5568" strokeWidth={1} />
      <circle cx="55" cy="52" r="5" fill="#48bb78" opacity={led1} />
      <circle cx="72" cy="52" r="5" fill="#48bb78" opacity={led2} />
      <rect x="100" y="42" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="50" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="58" width="50" height="4" rx="2" fill="#4a5568" />
      {/* Server unit 2 */}
      <rect x="35" y="90" width="130" height="55" rx="6" fill="#1a1f2a" stroke="#4a5568" strokeWidth={1} />
      <circle cx="55" cy="117" r="5" fill="#f6e05e" opacity={led3} />
      <circle cx="72" cy="117" r="5" fill="#48bb78" opacity={led1} />
      <rect x="100" y="107" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="115" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="123" width="50" height="4" rx="2" fill="#4a5568" />
      {/* Server unit 3 */}
      <rect x="35" y="155" width="130" height="55" rx="6" fill="#1a1f2a" stroke="#4a5568" strokeWidth={1} />
      <circle cx="55" cy="182" r="5" fill="#48bb78" opacity={led2} />
      <circle cx="72" cy="182" r="5" fill="#48bb78" opacity={led3} />
      <rect x="100" y="172" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="180" width="50" height="4" rx="2" fill="#4a5568" />
      <rect x="100" y="188" width="50" height="4" rx="2" fill="#4a5568" />
    </svg>
  );
};

// ─── GLOBE SVG (hero visual S3) ─────────────────────────────────────────────
const GlobeNetwork: React.FC<{ frame: number; size: number }> = ({
  frame,
  size,
}) => {
  const rot = frame * 0.5;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      style={{
        filter: `drop-shadow(0 0 12px rgba(58,123,213,0.5)) drop-shadow(0 0 24px rgba(58,123,213,0.25))`,
      }}
    >
      {/* Globe circle */}
      <circle cx="100" cy="100" r="85" fill="url(#globeGrad)" stroke={BLUE_LIGHT} strokeWidth={2} />
      {/* Latitude lines */}
      <ellipse cx="100" cy="100" rx="85" ry="30" fill="none" stroke={WHITE} strokeWidth={0.8} opacity={0.25} />
      <ellipse cx="100" cy="100" rx="85" ry="55" fill="none" stroke={WHITE} strokeWidth={0.8} opacity={0.2} />
      {/* Longitude lines */}
      <ellipse
        cx="100"
        cy="100"
        rx="30"
        ry="85"
        fill="none"
        stroke={WHITE}
        strokeWidth={0.8}
        opacity={0.25}
        transform={`rotate(${rot} 100 100)`}
      />
      <ellipse
        cx="100"
        cy="100"
        rx="55"
        ry="85"
        fill="none"
        stroke={WHITE}
        strokeWidth={0.8}
        opacity={0.2}
        transform={`rotate(${rot + 30} 100 100)`}
      />
      {/* Network nodes */}
      {[
        [65, 55],
        [130, 70],
        [90, 120],
        [140, 130],
        [60, 140],
      ].map(([nx, ny], i) => (
        <React.Fragment key={i}>
          <circle
            cx={nx}
            cy={ny}
            r={4}
            fill={ACCENT}
            opacity={0.7 + Math.sin(frame * 0.2 + i) * 0.3}
          />
          {i < 4 && (
            <line
              x1={nx}
              y1={ny}
              x2={[130, 90, 140, 60][i]}
              y2={[70, 120, 130, 140][i]}
              stroke={ACCENT}
              strokeWidth={1}
              opacity={0.3}
            />
          )}
        </React.Fragment>
      ))}
      <defs>
        <radialGradient id="globeGrad" cx="40%" cy="35%">
          <stop offset="0%" stopColor={BLUE_LIGHT} />
          <stop offset="100%" stopColor={NAVY} />
        </radialGradient>
      </defs>
    </svg>
  );
};

// ─── SERVICE LABEL BANNERS (agency-bold element) ────────────────────────────
const ServiceLabels: React.FC<{
  labels: string[];
  frame: number;
  delay: number;
  stagger: number;
}> = ({ labels, frame, delay, stagger }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "center",
      }}
    >
      {labels.map((label, i) => {
        const p = sp(frame, delay + i * stagger, FPS, SPRINGS.snappy);
        const clipX = interpolate(p, [0, 1], [100, 0]);
        const opacity = interpolate(p, [0, 0.2], [0, 1], {
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              background: WHITE,
              padding: "12px 32px",
              borderRadius: 4,
              clipPath: `inset(0 ${clipX}% 0 0)`,
              opacity,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontWeight: 700,
                fontSize: 32,
                color: NAVY,
                letterSpacing: "0.05em",
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ─── WATERMARK (agency-bold persistent element) ─────────────────────────────
const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 48,
      right: 48,
      width: 64,
      height: 64,
      background: ACCENT,
      borderRadius: 6,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 15,
    }}
  >
    <span
      style={{
        fontFamily: inter,
        fontWeight: 700,
        fontSize: 28,
        color: NAVY,
      }}
    >
      CS
    </span>
  </div>
);

// ─── THREAD ELEMENT: Shield that persists and grows ─────────────────────────
const ShieldThread: React.FC<{ frame: number }> = ({ frame }) => {
  const size = interpolate(frame, [0, 144], [60, 120], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 10], [0, 0.25], {
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [0, 144], [180, 140], {
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        right: 48,
        top: y,
        opacity,
        zIndex: 10,
      }}
    >
      <ShieldIcon size={size} frame={frame} glow={false} />
    </div>
  );
};

// ─── LONG DIAGONAL CAST SHADOW (agency-bold signature) ──────────────────────
const longShadowStyle = (color: string): React.CSSProperties => {
  const shadows: string[] = [];
  for (let i = 1; i <= 8; i++) {
    shadows.push(`${i * 4}px ${i * 4}px 0px rgba(0,0,0,${0.4 - i * 0.04})`);
  }
  return { textShadow: shadows.join(", "), color };
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Hook: "WE PROTECT YOUR DATA"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open (BIBLE: ALWAYS)
  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);
  const openX = interpolate(openP, [0, 1], [40, 0]);

  // Camera exit (BIBLE: ALWAYS)
  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 1.8]); // zoom-to-icon exit

  const cam = useCamera(frame, "c1");

  // Shield entrance — ArcEntrance style
  const shieldP = sp(fl, 3, FPS, SPRINGS.elastic);
  const shieldScale = interpolate(shieldP, [0, 1], [0.3, 1]);
  const shieldY = interpolate(shieldP, [0, 1], [200, 0]) + (-0.5 * 200 * Math.sin(shieldP * Math.PI));
  const shieldOp = interpolate(shieldP, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Accent scale-explode
  const acP = sp(fl, 10, FPS, SPRINGS.elastic);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [12, 0], {
    extrapolateRight: "clamp",
  });
  const acOp = interpolate(acP, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "50% 30%", // zoom toward shield
      }}
    >
      {/* Z0 — deep bg ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <Ghost
          t="SHIELD"
          f={fl}
          s="gh1"
          fs={320}
          x={-60}
          y={350}
          c="rgba(58,123,213,0.04)"
          fontFamily={oswald}
        />
      </div>

      {/* Z1 — blueprint grid + dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <BlueprintGrid />
        <Dots f={fl} n={12} c="rgba(255,255,255,0.06)" sd="dt1" />
      </div>

      {/* Z2 — shield hero */}
      <div
        style={{
          position: "absolute",
          left: 540 - 210,
          top: 300,
          transform: pxTransform(
            2,
            cam,
            `scale(${shieldScale}) translateY(${shieldY}px)`
          ),
          opacity: shieldOp,
        }}
      >
        <ShieldIcon size={420} frame={fl} />
      </div>

      {/* Z2 — decorative line in mediane band */}
      <div
        style={{
          position: "absolute",
          left: 180,
          top: 950,
          width: 720,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${BLUE}, transparent)`,
          opacity: interpolate(fl, [8, 14], [0, 0.3], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          ...parallaxStyle(2, cam),
        }}
      />

      {/* Z3 — text (anchored, no parallax) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Setup text */}
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="WE PROTECT"
            delay={4}
            fontSize={100}
            fontWeight={900}
            fontFamily={oswald}
            color={WHITE}
            springConfig={SPRINGS.slam}
            style={longShadowStyle(WHITE)}
          />
        </div>
        {/* Accent text */}
        <div style={{ position: "absolute", left: 180, top: 1430 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 2 : 0}>
            <div
              style={{
                fontFamily: oswald,
                fontSize: 120,
                fontWeight: 700,
                fontStyle: "italic",
                transform: `scale(${acScale})`,
                transformOrigin: "center center",
                filter: `blur(${acBlur}px)`,
                opacity: acOp,
                ...longShadowStyle(ACCENT),
              }}
            >
              YOUR DATA
            </div>
          </ChromaticAberration>
        </div>
        {/* Decorative tag in lower zone */}
        <div
          style={{
            position: "absolute",
            left: 180,
            top: 1620,
            opacity: interpolate(fl, [16, 22], [0, 0.5], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              fontFamily: inter,
              fontSize: 20,
              fontWeight: 400,
              color: WHITE,
              letterSpacing: "0.2em",
              opacity: 0.5,
            }}
          >
            CYBERSECURITY AGENCY
          </span>
        </div>
      </div>

      {/* Z4 — foreground bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(58,123,213,0.15)" sd="bk1" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "SECURE YOUR BUSINESS"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Secure: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "c2");

  // Server entrance
  const srvP = sp(fl, 4, FPS, SPRINGS.heavy);
  const srvScale = interpolate(srvP, [0, 1], [0.4, 1]);
  const srvY = interpolate(srvP, [0, 1], [150, 0]);
  const srvOp = interpolate(srvP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — gradient bg + ghost */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${BLUE}, ${BLUE_LIGHT})`,
          }}
        />
        <Ghost
          t="SECURE"
          f={fl}
          s="gh2"
          fs={280}
          x={50}
          y={400}
          c="rgba(255,255,255,0.04)"
          fontFamily={oswald}
        />
      </div>

      {/* Z1 — grid */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <BlueprintGrid />
        <Dots f={fl} n={10} c="rgba(255,255,255,0.08)" sd="dt2" />
      </div>

      {/* Z2 — server rack hero */}
      <div
        style={{
          position: "absolute",
          left: 540 - 200,
          top: 250,
          transform: pxTransform(
            2,
            cam,
            `scale(${srvScale}) translateY(${srvY}px)`
          ),
          opacity: srvOp,
        }}
      >
        <ServerRack frame={fl} size={400} />
      </div>

      {/* Z2 — service labels (mediane band) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 150,
          top: 900,
          ...parallaxStyle(2, cam),
        }}
      >
        <ServiceLabels
          labels={["FIREWALL", "ENCRYPTION", "MONITORING"]}
          frame={fl}
          delay={10}
          stagger={4}
        />
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="SECURE YOUR"
            delay={6}
            fontSize={90}
            fontWeight={900}
            fontFamily={oswald}
            color={WHITE}
            springConfig={SPRINGS.snappy}
            style={longShadowStyle(WHITE)}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1420 }}>
          <CharStagger
            text="BUSINESS"
            delay={12}
            fontSize={120}
            fontWeight={900}
            fontFamily={oswald}
            color={ACCENT}
            from="bottom"
            springConfig={SPRINGS.elastic}
            style={longShadowStyle(ACCENT)}
          />
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(245,214,22,0.1)" sd="bk2" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SHIELD YOUR FUTURE" + CTA
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Future: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const openBlur = interpolate(openP, [0, 1], [8, 0], {
    extrapolateRight: "clamp",
  });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitP = interpolate(fl, [END - START - 10, END - START], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "c3");

  // Globe entrance
  const globeP = sp(fl, 3, FPS, SPRINGS.heavy);
  const globeScale = interpolate(globeP, [0, 1], [0.5, 1]);
  const globeOp = interpolate(globeP, [0, 0.2], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Accent scale-explode
  const acP = sp(fl, 14, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], {
    extrapolateRight: "clamp",
  });
  const acOp = interpolate(acP, [0, 0.15], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — pastel gradient bg */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(0, cam) }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(135deg, ${PASTEL_A}, ${PASTEL_B})`,
          }}
        />
        <Ghost
          t="FUTURE"
          f={fl}
          s="gh3"
          fs={300}
          x={-40}
          y={450}
          c="rgba(26,58,138,0.04)"
          fontFamily={oswald}
        />
      </div>

      {/* Z1 — subtle dots */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(26,58,138,0.06)" sd="dt3" />
      </div>

      {/* Z2 — globe hero */}
      <div
        style={{
          position: "absolute",
          left: 540 - 225,
          top: 250,
          transform: pxTransform(2, cam, `scale(${globeScale})`),
          opacity: globeOp,
        }}
      >
        <GlobeNetwork frame={fl} size={450} />
      </div>

      {/* Z2 — counter in mediane band */}
      <div
        style={{
          position: "absolute",
          left: 540 - 120,
          top: 950,
          textAlign: "center",
          ...parallaxStyle(2, cam),
        }}
      >
        <CounterRoll
          from={0}
          to={99.9}
          delay={8}
          duration={24}
          fontSize={72}
          fontWeight={900}
          fontFamily={oswald}
          color={NAVY}
          suffix="%"
          style={{ letterSpacing: "-0.02em" }}
        />
        <div
          style={{
            fontFamily: inter,
            fontSize: 22,
            fontWeight: 700,
            color: NAVY,
            opacity: 0.7,
            marginTop: 4,
            letterSpacing: "0.15em",
          }}
        >
          UPTIME GUARANTEED
        </div>
      </div>

      {/* Z3 — text (anchored) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1300 }}>
          <SplitReveal
            text="SHIELD YOUR"
            delay={8}
            fontSize={90}
            fontWeight={900}
            fontFamily={oswald}
            color={NAVY}
            springConfig={SPRINGS.snappy}
            style={longShadowStyle(NAVY)}
          />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1420 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div
              style={{
                fontFamily: oswald,
                fontSize: 130,
                fontWeight: 700,
                fontStyle: "italic",
                transform: `scale(${acScale})`,
                transformOrigin: "center center",
                filter: `blur(${acBlur}px)`,
                opacity: acOp,
                ...longShadowStyle(ACCENT),
              }}
            >
              FUTURE
            </div>
          </ChromaticAberration>
        </div>
        {/* Lower zone decorative */}
        <div
          style={{
            position: "absolute",
            left: 180,
            top: 1620,
            opacity: interpolate(fl, [18, 24], [0, 0.6], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              fontFamily: inter,
              fontSize: 20,
              fontWeight: 700,
              color: NAVY,
              letterSpacing: "0.2em",
              opacity: 0.5,
            }}
          >
            GET STARTED TODAY →
          </span>
        </div>
      </div>

      {/* Z4 — bokeh */}
      <div style={{ position: "absolute", inset: 0, ...parallaxStyle(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(26,58,138,0.08)" sd="bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ─── DIAGONAL STRIPE WIPE TRANSITION ────────────────────────────────────────
const DiagonalStripeWipe: React.FC<{
  frame: number;
  start: number;
  duration?: number;
}> = ({ frame, start, duration = 14 }) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;

  const expandPhase = duration * 0.45;
  const recedePhase = duration * 0.55;

  let coverage: number;
  if (fl < expandPhase) {
    coverage = interpolate(fl, [0, expandPhase], [0, 1], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else {
    coverage = interpolate(fl, [expandPhase, duration], [1, 0], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }

  if (coverage < 0.01) return null;

  const w = coverage * 2500;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -500,
          top: -500,
          width: w,
          height: 3000,
          background: "#000000",
          transform: "rotate(45deg)",
          transformOrigin: "top left",
        }}
      />
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const IterAB1Cyber: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DARK,
        overflow: "hidden",
      }}
    >
      {/* Scenes */}
      <Scene1Hook frame={frame} />
      <Scene2Secure frame={frame} />

      {/* Diagonal stripe wipe transition S2→S3 */}
      <DiagonalStripeWipe frame={frame} start={88} duration={14} />

      <Scene3Future frame={frame} />

      {/* Thread elements */}
      <Watermark />
      <ShieldThread frame={frame} />

      {/* Global effects stack (BIBLE: ALWAYS) */}
      <LightLeak
        progress={interpolate(frame, [0, 20, 50], [0, 0.4, 0], {
          extrapolateRight: "clamp",
        })}
        color={BLUE_LIGHT}
      />
      <ScanLineFlash
        progress={interpolate(frame, [42, 48], [0, 0.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [90, 96], [0, 0.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={35} />
    </AbsoluteFill>
  );
};
