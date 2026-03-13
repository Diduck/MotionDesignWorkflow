/**
 * IterOH5Pricing — "Your pricing is broken."
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ALL ITER FIXES APPLIED:
 *  - ITER-OH4: Scene 1 enterOp = 1 (visible from f0!)
 *  - ITER-OH4: Parent bg syncs with S3 palette inversion
 *  - ITER-OH3: Camera open scale 1.12, blur 3px
 *  - ITER-OH3: Last scene NO exitOp (stays visible to end)
 *  - ITER-OH2: interpolateColors text sync
 *  - ITER-OH2: Varied choreo — S1=HUD+typewriter, S2=swoosh+mask, S3=cursors+inversion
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

const useCam = (f: number, sx: string, sy: string, sr: string) => ({
  wX: noise2D(sx, f * 0.012, 0) * 10,
  wY: noise2D(sy, f * 0.01, 0.5) * 7,
  wR: noise2D(sr, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});

const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;
const pxS = (z: number, c: { wX: number; wY: number }) => ({
  transform: `translate(${c.wX * PX[z]}px, ${c.wY * PX[z]}px)`,
});

// ─── HUD OVERLAY ────────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean; intensified?: boolean }> = ({
  frame, light = false, intensified = false,
}) => {
  const base = light ? 0.08 : intensified ? 0.22 : 0.15;
  const pulse = base + Math.sin(frame * 0.06) * 0.03;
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
        0xPR05 RATE::CHECK
      </div>
      {/* Progress bar left edge */}
      {intensified && (
        <div style={{ position: "absolute", left: 30, top: 200, bottom: 200, width: 2, backgroundColor: c, opacity: 0.4 }}>
          <div style={{ position: "absolute", top: `${100 - (frame / 48) * 100}%`, width: 8, height: 8, borderRadius: "50%", backgroundColor: RED, left: -3 }} />
        </div>
      )}
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", right: 40, bottom: 40, filter: ds }}>
        <path d="M80 115 L115 115 L115 80" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", left: 40, bottom: 40, filter: ds }}>
        <path d="M5 80 L5 115 L40 115" fill="none" stroke={c} strokeWidth={3} />
      </svg>
    </div>
  );
};

const CursorArrow: React.FC<{ size: number; rotation: number; opacity?: number; color?: string }> = ({
  size, rotation, opacity = 1, color = "white",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ transform: `rotate(${rotation}deg)`, opacity, filter: "drop-shadow(0 0 3px rgba(85,85,85,0.3))" }}>
    <path d="M5 3l14 9-6 2-4 7-1-8-6-2z" />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: HUD surveillance + typewriter "pricing is broken" HAUTE
