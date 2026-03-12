/**
 * VISUAL TOOLKIT — Composants visuels non-textuels
 *
 * Icônes animées, shapes, data-viz, progress, illustrations.
 * Ces composants peuplent les layers Z2 (mid) et Z1 (deco)
 * pour enrichir visuellement les scènes au-delà du texte.
 *
 * ┌─────────────────────────────────────────────────────┐
 * │  ICONS (SVG animés)                                  │
 * │  - IconWarning       triangle d'alerte               │
 * │  - IconCheck         checkmark animé                 │
 * │  - IconCross         X animé (erreur)                │
 * │  - IconArrowTrend    flèche trend up/down            │
 * │  - IconCalculator    calculatrice schématique        │
 * │  - IconLock          cadenas animé                   │
 * │  - IconHeart         cœur avec pulse                 │
 * │  - IconBrain         cerveau schématique             │
 * │  - IconTarget        cible/bullseye                  │
 * │  - IconFlame         flamme animée                   │
 * │  - IconClock         horloge avec aiguille           │
 * │  - IconMoney         signe $ / € animé               │
 * ├─────────────────────────────────────────────────────┤
 * │  DATA VIZ                                            │
 * │  - ProgressRing      anneau de progression SVG       │
 * │  - BarChart          barres animées                  │
 * │  - LineGraph         graphe linéaire draw-on         │
 * │  - StatBadge         badge avec chiffre + label      │
 * ├─────────────────────────────────────────────────────┤
 * │  SHAPES                                              │
 * │  - FloatingShape     forme géométrique flottante     │
 * │  - PulsingOrb        orbe lumineux pulsant           │
 * │  - ExpandingRing     anneau d'onde de choc           │
 * │  - GridPattern       grille décorative animée        │
 * │  - DiagonalLines     lignes obliques en parallax     │
 * │  - StarBurst         étoile/burst décoratif          │
 * └─────────────────────────────────────────────────────┘
 */

import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  random,
  Img,
  staticFile,
  continueRender,
  delayRender,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { sp, eOut, eOutBack } from "./design";
import type { SpringConfig } from "./design";

// Re-export for backwards compat
export type { SpringConfig };


// ═════════════════════════════════════════════════════════════════════════
//  ANIMATED ICONS
// ═════════════════════════════════════════════════════════════════════════

interface IconBaseProps {
  delay?: number;
  /** Icon size in px (default 200 — ~18.5% of 1080px width, visible at a glance) */
  size?: number;
  color?: string;
  style?: React.CSSProperties;
  /** Breathing animation after draw */
  breathe?: boolean;
  /**
   * Frame at which exit animation starts (omit = no exit).
   * ⚠️ GLOBAL frame (useCurrentFrame), NOT scene-relative!
   * For Scene 2+ with START offset, use: exitFrame={END - N}
   */
  exitFrame?: number;
  /** Duration of exit animation in frames (default 8) */
  exitDuration?: number;
}

/**
 * useExit — shared exit animation for all visual components.
 * Returns { opacity, scale, filter } to multiply onto the component.
 * If exitFrame is undefined, returns identity (no exit).
 */
