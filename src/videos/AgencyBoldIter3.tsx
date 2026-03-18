/**
 * AgencyBoldIter3 — Muscle Memory & Cell Persistence (agency-bold template)
 * Iteration 3/5 for agency-bold design
 * Transcription: "Tes muscles ont une mémoire. Même après dix ans d'arrêt,
 *   les noyaux cellulaires restent. La reprise sera toujours plus rapide."
 * Subject: mémoire musculaire/cellules/persistance
 *
 * Layout plan (DIFFERENT from iter1+iter2):
 *   S1: hero-left + text-right — muscle fiber LEFT, MÉMOIRE text RIGHT
 *   S2: text-over-visual — cell nucleus bg (0.38 opacity), 10 ANS counter
 *   S3: hero-top + text-below — timer hero TOP, REPRISE accent below
 *
 * Iter1+iter2 learnings:
 *   - ZOOM-TO-ICON EXIT on 2/3 scenes (S1+S2)
 *   - Overlap guard SYNCED with wipe start (iter2 fix: text collision)
 *   - 3D text extrusion shadow (8 layers)
 *   - NO SplitReveal in lower-third
 *   - Service labels centered under text (iter2 fix: not disconnected right)
 *   - Ghost text varied positions (not always y=250-300)
 *   - LightLeak color varied per scene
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

const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";
const FPS = 24;

// 3D text extrusion (iter1 learning)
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
  const circumference = 2 * Math.PI * r;
  const arcLen = circumference * 0.75;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r}
        fill="none" stroke={color} strokeWidth={2} opacity={0.4}
        strokeDasharray={`${arcLen} ${circumference}`}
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>MM</span>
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

// ═══ SCENE 1 — "MÉMOIRE" (hero-left + text-right) ═══════════════════════════
// Muscle fiber LEFT (420px), text RIGHT. Zoom-to-icon exit.
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  // Swing-in from left
  const openX = interpolate(openP, [0, 1], [-50, 0]);

  // Zoom-to-icon exit (toward hero at left-center ~280, 550)
  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 7]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 18]);
  const zoomX = interpolate(exitP, [0, 1], [0, 200]);
  const zoomY = interpolate(exitP, [0, 1], [0, -100]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.6]);

  // Overlap guard synced with exit start (iter2 fix)
  const overlapGuard = interpolate(fl, [exitStart, exitStart + 2], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab3c1");

  // Hero entrance (ArcEntrance from left)
  const hP = sp(fl, 2, FPS, SPRINGS.elastic);
  const hX = interpolate(hP, [0, 1], [-250, 0]);
  const hArcY = -0.4 * 180 * Math.sin(hP * Math.PI);
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const hScale = interpolate(hP, [0, 1], [0.4, 1]);

  // Accent "MÉMOIRE" — delay=0 (AB3: hook)
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.8, 1]);
  const acBlur = interpolate(acP, [0, 1], [10, 0], { extrapolateRight: "clamp" });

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
        opacity: Math.min(overlapGuard, 1),
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + openX + skX + zoomX}px, ${cam.wY + skY + zoomY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "25% 40%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Ghost at y=600 (varied from default 250-300) */}
          <Ghost t="MUSCLE" f={fl} s="ab3g1" fs={300} x={-40} y={600} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(255,255,255,0.06)" sd="ab3d1" />
        </div>

        {/* Z2 — Muscle fiber hero LEFT (420px) */}
        <div style={{
          position: "absolute", left: 60, top: 350,
          transform: pxT(2, cam, `translateX(${hX}px) translateY(${hArcY}px) scale(${hScale})`),
          opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter3-muscle.png" width={420} height={420} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={6} cx={280} cy={560} r={250} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab3b1" />
        </div>
        <LightLeak progress={llP} color="#e85d75" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "25% 40%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* MÉMOIRE — right side, mid-screen */}
            <div style={{ position: "absolute", right: 80, top: 450, textAlign: "right" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 110, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "right center",
                  filter: `blur(${acBlur}px)`,
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                }}>
                  MÉMOIRE
                </div>
              </ChromaticAberration>
            </div>

            {/* MUSCULAIRE */}
            <div style={{ position: "absolute", right: 80, top: 590, textAlign: "right" }}>
              <CharStagger text="MUSCULAIRE" delay={6} fontSize={56} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline */}
            <div style={{
              position: "absolute", right: 80, top: 670,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 440]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            {/* Tag */}
            <div style={{
              position: "absolute", right: 80, top: 720, textAlign: "right",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                BIOLOGIE DU CORPS
              </span>
            </div>

            {/* Lower filler: progress line at y=1500 */}
            <div style={{
              position: "absolute", left: 540 - 250, top: 1500,
              width: interpolate(sp(fl, 18, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
              height: 2,
              background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
            }} />
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "10 ANS" (text-over-visual, cell bg) ═════════════════════════
// Cell nucleus bg at 0.38 opacity. Giant 10 ANS counter. Blue gradient bg.
// Zoom-to-icon exit (toward center cell).
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  // Zoom-to-icon exit (center)
  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 6]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 15]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.5]);

  // Overlap guard synced with exitStart (iter2 fix)
  const overlapGuard = interpolate(fl, [exitStart, exitStart + 2], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab3c2");
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "50% 35%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          {/* Ghost at y=800 (varied) */}
          <Ghost t="CELLULE" f={fl} s="ab3g2" fs={240} x={30} y={800} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="ab3d2" />
        </div>

        {/* Z2 — Cell nucleus as background visual (0.38 opacity — iter1 fix: was 0.22) */}
        <div style={{
          position: "absolute", left: 540 - 256, top: 180,
          ...pxStyle(2, cam),
          opacity: interpolate(fl, [2, 10], [0, 0.38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <AnimatedImage src="generated/agency-bold-iter3-cell.png" width={512} height={512}
            style={{ filter: "brightness(0.85) contrast(1.15)" }} />
        </div>

        {/* Scrim for text readability */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 500, bottom: 0,
          background: `linear-gradient(180deg, transparent 0%, rgba(26,58,138,0.6) 30%, rgba(26,58,138,0.8) 100%)`,
          ...pxStyle(2, cam),
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab3b2" />
        </div>
        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "50% 35%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* Giant "10 ANS" counter */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center" }}>
              <CounterRoll from={0} to={10} delay={0} duration={18}
                fontSize={160} fontWeight={900} fontFamily={oswald} color={WHITE}
                suffix=" ANS" style={{ letterSpacing: "-0.02em", textShadow: `4px 4px 0 rgba(0,0,0,0.3), ${EXTRUDE_DARK}` }} />
            </div>

            {/* NOYAUX accent */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 770, textAlign: "center" }}>
              <TextScramble text="NOYAUX" delay={10} duration={16}
                fontSize={72} fontWeight={900} fontFamily={oswald} color={ACCENT}
                scrambleColor={WHITE}
                style={{ textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}` }} />
            </div>

            {/* "PERSISTENT" subtitle */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 870, textAlign: "center",
              opacity: interpolate(fl, [16, 22], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{
                fontFamily: inter, fontSize: 32, fontWeight: 700, color: WHITE,
                letterSpacing: "0.15em",
              }}>
                PERSISTENT
              </span>
            </div>

            {/* Lower tags */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1400,
              display: "flex", justifyContent: "center", gap: 30,
            }}>
              {(["NOYAUX", "•", "CELLULES", "•", "MÉMOIRE"] as const).map((tag, i) => {
                const tagP = sp(fl, 22 + i * 2, FPS, SPRINGS.snappy);
                return (
                  <div key={`${tag}-${i}`} style={{
                    fontFamily: inter, fontSize: 20, fontWeight: 700,
                    color: WHITE, letterSpacing: "0.1em",
                    opacity: interpolate(tagP, [0, 0.3], [0, 0.45], { extrapolateRight: "clamp" }),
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

// ═══ SCENE 3 — "REPRISE" (hero-top + text-below) ════════════════════════════
// Timer hero TOP (450px). REPRISE accent below. Service labels centered.
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  // Drop-in from top
  const openY = interpolate(openP, [0, 1], [-60, 0]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab3c3");

  // Timer entrance (drop from top)
  const tP = sp(fl, 2, FPS, SPRINGS.elastic);
  const tY = interpolate(tP, [0, 1], [-200, 0]);
  const tOp = interpolate(tP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const tScale = interpolate(tP, [0, 1], [0.5, 1]);

  // Accent REPRISE
  const acP = sp(fl, 8, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const shakeFrame = 12;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY + openY}px) rotate(${cam.wR}deg)`,
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Ghost at y=450 (varied) */}
          <Ghost t="FAST" f={fl} s="ab3g3" fs={350} x={-60} y={450} r={5} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab3d3" />
        </div>

        {/* Z2 — Timer hero TOP (450px) */}
        <div style={{
          position: "absolute", left: 540 - 225, top: 200,
          transform: pxT(2, cam, `translateY(${tY}px) scale(${tScale})`),
          transformOrigin: "center top",
          opacity: tOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter3-timer.png" width={450} height={450} />
        </div>

        {/* Glow behind timer */}
        <div style={{
          position: "absolute", left: 540 - 280, top: 250,
          width: 560, height: 560, borderRadius: "50%",
          background: `radial-gradient(circle, ${ACCENT}12 0%, transparent 70%)`,
          ...pxStyle(2, cam), opacity: tOp * 0.5,
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab3b3" />
        </div>
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* REPRISE accent — below hero */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 750, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 120, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              REPRISE
            </div>
          </ChromaticAberration>
        </div>

        {/* "PLUS RAPIDE" */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 910, textAlign: "center" }}>
          <CharStagger text="PLUS RAPIDE" delay={14} fontSize={52} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        {/* Arc decorator */}
        <ArcDecorator frame={fl} delay={10} cx={540} cy={830} r={240} />

        {/* Vertical bar accent */}
        <div style={{
          position: "absolute", left: 280, top: 750,
          width: 3, height: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 1], [0, 240]),
          background: ACCENT, borderRadius: 2,
        }} />

        {/* Service labels CENTERED under text (iter2 fix: not right-aligned disconnected) */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1050,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["MÉMOIRE ACTIVE", "NOYAUX DURABLES", "REPRISE 2X"] as const).map((label, i) => {
            const lP = sp(fl, 18 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                background: WHITE,
                padding: "8px 32px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [i % 2 === 0 ? -150 : 150, 0])}px)`,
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
          width: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
          height: 1, background: ACCENT, opacity: 0.2,
        }} />

        {/* Bottom tagline */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center",
          opacity: interpolate(fl, [32, 38], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            TON CORPS N'OUBLIE JAMAIS
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═══ MAIN ════════════════════════════════════════════════════════════════════
export const AgencyBoldIter3: React.FC = () => {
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
