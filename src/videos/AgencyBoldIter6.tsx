/**
 * AgencyBoldIter6 — Water & Hydration (agency-bold template)
 * Iteration 6/10 — SAFE ZONE 10% enforced
 * Transcription: "L'eau représente soixante pourcent de ton corps.
 *   Mais tu n'en bois jamais assez. C'est le nutriment le plus négligé."
 *
 * SAFE ZONE ENFORCED:
 *   left ≥ 120px, right ≥ 120px (10% of 1080)
 *   top ≥ 200px, bottom ≤ 1720px (10% of 1920)
 *
 * Layouts:
 *   S1: hero-center-float + text-overlay (camera: zoom-out)
 *   S2: hero-left + text-right (camera: swing-right)
 *   S3: hero-top + text-below (camera: drop-top)
 *
 * ALL iter1-5 fixes applied + safe zones
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, CounterRoll, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: oswald } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";
const FPS = 24;

// ─── SAFE ZONE (10% margins) ────────────────────────────────────────────────
const SL = 120;   // safe left
const SR = 120;   // safe right  → max x for right-edge = 1080 - 120 = 960
const ST = 200;   // safe top
const SB = 1720;  // safe bottom (1920 - 200)
const SW = 1080 - SL - SR; // safe width = 840

// ─── 3D TEXT EXTRUSION ──────────────────────────────────────────────────────
const extrudeText = (color = "rgba(0,0,0,0.25)", steps = 8): string =>
  Array.from({ length: steps }, (_, i) => `${(i + 1) * 2}px ${(i + 1) * 2}px 0 ${color}`).join(", ");
const EXTRUDE_DARK = extrudeText("rgba(0,0,0,0.3)", 8);
const EXTRUDE_LIGHT = extrudeText("rgba(0,0,0,0.15)", 6);

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const PF = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px)`,
});
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) =>
  `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px) ${extra}`;

const Grid: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 40)
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={opacity} />);
  for (let y = 0; y <= 1920; y += 40)
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={WHITE} strokeWidth={0.5} opacity={opacity} />);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};

const ArcDecorator: React.FC<{
  frame: number; delay: number; cx: number; cy: number; r: number; color?: string;
}> = ({ frame, delay, cx, cy, r, color = ACCENT }) => {
  const p = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const circ = 2 * Math.PI * r;
  const arcLen = circ * 0.75;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r}
        fill="none" stroke={color} strokeWidth={2} opacity={0.4}
        strokeDasharray={`${arcLen} ${circ}`}
        strokeDashoffset={arcLen * (1 - p)}
        strokeLinecap="round"
        transform={`rotate(-135, ${r + 10}, ${r + 10})`} />
    </svg>
  );
};

const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 48, right: 48,
    width: 64, height: 64, background: ACCENT, borderRadius: 6,
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 15,
  }}>
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 24, color: NAVY }}>H2O</span>
  </div>
);

const AnimatedImage: React.FC<{
  src: string; width: number; height: number; style?: React.CSSProperties;
}> = ({ src, width, height, style }) => {
  const [hasError, setHasError] = React.useState(false);
  if (hasError) {
    return <div style={{ width, height, background: `linear-gradient(135deg, ${NAVY}80, ${BLUE}40)`, borderRadius: 16, border: `2px solid ${ACCENT}30`, ...style }} />;
  }
  return <Img src={staticFile(src)} width={width} height={height} style={{ objectFit: "contain", ...style }} onError={() => setHasError(true)} />;
};

// ═══ SCENE 1 — "60%" (hero-center-float + text overlay) ═════════════════════
// Camera: zoom-out reveal. Exit: zoom-to-icon.
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera open: zoom-out reveal (scale 1.15→1)
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  // Zoom-to-icon exit
  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 7]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 18]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.6]);
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab6c1");

  // Hero water splash entrance
  const hP = sp(fl, 1, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.2, 1]);
  const hFloat = Math.sin(fl * 0.07) * 5;
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent 60% — delay=0 (hook)
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [3, 1]);
  const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });

  const skFrame = 5;
  const skD = Math.max(0, 1 - (fl - skFrame) / 10);
  const skX = fl >= skFrame ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= skFrame ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`, opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "50% 35%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Ghost fs=420 (varied: dominant for hook) */}
          <Ghost t="H2O" f={fl} s="ab6g1" fs={420} x={-20} y={350} c="rgba(100,180,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(100,180,255,0.07)" sd="ab6d1" />
        </div>

        {/* Z2 — Water splash center (450px) */}
        <div style={{
          position: "absolute", left: 540 - 225, top: 280 + hFloat,
          transform: pxT(2, cam, `scale(${hScale})`), transformOrigin: "center center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter6-water.png" width={450} height={450} />
        </div>

        {/* Radial glow */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 250,
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,180,255,0.18) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.7,
        }} />

        <ArcDecorator frame={fl} delay={6} cx={540} cy={510} r={270} color={BLUE_LIGHT} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(100,180,255,0.08)" sd="ab6b1" />
        </div>
        <LightLeak progress={llP} color="#64b4ff" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "50% 35%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* 60% giant counter — SAFE: centered, top=820 (within 200-1720) */}
            <div style={{ position: "absolute", left: SL, right: SR, top: 820, textAlign: "center" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <CounterRoll from={0} to={60} delay={0} duration={16}
                  fontSize={150} fontWeight={900} fontFamily={oswald} color={ACCENT}
                  suffix="%" style={{
                    letterSpacing: "-0.02em",
                    textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                    filter: `blur(${acBlur}px)`,
                    transform: `scale(${acScale})`,
                  }} />
              </ChromaticAberration>
            </div>

            {/* "DE TON CORPS" — SAFE: centered, top=1000 */}
            <div style={{ position: "absolute", left: SL, right: SR, top: 1000, textAlign: "center" }}>
              <CharStagger text="DE TON CORPS" delay={6} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="bottom" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline — SAFE: centered at top=1080 */}
            <div style={{
              position: "absolute", left: 540 - 200, top: 1080,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            {/* Tag — SAFE: centered at top=1140 */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1140, textAlign: "center",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                EAU = VIE
              </span>
            </div>

            {/* Progress bar filler — SAFE: top=1550 (< 1720) */}
            <div style={{
              position: "absolute", left: SL + 60, right: SR + 60, top: 1550,
              height: 3, background: `${WHITE}15`, borderRadius: 2, overflow: "hidden",
              opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <div style={{
                width: `${interpolate(fl, [20, 44], [0, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                height: "100%", background: BLUE_LIGHT, borderRadius: 2,
              }} />
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "NÉGLIGÉ" (hero-left + text-right) ═══════════════════════════
// Camera: swing from right. Hero delay=0, accent delay=2.
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: swing from right
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [50, 0]); // swing from right

  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 6]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 15]);
  const zoomX = interpolate(exitP, [0, 1], [0, 250]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.5]);
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab6c2");

  // Hero glass — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hX = interpolate(hP, [0, 1], [-200, 0]);
  const hArcY = -0.4 * 150 * Math.sin(hP * Math.PI);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent NÉGLIGÉ — delay=2
  const acP = sp(fl, 2, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`, opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + openX + zoomX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "25% 40%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          {/* Ghost fs=240 (varied: subtle for detail) */}
          <Ghost t="SOIF" f={fl} s="ab6g2" fs={240} x={40} y={700} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="ab6d2" />
        </div>

        {/* Z2 — Glass of water LEFT (400px) — SAFE: left=SL */}
        <div style={{
          position: "absolute", left: SL, top: 380,
          transform: pxT(2, cam, `translateX(${hX}px) translateY(${hArcY}px)`), opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter6-glass.png" width={400} height={400} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={4} cx={320} cy={580} r={240} color={BLUE_LIGHT} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(100,180,255,0.08)" sd="ab6b2" />
        </div>
        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "25% 40%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* NÉGLIGÉ — right side — SAFE: right=SR, top=430 */}
            <div style={{ position: "absolute", right: SR, top: 430, textAlign: "right" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 100, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "right center",
                  opacity: acOp,
                  textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}`,
                }}>
                  NÉGLIGÉ
                </div>
              </ChromaticAberration>
            </div>

            {/* "JAMAIS ASSEZ" — SAFE: right=SR, top=570 */}
            <div style={{ position: "absolute", right: SR, top: 570, textAlign: "right" }}>
              <CharStagger text="JAMAIS ASSEZ" delay={8} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline — SAFE: right=SR, top=650 */}
            <div style={{
              position: "absolute", right: SR, top: 650,
              width: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0, 380]),
              height: 4, background: ACCENT, borderRadius: 2,
              marginLeft: "auto",
            }} />

            {/* Tags — SAFE: centered, top=1500 (< 1720) */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1500,
              display: "flex", justifyContent: "center", gap: 24,
            }}>
              {(["60%", "•", "CORPS", "•", "EAU"] as const).map((tag, i) => {
                const tagP = sp(fl, 20 + i * 2, FPS, SPRINGS.snappy);
                return (
                  <div key={`${tag}-${i}`} style={{
                    fontFamily: inter, fontSize: 22, fontWeight: 700,
                    color: ACCENT, letterSpacing: "0.1em",
                    opacity: interpolate(tagP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }),
                    transform: `translateY(${interpolate(tagP, [0, 1], [10, 0])}px)`,
                  }}>
                    {tag}
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 3 — "NUTRIMENT" (hero-top + text-below) ══════════════════════════
// Camera: drop from top. Hero delay=0, accent delay=2.
// Gradient service labels (style C — varied from iter1-5).
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: drop from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openY = interpolate(openP, [0, 1], [-50, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab6c3");

  // Hero cell — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hY = interpolate(hP, [0, 1], [-200, 0]);
  const hScale = interpolate(hP, [0, 1], [0.4, 1]);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent NUTRIMENT — delay=2
  const acP = sp(fl, 2, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const skFrame = 6;
  const skD = Math.max(0, 1 - (fl - skFrame) / 10);
  const skX = fl >= skFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY2 = fl >= skFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY2 + openY}px) rotate(${cam.wR}deg)`,
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Ghost fs=300 (balanced for CTA) */}
          <Ghost t="BOIRE" f={fl} s="ab6g3" fs={300} x={-30} y={500} r={3} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab6d3" />
        </div>

        {/* Z2 — Hydrated cell TOP (400px) — SAFE: top=ST=200, centered */}
        <div style={{
          position: "absolute", left: 540 - 200, top: ST,
          transform: pxT(2, cam, `translateY(${hY}px) scale(${hScale})`),
          transformOrigin: "center top", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter6-cell.png" width={400} height={400} />
        </div>

        {/* Glow */}
        <div style={{
          position: "absolute", left: 540 - 260, top: ST - 20,
          width: 520, height: 520, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,180,255,0.12) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.6,
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab6b3" />
        </div>
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY2}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* NUTRIMENT — SAFE: centered, top=720 */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 720, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 110, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              NUTRIMENT
            </div>
          </ChromaticAberration>
        </div>

        {/* "#1" */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 870, textAlign: "center" }}>
          <CharStagger text="LE PLUS NÉGLIGÉ" delay={8} fontSize={44} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" charGap={1}
            springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        <ArcDecorator frame={fl} delay={6} cx={540} cy={790} r={220} />

        {/* Gradient service labels (STYLE C — varied from white bg) — SAFE: centered, top=1020 */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1020,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["HYDRATE", "ABSORBE", "RÉGÉNÈRE"] as const).map((label, i) => {
            const lP = sp(fl, 14 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                background: `linear-gradient(90deg, ${NAVY}, ${BLUE})`,
                padding: "8px 36px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [i % 2 === 0 ? -120 : 120, 0])}px)`,
                opacity: interpolate(lP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 22, fontWeight: 700,
                  color: WHITE, letterSpacing: "0.08em",
                }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Thin gradient line — SAFE: centered, top=1350 (< 1720) */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1350,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
          height: 1, background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        }} />

        {/* Bottom tagline — SAFE: centered, top=1420 (< 1720) */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1420, textAlign: "center",
          opacity: interpolate(fl, [32, 38], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            BOIS PLUS, VIS MIEUX
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const AgencyBoldIter6: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Watermark />
      <Grain opacity={0.04} />
      <Vignette i={0.4} />
      <EdgeBlur intensity={30} />
    </AbsoluteFill>
  );
};
