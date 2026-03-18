/**
 * AgencyBoldIter2 — Startup Pivot & Survival (agency-bold template)
 * Iteration 2/5 for agency-bold design
 * Transcription: "Les startups qui pivotent survivent. Celles qui s'entêtent
 *   meurent. La flexibilité bat la vision à chaque fois."
 * Subject: pivot/adaptation/survie
 *
 * Layout plan (DIFFERENT from iter1):
 *   S1: hero-right + text-left — pivot arrow icon RIGHT, PIVOT text LEFT
 *   S2: split-diagonal — death cross LEFT vs gears RIGHT, FLEXIBILITÉ center
 *   S3: hero-center-large — sprout 500px center, SURVIE overlay below
 *
 * Iter1 learnings applied:
 *   - ZOOM-TO-ICON EXIT on S1 (signature agency-bold, was missing)
 *   - 3D text extrusion shadow (8 layers stacked 45deg)
 *   - NO SplitReveal in lower-third (bug: invisible text)
 *   - Image opacity 0.35+ when used as background
 *   - Dot-matrix opacity 0.18 (was 0.12 = invisible)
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
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { CharStagger, TextScramble, CounterRoll, sp, SPRINGS } from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: oswald } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] });

// ─── PALETTE (agency-bold) ──────────────────────────────────────────────────
const DARK = "#0d1117";
const ACCENT = "#f5d616";
const WHITE = "#ffffff";
const NAVY = "#1a3a8a";
const BLUE = "#3a7bd5";
const BLUE_LIGHT = "#8ec5fc";
const DANGER = "#e8345a";

const FPS = 24;

// ─── 3D TEXT EXTRUSION SHADOW (iter1 learning: 8 layers at 45deg) ───────────
const extrudeText = (color = "rgba(0,0,0,0.25)", steps = 8): string =>
  Array.from({ length: steps }, (_, i) =>
    `${(i + 1) * 2}px ${(i + 1) * 2}px 0 ${color}`
  ).join(", ");

const EXTRUDE_DARK = extrudeText("rgba(0,0,0,0.3)", 8);
const EXTRUDE_LIGHT = extrudeText("rgba(0,0,0,0.15)", 6);

// ─── CAMERA (BIBLE: ALWAYS noise2D wander, min 2 axes) ─────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX ───────────────────────────────────────────────────────────────
const PF = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => ({
  transform: `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px)`,
});
const pxT = (z: number, cam: { wX: number; wY: number }, extra: string) =>
  `translate(${cam.wX * (PF[z] ?? 0)}px, ${cam.wY * (PF[z] ?? 0)}px) ${extra}`;

// ─── BLUEPRINT GRID (agency-bold signature, opacity 0.08 per iter1 fix) ─────
const Grid: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 40)
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={WHITE} strokeWidth={0.5} opacity={opacity} />);
  for (let y = 0; y <= 1920; y += 40)
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={WHITE} strokeWidth={0.5} opacity={opacity} />);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};

// ─── ARC DECORATOR (AB5: 270deg thin stroke, animated draw-on) ──────────────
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
      <circle
        cx={r + 10} cy={r + 10} r={r}
        fill="none" stroke={color} strokeWidth={2} opacity={0.4}
        strokeDasharray={`${arcLen} ${circumference}`}
        strokeDashoffset={arcLen * (1 - p)}
        strokeLinecap="round"
        transform={`rotate(-135, ${r + 10}, ${r + 10})`}
      />
    </svg>
  );
};

// ─── UNDERLINE ACCENT ───────────────────────────────────────────────────────
const UnderlineAccent: React.FC<{ frame: number; delay: number; width: number; y: number; x: number }> = ({
  frame, delay, width, y, x,
}) => {
  const p = interpolate(frame, [delay, delay + 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: width * p, height: 4,
      background: ACCENT, borderRadius: 2,
    }} />
  );
};

// ─── WATERMARK ──────────────────────────────────────────────────────────────
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 48, right: 48,
    width: 64, height: 64, background: ACCENT, borderRadius: 6,
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 15,
  }}>
    <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 28, color: NAVY }}>PV</span>
  </div>
);

// ─── ANIMATED IMAGE with fallback ───────────────────────────────────────────
const AnimatedImage: React.FC<{
  src: string; width: number; height: number; style?: React.CSSProperties;
}> = ({ src, width, height, style }) => {
  const [hasError, setHasError] = React.useState(false);
  if (hasError) {
    return (
      <div style={{
        width, height,
        background: `linear-gradient(135deg, ${NAVY}80, ${BLUE}40)`,
        borderRadius: 16,
        border: `2px solid ${ACCENT}30`,
        ...style,
      }} />
    );
  }
  return (
    <Img
      src={staticFile(src)}
      width={width}
      height={height}
      style={{ objectFit: "contain", ...style }}
      onError={() => setHasError(true)}
    />
  );
};

// ─── DEATH CROSS SVG (S2 left side — stroke-only per AB5) ───────────────────
const DeathCross: React.FC<{ frame: number; size: number; delay: number }> = ({ frame, size, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const op = interpolate(p, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" });
  const s = interpolate(p, [0, 1], [0.5, 1]);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" fill="none"
      style={{
        transform: `scale(${s}) rotate(${interpolate(p, [0, 1], [45, 0])}deg)`,
        opacity: op,
        filter: `drop-shadow(0 0 15px ${DANGER}60) drop-shadow(0 0 30px ${DANGER}20)`,
      }}>
      <line x1={30} y1={30} x2={170} y2={170} stroke={DANGER} strokeWidth={4} strokeLinecap="round" />
      <line x1={170} y1={30} x2={30} y2={170} stroke={DANGER} strokeWidth={4} strokeLinecap="round" />
      {/* Outer circle */}
      <circle cx={100} cy={100} r={85} stroke={DANGER} strokeWidth={2.5} opacity={0.4} />
      {/* Inner decay ticks */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a}
          x1={100 + 65 * Math.cos(a * Math.PI / 180)} y1={100 + 65 * Math.sin(a * Math.PI / 180)}
          x2={100 + 80 * Math.cos(a * Math.PI / 180)} y2={100 + 80 * Math.sin(a * Math.PI / 180)}
          stroke={DANGER} strokeWidth={1.5} opacity={0.5}
        />
      ))}
    </svg>
  );
};