function useExit(exitFrame?: number, exitDuration = 8) {
  const frame = useCurrentFrame();
  if (exitFrame === undefined) return { opacity: 1, scale: 1, blur: 0 };
  const t = interpolate(frame, [exitFrame, exitFrame + exitDuration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return {
    opacity: interpolate(t, [0, 1], [1, 0]),
    scale: interpolate(t, [0, 1], [1, 0.7]),
    blur: interpolate(t, [0, 1], [0, 8]),
  };
}

/**
 * IconWarning — Triangle d'alerte qui se dessine
 */
export const IconWarning: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#d4382c", breathe = true, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 45, damping: 16, mass: 1.2 });
  const draw = interpolate(p, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const rot = interpolate(p, [0, 1], [-15, 0], { extrapolateRight: "clamp" });
  const br = breathe && p > 0.9 ? 1 + Math.sin(frame * 0.04) * 0.02 : 1;
  const exit = useExit(exitFrame, exitDuration);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * br * exit.scale}) rotate(${rot}deg)`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <path d="M50 15 L90 85 L10 85 Z" fill="none" stroke={color} strokeWidth={4}
        strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={240} strokeDashoffset={240 * (1 - draw)} />
      <line x1={50} y1={42} x2={50} y2={62} stroke={color} strokeWidth={5} strokeLinecap="round"
        opacity={interpolate(p, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <circle cx={50} cy={73} r={3} fill={color}
        opacity={interpolate(p, [0.6, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconCheck — Checkmark qui se dessine avec satisfaction
 */
export const IconCheck: React.FC<IconBaseProps & { circled?: boolean }> = ({
  delay = 0, size = 200, color = "#22c55e", circled = true, breathe = true, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 50, damping: 18, mass: 1 });
  const circleDraw = interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const checkDraw = interpolate(p, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.5, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const br = breathe && p > 0.9 ? 1 + Math.sin(frame * 0.05) * 0.015 : 1;
  const exit = useExit(exitFrame, exitDuration);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * br * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      {circled && (
        <circle cx={50} cy={50} r={42} fill="none" stroke={color} strokeWidth={3}
          strokeDasharray={264} strokeDashoffset={264 * (1 - circleDraw)} />
      )}
      <path d="M28 52 L44 68 L72 35" fill="none" stroke={color} strokeWidth={5}
        strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={80} strokeDashoffset={80 * (1 - checkDraw)} />
    </svg>
  );
};

/**
 * IconCross — X animé pour erreur/refus
 */
export const IconCross: React.FC<IconBaseProps & { circled?: boolean }> = ({
  delay = 0, size = 200, color = "#d4382c", circled = true, breathe = false, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 200, damping: 14, mass: 0.8 });
  const circleDraw = interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const line1 = interpolate(p, [0.2, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line2 = interpolate(p, [0.35, 0.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const exit = useExit(exitFrame, exitDuration);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      {circled && (
        <circle cx={50} cy={50} r={42} fill="none" stroke={color} strokeWidth={3}
          strokeDasharray={264} strokeDashoffset={264 * (1 - circleDraw)} />
      )}
      <line x1={33} y1={33} x2={67} y2={67} stroke={color} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={50} strokeDashoffset={50 * (1 - line1)} />
      <line x1={67} y1={33} x2={33} y2={67} stroke={color} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={50} strokeDashoffset={50 * (1 - line2)} />
    </svg>
  );
};

/**
 * IconArrowTrend — Flèche de tendance up ou down
 */
export const IconArrowTrend: React.FC<IconBaseProps & { direction?: "up" | "down" }> = ({
  delay = 0, size = 200, color = "#d4382c", direction = "down", exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 60, damping: 16, mass: 1 });
  const draw = interpolate(p, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.4, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const exit = useExit(exitFrame, exitDuration);
  const pathD = direction === "down"
    ? "M15 25 Q40 20 55 45 Q65 60 85 75"
    : "M15 75 Q40 80 55 55 Q65 40 85 25";
  const arrowD = direction === "down"
    ? "M75 65 L85 75 L78 62"
    : "M75 35 L85 25 L78 38";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <path d={pathD} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round"
        strokeDasharray={120} strokeDashoffset={120 * (1 - draw)} />
      <path d={arrowD} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
        opacity={interpolate(p, [0.5, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconLock — Cadenas animé (fermé puis optionnellement ouvert)
 */
export const IconLock: React.FC<IconBaseProps & { unlocking?: boolean }> = ({
  delay = 0, size = 200, color = "#ffffff", unlocking = false, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 50, damping: 18, mass: 1.2 });
  const exit = useExit(exitFrame, exitDuration);
  const bodyDraw = interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const shackleDraw = interpolate(p, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const unlockRot = unlocking ? interpolate(p, [0.7, 1], [0, -25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <rect x={25} y={48} width={50} height={40} rx={6} fill="none" stroke={color} strokeWidth={4}
        strokeDasharray={180} strokeDashoffset={180 * (1 - bodyDraw)} />
      <path d={`M35 48 V35 A15 15 0 0 1 65 35 V48`} fill="none" stroke={color} strokeWidth={4}
        strokeLinecap="round" strokeDasharray={100} strokeDashoffset={100 * (1 - shackleDraw)}
        style={{ transformOrigin: "65px 48px", transform: `rotate(${unlockRot}deg)` }} />
      <circle cx={50} cy={65} r={4} fill={color}
        opacity={interpolate(p, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconHeart — Cœur avec pulse organique
 */
export const IconHeart: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#d4382c", breathe = true, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 200, damping: 12, mass: 0.7 });
  const scale = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });
  // Heartbeat: double-pulse pattern
  const elapsed = Math.max(0, frame - delay - 18);
  const heartbeat = breathe && p > 0.9
    ? 1 + (Math.sin(elapsed * 0.15) > 0.7 ? 0.08 : Math.sin(elapsed * 0.15) > 0.3 ? 0.03 : 0)
    : 1;

  const exit = useExit(exitFrame, exitDuration);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * heartbeat * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <path d="M50 85 C25 65 5 50 5 30 A20 20 0 0 1 50 25 A20 20 0 0 1 95 30 C95 50 75 65 50 85 Z"
        fill={color} opacity={interpolate(p, [0, 0.3], [0, 0.9], { extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconTarget — Cible avec cercles concentriques qui se dessinent
 */
export const IconTarget: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#d4382c", exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 40, damping: 16, mass: 1.2 });
  const ring1 = interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const ring2 = interpolate(p, [0.15, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring3 = interpolate(p, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const center = interpolate(p, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.4, 1], { extrapolateRight: "clamp", easing: eOutBack });

  const exit = useExit(exitFrame, exitDuration);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <circle cx={50} cy={50} r={42} fill="none" stroke={color} strokeWidth={2.5}
        strokeDasharray={264} strokeDashoffset={264 * (1 - ring1)} opacity={0.4} />
      <circle cx={50} cy={50} r={28} fill="none" stroke={color} strokeWidth={2.5}
        strokeDasharray={176} strokeDashoffset={176 * (1 - ring2)} opacity={0.6} />
      <circle cx={50} cy={50} r={14} fill="none" stroke={color} strokeWidth={2.5}
        strokeDasharray={88} strokeDashoffset={88 * (1 - ring3)} opacity={0.8} />
      <circle cx={50} cy={50} r={5} fill={color} opacity={center} />
    </svg>
  );
};

/**
 * IconFlame — Flamme animée avec flicker
 */
export const IconFlame: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#f59e0b", exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 60, damping: 14, mass: 1 });
  const scale = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });
  // Flicker
  const flicker = p > 0.8 ? 1 + noise2D("flame", frame * 0.1, 0) * 0.06 : 1;
  const scaleY = p > 0.8 ? 1 + noise2D("flamey", frame * 0.08, 0.5) * 0.04 : 1;

  const exit = useExit(exitFrame, exitDuration);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * flicker * exit.scale}, ${scale * scaleY * exit.scale})`, transformOrigin: "50% 90%", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <path d="M50 10 C55 30 75 40 75 60 C75 80 62 90 50 90 C38 90 25 80 25 60 C25 40 45 30 50 10 Z"
        fill={color} opacity={interpolate(p, [0, 0.3], [0, 0.85], { extrapolateRight: "clamp" })} />
      <path d="M50 35 C53 45 62 50 62 62 C62 74 56 80 50 80 C44 80 38 74 38 62 C38 50 47 45 50 35 Z"
        fill="#fbbf24" opacity={interpolate(p, [0.2, 0.5], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconClock — Horloge avec aiguille qui tourne
 */
export const IconClock: React.FC<IconBaseProps & { speed?: number }> = ({
  delay = 0, size = 200, color = "#ffffff", speed = 3, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 50, damping: 18, mass: 1 });
  const draw = interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const handAngle = p > 0.5 ? (frame - delay) * speed : 0;

  const exit = useExit(exitFrame, exitDuration);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <circle cx={50} cy={50} r={42} fill="none" stroke={color} strokeWidth={3}
        strokeDasharray={264} strokeDashoffset={264 * (1 - draw)} />
      {/* Hour marks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => {
        const rad = (a * Math.PI) / 180;
        return <line key={a} x1={50 + 35 * Math.sin(rad)} y1={50 - 35 * Math.cos(rad)}
          x2={50 + 40 * Math.sin(rad)} y2={50 - 40 * Math.cos(rad)}
          stroke={color} strokeWidth={2} strokeLinecap="round"
          opacity={interpolate(p, [0.3, 0.6], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
      })}
      {/* Minute hand */}
      <line x1={50} y1={50} x2={50 + 28 * Math.sin((handAngle * Math.PI) / 180)}
        y2={50 - 28 * Math.cos((handAngle * Math.PI) / 180)}
        stroke={color} strokeWidth={2.5} strokeLinecap="round"
        opacity={interpolate(p, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {/* Hour hand */}
      <line x1={50} y1={50} x2={50 + 18 * Math.sin((handAngle / 12 * Math.PI) / 180)}
        y2={50 - 18 * Math.cos((handAngle / 12 * Math.PI) / 180)}
        stroke={color} strokeWidth={3.5} strokeLinecap="round"
        opacity={interpolate(p, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <circle cx={50} cy={50} r={3} fill={color}
        opacity={interpolate(p, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </svg>
  );
};

/**
 * IconMoney — Signe monétaire animé avec orbite
 */
export const IconMoney: React.FC<IconBaseProps & { symbol?: string }> = ({
  delay = 0, size = 200, color = "#22c55e", symbol = "€", exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 200, damping: 14, mass: 0.8 });
  const scale = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const float = p > 0.9 ? Math.sin(frame * 0.06) * 3 : 0;

  const exit = useExit(exitFrame, exitDuration);
  return (
    <div style={{
      width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center",
      transform: `scale(${scale * exit.scale}) translateY(${float}px)`, transformOrigin: "center",
      border: `3px solid ${color}`, borderRadius: "50%",
      fontSize: size * 0.5, fontWeight: 900, color,
      opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined,
      ...style,
    }}>
      {symbol}
    </div>
  );
};

/**
 * IconBrain — Cerveau schématique (nouveauté — manquait au catalogue)
 */
export const IconBrain: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#d4382c", breathe = true, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 40, damping: 16, mass: 1.3 });
  const draw = interpolate(p, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const br = breathe && p > 0.9 ? 1 + Math.sin(frame * 0.035) * 0.02 : 1;
  const exit = useExit(exitFrame, exitDuration);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * br * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      {/* Left hemisphere */}
      <path d="M50 20 C35 20 22 30 22 45 C22 55 28 60 28 65 C28 75 35 82 45 82 L50 82"
        fill="none" stroke={color} strokeWidth={3} strokeLinecap="round"
        strokeDasharray={180} strokeDashoffset={180 * (1 - draw)} />
      {/* Right hemisphere */}
      <path d="M50 20 C65 20 78 30 78 45 C78 55 72 60 72 65 C72 75 65 82 55 82 L50 82"
        fill="none" stroke={color} strokeWidth={3} strokeLinecap="round"
        strokeDasharray={180} strokeDashoffset={180 * (1 - draw)} />
      {/* Center line */}
      <line x1={50} y1={20} x2={50} y2={82} stroke={color} strokeWidth={2} strokeLinecap="round"
        strokeDasharray={62} strokeDashoffset={62 * (1 - interpolate(p, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} />
      {/* Neural bumps left */}
      <path d="M28 42 C18 42 18 52 28 52" fill="none" stroke={color} strokeWidth={2.5}
        strokeDasharray={30} strokeDashoffset={30 * (1 - interpolate(p, [0.4, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} />
      {/* Neural bumps right */}
      <path d="M72 42 C82 42 82 52 72 52" fill="none" stroke={color} strokeWidth={2.5}
        strokeDasharray={30} strokeDashoffset={30 * (1 - interpolate(p, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))} />
    </svg>
  );
};

/**
 * IconCalculator — Calculatrice schématique
 */
export const IconCalculator: React.FC<IconBaseProps> = ({
  delay = 0, size = 200, color = "#d4382c", exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 35, damping: 16, mass: 1.3 });
  const bodyDraw = interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });
  const screenDraw = interpolate(p, [0.3, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const exit = useExit(exitFrame, exitDuration);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ transform: `scale(${scale * exit.scale})`, transformOrigin: "center", opacity: exit.opacity, filter: exit.blur > 0.1 ? `blur(${exit.blur}px)` : undefined, ...style }}>
      <rect x={18} y={8} width={64} height={84} rx={7} fill="none" stroke={color} strokeWidth={3}
        strokeDasharray={296} strokeDashoffset={296 * (1 - bodyDraw)} />
      <rect x={28} y={18} width={44} height={20} rx={3} fill="none" stroke={color} strokeWidth={2}
        strokeDasharray={128} strokeDashoffset={128 * (1 - screenDraw)} />
      {[{ x: 36, y: 52 }, { x: 50, y: 52 }, { x: 64, y: 52 },
        { x: 36, y: 66 }, { x: 50, y: 66 }, { x: 64, y: 66 },
        { x: 36, y: 80 }, { x: 50, y: 80 }, { x: 64, y: 80 }].map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={4} fill={color}
          opacity={interpolate(p, [0.4 + i * 0.04, 0.5 + i * 0.04], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ))}
    </svg>
  );
};


// ═════════════════════════════════════════════════════════════════════════
//  DATA VIZ
// ═════════════════════════════════════════════════════════════════════════

/**
 * ProgressRing — Anneau de progression SVG animé
 */
export const ProgressRing: React.FC<{
  percent: number;
  delay?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  /** Afficher le pourcentage au centre */
  showValue?: boolean;
  fontSize?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
}> = ({
  percent, delay = 0, size = 200, strokeWidth = 8,
  color = "#d4382c", trackColor = "rgba(255,255,255,0.1)",
  showValue = true, fontSize = 48, fontFamily = "Inter",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 40, damping: 18, mass: 1.2 });
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const arcLen = (percent / 100) * circ;
  const offset = circ - arcLen * interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(p, [0, 1], [0.8, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const pulse = p > 0.9 ? 1 + Math.sin(frame * 0.04) * 0.015 : 1;
  const displayVal = Math.round(percent * interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" }));

  return (
    <div style={{ position: "relative", width: size, height: size,
      transform: `scale(${scale * pulse})`, transformOrigin: "center", ...style }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={trackColor} strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} />
      </svg>
      {showValue && (
        <div style={{
          position: "absolute", inset: 0, display: "flex",
          alignItems: "center", justifyContent: "center",
          fontSize, fontWeight: 900, fontFamily, color,
        }}>
          {displayVal}%
        </div>
      )}
    </div>
  );
};

/**
 * BarChart — Barres verticales animées en stagger
 */
export const BarChart: React.FC<{
  values: number[];
  delay?: number;
  width?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  color?: string;
  highlightIndex?: number;
  highlightColor?: string;
  style?: React.CSSProperties;
}> = ({
  values, delay = 0, width = 300, height = 200,
  barWidth = 28, gap = 12, color = "rgba(255,255,255,0.3)",
  highlightIndex, highlightColor = "#d4382c", style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...values, 1);

  return (
    <div style={{ width, height, display: "flex", alignItems: "flex-end",
      justifyContent: "center", gap, ...style }}>
      {values.map((v, i) => {
        const p = sp(frame, delay + i * 3, fps, { stiffness: 80, damping: 16, mass: 1 });
        const barH = (v / max) * height * interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" });
        const isHighlight = i === highlightIndex;
        return (
          <div key={i} style={{
            width: barWidth, height: barH, borderRadius: barWidth / 4,
            backgroundColor: isHighlight ? highlightColor : color,
            opacity: interpolate(p, [0, 0.3], [0, isHighlight ? 1 : 0.7], { extrapolateRight: "clamp" }),
          }} />
        );
      })}
    </div>
  );
};

/**
 * LineGraph — Graphe linéaire avec draw-on animé
 */
export const LineGraph: React.FC<{
  /** Points normalisés 0-1 (Y, de gauche à droite) */
  points: number[];
  delay?: number;
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  /** Afficher un dot au dernier point */
  showDot?: boolean;
  dotColor?: string;
  style?: React.CSSProperties;
}> = ({
  points, delay = 0, width = 280, height = 140,
  color = "#d4382c", strokeWidth = 3, showDot = true,
  dotColor, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 35, damping: 16, mass: 1.3 });
  const draw = interpolate(p, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });
  const pathPts = points.map((v, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = height - v * height;
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
  // Estimate path length
  const pathLen = width * 1.5;
  const lastPt = { x: width, y: height - points[points.length - 1] * height };
  const dotOp = interpolate(p, [0.7, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotPulse = p > 0.9 ? 1 + Math.sin(frame * 0.1) * 0.3 : 0;

  return (
    <svg width={width} height={height + 10} viewBox={`0 -5 ${width} ${height + 10}`} style={style}>
      <path d={pathPts} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={pathLen} strokeDashoffset={pathLen * (1 - draw)} />
      {showDot && (
        <circle cx={lastPt.x} cy={lastPt.y} r={5 + dotPulse * 3}
          fill={dotColor || color} opacity={dotOp} />
      )}
    </svg>
  );
};

/**
 * StatBadge — Badge compact avec chiffre + label
 */
export const StatBadge: React.FC<{
  value: string;
  label: string;
  delay?: number;
  color?: string;
  bgColor?: string;
  fontSize?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
}> = ({
  value, label, delay = 0, color = "#ffffff",
  bgColor = "rgba(255,255,255,0.08)", fontSize = 32,
  fontFamily = "Inter", style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const scale = interpolate(p, [0, 1], [0.7, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const opacity = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      display: "inline-flex", flexDirection: "column", alignItems: "center",
      padding: "16px 28px", borderRadius: 16, backgroundColor: bgColor,
      transform: `scale(${scale})`, opacity, ...style,
    }}>
      <div style={{ fontSize, fontWeight: 900, fontFamily, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: fontSize * 0.4, fontWeight: 500, fontFamily, color,
        opacity: 0.6, marginTop: 6, letterSpacing: "0.08em", textTransform: "uppercase" as const }}>{label}</div>
    </div>
  );
};


// ═════════════════════════════════════════════════════════════════════════
//  DECORATIVE SHAPES
// ═════════════════════════════════════════════════════════════════════════

/**
 * FloatingShape — Forme géométrique qui flotte avec noise
 */
export const FloatingShape: React.FC<{
  shape: "circle" | "square" | "triangle" | "diamond" | "hexagon";
  x: number;
  y: number;
  size?: number;
  color?: string;
  filled?: boolean;
  strokeWidth?: number;
  delay?: number;
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  shape, x, y, size = 40, color = "rgba(255,255,255,0.15)",
  filled = false, strokeWidth = 2, delay = 0, seed = "fs", style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 60, damping: 20, mass: 1.2 });
  const floatX = noise2D(`${seed}x`, frame * 0.008, 0) * 15;
  const floatY = noise2D(`${seed}y`, frame * 0.006, 0.5) * 10;
  const rot = noise2D(`${seed}r`, frame * 0.004, 0.3) * 8;
  const scale = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });

  const shapes: Record<string, string> = {
    circle: "",
    square: "",
    triangle: "polygon(50% 0%, 0% 100%, 100% 100%)",
    diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
    hexagon: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
  };

  const isCircle = shape === "circle";
  const isSquare = shape === "square";

  return (
    <div style={{
      position: "absolute", left: x + floatX, top: y + floatY,
      width: size, height: size,
      transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: "center",
      borderRadius: isCircle ? "50%" : isSquare ? size * 0.15 : 0,
      clipPath: (!isCircle && !isSquare) ? shapes[shape] : undefined,
      backgroundColor: filled ? color : "transparent",
      border: !filled ? `${strokeWidth}px solid ${color}` : undefined,
      opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      ...style,
    }} />
  );
};

/**
 * PulsingOrb — Orbe lumineux avec glow pulsant
 */
export const PulsingOrb: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  intensity?: number;
  speed?: number;
}> = ({ x, y, size = 400, color = "#d4382c", intensity = 0.25, speed = 0.06 }) => {
  const frame = useCurrentFrame();
  const pulse = intensity + Math.sin(frame * speed) * (intensity * 0.4);
  const drift = noise2D("orb", frame * 0.003, 0) * 20;

  return (
    <div style={{
      position: "absolute", left: x - size / 2 + drift, top: y - size / 2,
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle, ${color}${Math.round(pulse * 255).toString(16).padStart(2, "0")} 0%, transparent 60%)`,
      pointerEvents: "none",
    }} />
  );
};

/**
 * ExpandingRing — Anneau d'onde de choc (post-impact)
 */
export const ExpandingRing: React.FC<{
  x: number;
  y: number;
  triggerFrame: number;
  maxRadius?: number;
  color?: string;
  count?: number;
}> = ({ x, y, triggerFrame, maxRadius = 300, color = "#d4382c", count = 2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const p = sp(frame, triggerFrame + i * 3, fps, { stiffness: 30, damping: 20, mass: 1 });
        const radius = maxRadius * p;
        const opacity = interpolate(p, [0.05, 0.4, 1], [0, 0.35, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        if (opacity < 0.01) return null;
        return (
          <svg key={i} width={maxRadius * 2 + 20} height={maxRadius * 2 + 20}
            style={{ position: "absolute", left: x - maxRadius - 10, top: y - maxRadius - 10, pointerEvents: "none" }}>
            <circle cx={maxRadius + 10} cy={maxRadius + 10} r={radius}
              fill="none" stroke={color} strokeWidth={2 - i * 0.5} opacity={opacity} />
          </svg>
        );
      })}
    </>
  );
};

/**
 * StarBurst — Étoile décorative animée
 */
export const StarBurst: React.FC<{
  x: number;
  y: number;
  size?: number;
  points?: number;
  color?: string;
  delay?: number;
  rotate?: boolean;
}> = ({ x, y, size = 120, points = 8, color = "#d4382c", delay = 0, rotate = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, { stiffness: 120, damping: 14, mass: 0.8 });
  const scale = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const rot = rotate ? frame * 0.3 + noise2D("star", frame * 0.01, 0) * 5 : 0;

  // Generate star polygon points
  const pts = Array.from({ length: points * 2 }, (_, i) => {
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? size / 2 : size / 4;
    return `${50 + (r / (size / 2)) * 50 * Math.cos(angle)},${50 + (r / (size / 2)) * 50 * Math.sin(angle)}`;
  }).join(" ");

  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2,
        transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: "center", pointerEvents: "none" }}>
      <polygon points={pts} fill={color}
        opacity={interpolate(p, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" })} />
    </svg>
  );
};


// ═════════════════════════════════════════════════════════════════════════
//  ANIMATED IMAGE — For AI-generated or static images with motion
// ═════════════════════════════════════════════════════════════════════════

/**
 * AnimatedImage — Image avec animation d'entrée motion design
 *
 * Utilise staticFile() de Remotion pour charger les images depuis public/
 * Combine : scale, rotation, blur, parallax float, mask reveal
 *
 * @example
 * // Image générée par AI dans public/generated/brain-icon.png
 * <AnimatedImage
 *   src="generated/brain-icon.png"
 *   delay={4}
 *   width={300}
 *   height={300}
 *   entrance="scale-rotate"
 * />
 *
 * // Image avec URL externe
 * <AnimatedImage
 *   src="https://example.com/photo.jpg"
 *   isExternal
 *   delay={2}
 *   width={500}
 *   height={400}
 *   entrance="mask-circle"
 * />
 */
// ─── Image entrance types ───────────────────────────────────────────────
type ImageEntrance =
  | "scale-rotate"     // Scale 0.3→1 + rotation + blur (icônes 3D, produits)
  | "scale-up"         // Scale 0→1 avec overshoot (logos, badges)
  | "slide-up"         // Slide Y + fade (photos, illustrations)
  | "mask-circle"      // Reveal circulaire (portraits, hero photos)
  | "mask-horizontal"  // Reveal horizontal symétrique (panoramas, bannières)
  | "mask-diamond"     // Reveal en losange (éléments graphiques, luxe)
  | "mask-hexagon"     // Reveal hexagonal (tech, data, sci-fi)
  | "fade-float"       // Fade + float organique (ambiance, textures)
  | "arc-entrance"     // Trajectoire en arc (dynamique, produit landing)
  | "ken-burns"        // Slow zoom + pan cinématique (photos moody, bg images)
  | "parallax-rise"    // Rise from below + parallax depth (illustrations, scènes)
  | "glitch-in"        // Glitch/offset reveal (tech, crypto, edgy)
  | "split-doors";     // Split vertical reveal like doors opening (reveals, drama)

export const AnimatedImage: React.FC<{
  /** Path relative to public/ (for staticFile) OR external URL if isExternal */
  src: string;
  /** If true, src is treated as an external URL, not staticFile() */
  isExternal?: boolean;
  /**
   * Frame delay before entrance animation starts.
   * ⚠️ GLOBAL frame (useCurrentFrame), NOT scene-relative!
   * For Scene 2+ with START offset, use: delay={START + N}
   */
  delay?: number;
  width: number;
  height: number;
  /** Entrance animation style */
  entrance?: ImageEntrance;
  /** Spring config for entrance */
  springConfig?: SpringConfig;
  /** Continuous floating after entrance */
  float?: boolean;
  /** Seed for noise-based float */
  seed?: string;
  /** Border radius (e.g. "50%" for circle, "16px" for rounded) */
  borderRadius?: string | number;
  /** Drop shadow */
  shadow?: boolean;
  /** Opacity at rest (after entrance) */
  restOpacity?: number;
  /** How the image fills its container */
  objectFit?: "contain" | "cover" | "fill";
  /** Ken-Burns zoom direction and intensity */
  kenBurns?: { zoomFrom?: number; zoomTo?: number; panX?: number; panY?: number };
  /** Tint/overlay color on the image (useful for moody photos) */
  tint?: string;
  /** Grayscale → color transition (0-1, where 0 = grayscale, 1 = full color) */
  colorize?: boolean;
  /** Frame at which exit animation starts (omit = no exit) */
  exitFrame?: number;
  /** Duration of exit animation in frames (default 8) */
  exitDuration?: number;
  style?: React.CSSProperties;
}> = ({
  src, isExternal = false, delay = 0, width, height,
  entrance = "scale-rotate", springConfig = { stiffness: 60, damping: 16, mass: 1.2 },
  float: doFloat = true, seed = "img", borderRadius = 0,
  shadow = false, restOpacity = 1, objectFit = "contain",
  kenBurns, tint, colorize = false, exitFrame, exitDuration, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, delay, fps, springConfig);

  // Float after entrance
  const floatX = doFloat && p > 0.8 ? noise2D(`${seed}x`, frame * 0.006, 0) * 8 : 0;
  const floatY = doFloat && p > 0.8 ? noise2D(`${seed}y`, frame * 0.005, 0.5) * 6 : 0;
  const floatRot = doFloat && p > 0.8 ? noise2D(`${seed}r`, frame * 0.004, 0.3) * 2 : 0;

  // Colorize effect (grayscale → color transition)
  const grayScale = colorize ? interpolate(p, [0, 0.6, 1], [1, 0.3, 0], { extrapolateRight: "clamp" }) : 0;

  // Entrance transforms
  let transform = "";
  let opacity = 1;
  let clipPath: string | undefined;
  let filter: string | undefined;
  let imgTransform: string | undefined;  // separate transform for the <Img> itself (ken-burns)

  switch (entrance) {
    case "scale-rotate": {
      const s = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
      const r = interpolate(p, [0, 1], [-15, 0], { extrapolateRight: "clamp" });
      opacity = interpolate(p, [0, 0.2], [0, restOpacity], { extrapolateRight: "clamp" });
      const bl = interpolate(p, [0, 0.3, 1], [8, 2, 0], { extrapolateRight: "clamp" });
      transform = `scale(${s}) rotate(${r + floatRot}deg) translate(${floatX}px, ${floatY}px)`;
      filter = bl > 0.1 ? `blur(${bl}px)` : undefined;
      break;
    }
    case "scale-up": {
      const s = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp", easing: eOutBack });
      opacity = interpolate(p, [0, 0.15], [0, restOpacity], { extrapolateRight: "clamp" });
      transform = `scale(${s}) translate(${floatX}px, ${floatY}px)`;
      break;
    }
    case "slide-up": {
      const y = interpolate(p, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
      opacity = interpolate(p, [0, 0.3], [0, restOpacity], { extrapolateRight: "clamp" });
      transform = `translateY(${y + floatY}px) translateX(${floatX}px)`;
      break;
    }
    case "mask-circle": {
      const radius = interpolate(p, [0, 1], [0, 75], { extrapolateRight: "clamp" });
      clipPath = `circle(${radius}% at 50% 50%)`;
      opacity = restOpacity;
      transform = `translate(${floatX}px, ${floatY}px)`;
      break;
    }
    case "mask-horizontal": {
      const reveal = interpolate(p, [0, 1], [50, 0], { extrapolateRight: "clamp" });
      clipPath = `inset(0 ${reveal}% 0 ${reveal}%)`;
      opacity = restOpacity;
      transform = `translate(${floatX}px, ${floatY}px)`;
      break;
    }
    case "mask-diamond": {
      const r = interpolate(p, [0, 1], [0, 75], { extrapolateRight: "clamp" });
      clipPath = `polygon(50% ${50 - r}%, ${50 + r}% 50%, 50% ${50 + r}%, ${50 - r}% 50%)`;
      opacity = restOpacity;
      transform = `translate(${floatX}px, ${floatY}px)`;
      break;
    }
    case "mask-hexagon": {
      const r = interpolate(p, [0, 1], [0, 52], { extrapolateRight: "clamp" });
      clipPath = `polygon(50% ${50 - r}%, ${50 + r * 0.87}% ${50 - r * 0.5}%, ${50 + r * 0.87}% ${50 + r * 0.5}%, 50% ${50 + r}%, ${50 - r * 0.87}% ${50 + r * 0.5}%, ${50 - r * 0.87}% ${50 - r * 0.5}%)`;
      opacity = restOpacity;
      transform = `translate(${floatX}px, ${floatY}px)`;
      break;
    }
    case "fade-float": {
      opacity = interpolate(p, [0, 0.5], [0, restOpacity], { extrapolateRight: "clamp" });
      const y = interpolate(p, [0, 1], [30, 0], { extrapolateRight: "clamp" });
      transform = `translateY(${y + floatY}px) translateX(${floatX}px) rotate(${floatRot}deg)`;
      break;
    }
    case "arc-entrance": {
      const t = interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" });
      const arcX = interpolate(t, [0, 1], [-150, 0]);
      const arcY = interpolate(t, [0, 1], [80, 0]) - 0.5 * 200 * Math.sin(t * Math.PI);
      opacity = interpolate(p, [0, 0.15], [0, restOpacity], { extrapolateRight: "clamp" });
      transform = `translate(${arcX + floatX}px, ${arcY + floatY}px) rotate(${floatRot}deg)`;
      break;
    }
    case "ken-burns": {
      const kb = kenBurns ?? { zoomFrom: 1.0, zoomTo: 1.15, panX: 30, panY: -20 };
      const progress = Math.max(0, frame - delay) / fps;  // time in seconds
      const zf = kb.zoomFrom ?? 1.0;
      const zt = kb.zoomTo ?? 1.15;
      // Continuous slow zoom (not spring-based, deliberately linear for cinematic feel)
      const z = zf + (zt - zf) * Math.min(progress / 4, 1);  // 4s to reach target zoom
      const px = (kb.panX ?? 30) * Math.min(progress / 4, 1);
      const py = (kb.panY ?? -20) * Math.min(progress / 4, 1);
      opacity = interpolate(p, [0, 0.3], [0, restOpacity], { extrapolateRight: "clamp" });
      transform = `translate(${floatX}px, ${floatY}px)`;
      imgTransform = `scale(${z}) translate(${px}px, ${py}px)`;
      break;
    }
    case "parallax-rise": {
      const rise = interpolate(p, [0, 1], [120, 0], { extrapolateRight: "clamp", easing: eOut });
      const s = interpolate(p, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });
      opacity = interpolate(p, [0, 0.2], [0, restOpacity], { extrapolateRight: "clamp" });
      const bl = interpolate(p, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
      transform = `translateY(${rise + floatY}px) scale(${s}) translate(${floatX}px, 0)`;
      filter = bl > 0.1 ? `blur(${bl}px)` : undefined;
      break;
    }
    case "glitch-in": {
      const fl = Math.max(0, frame - delay);
      const glitchPhase = fl < 6;  // first 6 frames = glitch
      if (glitchPhase) {
        const offX = (random(`${seed}gx${fl}`) - 0.5) * 40;
        const offY = (random(`${seed}gy${fl}`) - 0.5) * 20;
        const sliceH = 20 + random(`${seed}gh${fl}`) * 60;
        const sliceY = random(`${seed}gs${fl}`) * 100;
        clipPath = `inset(${sliceY}% 0 ${100 - sliceY - sliceH}% 0)`;
        transform = `translate(${offX}px, ${offY}px)`;
        opacity = fl % 2 === 0 ? restOpacity : restOpacity * 0.6;
      } else {
        opacity = restOpacity;
        transform = `translate(${floatX}px, ${floatY}px)`;
        clipPath = undefined;
      }
      break;
    }
    case "split-doors": {
      const reveal = interpolate(p, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
      clipPath = `inset(${reveal}% 0 ${reveal}% 0)`;  // vertical split (top/bottom)
      opacity = restOpacity;
      transform = `translate(${floatX}px, ${floatY}px)`;
      break;
    }
  }

  // Exit animation
  const exit = useExit(exitFrame, exitDuration);

  // Build filter string
  const filters: string[] = [];
  if (filter) filters.push(filter);
  if (grayScale > 0.01) filters.push(`grayscale(${grayScale})`);
  if (exit.blur > 0.1) filters.push(`blur(${exit.blur}px)`);
  const finalFilter = filters.length > 0 ? filters.join(" ") : undefined;

  const finalOpacity = opacity * exit.opacity;
  const finalTransform = `${transform} scale(${exit.scale})`;

  const imgSrc = isExternal ? src : staticFile(src);

  return (
    <div style={{
      width, height, transform: finalTransform, opacity: finalOpacity, clipPath, filter: finalFilter,
      transformOrigin: "center",
      borderRadius,
      overflow: "hidden",
      boxShadow: shadow ? "0 8px 32px rgba(0,0,0,0.4)" : undefined,
      position: "relative",
      ...style,
    }}>
      <Img
        src={imgSrc}
        onError={undefined}
        style={{
          width: "100%", height: "100%",
          objectFit,
          transform: imgTransform,
          transformOrigin: "center",
        }}
      />
      {/* Tint overlay for moody photos */}
      {tint && (
        <div style={{
          position: "absolute", inset: 0,
          background: tint,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }} />
      )}
    </div>
  );
};
