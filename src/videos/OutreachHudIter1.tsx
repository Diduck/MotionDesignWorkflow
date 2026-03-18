/**
 * OutreachHudIter1 — "Le bitcoin n'est pas une monnaie"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER FIXES APPLIED:
 *  - ITER-OH5: Headline overflow check (fontSize capped for long words)
 *  - ITER-OH4: Scene 1 enterOp = 1, parent bg sync for last scene
 *  - ITER-OH3: Camera open scale max 1.15, blur max 3px, last frame residual
 *  - ITER-OH3: Text zone VARIETY (HAUTE, BASSE, MÉDIANE)
 *  - ITER-OH2: interpolateColors text sync on palette inversion
 *  - ITER-OH2: Signature elements as TOOLKIT — 3-4 per video, varied positions
 *  - ITER-OH1: HUD strokes ≥3px, cursors 80-120px, scene overlap crossfade
 *
 * Signature elements used: HUD overlay, bokeh dots (S1), swoosh curve + cursor rain (S2),
 *   palette inversion + circle mask (S3)
 *
 * Layouts: S1=network full-bleed + text HAUTE, S2=swoosh+consensus + text BASSE,
 *   S3=palette inversion + circle mask + text MÉDIANE
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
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
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "900"],
  subsets: ["latin"],
});
const { fontFamily: jetbrains } = loadJetBrains("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

// ─── PALETTE (outreach-hud) ────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const PINK = "#cc4488";
const HUD_GRAY = "#555555";

// ─── EASINGS ───────────────────────────────────────────────────────────────
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── PARALLAX FACTORS ──────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;

// ─── HUD OVERLAY ───────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean }> = ({
  frame,
  light = false,
}) => {
  const pulse = (light ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const c = light ? "#999999" : HUD_GRAY;
  const ds = "drop-shadow(0 0 3px rgba(85,85,85,0.3))";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: pulse,
        pointerEvents: "none",
      }}
    >
      {/* Corner bracket top-left */}
      <svg
        width={100}
        height={100}
        viewBox="0 0 100 100"
        style={{ position: "absolute", left: 30, top: 30, filter: ds }}
      >
        <path
          d="M 5 40 L 5 5 L 40 5"
          fill="none"
          stroke={c}
          strokeWidth={3}
        />
      </svg>
      {/* Diagonal hatching top-right */}
      <svg
        width={80}
        height={80}
        viewBox="0 0 80 80"
        style={{ position: "absolute", right: 30, top: 30, filter: ds }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <line
            key={i}
            x1={i * 18}
            y1={0}
            x2={i * 18 + 30}
            y2={80}
            stroke={c}
            strokeWidth={3}
            opacity={0.6}
          />
        ))}
      </svg>
      {/* Vertical code string right edge */}
      <div
        style={{
          position: "absolute",
          right: 15,
          top: 400,
          fontFamily: jetbrains,
          fontSize: 24,
          color: c,
          transform: "rotate(90deg)",
          transformOrigin: "right top",
          whiteSpace: "nowrap",
          filter: ds,
        }}
      >
        456 JK / 789 0
      </div>
      {/* Progress bar left edge */}
      <div
        style={{
          position: "absolute",
          left: 15,
          top: 300,
          width: 3,
          height: 200 * (0.3 + Math.sin(frame * 0.04) * 0.2),
          backgroundColor: c,
          borderRadius: 2,
          filter: ds,
        }}
      />
      {/* Small dot markers */}
      {[
        [80, 180],
        [950, 250],
        [200, 1700],
        [900, 1600],
      ].map(([x, y], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: c,
            filter: ds,
          }}
        />
      ))}
    </div>
  );
};

// ─── CURSOR SVG ────────────────────────────────────────────────────────────
const CursorIcon: React.FC<{
  x: number;
  y: number;
  size: number;
  rot: number;
  opacity: number;
}> = ({ x, y, size, rot, opacity }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `rotate(${rot}deg)`,
      opacity,
    }}
  >
    <path
      d="M5 3l14 9-7 2-4 7z"
      fill="#ffffff"
      stroke="#ffffff"
      strokeWidth={0.5}
    />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "pas une MONNAIE" + decentralized network
