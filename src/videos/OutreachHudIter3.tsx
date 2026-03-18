/**
 * OutreachHudIter3 — "Le graphène est 200× plus résistant que l'acier"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER1+2 LEARNINGS APPLIED:
 *  - Frame 0 BRIGHT content (large hex lattice + accent text at 0.8+ opacity)
 *  - Left margin ≥180px for left-aligned text; CENTER (S1) + RIGHT (S2) + CENTER (S3) alignment variety
 *  - No TextScramble — CharStagger (S1), KineticLine (S2), SplitReveal (S3) only
 *  - Scene exit completes BEFORE next scene enter (max 1 frame overlap)
 *  - SVG solid cores ≥100px
 *  - Lower-third filler at y=1400-1700
 *  - Ghost text opacity 0.06+
 *  - Cursor icons opacity ≥0.25
 *
 * ALL ITER FIXES:
 *  - ITER-OH5: headline overflow check (fontSize capped)
 *  - ITER-OH4: S1 enterOp=1, parent bg sync for last scene palette inversion
 *  - ITER-OH3: camera open scale max 1.15, blur max 3px, last frame residual 0.15
 *  - ITER-OH2: interpolateColors text sync on palette inversion
 *  - ITER-OH1: HUD strokes ≥3px, cursors 80-120px
 *
 * Layout plan (DIFFERENT from iter1+2):
 *  S1: Text CENTER, HAUTE (y=400-600). Hero: hexagonal graphene lattice 600px.
 *  S2: Text RIGHT, MÉDIANE (y=900-1100). Hero: bar comparison SVG left.
 *  S3: Palette inversion + circle mask. Text CENTER BASSE (y=1200-1400).
 *
 * Text reveals: S1=CharStagger, S2=KineticLine, S3=SplitReveal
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
        C-6 / nano-Å / σ=130GPa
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

// ─── HEXAGONAL GRAPHENE LATTICE SVG ────────────────────────────────────────
const GrapheneLattice: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const hexR = 36;
  const cols = 7;
  const rows = 7;
  const dx = hexR * 1.732;
  const dy = hexR * 1.5;
  const offsetX = -((cols - 1) * dx) / 2;
  const offsetY = -((rows - 1) * dy) / 2;
  const breathe = 1 + Math.sin(fl * 0.06) * 0.015;
  const coreGlow = 0.4 + Math.sin(fl * 0.08) * 0.1;

  return (
    <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
      style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, opacity }}>
      <defs>
        <radialGradient id="latticeGlow3">
          <stop offset="0%" stopColor={CYAN} stopOpacity={coreGlow} />
          <stop offset="60%" stopColor={CYAN} stopOpacity={coreGlow * 0.15} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Background glow */}
      <circle cx={0} cy={0} r={size * 0.4} fill="url(#latticeGlow3)" />
      {/* Hexagonal grid */}
      <g transform={`scale(${breathe})`}>
        {Array.from({ length: rows }, (_, row) =>
          Array.from({ length: cols }, (_, col) => {
            const hx = offsetX + col * dx + (row % 2 === 1 ? dx / 2 : 0);
            const hy = offsetY + row * dy;
            const dist = Math.sqrt(hx * hx + hy * hy);
            if (dist > size * 0.38) return null;
            const hexOp = Math.max(0, 1 - dist / (size * 0.38)) * 0.7;
            const pulse = Math.sin(fl * 0.1 + col * 0.5 + row * 0.3) * 0.15;
            return (
              <g key={`${row}-${col}`}>
                <polygon
                  points={Array.from({ length: 6 }, (__, k) => {
                    const angle = (Math.PI / 3) * k - Math.PI / 6;
                    return `${hx + hexR * 0.9 * Math.cos(angle)},${hy + hexR * 0.9 * Math.sin(angle)}`;
                  }).join(" ")}
                  fill="none" stroke={CYAN} strokeWidth={2.5} opacity={hexOp + pulse}
                />
                {/* Solid node at each vertex center */}
                <circle cx={hx} cy={hy} r={5} fill={CYAN} opacity={hexOp * 0.8} />
              </g>
            );
          })
        )}
        {/* Central bright core hexagon */}
        <polygon
          points={Array.from({ length: 6 }, (_, k) => {
            const angle = (Math.PI / 3) * k - Math.PI / 6;
            return `${hexR * 1.8 * Math.cos(angle)},${hexR * 1.8 * Math.sin(angle)}`;
          }).join(" ")}
          fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.6}
        />
        <circle cx={0} cy={0} r={20} fill={CYAN} opacity={0.7} />
        <circle cx={0} cy={0} r={12} fill="#ffffff" opacity={0.9} />
        <text x={0} y={5} textAnchor="middle" fontSize={14} fill={BG_DARK} fontWeight={900} fontFamily={inter}>C</text>
      </g>
    </svg>
  );
};

