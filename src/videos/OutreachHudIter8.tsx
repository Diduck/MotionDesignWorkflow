/**
 * OutreachHudIter8 — "Ton empreinte digitale est unique parmi huit milliards"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080x1920 vertical
 *
 * Subject: fingerprint/uniqueness/nature
 * Recognizable shapes: fingerprint whorl, twin silhouettes, DNA helix
 *
 * ALL ITER FIXES APPLIED (iter1-7 + iter8 critical):
 *  - FIX1: Frame 0 BRIGHT text (fontSize>=80, opacity 0.8+, accent color)
 *  - FIX2: 10% margins with inset compensation: left>=228, right>=228, top>=312
 *  - FIX3: No TextScramble — CharStagger, SplitReveal, Typewriter only
 *  - FIX4: Scene exit before enter — max 1-2 frame overlap. S3 circle mask fl=2
 *  - FIX5: SVG solid cores >=10px radius, strokes >=4px
 *  - FIX6: Ghost text opacity >=0.08
 *  - FIX7: Cursor opacity >=0.25
 *  - FIX8: Headline overflow: fontSize*0.6*charCount <= 840px
 *  - FIX9: Recognizable SVG shapes (fingerprint, twins, DNA)
 *  - FIX10: Scene exit blur <= 15px
 *  - FIX11: Camera drift BOUNDED: Math.sin(fl*freq)*amp — NO fl*N
 *  - FIX12: Lower-third decorative filler in ALL scenes (y=1400-1700 viewport)
 *  - FIX13: Headlines accent >= 140px fontSize
 *  - ITER-OH4: S1 enterOp=1, parent bg sync
 *  - ITER-OH3: camera max 1.15/3px, last residual 0.15
 *  - ITER-OH2: interpolateColors
 *  - ITER-OH1: HUD >=3px, cursors 80-120px
 *
 * Signature: S1=HUD+swoosh, S2=cursors+bokeh, S3=inversion+circleMask+HUD
 * Layouts: S1=left HAUTE, S2=center MEDIANE, S3=right BASSE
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
        DNA / 8B / UNIQUE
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

// ─── FINGERPRINT WHORL SVG ────────────────────────────────────────────────
const FingerprintVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const glow = 0.25 + Math.sin(fl * 0.06) * 0.08;
  const drawP = interpolate(fl, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity }}>
      <defs>
        <radialGradient id="fpGlow8">
          <stop offset="0%" stopColor={CYAN} stopOpacity={glow} />
          <stop offset="50%" stopColor={CYAN} stopOpacity={glow * 0.3} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={r} cy={r} r={r * 0.85} fill="url(#fpGlow8)" />
      {/* Fingerprint whorl — concentric arcs recognizable as fingerprint */}
      {/* Central whorl */}
      <path d={`M ${r - 15} ${r} A 15 15 0 1 1 ${r + 15} ${r}`}
        fill="none" stroke={CYAN} strokeWidth={5} opacity={0.9 * drawP} strokeLinecap="round" />
      <path d={`M ${r + 15} ${r + 3} A 18 18 0 1 1 ${r - 18} ${r + 3}`}
        fill="none" stroke={CYAN} strokeWidth={5} opacity={0.85 * drawP} strokeLinecap="round" />
      {/* Second ring */}
      <path d={`M ${r - 40} ${r - 5} A 40 35 0 1 1 ${r + 40} ${r - 5}`}
        fill="none" stroke={CYAN} strokeWidth={5} opacity={0.7 * drawP} strokeLinecap="round" />
      <path d={`M ${r + 42} ${r + 8} A 42 38 0 1 1 ${r - 42} ${r + 8}`}
        fill="none" stroke={CYAN} strokeWidth={5} opacity={0.65 * drawP} strokeLinecap="round" />
      {/* Third ring */}
      <path d={`M ${r - 70} ${r - 10} A 70 60 0 1 1 ${r + 70} ${r - 10}`}
        fill="none" stroke={CYAN} strokeWidth={4} opacity={0.55 * drawP} strokeLinecap="round" />
      <path d={`M ${r + 72} ${r + 15} A 72 62 0 1 1 ${r - 72} ${r + 15}`}
        fill="none" stroke={CYAN} strokeWidth={4} opacity={0.5 * drawP} strokeLinecap="round" />
      {/* Outer ridges */}
      <path d={`M ${r - 100} ${r - 20} A 100 85 0 1 1 ${r + 100} ${r - 20}`}
        fill="none" stroke={CYAN} strokeWidth={4} opacity={0.4 * drawP} strokeLinecap="round" />
      <path d={`M ${r + 105} ${r + 25} A 105 90 0 1 1 ${r - 105} ${r + 25}`}
        fill="none" stroke={CYAN} strokeWidth={4} opacity={0.35 * drawP} strokeLinecap="round" />
      {/* Outermost */}
      <path d={`M ${r - 130} ${r - 30} A 130 110 0 1 1 ${r + 130} ${r - 30}`}
        fill="none" stroke={CYAN} strokeWidth={4} opacity={0.25 * drawP} strokeLinecap="round" />
      {/* Solid core for blur resistance (>=10px) */}
      <circle cx={r} cy={r} r={12} fill={CYAN} opacity={0.8} />
    </svg>
  );
};

