/**
 * Shared Effects — composants visuels réutilisables
 * Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak,
 * ChromaticAberration, ScanLineFlash
 *
 * ⚠ Ghost + Dots + Bokeh acceptent fontFamily/color en props
 *   pour supporter les design templates custom (pas de hard-code inter/WHITE).
 */
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";

// Default fallbacks — overridden by props when using a custom design template
const DEFAULT_FONT = "Inter, sans-serif";
const DEFAULT_FG = "#ffffff";

// ─── GRAIN (animated seed per frame = real film grain) ──────────────────────
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => {
  const frame = useCurrentFrame();
  // Change seed every frame → grain moves like real film
  const seed = frame % 1000;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <filter id={`grain-${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency={0.75}
            numOctaves={4}
            seed={seed}
            stitchTiles="stitch"
          />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#grain-${seed})`}
          opacity={opacity}
          style={{ mixBlendMode: "overlay" }}
        />
      </svg>
    </div>
  );
};

// ─── VIGNETTE ───────────────────────────────────────────────────────────────
export const Vignette: React.FC<{ i?: number }> = ({ i = 0.7 }) => (
  <div
    style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      background: `radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,${i}) 100%)`,
    }}
  />
);

// ─── EDGE BLUR (uses box-shadow for reliable Remotion render) ───────────────
export const EdgeBlur: React.FC<{ intensity?: number; color?: string }> = ({
  intensity = 40, color = "rgba(0,0,0,0.6)",
}) => (
  <div
    style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      boxShadow: `inset 0 0 ${intensity}px ${Math.round(intensity * 0.6)}px ${color}`,
    }}
  />
);

// ─── GHOST TEXT (background) ────────────────────────────────────────────────
export const Ghost: React.FC<{
  t: string; f: number; s: string;
  fs?: number; x?: number; y?: number; r?: number; c?: string;
  /** Override fontFamily for custom design templates (default: Inter) */
  fontFamily?: string;
}> = ({ t, f, s, fs = 300, x = -80, y = 400, r = -3, c = "rgba(255,255,255,0.06)", fontFamily = DEFAULT_FONT }) => (
  <div
    style={{
      position: "absolute",
      left: x + f * 0.15 + noise2D(s, f * 0.004, 0) * 4,
      top: y + f * 0.08,
      fontSize: fs, fontFamily, fontWeight: 900, color: c,
      transform: `rotate(${r}deg) scale(${1 + Math.sin(f * 0.03) * 0.008})`,
      whiteSpace: "nowrap", pointerEvents: "none", lineHeight: 0.85,
    }}
  >
    {t}
  </div>
);

// ─── FLOATING DOTS (particles) ──────────────────────────────────────────────
export const Dots: React.FC<{
  f: number; n?: number; c?: string; sp?: number; sd?: string;
}> = ({ f, n = 15, c = DEFAULT_FG, sp: speed = 0.5, sd = "fp" }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const px = random(`${sd}x${i}`) * 1080;
      const bY = random(`${sd}y${i}`) * 1920;
      const sz = 1.5 + random(`${sd}s${i}`) * 3;
      const dr = noise2D(`${sd}d${i}`, f * 0.008 * speed, 0) * 30;
      const py = (bY - f * speed * (2 + random(`${sd}sp${i}`) * 3) + 2000) % 2000 - 40;
      return (
        <div key={i} style={{
          position: "absolute", left: px + dr, top: py,
          width: sz, height: sz, borderRadius: "50%",
          backgroundColor: c, opacity: 0.08 + random(`${sd}o${i}`) * 0.15,
        }} />
      );
    })}
  </>
);

// ─── BOKEH (foreground blur circles) ────────────────────────────────────────
export const Bokeh: React.FC<{
  f: number; n?: number; c?: string; sd?: string;
}> = ({ f, n = 6, c = DEFAULT_FG, sd = "bk" }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const px = random(`${sd}x${i}`) * 1200 - 60;
      const bY = random(`${sd}y${i}`) * 2100 - 90;
      const sz = 15 + random(`${sd}s${i}`) * 40;
      const dr = noise2D(`${sd}d${i}`, f * 0.004, 0) * 40;
      const py = (bY - f * 0.8 + 2200) % 2200 - 100;
      return (
        <div key={i} style={{
          position: "absolute", left: px + dr, top: py,
          width: sz, height: sz, borderRadius: "50%",
          backgroundColor: c, opacity: 0.03 + random(`${sd}o${i}`) * 0.05,
          filter: "blur(4px)",
        }} />
      );
    })}
  </>
);

// ─── LIGHT LEAK ─────────────────────────────────────────────────────────────
export const LightLeak: React.FC<{ progress: number; color?: string }> = ({
  progress, color = DEFAULT_FG,
}) => {
  const op = interpolate(progress, [0, 0.3, 1], [0, 0.7, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return (
    <div style={{
      position: "absolute", inset: 0,
      background: `radial-gradient(ellipse at 60% 40%, ${color} 0%, transparent 70%)`,
      opacity: op, mixBlendMode: "screen", pointerEvents: "none",
    }} />
  );
};

// ─── CHROMATIC ABERRATION ───────────────────────────────────────────────────
export const ChromaticAberration: React.FC<{
  children: React.ReactNode; intensity: number;
}> = ({ children, intensity }) => {
  if (intensity < 0.1) return <>{children}</>;
  const px = intensity * 4;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${px}px)`, opacity: 0.5, mixBlendMode: "screen", filter: "hue-rotate(-30deg) saturate(2)" }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-px}px)`, opacity: 0.5, mixBlendMode: "screen", filter: "hue-rotate(30deg) saturate(2)" }}>{children}</div>
      {children}
    </div>
  );
};

// ─── SCAN LINE FLASH ────────────────────────────────────────────────────────
export const ScanLineFlash: React.FC<{ progress: number }> = ({ progress }) => {
  const op = interpolate(progress, [0, 0.15, 0.5], [0, 0.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (op < 0.01) return null;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: op, pointerEvents: "none",
      backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)",
    }} />
  );
};
