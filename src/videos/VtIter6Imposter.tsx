/**
 * VtIter6Imposter — "They think you have it figured out" (velvet-throne)
 * FINAL iteration: ALL lessons applied —
 * - Thick limbs (≥35px thigh, ≥100px torso)
 * - 3-layer gradient backgrounds + figure backlight glow
 * - Ground planes (pedestal base, mirror frame, platform)
 * - Instant text reveal (opacity fade, no charGap)
 * - Varied compositions (centré-monumental / figure+objet / tiers-gauche)
 * - Major contextual props (crumbling pedestal / ornate mirror / theatrical mask)
 * - Thread element (cracks → light rays)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette } from "../lib/effects";

const { fontFamily: inter } = loadInter("normal", { weights: ["700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SIL = "#0d0d1a";
const SIL_MID = "#201540";
const SIL_LIGHT = "#2d1e55";
const HL = "#b8a0d4";
const ACCENT = "#5c2d91";
const ACCENT_DK = "#3d1566";
const FG = "#ffffff";

// ─── TIMING ─────────────────────────────────────────────────────────────────
const S1 = [0, 47] as const;
const S2 = [48, 95] as const;
const S3 = [96, 143] as const;

const sceneOp = (f: number, start: number, end: number) => {
  const enterEnd = start + 10;
  const exitStart = end - 9;
  if (f < start || f > end) return 0;
  if (f < enterEnd) return interpolate(f, [start, enterEnd], [0, 1]);
  if (f > exitStart) return Math.max(interpolate(f, [exitStart, end], [1, 0]), start === S3[0] ? 0.15 : 0);
  return 1;
};

const useZoomPan = (f: number, exitStart: number, exitEnd: number, scaleTo: number, panX: number) => {
  if (f < exitStart) return { scale: 1, tx: 0 };
  return {
    scale: interpolate(f, [exitStart, exitEnd], [1, scaleTo], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
    tx: interpolate(f, [exitStart, exitEnd], [0, panX], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
  };
};

// ─── 3-LAYER BACKGROUND ────────────────────────────────────────────────────
const ThreeLayerBg: React.FC<{ cx?: string; cy?: string }> = ({ cx = "50%", cy = "55%" }) => (
  <>
    {/* Z0a — ambient glow */}
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at ${cx} ${cy}, ${BG_LIGHT}44, transparent 65%)`,
    }} />
    {/* Z0b — figure backlight (brighter, tighter) */}
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at ${cx} ${cy}, ${BG_MID}bb, transparent 40%)`,
    }} />
    {/* Z0c — bottom darkening */}
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.35) 100%)",
    }} />
  </>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — PEDESTAL: Figure on crumbling pedestal (centré-monumental)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 38, 47, 2.5, -400);

  const ent = interpolate(fl, [0, 10], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.85 + ent * 0.15;
  const floatY = Math.sin(fl * 0.12) * 2.5;

  // Crack thread — growing cracks
  const crackProgress = interpolate(fl, [8, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Falling debris particles
  const debris = Array.from({ length: 6 }, (_, i) => {
    const startFrame = 15 + i * 4;
    const progress = Math.max(0, (fl - startFrame) / 20);
    return {
      x: 440 + (i % 2 === 0 ? -1 : 1) * (80 + i * 25),
      y: 1100 + progress * 200,
      rot: progress * (i % 2 === 0 ? 45 : -30),
      op: Math.max(0, 1 - progress * 1.5),
      size: 8 + i * 3,
      visible: fl > startFrame,
    };
  });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Z0 — 3-layer background with backlight on figure */}
        <AbsoluteFill style={{ background: BG }} />
        <ThreeLayerBg cx="50%" cy="52%" />

        {/* Z2-Z3 — Pedestal + Figure */}
        <div style={{
          position: "absolute", left: "50%", top: 320 + floatY,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 600 1250" width="600" height="1250">
            <defs>
              <linearGradient id="pedGrad" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="40%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
              <linearGradient id="pedTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ACCENT} />
                <stop offset="100%" stopColor={ACCENT_DK} />
              </linearGradient>
            </defs>

            {/* Pedestal — 3D isometric steps */}
            {/* Step 1 (bottom, widest) */}
            <path d="M 100,1150 L 100,1100 L 120,1080 L 480,1080 L 500,1100 L 500,1150 L 480,1170 L 120,1170 Z"
              fill="url(#pedGrad)" stroke={HL} strokeWidth="1" />
            <path d="M 100,1100 L 120,1080 L 480,1080 L 500,1100 L 480,1100 L 120,1100 Z"
              fill={ACCENT_DK} opacity="0.3" />
            {/* Step 2 */}
            <path d="M 140,1080 L 140,1020 L 160,1000 L 440,1000 L 460,1020 L 460,1080 L 440,1080 L 160,1080 Z"
              fill="url(#pedGrad)" stroke={HL} strokeWidth="1" />
            <path d="M 140,1020 L 160,1000 L 440,1000 L 460,1020 L 440,1020 L 160,1020 Z"
              fill={ACCENT_DK} opacity="0.3" />
            {/* Step 3 */}
            <path d="M 180,1000 L 180,940 L 200,920 L 400,920 L 420,940 L 420,1000 L 400,1000 L 200,1000 Z"
              fill="url(#pedGrad)" stroke={HL} strokeWidth="1" />
            <path d="M 180,940 L 200,920 L 400,920 L 420,940 L 400,940 L 200,940 Z"
              fill={ACCENT} opacity="0.25" />
            {/* Top platform */}
            <path d="M 210,920 L 210,870 L 230,850 L 370,850 L 390,870 L 390,920 L 370,920 L 230,920 Z"
              fill="url(#pedTop)" stroke={HL} strokeWidth="1.5" />

            {/* Cracks in pedestal — thread element */}
            <path d={`M 300,870 L 290,920 L 285,960 L 270,1000 L 260,1060`}
              stroke={HL} strokeWidth="1.5" fill="none" opacity={crackProgress * 0.6}
              strokeDasharray={`${crackProgress * 200}`} strokeDashoffset="0" />
            <path d={`M 320,870 L 335,930 L 345,980 L 360,1040`}
              stroke={HL} strokeWidth="1" fill="none" opacity={crackProgress * 0.4}
              strokeDasharray={`${crackProgress * 180}`} strokeDashoffset="0" />
            <path d={`M 280,950 L 250,970 L 230,990`}
              stroke={HL} strokeWidth="0.8" fill="none" opacity={crackProgress * 0.35}
              strokeDasharray={`${crackProgress * 80}`} strokeDashoffset="0" />

            {/* FIGURE — standing proud on top platform, THICK LIMBS */}
            <g transform="translate(300, 550)">
              {/* Head — large */}
              <ellipse cx="0" cy="-195" rx="40" ry="48" fill={SIL} />
              <path d="M -24,-155 C -18,-138 -8,-130 0,-128 C 8,-130 18,-138 24,-155" fill={SIL} />
              {/* Neck */}
              <rect x="-13" y="-132" width="26" height="22" rx="4" fill={SIL_MID} />

              {/* Torso — wide, confident posture (shoulders ≥120px) */}
              <path d="M -62,-110 C -70,-105 -74,-92 -72,-75 C -68,-48 -62,-18 -56,12 C -52,35 -46,55 -40,70 C -35,82 -26,88 -12,90 L 12,90 C 26,88 35,82 40,70 C 46,55 52,35 56,12 C 62,-18 68,-48 72,-75 C 74,-92 70,-105 62,-110 C 52,-116 32,-118 0,-118 C -32,-118 -52,-116 -62,-110 Z"
                fill={SIL} />
              {/* Suit lapels */}
              <path d="M -22,-110 L -12,-48 L 0,-38 L 12,-48 L 22,-110" stroke={HL} strokeWidth="2" fill="none" opacity="0.5" />
              {/* Tie */}
              <path d="M -8,-95 L -12,-30 L 0,-15 L 12,-30 L 8,-95 Z" fill={SIL_LIGHT} opacity="0.5" />
              {/* Torso lit face */}
              <path d="M -62,-110 C -66,-90 -60,-50 -52,-10 C -45,28 -38,60 -30,82 L 0,90 L 0,-118 C -32,-118 -52,-116 -62,-110 Z"
                fill={SIL_MID} opacity="0.15" />

              {/* Left arm — power pose, hand on hip (≥32px wide) */}
              <path d="M -65,-105 C -80,-96 -92,-80 -98,-58 C -104,-32 -102,-5 -95,18 C -90,35 -82,42 -72,38 C -65,32 -62,20 -65,5 C -68,-12 -70,-30 -68,-48 C -66,-65 -64,-82 -65,-98 Z"
                fill={SIL} />
              <path d="M -65,-105 C -78,-96 -90,-78 -96,-56" stroke={HL} strokeWidth="1.5" fill="none" opacity="0.4" />

              {/* Right arm — hanging with authority (≥32px wide) */}
              <path d="M 65,-105 C 80,-96 92,-80 98,-58 C 104,-32 108,0 106,32 C 104,60 98,82 90,98 C 84,108 76,110 70,105 C 65,98 63,85 66,68 C 70,48 72,25 72,0 C 72,-28 70,-55 68,-78 C 66,-92 65,-102 65,-105 Z"
                fill={SIL} />

              {/* Left leg (≥38px thigh) */}
              <path d="M -22,88 C -26,112 -32,142 -36,175 C -40,210 -40,245 -38,278 C -36,308 -32,335 -28,358 C -26,375 -24,390 -24,402 C -24,412 -28,420 -34,426 L -48,432 C -54,436 -52,444 -46,446 L -8,448 C -2,448 2,442 0,436 L -10,426 C -14,418 -16,406 -16,392 C -15,370 -14,346 -12,320 C -10,292 -10,262 -10,232 C -10,200 -12,170 -16,142 C -18,118 -22,98 -25,88 Z"
                fill={SIL} />
              <path d="M -24,92 C -28,115 -34,148 -38,185" stroke={HL} strokeWidth="1" fill="none" opacity="0.3" />

              {/* Right leg */}
              <path d="M 22,88 C 26,112 32,142 36,175 C 40,210 40,245 38,278 C 36,308 32,335 28,358 C 26,375 24,390 24,402 C 24,412 28,420 34,426 L 48,432 C 54,436 52,444 46,446 L 8,448 C 2,448 -2,442 0,436 L 10,426 C 14,418 16,406 16,392 C 15,370 14,346 12,320 C 10,292 10,262 10,232 C 10,200 12,170 16,142 C 18,118 22,98 25,88 Z"
                fill={SIL} />
            </g>

            {/* Ground shadow beneath pedestal */}
            <ellipse cx="300" cy="1190" rx="240" ry="30" fill="rgba(0,0,0,0.4)" />
          </svg>
        </div>

        {/* Falling debris */}
        {debris.map((d, i) => d.visible && (
          <div key={i} style={{
            position: "absolute", left: d.x, top: d.y,
            width: d.size, height: d.size * 0.7,
            background: SIL_MID, opacity: d.op * ent,
            transform: `rotate(${d.rot}deg)`, borderRadius: 2,
          }} />
        ))}

        {/* Z4 — Caption — instant reveal */}
        <div style={{
          position: "absolute", left: 86, top: 250,
          fontFamily: inter, fontWeight: 700, fontSize: 50,
          color: FG, lineHeight: 1.15, letterSpacing: -0.5,
          opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          They think you<br />have it figured out
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — MIRROR: Figure + distorted reflection (figure+objet-derrière)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 86, 95, 2.2, -300);

  const ent = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.8 + ent * 0.2;

  // Crack thread in mirror
  const mirrorCrack = interpolate(fl, [14, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <AbsoluteFill style={{ background: BG }} />
        <ThreeLayerBg cx="50%" cy="50%" />

        {/* Z2 — Giant ornate mirror frame */}
        <div style={{
          position: "absolute", left: "50%", top: 280,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 600 1200" width="600" height="1200">
            <defs>
              <linearGradient id="mirrorFrame" x1="0" y1="0" x2="1" y2="0.3">
                <stop offset="0%" stopColor={ACCENT} />
                <stop offset="50%" stopColor={ACCENT_DK} />
                <stop offset="100%" stopColor={SIL_MID} />
              </linearGradient>
              <radialGradient id="mirrorGlass" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={SIL_LIGHT} stopOpacity="0.3" />
                <stop offset="100%" stopColor={SIL} stopOpacity="0.1" />
              </radialGradient>
            </defs>

            {/* Mirror frame — ornate with arch top */}
            <path d="M 120,200 L 120,1050 C 120,1070 140,1080 160,1080 L 440,1080 C 460,1080 480,1070 480,1050 L 480,200 C 480,100 420,40 300,30 C 180,40 120,100 120,200 Z"
              fill="url(#mirrorFrame)" stroke={HL} strokeWidth="2.5" />
            {/* Inner mirror glass */}
            <path d="M 150,210 L 150,1040 C 150,1050 160,1055 170,1055 L 430,1055 C 440,1055 450,1050 450,1040 L 450,210 C 450,120 395,70 300,60 C 205,70 150,120 150,210 Z"
              fill="url(#mirrorGlass)" />

            {/* Decorative arch ornament at top */}
            <circle cx="300" cy="45" r="18" fill={ACCENT} stroke={HL} strokeWidth="1.5" />
            <path d="M 200,80 C 220,55 260,40 300,35 C 340,40 380,55 400,80"
              stroke={HL} strokeWidth="1.5" fill="none" opacity="0.5" />

            {/* REFLECTION inside mirror — smaller, hunched figure */}
            <g transform="translate(300, 600) scale(0.65)" opacity="0.45">
              {/* Reflection head — drooping */}
              <ellipse cx="0" cy="-140" rx="35" ry="40" fill={SIL_MID}
                transform="rotate(15, 0, -140)" />
              {/* Reflection torso — hunched */}
              <path d="M -50,-100 C -55,-92 -56,-80 -54,-65 C -50,-40 -45,-12 -40,15 C -36,38 -32,56 -28,68 C -24,78 -16,82 -5,83 L 5,83 C 16,82 24,78 28,68 C 32,56 36,38 40,15 C 45,-12 50,-40 54,-65 C 56,-80 55,-92 50,-100 C 40,-108 22,-112 0,-112 C -22,-112 -40,-108 -50,-100 Z"
                fill={SIL_MID} />
              {/* Reflection arms — hanging limp */}
              <path d="M -52,-95 C -65,-85 -75,-68 -80,-48 C -85,-22 -84,8 -80,35 C -76,55 -70,65 -62,60"
                stroke={HL} strokeWidth="1" fill={SIL_MID} opacity="0.3" />
              <path d="M 52,-95 C 65,-85 75,-68 80,-48 C 85,-22 84,8 80,35 C 76,55 70,65 62,60"
                stroke={HL} strokeWidth="1" fill={SIL_MID} opacity="0.3" />
              {/* Reflection legs */}
              <path d="M -18,80 L -22,160 L -28,240 L -35,280 L -15,282 L -8,240 L -5,160 Z" fill={SIL_MID} />
              <path d="M 18,80 L 22,160 L 28,240 L 35,280 L 15,282 L 8,240 L 5,160 Z" fill={SIL_MID} />
            </g>

            {/* Cracks in mirror glass — thread element */}
            <path d="M 300,400 L 290,450 L 275,520 L 260,580"
              stroke={HL} strokeWidth="1.5" fill="none" opacity={mirrorCrack * 0.5}
              strokeDasharray={`${mirrorCrack * 200}`} />
            <path d="M 300,400 L 320,470 L 340,530"
              stroke={HL} strokeWidth="1" fill="none" opacity={mirrorCrack * 0.35}
              strokeDasharray={`${mirrorCrack * 150}`} />
            <path d="M 300,400 L 280,430 L 255,450"
              stroke={HL} strokeWidth="0.8" fill="none" opacity={mirrorCrack * 0.3}
              strokeDasharray={`${mirrorCrack * 80}`} />

            {/* Mirror frame base — ground plane */}
            <path d="M 100,1080 L 100,1110 C 100,1125 150,1135 300,1135 C 450,1135 500,1125 500,1110 L 500,1080"
              fill={SIL_MID} stroke={HL} strokeWidth="1" />

            {/* Floor shadow */}
            <ellipse cx="300" cy="1150" rx="260" ry="25" fill="rgba(0,0,0,0.35)" />
          </svg>
        </div>

        {/* Z3 — REAL figure standing in FRONT of mirror, right of center */}
        <div style={{
          position: "absolute", left: "52%", top: 520,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="-80 -250 160 520" width="160" height="520">
            {/* Head */}
            <ellipse cx="0" cy="-195" rx="38" ry="44" fill={SIL} />
            <path d="M -22,-158 C -16,-142 -6,-135 0,-133 C 6,-135 16,-142 22,-158" fill={SIL} />
            <rect x="-12" y="-137" width="24" height="20" rx="4" fill={SIL_MID} />
            {/* Torso */}
            <path d="M -58,-115 C -65,-108 -68,-95 -66,-78 C -62,-50 -56,-20 -50,10 C -46,32 -40,50 -34,62 C -30,72 -22,76 -10,78 L 10,78 C 22,76 30,72 34,62 C 40,50 46,32 50,10 C 56,-20 62,-50 66,-78 C 68,-95 65,-108 58,-115 C 48,-120 28,-122 0,-122 C -28,-122 -48,-120 -58,-115 Z"
              fill={SIL} />
            <path d="M -20,-115 L -10,-50 L 0,-40 L 10,-50 L 20,-115" stroke={HL} strokeWidth="1.8" fill="none" opacity="0.5" />
            {/* Arms */}
            <path d="M -60,-110 C -74,-100 -85,-82 -90,-60 C -95,-32 -94,-2 -88,25 C -84,45 -76,55 -68,50 C -62,44 -60,32 -62,15 C -64,-5 -66,-25 -64,-48 C -62,-68 -62,-92 -60,-110 Z"
              fill={SIL} />
            <path d="M 60,-110 C 74,-100 85,-82 90,-60 C 95,-32 96,2 92,32 C 88,58 82,76 74,85 C 68,90 62,88 60,80 C 58,68 60,52 62,32 C 64,10 66,-15 66,-42 C 66,-68 64,-92 60,-110 Z"
              fill={SIL} />
            {/* Legs */}
            <path d="M -20,76 C -24,100 -28,130 -32,162 C -34,195 -34,228 -32,258 C -30,285 -26,308 -22,328 C -20,342 -18,355 -18,365 C -18,375 -22,382 -28,386 L -40,392 C -44,396 -42,402 -36,404 L -2,404 C 4,404 6,400 4,396 L -6,386 C -10,380 -12,370 -12,358 C -12,340 -10,318 -8,295 C -6,268 -6,240 -6,212 C -6,182 -8,155 -12,128 C -14,108 -18,90 -20,78 Z"
              fill={SIL} />
            <path d="M 20,76 C 24,100 28,130 32,162 C 34,195 34,228 32,258 C 30,285 26,308 22,328 C 20,342 18,355 18,365 C 18,375 22,382 28,386 L 40,392 C 44,396 42,402 36,404 L 2,404 C -4,404 -6,400 -4,396 L 6,386 C 10,380 12,370 12,358 C 12,340 10,318 8,295 C 6,268 6,240 6,212 C 6,182 8,155 12,128 C 14,108 18,90 20,78 Z"
              fill={SIL} />
          </svg>
        </div>

        {/* Z4 — Caption */}
        <div style={{
          position: "absolute", left: 86, top: 300,
          fontFamily: inter, fontWeight: 700, fontSize: 48,
          color: FG, lineHeight: 1.2, letterSpacing: -0.5,
          opacity: interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          The mirror knows
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — MASK: Figure dropping theatrical mask (tiers-gauche)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 134, 143, 2.0, -200);

  const ent = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideY = (1 - ent) * 50;

  // Mask falling away animation
  const maskDrop = interpolate(fl, [10, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const maskY = maskDrop * 120;
  const maskX = maskDrop * 80;
  const maskRot = maskDrop * 25;
  const maskOp = 1 - maskDrop * 0.6;

  // Thread: cracks transform to light rays
  const rayIntensity = interpolate(fl, [20, 35], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <AbsoluteFill style={{ background: BG }} />
        <ThreeLayerBg cx="35%" cy="50%" />

        {/* Z2-Z3 — Figure (tiers-gauche: 30% from left) + dropping mask */}
        <div style={{
          position: "absolute", left: "18%", top: 380 + slideY,
          opacity: ent,
        }}>
          <svg viewBox="0 0 550 1100" width="550" height="1100">
            {/* Light rays emanating from figure's face — thread resolution */}
            {rayIntensity > 0 && Array.from({ length: 8 }, (_, i) => {
              const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
              const len = 80 + rayIntensity * 120;
              return (
                <line key={i}
                  x1={225} y1={180}
                  x2={225 + Math.cos(angle) * len}
                  y2={180 + Math.sin(angle) * len}
                  stroke={HL} strokeWidth="1.5" opacity={rayIntensity * 0.4}
                />
              );
            })}

            {/* FIGURE — standing, arm extended (was holding mask) */}
            <g transform="translate(225, 420)">
              {/* Head — revealed face */}
              <ellipse cx="0" cy="-195" rx="40" ry="48" fill={SIL} />
              {/* Face glow — vulnerability revealed */}
              <ellipse cx="0" cy="-195" rx="30" ry="36"
                fill={BG_MID} opacity={rayIntensity * 0.3} />
              <rect x="-13" y="-152" width="26" height="22" rx="4" fill={SIL_MID} />

              {/* Torso */}
              <path d="M -62,-130 C -70,-125 -74,-112 -72,-95 C -68,-68 -62,-38 -56,-8 C -52,15 -46,35 -40,50 C -35,62 -26,68 -12,70 L 12,70 C 26,68 35,62 40,50 C 46,35 52,15 56,-8 C 62,-38 68,-68 72,-95 C 74,-112 70,-125 62,-130 C 52,-136 32,-138 0,-138 C -32,-138 -52,-136 -62,-130 Z"
                fill={SIL} />
              <path d="M -22,-130 L -12,-68 L 0,-58 L 12,-68 L 22,-130" stroke={HL} strokeWidth="2" fill="none" opacity="0.5" />

              {/* Left arm — extended outward holding (held) mask */}
              <path d="M -65,-125 C -82,-115 -100,-95 -115,-68 C -128,-40 -135,-8 -138,22 C -140,45 -135,58 -125,55 C -118,50 -112,38 -110,20 C -108,-2 -105,-25 -100,-48 C -95,-68 -88,-88 -78,-102 C -72,-112 -68,-120 -65,-125 Z"
                fill={SIL} />
              <path d="M -65,-125 C -80,-115 -98,-92 -112,-65" stroke={HL} strokeWidth="1.5" fill="none" opacity="0.4" />

              {/* Right arm — down */}
              <path d="M 65,-125 C 80,-116 92,-100 98,-78 C 104,-52 108,-22 106,8 C 104,35 98,55 90,68 C 84,78 76,80 70,75 C 65,68 63,55 66,38 C 70,18 72,-5 72,-30 C 72,-55 70,-78 68,-98 C 66,-112 65,-122 65,-125 Z"
                fill={SIL} />

              {/* Left leg */}
              <path d="M -22,68 C -26,92 -32,122 -36,155 C -40,190 -40,225 -38,258 C -36,288 -32,315 -28,338 C -26,355 -24,368 -24,380 C -24,390 -28,398 -34,404 L -48,410 C -54,414 -52,422 -46,424 L -8,425 C -2,425 2,420 0,414 L -10,404 C -14,398 -16,386 -16,372 C -15,352 -14,330 -12,305 C -10,278 -10,250 -10,222 C -10,192 -12,165 -16,138 C -18,115 -22,95 -25,78 Z"
                fill={SIL} />
              {/* Right leg */}
              <path d="M 22,68 C 26,92 32,122 36,155 C 40,190 40,225 38,258 C 36,288 32,315 28,338 C 26,355 24,368 24,380 C 24,390 28,398 34,404 L 48,410 C 54,414 52,422 46,424 L 8,425 C 2,425 -2,420 0,414 L 10,404 C 14,398 16,386 16,372 C 15,352 14,330 12,305 C 10,278 10,250 10,222 C 10,192 12,165 16,138 C 18,115 22,95 25,78 Z"
                fill={SIL} />

              {/* Ground shadow */}
              <ellipse cx="0" cy="430" rx="65" ry="14" fill="rgba(0,0,0,0.4)" />
            </g>

            {/* THEATRICAL MASK — falling away from figure */}
            <g transform={`translate(${80 - maskX}, ${250 + maskY}) rotate(${-maskRot})`}
              opacity={maskOp}>
              {/* Mask shape — confident smiling face */}
              <path d="M 0,-60 C -35,-58 -60,-40 -70,-15 C -80,15 -75,50 -55,75 C -35,100 -10,112 0,115 C 10,112 35,100 55,75 C 75,50 80,15 70,-15 C 60,-40 35,-58 0,-60 Z"
                fill={ACCENT} stroke={HL} strokeWidth="2" />
              {/* Eye holes */}
              <ellipse cx="-20" cy="-10" rx="12" ry="8" fill={SIL} />
              <ellipse cx="20" cy="-10" rx="12" ry="8" fill={SIL} />
              {/* Confident smile */}
              <path d="M -25,30 C -15,48 0,55 15,48 C 20,45 25,38 25,30"
                stroke={SIL} strokeWidth="3" fill="none" />
              {/* Cracks in mask — thread element resolution */}
              <path d="M -5,-30 L -10,0 L -15,30 L -20,60"
                stroke={HL} strokeWidth="1.5" fill="none" opacity="0.5" />
              <path d="M 10,-20 L 15,10 L 20,45"
                stroke={HL} strokeWidth="1" fill="none" opacity="0.35" />
            </g>

            {/* Mask shadow falling */}
            <ellipse cx={80 - maskX} cy={380 + maskY * 0.3}
              rx={40 - maskDrop * 10} ry={8}
              fill="rgba(0,0,0,0.2)" opacity={maskOp} />
          </svg>
        </div>

        {/* Z4 — Caption (right side) */}
        <div style={{
          position: "absolute", left: 550, top: 300,
          fontFamily: inter, fontWeight: 700, fontSize: 46,
          color: FG, lineHeight: 1.2, letterSpacing: -0.5,
          opacity: interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          maxWidth: 460,
        }}>
          Drop the mask.<br />Own your story.
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const VtIter6Imposter: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
