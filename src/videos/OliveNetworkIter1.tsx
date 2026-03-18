/**
 * OliveNetworkIter1 — "Les meilleurs vendeurs écoutent" (olive-network template)
 * Iteration 1/5 of olive-network iteration loop
 * 6s = 144 frames @ 24fps, 3 scenes
 * Vectoriel template: ear SVG, speech bubbles, network hub, connector lines
 * Subject: listening/conversation/human connection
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
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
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
import { TextScramble, CharStagger, SplitReveal, SPRINGS } from "../lib/toolkit";

const { fontFamily: montserrat } = loadMontserrat("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});
const { fontFamily: poppins } = loadPoppins("normal", {
  weights: ["600"],
  subsets: ["latin"],
});

// ─── PALETTE (olive-network) ─────────────────────────────────────────────────
const BG_GRADIENT = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const DARK = "#0d1400";
const PRIMARY = "#e8a012";
const SECONDARY = "#ffffff";
const ACCENT_BLUE = "#4a9edb";
const ACCENT_CYAN = "#3dd8d8";
const ACCENT_GREEN = "#5cb338";
const PILL_BG = "#ffffff";
const PILL_TEXT = "#1a2600";
const WHITE = "#ffffff";

const TEXT_SHADOW = "2px 3px 6px rgba(0,0,0,0.5)";
const ACCENT_GLOW = `0 0 60px ${PRIMARY}50, 0 0 120px ${PRIMARY}25`;

// ─── EAR SVG (listening metaphor) ────────────────────────────────────────────
const EarSVG: React.FC<{
  frame: number;
  drawProgress: number;
  size: number;
}> = ({ frame, drawProgress, size }) => {
  const breathe = Math.sin(frame * 0.06) * 2;
  const totalLen = 900;
  const dashOff = totalLen * (1 - drawProgress);

  return (
    <svg
      viewBox="0 0 200 280"
      width={size}
      height={size * 1.4}
      style={{ transform: `translateY(${breathe}px)` }}
    >
      <defs>
        <radialGradient id="earGlow" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor={ACCENT_BLUE} stopOpacity={0.15} />
          <stop offset="60%" stopColor={ACCENT_BLUE} stopOpacity={0.05} />
          <stop offset="100%" stopColor="transparent" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="earFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={ACCENT_CYAN} stopOpacity={0.08} />
          <stop offset="50%" stopColor={ACCENT_BLUE} stopOpacity={0.12} />
          <stop offset="100%" stopColor={ACCENT_GREEN} stopOpacity={0.06} />
        </linearGradient>
      </defs>
      {/* Glow halo */}
      <ellipse cx={100} cy={130} rx={110} ry={150} fill="url(#earGlow)" />
      {/* Ear fill */}
      <path
        d="M100 20 C50 20 20 70 20 130 C20 180 40 220 70 245 C85 257 95 260 100 260 C105 260 115 257 130 245 C160 220 180 180 180 130 C180 70 150 20 100 20 Z"
        fill="url(#earFill)"
        opacity={drawProgress}
      />
      {/* Ear outline — stroke draw animation */}
      <path
        d="M100 20 C50 20 20 70 20 130 C20 180 40 220 70 245 C85 257 95 260 100 260 C105 260 115 257 130 245 C160 220 180 180 180 130 C180 70 150 20 100 20"
        fill="none"
        stroke={ACCENT_CYAN}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={totalLen}
        strokeDashoffset={dashOff}
      />
      {/* Inner ear canal */}
      <path
        d="M100 70 C80 70 65 90 65 120 C65 155 80 175 100 185 C120 175 135 155 135 120 C135 90 120 70 100 70"
        fill="none"
        stroke={WHITE}
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.3 * drawProgress}
        strokeDasharray={400}
        strokeDashoffset={400 * (1 - Math.min(1, drawProgress * 1.3))}
      />
      {/* Sound waves */}
      {[0, 1, 2].map((i) => {
        const waveP = Math.max(0, drawProgress - 0.3 - i * 0.15);
        const waveOp = interpolate(waveP, [0, 0.3, 0.7], [0, 0.25, 0.08], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const pulse = Math.sin(frame * 0.08 + i * 1.2) * 0.1 + 1;
        return (
          <path
            key={i}
            d={`M${180 + i * 25} 90 Q${195 + i * 25} 130 ${180 + i * 25} 170`}
            fill="none"
            stroke={WHITE}
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={waveOp}
            transform={`scale(${pulse})`}
            style={{ transformOrigin: `${180 + i * 25}px 130px` }}
          />
        );
      })}
      {/* Rim light */}
      <path
        d="M100 20 C50 20 20 70 20 130 C20 180 40 220 70 245"
        fill="none"
        stroke={WHITE}
        strokeWidth={1}
        strokeLinecap="round"
        opacity={0.15 * drawProgress}
      />
    </svg>
  );
};

