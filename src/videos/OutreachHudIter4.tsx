/**
 * OutreachHudIter4 — "La dette technique est comme le cholestérol"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * ITER1-3 LEARNINGS APPLIED:
 *  - Frame 0 bright content at 0.8+ opacity (EKG line visible through blur)
 *  - Left margin ≥180px, right margin ≥160px for right-aligned
 *  - No TextScramble — CharStagger, SplitReveal, Typewriter
 *  - Scene exit complete BEFORE next scene enter (max 1f overlap)
 *  - SVG solid cores ≥8-10px radius
 *  - Lower-third filler at y=1400-1700
 *  - Ghost text opacity 0.06+, cursor opacity ≥0.25
 *
 * ALL ITER FIXES:
 *  - ITER-OH5: headline overflow (fontSize * 0.6 * charCount ≤ 880)
 *  - ITER-OH4: S1 enterOp=1, parent bg sync
 *  - ITER-OH3: camera open scale max 1.15, blur 3px, last frame residual 0.15
 *  - ITER-OH2: interpolateColors text sync
 *  - ITER-OH1: HUD strokes ≥3px, cursors 80-120px
 *
 * Layout variety (ALL DIFFERENT from iter1-3):
 *  S1: Text LEFT-ALIGNED BASSE (y=1200-1400), EKG heartbeat SVG
 *  S2: Text CENTER-ALIGNED HAUTE (y=400-600), debt meter SVG
 *  S3: Text RIGHT-ALIGNED MÉDIANE (y=900-1100), palette inversion + circle mask
 *
 * Signature: S1=HUD+swoosh, S2=bokeh+cursors, S3=inversion+circleMask+HUD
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
        DEBT-LVL / REF-01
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

// ─── EKG HEARTBEAT LINE ───────────────────────────────────────────────────
const EkgLine: React.FC<{ fl: number; fps: number; opacity: number }> = ({ fl, fps, opacity }) => {
  // Draw-on animation using stroke-dashoffset
  const drawP = sp(fl, 0, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const totalLen = 2200;
  const offset = totalLen * (1 - Math.min(drawP, 1));
  const pulseOp = 0.15 + Math.sin(fl * 0.12) * 0.05;

  return (
    <svg width={1080} height={400} viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 600, opacity }}>
      {/* Danger zone — red fill above threshold */}
      <rect x={0} y={0} width={1080} height={140} fill={RED} opacity={pulseOp} />
      <line x1={0} y1={140} x2={1080} y2={140} stroke={RED} strokeWidth={2} opacity={0.3} strokeDasharray="8 4" />
      {/* EKG heartbeat path */}
      <path
        d="M -20 200 L 120 200 L 160 200 L 200 180 L 240 220 L 280 200 L 340 200 L 370 60 L 400 340 L 430 120 L 460 200 L 540 200 L 580 200 L 620 180 L 660 220 L 700 200 L 760 200 L 790 50 L 820 350 L 850 110 L 880 200 L 960 200 L 1000 200 L 1040 190 L 1080 200 L 1120 200"
        fill="none" stroke={CYAN} strokeWidth={4} strokeLinecap="round"
        strokeDasharray={totalLen} strokeDashoffset={offset} opacity={0.9}
      />
      {/* Glow behind the line */}
      <path
        d="M -20 200 L 120 200 L 160 200 L 200 180 L 240 220 L 280 200 L 340 200 L 370 60 L 400 340 L 430 120 L 460 200 L 540 200 L 580 200 L 620 180 L 660 220 L 700 200 L 760 200 L 790 50 L 820 350 L 850 110 L 880 200 L 960 200 L 1000 200 L 1040 190 L 1080 200 L 1120 200"
        fill="none" stroke={CYAN} strokeWidth={12} strokeLinecap="round"
        strokeDasharray={totalLen} strokeDashoffset={offset} opacity={0.15} filter="blur(6px)"
      />
      {/* Flatline label */}
      <text x={80} y={170} fontFamily={jetbrains} fontSize={18} fill={`${RED}aa`}>DANGER ZONE</text>
      <text x={80} y={370} fontFamily={jetbrains} fontSize={16} fill={`${HUD_GRAY}80`}>debt.level.monitor</text>
    </svg>
  );
};