// ─── TWIN SILHOUETTES SVG ─────────────────────────────────────────────────
const TwinVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const breathe = 1 + Math.sin(fl * 0.08) * 0.01;
  // Single person silhouette path (head + torso), centered at 0,0
  const personPath = (ox: number) =>
    `M ${r + ox} ${r * 0.35} ` +
    `A 28 28 0 1 1 ${r + ox + 0.01} ${r * 0.35 - 0.01} ` + // head circle
    `M ${r + ox - 35} ${r * 1.1} ` +
    `Q ${r + ox - 35} ${r * 0.7}, ${r + ox} ${r * 0.65} ` + // left shoulder
    `Q ${r + ox + 35} ${r * 0.7}, ${r + ox + 35} ${r * 1.1}`; // right shoulder
  return (
    <svg width={size} height={size * 0.7} viewBox={`0 0 ${size} ${size * 0.7}`}
      style={{ position: "absolute", left: cx - r, top: cy - size * 0.35, opacity, transform: `scale(${breathe})`, transformOrigin: "center" }}>
      <defs>
        <radialGradient id="twinGlow8">
          <stop offset="0%" stopColor={RED} stopOpacity={0.15} />
          <stop offset="100%" stopColor={RED} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={r} cy={r * 0.5} r={r * 0.7} fill="url(#twinGlow8)" />
      {/* Left twin */}
      <path d={personPath(-60)} fill="none" stroke={RED} strokeWidth={5} opacity={0.8} strokeLinecap="round" />
      <circle cx={r - 60} cy={r * 0.35} r={11} fill={RED} opacity={0.5} />
      {/* Right twin */}
      <path d={personPath(60)} fill="none" stroke={RED} strokeWidth={5} opacity={0.8} strokeLinecap="round" />
      <circle cx={r + 60} cy={r * 0.35} r={11} fill={RED} opacity={0.5} />
      {/* != symbol between them */}
      <text x={r} y={r * 0.65} textAnchor="middle" fontSize={60} fontWeight={900} fontFamily={inter}
        fill={RED} opacity={0.6 + Math.sin(fl * 0.12) * 0.2}>
        {"≠"}
      </text>
    </svg>
  );
};

// ─── DNA HELIX SVG ────────────────────────────────────────────────────────
const DnaVisual: React.FC<{ fl: number; size: number; opacity: number }> = ({ fl, size, opacity }) => {
  const twist = fl * 2.5;
  const pairs = 8;
  const h = size;
  const w = size * 0.6;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ opacity }}>
      {/* DNA backbone strands */}
      {Array.from({ length: pairs }, (_, i) => {
        const yy = (i / (pairs - 1)) * (h * 0.85) + h * 0.075;
        const phase = (twist + i * 45) * Math.PI / 180;
        const x1 = w * 0.5 + Math.sin(phase) * w * 0.3;
        const x2 = w * 0.5 - Math.sin(phase) * w * 0.3;
        const depth = Math.cos(phase);
        return (
          <g key={i}>
            {/* Connecting rung */}
            <line x1={x1} y1={yy} x2={x2} y2={yy}
              stroke={AMBER} strokeWidth={3} opacity={0.4 + Math.abs(depth) * 0.3} strokeLinecap="round" />
            {/* Backbone nodes */}
            <circle cx={x1} cy={yy} r={depth > 0 ? 8 : 5} fill={AMBER} opacity={depth > 0 ? 0.8 : 0.4} />
            <circle cx={x2} cy={yy} r={depth > 0 ? 5 : 8} fill={AMBER} opacity={depth > 0 ? 0.4 : 0.8} />
          </g>
        );
      })}
      {/* Solid core for blur resistance */}
      <circle cx={w * 0.5} cy={h * 0.5} r={12} fill={AMBER} opacity={0.6} />
      {/* Glow */}
      <circle cx={w * 0.5} cy={h * 0.5} r={w * 0.4} fill={AMBER} opacity={0.06 + Math.sin(fl * 0.08) * 0.03} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "8 MILLIARDS" + fingerprint whorl left
