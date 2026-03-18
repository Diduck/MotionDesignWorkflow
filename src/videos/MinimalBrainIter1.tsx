/**
 * MinimalBrainIter1 — Procrastination is emotional avoidance
 * Design: minimal-brain | Iteration 1/5
 * Transcript: « La procrastination n'est pas de la paresse. C'est une stratégie
 * d'évitement émotionnel. Tu fuis l'inconfort, pas la tâche. »
 *
 * Layout variation:
 *   S1: question-hook — question top + hero center + accent bottom
 *   S2: hero-background — hero full-bleed faint + text overlay center
 *   S3: text-dominant — small hero corner + big accent text center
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
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/design";
import { TextScramble, SplitReveal, KineticLine } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: playfair } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

// ─── PALETTE (minimal-brain) ────────────────────────────────────────────────
const BG = "#f5f5f5";
const TX = "#1a1a1a";
const GHOST_C = "rgba(26,26,26,0.04)";
const ACCENT = "#d4382c";
const DECO = "#c8c8c8";
const SWOOSH_A = "#e0e0e0";
const SWOOSH_B = "#d0d0d0";
const WHITE = "#ffffff";
const ZIGZAG = "#2a2a2a";

// ─── EASINGS ────────────────────────────────────────────────────────────────
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

const W = 1080;
const H = 1920;

// ═══════════════════════════════════════════════════════════════════════════
// DOOR SVG — Complex hero visual (avoidance metaphor)
// ═══════════════════════════════════════════════════════════════════════════
const DoorSVG: React.FC<{ size: number; grey?: boolean }> = ({ size, grey = false }) => (
  <svg
    width={size}
    height={size * 1.3}
    viewBox="0 0 400 520"
    style={{ filter: grey ? "grayscale(1)" : "drop-shadow(0px 12px 20px rgba(0,0,0,0.08))" }}
  >
    <defs>
      <radialGradient id="doorGlow" cx="30%" cy="40%" r="70%">
        <stop offset="0%" stopColor="#f7e6b0" stopOpacity={0.6} />
        <stop offset="40%" stopColor="#edc76d" stopOpacity={0.3} />
        <stop offset="100%" stopColor="#c99b2e" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8B6914" />
        <stop offset="25%" stopColor="#A07D3A" />
        <stop offset="50%" stopColor="#6B4F12" />
        <stop offset="75%" stopColor="#9B7530" />
        <stop offset="100%" stopColor="#7A5E1A" />
      </linearGradient>
      <linearGradient id="doorFrame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a3a1a" />
        <stop offset="100%" stopColor="#3a2a10" />
      </linearGradient>
      <radialGradient id="lightSpill" cx="25%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#FFF5D4" stopOpacity={0.95} />
        <stop offset="50%" stopColor="#FFE4A0" stopOpacity={0.5} />
        <stop offset="100%" stopColor="#FFD060" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="floorReflect" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF5D4" stopOpacity={0.3} />
        <stop offset="100%" stopColor="#FFF5D4" stopOpacity={0} />
      </linearGradient>
    </defs>

    {/* Door frame */}
    <rect x={60} y={20} width={280} height={480} rx={4} fill="url(#doorFrame)" />
    {/* Door panel — slightly ajar (rotated perspective) */}
    <g transform="translate(80, 30)">
      {/* Light spilling through crack */}
      <ellipse cx={-10} cy={230} rx={40} ry={200} fill="url(#lightSpill)" />
      {/* Door body */}
      <path
        d="M 0 0 L 220 15 L 220 445 L 0 460 Z"
        fill="url(#doorWood)"
        stroke="#5a4a1a"
        strokeWidth={1.5}
      />
      {/* Panel insets (texture) */}
      <rect x={30} y={40} width={150} height={130} rx={3} fill="none" stroke="#6a5520" strokeWidth={1} opacity={0.5} />
      <rect x={30} y={200} width={150} height={130} rx={3} fill="none" stroke="#6a5520" strokeWidth={1} opacity={0.5} />
      <rect x={30} y={360} width={150} height={70} rx={3} fill="none" stroke="#6a5520" strokeWidth={1} opacity={0.4} />
      {/* Wood grain lines */}
      {[80, 160, 240, 320, 400].map((y, i) => (
        <line key={i} x1={10} y1={y} x2={210} y2={y + 5} stroke="#5a4a1a" strokeWidth={0.3} opacity={0.3} />
      ))}
      {/* Doorknob */}
      <circle cx={195} cy={240} r={10} fill="#B8860B" stroke="#8B6914" strokeWidth={1} />
      <circle cx={195} cy={240} r={4} fill="#D4A630" />
      {/* Rim light on open edge */}
      <line x1={0} y1={0} x2={0} y2={460} stroke="#FFF5D4" strokeWidth={2} opacity={0.5} />
    </g>
    {/* Light on floor */}
    <polygon points="70,490 160,490 200,518 50,518" fill="url(#floorReflect)" />
    {/* Warm glow halo behind door */}
    <ellipse cx={170} cy={260} rx={180} ry={240} fill="url(#doorGlow)" opacity={grey ? 0.1 : 0.4} />
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// DOT GRID — SVG line grid with intersection dots (BIBLE: SVG, not CSS)
// ═══════════════════════════════════════════════════════════════════════════
const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.2 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke={DECO} strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke={DECO} strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill={DECO} />
      )),
    )}
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// SWOOSH CURVE — decorative arc
// ═══════════════════════════════════════════════════════════════════════════
const SwooshCurve: React.FC<{ side: "left" | "right"; opacity?: number }> = ({ side, opacity = 0.5 }) => {
  const d =
    side === "left"
      ? "M 0 200 C 80 400, 180 1000, 60 1700"
      : "M 1080 200 C 1000 400, 900 1000, 1020 1700";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`sw-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SWOOSH_A} />
          <stop offset="100%" stopColor={SWOOSH_B} stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <path d={d} stroke={`url(#sw-${side})`} strokeWidth={200} fill="none" opacity={opacity} />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// ZIGZAG DECOR
// ═══════════════════════════════════════════════════════════════════════════
const ZigzagDecor: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <svg
    width={40}
    height={40}
    viewBox="0 0 40 40"
    style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}
  >
    <polyline points="0,10 10,0 20,10 30,0 40,10" stroke={ZIGZAG} strokeWidth={2} fill="none" />
    <polyline points="0,30 10,20 20,30 30,20 40,30" stroke={ZIGZAG} strokeWidth={2} fill="none" />
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// ACCENT HIGHLIGHT ZONE — dashed circle
// ═══════════════════════════════════════════════════════════════════════════
const AccentCircle: React.FC<{ x: number; y: number; size: number; frame: number }> = ({
  x, y, size, frame,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 200 200"
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      transform: `rotate(${frame * 0.5}deg)`,
      pointerEvents: "none",
    }}
  >
    <circle
      cx={100}
      cy={100}
      r={90}
      fill={`${ACCENT}18`}
      stroke={DECO}
      strokeWidth={1.5}
      strokeDasharray="12 8"
    />
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK — Question-hook layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 82;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb1c1x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb1c1y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb1c1r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eS = 1 + eP * 0.15;
  const eRot = eP * 2;
  const eB = eP * 20;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Content opacity ramp (BIBLE rule 31: no bleed-through)
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── QUESTION TEXT ──
  const qP = sp(fl, 0, fps, { stiffness: 100, damping: 24, mass: 1 });
  const qY = interpolate(qP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const qOp = interpolate(qP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── HERO DOOR ──
  const heroP = sp(fl, 6, fps, { stiffness: 200, damping: 14, mass: 0.6 });
  const heroScale = interpolate(heroP, [0, 1], [0.3, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const heroBl = interpolate(heroP, [0, 0.3, 1], [8, 2, 0], { extrapolateRight: "clamp" });
  const heroFloat = Math.sin(fl * 0.04) * 4;
  const heroRot = Math.sin(fl * 0.06) * 1.5;

  // ── ACCENT "NON" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1
    ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`
    : "none";

  // ── Accent circle ──
  const acP = sp(fl, 8, fps, { stiffness: 80, damping: 16, mass: 1 });
  const acScale = interpolate(acP, [0, 1], [0.4, 1], { extrapolateRight: "clamp" });
  const acOp = interpolate(acP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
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
          <Ghost
            t="fuite"
            f={fl}
            s="mb1g1"
            fs={140}
            x={-60}
            y={350}
            r={-2}
            c={GHOST_C}
            fontFamily={inter}
          />
          {/* Warm radial glow */}
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 500,
              width: 500,
              height: 500,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${ACCENT}08 0%, transparent 70%)`,
            }}
          />
        </div>

        {/* Z1 — Grid & deco */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg
            width={W}
            height={H}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 89}
                y1={0}
                x2={i * 89}
                y2={H}
                stroke={TX}
                strokeWidth={0.5}
                opacity={0.03}
              />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 89}
                x2={W}
                y2={i * 89}
                stroke={TX}
                strokeWidth={0.5}
                opacity={0.03}
              />
            ))}
          </svg>
          <ZigzagDecor x={950} y={120} rot={0} />
        </div>

        {/* Z2 — Visuals */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={12} c={DECO} sp={0.2} sd="mb1d" />
          {/* Hero door */}
          <div
            style={{
              position: "absolute",
              left: 290,
              top: 400,
              transform: `scale(${heroScale}) translateY(${heroFloat}px) rotate(${heroRot}deg)`,
              opacity: heroOp,
              filter: heroBl > 0.1 ? `blur(${heroBl}px)` : undefined,
              transformOrigin: "center center",
            }}
          >
            <AnimatedImage
              src="generated/door-avoidance.png"
              width={500}
              height={650}
              entrance="scale-up"
              delay={START + 6}
              exitFrame={END - 6}
              float
              seed="mb1hero"
              shadow
              springConfig={{ stiffness: 200, damping: 14, mass: 0.6 }}
            />
          </div>
          {/* Accent dashed circle */}
          <div
            style={{
              transform: `scale(${acScale})`,
              opacity: acOp,
            }}
          >
            <AccentCircle x={540} y={720} size={380} frame={fl} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Question */}
          <div
            style={{
              position: "absolute",
              top: 200,
              left: 100,
              right: 100,
              textAlign: "center",
              transform: `translateY(${qY}px)`,
              opacity: qOp,
            }}
          >
            <span
              style={{
                fontFamily: playfair,
                fontStyle: "italic",
                fontSize: 58,
                fontWeight: 700,
                color: TX,
              }}
            >
              Paresse ?
            </span>
          </div>

          {/* ACCENT "NON" */}
          <div
            style={{
              position: "absolute",
              top: 1150,
              left: 80,
              right: 80,
              textAlign: "center",
            }}
          >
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
                    fontFamily: inter,
                    fontSize: 96,
                    fontWeight: 900,
                    color: colorFlash < 1 ? WHITE : ACCENT,
                    textShadow: accentGlow,
                  }}
                >
                  NON
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support text */}
          <div style={{ position: "absolute", top: 1280, left: 100, right: 100, textAlign: "center" }}>
            <TextScramble
              text="pas de la paresse"
              delay={20}
              duration={18}
              fontSize={28}
              fontFamily={inter}
              color={TX}
              scrambleColor={DECO}
            />
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={4} c={DECO} sd="mb1bk" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — AVOIDANCE — Hero-background layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 80;
  const END = 162;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb1c2x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb1c2y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb1c2r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * 250;
  const eS = 1 + eP * 0.15;
  const eRot = eP * -2;
  const eB = eP * 20;

  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── BULLETS (SplitReveal stagger) ──
  const bullets = ["Émotionnel", "Inconscient", "Réflexe"];

  // ── ACCENT "STRATÉGIE" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // ── Category label ──
  const catP = sp(fl, 4, fps, { stiffness: 100, damping: 20, mass: 1 });
  const catOp = interpolate(catP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const catY = interpolate(catP, [0, 1], [15, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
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
          <Ghost
            t="évitement"
            f={fl}
            s="mb1g2"
            fs={120}
            x={-100}
            y={250}
            r={-3}
            c={GHOST_C}
            fontFamily={inter}
          />
          <div
            style={{
              position: "absolute",
              left: 200,
              top: 400,
              width: 600,
              height: 600,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${ACCENT}06 0%, transparent 70%)`,
            }}
          />
        </div>

        {/* Z1 — Grid & deco */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <DotGrid opacity={0.2} />
          <SwooshCurve side="left" opacity={0.4} />
        </div>

        {/* Z2 — Visuals */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={14} c={DECO} sp={0.2} sd="mb1d2" />
          {/* Hero door — BACKGROUND full-bleed faint */}
          <div
            style={{
              position: "absolute",
              left: 90,
              top: 300,
              opacity: 0.1,
              maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
            }}
          >
            <DoorSVG size={900} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Category label */}
          <div
            style={{
              position: "absolute",
              top: 600,
              left: 180,
              opacity: catOp,
              transform: `translateY(${catY}px)`,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 28,
                fontWeight: 700,
                color: ACCENT,
                letterSpacing: 2,
                textTransform: "lowercase" as const,
              }}
            >
              évitement
            </span>
          </div>

          {/* Bullet list */}
          {bullets.map((text, i) => {
            const bulletDelay = 8 + i * 7;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 680 + i * 70,
                  left: 180,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: TX,
                      opacity: interpolate(
                        sp(fl, bulletDelay, fps, { stiffness: 200, damping: 18, mass: 0.6 }),
                        [0, 0.3],
                        [0, 1],
                        { extrapolateRight: "clamp" },
                      ),
                    }}
                  />
                  <SplitReveal
                    text={text}
                    delay={START + bulletDelay}
                    fontSize={44}
                    fontFamily={playfair}
                    color={TX}
                    axis="horizontal"
                    springConfig={{ stiffness: 200, damping: 18, mass: 0.6 }}
                    style={{ fontStyle: "italic" }}
                  />
                </div>
              </div>
            );
          })}

          {/* ACCENT "STRATÉGIE" */}
          <div
            style={{
              position: "absolute",
              top: 1050,
              left: 80,
              right: 80,
              textAlign: "center",
            }}
          >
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
                    fontFamily: inter,
                    fontSize: 72,
                    fontWeight: 900,
                    color: cFlash < 1 ? WHITE : ACCENT,
                    textShadow: acGlow,
                  }}
                >
                  STRATÉGIE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Bottom label */}
          <div
            style={{
              position: "absolute",
              top: 1550,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: 0.4,
            }}
          >
            <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 700, color: TX, letterSpacing: 3 }}>
              PSYCHOLOGIE COMPORTEMENTALE
            </span>
          </div>
          {/* Thin separator line */}
          <div
            style={{
              position: "absolute",
              top: 1500,
              left: 200,
              right: 200,
              height: 1,
              backgroundColor: DECO,
              opacity: 0.5,
            }}
          />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={5} c={DECO} sd="mb1bk2" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — REVEAL — Text-dominant layout
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 160;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("mb1c3x", fl * 0.012, 0) * 5;
  const wY = noise2D("mb1c3y", fl * 0.01, 0.5) * 4;
  const wR = noise2D("mb1c3r", fl * 0.008, 0.2) * 0.25;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Gentle fade exit
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 6;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = wX + fl * 0.4 + openX + skX;
  const camY = wY + fl * 0.2 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ── "tu fuis" ──
  const fuisP = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const fuisX = interpolate(fuisP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const fuisOp = interpolate(fuisP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── ACCENT "L'INCONFORT" ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const acGlow = cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // ── Support "pas la tâche." ──
  const supP = sp(fl, 18, fps, { stiffness: 100, damping: 24, mass: 1 });
  const supY = interpolate(supP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const supOp = interpolate(supP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // ── Hero door small ──
  const doorP = sp(fl, 0, fps, { stiffness: 200, damping: 14, mass: 0.6 });
  const doorScale = interpolate(doorP, [0, 1], [0.5, 1], { extrapolateRight: "clamp" });
  const doorOp = interpolate(doorP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const doorFloat = Math.sin(fl * 0.04) * 3;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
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
          <Ghost
            t="fuis"
            f={fl}
            s="mb1g3"
            fs={140}
            x={-40}
            y={500}
            r={-2}
            c={GHOST_C}
            fontFamily={inter}
          />
        </div>

        {/* Z1 — Grid & deco */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg
            width={W}
            height={H}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 89}
                y1={0}
                x2={i * 89}
                y2={H}
                stroke={TX}
                strokeWidth={0.5}
                opacity={0.03}
              />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 89}
                x2={W}
                y2={i * 89}
                stroke={TX}
                strokeWidth={0.5}
                opacity={0.03}
              />
            ))}
          </svg>
          <ZigzagDecor x={50} y={1700} rot={180} />
        </div>

        {/* Z2 — Visuals */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
          }}
        >
          <Dots f={fl} n={10} c={DECO} sp={0.2} sd="mb1d3" />
          {/* Small hero door top-right */}
          <div
            style={{
              position: "absolute",
              left: 680,
              top: 250,
              transform: `scale(${doorScale}) translateY(${doorFloat}px)`,
              opacity: doorOp,
              transformOrigin: "center center",
            }}
          >
            <DoorSVG size={300} />
          </div>
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "tu fuis" */}
          <div
            style={{
              position: "absolute",
              top: 750,
              left: 100,
              right: 100,
              textAlign: "center",
              transform: `translateX(${fuisX}px)`,
              opacity: fuisOp,
            }}
          >
            <span
              style={{
                fontFamily: playfair,
                fontStyle: "italic",
                fontSize: 48,
                fontWeight: 700,
                color: TX,
              }}
            >
              tu fuis
            </span>
          </div>

          {/* ACCENT "L'INCONFORT" */}
          <div
            style={{
              position: "absolute",
              top: 860,
              left: 80,
              right: 80,
              textAlign: "center",
            }}
          >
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
                    fontFamily: inter,
                    fontSize: 84,
                    fontWeight: 900,
                    color: cFlash < 1 ? WHITE : ACCENT,
                    textShadow: acGlow,
                  }}
                >
                  L'INCONFORT
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "pas la tâche." */}
          <div
            style={{
              position: "absolute",
              top: 1000,
              left: 100,
              right: 100,
              textAlign: "center",
              transform: `translateY(${supY}px)`,
              opacity: supOp,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 28,
                fontWeight: 400,
                color: TX,
              }}
            >
              pas la tâche.
            </span>
          </div>

          {/* Bottom decorative label */}
          <div
            style={{
              position: "absolute",
              top: 1500,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: 0.3,
            }}
          >
            <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 700, color: TX, letterSpacing: 3 }}>
              ÉVITEMENT ÉMOTIONNEL
            </span>
          </div>
          {/* Thin separator */}
          <div
            style={{
              position: "absolute",
              top: 1460,
              left: 250,
              right: 250,
              height: 1,
              backgroundColor: DECO,
              opacity: 0.4,
            }}
          />
        </div>

        {/* Z4 — Foreground bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={4} c={DECO} sd="mb1bk3" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={8} color="rgba(0,0,0,0.15)" />
      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════
export const MinimalBrainIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