// Layout: Network full-bleed + text HAUTE (y=480-700)
// Signature: HUD overlay + bokeh dots
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // ── CAMERA ──
  const wX = noise2D("s1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open — fast spring per BIBLE rule 12
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], {
    extrapolateRight: "clamp",
  });
  const openX = interpolate(openP, [0, 1], [60, 0], {
    extrapolateRight: "clamp",
    easing: eOut,
  });
  const openY = interpolate(openP, [0, 1], [-40, 0], {
    extrapolateRight: "clamp",
    easing: eOut,
  });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], {
    extrapolateRight: "clamp",
  });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], {
    extrapolateRight: "clamp",
  });

  // Exit RIGHT-DOWN
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const eX = eP * 300;
  const eY = eP * 180;
  const eS = 1 + eP * 0.12;
  const eRot = eP * -2;
  const eB = eP * 18;

  // Shake on MONNAIE
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── enterOp = 1 for Scene 1 (ITER-OH4) ──
  const enterOp = 1;
  // exitOp for crossfade
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── LightLeak ──
  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Network nodes ──
  const nodes = [
    { cx: 180, cy: 400 },
    { cx: 540, cy: 300 },
    { cx: 900, cy: 420 },
    { cx: 300, cy: 700 },
    { cx: 750, cy: 680 },
    { cx: 540, cy: 550 },
    { cx: 150, cy: 1000 },
    { cx: 930, cy: 950 },
    { cx: 400, cy: 1100 },
    { cx: 700, cy: 1150 },
    { cx: 250, cy: 1350 },
    { cx: 800, cy: 1300 },
  ];
  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [0, 3],
    [1, 5],
    [2, 4],
    [3, 5],
    [4, 5],
    [3, 6],
    [4, 7],
    [5, 8],
    [5, 9],
    [6, 8],
    [7, 9],
    [8, 10],
    [9, 11],
    [10, 11],
  ];
  const nodeDrawP = sp(fl, 1, fps, SPRINGS.snappy);
  const edgeDrawP = sp(fl, 3, fps, { stiffness: 60, damping: 20, mass: 1.2 });

  // ── "pas une" fade-down ──
  const setupP = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupY = interpolate(setupP, [0, 1], [-30, 0]);
  const setupOp = interpolate(setupP, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ── "MONNAIE" split-reveal accent ──
  const accentP = sp(fl, IMPACT, fps, {
    stiffness: 220,
    damping: 13,
    mass: 1.1,
  });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], {
    extrapolateRight: "clamp",
  });
  const accentBlur = interpolate(
    accentP,
    [0, 0.06, 0.3, 1],
    [12, 5, 0, 0],
    { extrapolateRight: "clamp" }
  );
  const accentChroma = interpolate(
    accentP,
    [0, 0.12, 0.4, 1],
    [0.7, 0.3, 0, 0],
    { extrapolateRight: "clamp" }
  );
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const accentGlow =
    colorFlash >= 1
      ? `0 0 60px ${RED}50, 0 0 120px ${RED}25`
      : "none";

  // Network pulse on impact
  const netPulse = fl >= IMPACT ? 1 + Math.max(0, 1 - (fl - IMPACT) / 8) * 0.15 : 1;

  return (
    <AbsoluteFill
      style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}
    >
      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}
      >
        {/* Z0 — Deep background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost t="BTC" f={fl} s="g1" fs={400} x={-60} y={150} r={-4} c="rgba(228,66,40,0.04)" fontFamily={inter} />
          <div
            style={{
              position: "absolute",
              left: 340,
              top: 400,
              width: 400,
              height: 400,
              background: `radial-gradient(circle, ${RED}18 0%, transparent 60%)`,
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Z1 — Grid (parallax 0.3x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg
            width={1080}
            height={1920}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 89}
                y1={0}
                x2={i * 89}
                y2={1920}
                stroke={TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 89}
                x2={1080}
                y2={i * 89}
                stroke={TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
          </svg>
        </div>

        {/* Z2 — Network visualization + Dots (parallax 0.55x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)`,
          }}
        >
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s1d" />
          <svg
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              transform: `scale(${netPulse})`,
              transformOrigin: "540px 700px",
            }}
          >
            {/* Edges */}
            {edges.map(([a, b], i) => {
              const dashLen = Math.sqrt(
                (nodes[b].cx - nodes[a].cx) ** 2 +
                  (nodes[b].cy - nodes[a].cy) ** 2
              );
              const drawOff = dashLen * (1 - Math.min(edgeDrawP, 1));
              // Traveling pulse along edge
              const pulsePos =
                ((fl * 2 + i * 30) % (dashLen * 2)) / (dashLen * 2);
              return (
                <React.Fragment key={`e${i}`}>
                  <line
                    x1={nodes[a].cx}
                    y1={nodes[a].cy}
                    x2={nodes[b].cx}
                    y2={nodes[b].cy}
                    stroke={CYAN}
                    strokeWidth={1.5}
                    opacity={0.2}
                    strokeDasharray={dashLen}
                    strokeDashoffset={drawOff}
                  />
                  {/* Pulse dot traveling along edge */}
                  <circle
                    cx={
                      nodes[a].cx +
                      (nodes[b].cx - nodes[a].cx) * pulsePos
                    }
                    cy={
                      nodes[a].cy +
                      (nodes[b].cy - nodes[a].cy) * pulsePos
                    }
                    r={3}
                    fill={CYAN}
                    opacity={0.4 * Math.min(edgeDrawP, 1)}
                  />
                </React.Fragment>
              );
            })}
            {/* Nodes */}
            {nodes.map((n, i) => {
              const nScale = interpolate(
                nodeDrawP,
                [i * 0.05, i * 0.05 + 0.3],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const nPulse =
                1 + Math.sin(fl * 0.08 + i * 1.2) * 0.08;
              return (
                <g key={`n${i}`} opacity={nScale}>
                  {/* Glow */}
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={20 * nPulse}
                    fill={CYAN}
                    opacity={0.08}
                  />
                  {/* Core */}
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={8 * nPulse}
                    fill={CYAN}
                    opacity={0.6}
                  />
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={4}
                    fill="#ffffff"
                    opacity={0.9}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Z3 — Text (no parallax) — HAUTE zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Setup text */}
          <div
            style={{
              position: "absolute",
              top: 480,
              left: 100,
              right: 100,
              transform: `translateY(${setupY}px)`,
              opacity: setupOp,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 56,
                fontWeight: 400,
                color: TX_LIGHT,
                letterSpacing: "-0.02em",
              }}
            >
              pas une
            </span>
          </div>
          {/* Accent word */}
          <div
            style={{
              position: "absolute",
              top: 540,
              left: 100,
              right: 100,
            }}
          >
            <ChromaticAberration intensity={accentChroma}>
              <div
                style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter:
                    accentBlur > 0.1
                      ? `blur(${accentBlur}px)`
                      : undefined,
                  transformOrigin: "left center",
                }}
              >
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 150,
                    fontWeight: 900,
                    color: colorFlash < 1 ? "#ffffff" : RED,
                    textShadow: accentGlow,
                    letterSpacing: "-0.02em",
                    textTransform: "lowercase" as const,
                  }}
                >
                  monnaie
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x inverse) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={5} c={AMBER} sd="bk1" />
        </div>
      </div>

      {/* HUD overlay */}
      <HudLayer frame={fl} />

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — BUILD: "consensus PROTOCOLE distribué"
// Layout: Swoosh + consensus pentagon + text BASSE
// Signature: swoosh curve + cursor icons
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
  const openScale = interpolate(openP, [0, 1], [1.15, 1], {
    extrapolateRight: "clamp",
  });
  const openX = interpolate(openP, [0, 1], [-70, 0], {
    extrapolateRight: "clamp",
    easing: eOut,
  });
  const openY = interpolate(openP, [0, 1], [50, 0], {
    extrapolateRight: "clamp",
    easing: eOut,
  });
  const openRot = interpolate(openP, [0, 1], [-2, 0], {
    extrapolateRight: "clamp",
  });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], {
    extrapolateRight: "clamp",
  });

  // Exit LEFT-UP
  const eP = interpolate(frame, [END - 4, END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const eX = eP * -350;
  const eY = eP * -200;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 2.5;
  const eB = eP * 20;

  // Shake on PROTOCOLE
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Crossfade enter/exit
  const enterOp = interpolate(frame, [START, START + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Red swoosh path ──
  const swooshDrawP = sp(fl, 2, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2200;
  const swooshOff = swooshLen * (1 - Math.min(swooshDrawP, 1));

  // ── Consensus pentagon nodes ──
  const pentCx = 540;
  const pentCy = 550;
  const pentR = 200;
  const pentNodes = Array.from({ length: 5 }, (_, i) => {
    const angle = ((i * 72 - 90) * Math.PI) / 180;
    return {
      x: pentCx + pentR * Math.cos(angle),
      y: pentCy + pentR * Math.sin(angle),
    };
  });
  const pentEdges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 0],
    [0, 2],
    [1, 3],
    [2, 4],
  ];

  // ── "consensus" Typewriter ──
  const setupText = "consensus";
  const setupStart = 4;
  const setupElapsed = Math.max(0, fl - setupStart);
  const setupCharCount = Math.min(
    Math.floor(setupElapsed / 1.5),
    setupText.length
  );
  const setupVisible = setupText.slice(0, setupCharCount);
  const setupCursorOn =
    setupCharCount < setupText.length || Math.sin(fl * 0.4) > 0;

  // ── "PROTOCOLE" TextScramble accent ──
  const accentP = sp(fl, IMPACT, fps, {
    stiffness: 220,
    damping: 13,
    mass: 1.1,
  });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], {
    extrapolateRight: "clamp",
  });
  const accentBlur = interpolate(
    accentP,
    [0, 0.06, 0.3, 1],
    [12, 5, 0, 0],
    { extrapolateRight: "clamp" }
  );
  const accentChroma = interpolate(
    accentP,
    [0, 0.12, 0.4, 1],
    [0.7, 0.3, 0, 0],
    { extrapolateRight: "clamp" }
  );
  const colorFlash2 = interpolate(
    fl,
    [IMPACT + 2, IMPACT + 5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const accentGlow2 =
    colorFlash2 >= 1
      ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25`
      : "none";

  // TextScramble for PROTOCOLE
  const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const scrambleText = "PROTOCOLE";
  const scrambleDur = 20;
  const scrambleProgress = interpolate(
    fl,
    [IMPACT, IMPACT + scrambleDur],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scrambleResult = scrambleText.split("").map((char, i) => {
    const charP = interpolate(
      scrambleProgress,
      [i / scrambleText.length, Math.min((i + 3) / scrambleText.length, 1)],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    if (charP >= 1) return char;
    const rIdx = Math.floor(
      random(`scr2-${i}-${frame}`) * scrambleChars.length
    );
    return scrambleChars[rIdx];
  });

  // ── "distribué" fade-up ──
  const supportP = sp(fl, 18, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const supportY = interpolate(supportP, [0, 1], [30, 0]);
  const supportOp = interpolate(supportP, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ── Cursor rain ──
  const cursors = Array.from({ length: 5 }, (_, i) => ({
    baseX: 100 + random(`cur-x${i}`) * 880,
    baseY: -80 - random(`cur-y${i}`) * 200,
    size: 80 + random(`cur-s${i}`) * 40,
    rot: -20 + random(`cur-r${i}`) * 40,
    speed: 3 + random(`cur-sp${i}`) * 4,
    delay: i * 6,
  }));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_DARK,
        overflow: "hidden",
        opacity: enterOp * exitOp,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}
      >
        {/* Z0 — Deep background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost
            t="PROTO"
            f={fl}
            s="g2"
            fs={350}
            x={100}
            y={300}
            r={3}
            c="rgba(0,200,255,0.04)"
            fontFamily={inter}
          />
          <div
            style={{
              position: "absolute",
              left: 200,
              top: 800,
              width: 500,
              height: 500,
              background: `radial-gradient(circle, ${CYAN}12 0%, transparent 60%)`,
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Z1 — Grid + decorative (parallax 0.3x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 89}
                y1={0}
                x2={i * 89}
                y2={1920}
                stroke={TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 89}
                x2={1080}
                y2={i * 89}
                stroke={TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
          </svg>
        </div>

        {/* Z2 — Swoosh + Pentagon + Cursors + Dots (parallax 0.55x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)`,
          }}
        >
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s2d" />

          {/* Red swoosh S-curve */}
          <svg
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            <path
              d="M -50 1600 C 200 1200, 400 800, 540 600 S 900 200, 1130 -50"
              fill="none"
              stroke={RED}
              strokeWidth={14}
              strokeLinecap="round"
              strokeDasharray={swooshLen}
              strokeDashoffset={swooshOff}
              opacity={0.7}
            />
          </svg>

          {/* Consensus pentagon */}
          <svg
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            {/* Pentagon edges */}
            {pentEdges.map(([a, b], i) => {
              const edgeP = sp(fl, 4 + i * 1.5, fps, SPRINGS.snappy);
              return (
                <line
                  key={`pe${i}`}
                  x1={pentNodes[a].x}
                  y1={pentNodes[a].y}
                  x2={pentNodes[b].x}
                  y2={pentNodes[b].y}
                  stroke={CYAN}
                  strokeWidth={2}
                  opacity={0.3 * edgeP}
                />
              );
            })}
            {/* Pentagon nodes with checkmarks */}
            {pentNodes.map((n, i) => {
              const nP = sp(fl, 5 + i * 3, fps, SPRINGS.elastic);
              const checkP = sp(fl, 10 + i * 3, fps, SPRINGS.snappy);
              const nPulse = 1 + Math.sin(fl * 0.06 + i) * 0.06;
              return (
                <g key={`pn${i}`} opacity={nP}>
                  {/* Glow ring */}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={35 * nPulse}
                    fill={CYAN}
                    opacity={0.06}
                  />
                  {/* Node circle */}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={22}
                    fill={BG_DARK}
                    stroke={CYAN}
                    strokeWidth={2.5}
                    opacity={0.8}
                  />
                  {/* Checkmark */}
                  <path
                    d={`M ${n.x - 8} ${n.y} L ${n.x - 2} ${n.y + 6} L ${n.x + 10} ${n.y - 6}`}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeDasharray={30}
                    strokeDashoffset={30 * (1 - checkP)}
                    opacity={checkP}
                  />
                </g>
              );
            })}
          </svg>

          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curP = sp(fl, cur.delay, fps, SPRINGS.gentle);
            const curY =
              cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 20;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return (
              <CursorIcon
                key={`c${i}`}
                x={cur.baseX + noise2D(`cx${i}`, fl * 0.01, 0) * 15}
                y={wrappedY}
                size={cur.size}
                rot={cur.rot + Math.sin(fl * 0.05 + i) * 8}
                opacity={0.15 * curP}
              />
            );
          })}
        </div>

        {/* Z3 — Text (no parallax) — BASSE zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "consensus" typewriter */}
          <div
            style={{
              position: "absolute",
              top: 1300,
              left: 100,
              right: 100,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 48,
                fontWeight: 400,
                color: `${TX_LIGHT}aa`,
                letterSpacing: "0em",
              }}
            >
              {setupVisible}
              {setupCursorOn && (
                <span style={{ color: CYAN, opacity: 0.8 }}>|</span>
              )}
            </span>
          </div>
          {/* "PROTOCOLE" accent */}
          <div
            style={{
              position: "absolute",
              top: 1370,
              left: 100,
              right: 100,
            }}
          >
            <ChromaticAberration intensity={accentChroma}>
              <div
                style={{
                  transform: `scale(${accentScale})`,
                  opacity: accentOp,
                  filter:
                    accentBlur > 0.1
                      ? `blur(${accentBlur}px)`
                      : undefined,
                  transformOrigin: "left center",
                }}
              >
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 120,
                    fontWeight: 900,
                    color: colorFlash2 < 1 ? "#ffffff" : CYAN,
                    textShadow: accentGlow2,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {scrambleResult.join("")}
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* "distribué" support */}
          <div
            style={{
              position: "absolute",
              top: 1520,
              left: 100,
              right: 100,
              transform: `translateY(${supportY}px)`,
              opacity: supportOp,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 52,
                fontWeight: 400,
                color: TX_LIGHT,
                letterSpacing: "0em",
              }}
            >
              distribué
            </span>
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh f={fl} n={5} c={CYAN} sd="bk2" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={CYAN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PAYOFF: "l'application VISIBLE" + palette inversion
// Layout: Circle mask + palette inversion + text MÉDIANE
// Signature: palette inversion, circle mask, HUD overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA ──
  const wX = noise2D("s3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], {
    extrapolateRight: "clamp",
  });
  const openX = interpolate(openP, [0, 1], [0, 0], {
    extrapolateRight: "clamp",
  });
  const openY = interpolate(openP, [0, 1], [80, 0], {
    extrapolateRight: "clamp",
    easing: eOut,
  });
  const openRot = interpolate(openP, [0, 1], [0, 0], {
    extrapolateRight: "clamp",
  });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], {
    extrapolateRight: "clamp",
  });

  // Last scene — no dramatic exit, just gentle fade per ITER-OH3
  const eP = interpolate(frame, [END - 6, END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: eAccel,
  });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  const camX = wX + fl * 0.3 + openX;
  const camY = wY + fl * 0.15 + openY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Crossfade
  const enterOp = interpolate(frame, [START, START + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Last scene: exitOp clamps at 0.15 (ITER-OH3)
  const exitOp = Math.max(
    interpolate(frame, [END - 6, END], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    0.15
  );

  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Palette inversion ──
  const INV_START = 10;
  const INV_DUR = 12;
  const bgColor = interpolateColors(
    fl,
    [INV_START, INV_START + INV_DUR],
    [BG_DARK, BG_LIGHT]
  );
  const txtColor = interpolateColors(
    fl,
    [INV_START, INV_START + INV_DUR],
    [TX_LIGHT, TX_DARK]
  );
  const subTxtColor = interpolateColors(
    fl,
    [INV_START, INV_START + INV_DUR],
    [`${TX_LIGHT}aa`, `${TX_DARK}aa`]
  );

  // ── Circle mask expand ──
  const maskP = sp(fl, INV_START, fps, SPRINGS.elastic);
  const maskRadius = interpolate(maskP, [0, 1], [0, 55]);

  // ── App icons inside mask (3 rounded squares) ──
  const appIcons = [
    { x: 440, y: 760, color: CYAN, delay: INV_START + 4, label: "₿" },
    { x: 540, y: 880, color: AMBER, delay: INV_START + 8, label: "◈" },
    { x: 640, y: 770, color: RED, delay: INV_START + 12, label: "◆" },
  ];

  // ── "l'application" setup ──
  const setupP3 = sp(fl, 6, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp3 = interpolate(setupP3, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });
  const setupY3 = interpolate(setupP3, [0, 1], [20, 0]);

  // ── "VISIBLE" accent with KineticLine-style ──
  const accentP3 = sp(fl, 16, fps, {
    stiffness: 220,
    damping: 13,
    mass: 1.1,
  });
  const accentScale3 = interpolate(accentP3, [0, 1], [2.0, 1]);
  const accentOp3 = interpolate(accentP3, [0, 0.06], [0, 1], {
    extrapolateRight: "clamp",
  });
  const accentBlur3 = interpolate(
    accentP3,
    [0, 0.06, 0.3, 1],
    [10, 4, 0, 0],
    { extrapolateRight: "clamp" }
  );
  const accentChroma3 = interpolate(
    accentP3,
    [0, 0.12, 0.4, 1],
    [0.5, 0.2, 0, 0],
    { extrapolateRight: "clamp" }
  );

  const isLight = fl >= INV_START + INV_DUR;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        overflow: "hidden",
        opacity: enterOp * exitOp,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
          filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
          transformOrigin: "540px 960px",
        }}
      >
        {/* Z0 — Deep background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`,
            filter: "blur(4px)",
          }}
        >
          <Ghost
            t="APP"
            f={fl}
            s="g3"
            fs={400}
            x={-40}
            y={250}
            r={-3}
            c={isLight ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.04)"}
            fontFamily={inter}
          />
        </div>

        {/* Z1 — Grid (parallax 0.3x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`,
            filter: "blur(1.5px)",
          }}
        >
          <svg
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={i * 89}
                y1={0}
                x2={i * 89}
                y2={1920}
                stroke={isLight ? TX_DARK : TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0}
                y1={i * 89}
                x2={1080}
                y2={i * 89}
                stroke={isLight ? TX_DARK : TX_LIGHT}
                strokeWidth={0.5}
                opacity={0.04}
              />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask + app icons + Dots (parallax 0.55x) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)`,
          }}
        >
          <Dots
            f={fl}
            n={18}
            c={isLight ? TX_DARK : TX_LIGHT}
            sp={0.3}
            sd="s3d"
          />

          {/* Circle mask portal */}
          <div
            style={{
              position: "absolute",
              left: 540 - 297,
              top: 750,
              width: 594,
              height: 594,
              borderRadius: "50%",
              overflow: "hidden",
              backgroundColor: isLight ? BG_DARK : BG_LIGHT,
              transform: `scale(${maskRadius / 55})`,
              transformOrigin: "center center",
            }}
          >
            {/* App icons inside */}
            {appIcons.map((icon, i) => {
              const iconP = sp(fl, icon.delay, fps, SPRINGS.snappy);
              const iconScale = interpolate(iconP, [0, 1], [0, 1]);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: icon.x - 540 + 297 - 35,
                    top: icon.y - 750 - 35,
                    width: 70,
                    height: 70,
                    borderRadius: 16,
                    backgroundColor: icon.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${iconScale})`,
                    boxShadow: `0 4px 20px ${icon.color}40`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 32,
                      color: "#ffffff",
                      fontWeight: 900,
                    }}
                  >
                    {icon.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Z3 — Text (no parallax) — MÉDIANE zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "l'application" */}
          <div
            style={{
              position: "absolute",
              top: 920,
              left: 100,
              right: 100,
              textAlign: "center",
              transform: `translateY(${setupY3}px)`,
              opacity: setupOp3,
            }}
          >
            <span
              style={{
                fontFamily: inter,
                fontSize: 48,
                fontWeight: 400,
                color: subTxtColor,
                letterSpacing: "0em",
              }}
            >
              l'application
            </span>
          </div>
          {/* "VISIBLE" accent */}
          <div
            style={{
              position: "absolute",
              top: 980,
              left: 100,
              right: 100,
              textAlign: "center",
            }}
          >
            <ChromaticAberration intensity={accentChroma3}>
              <div
                style={{
                  transform: `scale(${accentScale3})`,
                  opacity: accentOp3,
                  filter:
                    accentBlur3 > 0.1
                      ? `blur(${accentBlur3}px)`
                      : undefined,
                  transformOrigin: "center center",
                }}
              >
                <span
                  style={{
                    fontFamily: inter,
                    fontSize: 130,
                    fontWeight: 900,
                    color: txtColor,
                    textShadow: isLight
                      ? `0 0 60px ${RED}40, 0 0 120px ${RED}20`
                      : `0 0 60px ${TX_LIGHT}40, 0 0 120px ${TX_LIGHT}20`,
                    letterSpacing: "-0.02em",
                    textTransform: "lowercase" as const,
                  }}
                >
                  visible
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`,
            filter: "blur(3px)",
          }}
        >
          <Bokeh
            f={fl}
            n={5}
            c={isLight ? AMBER : TX_LIGHT}
            sd="bk3"
          />
        </div>
      </div>

      <HudLayer frame={fl} light={isLight} />
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={isLight ? 0.3 : 0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const OutreachHudIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Parent bg syncs with S3 palette inversion (ITER-OH4)
  const INV_GLOBAL = 94 + 10; // S3 START + INV_START
  const mainBg =
    frame >= INV_GLOBAL
      ? interpolateColors(
          frame,
          [INV_GLOBAL, INV_GLOBAL + 12],
          [BG_DARK, BG_LIGHT]
        )
      : BG_DARK;

  return (
    <AbsoluteFill style={{ backgroundColor: mainBg }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