// ─── DIAGONAL SPLIT LINE (S2 — separates death/life sides) ─────────────────
const DiagonalSplit: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute",
        left: -100, top: -200,
        width: 4, height: 2500,
        background: `linear-gradient(180deg, transparent, ${WHITE}60, ${WHITE}60, transparent)`,
        transform: `rotate(20deg) translateX(${interpolate(p, [0, 1], [-600, 540])}px)`,
      }} />
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "PIVOT OU MOURIR" (hero-right + text-left)
//  Pivot arrow icon RIGHT (400px), bold PIVOT text LEFT
//  EXIT: ZOOM-TO-ICON (iter1 fix: signature agency-bold transition)
//  AB3: hook headline delay=0
//  AB6 FIX: headline OUTSIDE camera blur wrapper
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [-40, 0]);

  // EXIT: ZOOM-TO-ICON (agency-bold signature — iter1 fix)
  // Focus on hero icon position (right-center: ~750, ~600)
  const exitStart = E - S - 10;
  const exitP = interpolate(fl, [exitStart, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1), // eAccel
  });
  const zoomScale = interpolate(exitP, [0, 1], [1, 6]);
  const zoomBlur = interpolate(exitP, [0, 1], [0, 15]);
  // Zoom origin toward the hero icon (right side)
  const zoomX = interpolate(exitP, [0, 1], [0, -300]);
  const zoomY = interpolate(exitP, [0, 1], [0, -150]);

  const overlapGuard = interpolate(fl, [44, 46], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab2c1");

  // Hero icon entrance (ArcEntrance from right)
  const hP = sp(fl, 2, FPS, SPRINGS.elastic);
  const hX = interpolate(hP, [0, 1], [250, 0]);
  const hY = interpolate(hP, [0, 1], [80, 0]) + (-0.5 * 200 * Math.sin(hP * Math.PI));
  const hOp = interpolate(hP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const hScale = interpolate(hP, [0, 1], [0.4, 1]);

  // Accent PIVOT scale-explode — delay=0 for hook (AB3)
  const acP = sp(fl, 0, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [3, 1]);
  const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });

  // Screen shake on accent
  const shakeFrame = 5;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ChromaticAberration ramp during zoom exit
  const exitChroma = interpolate(exitP, [0, 1], [0, 0.6]);

  return (
    <>
      {/* Background + visuals — HAS blur + ZOOM EXIT */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + zoomBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ * zoomScale}) translate(${cam.wX + openX + skX + zoomX}px, ${cam.wY + skY + zoomY}px) rotate(${cam.wR}deg)`,
        transformOrigin: "70% 40%", // origin near the hero icon
      }}>
        {/* Z0 — dark bg + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="TURN" f={fl} s="ab2g1" fs={350} x={-60} y={300} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — grid + dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid opacity={0.08} />
          <Dots f={fl} n={12} c="rgba(255,255,255,0.06)" sd="ab2d1" />
        </div>

        {/* Z2 — Pivot arrow icon hero RIGHT (400px) */}
        <div style={{
          position: "absolute", right: 100, top: 400,
          transform: pxT(2, cam, `translateX(${hX}px) translateY(${hY}px) scale(${hScale})`),
          opacity: hOp,
        }}>
          <AnimatedImage
            src="generated/agency-bold-iter2-pivot-arrow.png"
            width={400} height={400}
          />
        </div>

        {/* Arc decorator wrapping the hero */}
        <div style={{ ...pxStyle(2, cam), opacity: hOp }}>
          <ArcDecorator frame={fl} delay={6} cx={780} cy={600} r={240} />
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab2b1" />
        </div>

        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px) scale(${zoomScale})`,
        transformOrigin: "70% 40%",
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* ChromaticAberration wrapper during zoom exit */}
        <ChromaticAberration intensity={exitChroma}>
          <AbsoluteFill>
            {/* Z3 — PIVOT (left side, y=500 — NOT lower-third, more visual-integrated) */}
            <div style={{ position: "absolute", left: 100, top: 500 }}>
              <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
                <div style={{
                  fontFamily: oswald, fontSize: 140, fontWeight: 700, fontStyle: "italic",
                  color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "left center",
                  filter: `blur(${acBlur}px)`,
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
                }}>
                  PIVOT
                </div>
              </ChromaticAberration>
            </div>

            {/* OU MOURIR — CharStagger (NOT SplitReveal — iter1 bug fix) */}
            <div style={{ position: "absolute", left: 100, top: 670 }}>
              <CharStagger text="OU MOURIR" delay={6} fontSize={64} fontWeight={900}
                fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
                style={{ textShadow: EXTRUDE_LIGHT }} />
            </div>

            {/* Underline accent */}
            <UnderlineAccent frame={fl} delay={10} width={420} y={760} x={100} />

            {/* Tag — AB4: 22px min */}
            <div style={{
              position: "absolute", left: 100, top: 810,
              opacity: interpolate(fl, [14, 20], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              <span style={{ fontFamily: inter, fontSize: 22, color: WHITE, letterSpacing: "0.2em", opacity: 0.5 }}>
                STARTUP SURVIVAL
              </span>
            </div>

            {/* Lower filler: dots at y=1500 */}
            <div style={{
              position: "absolute", left: 100, top: 1500,
              display: "flex", gap: 12,
              opacity: interpolate(fl, [18, 24], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: i === 2 ? ACCENT : WHITE,
                  opacity: i === 2 ? 0.6 : 0.2,
                }} />
              ))}
            </div>
          </AbsoluteFill>
        </ChromaticAberration>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "FLEXIBILITÉ > VISION" (split-diagonal layout)
//  LEFT: dark (death cross), RIGHT: blue gradient (gears = adaptation)
//  EXIT: diagonal stripe wipe (agency-bold alternate transition)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  // Diagonal stripe wipe exit
  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 4]);
  const overlapGuard = interpolate(fl, [52, 54], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const cam = useCamera(frame, "ab2c2");

  // Gears entrance from right
  const gP = sp(fl, 4, FPS, SPRINGS.elastic);
  const gX = interpolate(gP, [0, 1], [200, 0]);
  const gOp = interpolate(gP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        opacity: overlapGuard,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — split background: left dark, right blue gradient */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Left side dark */}
          <div style={{
            position: "absolute", left: 0, top: 0, width: "50%", height: "100%",
            background: DARK,
          }} />
          {/* Right side blue gradient */}
          <div style={{
            position: "absolute", right: 0, top: 0, width: "50%", height: "100%",
            background: `linear-gradient(180deg, ${NAVY}, ${BLUE})`,
          }} />
          <Ghost t="ADAPT" f={fl} s="ab2g2" fs={280} x={20} y={250} c="rgba(255,255,255,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — grid on both sides */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid opacity={0.06} />
          <Dots f={fl} n={10} c="rgba(255,255,255,0.05)" sd="ab2d2" />
        </div>

        {/* Diagonal split line */}
        <DiagonalSplit frame={fl} delay={2} />

        {/* Z2 — Death cross LEFT (200px, stroke-only) */}
        <div style={{
          position: "absolute", left: 160, top: 500,
          ...pxStyle(2, cam),
        }}>
          <DeathCross frame={fl} size={200} delay={6} />
        </div>

        {/* Z2 — Gears icon RIGHT (350px) */}
        <div style={{
          position: "absolute", right: 80, top: 420,
          transform: pxT(2, cam, `translateX(${gX}px)`),
          opacity: gOp,
        }}>
          <AnimatedImage
            src="generated/agency-bold-iter2-gears.png"
            width={350} height={350}
          />
        </div>

        {/* Arc around gears */}
        <div style={{ ...pxStyle(2, cam), opacity: gOp }}>
          <ArcDecorator frame={fl} delay={8} cx={800} cy={600} r={220} color={BLUE_LIGHT} />
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(58,123,213,0.08)" sd="ab2b2" />
        </div>

        <LightLeak progress={llP} color={BLUE_LIGHT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Diagonal stripe wipe overlay (exit) */}
      {exitP > 0 && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 20,
          background: DARK,
          clipPath: `polygon(${interpolate(exitP, [0, 1], [-50, 110])}% 0%, ${interpolate(exitP, [0, 1], [-20, 140])}% 0%, ${interpolate(exitP, [0, 1], [-50, 110])}% 100%, ${interpolate(exitP, [0, 1], [-80, 80])}% 100%)`,
        }} />
      )}

      {/* Text — NO blur (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX}px, ${cam.wY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }) * overlapGuard,
      }}>
        {/* Z3 — FLEXIBILITÉ centered across the split */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}>
          <TextScramble text="FLEXIBILITÉ" delay={4} duration={18}
            fontSize={80} fontWeight={900} fontFamily={oswald} color={ACCENT}
            scrambleColor={WHITE}
            style={{ textShadow: `0 0 60px ${ACCENT}50, ${EXTRUDE_DARK}` }} />
        </div>

        {/* > VISION subtitle */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center" }}>
          <CharStagger text="> VISION" delay={16} fontSize={52} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="right" springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        {/* Underline centered */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 1100,
          width: interpolate(sp(fl, 20, FPS, SPRINGS.snappy), [0, 1], [0, 400]),
          height: 4, background: ACCENT, borderRadius: 2,
        }} />

        {/* Lower labels: MORT vs SURVIE */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1350,
          display: "flex", justifyContent: "space-around", padding: "0 120px",
        }}>
          {([
            { text: "S'ENTÊTER", color: DANGER, delay: 22 },
            { text: "PIVOTER", color: ACCENT, delay: 25 },
          ] as const).map((item) => {
            const tagP = sp(fl, item.delay, FPS, SPRINGS.snappy);
            return (
              <div key={item.text} style={{
                fontFamily: inter, fontSize: 26, fontWeight: 700,
                color: item.color, letterSpacing: "0.1em",
                opacity: interpolate(tagP, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(tagP, [0, 1], [15, 0])}px)`,
              }}>
                {item.text}
              </div>
            );
          })}
        </div>

        {/* Decorative line at y~1480 */}
        <div style={{
          position: "absolute", left: 540 - 250, top: 1480,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
          height: 1,
          background: `linear-gradient(90deg, transparent, ${WHITE}30, transparent)`,
        }} />
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SURVIE" (hero-center-large: sprout 500px)
//  Dark bg, sprout center, SURVIE text overlay below, service labels
//  AB5: stroke-only accents, pill containers
//  AB6: headline outside blur, Mode B fills full frame
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "ab2c3");

  // Sprout entrance (scale up from center)
  const sproutP = sp(fl, 2, FPS, SPRINGS.elastic);
  const sproutScale = interpolate(sproutP, [0, 1], [0.3, 1]);
  const sproutOp = interpolate(sproutP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Accent scale-explode for "SURVIE"
  const acP = sp(fl, 8, FPS, SPRINGS.slam);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Screen shake
  const shakeFrame = 12;
  const skD = Math.max(0, 1 - (fl - shakeFrame) / 10);
  const skX = fl >= shakeFrame ? Math.sin(fl * 4.2) * 4 * skD : 0;
  const skY = fl >= shakeFrame ? Math.cos(fl * 5.5) * 2.8 * skD : 0;

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {/* Background + visuals — HAS blur */}
      <AbsoluteFill style={{
        filter: `blur(${openBlur + exitBlur}px)`,
        transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
      }}>
        {/* Z0 — dark bg + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <Ghost t="GROW" f={fl} s="ab2g3" fs={320} x={-40} y={280} c="rgba(245,214,22,0.04)" fontFamily={oswald} />
        </div>

        {/* Z1 — grid */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Grid opacity={0.08} />
          <Dots f={fl} n={8} c="rgba(255,255,255,0.05)" sd="ab2d3" />
        </div>

        {/* Z2 — Sprout hero center-upper (500px) */}
        <div style={{
          position: "absolute",
          left: 540 - 250, top: 250,
          transform: pxT(2, cam, `scale(${sproutScale})`),
          transformOrigin: "center bottom",
          opacity: sproutOp,
        }}>
          <AnimatedImage
            src="generated/agency-bold-iter2-sprout.png"
            width={500} height={500}
          />
        </div>

        {/* Glow halo behind sprout */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 300,
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, ${ACCENT}15 0%, transparent 70%)`,
          ...pxStyle(2, cam),
          opacity: sproutOp * 0.6,
        }} />

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(245,214,22,0.07)" sd="ab2b3" />
        </div>

        <LightLeak progress={llP} color={ACCENT} />
        <ScanLineFlash progress={slP} />
      </AbsoluteFill>

      {/* Text — NO blur (AB6 FIX) */}
      <AbsoluteFill style={{
        transform: `translate(${cam.wX + skX}px, ${cam.wY + skY}px)`,
        opacity: interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" }),
      }}>
        {/* Z3 — SURVIE accent with ChromaticAberration */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}>
          <ChromaticAberration intensity={acP < 0.8 ? (1 - acP) * 1.5 : 0}>
            <div style={{
              fontFamily: oswald, fontSize: 120, fontWeight: 700, fontStyle: "italic",
              color: ACCENT, transform: `scale(${acScale})`, transformOrigin: "center center",
              opacity: acOp, display: "inline-block",
              textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, ${EXTRUDE_DARK}`,
            }}>
              SURVIE
            </div>
          </ChromaticAberration>
        </div>

        {/* ADAPTE-TOI subtitle */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 980, textAlign: "center" }}>
          <CharStagger text="ADAPTE-TOI" delay={14} fontSize={48} fontWeight={900}
            fontFamily={oswald} color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            style={{ display: "inline-flex", textShadow: EXTRUDE_LIGHT }} />
        </div>

        {/* Arc decorator */}
        <ArcDecorator frame={fl} delay={10} cx={540} cy={900} r={260} />

        {/* Service label banners LEFT-aligned (iter1 fix: not centered) */}
        <div style={{
          position: "absolute", right: 100, top: 1120,
          display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14,
        }}>
          {(["PIVOT", "ADAPT", "GROW"] as const).map((label, i) => {
            const lP = sp(fl, 18 + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={label} style={{
                background: WHITE,
                padding: "8px 32px",
                borderRadius: 24,
                transform: `translateX(${interpolate(lP, [0, 1], [200, 0])}px)`,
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

        {/* Decorative accent line at y~1380 */}
        <div style={{
          position: "absolute", left: 100, top: 1380,
          width: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 1], [0, 500]),
          height: 1,
          background: ACCENT, opacity: 0.2,
        }} />

        {/* Bottom tagline */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center",
          opacity: interpolate(fl, [30, 36], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontFamily: inter, fontSize: 20, color: WHITE, letterSpacing: "0.15em" }}>
            LA FLEXIBILITÉ BAT LA VISION
          </span>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const AgencyBoldIter2: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Persistent watermark */}
      <Watermark />

      {/* Post-process (BIBLE: ALWAYS) */}
      <Grain opacity={0.04} />
      <Vignette i={0.4} />
      <EdgeBlur intensity={30} />
    </AbsoluteFill>
  );
};
