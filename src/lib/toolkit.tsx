/**
 * MOTION TOOLKIT — Techniques de motion design senior
 *
 * Techniques que tu n'utilises PAS encore dans tes compositions.
 * Import ce que tu veux, mix comme tu veux.
 *
 * ┌─────────────────────────────────────────────────────┐
 * │  TEXT REVEALS                                        │
 * │  - CharStagger     lettres une par une               │
 * │  - TextScramble    chars random → texte final        │
 * │  - Typewriter      char par char + curseur           │
 * │  - SplitReveal     mot split haut/bas qui se rejoint │
 * │  - KineticLine     mots à vitesses différentes       │
 * │  - CounterRoll     chiffre qui roule                 │
 * ├─────────────────────────────────────────────────────┤
 * │  MOTION PATHS                                        │
 * │  - PathFollower    élément suit une courbe bézier    │
 * │  - ArcEntrance     entrée en arc (pas ligne droite)  │
 * │  - OrbitMotion     rotation orbitale continue        │
 * ├─────────────────────────────────────────────────────┤
 * │  EFFECTS                                             │
 * │  - GlitchSlice     glitch horizontal slicé           │
 * │  - PerspectiveTilt 3D rotation perspective           │
 * │  - StaggerGrid     grille d'éléments en vague        │
 * │  - MaskExpand       masque SVG qui expand             │
 * │  - WaveDistort     distortion ondulée                │
 * └─────────────────────────────────────────────────────┘
 */

import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  random,
  Easing,
  AbsoluteFill,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { sp as designSp, eOut, eOutBack, eAccel } from "./design";
import type { SpringConfig } from "./design";

// ─── SPRING PRESETS ─────────────────────────────────────────────────────────
// Re-export SpringConfig for backwards compat
export type { SpringConfig };

export const SPRINGS: Record<string, SpringConfig> = {
  /** Snappy, minimal overshoot */
  snappy: { stiffness: 200, damping: 18, mass: 0.6 },
  /** Big elastic overshoot — punchy */
  elastic: { stiffness: 300, damping: 8, mass: 0.4 },
  /** Heavy, slow, dramatic */
  heavy: { stiffness: 60, damping: 14, mass: 1.5 },
  /** Wobbly — lots of bounce */
  wobbly: { stiffness: 180, damping: 6, mass: 0.5 },
  /** Gentle float-in */
  gentle: { stiffness: 40, damping: 20, mass: 2 },
  /** Impact slam — fast start, hard stop */
  slam: { stiffness: 400, damping: 22, mass: 0.3 },
};

export const EASINGS = {
  /** Expo out — fast start, very slow end */
  expoOut: eOut,
  /** Back out — slight overshoot */
  backOut: eOutBack,
  /** Accelerate out — for exits */
  accel: eAccel,
  /** Circ out — sharp deceleration */
  circOut: Easing.bezier(0, 0.55, 0.45, 1),
} as const;

/** Shorthand spring with delay — delegates to design.ts single source of truth */
export const sp = designSp;


// ═════════════════════════════════════════════════════════════════════════════
//  TEXT REVEALS
// ═════════════════════════════════════════════════════════════════════════════

/**
 * CharStagger — chaque lettre entre indépendamment
 * Chaque char a son propre spring avec un délai incrémental.
 * Tu peux contrôler: direction d'entrée, rotation, scale.
 */
