/**
 * VtIter5Decisions — "35,000 decisions a day" (velvet-throne)
 * Iteration 5: All lessons — thick limbs (≥35px), ground planes, instant text reveal,
 * varied compositions (vue-plongeante / tiers-droit / interaction),
 * major contextual props (compass rose / balance scale / hourglass)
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
  if (f > exitStart) return interpolate(f, [exitStart, end], [1, 0]);
  return 1;
};

const useZoomPan = (f: number, exitStart: number, exitEnd: number, scaleTo: number, panX: number) => {
  if (f < exitStart) return { scale: 1, tx: 0 };
  return {
    scale: interpolate(f, [exitStart, exitEnd], [1, scaleTo], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
    tx: interpolate(f, [exitStart, exitEnd], [0, panX], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" }),
  };
};

// ─── REUSABLE: Thick figure standing ─────────────────────────────────────
const ThickFigureStanding: React.FC<{ cx?: number; cy?: number; scale?: number; lean?: number }> = ({
  cx = 0, cy = 0, scale = 1, lean = 0,
}) => (
  <g transform={`translate(${cx},${cy}) scale(${scale}) rotate(${lean})`}>
    {/* Head — large oval with jaw */}
    <ellipse cx="0" cy="-220" rx="42" ry="48" fill={SIL} />
    <path d="M -25,-178 C -20,-160 -10,-152 0,-150 C 10,-152 20,-160 25,-178" fill={SIL} />
    {/* Neck */}
    <rect x="-14" y="-155" width="28" height="25" rx="5" fill={SIL_MID} />
    {/* Torso — wide shoulders, tapered waist */}
    <path d="M -65,-130 C -72,-125 -75,-115 -73,-100 C -70,-75 -65,-45 -60,-15 C -56,10 -52,30 -48,48 C -44,62 -35,70 -20,72 L 20,72 C 35,70 44,62 48,48 C 52,30 56,10 60,-15 C 65,-45 70,-75 73,-100 C 75,-115 72,-125 65,-130 C 55,-135 35,-138 0,-138 C -35,-138 -55,-135 -65,-130 Z"
      fill={SIL} />
    {/* Suit lapels */}
    <path d="M -25,-130 L -15,-70 L 0,-60 L 15,-70 L 25,-130" stroke={HL} strokeWidth="2" fill="none" opacity="0.5" />
    {/* Tie */}
    <path d="M -8,-115 L -12,-50 L 0,-35 L 12,-50 L 8,-115 Z" fill={SIL_LIGHT} opacity="0.5" />
    {/* Torso lit face */}
    <path d="M -65,-130 C -68,-110 -62,-70 -55,-30 C -48,10 -42,45 -35,65 L 0,72 L 0,-138 C -35,-138 -55,-135 -65,-130 Z"
      fill={SIL_MID} opacity="0.12" />
    {/* Left arm */}
    <path d="M -68,-125 C -82,-118 -92,-105 -98,-85 C -104,-60 -106,-30 -104,0 C -102,28 -98,52 -92,72 C -88,85 -82,92 -74,88 C -68,82 -65,70 -66,55 C -68,35 -70,12 -70,-12 C -70,-38 -68,-60 -66,-80 C -64,-98 -65,-115 -68,-125 Z"
      fill={SIL} />
    <path d="M -68,-125 C -80,-118 -90,-102 -96,-82" stroke={HL} strokeWidth="1.5" fill="none" opacity="0.35" />
    {/* Right arm */}
    <path d="M 68,-125 C 82,-118 92,-105 98,-85 C 104,-60 106,-30 104,0 C 102,28 98,52 92,72 C 88,85 82,92 74,88 C 68,82 65,70 66,55 C 68,35 70,12 70,-12 C 70,-38 68,-60 66,-80 C 64,-98 65,-115 68,-125 Z"
      fill={SIL} />
    {/* Left leg */}
    <path d="M -30,70 C -34,95 -38,125 -40,158 C -42,192 -42,225 -40,258 C -38,288 -35,315 -32,338 C -30,355 -28,370 -28,382 C -28,392 -30,400 -34,405 L -48,412 C -52,416 -50,422 -45,424 L -10,425 C -4,425 0,420 -2,415 L -10,405 C -14,398 -16,388 -16,375 C -16,355 -15,332 -14,308 C -13,282 -12,255 -12,228 C -12,198 -14,170 -16,142 C -18,118 -22,96 -25,78 Z"
      fill={SIL} />
    {/* Right leg */}
    <path d="M 30,70 C 34,95 38,125 40,158 C 42,192 42,225 40,258 C 38,288 35,315 32,338 C 30,355 28,370 28,382 C 28,392 30,400 34,405 L 48,412 C 52,416 50,422 45,424 L 10,425 C 4,425 0,420 2,415 L 10,405 C 14,398 16,388 16,375 C 16,355 15,332 14,308 C 13,282 12,255 12,228 C 12,198 14,170 16,142 C 18,118 22,96 25,78 Z"
      fill={SIL} />
    {/* Shadow */}
    <ellipse cx="0" cy="430" rx="60" ry="12" fill="rgba(0,0,0,0.4)" />
  </g>
);

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CROSSROADS: Figure on compass rose (vue-plongeante)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S1[0];
  if (f < S1[0] || f > S1[1]) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 38, 47, 2.5, -400);

  const ent = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.82 + ent * 0.18;
  const floatY = Math.sin(fl * 0.1) * 3;

  // Question mark particles
  const qMarks = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + fl * 0.02;
    const r = 280 + Math.sin(fl * 0.05 + i) * 40;
    return {
      x: 540 + Math.cos(angle) * r,
      y: 800 + Math.sin(angle) * r * 0.6,
      op: 0.15 + Math.sin(fl * 0.08 + i * 2) * 0.1,
      rot: fl * 2 + i * 45,
    };
  });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Z0 — BG */}
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 50% 55%, #4a1a6b, #2a0845, #0d0520)",
        }} />

        {/* Z1-Z3 — Compass rose + Figure */}
        <div style={{
          position: "absolute", left: "50%", top: 380 + floatY,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 800 1100" width="800" height="1100">
            <defs>
              <linearGradient id="compassGrad" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="60%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
              <radialGradient id="compassGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#5c2d9133" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Compass platform — circular stone base (vue plongeante = ellipse) */}
            <ellipse cx="400" cy="750" rx="380" ry="200" fill="url(#compassGrad)"
              stroke={HL} strokeWidth="2" />
            {/* Inner ring */}
            <ellipse cx="400" cy="750" rx="300" ry="160" fill="none"
              stroke={ACCENT} strokeWidth="1.5" opacity="0.4" />
            {/* Compass glow */}
            <ellipse cx="400" cy="750" rx="350" ry="185" fill="url(#compassGlow)" />

            {/* Cardinal direction arrows */}
            {/* North */}
            <path d="M 400,555 L 415,620 L 400,610 L 385,620 Z" fill={HL} opacity="0.7" />
            <line x1="400" y1="555" x2="400" y2="480" stroke={HL} strokeWidth="2" opacity="0.5" />
            {/* South */}
            <path d="M 400,945 L 415,880 L 400,890 L 385,880 Z" fill={ACCENT} opacity="0.5" />
            <line x1="400" y1="945" x2="400" y2="1020" stroke={ACCENT} strokeWidth="1.5" opacity="0.3" />
            {/* East */}
            <path d="M 695,750 L 630,735 L 640,750 L 630,765 Z" fill={HL} opacity="0.6" />
            <line x1="695" y1="750" x2="770" y2="750" stroke={HL} strokeWidth="1.5" opacity="0.4" />
            {/* West */}
            <path d="M 105,750 L 170,735 L 160,750 L 170,765 Z" fill={ACCENT} opacity="0.5" />
            <line x1="105" y1="750" x2="30" y2="750" stroke={ACCENT} strokeWidth="1.5" opacity="0.3" />

            {/* Diagonal arrows — NE, NW, SE, SW */}
            {[
              { x: 620, y: 610, rot: 45 },
              { x: 180, y: 610, rot: -45 },
              { x: 620, y: 890, rot: 135 },
              { x: 180, y: 890, rot: -135 },
            ].map((a, i) => (
              <line key={i} x1="400" y1="750" x2={a.x} y2={a.y}
                stroke={ACCENT_DK} strokeWidth="1" opacity="0.3" strokeDasharray="6 4" />
            ))}

            {/* Center ornament ring */}
            <circle cx="400" cy="720" r="20" fill="none" stroke={HL} strokeWidth="1.5" opacity="0.5" />
            <circle cx="400" cy="720" r="8" fill={ACCENT} opacity="0.6" />

            {/* FIGURE — standing at compass center */}
            <ThickFigureStanding cx={400} cy={500} scale={0.85} />

            {/* Platform edge shadow — ground plane */}
            <ellipse cx="400" cy="960" rx="390" ry="40"
              fill="rgba(0,0,0,0.35)" />
          </svg>
        </div>

        {/* Z1 — Question marks floating */}
        {qMarks.map((q, i) => (
          <div key={i} style={{
            position: "absolute", left: q.x, top: q.y,
            opacity: q.op * ent,
            transform: `rotate(${q.rot}deg)`,
            color: HL, fontSize: 28, fontFamily: inter, fontWeight: 700,
          }}>?</div>
        ))}

        {/* Z4 — Caption — instant reveal (charGap 0) */}
        <div style={{
          position: "absolute", left: 86, top: 260,
          fontFamily: inter, fontWeight: 700, fontSize: 50,
          color: FG, lineHeight: 1.15, letterSpacing: -0.5,
          opacity: interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          35,000 decisions a day
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — SCALES: Figure leaning on tilted balance (tiers-droit)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S2[0];
  if (f < S2[0] || f > S2[1]) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 86, 95, 2.2, -300);

  const ent = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.78 + ent * 0.22;

  // Scale tilt animation
  const tilt = interpolate(fl, [6, 20], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 60% 50%, #3d1566, #1a0a3d, #0d0520)",
        }} />

        {/* Z2-Z3 — Balance scale + figure (offset right: figure at 60%) */}
        <div style={{
          position: "absolute", left: "50%", top: 320,
          transform: `translateX(-30%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 700 1200" width="700" height="1200">
            <defs>
              <linearGradient id="scalePost" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="50%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
            </defs>

            {/* Scale base plate — ground plane */}
            <path d="M 200,1100 C 200,1080 250,1060 350,1060 C 450,1060 500,1080 500,1100 L 500,1130 C 500,1145 450,1160 350,1160 C 250,1160 200,1145 200,1130 Z"
              fill="url(#scalePost)" stroke={HL} strokeWidth="1.2" />

            {/* Central pillar */}
            <rect x="335" y="200" width="30" height="860" rx="4" fill="url(#scalePost)"
              stroke={HL} strokeWidth="1" />

            {/* Beam — tilted */}
            <g transform={`rotate(${tilt}, 350, 200)`}>
              {/* Beam bar */}
              <rect x="80" y="190" width="540" height="20" rx="5" fill={SIL_MID}
                stroke={HL} strokeWidth="1" />
              {/* Fulcrum triangle */}
              <path d="M 335,190 L 350,160 L 365,190 Z" fill={ACCENT} stroke={HL} strokeWidth="1" />

              {/* Left pan — heavy (overflowing with question marks) */}
              <g>
                <line x1="120" y1="210" x2="120" y2="320" stroke={HL} strokeWidth="1.2" />
                <path d="M 50,320 C 50,310 80,300 120,300 C 160,300 190,310 190,320 L 185,370 C 185,385 160,395 120,395 C 80,395 55,385 55,370 Z"
                  fill={SIL_MID} stroke={HL} strokeWidth="1" />
                {/* Question marks overflowing */}
                {[
                  { x: 100, y: 285 }, { x: 140, y: 290 }, { x: 110, y: 265 },
                  { x: 130, y: 270 }, { x: 90, y: 275 }, { x: 150, y: 280 },
                  { x: 120, y: 250 },
                ].map((q, i) => (
                  <text key={i} x={q.x} y={q.y} textAnchor="middle" fill={HL}
                    fontSize="22" fontFamily={inter} fontWeight="700"
                    opacity={0.5 + Math.sin(fl * 0.1 + i) * 0.2}>?</text>
                ))}
              </g>

              {/* Right pan — empty (floating up due to tilt) */}
              <g>
                <line x1="580" y1="210" x2="580" y2="320" stroke={HL} strokeWidth="1.2" />
                <path d="M 510,320 C 510,310 540,300 580,300 C 620,300 650,310 650,320 L 645,370 C 645,385 620,395 580,395 C 540,395 515,385 515,370 Z"
                  fill={SIL_MID} stroke={HL} strokeWidth="1" opacity="0.6" />
              </g>
            </g>

            {/* Figure leaning on pillar — exhausted */}
            <g transform="translate(420, 520)">
              {/* Head — drooping */}
              <ellipse cx="0" cy="-180" rx="40" ry="46" fill={SIL}
                transform="rotate(10, 0, -180)" />
              <rect x="-12" y="-138" width="24" height="22" rx="4" fill={SIL_MID} />
              {/* Torso — leaning right against pillar */}
              <path d="M -58,-115 C -65,-108 -68,-95 -65,-78 C -62,-55 -58,-28 -54,0 C -50,25 -46,45 -42,60 C -38,72 -30,78 -15,80 L 25,80 C 38,76 45,68 48,55 C 52,38 55,15 57,-10 C 60,-38 62,-62 63,-82 C 65,-98 60,-108 52,-115 C 42,-120 25,-122 0,-122 C -28,-122 -48,-118 -58,-115 Z"
                fill={SIL} />
              <path d="M -20,-115 L -10,-55 L 0,-45 L 10,-55 L 20,-115" stroke={HL} strokeWidth="1.8" fill="none" opacity="0.45" />
              {/* Left arm — hanging down */}
              <path d="M -60,-110 C -75,-102 -88,-88 -95,-68 C -102,-42 -105,-12 -103,18 C -100,45 -95,68 -88,85 C -83,96 -76,100 -70,95 C -65,88 -62,75 -64,58 C -66,38 -68,15 -68,-10 C -68,-35 -66,-58 -64,-78 C -62,-92 -62,-105 -60,-110 Z"
                fill={SIL} />
              {/* Right arm — resting on pillar */}
              <path d="M 55,-110 C 68,-102 78,-88 82,-68 C 86,-48 85,-28 80,-10 C 76,5 70,15 62,18 C 55,20 50,15 50,5 C 50,-8 54,-22 58,-38 C 62,-55 64,-72 62,-88 C 60,-100 58,-108 55,-110 Z"
                fill={SIL} />
              {/* Left leg */}
              <path d="M -25,78 C -30,100 -35,128 -38,160 C -40,195 -40,228 -38,260 C -36,290 -32,316 -28,338 C -26,355 -24,368 -24,378 C -24,388 -26,396 -30,402 L -42,408 C -46,412 -44,418 -38,420 L -5,420 C 0,420 3,416 1,412 L -8,402 C -12,395 -14,385 -14,372 C -13,352 -12,330 -10,305 C -8,278 -8,250 -8,222 C -8,192 -10,165 -14,138 C -16,115 -20,95 -22,82 Z"
                fill={SIL} />
              {/* Right leg */}
              <path d="M 25,78 C 30,100 35,128 38,160 C 40,195 40,228 38,260 C 36,290 32,316 28,338 C 26,355 24,368 24,378 C 24,388 26,396 30,402 L 42,408 C 46,412 44,418 38,420 L 5,420 C 0,420 -3,416 -1,412 L 8,402 C 12,395 14,385 14,372 C 13,352 12,330 10,305 C 8,278 8,250 8,222 C 8,192 10,165 14,138 C 16,115 20,95 22,82 Z"
                fill={SIL} />
              {/* Ground shadow */}
              <ellipse cx="0" cy="425" rx="55" ry="10" fill="rgba(0,0,0,0.35)" />
            </g>
          </svg>
        </div>

        {/* Z4 — Caption (left side for tiers-droit) */}
        <div style={{
          position: "absolute", left: 86, top: 320,
          fontFamily: inter, fontWeight: 700, fontSize: 48,
          color: FG, lineHeight: 1.2, letterSpacing: -0.5,
          opacity: interpolate(fl, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          maxWidth: 420,
        }}>
          Your brain is fried<br />before noon
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — CLARITY: Figure inside hourglass (interaction)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S3[0];
  if (f < S3[0] || f > S3[1]) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 134, 143, 2.0, -200);

  const ent = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideY = (1 - ent) * 60;

  // Sand particles falling
  const sandParticles = Array.from({ length: 15 }, (_, i) => {
    const phase = (fl * 4 + i * 30) % 400;
    const x = 390 + noise2D(`sand${i}`, fl * 0.05, i) * 15;
    const y = 350 + phase;
    const visible = phase < 300 && fl > 8;
    return { x, y, visible, size: 2 + Math.random() };
  });

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 45% 50%, #4a1a6b, #2a0845, #1a0530)",
        }} />

        {/* Z2-Z3 — Hourglass + Figure inside */}
        <div style={{
          position: "absolute", left: "50%", top: 280 + slideY,
          transform: "translateX(-55%)",
          opacity: ent, width: 550, height: 1300,
        }}>
          <svg viewBox="0 0 550 1300" width="550" height="1300">
            <defs>
              <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="0.5">
                <stop offset="0%" stopColor={SIL_LIGHT} stopOpacity="0.8" />
                <stop offset="50%" stopColor={SIL_MID} stopOpacity="0.6" />
                <stop offset="100%" stopColor={SIL} stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Hourglass top frame */}
            <rect x="100" y="40" width="350" height="30" rx="8" fill={SIL_MID}
              stroke={HL} strokeWidth="1.5" />
            {/* Hourglass bottom frame */}
            <rect x="100" y="1200" width="350" height="30" rx="8" fill={SIL_MID}
              stroke={HL} strokeWidth="1.5" />

            {/* Upper bulb */}
            <path d="M 140,70 C 130,120 120,200 115,290 C 110,380 115,440 140,480 C 165,520 210,540 275,545 C 340,540 385,520 410,480 C 435,440 440,380 435,290 C 430,200 420,120 410,70"
              fill="url(#glassGrad)" stroke={HL} strokeWidth="1.5" />

            {/* Sand remaining in upper bulb */}
            <path d="M 200,380 C 210,350 230,330 275,325 C 320,330 340,350 350,380 C 360,420 365,440 380,470 C 350,495 310,510 275,512 C 240,510 200,495 170,470 C 185,440 190,420 200,380 Z"
              fill={ACCENT_DK} opacity={0.5 - fl * 0.005} />

            {/* Neck */}
            <path d="M 250,545 C 255,570 260,590 275,620 C 290,590 295,570 300,545"
              fill={SIL_MID} stroke={HL} strokeWidth="1" opacity="0.6" />

            {/* Lower bulb */}
            <path d="M 140,1200 C 130,1150 120,1070 115,980 C 110,890 115,830 140,790 C 165,750 210,730 275,725 C 340,730 385,750 410,790 C 435,830 440,890 435,980 C 430,1070 420,1150 410,1200"
              fill="url(#glassGrad)" stroke={HL} strokeWidth="1.5" />

            {/* Sand accumulated at bottom */}
            <path d="M 160,1180 C 170,1130 200,1080 275,1060 C 350,1080 380,1130 390,1180 L 410,1200 L 140,1200 Z"
              fill={ACCENT_DK} opacity="0.4" />

            {/* Figure seated cross-legged in lower bulb */}
            <g transform="translate(275, 850)">
              {/* Head */}
              <ellipse cx="0" cy="-100" rx="36" ry="42" fill={SIL} />
              <rect x="-10" y="-62" width="20" height="18" rx="3" fill={SIL_MID} />
              {/* Torso — upright */}
              <path d="M -52,-44 C -58,-38 -60,-28 -58,-14 C -55,8 -50,32 -46,55 C -42,72 -36,84 -22,88 L 22,88 C 36,84 42,72 46,55 C 50,32 55,8 58,-14 C 60,-28 58,-38 52,-44 C 42,-50 24,-52 0,-52 C -24,-52 -42,-50 -52,-44 Z"
                fill={SIL} />
              <path d="M -18,-44 L -10,10 L 0,18 L 10,10 L 18,-44" stroke={HL} strokeWidth="1.5" fill="none" opacity="0.4" />
              {/* Arms resting on knees */}
              <path d="M -54,-38 C -68,-30 -78,-16 -82,2 C -86,22 -84,42 -78,58 C -73,70 -66,74 -58,68 C -52,62 -48,50 -50,35 C -52,18 -52,2 -50,-14 C -48,-28 -50,-36 -54,-38 Z"
                fill={SIL} />
              <path d="M 54,-38 C 68,-30 78,-16 82,2 C 86,22 84,42 78,58 C 73,70 66,74 58,68 C 52,62 48,50 50,35 C 52,18 52,2 50,-14 C 48,-28 50,-36 54,-38 Z"
                fill={SIL} />
              {/* Crossed legs */}
              <path d="M -22,85 C -28,100 -35,118 -40,135 C -45,155 -42,170 -32,178 C -20,185 -5,182 10,172 C 22,162 30,148 32,135 C 34,125 30,118 22,112 C 14,108 2,105 -12,92 Z"
                fill={SIL} />
              <path d="M 22,85 C 28,100 35,118 40,135 C 45,155 42,170 32,178 C 20,185 5,182 -10,172 C -22,162 -30,148 -32,135 C -34,125 -30,118 -22,112 C -14,108 -2,105 12,92 Z"
                fill={SIL_MID} opacity="0.6" />
            </g>

            {/* Sand grounding base shadow */}
            <ellipse cx="275" cy="1190" rx="120" ry="15" fill="rgba(0,0,0,0.3)" />

            {/* Glass frame knobs */}
            <circle cx="130" cy="55" r="8" fill={ACCENT} stroke={HL} strokeWidth="1" />
            <circle cx="420" cy="55" r="8" fill={ACCENT} stroke={HL} strokeWidth="1" />
            <circle cx="130" cy="1215" r="8" fill={ACCENT} stroke={HL} strokeWidth="1" />
            <circle cx="420" cy="1215" r="8" fill={ACCENT} stroke={HL} strokeWidth="1" />
          </svg>
        </div>

        {/* Sand particles falling through neck */}
        {sandParticles.map((p, i) => p.visible && (
          <div key={i} style={{
            position: "absolute",
            left: p.x - 275 + 540 * 0.45,
            top: p.y + 280 + slideY,
            width: p.size, height: p.size,
            borderRadius: "50%", background: HL, opacity: 0.3,
          }} />
        ))}

        {/* Z4 — Caption (right side — interaction composition) */}
        <div style={{
          position: "absolute", left: 560, top: 300,
          fontFamily: inter, fontWeight: 700, fontSize: 46,
          color: FG, lineHeight: 1.2, letterSpacing: -0.5,
          opacity: interpolate(fl, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          maxWidth: 460,
        }}>
          Simplify.<br />Or be simplified.
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const VtIter5Decisions: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
