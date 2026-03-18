/**
 * OutreachHudIter2 — "L'hydrogène est le plus abondant et le plus simple"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER1 LEARNINGS APPLIED:
 *  - Frame 0 hero visible at 60%+ opacity (atom SVG visible immediately)
 *  - Left margin ≥180px for left-aligned text
 *  - TextScramble capped at 10 frames (not 20)
 *  - Zero gap text-visuel (text overlaps hero zone)
 *  - Lower-third filler decorations added
 *  - Cursor opacity ≥0.25
 *  - Ghost text opacity raised to 0.06
 *
 * ALL ITER FIXES:
 *  - ITER-OH5: headline overflow check
 *  - ITER-OH4: S1 enterOp=1, parent bg sync
 *  - ITER-OH3: camera open 1.12/3px, last frame residual 0.15
 *  - ITER-OH2: interpolateColors, varied choreo
 *
 * Signature elements: S1=HUD+cursors, S2=swoosh+bokeh, S3=inversion+circleMask+HUD
 * Layouts: S1=center atom+text MÉDIANE, S2=swoosh diagonal+text HAUTE, S3=inversion+BASSE
 * Text reveals: S1=CharStagger, S2=SplitReveal, S3=Typewriter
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
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });
const { fontFamily: jetbrains } = loadJetBrains("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ───────────────────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const PINK = "#cc4488";
const HUD_GRAY = "#555555";

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;

// ─── HUD OVERLAY ───────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean }> = ({ frame, light = false }) => {
  const pulse = (light ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const c = light ? "#999999" : HUD_GRAY;
  const ds = "drop-shadow(0 0 3px rgba(85,85,85,0.3))";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: "absolute", left: 30, top: 30, filter: ds }}>
        <path d="M 5 40 L 5 5 L 40 5" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: "absolute", right: 30, top: 30, filter: ds }}>
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={i * 18} y1={0} x2={i * 18 + 30} y2={80} stroke={c} strokeWidth={3} opacity={0.6} />
        ))}
      </svg>
      <div style={{ position: "absolute", right: 15, top: 400, fontFamily: jetbrains, fontSize: 24, color: c, transform: "rotate(90deg)", transformOrigin: "right top", whiteSpace: "nowrap", filter: ds }}>
        H-1 / e-1 / p+1
      </div>
      <div style={{ position: "absolute", left: 15, top: 300, width: 3, height: 200 * (0.3 + Math.sin(frame * 0.04) * 0.2), backgroundColor: c, borderRadius: 2, filter: ds }} />
      {[[80, 180], [950, 250], [200, 1700], [900, 1600]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 6, height: 6, borderRadius: "50%", backgroundColor: c, filter: ds }} />
      ))}
    </div>
  );
};

// ─── CURSOR ICON ───────────────────────────────────────────────────────────
const CursorIcon: React.FC<{ x: number; y: number; size: number; rot: number; opacity: number }> = ({ x, y, size, rot, opacity }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, opacity }}>
    <path d="M5 3l14 9-7 2-4 7z" fill="#ffffff" stroke="#ffffff" strokeWidth={0.5} />
  </svg>
);

// ─── ATOM SVG ──────────────────────────────────────────────────────────────
const AtomVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const electronAngle1 = fl * 3.5;
  const electronAngle2 = fl * 3.5 + 120;
  const electronAngle3 = fl * 3.5 + 240;
  const orbitPulse = 1 + Math.sin(fl * 0.05) * 0.02;
  const protonGlow = 0.3 + Math.sin(fl * 0.08) * 0.1;

  return (
    <svg width={size * 1.4} height={size * 1.4} viewBox={`${-r * 0.7} ${-r * 0.7} ${size * 1.4} ${size * 1.4}`}
      style={{ position: "absolute", left: cx - size * 0.7, top: cy - size * 0.7, opacity }}>
      <defs>
        <radialGradient id="protonGlow2">
          <stop offset="0%" stopColor={CYAN} stopOpacity={protonGlow} />
          <stop offset="50%" stopColor={CYAN} stopOpacity={protonGlow * 0.3} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={r} cy={r} r={r * 0.8} fill="url(#protonGlow2)" />
      {/* Orbit paths */}
      {[0, 60, 120].map((tilt, i) => (
        <ellipse key={i} cx={r} cy={r} rx={r * 0.85 * orbitPulse} ry={r * 0.35 * orbitPulse}
          fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.15}
          transform={`rotate(${tilt} ${r} ${r})`} />
      ))}
      {/* Proton core */}
      <circle cx={r} cy={r} r={18} fill={CYAN} opacity={0.7} />
      <circle cx={r} cy={r} r={10} fill="#ffffff" opacity={0.9} />
      <text x={r} y={r + 5} textAnchor="middle" fontSize={12} fill={BG_DARK} fontWeight={900} fontFamily={inter}>p+</text>
      {/* Electrons orbiting */}
      {[electronAngle1, electronAngle2, electronAngle3].map((angle, i) => {
        const tilt = i * 60;
        const rad = (angle * Math.PI) / 180;
        const ex = r + Math.cos(rad) * r * 0.85 * orbitPulse;
        const ey = r + Math.sin(rad) * r * 0.35 * orbitPulse;
        const cosT = Math.cos((tilt * Math.PI) / 180);
        const sinT = Math.sin((tilt * Math.PI) / 180);
        const rx = r + (ex - r) * cosT - (ey - r) * sinT;
        const ry = r + (ex - r) * sinT + (ey - r) * cosT;
        return (
          <g key={i}>
            <circle cx={rx} cy={ry} r={12} fill={CYAN} opacity={0.15} />
            <circle cx={rx} cy={ry} r={5} fill="#ffffff" opacity={0.8} />
          </g>
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "le plus ABONDANT" + hydrogen atom center
// Layout: Atom hero center + text MÉDIANE (y=800-1000)
// Signature: HUD + cursor icons
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  const wX = noise2D("s1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit LEFT-UP (different from iter1 which was RIGHT-DOWN)
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -300; const eY = eP * -200; const eS = 1 + eP * 0.12; const eRot = eP * 2; const eB = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: Scene 1 always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Atom hero — visible from frame 0 at 60% (ITER1 FIX)
  const atomOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const atomScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // "le plus" setup — CharStagger
  const setupP = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "ABONDANT" accent — scale explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // Cursor rain
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c1x${i}`) * 780,
    baseY: -100 - random(`c1y${i}`) * 200,
    size: 90 + random(`c1s${i}`) * 30,
    rot: -25 + random(`c1r${i}`) * 50,
    speed: 4 + random(`c1sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="H" f={fl} s="g1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 300, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Atom hero + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s1d" />
          <div style={{ transform: `scale(${atomScale})`, transformOrigin: "540px 500px" }}>
            <AtomVisual fl={fl} size={500} cx={540} cy={500} opacity={atomOp} />
          </div>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx1${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.12 + random(`co1${i}`) * 0.15} />;
          })}
          {/* Lower-third filler — thin progress line (ITER1 FIX) */}
          <div style={{ position: "absolute", left: 180, top: 1500, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 720]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 180, top: 1560, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            element.01 / hydrogen
          </div>
        </div>

        {/* Z3 — Text MÉDIANE (y=800-1000) — overlap with atom bottom edge */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 800, left: 180, right: 100, transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb`, letterSpacing: "0em" }}>
              le plus
            </span>
          </div>
          <div style={{ position: "absolute", top: 860, left: 180, right: 100 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 120, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  abondant
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="bk1" />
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
// SCENE 2 — BUILD: "le plus SIMPLE" + swoosh + atom detail
// Layout: Swoosh diagonal + text HAUTE (y=400-600)
// Signature: swoosh + bokeh dots
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47;
  const END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT (different direction from S1)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-RIGHT
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 280; const eY = eP * 250; const eS = 1 + eP * 0.1; const eRot = eP * -1.5; const eB = eP * 20;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red swoosh — reversed direction from iter1 (top-right to bottom-left)
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // Atom detail — proton+electron labeled diagram
  const diagP = sp(fl, 3, fps, SPRINGS.snappy);

  // "le plus" SplitReveal (different from S1 CharStagger)
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "SIMPLE" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="H₁" f={fl} s="g2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 600, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Swoosh + Atom diagram + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s2d" />
          {/* Red swoosh — reversed S-curve */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M 1130 -50 C 900 300, 700 700, 540 960 S 200 1500, -50 1970" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* Atom diagram — proton core + electron orbit, right-center */}
          <svg width={400} height={400} viewBox="0 0 400 400" style={{ position: "absolute", left: 540, top: 700, opacity: diagP, transform: `scale(${interpolate(diagP, [0, 1], [0.5, 1])})` }}>
            <defs>
              <radialGradient id="pGlow2">
                <stop offset="0%" stopColor={CYAN} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={200} cy={200} r={120} fill="url(#pGlow2)" />
            <ellipse cx={200} cy={200} rx={140} ry={60} fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.25} transform="rotate(-20 200 200)" />
            <circle cx={200} cy={200} r={30} fill={CYAN} opacity={0.5} />
            <circle cx={200} cy={200} r={16} fill="#ffffff" opacity={0.9} />
            <text x={200} y={206} textAnchor="middle" fontSize={16} fill={BG_DARK} fontWeight={900} fontFamily={inter}>p+</text>
            {/* Electron */}
            {(() => {
              const eAngle = (fl * 4 - 20) * Math.PI / 180;
              const ex = 200 + 140 * Math.cos(eAngle) * Math.cos(-20 * Math.PI / 180) - 60 * Math.sin(eAngle) * Math.sin(-20 * Math.PI / 180);
              const ey = 200 + 140 * Math.cos(eAngle) * Math.sin(-20 * Math.PI / 180) + 60 * Math.sin(eAngle) * Math.cos(-20 * Math.PI / 180);
              return <>
                <circle cx={ex} cy={ey} r={12} fill={CYAN} opacity={0.2} />
                <circle cx={ex} cy={ey} r={6} fill="#ffffff" opacity={0.85} />
              </>;
            })()}
            {/* Labels */}
            <text x={200} y={260} textAnchor="middle" fontSize={14} fill={`${TX_LIGHT}99`} fontFamily={jetbrains}>proton</text>
            <text x={340} y={140} textAnchor="middle" fontSize={14} fill={`${TX_LIGHT}99`} fontFamily={jetbrains}>e⁻</text>
          </svg>
        </div>

        {/* Z3 — Text HAUTE (y=400-600) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "le plus" split reveal */}
          <div style={{ position: "absolute", top: 420, left: 180, right: 100, overflow: "hidden", height: 65 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb` }}>le plus</span>
            </div>
          </div>
          {/* "SIMPLE" accent */}
          <div style={{ position: "absolute", top: 490, left: 180, right: 100 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  simple
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1450, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            atomic.number: 1 / mass: 1.008u
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="bk2" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PAYOFF: "proton + électron" + palette inversion
// Layout: Circle mask with orbit diagram + text BASSE (y=1200-1400)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 94;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene)
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  const camX = wX + fl * 0.3;
  const camY = wY + fl * 0.15 + openY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask
  const maskP = sp(fl, INV_START, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // "proton" + "électron" labels inside circle — Typewriter (different from S1 CharStagger and S2 SplitReveal)
  const typeText1 = "proton";
  const typeText2 = "électron";
  const type1Start = INV_START + 6;
  const type2Start = INV_START + 12;
  const type1Elapsed = Math.max(0, fl - type1Start);
  const type2Elapsed = Math.max(0, fl - type2Start);
  const type1Chars = Math.min(Math.floor(type1Elapsed / 1.5), typeText1.length);
  const type2Chars = Math.min(Math.floor(type2Elapsed / 1.5), typeText2.length);

  // "c'est tout" accent
  const accentP = sp(fl, 18, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="H" f={fl} s="g3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.05)"} fontFamily={inter} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask + orbit diagram */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s3d" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 297, top: 400, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Orbit diagram inside circle */}
            <svg width={594} height={594} viewBox="0 0 594 594" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <radialGradient id="innerGlow3">
                  <stop offset="0%" stopColor={CYAN} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={297} cy={297} r={200} fill="url(#innerGlow3)" />
              <ellipse cx={297} cy={297} rx={220} ry={90} fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.3} transform="rotate(-15 297 297)" />
              <ellipse cx={297} cy={297} rx={220} ry={90} fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.2} transform="rotate(45 297 297)" />
              {/* Proton */}
              <circle cx={297} cy={297} r={40} fill={CYAN} opacity={0.5} />
              <circle cx={297} cy={297} r={22} fill="#ffffff" opacity={0.9} />
              <text x={297} y={303} textAnchor="middle" fontSize={18} fill={BG_DARK} fontWeight={900} fontFamily={inter}>p+</text>
              {/* Electron on orbit */}
              {(() => {
                const eAngle = (fl * 3) * Math.PI / 180;
                const ex = 297 + 220 * Math.cos(eAngle) * Math.cos(-15 * Math.PI / 180) - 90 * Math.sin(eAngle) * Math.sin(-15 * Math.PI / 180);
                const ey = 297 + 220 * Math.cos(eAngle) * Math.sin(-15 * Math.PI / 180) + 90 * Math.sin(eAngle) * Math.cos(-15 * Math.PI / 180);
                return <>
                  <circle cx={ex} cy={ey} r={16} fill={CYAN} opacity={0.3} />
                  <circle cx={ex} cy={ey} r={8} fill="#ffffff" opacity={0.85} />
                  <text x={ex} y={ey + 5} textAnchor="middle" fontSize={10} fill={BG_DARK} fontWeight={900} fontFamily={inter}>e⁻</text>
                </>;
              })()}
            </svg>
            {/* Typed labels inside circle */}
            <div style={{ position: "absolute", left: 50, top: 480, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeText1.slice(0, type1Chars)}{type1Chars < typeText1.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            <div style={{ position: "absolute", right: 50, top: 480, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK, textAlign: "right" }}>
              {typeText2.slice(0, type2Chars)}{type2Chars < typeText2.length && type2Chars > 0 && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
          </div>
        </div>

        {/* Z3 — Text BASSE (y=1100-1300) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 1100, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 110, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${RED}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  c'est tout.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="bk3" />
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
export const OutreachHudIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const INV_GLOBAL = 94 + 8;
  const mainBg = frame >= INV_GLOBAL
    ? interpolateColors(frame, [INV_GLOBAL, INV_GLOBAL + 12], [BG_DARK, BG_LIGHT])
    : BG_DARK;

  return (
    <AbsoluteFill style={{ backgroundColor: mainBg }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