export const CharStagger: React.FC<{
  text: string;
  delay?: number;
  /** Frames entre chaque lettre */
  charGap?: number;
  fontSize: number;
  fontWeight?: number;
  fontFamily: string;
  color: string;
  /** Direction d'entrée de chaque char */
  from?: "bottom" | "top" | "left" | "right" | "scale" | "rotate";
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  text, delay = 0, charGap = 2, fontSize, fontWeight = 900,
  fontFamily, color, from = "bottom", springConfig = SPRINGS.elastic,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "inline-flex", ...style }}>
      {text.split("").map((char, i) => {
        const charDelay = delay + i * charGap;
        const progress = sp(frame, charDelay, fps, springConfig);

        const transforms: Record<string, string> = {
          bottom: `translateY(${interpolate(progress, [0, 1], [60, 0])}px)`,
          top: `translateY(${interpolate(progress, [0, 1], [-60, 0])}px)`,
          left: `translateX(${interpolate(progress, [0, 1], [-40, 0])}px)`,
          right: `translateX(${interpolate(progress, [0, 1], [40, 0])}px)`,
          scale: `scale(${interpolate(progress, [0, 1], [0, 1])})`,
          rotate: `rotate(${interpolate(progress, [0, 1], [90, 0])}deg)`,
        };

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily,
              fontSize,
              fontWeight,
              color,
              transform: transforms[from],
              opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              whiteSpace: char === " " ? "pre" : undefined,
              minWidth: char === " " ? fontSize * 0.3 : undefined,
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};

/**
 * TextScramble — caractères aléatoires qui se résolvent vers le texte final
 * Effet "terminal hacker" / décodage.
 */
export const TextScramble: React.FC<{
  text: string;
  delay?: number;
  /** Durée totale de la résolution en frames */
  duration?: number;
  fontSize: number;
  fontWeight?: number;
  fontFamily: string;
  color: string;
  scrambleColor?: string;
  /** Jeu de caractères pour le scramble */
  charset?: string;
  /** Spring config for entrance opacity (optional, uses timing instead) */
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  text, delay = 0, duration = 20, fontSize, fontWeight = 900,
  fontFamily, color, scrambleColor, charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%",
  springConfig: _sc, style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + duration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const result = text.split("").map((char, i) => {
    if (char === " ") return " ";
    // Chaque char se résout à un moment différent
    const charProgress = interpolate(
      progress,
      [i / text.length, Math.min((i + 3) / text.length, 1)],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    if (charProgress >= 1) return char;
    // Random char basé sur la frame pour que ça change à chaque frame
    const rIdx = Math.floor(random(`scr-${i}-${frame}`) * charset.length);
    return charset[rIdx];
  });

  const opacity = interpolate(frame, [delay, delay + 3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      fontFamily, fontSize, fontWeight, color: scrambleColor || color,
      letterSpacing: "-0.02em", opacity, ...style,
    }}>
      {result.map((char, i) => {
        const resolved = char === text[i];
        return (
          <span key={i} style={{
            color: resolved ? color : scrambleColor || color,
            opacity: resolved ? 1 : 0.6,
          }}>
            {char}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Typewriter — char par char avec curseur clignotant
 */
export const Typewriter: React.FC<{
  text: string;
  delay?: number;
  /** Frames par caractère */
  speed?: number;
  fontSize: number;
  fontWeight?: number;
  fontFamily: string;
  color: string;
  cursorColor?: string;
  /** Spring config (optional, uses timing instead) */
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  text, delay = 0, speed = 1.5, fontSize, fontWeight = 400,
  fontFamily, color, cursorColor, springConfig: _sc, style,
}) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - delay);
  const charCount = Math.min(Math.floor(elapsed / speed), text.length);
  const visible = text.slice(0, charCount);
  const done = charCount >= text.length;
  const cursorVisible = !done || Math.sin(frame * 0.4) > 0;

  return (
    <div style={{ fontFamily, fontSize, fontWeight, color, ...style }}>
      {visible}
      {cursorVisible && (
        <span style={{ color: cursorColor || color, opacity: 0.8 }}>|</span>
      )}
    </div>
  );
};

/**
 * SplitReveal — le mot est coupé en deux (haut/bas ou gauche/droite)
 * et les deux moitiés se rejoignent.
 */
export const SplitReveal: React.FC<{
  text: string;
  delay?: number;
  fontSize: number;
  fontWeight?: number;
  fontFamily: string;
  color: string;
  /** Axe du split */
  axis?: "horizontal" | "vertical";
  /** Distance initiale du split */
  distance?: number;
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  text, delay = 0, fontSize, fontWeight = 900, fontFamily, color,
  axis = "horizontal", distance = 40, springConfig = SPRINGS.snappy,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = sp(frame, delay, fps, springConfig);
  const offset = interpolate(progress, [0, 1], [distance, 0]);
  const opacity = interpolate(progress, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const halfH = fontSize * 0.55;

  return (
    <div style={{
      position: "relative", overflow: "hidden",
      height: fontSize * 1.2, lineHeight: `${fontSize * 1.2}px`,
      ...style,
    }}>
      {/* Top half */}
      <div style={{
        position: "absolute", inset: 0,
        clipPath: axis === "horizontal"
          ? `inset(0 0 ${halfH}px 0)`
          : `inset(0 50% 0 0)`,
        transform: axis === "horizontal"
          ? `translateY(${-offset}px)`
          : `translateX(${-offset}px)`,
        opacity,
      }}>
        <span style={{ fontFamily, fontSize, fontWeight, color }}>{text}</span>
      </div>
      {/* Bottom half */}
      <div style={{
        position: "absolute", inset: 0,
        clipPath: axis === "horizontal"
          ? `inset(${halfH}px 0 0 0)`
          : `inset(0 0 0 50%)`,
        transform: axis === "horizontal"
          ? `translateY(${offset}px)`
          : `translateX(${offset}px)`,
        opacity,
      }}>
        <span style={{ fontFamily, fontSize, fontWeight, color }}>{text}</span>
      </div>
    </div>
  );
};

/**
 * KineticLine — plusieurs mots sur une ligne, chacun bouge à sa propre vitesse
 * Bon pour des CTA ou des listes de mots-clés.
 */
export const KineticLine: React.FC<{
  words: Array<{ text: string; speed: number; color?: string; bold?: boolean }>;
  delay?: number;
  fontSize: number;
  fontFamily: string;
  baseColor: string;
  direction?: "left" | "right";
  style?: React.CSSProperties;
}> = ({
  words, delay = 0, fontSize, fontFamily, baseColor,
  direction = "left", style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const baseProgress = sp(frame, delay, fps, SPRINGS.gentle);

  return (
    <div style={{
      display: "flex", gap: fontSize * 0.4, alignItems: "baseline",
      opacity: interpolate(baseProgress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      ...style,
    }}>
      {words.map((w, i) => {
        const offset = Math.sin(frame * w.speed * 0.05 + i * 1.5) * 8;
        const entryOffset = interpolate(
          sp(frame, delay + i * 4, fps, SPRINGS.snappy),
          [0, 1],
          [direction === "left" ? -60 : 60, 0],
        );
        return (
          <span key={i} style={{
            fontFamily, fontSize, fontWeight: w.bold ? 900 : 400,
            color: w.color || baseColor,
            transform: `translateX(${entryOffset + offset}px)`,
            display: "inline-block",
          }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/**
 * CounterRoll — nombre qui roule vers sa valeur finale
 * Les chiffres scrollent visuellement (comme un compteur mécanique).
 */
export const CounterRoll: React.FC<{
  from?: number;
  to: number;
  delay?: number;
  duration?: number;
  fontSize: number;
  fontWeight?: number;
  fontFamily: string;
  color: string;
  /** Suffixe (ex: "%", "€", "k") */
  suffix?: string;
  prefix?: string;
  /** Spring config for rolling animation (optional) */
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  from = 0, to, delay = 0, duration = 24, fontSize, fontWeight = 900,
  fontFamily, color, suffix = "", prefix = "", springConfig: _sc, style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + duration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: EASINGS.expoOut,
  });
  const value = Math.round(from + (to - from) * progress);

  // Format number with commas for readability
  const formatted = value.toLocaleString("en-US");

  // Slight Y offset per digit change for rolling effect
  const yOffset = progress < 1 ? Math.sin(frame * 2) * 3 : 0;

  return (
    <div style={{
      fontFamily, fontSize, fontWeight, color,
      fontVariantNumeric: "tabular-nums",
      transform: `translateY(${yOffset}px)`,
      ...style,
    }}>
      {prefix}{formatted}{suffix}
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
//  MOTION PATHS
// ═════════════════════════════════════════════════════════════════════════════

/**
 * PathFollower — un élément qui suit une courbe de Bézier
 * Tu passes les points de contrôle et l'enfant suit le path.
 */
export const PathFollower: React.FC<{
  children: React.ReactNode;
  /** Points: [startX, startY, cp1X, cp1Y, cp2X, cp2Y, endX, endY] */
  curve: [number, number, number, number, number, number, number, number];
  delay?: number;
  duration?: number;
  /** Rotation auto le long du path */
  autoRotate?: boolean;
  easing?: (t: number) => number;
  style?: React.CSSProperties;
}> = ({
  children, curve, delay = 0, duration = 24,
  autoRotate = false, easing = EASINGS.expoOut, style,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + duration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing,
  });

  const [sx, sy, c1x, c1y, c2x, c2y, ex, ey] = curve;
  // Cubic bezier position
  const mt = 1 - t;
  const x = mt * mt * mt * sx + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * ex;
  const y = mt * mt * mt * sy + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * ey;

  // Tangent for rotation
  let rotation = 0;
  if (autoRotate) {
    const dx = 3 * mt * mt * (c1x - sx) + 6 * mt * t * (c2x - c1x) + 3 * t * t * (ex - c2x);
    const dy = 3 * mt * mt * (c1y - sy) + 6 * mt * t * (c2y - c1y) + 3 * t * t * (ey - c2y);
    rotation = (Math.atan2(dy, dx) * 180) / Math.PI;
  }

  const opacity = interpolate(t, [0, 0.05, 0.9, 1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute",
      left: x, top: y,
      transform: autoRotate ? `rotate(${rotation}deg)` : undefined,
      opacity, ...style,
    }}>
      {children}
    </div>
  );
};

/**
 * ArcEntrance — entrée en arc de cercle (pas en ligne droite)
 * Plus organique et cinématique qu'un simple translateX/Y.
 */
export const ArcEntrance: React.FC<{
  children: React.ReactNode;
  delay?: number;
  /** Point de départ relatif */
  fromX?: number;
  fromY?: number;
  /** Intensité de la courbe (0 = ligne droite, 1 = arc prononcé) */
  curvature?: number;
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  children, delay = 0, fromX = -200, fromY = 100,
  curvature = 0.5, springConfig = SPRINGS.heavy, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = sp(frame, delay, fps, springConfig);

  // Arc: X is linear, Y follows a parabolic arc
  const x = interpolate(progress, [0, 1], [fromX, 0]);
  const arcY = -curvature * 200 * Math.sin(progress * Math.PI);
  const y = interpolate(progress, [0, 1], [fromY, 0]) + arcY;
  const opacity = interpolate(progress, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      transform: `translate(${x}px, ${y}px)`,
      opacity, ...style,
    }}>
      {children}
    </div>
  );
};

/**
 * OrbitMotion — fait tourner un enfant autour d'un point central
 * Utile pour des éléments décoratifs ou des icônes satellites.
 */
export const OrbitMotion: React.FC<{
  children: React.ReactNode;
  /** Centre de l'orbite */
  centerX: number;
  centerY: number;
  radius: number;
  /** Vitesse en degrés par frame */
  speed?: number;
  /** Angle de départ */
  startAngle?: number;
  /** Opacité de l'enfant */
  opacity?: number;
}> = ({
  children, centerX, centerY, radius, speed = 2, startAngle = 0, opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const angle = ((startAngle + frame * speed) * Math.PI) / 180;
  const x = centerX + radius * Math.cos(angle);
  const y = centerY + radius * Math.sin(angle);

  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      {children}
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════════
//  EFFECTS
// ═════════════════════════════════════════════════════════════════════════════

/**
 * GlitchSlice — effet glitch avec des tranches horizontales décalées
 * Chaque tranche se décale horizontalement de façon aléatoire.
 */
export const GlitchSlice: React.FC<{
  children: React.ReactNode;
  /** Intensité du glitch (0-1) */
  intensity: number;
  /** Nombre de tranches */
  slices?: number;
}> = ({ children, intensity, slices = 8 }) => {
  const frame = useCurrentFrame();
  if (intensity < 0.01) return <>{children}</>;

  const sliceHeight = 100 / slices;

  return (
    <div style={{ position: "relative" }}>
      {/* Base layer (slightly visible) */}
      <div style={{ opacity: 1 - intensity * 0.3 }}>{children}</div>
      {/* Sliced layers */}
      {Array.from({ length: slices }, (_, i) => {
        const offset = noise2D(`gl-${i}`, frame * 0.3, i * 0.5) * 30 * intensity;
        const show = random(`gls-${i}-${frame % 4}`) > 0.4;
        if (!show) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute", inset: 0,
              clipPath: `inset(${i * sliceHeight}% 0 ${100 - (i + 1) * sliceHeight}% 0)`,
              transform: `translateX(${offset}px)`,
              opacity: 0.8,
            }}
          >
            {children}
          </div>
        );
      })}
    </div>
  );
};

/**
 * PerspectiveTilt — rotation 3D en perspective
 * Crée un effet de carte qui tourne vers la caméra.
 */
export const PerspectiveTilt: React.FC<{
  children: React.ReactNode;
  delay?: number;
  /** Axe de rotation */
  axis?: "x" | "y" | "both";
  /** Angle initial de rotation */
  fromAngle?: number;
  /** Distance de perspective */
  perspective?: number;
  springConfig?: SpringConfig;
  style?: React.CSSProperties;
}> = ({
  children, delay = 0, axis = "y", fromAngle = 60,
  perspective = 1000, springConfig = SPRINGS.heavy, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = sp(frame, delay, fps, springConfig);
  const angle = interpolate(progress, [0, 1], [fromAngle, 0]);
  const opacity = interpolate(progress, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  const rotateX = axis === "x" || axis === "both" ? angle : 0;
  const rotateY = axis === "y" || axis === "both" ? angle : 0;

  return (
    <div style={{
      perspective: `${perspective}px`, perspectiveOrigin: "50% 50%",
      ...style,
    }}>
      <div style={{
        transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        opacity,
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
      }}>
        {children}
      </div>
    </div>
  );
};

/**
 * StaggerGrid — grille d'éléments qui entrent en vague diagonale
 * Chaque cellule entre avec un délai basé sur sa position.
 */
export const StaggerGrid: React.FC<{
  cols: number;
  rows: number;
  delay?: number;
  /** Délai entre chaque cellule en frames */
  cellGap?: number;
  cellSize: number;
  gap?: number;
  /** Direction de la vague */
  waveDirection?: "diagonal" | "radial" | "horizontal" | "vertical";
  renderCell: (col: number, row: number, progress: number) => React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  cols, rows, delay = 0, cellGap = 1.5, cellSize, gap = 4,
  waveDirection = "diagonal", renderCell, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
      gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
      gap, ...style,
    }}>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          let cellDelay: number;
          switch (waveDirection) {
            case "diagonal": cellDelay = (r + c) * cellGap; break;
            case "radial": cellDelay = Math.sqrt((r - rows / 2) ** 2 + (c - cols / 2) ** 2) * cellGap * 2; break;
            case "horizontal": cellDelay = c * cellGap; break;
            case "vertical": cellDelay = r * cellGap; break;
          }
          const progress = sp(frame, delay + cellDelay, fps, SPRINGS.elastic);
          return (
            <div key={`${r}-${c}`} style={{
              width: cellSize, height: cellSize,
              transform: `scale(${progress})`,
              opacity: progress,
            }}>
              {renderCell(c, r, progress)}
            </div>
          );
        })
      )}
    </div>
  );
};

/**
 * MaskExpand — masque SVG qui s'expand pour révéler le contenu
 * Peut être circulaire, rectangulaire ou en losange.
 */
export const MaskExpand: React.FC<{
  children: React.ReactNode;
  delay?: number;
  /** Forme du masque */
  shape?: "circle" | "diamond" | "horizontal" | "vertical";
  springConfig?: SpringConfig;
  /** ID unique pour le clipPath SVG */
  id?: string;
}> = ({
  children, delay = 0, shape = "circle",
  springConfig = SPRINGS.heavy, id = "mask-expand",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = sp(frame, delay, fps, springConfig);

  let clipPath: string;
  switch (shape) {
    case "circle":
      clipPath = `circle(${progress * 75}% at 50% 50%)`;
      break;
    case "diamond": {
      const s = progress * 100;
      clipPath = `polygon(50% ${50 - s}%, ${50 + s}% 50%, 50% ${50 + s}%, ${50 - s}% 50%)`;
      break;
    }
    case "horizontal":
      clipPath = `inset(${50 - progress * 50}% 0)`;
      break;
    case "vertical":
      clipPath = `inset(0 ${50 - progress * 50}%)`;
      break;
  }

  return (
    <div style={{ clipPath }}>
      {children}
    </div>
  );
};

/**
 * WaveDistort — distorsion ondulée appliquée via SVG filter
 * Effet de vague/turbulence sur le contenu.
 */
/**
 * WaveDistort — distortion ondulée appliquée via SVG filter.
 *
 * ⚠ PERFORMANCE: We animate baseFrequency instead of seed.
 * Changing seed every frame forces a full noise recalculation which is ~10x slower.
 * baseFrequency oscillation gives a similar visual effect cheaply.
 */
export const WaveDistort: React.FC<{
  children: React.ReactNode;
  /** Intensité de la distorsion (0-30) */
  intensity?: number;
  /** Base frequency de l'onde */
  frequency?: number;
  /** ID unique pour le filter */
  id?: string;
}> = ({ children, intensity = 10, frequency = 0.02, id = "wave-distort" }) => {
  const frame = useCurrentFrame();
  // Animate frequency slightly to create movement without recalculating noise grid
  const animFreq = frequency + Math.sin(frame * 0.08) * frequency * 0.3;
  // Unique seed per component instance — stays FIXED across frames for performance
  const stableSeed = 42;

  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id={id}>
            <feTurbulence
              type="turbulence"
              baseFrequency={animFreq}
              numOctaves={2}
              seed={stableSeed}
              result="turbulence"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale={intensity}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div style={{ filter: `url(#${id})` }}>
        {children}
      </div>
    </>
  );
};