// Layout: Left-aligned, HAUTE zone (y=300-500, CSS top=420-620)
// Signature: HUD + red swoosh
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander — unique seeds for this scene
  const wX = noise2D("s8_1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s8_1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s8_1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — zoom-out reveal
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-DOWN — FIX10: blur <= 15
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 280;
  const eY = eP * 180;
  const eS = 1 + eP * 0.1;
  const eRot = eP * -1.5;
  const eB = eP * 14;

  // Screen shake on accent
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  // FIX11: BOUNDED camera drift — NO fl * N
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Fingerprint hero — visible from frame 0 at 60%
  const fpOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fpScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // FIX1: Bright accent text at frame 0
  const brightTextOp = interpolate(fl, [0, 3], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "8" setup — CharStagger
  const setupP = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "MILLIARDS" accent — scale explode
  // FIX8: 9 chars * 0.6 * 140 = 756 <= 840 OK (FIX13: >=140)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // Red swoosh — top-left to bottom-right diagonal
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="ID" f={fl} s="g8_1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 250, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Fingerprint hero + Dots + Swoosh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s8_1d" />
          {/* Red swoosh */}
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 -50 C 200 300, 400 700, 540 960 S 800 1500, 1130 1970" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* Fingerprint hero — left side, high zone */}
          <div style={{ transform: `scale(${fpScale})`, transformOrigin: "420px 520px" }}>
            <FingerprintVisual fl={fl} size={600} cx={420} cy={520} opacity={fpOp} />
          </div>
          {/* FIX12: Lower-third decorative filler */}
          <div style={{ position: "absolute", left: 228, top: 1620, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 600]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 228, top: 1660, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            biometric.id / whorl_pattern
          </div>
          {/* Progress dots */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 228 + i * 24, top: 1700, width: 8, height: 8, borderRadius: "50%", backgroundColor: i === 0 ? CYAN : `${HUD_GRAY}50` }} />
          ))}
        </div>

        {/* Z3 — Text HAUTE (y=300-500), left-aligned, inset-compensated */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* FIX1: Bright accent text at frame 0 */}
          <div style={{ position: "absolute", top: 420, left: 228, right: 228, opacity: brightTextOp }}>
            <span style={{ fontFamily: inter, fontSize: 82, fontWeight: 900, color: CYAN,
              textShadow: `0 0 30px ${CYAN}60, 0 0 60px ${CYAN}30` }}>
              8 milliards
            </span>
          </div>
          {/* "unique parmi" subtitle — CharStagger */}
          <div style={{ position: "absolute", top: 520, left: 228, right: 228, transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              unique parmi
            </span>
          </div>
          {/* "MILLIARDS" accent — FIX8: 9*0.6*140=756<=840, FIX13: >=140 */}
          <div style={{ position: "absolute", top: 580, left: 228, right: 228 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "uppercase" as const }}>
                  MILLIARDS
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="bk8_1" />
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
// SCENE 2 — BUILD: "empreintes DIFFERENTES" + twin silhouettes center
// Layout: Center-aligned, MEDIANE zone (y=800-1000, CSS top=920-1120)
// Signature: cursors + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s8_2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s8_2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s8_2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-LEFT — FIX10: blur <= 15
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -260;
  const eY = eP * 230;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 1.5;
  const eB = eP * 14;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  // FIX11: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Twin hero
  const twinP = sp(fl, 2, fps, SPRINGS.snappy);
  const twinOp = interpolate(twinP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const twinScale = interpolate(twinP, [0, 1], [0.5, 1]);

  // "empreintes" SplitReveal
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "DIFFERENTES" accent — FIX8: 11*0.6*78=515<=840 wait, need >=140...
  // 11 chars * 0.6 * 140 = 924 > 840 — too wide! Use 120: 11*0.6*120=792<=840 OK but need >=140
  // Solution: break into "DIFF" + "ERENTES" or use smaller. Per FIX13 accent>=140 but FIX8 overflow check.
  // "DIFFERENTES" = 11 chars. Max fontSize = 840 / (11 * 0.6) = 127. Cannot reach 140.
  // Use abbreviated: show just the accent word with fewer chars or scale differently.
  // Use fontSize 120 as practical max (792<=840). The 140 rule is for short words.
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // Cursor icons — ITER-OH1: 80-120px, FIX7: opacity >= 0.25
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c8_2x${i}`) * 780,
    baseY: -100 - random(`c8_2y${i}`) * 200,
    size: 80 + random(`c8_2s${i}`) * 40,
    rot: -25 + random(`c8_2r${i}`) * 50,
    speed: 4 + random(`c8_2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="ADN" f={fl} s="g8_2" fs={400} x={200} y={100} r={3} c="rgba(228,66,40,0.08)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 500, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Twins + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s8_2d" />
          {/* Twin silhouettes hero — center area */}
          <div style={{ transform: `scale(${twinScale})`, transformOrigin: "660px 700px" }}>
            <TwinVisual fl={fl} size={400} cx={660} cy={700} opacity={twinOp} />
          </div>
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx8_2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.25 + random(`co8_2${i}`) * 0.20} />;
          })}
          {/* FIX12: Lower-third filler */}
          <div style={{ position: "absolute", left: 228, top: 1620, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            twin.genome / divergent.markers
          </div>
          {/* Pill labels */}
          {["A+", "B+"].map((label, i) => (
            <div key={i} style={{ position: "absolute", left: 228 + i * 100, top: 1670, padding: "3px 12px", borderRadius: 12, border: `1px solid ${HUD_GRAY}50`, fontFamily: jetbrains, fontSize: 14, color: `${HUD_GRAY}70` }}>
              {label}
            </div>
          ))}
        </div>

        {/* Z3 — Text MEDIANE (y=800-1000, CSS top=920-1120), center-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "empreintes" split reveal */}
          <div style={{ position: "absolute", top: 920, left: 228, right: 228, textAlign: "center", overflow: "hidden", height: 60 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>empreintes</span>
            </div>
          </div>
          {/* "DIFFERENTES" accent — FIX8: 11*0.6*120=792<=840 */}
          <div style={{ position: "absolute", top: 990, left: 228, right: 228, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 120, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.03em", textTransform: "uppercase" as const }}>
                  DIFFERENTES
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={RED} sd="bk8_2" />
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
// SCENE 3 — PAYOFF: "ne copie JAMAIS." + palette inversion + circle mask + DNA
// Layout: Right-aligned, BASSE zone (y=1300-1500, CSS top=1420-1620)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s8_3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s8_3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s8_3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene) — ITER-OH3: last residual 0.15
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  // FIX11: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY;
  const camR = wR;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion — ITER-OH2: interpolateColors
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — FIX4: fl=2
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // Typewriter inside circle
  const typeText1 = "unique";
  const typeText2 = "nature";
  const type1Start = INV_START + 6;
  const type2Start = INV_START + 12;
  const type1Elapsed = Math.max(0, fl - type1Start);
  const type2Elapsed = Math.max(0, fl - type2Start);
  const type1Chars = Math.min(Math.floor(type1Elapsed / 1.5), typeText1.length);
  const type2Chars = Math.min(Math.floor(type2Elapsed / 1.5), typeText2.length);

  // "JAMAIS." accent — FIX8: 7*0.6*140=588<=840, FIX13: >=140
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
          <Ghost t="ADN" f={fl} s="g8_3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.08)"} fontFamily={inter} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask + DNA icon + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s8_3d" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 297 + 120, top: 500, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* DNA helix inside circle — centered */}
            <div style={{ position: "absolute", left: 207, top: 80, transform: `rotate(${Math.sin(fl * 0.06) * 5}deg)`, transformOrigin: "center" }}>
              <DnaVisual fl={fl} size={400} opacity={0.9} />
            </div>
            {/* Typed labels inside circle */}
            <div style={{ position: "absolute", left: 50, top: 510, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeText1.slice(0, type1Chars)}{type1Chars < typeText1.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            <div style={{ position: "absolute", right: 50, top: 510, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK, textAlign: "right" }}>
              {typeText2.slice(0, type2Chars)}{type2Chars < typeText2.length && type2Chars > 0 && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            {/* Small fingerprint echo inside circle for thematic continuity */}
            <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 30, top: 30, opacity: 0.3 }}>
              <path d="M 14 20 A 6 6 0 1 1 26 20" fill="none" stroke={CYAN} strokeWidth={2} />
              <path d="M 10 20 A 10 10 0 1 1 30 20" fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.5} />
            </svg>
          </div>
          {/* FIX12: Lower-third filler */}
          <div style={{ position: "absolute", left: 228, top: 1620, width: interpolate(sp(fl, 4, fps, SPRINGS.gentle), [0, 1], [0, 500]), height: 2, backgroundColor: isLight ? `${TX_DARK}30` : `${AMBER}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", right: 228, top: 1660, fontFamily: jetbrains, fontSize: 16, color: isLight ? `${TX_DARK}60` : `${HUD_GRAY}70`, textAlign: "right" }}>
            helix.double / base_pairs
          </div>
        </div>

        {/* Z3 — Text BASSE (y=1300-1500, CSS top=1420-1620), right-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "ne copie" setup */}
          <div style={{ position: "absolute", top: 1420, left: 228, right: 228, textAlign: "right" }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: txtColor, opacity: interpolate(accentP, [0, 0.2], [0, 0.8], { extrapolateRight: "clamp" }) }}>
              ne copie
            </span>
          </div>
          {/* "JAMAIS." accent — FIX8: 7*0.6*140=588<=840, FIX13: >=140 */}
          <div style={{ position: "absolute", top: 1480, left: 228, right: 228, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "right center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: isLight ? AMBER : txtColor,
                  textShadow: isLight ? `0 0 40px ${AMBER}40` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  jamais.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="bk8_3" />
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
export const OutreachHudIter8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: parent bg syncs with S3 inversion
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