// ─── DEBT METER (test tube filling) ───────────────────────────────────────
const DebtMeter: React.FC<{ fl: number; fps: number; opacity: number }> = ({ fl, fps, opacity }) => {
  const fillP = sp(fl, 2, fps, { stiffness: 30, damping: 20, mass: 2 });
  const fillH = interpolate(fillP, [0, 1], [0, 480]);
  const dangerPulse = fl > 20 ? 0.4 + Math.sin(fl * 0.15) * 0.15 : 0;
  const bubbleY1 = 600 - fillH + Math.sin(fl * 0.2) * 8;
  const bubbleY2 = 600 - fillH * 0.6 + Math.cos(fl * 0.15) * 6;

  return (
    <svg width={200} height={700} viewBox="0 0 200 700" style={{ position: "absolute", left: 440, top: 750, opacity }}>
      {/* Test tube outline */}
      <rect x={40} y={80} width={120} height={540} rx={60} fill="none" stroke={TX_LIGHT} strokeWidth={3} opacity={0.25} />
      {/* Filled level */}
      <clipPath id="tubeMask4">
        <rect x={44} y={84} width={112} height={532} rx={56} />
      </clipPath>
      <rect x={44} y={620 - fillH} width={112} height={fillH} fill={RED} opacity={0.6 + dangerPulse} clipPath="url(#tubeMask4)" />
      {/* Bubbles inside */}
      {fillH > 50 && <circle cx={75} cy={bubbleY1} r={8} fill="#ffffff" opacity={0.15} />}
      {fillH > 100 && <circle cx={120} cy={bubbleY2} r={6} fill="#ffffff" opacity={0.1} />}
      {/* Scale markers */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={30} y1={600 - i * 120} x2={40} y2={600 - i * 120} stroke={TX_LIGHT} strokeWidth={2} opacity={0.3} />
          <text x={18} y={605 - i * 120} fontFamily={jetbrains} fontSize={12} fill={`${TX_LIGHT}60`} textAnchor="end">{i * 25}%</text>
        </g>
      ))}
      {/* Code block lines stacked */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const lineP = sp(fl, 4 + i * 3, fps, SPRINGS.snappy);
        const lineOp = interpolate(lineP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });
        const w = 50 + random(`cl${i}`) * 60;
        return (
          <rect key={i} x={170} y={180 + i * 45} width={w * lineOp} height={6} rx={3} fill={CYAN} opacity={lineOp * 0.5} />
        );
      })}
      {/* Label */}
      <text x={100} y={660} textAnchor="middle" fontFamily={jetbrains} fontSize={14} fill={`${HUD_GRAY}aa`}>TECH_DEBT</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "comme le CHOLESTÉROL" + EKG heartbeat