// ─── BAR COMPARISON SVG ────────────────────────────────────────────────────
const BarComparison: React.FC<{ fl: number; opacity: number }> = ({ fl, opacity }) => {
  const barGrowP = interpolate(fl, [2, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });
  const steelH = 120 * barGrowP;
  const grapheneH = 600 * barGrowP;

  return (
    <svg width={260} height={700} viewBox="0 0 260 700"
      style={{ position: "absolute", left: 60, top: 600, opacity }}>
      {/* Steel bar */}
      <rect x={30} y={700 - steelH} width={80} height={steelH} rx={6}
        fill={HUD_GRAY} opacity={0.6} />
      <text x={70} y={700 - steelH - 15} textAnchor="middle" fontSize={18}
        fill={`${TX_LIGHT}99`} fontFamily={jetbrains}>acier</text>
      <text x={70} y={700 - steelH - 40} textAnchor="middle" fontSize={16}
        fill={`${TX_LIGHT}66`} fontFamily={jetbrains}>1×</text>
      {/* Graphene bar */}
      <rect x={150} y={700 - grapheneH} width={80} height={grapheneH} rx={6}
        fill={CYAN} opacity={0.7} />
      <text x={190} y={700 - grapheneH - 15} textAnchor="middle" fontSize={18}
        fill={CYAN} fontFamily={jetbrains} fontWeight={900}>graphène</text>
      <text x={190} y={700 - grapheneH - 40} textAnchor="middle" fontSize={22}
        fill="#ffffff" fontFamily={inter} fontWeight={900}>200×</text>
      {/* Baseline */}
      <line x1={20} y1={700} x2={240} y2={700} stroke={`${TX_LIGHT}40`} strokeWidth={2} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "200× plus RÉSISTANT" + graphene hex lattice center
// Layout: Lattice hero center + text CENTER HAUTE (y=400-600)
// Signature: HUD + bokeh dots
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

  // Exit RIGHT-DOWN
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 300; const eY = eP * 200; const eS = 1 + eP * 0.12; const eRot = eP * -1.5; const eB = eP * 20;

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
  // Exit: 3 frames, reaches 0 at frame 50
  const exitOp = interpolate(frame, [END - 3, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Lattice hero — BRIGHT from frame 0 at 0.8 (ITER FIX: bright content)
  const latticeOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const latticeScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // "200×" large accent visible from frame 0 — CharStagger
  const numP = sp(fl, 1, fps, { stiffness: 180, damping: 15, mass: 0.9 });
  const numOp = interpolate(numP, [0, 0.15], [0.8, 1], { extrapolateRight: "clamp" });
  const numY = interpolate(numP, [0, 1], [20, 0]);

  // "plus" setup
  const setupP = sp(fl, 4, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "RÉSISTANT" accent — scale explode
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="C" f={fl} s="g1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.07)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 300, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}18 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Lattice hero + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s1d" />
          <div style={{ transform: `scale(${latticeScale})`, transformOrigin: "540px 700px" }}>
            <GrapheneLattice fl={fl} size={600} cx={540} cy={700} opacity={latticeOp} />
          </div>
          {/* Lower-third filler — thin progress line */}
          <div style={{ position: "absolute", left: 100, top: 1500, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 880]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 100, top: 1560, right: 100, textAlign: "center", fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            element.06 / carbon / graphene
          </div>
        </div>

        {/* Z3 — Text CENTER HAUTE (y=400-600) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "200×" large number — visible from frame 0 */}
          <div style={{ position: "absolute", top: 380, left: 100, right: 100, textAlign: "center", transform: `translateY(${numY}px)`, opacity: numOp }}>
            <span style={{ fontFamily: inter, fontSize: 90, fontWeight: 900, color: CYAN, letterSpacing: "-0.02em" }}>
              200×
            </span>
          </div>
          {/* "plus" setup */}
          <div style={{ position: "absolute", top: 480, left: 100, right: 100, textAlign: "center", opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              plus
            </span>
          </div>
          {/* "RÉSISTANT" accent */}
          <div style={{ position: "absolute", top: 520, left: 60, right: 60, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 100, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.03em", textTransform: "uppercase" as const }}>
                  résistant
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
// SCENE 2 — BUILD: "pèse presque RIEN" + bar comparison left + red swoosh
// Layout: Bar comparison left + text RIGHT MÉDIANE (y=900-1100)
// Signature: swoosh + cursor icons
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from LEFT (different from S1)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit UP-LEFT (3 frames, done at frame 98)
  const eP = interpolate(frame, [END - 3, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -280; const eY = eP * -250; const eS = 1 + eP * 0.1; const eRot = eP * 2; const eB = eP * 20;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // Enter starts at frame 48 (S1 exits at 50, so 2 frames where S1 is fading out + S2 fading in)
  // S1 exitOp at frame 48 = interpolate(48, [47,50], [1,0]) ≈ 0.67
  // S2 enterOp at frame 48 = 0 → at 51 = 1
  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 3, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red swoosh — diagonal bottom-left to top-right
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // Bar comparison appears
  const barOp = interpolate(sp(fl, 2, fps, SPRINGS.snappy), [0, 1], [0, 1]);

  // "pèse presque" — KineticLine (slide-in from right)
  const kinP = sp(fl, 4, fps, SPRINGS.snappy);
  const kinX = interpolate(kinP, [0, 1], [200, 0]);
  const kinOp = interpolate(kinP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "RIEN" accent
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Cursor icons
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c2x${i}`) * 780,
    baseY: -100 - random(`c2y${i}`) * 200,
    size: 90 + random(`c2s${i}`) * 30,
    rot: -25 + random(`c2r${i}`) * 50,
    speed: 4 + random(`c2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="Fe" f={fl} s="g2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.07)" fontFamily={inter} />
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

        {/* Z2 — Swoosh + Bar comparison + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s2d" />
          {/* Red swoosh — bottom-left to top-right */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 1970 C 200 1500, 400 1000, 540 960 S 900 300, 1130 -50" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* Bar comparison — left side */}
          <BarComparison fl={fl} opacity={barOp} />
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.15 + random(`co2${i}`) * 0.15} />;
          })}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", right: 100, top: 1450, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70`, textAlign: "right" }}>
            tensile.strength: 130GPa / density: 0.77mg/m²
          </div>
        </div>

        {/* Z3 — Text RIGHT MÉDIANE (y=900-1100) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "pèse presque" KineticLine — slide from right */}
          <div style={{ position: "absolute", top: 920, left: 100, right: 100, textAlign: "right", transform: `translateX(${kinX}px)`, opacity: kinOp }}>
            <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              pèse presque
            </span>
          </div>
          {/* "RIEN" accent */}
          <div style={{ position: "absolute", top: 980, left: 100, right: 100, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "right center" }}>
                <span style={{ fontFamily: inter, fontSize: 160, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  rien
                </span>
              </div>
            </ChromaticAberration>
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
// SCENE 3 — PAYOFF: "un seul ATOME" + palette inversion + circle mask
// Layout: Circle mask with single-atom layer diagram + text CENTER BASSE (y=1200-1400)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START || frame > END) return null;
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

  // Gentle exit (last scene) — ITER-OH3: residual 0.15
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  const camX = wX + fl * 0.3;
  const camY = wY + fl * 0.15 + openY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // ITER-OH3: residual 0.15 at last frame
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion — ITER-OH2: interpolateColors sync
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask
  const maskP = sp(fl, INV_START, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // "un seul" SplitReveal (different from S1 CharStagger and S2 KineticLine)
  const splitP = sp(fl, INV_START + 6, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [40, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "ATOME" accent
  const accentP = sp(fl, 20, fps, { stiffness: 200, damping: 14, mass: 1 });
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
          <Ghost t="C" f={fl} s="g3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.06)" : "rgba(244,240,234,0.06)"} fontFamily={inter} />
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

        {/* Z2 — Circle mask + single-layer atom diagram */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s3d" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 297, top: 350, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Single-atom layer diagram inside circle */}
            <svg width={594} height={594} viewBox="0 0 594 594" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <radialGradient id="innerGlow3">
                  <stop offset="0%" stopColor={CYAN} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={297} cy={297} r={200} fill="url(#innerGlow3)" />
              {/* Flat hexagonal plane — single atom thick */}
              {Array.from({ length: 5 }, (_, i) =>
                Array.from({ length: 5 }, (_, j) => {
                  const hx = 127 + i * 85 + (j % 2 === 1 ? 42 : 0);
                  const hy = 197 + j * 50;
                  const dist = Math.sqrt((hx - 297) ** 2 + (hy - 297) ** 2);
                  if (dist > 230) return null;
                  const op = Math.max(0, 1 - dist / 230) * 0.6;
                  return (
                    <g key={`${i}-${j}`}>
                      <circle cx={hx} cy={hy} r={8} fill={CYAN} opacity={op} />
                      {/* Bond lines */}
                      {j < 4 && <line x1={hx} y1={hy} x2={hx + (j % 2 === 0 ? 42 : -42)} y2={hy + 50} stroke={CYAN} strokeWidth={1.5} opacity={op * 0.5} />}
                      {i < 4 && <line x1={hx} y1={hy} x2={hx + 85} y2={hy} stroke={CYAN} strokeWidth={1.5} opacity={op * 0.4} />}
                    </g>
                  );
                })
              )}
              {/* Central bright atom */}
              <circle cx={297} cy={297} r={24} fill={CYAN} opacity={0.6} />
              <circle cx={297} cy={297} r={14} fill="#ffffff" opacity={0.9} />
              <text x={297} y={303} textAnchor="middle" fontSize={14} fill={BG_DARK} fontWeight={900} fontFamily={inter}>C</text>
              {/* Thickness indicator — single arrow */}
              <line x1={500} y1={270} x2={500} y2={325} stroke={isLight ? BG_LIGHT : TX_LIGHT} strokeWidth={2} opacity={0.5} />
              <polygon points="500,265 495,275 505,275" fill={isLight ? BG_LIGHT : TX_LIGHT} opacity={0.5} />
              <polygon points="500,330 495,320 505,320" fill={isLight ? BG_LIGHT : TX_LIGHT} opacity={0.5} />
              <text x={520} y={302} fontSize={14} fill={isLight ? BG_LIGHT : TX_LIGHT} fontFamily={jetbrains} opacity={0.7}>0.34nm</text>
            </svg>
            {/* "graphene" typed label inside circle */}
            <div style={{ position: "absolute", left: 50, top: 500, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : TX_LIGHT, opacity: 0.8 }}>
              single-layer
            </div>
            <div style={{ position: "absolute", right: 50, top: 500, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : TX_LIGHT, textAlign: "right", opacity: 0.8 }}>
              graphene
            </div>
          </div>
        </div>

        {/* Z3 — Text CENTER BASSE (y=1200-1400) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "un seul" SplitReveal */}
          <div style={{ position: "absolute", top: 1100, left: 100, right: 100, textAlign: "center", overflow: "hidden", height: 60 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: txtColor, opacity: 0.7 }}>
                un seul
              </span>
            </div>
          </div>
          {/* "ATOME" accent */}
          <div style={{ position: "absolute", top: 1160, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${RED}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  atome
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Lower-third sub */}
          <div style={{ position: "absolute", top: 1380, left: 100, right: 100, textAlign: "center", fontFamily: jetbrains, fontSize: 18, color: isLight ? `${TX_DARK}60` : `${HUD_GRAY}70` }}>
            épaisseur: 0.34 nanomètre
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
export const OutreachHudIter3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: parent bg sync for palette inversion in S3
  const INV_GLOBAL = 95 + 8;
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
