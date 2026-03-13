/**
 * IterOH4GhostClients — "Clients ghost you for a reason."
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER-OH3 FIXES:
 *  - Hook f0: camera open max scale 1.12, blur 3px, ghost+bokeh visible at 40%
 *  - Last frame: exitOp clamped at 0.15 (not 0)
 *  - Text zones varied: S1=MÉDIANE, S2=BASSE, S3=HAUTE
 *  - Choreo: S1=chatBubbles, S2=cursors+slam, S3=swoosh+inversion (all different from iter1-3)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  interpolateColors,
  Easing,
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
import {
  CharStagger,
  TextScramble,
  SplitReveal,
  Typewriter,
  KineticLine,
  sp,
  SPRINGS,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });
const { fontFamily: jetbrains } = loadJetBrains("normal", { weights: ["400"], subsets: ["latin"] });

const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const HUD_GRAY = "#555555";
const FPS = 24;

const useCam = (frame: number, sx: string, sy: string, sr: string) => ({
  wX: noise2D(sx, frame * 0.012, 0) * 10,
  wY: noise2D(sy, frame * 0.01, 0.5) * 7,
  wR: noise2D(sr, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;
const pxS = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * PX[z]}px, ${cam.wY * PX[z]}px)`,
});

// ─── HUD OVERLAY ────────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean }> = ({ frame, light = false }) => {
  const pulse = (light ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const c = light ? "#999999" : HUD_GRAY;
  const ds = "drop-shadow(0 0 3px rgba(85,85,85,0.3))";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", left: 40, top: 40, filter: ds }}>
        <path d="M5 40 L5 5 L40 5" fill="none" stroke={c} strokeWidth={3} />
        <path d="M80 5 L115 5 L115 40" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={80} height={160} viewBox="0 0 80 160" style={{ position: "absolute", right: 60, top: 60, filter: ds }}>
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={0} y1={i * 20} x2={80} y2={i * 20 + 10} stroke={c} strokeWidth={1.5} opacity={0.6} />
        ))}
      </svg>
      <div style={{ position: "absolute", right: 20, top: 300, writingMode: "vertical-rl" as const, fontFamily: jetbrains, fontSize: 11, color: c, letterSpacing: "0.15em", opacity: 0.6 }}>
        0xGH04 CLIENT::GHOST
      </div>
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", right: 40, bottom: 40, filter: ds }}>
        <path d="M80 115 L115 115 L115 80" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", left: 40, bottom: 40, filter: ds }}>
        <path d="M5 80 L5 115 L40 115" fill="none" stroke={c} strokeWidth={3} />
      </svg>
    </div>
  );
};

const CursorArrow: React.FC<{ size: number; rotation: number; opacity?: number }> = ({ size, rotation, opacity = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="white" style={{ transform: `rotate(${rotation}deg)`, opacity, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}>
    <path d="M5 3l14 9-6 2-4 7-1-8-6-2z" />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: Chat bubbles as opening + "ghosted." MÉDIANE (f0–48)
//  ITER-OH3: camera open scale 1.12, blur 3, ghost at 40% from f0
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ITER-OH3: reduced camera open — scale 1.12→1, blur 3→0
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const exitP = interpolate(fl, [42, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCam(frame, "c4aX", "c4aY", "c4aR");

  // Chromatic on "ghosted."
  const chromaI = interpolate(fl, [20, 24, 28], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Chat bubbles
  const bubbles = [
    { text: "Hey, loved your work!", color: CYAN, delay: 2, y: 300 },
    { text: "Can you send a quote?", color: "#4488cc", delay: 8, y: 410 },
    { text: "...", color: HUD_GRAY, delay: 16, y: 520 },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost "SEEN" visible at 40% from f0 (ITER-OH3) */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="SEEN" f={fl} s="gh4a" fs={380} x={-60} y={200} c="rgba(244,240,234,0.06)" fontFamily={inter} />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 180 + i * 320,
              top: 350 + i * 220,
              width: 120 + i * 35,
              height: 120 + i * 35,
              borderRadius: "50%",
              backgroundColor: AMBER,
              opacity: 0.07 + Math.sin(fl * 0.08 + i * 2) * 0.02,
              filter: "blur(45px)",
            }}
          />
        ))}
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(244,240,234,0.08)" sd="dt4a" />
      </div>

      {/* Z2 — chat bubbles (signature element in S1 this time!) */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }}>
        {bubbles.map((b, i) => {
          const bP = sp(fl, b.delay, FPS, SPRINGS.snappy);
          const bScaleY = interpolate(bP, [0, 1], [0, 1]);
          const bOp = interpolate(bP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i === 2 ? 400 : 140 + i * 40,
                top: b.y,
                backgroundColor: b.color,
                borderRadius: 18,
                padding: b.text === "..." ? "16px 40px" : "14px 26px",
                transform: `scaleY(${bScaleY})`,
                transformOrigin: "center bottom",
                opacity: bOp,
                boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
              }}
            >
              <span style={{ fontFamily: inter, fontWeight: 700, fontSize: b.text === "..." ? 36 : 26, color: "#ffffff", whiteSpace: "nowrap" }}>
                {b.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Z3 — text MÉDIANE (y=900-1100) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <TextScramble
              text="ghosted."
              delay={20}
              duration={14}
              fontSize={160}
              fontWeight={900}
              fontFamily={inter}
              color={RED}
              style={{ letterSpacing: "-0.02em", textAlign: "center" }}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1080, textAlign: "center" }}>
          <SplitReveal
            text="again."
            delay={26}
            fontSize={140}
            fontWeight={900}
            fontFamily={inter}
            color={TX_LIGHT}
            springConfig={SPRINGS.snappy}
          />
        </div>
      </div>

      {/* Z4 — HUD + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={3} c={AMBER} sd="bk4a" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — BUILD: Cursor rain + "is forgettable." BASSE (f44–96)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Build: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Camera: drop-in from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-50, 0]);

  // Push-in 1.0→1.03
  const pushIn = interpolate(fl, [0, dur], [1, 1.03], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  const exitP2 = interpolate(fl, [dur - 6, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP2, [0, 1], [0, 6]);

  const cam = useCam(frame, "c4bX", "c4bY", "c4bR");

  // Chromatic on "forgettable"
  const chromaI = interpolate(fl, [12, 16, 20], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${pushIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY + openY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="WHY?" f={fl} s="gh4b" fs={420} x={-30} y={250} c="rgba(244,240,234,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(244,240,234,0.08)" sd="dt4b" />
      </div>

      {/* Z2 — 6 cursor arrows drifting down */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const cP = sp(fl, 2 + i * 4, FPS, SPRINGS.gentle);
          const cx = 120 + i * 150;
          const cy = 250 + i * 70 + fl * 1.8;
          const rot = -20 + i * 8;
          const sz = 80 + i * 6;
          const op = interpolate(cP, [0, 0.3], [0, 0.55], { extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ position: "absolute", left: cx, top: cy, opacity: op, transform: `scale(${interpolate(cP, [0, 1], [0.4, 1])})` }}>
              <CursorArrow size={sz} rotation={rot} />
            </div>
          );
        })}
      </div>

      {/* Z3 — text BASSE (y=1300-1560) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center" }}>
          <SplitReveal text="your pitch" delay={6} fontSize={60} fontWeight={400} fontFamily={inter} color="#a0a0a0" springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <KineticLine
              words={[
                { text: "is", speed: 0.8, color: TX_LIGHT },
                { text: "forgettable.", speed: 1.2, color: TX_LIGHT, bold: true },
              ]}
              delay={12}
              fontSize={120}
              fontFamily={inter}
              baseColor={TX_LIGHT}
              style={{ letterSpacing: "-0.02em" }}
            />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center" }}>
          <Typewriter text="same template. same words. same result." delay={22} speed={1.2} fontSize={24} fontWeight={400} fontFamily={jetbrains} color={HUD_GRAY} style={{ textAlign: "center" }} />
        </div>
      </div>

      {/* Z4 — HUD + cyan bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={4} c={CYAN} sd="bk4b" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — PAYOFF: Palette inversion + swoosh + "STAND OUT." HAUTE (f92–144)
//  ITER-OH3: last frame exitOp clamped at 0.15
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Payoff: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // ITER-OH3: last scene exitOp clamped at 0.15
  const rawExitOp = interpolate(fl, [dur - 8, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(rawExitOp, 0.15);

  // Palette inversion dark→light over 12f starting fl=4
  const invP = interpolate(fl, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgColor = interpolateColors(invP, [0, 1], [BG_DARK, BG_LIGHT]);
  const textColor = interpolateColors(invP, [0, 1], [TX_LIGHT, TX_DARK]);

  // Camera: lateral slide
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-35, 0]);

  const cam = useCam(frame, "c4cX", "c4cY", "c4cR");

  // Red swoosh: starts fl=8
  const swooshP = interpolate(fl, [8, 26], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const swooshLen = 850;

  // Circle mask for proof at bottom
  const circleP = sp(fl, 14, FPS, SPRINGS.elastic);
  const circleDiam = interpolate(circleP, [0, 1], [0, 400]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur}px)`,
        transform: `scale(${cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="STAND" f={fl} s="gh4c" fs={360} x={-50} y={300} c={invP > 0.5 ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.04)"} fontFamily={inter} />
      </div>

      {/* Z1 — swoosh + dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <svg width={900} height={1400} viewBox="0 0 900 1400" style={{ position: "absolute", left: 90, top: 150 }}>
          <path
            d="M150 1300 C350 1000, 200 700, 600 500 C400 300, 700 100, 800 50"
            fill="none"
            stroke={RED}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={swooshLen}
            strokeDashoffset={swooshLen * swooshP}
            style={{ filter: "drop-shadow(0 0 4px rgba(224,68,40,0.4))" }}
          />
        </svg>
        <Dots f={fl} n={8} c={invP > 0.5 ? "rgba(26,26,26,0.08)" : "rgba(244,240,234,0.08)"} sd="dt4c" />
      </div>

      {/* Z2 — circle mask proof mockup at bottom */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - circleDiam / 2,
            top: 1100 - circleDiam / 2,
            width: circleDiam,
            height: circleDiam,
            borderRadius: "50%",
            overflow: "hidden",
            backgroundColor: invP > 0.5 ? "rgba(26,26,26,0.9)" : "rgba(244,240,234,0.9)",
            boxShadow: "0 0 30px rgba(0,0,0,0.2)",
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: circleDiam * 0.7, display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            {["UNIQUE PITCH", "REAL VALUE", "ZERO FLUFF"].map((label, i) => {
              const lP = sp(fl, 18 + i * 6, FPS, SPRINGS.snappy);
              return (
                <div key={i} style={{ backgroundColor: invP > 0.5 ? "#ffffff" : TX_LIGHT, borderRadius: 10, padding: "10px 20px", width: "85%", opacity: interpolate(lP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(lP, [0, 1], [0.3, 1])})`, transformOrigin: "center bottom", boxShadow: "0 3px 12px rgba(0,0,0,0.12)" }}>
                  <span style={{ fontFamily: inter, fontWeight: 900, fontSize: 20, color: TX_DARK, letterSpacing: "-0.01em" }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Z3 — text HAUTE (y=450-640) — color synced with bg */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center" }}>
          <div style={{ display: "inline-block" }}>
            <CharStagger text="STAND OUT." delay={16} fontSize={170} fontWeight={900} fontFamily={inter} color={textColor} from="bottom" springConfig={SPRINGS.slam} style={{ letterSpacing: "-0.02em" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
          <SplitReveal text="or keep getting ghosted." delay={26} fontSize={42} fontWeight={400} fontFamily={inter} color={HUD_GRAY} springConfig={SPRINGS.snappy} />
        </div>
      </div>

      {/* Z4 — HUD + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} light={invP > 0.5} />
        <Bokeh f={fl} n={3} c={invP > 0.5 ? TX_DARK : CYAN} sd="bk4c" />
      </div>
    </AbsoluteFill>
  );
};

// ─── READ COUNTER THREAD ────────────────────────────────────────────────────
const ReadCounter: React.FC<{ frame: number }> = ({ frame }) => {
  let reads: number;
  if (frame < 48) {
    reads = Math.round(interpolate(frame, [4, 40], [0, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  } else if (frame < 96) {
    reads = Math.round(interpolate(frame, [48, 88], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  } else {
    reads = Math.round(interpolate(frame, [96, 136], [12, 50], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }

  const color = frame < 44 ? TX_LIGHT : frame < 96 ? TX_LIGHT : interpolateColors(interpolate(frame, [96, 108], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), [0, 1], [TX_LIGHT, TX_DARK]);

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", zIndex: 15, pointerEvents: "none" }}>
      <span style={{ fontFamily: jetbrains, fontWeight: 400, fontSize: 28, color, letterSpacing: "0.05em" }}>
        READ: {reads}/50
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const IterOH4GhostClients: React.FC = () => {
  const frame = useCurrentFrame();

  const llSlam = interpolate(frame, [20, 26, 32], [0, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llInvert = interpolate(frame, [96, 104, 112], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scanP = interpolate(frame, [48, 54, 88, 96], [0, 0.35, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden" }}>
      <Scene1Hook frame={frame} />
      <Scene2Build frame={frame} />
      <Scene3Payoff frame={frame} />
      <ReadCounter frame={frame} />
      <LightLeak progress={Math.max(llSlam, llInvert)} color={TX_LIGHT} />
      <ScanLineFlash progress={scanP} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,10,15,0.6)" />
    </AbsoluteFill>
  );
};
