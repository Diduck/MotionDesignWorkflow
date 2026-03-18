/**
 * AgencyBoldIter9 — Dunning-Kruger Effect (agency-bold template)
 * Iteration 9/10 — SAFE ZONE 10% enforced
 * Transcription: "L'effet Dunning-Kruger : les incompétents se surestiment,
 *   les experts se sous-estiment. La connaissance engendre le doute."
 *
 * SAFE ZONE ENFORCED:
 *   left >= 120px, right >= 120px (10% of 1080)
 *   top >= 200px, bottom <= 1720px (10% of 1920)
 *
 * Layouts (ALL different from iter1-8):
 *   S1: hero-split-mirror (camera: zoom-out)
 *   S2: hero-top-right-text-left (camera: swing-left)
 *   S3: floating-center-text-wrap (camera: drop-top)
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
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 20, color: NAVY }}>D-K</span>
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

// ═══ SCENE 1 — "DUNNING-KRUGER" (hero-split-mirror) ════════════════════════
// Camera: zoom-out reveal. Exit: zoom-to-icon.
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: zoom-out reveal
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

  const cam = useCamera(frame, "ab9c1");

  // Hero mountain LEFT-CENTER
  const hP = sp(fl, 1, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.2, 1]);
  const hFloat = Math.sin(fl * 0.06) * 4;
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent text — delay=0 (hook) — charGap=1.5 for 14 chars "DUNNING-KRUGER"
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.8, 1]);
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
        transformOrigin: "40% 40%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="D-K" f={fl} s="ab9g1" fs={420} x={-30} y={350} c="rgba(100,180,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={12} c="rgba(100,180,255,0.07)" sd="ab9d1" />
        </div>

        {/* Z2 — Mountain LEFT-CENTER (400px) — SAFE: left=SL, top=350 */}
        <div style={{
          position: "absolute", left: SL, top: 350 + hFloat,
          transform: pxT(2, cam, `scale(${hScale})`), transformOrigin: "left center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter9-mountain.png" width={400} height={400} />
        </div>

        <div style={{
          position: "absolute", left: SL - 30, top: 330,
          width: 460, height: 460, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(100,180,255,0.15) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.6,
        }} />

        <ArcDecorator frame={fl} delay={6} cx={320} cy={550} r={250} color={BLUE_LIGHT} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(100,180,255,0.08)" sd="ab9b1" />
        </div>
        <LightLeak progress={llP} color="#64b4ff" />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "40% 40%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* "DUNNING" — right side — SAFE: right=SR, top=420 */}
            <div style={{ position: "absolute", right: SR, top: 420, textAlign: "right" }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 100, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT,
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                  filter: `blur(${acBlur}px)`,
                  transform: `scale(${acScale})`,
                  transformOrigin: "right center",
                }}>
                  DUNNING
                </div>
              </ChromaticAberration>
            </div>

            {/* "KRUGER" — SAFE: right=SR, top=550 */}
            <div style={{ position: "absolute", right: SR, top: 550, textAlign: "right" }}>
              <CharStagger text="KRUGER" delay={4} fontSize={100} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="right" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ display: "inline-flex", textShadow: EXTRUDE_DARK }} />
            </div>

            {/* Underline — SAFE: right=SR, top=690 */}
            <div style={{
              position: "absolute", right: SR, top: 690,
              width: interpolate(sp(fl, 10, FPS, SPRINGS.snappy), [0, 1], [0, 380]),
              height: 4, background: ACCENT, borderRadius: 2,
              marginLeft: "auto",
            }} />

            {/* Tag — SAFE: right=SR, top=750 */}
            <div style={{
              position: "absolute", right: SR, top: 750, textAlign: "right",
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                EFFET PSYCHOLOGIQUE
              </span>
            </div>

            {/* Dots filler — SAFE: top=1550 */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1550,
              display: "flex", justifyContent: "center", gap: 12,
              opacity: interpolate(fl, [20, 26], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: i === 2 ? ACCENT : `${WHITE}30`,
                }} />
              ))}
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═══ SCENE 2 — "SURESTIMENT" (hero-top-right-text-left) ════════════════════
// Camera: swing from left. Hero delay=0, accent delay=2.
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // Camera: swing from left
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [-50, 0]);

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

  const cam = useCamera(frame, "ab9c2");

  // Hero mirror TOP-RIGHT — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hY = interpolate(hP, [0, 1], [-150, 0]);
  const hScale = interpolate(hP, [0, 1], [0.4, 1]);
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent SURESTIMENT — delay=2 — charGap=1.5 for 11 chars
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
        transformOrigin: "75% 30%",
      }}>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${NAVY}, ${BLUE})` }} />
          <Ghost t="EGO" f={fl} s="ab9g2" fs={300} x={40} y={700} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(255,255,255,0.06)" sd="ab9d2" />
        </div>

        {/* Z2 — Mirror TOP-RIGHT (360px) — SAFE: right=SR-aligned, top=ST */}
        <div style={{
          position: "absolute", left: 1080 - SR - 360, top: ST,
          transform: pxT(2, cam, `translateY(${hY}px) scale(${hScale})`),
          transformOrigin: "right top", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter9-mirror.png" width={360} height={360} />
        </div>
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={4} cx={780} cy={380} r={220} color={BLUE_LIGHT} />
        </div>

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(100,180,255,0.08)" sd="ab9b2" />
        </div>
        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px) scale(${zoomScale})`,
        transformOrigin: "75% 30%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* SURESTIMENT — left side — SAFE: left=SL, top=430 */}
            <div style={{ position: "absolute", left: SL, top: 430 }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 80, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
                  opacity: acOp,
                  textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}`,
                }}>
                  SURESTIMENT
                </div>
              </ChromaticAberration>
            </div>

            {/* "LES INCOMPÉTENTS" — SAFE: left=SL, top=550 */}
            <div style={{ position: "absolute", left: SL, top: 550 }}>
              <CharStagger text="LES INCOMPÉTENTS" delay={8} fontSize={40} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="left" charGap={1}
                springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline — SAFE: left=SL, top=630 */}
            <div style={{
              position: "absolute", left: SL, top: 630,
              width: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 1], [0, 350]),
              height: 4, background: ACCENT, borderRadius: 2,
            }} />

            {/* "les experts se sous-estiment" — SAFE: left=SL, top=700 */}
            <div style={{
              position: "absolute", left: SL, top: 700,
              opacity: interpolate(fl, [18, 24], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 24, color: WHITE, letterSpacing: "0.05em" }}>
                les experts se <span style={{ color: ACCENT, fontWeight: 700 }}>sous-estiment</span>
              </span>
            </div>

            {/* Tags row — SAFE: centered, top=1500 */}
            <div style={{
              position: "absolute", left: SL, right: SR, top: 1500,
              display: "flex", justifyContent: "center", gap: 24,
            }}>
              {(["BIAIS", "•", "CONFIANCE", "•", "DOUTE"] as const).map((tag, i) => {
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

// ═══ SCENE 3 — "DOUTE" (floating-center-text-wrap) ═════════════════════════
// Camera: drop from top. Hero delay=0, accent delay=2.
// Tags row filler (varied from iter7 outline, iter8 white-bg).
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

  const cam = useCamera(frame, "ab9c3");

  // Hero scale CENTER — delay=0
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const hScale = interpolate(hP, [0, 1], [0.3, 1]);
  const hFloat = Math.sin(fl * 0.07) * 5;
  const hOp = interpolate(hP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });

  // Accent DOUTE — delay=2
  const acP = sp(fl, 2, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.5, 1]);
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
          <Ghost t="SAVOIR" f={fl} s="ab9g3" fs={260} x={-20} y={500} r={3} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab9d3" />
        </div>

        {/* Z2 — Scale CENTER floating (400px) — SAFE: centered, top=280 */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 280 + hFloat,
          transform: pxT(2, cam, `scale(${hScale})`),
          transformOrigin: "center center", opacity: hOp,
        }}>
          <AnimatedImage src="generated/agency-bold-iter9-scale.png" width={400} height={400} />
        </div>

        <div style={{
          position: "absolute", left: 540 - 250, top: 260,
          width: 500, height: 500, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(245,214,22,0.12) 0%, transparent 65%)`,
          ...pxStyle(2, cam), opacity: hOp * 0.5,
        }} />

        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab9b3" />
        </div>
        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY2}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* DOUTE — SAFE: centered, top=780 */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 780, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 130, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              DOUTE
            </div>
          </ChromaticAberration>
        </div>

        {/* "= SAVOIR" */}
        <div style={{ position: "absolute", left: SL, right: SR, top: 940, textAlign: "center" }}>
          <CharStagger text="= SAVOIR" delay={8} fontSize={52} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" charGap={1}
            springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        <ArcDecorator frame={fl} delay={6} cx={540} cy={500} r={240} />

        {/* Gradient service labels (STYLE C) — SAFE: centered, top=1080 */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1080,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          {(["QUESTIONNEZ", "APPRENEZ", "DOUTEZ"] as const).map((label, i) => {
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

        {/* Thin gradient line — SAFE: centered, top=1380 */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1380,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
          height: 1, background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`,
        }} />

        {/* Bottom tagline — SAFE: centered, top=1450 */}
        <div style={{
          position: "absolute", left: SL, right: SR, top: 1450, textAlign: "center",
          opacity: interpolate(fl, [32, 38], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            LA CONNAISSANCE ENGENDRE LE DOUTE
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const AgencyBoldIter9: React.FC = () => {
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