// ─── SPEECH BUBBLE SVG ───────────────────────────────────────────────────────
const SpeechBubbleSVG: React.FC<{
  frame: number;
  progress: number;
  size: number;
  variant: "question" | "listen";
}> = ({ frame, progress, size, variant }) => {
  const breathe = Math.sin(frame * 0.05 + (variant === "listen" ? 2 : 0)) * 3;
  const bubbleColor = variant === "question" ? ACCENT_CYAN : ACCENT_BLUE;

  return (
    <svg
      viewBox="0 0 240 200"
      width={size}
      height={size * 0.83}
      style={{ transform: `translateY(${breathe}px) scale(${progress})`, transformOrigin: "center" }}
    >
      <defs>
        <radialGradient id={`bubGrad-${variant}`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor={bubbleColor} stopOpacity={0.2} />
          <stop offset="100%" stopColor={bubbleColor} stopOpacity={0.05} />
        </radialGradient>
      </defs>
      {/* Bubble body */}
      <path
        d="M30 20 Q120 5 210 20 Q230 20 230 40 L230 120 Q230 140 210 140 L140 140 L120 170 L110 140 L30 140 Q10 140 10 120 L10 40 Q10 20 30 20 Z"
        fill={`url(#bubGrad-${variant})`}
        stroke={bubbleColor}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={progress}
      />
      {/* Content */}
      {variant === "question" ? (
        <text
          x={120}
          y={95}
          textAnchor="middle"
          fontFamily={montserrat}
          fontSize={60}
          fontWeight={800}
          fill={PRIMARY}
          opacity={Math.min(1, progress * 2 - 0.5)}
        >
          ?
        </text>
      ) : (
        <>
          {/* Sound wave lines inside */}
          {[0, 1, 2].map((i) => (
            <line
              key={i}
              x1={70 + i * 40}
              y1={65}
              x2={70 + i * 40}
              y2={65 + 30 + Math.sin(frame * 0.15 + i * 1.5) * 15}
              stroke={WHITE}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.5 * Math.min(1, progress * 2 - 0.3)}
            />
          ))}
        </>
      )}
    </svg>
  );
};

// ─── NETWORK HUB + ICONS ─────────────────────────────────────────────────────
const NETWORK_ICONS = [
  { label: "?", angle: 0 },
  { label: "!", angle: 45 },
  { label: "♡", angle: 90 },
  { label: "◉", angle: 135 },
  { label: "✓", angle: 180 },
  { label: "◆", angle: 225 },
  { label: "☆", angle: 270 },
  { label: "→", angle: 315 },
];