// Layout: Text LEFT-ALIGNED BASSE (y=1200-1400), EKG line full-width
// Signature: HUD + swoosh curve
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander — unique seeds for iter4 S1
  const wX = noise2D("i4s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("i4s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i4s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from bottom-right (ITER-OH3: scale max 1.15, blur 3px)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit LEFT-UP
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -320; const eY = eP * -180; const eS = 1 + eP * 0.12; const eRot = eP * 1.8; const eB = eP * 20;

  // Screen shake at IMPACT
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + fl * 0.5 + openX + eX + skX;
  const camY = wY + fl * 0.25 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ITER-OH4: S1 enterOp = 1
  const enterOp = 1;
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // EKG visible from frame 0 at 0.8+ (ITER learning: bright content at f0)
  const ekgOp = interpolate(fl, [0, 3], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Swoosh curve (red, bottom-left to top-right diagonal)
  const swooshP = sp(fl, 2, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // "comme le" setup — CharStagger enter
  const setupP = sp(fl, 5, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "CHOLESTÉROL" accent — scale explode (ITER-OH5: 11 chars → fontSize 100)
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg: ghost + glow */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="Rx" f={fl} s="i4g1" fs={500} x={-40} y={80} r={-5} c="rgba(224,68,40,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 200, top: 400, width: 500, height: 500, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — EKG hero + swoosh + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="i4s1d" />
          <EkgLine fl={fl} fps={fps} opacity={ekgOp} />
          {/* Red swoosh — diagonal bottom-left to top-right */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 1700 C 200 1200, 400 800, 540 600 S 800 200, 1130 -50" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.6} />
          </svg>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 180, top: 1550, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 720]), height: 2, backgroundColor: `${CYAN}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 180, top: 1610, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}80` }}>
            scan.01 / code-health
          </div>
        </div>

        {/* Z3 — Text LEFT-ALIGNED BASSE (y=1200-1400) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "comme le" setup */}
          <div style={{ position: "absolute", top: 1200, left: 180, right: 100, transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb`, letterSpacing: "0em" }}>
              comme le
            </span>
          </div>
          {/* "CHOLESTÉROL" accent — fontSize 100 (11 chars * 0.6 * 100 = 660 ≤ 880) */}
          <div style={{ position: "absolute", top: 1260, left: 180, right: 100 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 100, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  cholestérol
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={AMBER} sd="i4bk1" />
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
// SCENE 2 — BUILD: "trop ça TUE" + debt meter + cursors
// Layout: Text CENTER-ALIGNED HAUTE (y=400-600), debt meter right
// Signature: bokeh + cursor icons
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Wander — unique seeds
  const wX = noise2D("i4s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("i4s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i4s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — swing from LEFT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-90, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-RIGHT
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 300; const eY = eP * 250; const eS = 1 + eP * 0.1; const eRot = eP * -1.5; const eB = eP * 20;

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

  // Debt meter fill
  const meterOp = interpolate(sp(fl, 1, fps, SPRINGS.snappy), [0, 1], [0, 1]);

  // "trop ça" — SplitReveal
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [40, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "TUE" accent — big scale slam
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.5, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none";

  // Cursor rain (ITER-OH1: size 80-120px, opacity ≥0.25)
  const cursors = Array.from({ length: 5 }, (_, i) => ({
    baseX: 100 + random(`i4c2x${i}`) * 880,
    baseY: -120 - random(`i4c2y${i}`) * 200,
    size: 80 + random(`i4c2s${i}`) * 40,
    rot: -25 + random(`i4c2r${i}`) * 50,
    speed: 4 + random(`i4c2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="%" f={fl} s="i4g2" fs={450} x={150} y={200} r={3} c="rgba(224,68,40,0.06)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 700, width: 400, height: 400, background: `radial-gradient(circle, ${RED}18 0%, transparent 60%)`, borderRadius: "50%" }} />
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

        {/* Z2 — Debt meter + cursors + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="i4s2d" />
          <DebtMeter fl={fl} fps={fps} opacity={meterOp} />
          {/* Cursor rain */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`i4cx2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.15 + random(`i4co2${i}`) * 0.12} />;
          })}
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 100, top: 1500, width: interpolate(sp(fl, 4, fps, SPRINGS.gentle), [0, 1], [0, 880]), height: 2, backgroundColor: `${RED}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 100, top: 1560, fontFamily: jetbrains, fontSize: 16, color: `${HUD_GRAY}70` }}>
            debt.ratio: critical / refactor.needed
          </div>
        </div>

        {/* Z3 — Text CENTER-ALIGNED HAUTE (y=400-600) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "trop ça" — SplitReveal */}
          <div style={{ position: "absolute", top: 420, left: 100, right: 100, overflow: "hidden", height: 65, textAlign: "center" }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb` }}>trop ça</span>
            </div>
          </div>
          {/* "TUE" accent — huge, centered */}
          <div style={{ position: "absolute", top: 480, left: 100, right: 100, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 200, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.03em", textTransform: "lowercase" as const }}>
                  tue
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={AMBER} sd="i4bk2" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PAYOFF: "ton CARDIOLOGUE" + palette inversion + circle mask
// Layout: Text RIGHT-ALIGNED MÉDIANE (y=900-1100, right:160)
// Signature: palette inversion, circle mask, HUD
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Wander
  const wX = noise2D("i4s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("i4s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("i4s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — drop from TOP
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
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
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion (ITER-OH2: interpolateColors sync)
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — starts expanding at fl=2 (learning: don't wait until fl=8)
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // Stethoscope/wrench icon inside circle — Typewriter text
  const typeText = "refactoring";
  const typeStart = INV_START + 4;
  const typeElapsed = Math.max(0, fl - typeStart);
  const typeChars = Math.min(Math.floor(typeElapsed / 1.5), typeText.length);

  // "ton" + "CARDIOLOGUE" accent (ITER-OH5: 12 chars → fontSize 72)
  const accentP = sp(fl, 16, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  // "ton" label
  const tonP = sp(fl, 12, fps, SPRINGS.snappy);
  const tonOp = interpolate(tonP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const tonY = interpolate(tonP, [0, 1], [20, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="Rx" f={fl} s="i4g3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.05)" : "rgba(244,240,234,0.05)"} fontFamily={inter} />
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

        {/* Z2 — Circle mask + stethoscope/wrench icon + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="i4s3d" />
          {/* Circle mask portal */}
          <div style={{
            position: "absolute", left: 540 - 297, top: 250, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Stethoscope/wrench hybrid icon */}
            <svg width={594} height={594} viewBox="0 0 594 594" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <radialGradient id="innerGlow4">
                  <stop offset="0%" stopColor={CYAN} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={297} cy={297} r={200} fill="url(#innerGlow4)" />
              {/* Stethoscope earpieces */}
              <path d="M 230 180 C 230 120, 297 100, 297 160" fill="none" stroke={CYAN} strokeWidth={3} opacity={0.5} />
              <path d="M 364 180 C 364 120, 297 100, 297 160" fill="none" stroke={CYAN} strokeWidth={3} opacity={0.5} />
              <circle cx={230} cy={180} r={10} fill={CYAN} opacity={0.6} />
              <circle cx={364} cy={180} r={10} fill={CYAN} opacity={0.6} />
              {/* Tube down */}
              <path d="M 297 160 L 297 320 C 297 380, 340 400, 340 340" fill="none" stroke={CYAN} strokeWidth={3} opacity={0.4} />
              {/* Chest piece — wrench hybrid */}
              <circle cx={340} cy={340} r={35} fill="none" stroke={CYAN} strokeWidth={3} opacity={0.6} />
              <circle cx={340} cy={340} r={12} fill={CYAN} opacity={0.7} />
              <circle cx={340} cy={340} r={6} fill="#ffffff" opacity={0.9} />
              {/* Wrench handle cross */}
              <line x1={310} y1={370} x2={370} y2={310} stroke={CYAN} strokeWidth={3} opacity={0.3} />
              {/* Heartbeat mini inside */}
              <path d="M 260 420 L 280 420 L 290 395 L 300 445 L 310 410 L 330 420 L 340 420" fill="none" stroke={CYAN} strokeWidth={2.5} opacity={0.5} />
            </svg>
            {/* Typed label */}
            <div style={{ position: "absolute", left: 50, top: 500, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeText.slice(0, typeChars)}{typeChars < typeText.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
          </div>
          {/* Lower-third filler */}
          <div style={{ position: "absolute", left: 100, top: 1500, fontFamily: jetbrains, fontSize: 16, color: isLight ? `${TX_DARK}50` : `${HUD_GRAY}70` }}>
            diagnostic.complete / prescription: refactor
          </div>
        </div>

        {/* Z3 — Text RIGHT-ALIGNED MÉDIANE (y=900-1100, right:160) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "ton" label */}
          <div style={{ position: "absolute", top: 920, right: 160, transform: `translateY(${tonY}px)`, opacity: tonOp }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: txtColor, opacity: 0.75 }}>
              ton
            </span>
          </div>
          {/* "CARDIOLOGUE" accent — right-aligned */}
          <div style={{ position: "absolute", top: 975, right: 160, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "right center" }}>
                <span style={{ fontFamily: inter, fontSize: 72, fontWeight: 900, color: txtColor,
                  textShadow: isLight ? `0 0 40px ${CYAN}30` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  cardiologue.
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={isLight ? AMBER : TX_LIGHT} sd="i4bk3" />
        </div>
      </div>

      <HudLayer frame={fl} light={isLight} />
      <LightLeak progress={llP} color={CYAN} />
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
export const OutreachHudIter4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: Parent bg sync for palette inversion in last scene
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
