/**
 * AgencyBoldIter10 — Visual Neuroscience / Speed (agency-bold template)
 * Iteration 10/10 — SAFE ZONE 10% enforced
 * Transcription: "Le cerveau traite les images 60 000 fois plus vite que le texte.
 *   Montre, ne dis pas. C'est neurologique, pas stylistique."
 *
 * SAFE ZONE ENFORCED:
 *   left >= 120px, right >= 120px (10% of 1080)
 *   top >= 200px, bottom <= 1720px (10% of 1920)
 *
 * Layouts (ALL different from iter1-9):
 *   S1: hero-diagonal-left (camera: swing-right)
 *   S2: hero-bottom-right-text-left (camera: drop-top)
 *   S3: hero-center-zoom-text-above (camera: zoom-out)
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
const SL = 120;
const SR = 120;
const ST = 200;
const SB = 1720;
const SW = 1080 - SL - SR;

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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 18, color: NAVY }}>60K</span>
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

// ═══ SCENE 1 — "60 000x" (hero-diagonal-left) ══════════════════════════════
// Camera: swing from right. Exit: zoom-to-icon.
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: swing from right
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [60, 0]);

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

  const cam = useCamera(frame, "a10c1");

  // Hero eye CENTER-LEFT diagonal
  const hP = sp(fl, 1, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.2, 1]);
  const hFloat = Math.sin(fl * 0.06) * 5;
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent counter 60000 — delay=0 (hook)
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
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + skX + openX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "35% 45%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="60K" f={fl} s="a10g1" fs={400} x={-20} y={380} c="rgba(100,180,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(100,180,255,0.07)" sd="a10d1" />
        </div>

        {/* Z2 — Eye CENTER-LEFT diagonal (430px) — SAFE: left=SL, top=380 */}
        <div style={{
          position: "absolute", left: SL, top: 380 + hFloat,
          transform: pxT(2, cam, `scale(${hScale}) rotate(-8deg)`),
          transformOrigin: "left center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter10-eye.png" width={430} height={430} />
        </div>

        <div style={{
          position: "absolute", left: SL - 30, top: 360,
          width: 490, height: 490, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,180,255,0.15) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.6,
        }} />

        <ArcDecorator frame={fl} delay={6} cx={335} cy={600} r={270} color={BLUE_LIGHT} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(100,180,255,0.08)" sd="a10b1" />
        </div>
        <LightLeak progress={llP} color="#64b4ff" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "35% 45%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* "60 000" counter RIGHT — SAFE: right=SR, top=440 */}
            <div style={{ position: "absolute", right: SR, top: 440, textAlign: "right" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <CounterRoll from={0} to={60} delay={0} duration={16}
                  fontSize={140} fontWeight={900} fontFamily={oswald} color={ACCENT}
                  suffix=" 000" style={{
                    letterSpacing: "-0.02em",
                    textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                    filter: `blur(${acBlur}px)`,
                    transform: `scale(${acScale})`,
                    transformOrigin: "right center",
                  }} />
              </ChromaticAberration>
            </div>

            {/* "FOIS PLUS VITE" — SAFE: right=SR, top=620 */}
            <div style={{ position: "absolute", right: SR, top: 620, textAlign: "right" }}>
              <CharStagger text="FOIS PLUS VITE" delay={6} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline — SAFE: right=SR, top=710 */}
            <div style={{
              position: "absolute", right: SR, top: 710,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 380]),
              height: 4, background: ACCENT, borderRadius: 2,
              marginLeft: "auto",
            }} />

            {/* Tag — SAFE: right=SR, top=770 */}
            <div style={{
              position: "absolute", right: SR, top: 770, textAlign: "right",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                IMAGE vs TEXTE
              </span>
            </div>

            {/* Progress bar filler — SAFE: top=1550 */}
            <div style={{
              position: "absolute", left: SL + 60, right: SR + 60, top: 1550,
              height: 3, background: `${WHITE}15`, borderRadius: 2, overflow: "hidden",
              opacity: interpolate(fl, [20, 26], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <div style={{
                width: `${interpolate(fl, [20, 44], [0, 80], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                height: "100%", background: BLUE_LIGHT, borderRadius: 2,
              }} />
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "MONTRE" (hero-bottom-right-text-left) ══════════════════════
// Camera: drop from top. Hero delay=0, accent delay=3.
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: drop from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openY = interpolate(openP, [0, 1], [-50, 0]);

  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 6]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 15]);
  const zoomY = interpolate(exitP, [0, 1], [0, -200]);
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.5]);
  const overlapGuard = interpolate(fl, [exitStart + 6, exitStart + 8], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "a10c2");

  // Hero lightning BOTTOM-RIGHT — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hY = interpolate(hP, [0, 1], [150, 0]);
  const hScale = interpolate(hP, [0, 1], [0.4, 1]);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent MONTRE — delay=3
  const acP = sp(fl, 3, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`, opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX}px, ${cam.wY + openY + zoomY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "70% 70%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          <Ghost t="SHOW" f={fl} s="a10g2" fs={320} x={30} y={650} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="a10d2" />
        </div>

        {/* Z2 — Lightning BOTTOM-RIGHT (350px) — SAFE: right=SR, bottom area */}
        <div style={{
          position: "absolute", left: 1080 - SR - 350, top: 1100,
          transform: pxT(2, cam, `translateY(${hY}px) scale(${hScale})`),
          transformOrigin: "right bottom", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter10-lightning.png" width={350} height={350} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={4} cx={790} cy={1280} r={220} color={BLUE_LIGHT} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(100,180,255,0.08)" sd="a10b2" />
        </div>
        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "70% 70%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* MONTRE — left side — SAFE: left=SL, top=430 */}
            <div style={{ position: "absolute", left: SL, top: 430 }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 110, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
                  opacity: acOp,
                  textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}`,
                }}>
                  MONTRE
                </div>
              </ChromaticAberration>
            </div>

            {/* "NE DIS PAS" — SAFE: left=SL, top=580 */}
            <div style={{ position: "absolute", left: SL, top: 580 }}>
              <CharStagger text="NE DIS PAS" delay={8} fontSize={48} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="left" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline — SAFE: left=SL, top=670 */}
            <div style={{
              position: "absolute", left: SL, top: 670,
              width: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0, 360]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            {/* Subtitle — SAFE: left=SL, top=730 */}
            <div style={{
              position: "absolute", left: SL, top: 730,
              opacity: interpolate(fl, [18, 24], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 24, color: WHITE, letterSpacing: "0.05em" }}>
                le cerveau <span style={{ color: ACCENT, fontWeight: 700 }}>préfère</span> les images
              </span>
            </div>

            {/* Thin line — SAFE: top=1550 */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1550,
              height: 1, background: `linear-gradient(90deg, transparent, ${BLUE_LIGHT}30, transparent)`,
              opacity: interpolate(fl, [20, 26], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }} />
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 3 — "NEUROLOGIQUE" (hero-center-zoom-text-above) ════════════════
// Camera: zoom-out. Hero delay=0, accent delay=2.
// Gradient service labels (STYLE C).
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: zoom-out
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.15, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "a10c3");

  // Hero brain scan CENTER — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hFloat = Math.sin(fl * 0.07) * 5;
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent NEUROLOGIQUE — delay=2 — charGap=1.5 for 13 chars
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
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY2}px) rotate(${cam.wR}deg)`,
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="NEURO" f={fl} s="a10g3" fs={300} x={-30} y={250} r={3} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="a10d3" />
        </div>

        {/* Z2 — Brain scan CENTER (420px) — SAFE: centered, top=550 */}
        <div style={{
          position: "absolute", left: 540 - 210, top: 550 + hFloat,
          transform: pxT(2, cam, `scale(${hScale})`),
          transformOrigin: "center center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter10-brainscan.png" width={420} height={420} />
        </div>

        <div style={{
          position: "absolute", left: 540 - 260, top: 530,
          width: 520, height: 520, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(245,214,22,0.12) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.5,
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="a10b3" />
        </div>
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY2}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* NEUROLOGIQUE — text ABOVE hero — SAFE: centered, top=300 */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 300, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 90, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              NEUROLOGIQUE
            </div>
          </ChromaticAberration>
        </div>

        {/* "PAS STYLISTIQUE" */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 430, textAlign: "center" }}>
          <CharStagger text="PAS STYLISTIQUE" delay={8} fontSize={44} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" charGap={1}
            springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        <ArcDecorator frame={fl} delay={6} cx={540} cy={780} r={260} />

        {/* Gradient service labels (STYLE C) — SAFE: centered, top=1100 */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1100,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["VISUEL", "RAPIDE", "INSTINCTIF"] as const).map((label, i) => {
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

        {/* Thin gradient line — SAFE: centered, top=1400 */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1400,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
          height: 1, background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        }} />

        {/* Bottom tagline — SAFE: centered, top=1470 */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1470, textAlign: "center",
          opacity: interpolate(fl, [32, 38], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            MONTRE, NE DIS PAS
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const AgencyBoldIter10: React.FC = () => {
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