const NetworkHub: React.FC<{
  frame: number;
  fps: number;
  hubProgress: number;
  cx: number;
  cy: number;
  radius: number;
}> = ({ frame, fps, hubProgress, cx, cy, radius }) => {
  const breathe = Math.sin(frame * 0.04) * 2;

  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Hub outer ring */}
      <circle
        cx={cx}
        cy={cy}
        r={80 * hubProgress}
        fill="none"
        stroke={WHITE}
        strokeWidth={2}
        opacity={0.3 * hubProgress}
      />
      {/* Hub inner fill */}
      <circle
        cx={cx}
        cy={cy}
        r={60 * hubProgress}
        fill={ACCENT_BLUE}
        opacity={0.25 * hubProgress}
      />
      {/* Hub glow */}
      <circle
        cx={cx}
        cy={cy}
        r={120 * hubProgress}
        fill="none"
        stroke={ACCENT_BLUE}
        strokeWidth={1}
        opacity={0.08 * hubProgress}
      />
      {/* Hub label */}
      <text
        x={cx}
        y={cy + 8}
        textAnchor="middle"
        fontFamily={montserrat}
        fontSize={28}
        fontWeight={800}
        fill={WHITE}
        opacity={hubProgress > 0.5 ? (hubProgress - 0.5) * 2 : 0}
      >
        ♾
      </text>

      {/* Icons + Connectors */}
      {NETWORK_ICONS.map((icon, i) => {
        const iconDelay = 6 + i * 2;
        const iconP = sp(frame, iconDelay, fps, SPRINGS.wobbly);
        const angleRad = ((icon.angle + breathe * 2) * Math.PI) / 180;
        const targetX = cx + radius * Math.cos(angleRad);
        const targetY = cy + radius * Math.sin(angleRad);
        const currentX = interpolate(iconP, [0, 1], [cx, targetX]);
        const currentY = interpolate(iconP, [0, 1], [cy, targetY]);

        // Connector line
        const connDelay = 10 + i * 3;
        const connP = sp(frame, connDelay, fps, SPRINGS.gentle);
        const connLen = Math.sqrt((targetX - cx) ** 2 + (targetY - cy) ** 2);

        // Orthogonal bend point
        const bendX = targetX;
        const bendY = cy;

        return (
          <g key={i}>
            {/* Connector with right-angle bend */}
            <polyline
              points={`${cx},${cy} ${bendX},${bendY} ${targetX},${targetY}`}
              fill="none"
              stroke={ACCENT_GREEN}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeDasharray={connLen * 2}
              strokeDashoffset={connLen * 2 * (1 - connP)}
              opacity={0.4}
            />
            {/* Icon circle */}
            <circle
              cx={currentX}
              cy={currentY}
              r={22 * iconP}
              fill={PILL_BG}
              opacity={iconP * 0.9}
            />
            <text
              x={currentX}
              y={currentY + 6}
              textAnchor="middle"
              fontFamily={montserrat}
              fontSize={16}
              fontWeight={700}
              fill={PILL_TEXT}
              opacity={iconP > 0.5 ? 1 : 0}
            >
              {icon.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — Hook: "QUESTIONS" + Ear SVG (hero-center + text-bottom)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;

  // ── CAMERA ──
  const wX = noise2D("s1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -180;
  const eS = 1 + eP * 0.12;
  const eRot = eP * 2;
  const eB = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── Content fade ──
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Ear SVG draw ──
  const earP = sp(fl, 1, fps, { stiffness: 60, damping: 16, mass: 1 });
  const earScale = interpolate(earP, [0, 1], [0.6, 1], { extrapolateRight: "clamp", easing: eOutBack });

  // ── Concentric circles ──
  const circleOuter = sp(fl, 4, fps, SPRINGS.elastic);
  const circleInner = sp(fl, 8, fps, SPRINGS.elastic);
  const circlePulse = 1 + Math.sin(fl * 0.04) * 0.015;

  // ── Horizontal rule ──
  const ruleP = sp(fl, 12, fps, SPRINGS.snappy);

  // ── ACCENT "QUESTIONS" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Support text ──
  const supportP = sp(fl, 14, fps, SPRINGS.snappy);
  const supportY = interpolate(supportP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const supportOp = interpolate(supportP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── LightLeak ──
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      {/* BG gradient */}
      <div style={{ position: "absolute", inset: 0, background: BG_GRADIENT }} />

      {/* Camera container */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
          opacity: contentOp,
        }}
      >
        {/* Z0 — Deep background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost t="ÉCOUTE" f={fl} s="g1s1" fs={350} x={-60} y={150} r={-4} c="rgba(232,160,18,0.04)" fontFamily={montserrat} />
          {/* Glow radial */}
          <div
            style={{
              position: "absolute",
              left: 540 - 400,
              top: 450 - 400,
              width: 800,
              height: 800,
              background: `radial-gradient(circle, ${ACCENT_BLUE}18 0%, transparent 60%)`,
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Z1 — Grid & decorative */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* Concentric circles decoration */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g transform={`scale(${circlePulse})`} style={{ transformOrigin: "540px 500px" }}>
              <circle cx={540} cy={500} r={280 * circleOuter} fill="none" stroke={WHITE} strokeWidth={2} opacity={0.12} />
              <circle cx={540} cy={500} r={220 * circleInner} fill="none" stroke={ACCENT_BLUE} strokeWidth={1.5} opacity={0.18 * circleInner} />
              <circle cx={540} cy={500} r={340 * circleOuter} fill="none" stroke={WHITE} strokeWidth={0.5} opacity={0.06} />
            </g>
          </svg>
        </div>

        {/* Z2 — Ear hero + particles */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s1d" />
          {/* Ear SVG hero — centered */}
          <div
            style={{
              position: "absolute",
              left: 540 - 200,
              top: 280,
              transform: `scale(${earScale})`,
              transformOrigin: "center center",
            }}
          >
            <EarSVG frame={fl} drawProgress={earP} size={400} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal rule */}
          <div
            style={{
              position: "absolute",
              top: 1070,
              left: 180,
              width: 720,
              height: 2,
              backgroundColor: WHITE,
              transform: `scaleX(${ruleP})`,
              transformOrigin: "left",
              opacity: 0.6,
            }}
          />

          {/* ACCENT "QUESTIONS" */}
          <div style={{ position: "absolute", top: 1100, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div
                style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "center center",
                }}
              >
                <span
                  style={{
                    fontFamily: montserrat,
                    fontSize: 82,
                    fontWeight: 800,
                    color: colorFlash < 1 ? WHITE : PRIMARY,
                    textShadow: colorFlash >= 1 ? ACCENT_GLOW : TEXT_SHADOW,
                    letterSpacing: "0.04em",
                  }}
                >
                  QUESTIONS
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "ne vendent pas" */}
          <div
            style={{
              position: "absolute",
              top: 1220,
              left: 100,
              right: 100,
              textAlign: "center",
              transform: `translateY(${supportY}px)`,
              opacity: supportOp,
            }}
          >
            <span
              style={{
                fontFamily: montserrat,
                fontSize: 48,
                fontWeight: 700,
                color: SECONDARY,
                textShadow: TEXT_SHADOW,
              }}
            >
              ne vendent pas
            </span>
          </div>
        </div>

        {/* Z4 — Bokeh foreground */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={6} c={WHITE} sd="bk1" />
        </div>
      </div>

      {/* Post-process */}
      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — Development: "ÉCOUTE" + Speech bubbles (split horizontal)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47;
  const END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("s2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [70, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -320;
  const eY = eP * 220;
  const eS = 1 - eP * 0.05;
  const eRot = eP * -1.5;
  const eB = eP * 16;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const contentOp = interpolate(fl, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Speech bubbles ──
  const bubble1P = sp(fl, 2, fps, SPRINGS.wobbly);
  const bubble1X = interpolate(bubble1P, [0, 1], [-200, 0]);
  const bubble1ArcY = -0.5 * 150 * Math.sin(bubble1P * Math.PI);
  const bubble1Y = interpolate(bubble1P, [0, 1], [80, 0]) + bubble1ArcY;

  const bubble2P = sp(fl, 6, fps, SPRINGS.wobbly);
  const bubble2Scale = interpolate(bubble2P, [0, 1], [0.3, 1]);

  // ── Vertical accent line ──
  const vLineP = sp(fl, 0, fps, SPRINGS.gentle);

  // ── ACCENT "ÉCOUTE" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Support text ──
  const supportP = sp(fl, 16, fps, SPRINGS.snappy);
  const supportOp = interpolate(supportP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── Pill labels ──
  const pill1P = sp(fl, 20, fps, SPRINGS.snappy);
  const pill2P = sp(fl, 26, fps, SPRINGS.snappy);

  // ── Horizontal underline rule ──
  const ruleP = sp(fl, 10, fps, SPRINGS.snappy);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG_GRADIENT }} />

      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
          opacity: contentOp,
        }}
      >
        {/* Z0 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost t="?" f={fl} s="g2s2" fs={500} x={700} y={300} r={8} c="rgba(255,255,255,0.03)" fontFamily={montserrat} />
          <div
            style={{
              position: "absolute",
              left: 200,
              top: 400,
              width: 600,
              height: 600,
              background: `radial-gradient(circle, ${ACCENT_GREEN}12 0%, transparent 55%)`,
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Z1 — Grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* Decorative arcs */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={350} cy={600} r={200 + Math.sin(fl * 0.03) * 8} fill="none" stroke={PRIMARY} strokeWidth={1} opacity={0.06} />
            <circle cx={350} cy={600} r={280 + Math.sin(fl * 0.025) * 10} fill="none" stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
          </svg>
        </div>

        {/* Z2 — Bubbles + particles */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s2d" />
          {/* Speech bubble — question */}
          <div
            style={{
              position: "absolute",
              left: 80,
              top: 350,
              transform: `translate(${bubble1X}px, ${bubble1Y}px)`,
              opacity: interpolate(bubble1P, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <SpeechBubbleSVG frame={fl} progress={bubble1P} size={380} variant="question" />
          </div>
          {/* Speech bubble — listen */}
          <div
            style={{
              position: "absolute",
              left: 160,
              top: 650,
              transform: `scale(${bubble2Scale})`,
              transformOrigin: "center center",
              opacity: interpolate(bubble2P, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <SpeechBubbleSVG frame={fl} progress={bubble2P} size={300} variant="listen" />
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Vertical accent line */}
          <div
            style={{
              position: "absolute",
              left: 590,
              top: 380,
              width: 2,
              height: 520,
              backgroundColor: WHITE,
              transform: `scaleY(${vLineP})`,
              transformOrigin: "top",
              opacity: 0.5,
            }}
          />

          {/* Horizontal underline rule */}
          <div
            style={{
              position: "absolute",
              top: 680,
              left: 620,
              width: 360,
              height: 2,
              backgroundColor: WHITE,
              transform: `scaleX(${ruleP})`,
              transformOrigin: "left",
              opacity: 0.5,
            }}
          />

          {/* ACCENT "ÉCOUTE" */}
          <div style={{ position: "absolute", top: 530, left: 610, width: 400 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div
                style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "left center",
                }}
              >
                <span
                  style={{
                    fontFamily: montserrat,
                    fontSize: 78,
                    fontWeight: 800,
                    color: colorFlash < 1 ? WHITE : PRIMARY,
                    textShadow: colorFlash >= 1 ? ACCENT_GLOW : TEXT_SHADOW,
                  }}
                >
                  ÉCOUTE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "la réponse" */}
          <div style={{ position: "absolute", top: 700, left: 620, opacity: supportOp }}>
            <CharStagger
              text="la réponse"
              delay={START + 16}
              charGap={2}
              fontSize={46}
              fontWeight={700}
              fontFamily={montserrat}
              color={SECONDARY}
              from="bottom"
              springConfig={SPRINGS.snappy}
              style={{ textShadow: TEXT_SHADOW }}
            />
          </div>

          {/* Pill labels */}
          <div style={{ position: "absolute", top: 820, left: 620, display: "flex", gap: 16 }}>
            <div
              style={{
                background: PILL_BG,
                borderRadius: 4,
                padding: "4px 14px",
                transform: `scale(${pill1P})`,
                opacity: pill1P,
              }}
            >
              <span style={{ fontFamily: montserrat, fontSize: 24, fontWeight: 500, color: PILL_TEXT }}>
                empathie
              </span>
            </div>
            <div
              style={{
                background: PILL_BG,
                borderRadius: 4,
                padding: "4px 14px",
                transform: `scale(${pill2P})`,
                opacity: pill2P,
              }}
            >
              <span style={{ fontFamily: montserrat, fontSize: 24, fontWeight: 500, color: PILL_TEXT }}>
                curiosité
              </span>
            </div>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={6} c={WHITE} sd="bk2" />
        </div>
      </div>

      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — CTA: "VRAIMENT" + Network hub (full canvas)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("s3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Gentle fade exit
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eScale = 1 - eP * 0.04;
  const eB = eP * 6;
  const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eScale;
  const camB = Math.max(openBlur, eB);

  const contentOp = interpolate(fl, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── Network hub ──
  const hubP = sp(fl, 0, fps, SPRINGS.elastic);

  // ── Horizontal rule ──
  const ruleP = sp(fl, 10, fps, SPRINGS.snappy);

  // ── ACCENT "VRAIMENT" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG_GRADIENT }} />

      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
          opacity: contentOp * exitOp,
        }}
      >
        {/* Z0 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost t="♾" f={fl} s="g3s3" fs={400} x={200} y={600} r={5} c="rgba(74,158,219,0.04)" fontFamily={montserrat} />
          <div
            style={{
              position: "absolute",
              left: 540 - 350,
              top: 500,
              width: 700,
              height: 700,
              background: `radial-gradient(circle, ${ACCENT_BLUE}15 0%, transparent 50%)`,
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Z1 — Grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Network + particles */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s3d" />
          <NetworkHub frame={fl} fps={fps} hubProgress={hubP} cx={540} cy={680} radius={280} />
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal rule */}
          <div
            style={{
              position: "absolute",
              top: 1150,
              left: 200,
              width: 680,
              height: 2,
              backgroundColor: WHITE,
              transform: `scaleX(${ruleP})`,
              transformOrigin: "left",
              opacity: 0.5,
            }}
          />

          {/* ACCENT "VRAIMENT" */}
          <div style={{ position: "absolute", top: 1180, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div
                style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                  transformOrigin: "center center",
                }}
              >
                <span
                  style={{
                    fontFamily: montserrat,
                    fontSize: 88,
                    fontWeight: 800,
                    color: colorFlash < 1 ? WHITE : PRIMARY,
                    textShadow: colorFlash >= 1 ? ACCENT_GLOW : TEXT_SHADOW,
                    letterSpacing: "0.06em",
                  }}
                >
                  VRAIMENT
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "écouter" — scramble */}
          <div style={{ position: "absolute", top: 1320, left: 100, right: 100, textAlign: "center" }}>
            <TextScramble
              text="écouter"
              delay={START + 18}
              duration={20}
              fontSize={44}
              fontWeight={700}
              fontFamily={montserrat}
              color={SECONDARY}
              scrambleColor={ACCENT_CYAN}
              style={{ textShadow: TEXT_SHADOW, display: "inline-block" }}
            />
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={6} c={WHITE} sd="bk3" />
        </div>
      </div>

      <LightLeak progress={llP} color={PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.5} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const OliveNetworkIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      <div style={{ position: "absolute", inset: 0, background: BG_GRADIENT }} />
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