//  ITER-OH4: enterOp = 1 (NO crossfade from black)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 48;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  // ITER-OH4: first scene enterOp = 1 (no fade from black!)
  const enterOp = 1;
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ITER-OH3: camera open scale 1.12, blur 3
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  const exitP = interpolate(fl, [42, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCam(frame, "c5aX", "c5aY", "c5aR");

  // Chromatic on "broken"
  const chromaI = interpolate(fl, [14, 18, 22], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost + bokeh (visible from f0!) */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="$$$" f={fl} s="gh5a" fs={400} x={-40} y={180} c="rgba(244,240,234,0.06)" fontFamily={inter} />
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 100 + i * 260,
              top: 250 + i * 300,
              width: 140 + i * 20,
              height: 140 + i * 20,
              borderRadius: "50%",
              backgroundColor: AMBER,
              opacity: 0.08 + Math.sin(fl * 0.08 + i * 1.5) * 0.03,
              filter: "blur(45px)",
            }}
          />
        ))}
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <Dots f={fl} n={12} c="rgba(244,240,234,0.08)" sd="dt5a" />
      </div>

      {/* Z2 — empty (no cursors/swoosh/bubbles — variety!) */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }} />

      {/* Z3 — text HAUTE (y=450-750) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center" }}>
          <SplitReveal text="your pricing" delay={0} fontSize={60} fontWeight={400} fontFamily={inter} color="#a0a0a0" springConfig={SPRINGS.snappy} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <div style={{ display: "inline-block" }}>
              <CharStagger text="is broken." delay={8} fontSize={160} fontWeight={900} fontFamily={inter} color={RED} from="bottom" springConfig={SPRINGS.slam} style={{ letterSpacing: "-0.02em" }} />
            </div>
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center" }}>
          <Typewriter text="and everyone knows it but you." delay={22} speed={1.1} fontSize={26} fontWeight={400} fontFamily={jetbrains} color={HUD_GRAY} style={{ textAlign: "center" }} />
        </div>
      </div>

      {/* Z4 — HUD intensified (surveillance theme) + scan lines */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} intensified />
        <Bokeh f={fl} n={4} c={CYAN} sd="bk5a" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — BUILD: Swoosh + circle mask pricing comparison (f44–96)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2Build: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 44;
  const END = 96;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(fl, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Camera: lateral slide
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-35, 0]);

  const pushIn = interpolate(fl, [0, dur], [1, 1.03], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  const exitP2 = interpolate(fl, [dur - 6, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1) });
  const exitBlur = interpolate(exitP2, [0, 1], [0, 6]);

  const cam = useCam(frame, "c5bX", "c5bY", "c5bR");

  // Red swoosh
  const swooshP = interpolate(fl, [4, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const swooshLen = 850;

  // Circle mask with pricing cards
  const circleP = sp(fl, 10, FPS, SPRINGS.elastic);
  const circleDiam = interpolate(circleP, [0, 1], [0, 500]);

  // Chromatic
  const chromaI = interpolate(fl, [16, 20, 24], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pricingCards = [
    { label: "$15/hr", sub: "commodity", color: HUD_GRAY },
    { label: "$150/hr", sub: "specialist", color: RED },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${pushIn * cam.wZ}) translate(${cam.wX + openX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="VALUE" f={fl} s="gh5b" fs={400} x={-50} y={280} c="rgba(244,240,234,0.04)" fontFamily={inter} />
      </div>

      {/* Z1 — swoosh + dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <svg width={900} height={1400} viewBox="0 0 900 1400" style={{ position: "absolute", left: 90, top: 150 }}>
          <path
            d="M100 1300 C300 1000, 600 800, 400 500 C200 300, 500 100, 800 50"
            fill="none"
            stroke={RED}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={swooshLen}
            strokeDashoffset={swooshLen * swooshP}
            style={{ filter: "drop-shadow(0 0 4px rgba(224,68,40,0.4))" }}
          />
        </svg>
        <Dots f={fl} n={8} c="rgba(244,240,234,0.08)" sd="dt5b" />
      </div>

      {/* Z2 — circle mask pricing comparison */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }}>
        <div
          style={{
            position: "absolute",
            left: 540 - circleDiam / 2,
            top: 680 - circleDiam / 2,
            width: circleDiam,
            height: circleDiam,
            borderRadius: "50%",
            overflow: "hidden",
            backgroundColor: "rgba(244,240,234,0.92)",
            boxShadow: "0 0 40px rgba(0,0,0,0.3)",
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: circleDiam * 0.75, display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
            {pricingCards.map((card, i) => {
              const cP = sp(fl, 14 + i * 8, FPS, SPRINGS.snappy);
              return (
                <div key={i} style={{ backgroundColor: "#ffffff", borderRadius: 14, padding: "16px 28px", width: "90%", opacity: interpolate(cP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(cP, [0, 1], [0.3, 1])})`, transformOrigin: "center bottom", boxShadow: "0 4px 16px rgba(0,0,0,0.12)", borderLeft: `4px solid ${card.color}` }}>
                  <span style={{ fontFamily: inter, fontWeight: 900, fontSize: 32, color: card.color, letterSpacing: "-0.01em" }}>{card.label}</span>
                  <span style={{ fontFamily: inter, fontWeight: 400, fontSize: 18, color: HUD_GRAY, marginLeft: 12 }}>{card.sub}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Z3 — text BASSE (y=1300-1580) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center" }}>
          <ChromaticAberration intensity={chromaI}>
            <TextScramble text="nobody pays" delay={16} duration={14} fontSize={130} fontWeight={900} fontFamily={inter} color={TX_LIGHT} style={{ letterSpacing: "-0.02em", textAlign: "center" }} />
          </ChromaticAberration>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center" }}>
          <KineticLine
            words={[{ text: "because you're", speed: 0.8, color: "#a0a0a0" }, { text: "cheap.", speed: 1.2, color: RED, bold: true }]}
            delay={24}
            fontSize={80}
            fontFamily={inter}
            baseColor="#a0a0a0"
            direction="right"
            style={{ letterSpacing: "-0.02em" }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1580, textAlign: "center" }}>
          <Typewriter text="cheap signals low quality. always." delay={34} speed={1.2} fontSize={24} fontWeight={400} fontFamily={jetbrains} color={HUD_GRAY} style={{ textAlign: "center" }} />
        </div>
      </div>

      {/* Z4 — HUD + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} />
        <Bokeh f={fl} n={4} c={CYAN} sd="bk5b" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — PAYOFF: Cursor rain + palette inversion + CTA MÉDIANE (f92–144)
//  ITER-OH4: NO exitOp (last scene stays visible), parent bg synced
// ═════════════════════════════════════════════════════════════════════════════
const Scene3Payoff: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 92;
  const END = 144;
  const fl = frame - START;
  const dur = END - START;
  if (fl < 0 || fl > dur + 8) return null;

  const enterOp = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // ITER-OH4: NO exitOp — last scene stays visible to end
  const exitOp = 1;

  // Palette inversion
  const invP = interpolate(fl, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgColor = interpolateColors(invP, [0, 1], [BG_DARK, BG_LIGHT]);
  const textColor = interpolateColors(invP, [0, 1], [TX_LIGHT, TX_DARK]);

  // Camera: drop-in
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-40, 0]);

  const cam = useCam(frame, "c5cX", "c5cY", "c5cR");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: enterOp * exitOp,
        filter: `blur(${openBlur}px)`,
        transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY + openY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — ghost */}
      <div style={{ position: "absolute", inset: 0, ...pxS(0, cam) }}>
        <Ghost t="WORTH" f={fl} s="gh5c" fs={360} x={-50} y={280} c={invP > 0.5 ? "rgba(26,26,26,0.04)" : "rgba(244,240,234,0.04)"} fontFamily={inter} />
      </div>

      {/* Z1 — dots */}
      <div style={{ position: "absolute", inset: 0, ...pxS(1, cam) }}>
        <Dots f={fl} n={8} c={invP > 0.5 ? "rgba(26,26,26,0.08)" : "rgba(244,240,234,0.08)"} sd="dt5c" />
      </div>

      {/* Z2 — cursor rain (in S3 this time — variety!) + mini chat bubbles */}
      <div style={{ position: "absolute", inset: 0, ...pxS(2, cam) }}>
        {/* 5 cursors drifting */}
        {[0, 1, 2, 3, 4].map((i) => {
          const cP = sp(fl, 6 + i * 5, FPS, SPRINGS.gentle);
          const cx = 150 + i * 180;
          const cy = 300 + i * 60 + fl * 1.5;
          const sz = 80 + i * 8;
          const op = interpolate(cP, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ position: "absolute", left: cx, top: cy, opacity: op }}>
              <CursorArrow size={sz} rotation={-15 + i * 8} color={invP > 0.5 ? TX_DARK : "white"} />
            </div>
          );
        })}
        {/* Mini chat bubble accent */}
        {(() => {
          const bP = sp(fl, 20, FPS, SPRINGS.snappy);
          return (
            <div style={{
              position: "absolute", left: 580, top: 400,
              backgroundColor: CYAN, borderRadius: 14, padding: "10px 20px",
              transform: `scaleY(${interpolate(bP, [0, 1], [0, 1])})`,
              transformOrigin: "center bottom",
              opacity: interpolate(bP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
              boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
            }}>
              <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 22, color: "#fff", whiteSpace: "nowrap" }}>Worth every penny.</span>
            </div>
          );
        })()}
      </div>

      {/* Z3 — text MÉDIANE (y=850-1050) — color synced */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center" }}>
          <div style={{ display: "inline-block" }}>
            <CharStagger text="CHARGE MORE." delay={14} fontSize={155} fontWeight={900} fontFamily={inter} color={textColor} from="bottom" springConfig={SPRINGS.slam} style={{ letterSpacing: "-0.02em" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center" }}>
          <SplitReveal text="price is a signal, not a number." delay={24} fontSize={40} fontWeight={400} fontFamily={inter} color={HUD_GRAY} springConfig={SPRINGS.snappy} />
        </div>
      </div>

      {/* Z4 — HUD + bokeh */}
      <div style={{ position: "absolute", inset: 0, ...pxS(4, cam) }}>
        <HudLayer frame={fl} light={invP > 0.5} />
        <Bokeh f={fl} n={3} c={invP > 0.5 ? TX_DARK : CYAN} sd="bk5c" />
      </div>
    </AbsoluteFill>
  );
};

// ─── RATE COUNTER THREAD ────────────────────────────────────────────────────
const RateCounter: React.FC<{ frame: number }> = ({ frame }) => {
  let rate: number;
  if (frame < 48) {
    rate = 15;
  } else if (frame < 96) {
    rate = 15;
  } else {
    rate = Math.round(interpolate(frame, [96, 136], [15, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }

  // Color adapts: light for dark bg, dark for light bg (S3 after inversion)
  const color = frame < 96
    ? TX_LIGHT
    : interpolateColors(
        interpolate(frame, [100, 112], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        [0, 1],
        [TX_LIGHT, TX_DARK],
      );

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", zIndex: 15, pointerEvents: "none" }}>
      <span style={{ fontFamily: jetbrains, fontWeight: 400, fontSize: 28, color, letterSpacing: "0.05em" }}>
        RATE: ${rate}/hr
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN — ITER-OH4: parent bg syncs with S3 palette inversion
// ═════════════════════════════════════════════════════════════════════════════
export const IterOH5Pricing: React.FC = () => {
  const frame = useCurrentFrame();

  // ITER-OH4: parent bg syncs with S3 palette inversion (S3 starts f92, inv at f96)
  const mainBg = frame >= 96
    ? interpolateColors(
        interpolate(frame, [96, 108], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        [0, 1],
        [BG_DARK, BG_LIGHT],
      )
    : BG_DARK;

  // LightLeak
  const llSlam = interpolate(frame, [8, 14, 20], [0, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llInvert = interpolate(frame, [96, 104, 112], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ScanLineFlash: S1 + S2
  const scanP = interpolate(frame, [0, 6, 88, 96], [0, 0.35, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: mainBg, overflow: "hidden" }}>
      <Scene1Hook frame={frame} />
      <Scene2Build frame={frame} />
      <Scene3Payoff frame={frame} />
      <RateCounter frame={frame} />
      <LightLeak progress={Math.max(llSlam, llInvert)} color={TX_LIGHT} />
      <ScanLineFlash progress={scanP} />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,10,15,0.6)" />
    </AbsoluteFill>
  );
};
