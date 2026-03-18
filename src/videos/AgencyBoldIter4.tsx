/**
 * AgencyBoldIter4 — Timeless Symbols & Brand Permanence (agency-bold template)
 * Iteration 4/5
 * Transcription: "Les marques qui durent n'ont pas de logo tendance. Elles ont
 *   un symbole intemporel. La pomme. Le swoosh. Les arches dorées."
 * Subject: icônes/symboles/permanence
 *
 * Layouts (ALL different from iter1-3):
 *   S1: hero-center + text-overlay — diamond center, SYMBOLE overlaid
 *   S2: hero-left-large + text-right — hourglass LEFT, INTEMPOREL RIGHT
 *   S3: hero-peek-right + text-left — shield peeks from right, ÉTERNEL LEFT
 *
 * ALL iter1-3 fixes applied:
 *   - Overlap guard at exitStart+6 (NOT exitStart — iter3 dead frame fix)
 *   - Hero delay=0, text delay=4+ in scenes 2+ (iter3 fix: hero before text)
 *   - CharStagger charGap=1.5 for 8+ chars (iter3 fix: slow reveal)
 *   - Zoom-to-icon exit on 2/3 scenes
 *   - 3D text extrusion, no SplitReveal lower-third
 *   - Service labels centered, LightLeak varied
 *   - Consistent watermark monogram "SY"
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
import { CharStagger, TextScramble, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: oswald } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] });

const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";
const FPS = 24;

const extrudeText = (color = "rgba(0,0,0,0.25)", steps = 8): string =>
  Array.from({ length: steps }, (_, i) =>
    `${(i + 1) * 2}px ${(i + 1) * 2}px 0 ${color}`
  ).join(", ");
const EXTRUDE_DARK = extrudeText("rgba(0,0,0,0.3)", 8);
const EXTRUDE_LIGHT = extrudeText("rgba(0,0,0,0.15)", 6);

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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>SY</span>
  </div>
);

const AnimatedImage: React.FC<{
  src: string; width: number; height: number; style?: React.CSSProperties;
}> = ({ src, width, height, style }) => {
  const [hasError, setHasError] = React.useState(false);
  if (hasError) {
    return (
      <div style={{
        width, height,
        background: `linear-gradient(135deg, ${NAVY}80, ${BLUE}40)`,
        borderRadius: 16, border: `2px solid ${ACCENT}30`, ...style,
      }} />
    );
  }
  return (
    <Img src={staticFile(src)} width={width} height={height}
      style={{ objectFit: "contain", ...style }}
      onError={() => setHasError(true)} />
  );
};

// ═══ SCENE 1 — "SYMBOLE" (hero-center + text-overlay) ═══════════════════════
// Diamond center (450px), text overlaid at mid with scrim. Zoom-to-icon exit.
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);

  // Zoom-to-icon exit (center diamond)
  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 7]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 18]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.6]);

  // Overlap guard at exitStart+6 (iter3 fix: NOT exitStart)
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab4c1");

  // Diamond hero entrance (scale up)
  const hP = sp(fl, 1, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.2, 1]);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent SYMBOLE
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [3, 1]);
  const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });

  const shakeFrame = 5;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "50% 35%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="BRAND" f={fl} s="ab4g1" fs={320} x={-30} y={150} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(255,255,255,0.06)" sd="ab4d1" />
        </div>

        {/* Z2 — Diamond center (450px) */}
        <div style={{
          position: "absolute", left: 540 - 225, top: 300,
          transform: pxT(2, cam, `scale(${hScale})`),
          transformOrigin: "center center",
          opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter4-diamond.png" width={450} height={450} />
        </div>

        {/* Glow behind diamond */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 250,
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, ${ACCENT}18 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.7,
        }} />

        <ArcDecorator frame={fl} delay={6} cx={540} cy={530} r={270} />

        {/* Scrim for text overlay */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 650, bottom: 0,
          background: `linear-gradient(180deg, transparent 0%, rgba(13,17,23,0.65) 25%, rgba(13,17,23,0.85) 100%)`,
          ...pxStyle(2, cam),
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.08)" sd="ab4b1" />
        </div>
        <LightLeak progress={llP} color="#d4af37" />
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
            <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, display: "inline-block",
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                }}>
                  SYMBOLE
                </div>
              </ChromaticAberration>
            </div>

            {/* > TENDANCE */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center" }}>
              <CharStagger text="> TENDANCE" delay={6} fontSize={52} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="bottom" charGap={1.5}
                springConfig={SPRINGS.snappy}
                style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline */}
            <div style={{
              position: "absolute", left: 540 - 200, top: 1090,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            <div style={{
              position: "absolute", left: 0, right: 0, top: 1140, textAlign: "center",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                LES MARQUES QUI DURENT
              </span>
            </div>

            {/* Lower dots */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1500,
              display: "flex", justifyContent: "center", gap: 12,
              opacity: interpolate(fl, [18, 24], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: i === 2 ? ACCENT : WHITE, opacity: i === 2 ? 0.6 : 0.2,
                }} />
              ))}
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "INTEMPOREL" (hero-left-large + text-right) ══════════════════
// Hourglass LEFT (400px), text RIGHT. Blue gradient bg. Zoom-to-icon exit.
// iter3 fix: hero delay=0, text delay=4
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 6]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 15]);
  const zoomX = interpolate(exitP, [0, 1], [0, 250]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.5]);

  // Overlap guard at exitStart+6 (iter3 fix)
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab4c2");

  // Hero hourglass entrance — delay=0 (iter3 fix: hero BEFORE text)
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hX = interpolate(hP, [0, 1], [-200, 0]);
  const hArcY = -0.4 * 150 * Math.sin(hP * Math.PI);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + zoomX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "25% 45%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          <Ghost t="TIME" f={fl} s="ab4g2" fs={300} x={40} y={700} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="ab4d2" />
        </div>

        {/* Z2 — Hourglass LEFT (400px) — delay=0 for instant visibility */}
        <div style={{
          position: "absolute", left: 60, top: 380,
          transform: pxT(2, cam, `translateX(${hX}px) translateY(${hArcY}px)`),
          opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter4-hourglass.png" width={400} height={400} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={4} cx={260} cy={580} r={240} color={BLUE_LIGHT} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab4b2" />
        </div>
        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur. text delay=4 (iter3 fix: hero visible first) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "25% 45%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* INTEMPOREL — right side, delay=4 (iter3 fix) */}
            <div style={{ position: "absolute", right: 80, top: 430, textAlign: "right" }}>
              <ChromaticAberration intensity={
                sp(fl, 4, FPS, SPRINGS.slam) < 0.8
                  ? (1 - sp(fl, 4, FPS, SPRINGS.slam)) * 1.5
                  : 0
              }>
                <div style={{
                  fontFamily: oswald, fontSize: 90, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT,
                  transform: `scale(${interpolate(sp(fl, 4, FPS, SPRINGS.slam), [0, 1], [2.5, 1])})`,
                  transformOrigin: "right center",
                  filter: `blur(${interpolate(sp(fl, 4, FPS, SPRINGS.slam), [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
                  textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}`,
                }}>
                  INTEMPOREL
                </div>
              </ChromaticAberration>
            </div>

            {/* "TRAVERSER LES DÉCENNIES" — charGap=1.5 for long text (iter3 fix) */}
            <div style={{ position: "absolute", right: 80, top: 560, textAlign: "right" }}>
              <CharStagger text="TRAVERSER" delay={10} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" charGap={1.5}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>
            <div style={{ position: "absolute", right: 80, top: 630, textAlign: "right" }}>
              <CharStagger text="LES DÉCENNIES" delay={14} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline */}
            <div style={{
              position: "absolute", right: 80, top: 710,
              width: interpolate(sp(fl, 18, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
              height: 4, background: ACCENT, borderRadius: 2,
              marginLeft: "auto",
            }} />

            {/* Lower tags */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1400,
              display: "flex", justifyContent: "center", gap: 24,
            }}>
              {(["POMME", "SWOOSH", "ARCHES"] as const).map((tag, i) => {
                const tagP = sp(fl, 22 + i * 3, FPS, SPRINGS.snappy);
                return (
                  <div key={tag} style={{
                    fontFamily: inter, fontSize: 22, fontWeight: 700,
                    color: ACCENT, letterSpacing: "0.1em",
                    opacity: interpolate(tagP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" }),
                    transform: `translateY(${interpolate(tagP, [0, 1], [12, 0])}px)`,
                  }}>
                    {tag}
                  </div>
                );
              })}
            </div>

            <div style={{
              position: "absolute", left: 540 - 250, top: 1500,
              width: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
              height: 1,
              background: `linear-gradient(90deg, transparent, ${WHITE}30, transparent)`,
            }} />
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 3 — "ÉTERNEL" (hero-peek-right + text-left) ══════════════════════
// Shield peeks from RIGHT edge, text LEFT. Service labels centered.
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab4c3");

  // Shield hero — delay=0, peeks from right (iter3 fix: hero FIRST)
  const shP = sp(fl, 0, FPS, SPRINGS.elastic);
  const shX = interpolate(shP, [0, 1], [300, 0]);
  const shOp = interpolate(shP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent ÉTERNEL — delay=6
  const acP = sp(fl, 6, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const shakeFrame = 10;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="ICON" f={fl} s="ab4g3" fs={350} x={-50} y={500} r={-5} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab4d3" />
        </div>

        {/* Z2 — Shield peek from right (450px, partially off-screen) */}
        <div style={{
          position: "absolute", right: -80, top: 350,
          transform: pxT(2, cam, `translateX(${shX}px)`),
          opacity: shOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter4-shield.png" width={450} height={450} />
        </div>

        {/* Glow behind shield */}
        <div style={{
          position: "absolute", right: -130, top: 300,
          width: 560, height: 560, borderRadius: "50%",
          background: `radial-gradient(circle, ${ACCENT}15 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: shOp * 0.5,
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab4b3" />
        </div>
        <LightLeak progress={llP} color="#d4af37" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* ÉTERNEL — left side, delay=6 (hero is already visible) */}
        <div style={{ position: "absolute", left: 100, top: 450 }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 110, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              ÉTERNEL
            </div>
          </ChromaticAberration>
        </div>

        {/* "UN SYMBOLE SUFFIT" */}
        <div style={{ position: "absolute", left: 100, top: 590 }}>
          <CharStagger text="UN SYMBOLE" delay={12} fontSize={48} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="left" charGap={1.5}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: EXTRUDE_LIGHT }} />
        </div>
        <div style={{ position: "absolute", left: 100, top: 660 }}>
          <CharStagger text="SUFFIT" delay={16} fontSize={48} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="left" charGap={1.5}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: EXTRUDE_LIGHT }} />
        </div>

        {/* Vertical accent bar */}
        <div style={{
          position: "absolute", left: 80, top: 450,
          width: 3, height: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 1], [0, 280]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* Service labels centered below */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1050,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["SYMBOLE", "INTEMPOREL", "ÉTERNEL"] as const).map((label, i) => {
            const lP = sp(fl, 20 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                background: WHITE,
                padding: "8px 32px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [i % 2 === 0 ? -120 : 120, 0])}px)`,
                opacity: interpolate(lP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 22, fontWeight: 700,
                  color: NAVY, letterSpacing: "0.05em",
                }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Decorative line */}
        <div style={{
          position: "absolute", left: 540 - 250, top: 1320,
          width: interpolate(sp(fl, 32, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
          height: 1, background: ACCENT, opacity: 0.2,
        }} />

        {/* Bottom tagline */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center",
          opacity: interpolate(fl, [34, 40], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            LES ICÔNES NE MEURENT JAMAIS
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const AgencyBoldIter4: React.FC = () => {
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
