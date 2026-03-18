/**
 * AgencyBoldIter5 — Sweat, Bacteria & Odor Biology (agency-bold template)
 * FINAL Iteration 5/5
 * Transcription: "La sueur est inodore. Ce sont les bactéries sur ta peau
 *   qui produisent l'odeur en digérant les protéines."
 * Subject: bactéries/microscopique/biologie
 *
 * Layouts (NEW — different from iter1-4):
 *   S1: hero-center-float + text-below — sweat drop center, INODORE below
 *   S2: hero-right-large + text-left — bacteria RIGHT, BACTÉRIES LEFT
 *   S3: split-horizontal — protein TOP, ODEUR BOTTOM
 *
 * ALL iter1-4 fixes consolidated:
 *   iter1: zoom-to-icon exit, 3D extrusion, no SplitReveal lower-third
 *   iter2: diagonal stripe wipe option, text collision guard
 *   iter3: overlap guard at exitStart+6, hero delay=0 in S2+, charGap adaptive
 *   iter4: accent delay ≤ 3 in S2+, radial scrim, varied decorative elements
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
  Array.from({ length: steps }, (_, i) => `${(i + 1) * 2}px ${(i + 1) * 2}px 0 ${color}`).join(", ");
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>BIO</span>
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

// ═══ SCENE 1 — "INODORE" (hero-center-float + text-below) ═══════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 7]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 18]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.6]);
  // Overlap guard at exitStart+6 (iter3 fix)
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab5c1");

  const hP = sp(fl, 1, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.2, 1]);
  const hFloat = Math.sin(fl * 0.08) * 6; // gentle float
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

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
        transformOrigin: "50% 30%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="PURE" f={fl} s="ab5g1" fs={320} x={-20} y={400} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(255,255,255,0.06)" sd="ab5d1" />
        </div>

        {/* Z2 — Sweat drop center floating */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 280 + hFloat,
          transform: pxT(2, cam, `scale(${hScale})`), transformOrigin: "center center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter5-sweat.png" width={400} height={400} />
        </div>

        {/* Radial glow (iter4 fix: radial, not linear scrim) */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 230,
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,180,255,0.15) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.8,
        }} />

        <ArcDecorator frame={fl} delay={6} cx={540} cy={480} r={250} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(100,180,255,0.08)" sd="ab5b1" />
        </div>
        <LightLeak progress={llP} color="#64b4ff" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "50% 30%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, display: "inline-block",
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                }}>
                  INODORE
                </div>
              </ChromaticAberration>
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, top: 940, textAlign: "center" }}>
              <CharStagger text="LA SUEUR" delay={6} fontSize={52} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="bottom" charGap={1.5}
                springConfig={SPRINGS.snappy}
                style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
            </div>

            <div style={{
              position: "absolute", left: 540 - 180, top: 1020,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 360]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            <div style={{
              position: "absolute", left: 0, right: 0, top: 1080, textAlign: "center",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                BIOLOGIE DE LA PEAU
              </span>
            </div>

            {/* Varied lower filler: animated progress bar instead of dots */}
            <div style={{
              position: "absolute", left: 180, top: 1500, right: 180,
              height: 3, background: `${WHITE}15`, borderRadius: 2, overflow: "hidden",
              opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <div style={{
                width: `${interpolate(fl, [20, 44], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                height: "100%", background: ACCENT, borderRadius: 2,
              }} />
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "BACTÉRIES" (hero-right-large + text-left) ═══════════════════
// Hero delay=0, accent delay=2 (iter4 fix)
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
  const zoomX = interpolate(exitP, [0, 1], [0, -250]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.5]);
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab5c2");

  // Hero bacteria — delay=0 (iter3 fix)
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hX = interpolate(hP, [0, 1], [250, 0]);
  const hArcY = -0.3 * 150 * Math.sin(hP * Math.PI);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent BACTÉRIES — delay=2 (iter4 fix: not 6)
  const acP = sp(fl, 2, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`, opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + zoomX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "75% 40%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          <Ghost t="MICRO" f={fl} s="ab5g2" fs={260} x={20} y={650} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="ab5d2" />
        </div>

        {/* Z2 — Bacteria cluster RIGHT (420px) */}
        <div style={{
          position: "absolute", right: 60, top: 350,
          transform: pxT(2, cam, `translateX(${hX}px) translateY(${hArcY}px)`), opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter5-bacteria.png" width={420} height={420} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={4} cx={810} cy={560} r={260} color="#7b5ea7" />
        </div>

        {/* Z2 — Protein icon inline with text (120px accent) */}
        <div style={{
          position: "absolute", left: 100, top: 700,
          ...pxStyle(2, cam),
          opacity: interpolate(sp(fl, 12, FPS, SPRINGS.elastic), [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }),
          transform: pxT(2, cam, `scale(${interpolate(sp(fl, 12, FPS, SPRINGS.elastic), [0, 1], [0.5, 1])})`),
        }}>
          <AnimatedImage src="generated/agency-bold-iter5-protein.png" width={120} height={120} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(123,94,167,0.08)" sd="ab5b2" />
        </div>
        <LightLeak progress={llP} color="#7b5ea7" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "75% 40%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* BACTÉRIES — left, delay=2 (iter4 fix) */}
            <div style={{ position: "absolute", left: 100, top: 430 }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 90, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
                  opacity: acOp,
                  textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}`,
                }}>
                  BACTÉRIES
                </div>
              </ChromaticAberration>
            </div>

            <div style={{ position: "absolute", left: 100, top: 560 }}>
              <CharStagger text="SUR TA PEAU" delay={8} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="left" charGap={1.5}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            <div style={{
              position: "absolute", left: 100, top: 640,
              width: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0, 380]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            {/* Lower tags: DIGESTION • PROTÉINES • ODEUR */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1400,
              display: "flex", justifyContent: "center", gap: 24,
            }}>
              {(["DIGESTION", "PROTÉINES", "ODEUR"] as const).map((tag, i) => {
                const tagP = sp(fl, 20 + i * 3, FPS, SPRINGS.snappy);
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
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 3 — "ODEUR" (split-horizontal top/bottom) ════════════════════════
// Protein TOP, ODEUR accent BOTTOM. OUTLINE service labels (iter4 varied style).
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

  const cam = useCamera(frame, "ab5c3");

  // Hero protein — delay=0 (iter3 fix)
  const pP = sp(fl, 0, FPS, SPRINGS.elastic);
  const pScale = interpolate(pP, [0, 1], [0.3, 1]);
  const pOp = interpolate(pP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent ODEUR — delay=2 (iter4 fix)
  const acP = sp(fl, 2, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const skFrame = 6;
  const skD = Math.max(0, 1 - (fl - skFrame) / 10);
  const skX = fl >= skFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= skFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="SKIN" f={fl} s="ab5g3" fs={300} x={-40} y={350} r={3} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab5d3" />
        </div>

        {/* Z2 — Protein molecule TOP half (350px) */}
        <div style={{
          position: "absolute", left: 540 - 175, top: 250,
          transform: pxT(2, cam, `scale(${pScale})`), transformOrigin: "center center", opacity: pOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter5-protein.png" width={350} height={350} />
        </div>

        {/* Horizontal split line at y=700 */}
        <div style={{
          position: "absolute", left: 100, top: 700, right: 100,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${ACCENT}50, transparent)`,
          opacity: interpolate(sp(fl, 4, FPS, SPRINGS.snappy), [0, 1], [0, 0.6]),
          ...pxStyle(1, cam),
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab5b3" />
        </div>
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* ODEUR — bottom half, delay=2 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              ODEUR
            </div>
          </ChromaticAberration>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center" }}>
          <CharStagger text="LE VRAI COUPABLE" delay={8} fontSize={44} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" charGap={1}
            springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        <ArcDecorator frame={fl} delay={6} cx={540} cy={870} r={220} />

        {/* OUTLINE service labels (iter4 fix: varied style, not always white bg) */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1100,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["SUEUR ≠ ODEUR", "BACTÉRIES = CAUSE", "PROTÉINES = FUEL"] as const).map((label, i) => {
            const lP = sp(fl, 14 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                border: `2px solid ${ACCENT}`,
                background: "transparent",
                padding: "8px 32px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [i % 2 === 0 ? -120 : 120, 0])}px)`,
                opacity: interpolate(lP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 20, fontWeight: 700,
                  color: ACCENT, letterSpacing: "0.05em",
                }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Varied lower filler: left-aligned mini tagline */}
        <div style={{
          position: "absolute", left: 100, top: 1450,
          opacity: interpolate(fl, [32, 38], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 18, color: WHITE, letterSpacing: "0.12em" }}>
            CE QUE TU NE SAVAIS PAS
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const AgencyBoldIter5: React.FC = () => {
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
