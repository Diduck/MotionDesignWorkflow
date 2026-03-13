/**
 * VtIter4Burnout — "Burnout is not a badge of honor" (velvet-throne)
 * Iteration 4: All VT lessons applied — complex SVG paths (bezier curves),
 * varied compositions (interaction / figure+objet / tiers-gauche),
 * major contextual props per scene, composition variety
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
import { CharStagger } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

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

const vis = (f: number, start: number, end: number) =>
  f >= start && f <= end ? 1 : 0;

const sceneOp = (f: number, start: number, end: number) => {
  const enterEnd = start + 10;
  const exitStart = end - 9;
  if (f < start || f > end) return 0;
  if (f < enterEnd) return interpolate(f, [start, enterEnd], [0, 1]);
  if (f > exitStart) return interpolate(f, [exitStart, end], [1, 0]);
  return 1;
};

// ─── ZOOM-PAN DOLLY ─────────────────────────────────────────────────────────
const useZoomPan = (f: number, exitStart: number, exitEnd: number, scaleTo: number, panX: number) => {
  if (f < exitStart) return { scale: 1, tx: 0 };
  const scale = interpolate(f, [exitStart, exitEnd], [1, scaleTo], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" });
  const tx = interpolate(f, [exitStart, exitEnd], [0, panX], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" });
  return { scale, tx };
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — FLAME: Figure inside giant burning match (composition: interaction)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S1[0];
  if (!vis(f, S1[0], S1[1])) return null;
  const op = sceneOp(f, S1[0], S1[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 38, 47, 2.5, -400);

  // Illustration enter
  const ent = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.8 + ent * 0.2;
  const entOp = ent;

  // Float
  const floatY = Math.sin(fl * 0.13) * 3;

  // Ember particles
  const embers = Array.from({ length: 12 }, (_, i) => {
    const x = 200 + noise2D(`ex${i}`, fl * 0.02, i) * 350;
    const baseY = 1600 - (fl * 3 + i * 120) % 1800;
    const y = baseY + noise2D(`ey${i}`, fl * 0.015, i + 5) * 40;
    const size = 3 + Math.abs(noise2D(`es${i}`, i, 0)) * 5;
    const o = interpolate(baseY, [0, 200, 1400, 1600], [0, 0.8, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { x, y, size, o };
  });

  // Thread element: flame glow
  const flameGlow = 0.4 + Math.sin(fl * 0.3) * 0.15;

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Z0 — Background gradient */}
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 50% 40%, #4a1a6b, #2a0845, #0d0520)",
        }} />

        {/* Z1 — Ember particles */}
        {embers.map((e, i) => (
          <div key={i} style={{
            position: "absolute", left: e.x, top: e.y,
            width: e.size, height: e.size, borderRadius: "50%",
            background: `radial-gradient(circle, #e8a04088, #5c2d9155, transparent)`,
            opacity: e.o * entOp, filter: "blur(1px)",
          }} />
        ))}

        {/* Z2-Z3 — Giant Match + Figure INSIDE */}
        <div style={{
          position: "absolute", left: "50%", top: 350 + floatY,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: entOp, width: 500, height: 1200,
        }}>
          {/* Match SVG — figure is embedded inside the matchstick */}
          <svg viewBox="0 0 500 1200" width="500" height="1200">
            <defs>
              <linearGradient id="matchBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="40%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
              <linearGradient id="flameGrad" x1="0.5" y1="1" x2="0.5" y2="0">
                <stop offset="0%" stopColor="#5c2d91" />
                <stop offset="50%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#b8a0d4" />
              </linearGradient>
              <radialGradient id="matchGlow" cx="50%" cy="15%" r="40%">
                <stop offset="0%" stopColor="#8B5CF688" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Glow behind flame */}
            <ellipse cx="250" cy="120" rx="200" ry="150" fill="url(#matchGlow)" opacity={flameGlow} />

            {/* Match head (rounded top) */}
            <path d="M 180,280 C 180,180 185,120 200,80 C 215,40 235,20 250,15 C 265,20 285,40 300,80 C 315,120 320,180 320,280 L 320,320 L 180,320 Z"
              fill={ACCENT} stroke={HL} strokeWidth="1.5" />
            <path d="M 200,280 C 200,200 210,140 220,100 C 230,70 240,55 250,50 C 260,55 265,65 270,80 C 280,110 285,160 285,230 L 285,280 Z"
              fill={ACCENT_DK} opacity="0.6" />

            {/* Flame shapes — multiple layered tongues */}
            <path d="M 250,10 C 230,-30 200,-10 210,30 C 180,-20 160,10 185,60 C 165,30 150,50 175,90 C 155,65 140,85 170,120 C 200,90 220,70 250,10 Z"
              fill="#8B5CF6" opacity={flameGlow}>
            </path>
            <path d="M 250,10 C 270,-30 300,-10 290,30 C 320,-20 340,10 315,60 C 335,30 350,50 325,90 C 345,65 355,85 330,120 C 300,90 280,70 250,10 Z"
              fill="#7C3AED" opacity={flameGlow}>
            </path>
            <path d="M 250,25 C 240,0 225,5 230,40 C 215,15 210,35 225,60 C 250,40 275,60 275,60 C 290,35 285,15 270,40 C 275,5 260,0 250,25 Z"
              fill={HL} opacity={flameGlow * 0.7}>
            </path>

            {/* Match stick body */}
            <path d="M 200,320 C 198,320 195,325 195,340 L 195,1050 C 195,1070 200,1080 210,1085 L 210,1120 C 210,1140 220,1150 250,1155 C 280,1150 290,1140 290,1120 L 290,1085 C 300,1080 305,1070 305,1050 L 305,340 C 305,325 302,320 300,320 Z"
              fill="url(#matchBody)" />
            {/* Match body edge highlights */}
            <path d="M 200,320 L 200,1050 C 200,1065 205,1075 210,1080"
              stroke={HL} strokeWidth="1.2" fill="none" opacity="0.5" />
            <path d="M 300,320 L 300,1050 C 300,1065 295,1075 290,1080"
              stroke={HL} strokeWidth="0.8" fill="none" opacity="0.25" />

            {/* FIGURE inside match stick — businessperson standing */}
            {/* Head — proper oval with jaw */}
            <ellipse cx="250" cy="430" rx="28" ry="35" fill={SIL} />
            <path d="M 230,455 C 232,470 240,478 250,480 C 260,478 268,470 270,455"
              fill={SIL} />
            {/* Neck */}
            <rect x="242" y="475" width="16" height="20" rx="3" fill={SIL_MID} />

            {/* Torso — suit jacket with lapels, waist taper, shoulder curve */}
            <path d="M 215,500 C 210,502 208,510 210,520 L 212,560 C 213,575 215,590 218,610 C 220,625 222,640 225,660 C 228,675 232,685 240,690 L 260,690 C 268,685 272,675 275,660 C 278,640 280,625 282,610 C 285,590 287,575 288,560 L 290,520 C 292,510 290,502 285,500 C 278,497 268,495 250,495 C 232,495 222,497 215,500 Z"
              fill={SIL} />
            {/* Suit lapel highlights */}
            <path d="M 235,500 L 245,540 L 250,545 L 255,540 L 265,500"
              stroke={HL} strokeWidth="1.5" fill="none" opacity="0.5" />
            {/* Tie */}
            <path d="M 247,510 L 244,560 L 250,580 L 256,560 L 253,510 Z"
              fill={SIL_LIGHT} opacity="0.6" />
            {/* Torso lit face */}
            <path d="M 220,510 C 222,530 224,560 227,590 C 230,620 234,650 240,680 L 250,690 L 250,500 C 235,500 225,505 220,510 Z"
              fill={SIL_MID} opacity="0.15" />

            {/* Left arm — bent, hand in pocket */}
            <path d="M 215,505 C 205,510 198,520 195,535 C 192,550 193,565 196,580 C 199,595 204,605 210,610 C 214,613 218,612 220,608 C 222,600 222,590 220,575 C 218,560 218,545 220,530 C 222,518 220,508 215,505 Z"
              fill={SIL} />
            <path d="M 215,505 C 208,510 203,520 200,535 C 197,548 198,562 200,575"
              stroke={HL} strokeWidth="1.2" fill="none" opacity="0.4" />

            {/* Right arm — hanging loosely */}
            <path d="M 285,505 C 295,510 302,520 305,535 C 308,555 306,575 303,595 C 300,612 296,625 290,635 C 286,640 282,638 280,632 C 278,622 280,608 283,590 C 286,572 287,555 285,535 C 283,518 283,508 285,505 Z"
              fill={SIL} />
            <path d="M 285,505 C 292,510 298,522 301,540"
              stroke={HL} strokeWidth="1" fill="none" opacity="0.35" />

            {/* Left leg — with thigh-knee-calf curve */}
            <path d="M 228,685 C 225,700 222,720 220,745 C 218,770 217,795 218,820 C 219,845 222,870 225,895 C 228,915 230,935 230,955 C 230,970 228,982 225,990 L 215,995 C 212,998 212,1005 215,1008 L 240,1010 C 245,1010 248,1005 247,1000 L 242,990 C 240,980 238,965 237,950 C 236,930 236,910 237,890 C 238,865 240,840 241,815 C 242,790 242,765 240,740 C 238,720 236,700 235,690 Z"
              fill={SIL} />
            <path d="M 230,690 C 227,710 224,735 222,760 C 220,785 220,810 222,840"
              stroke={HL} strokeWidth="1" fill="none" opacity="0.35" />

            {/* Right leg */}
            <path d="M 262,685 C 265,700 268,720 270,745 C 272,770 273,795 272,820 C 271,845 268,870 265,895 C 262,915 260,935 260,955 C 260,970 262,982 265,990 L 275,995 C 278,998 278,1005 275,1008 L 250,1010 C 245,1010 242,1005 243,1000 L 248,990 C 250,980 252,965 253,950 C 254,930 254,910 253,890 C 252,865 250,840 249,815 C 248,790 248,765 250,740 C 252,720 255,700 258,690 Z"
              fill={SIL} />
          </svg>
        </div>

        {/* Z4 — Caption (top quarter) */}
        <div style={{
          position: "absolute", left: 86, top: 280,
          opacity: interpolate(fl, [3, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <div><CharStagger text="Burnout is not" fontSize={50} fontFamily={inter} fontWeight={700} color={FG} delay={3} charGap={1} /></div>
          <div><CharStagger text="a badge of honor" fontSize={50} fontFamily={inter} fontWeight={700} color={FG} delay={6} charGap={1} /></div>
        </div>

        {/* Z5 — Effects */}
        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — PUPPET: Slumped figure + giant battery behind (figure+objet-derrière)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S2[0];
  if (!vis(f, S2[0], S2[1])) return null;
  const op = sceneOp(f, S2[0], S2[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 86, 95, 2.2, -300);

  const ent = interpolate(fl, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entScale = 0.75 + ent * 0.25;

  // EKG line animation
  const ekgPhase = fl * 0.15;

  // Thread: weakened flame flicker
  const flicker = 0.2 + Math.sin(fl * 0.5) * 0.1;

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Z0 — BG */}
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 55% 55%, #3d1566, #1a0a3d, #0d0520)",
        }} />

        {/* Z1 — EKG line */}
        <svg style={{ position: "absolute", top: 900, left: 0, opacity: 0.2 * ent }}
          width="1080" height="100" viewBox="0 0 1080 100">
          <path d={`M 0,50 ${Array.from({ length: 20 }, (_, i) => {
            const x = i * 54 - (ekgPhase * 50) % 54;
            const isSpike = i % 5 === 2;
            return isSpike
              ? `L ${x},50 L ${x + 10},15 L ${x + 18},75 L ${x + 27},35 L ${x + 36},55 L ${x + 54},50`
              : `L ${x + 54},50`;
          }).join(" ")}`}
            stroke={HL} strokeWidth="2" fill="none" />
        </svg>

        {/* Z2 — Giant battery behind figure */}
        <div style={{
          position: "absolute", left: "50%", top: 380,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 400 950" width="400" height="950">
            <defs>
              <linearGradient id="battBody" x1="0" y1="0" x2="1" y2="0.3">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="30%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
            </defs>
            {/* Battery terminal top */}
            <rect x="140" y="0" width="120" height="40" rx="8" fill={SIL_MID}
              stroke={HL} strokeWidth="1" />
            {/* Battery body */}
            <rect x="60" y="40" width="280" height="850" rx="20" fill="url(#battBody)"
              stroke={HL} strokeWidth="1.5" />
            {/* Battery body inner shadow */}
            <rect x="75" y="55" width="250" height="820" rx="15" fill={SIL} opacity="0.5" />
            {/* Charge level — nearly empty, red sliver at bottom */}
            <rect x="80" y="810" width="240" height="50" rx="10"
              fill="#5c2d91" opacity="0.8" />
            <rect x="80" y="825" width="240" height="30" rx="8"
              fill="#7C3AED" opacity="0.4" />
            {/* "3%" text */}
            <text x="200" y="760" textAnchor="middle" fill={HL} fontSize="48"
              fontFamily={inter} fontWeight="700" opacity="0.6">3%</text>
            {/* Battery segment lines */}
            {[200, 400, 600].map((y, i) => (
              <line key={i} x1="80" y1={y} x2="320" y2={y}
                stroke={ACCENT_DK} strokeWidth="1" opacity="0.3" />
            ))}

            {/* Thread flame — weak flicker on top corner */}
            <circle cx="340" cy="40" r="12" fill="#8B5CF6" opacity={flicker} />
            <circle cx="340" cy="35" r="7" fill={HL} opacity={flicker * 0.5} />
          </svg>
        </div>

        {/* Z3 — Slumped figure in FRONT of battery */}
        <div style={{
          position: "absolute", left: "50%", top: 520,
          transform: `translateX(-50%) scale(${entScale})`,
          opacity: ent,
        }}>
          <svg viewBox="0 0 450 800" width="450" height="800">
            {/* Head — drooping forward */}
            <ellipse cx="225" cy="55" rx="30" ry="36" fill={SIL}
              transform="rotate(15, 225, 55)" />
            <path d="M 210,82 C 212,95 220,102 230,104 C 238,102 244,96 246,85"
              fill={SIL} />

            {/* Neck — angled forward (exhaustion) */}
            <path d="M 220,100 C 222,108 226,118 232,125 C 236,118 238,108 238,100"
              fill={SIL_MID} />

            {/* Torso — hunched forward, curved spine */}
            <path d="M 180,130 C 172,135 168,145 170,160 C 172,180 176,200 180,225 C 184,250 186,275 188,300 C 190,325 191,345 192,360 C 193,370 198,378 208,382 L 258,382 C 268,378 273,370 274,360 C 275,345 275,325 274,300 C 273,275 272,250 272,225 C 272,200 274,180 278,160 C 280,145 278,135 272,130 C 262,125 245,122 225,122 C 205,122 190,125 180,130 Z"
              fill={SIL} />
            {/* Hunched highlight */}
            <path d="M 185,140 C 188,160 192,190 195,225 C 198,260 200,300 202,340"
              stroke={HL} strokeWidth="1.2" fill="none" opacity="0.3" />
            {/* Loose tie */}
            <path d="M 222,140 L 218,200 L 225,225 L 232,200 L 228,140 Z"
              fill={SIL_LIGHT} opacity="0.4" />

            {/* Left arm — dangling limp */}
            <path d="M 178,140 C 165,148 155,165 150,185 C 145,210 143,240 144,270 C 145,300 148,330 152,355 C 155,375 158,390 162,400 C 165,408 170,410 174,405 C 177,398 178,385 176,368 C 174,345 170,320 168,290 C 166,260 167,230 170,205 C 173,182 178,165 182,150 Z"
              fill={SIL} />
            <path d="M 178,140 C 168,148 160,168 155,192"
              stroke={HL} strokeWidth="1" fill="none" opacity="0.3" />

            {/* Right arm — dangling limp */}
            <path d="M 272,140 C 285,148 295,165 300,185 C 305,210 307,240 306,270 C 305,300 302,330 298,355 C 295,375 292,390 288,400 C 285,408 280,410 276,405 C 273,398 272,385 274,368 C 276,345 280,320 282,290 C 284,260 283,230 280,205 C 277,182 272,165 268,150 Z"
              fill={SIL} />

            {/* Left leg — standing but weak */}
            <path d="M 196,378 C 193,395 190,418 188,445 C 186,475 185,508 186,540 C 187,572 190,600 193,628 C 196,650 198,672 198,690 C 198,705 196,718 192,726 L 180,732 C 176,736 177,742 182,745 L 212,746 C 218,746 222,740 220,735 L 214,726 C 210,716 208,702 207,685 C 206,662 207,638 209,612 C 211,585 213,558 213,530 C 213,500 212,472 210,445 C 208,420 204,398 202,385 Z"
              fill={SIL} />

            {/* Right leg */}
            <path d="M 258,378 C 261,395 264,418 266,445 C 268,475 269,508 268,540 C 267,572 264,600 261,628 C 258,650 256,672 256,690 C 256,705 258,718 262,726 L 274,732 C 278,736 277,742 272,745 L 242,746 C 236,746 232,740 234,735 L 240,726 C 244,716 246,702 247,685 C 248,662 247,638 245,612 C 243,585 241,558 241,530 C 241,500 242,472 244,445 C 246,420 250,398 254,385 Z"
              fill={SIL} />

            {/* Cut marionette strings — dangling from top */}
            {[195, 225, 255].map((x, i) => (
              <line key={i} x1={x} y1={0} x2={x + (i - 1) * 5} y2={30 + i * 10}
                stroke={HL} strokeWidth="1" opacity="0.25" strokeDasharray="4 3" />
            ))}
          </svg>
        </div>

        {/* Z4 — Caption */}
        <div style={{
          position: "absolute", left: 86, top: 300,
          opacity: interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <CharStagger text="You're running on fumes" fontSize={48} fontFamily={inter} fontWeight={700} color={FG} delay={4} charGap={1} />
        </div>

        <Vignette i={0.6} />
        <Grain opacity={0.15} />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — REBUILD: Figure on crescent moon, tiers-gauche composition
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame: f }) => {
  const fl = f - S3[0];
  if (!vis(f, S3[0], S3[1])) return null;
  const op = sceneOp(f, S3[0], S3[1]);
  const { scale: zs, tx: zt } = useZoomPan(f, 134, 143, 2.0, -200);

  // Slide-up enter
  const ent = interpolate(fl, [0, 14], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideY = (1 - ent) * 80;

  // Gentle float
  const floatY = Math.sin(fl * 0.1) * 4;

  // Stars
  const stars = Array.from({ length: 20 }, (_, i) => ({
    x: 50 + noise2D(`sx${i}`, i * 0.5, 0) * 980,
    y: 100 + noise2D(`sy${i}`, 0, i * 0.5) * 1700,
    size: 2 + Math.abs(noise2D(`ss${i}`, i, 0)) * 3,
    pulse: 0.3 + Math.sin(fl * 0.08 + i) * 0.3,
  }));

  // Thread: warm gentle glow (flame transformed)
  const warmGlow = 0.3 + Math.sin(fl * 0.06) * 0.1;

  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        transform: `scale(${zs}) translateX(${zt}px)`,
        transformOrigin: "50% 50%",
        width: "100%", height: "100%", position: "absolute",
      }}>
        {/* Z0 — BG */}
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse at 40% 50%, #4a1a6b, #2a0845, #1a0530)",
        }} />

        {/* Z1 — Stars */}
        {stars.map((s, i) => (
          <div key={i} style={{
            position: "absolute", left: s.x, top: s.y,
            width: s.size, height: s.size, borderRadius: "50%",
            background: HL, opacity: s.pulse * ent,
          }} />
        ))}

        {/* Z2-Z3 — Moon + Figure (tiers-gauche: offset left 30%) */}
        <div style={{
          position: "absolute", left: "20%", top: 420 + slideY + floatY,
          opacity: ent, width: 650, height: 1000,
        }}>
          <svg viewBox="0 0 650 1000" width="650" height="1000">
            <defs>
              <linearGradient id="moonGrad" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={SIL_LIGHT} />
                <stop offset="50%" stopColor={SIL_MID} />
                <stop offset="100%" stopColor={SIL} />
              </linearGradient>
              <radialGradient id="moonGlow" cx="30%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#8B5CF633" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Thread: warm glow around moon */}
            <ellipse cx="300" cy="550" rx="320" ry="280" fill="url(#moonGlow)" opacity={warmGlow} />

            {/* Crescent moon — large, figure sits in the curve */}
            <path d="M 100,700 C 60,620 40,530 50,440 C 60,350 90,270 140,210 C 190,150 250,110 320,100 C 390,90 450,110 500,150 C 440,130 380,140 320,170 C 260,200 210,250 180,320 C 150,390 140,470 150,550 C 160,630 185,690 220,740 C 255,790 300,820 350,830 C 400,840 445,830 480,800 C 450,850 410,885 360,900 C 300,920 240,910 185,880 C 130,850 90,800 70,750 C 55,720 60,710 100,700 Z"
              fill="url(#moonGrad)" stroke={HL} strokeWidth="1.5" />
            {/* Moon surface details — craters */}
            <ellipse cx="180" cy="500" rx="25" ry="18" fill={SIL} opacity="0.3" />
            <ellipse cx="250" cy="650" rx="15" ry="10" fill={SIL} opacity="0.2" />
            <ellipse cx="130" cy="600" rx="20" ry="12" fill={SIL} opacity="0.25" />

            {/* Small plants growing from moon surface */}
            <path d="M 200,680 C 198,660 195,640 200,620 C 205,610 210,620 208,635 C 215,625 220,630 215,645 L 200,680 Z"
              fill={ACCENT} opacity="0.7" />
            <path d="M 280,720 C 278,700 282,680 290,665 C 296,658 300,668 295,680 C 305,672 308,680 300,695 L 280,720 Z"
              fill={ACCENT} opacity="0.6" />
            <path d="M 350,760 C 352,745 348,725 342,712 C 338,706 335,714 340,725 C 332,718 330,726 338,738 L 350,760 Z"
              fill={ACCENT} opacity="0.5" />

            {/* FIGURE — seated cross-legged on moon curve */}
            {/* Head */}
            <ellipse cx="270" cy="390" rx="26" ry="32" fill={SIL} />
            {/* Neck */}
            <rect x="262" y="418" width="16" height="16" rx="3" fill={SIL_MID} />

            {/* Torso — upright, peaceful posture */}
            <path d="M 232,438 C 226,442 222,450 224,465 C 226,480 228,498 230,518 C 232,538 233,555 234,570 C 235,580 240,586 250,588 L 290,588 C 300,586 305,580 306,570 C 307,555 308,538 310,518 C 312,498 314,480 316,465 C 318,450 314,442 308,438 C 300,434 285,432 270,432 C 255,432 242,434 232,438 Z"
              fill={SIL} />
            <path d="M 240,445 C 242,465 244,490 246,520 C 248,548 250,570 252,585"
              stroke={HL} strokeWidth="1" fill="none" opacity="0.3" />

            {/* Arms — hands on knees, meditation pose */}
            <path d="M 232,445 C 220,452 210,465 204,482 C 198,500 196,518 200,535 C 203,548 210,555 218,552 C 224,548 228,538 228,525 C 228,510 226,495 228,480 C 230,468 233,458 235,450 Z"
              fill={SIL} />
            <path d="M 308,445 C 320,452 330,465 336,482 C 342,500 344,518 340,535 C 337,548 330,555 322,552 C 316,548 312,538 312,525 C 312,510 314,495 312,480 C 310,468 307,458 305,450 Z"
              fill={SIL} />

            {/* Crossed legs */}
            <path d="M 240,585 C 235,595 228,608 222,622 C 216,638 214,655 218,670 C 222,682 232,688 245,685 C 258,682 270,672 280,658 C 290,644 295,628 294,615 C 293,605 288,598 280,595 C 272,592 260,590 248,588 Z"
              fill={SIL} />
            <path d="M 300,585 C 305,595 312,608 318,622 C 324,638 326,655 322,670 C 318,682 308,688 295,685 C 282,682 270,672 260,658 C 250,644 245,628 246,615 C 247,605 252,598 260,595 C 268,592 280,590 292,588 Z"
              fill={SIL_MID} opacity="0.7" />
          </svg>
        </div>

        {/* Z4 — Caption (right side for tiers-gauche) */}
        <div style={{
          position: "absolute", left: 540, top: 320,
          opacity: interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          maxWidth: 480,
        }}>
          <div><CharStagger text="Rest is not retreat." fontSize={46} fontFamily={inter} fontWeight={700} color={FG} delay={6} charGap={1} /></div>
          <div><CharStagger text="It's strategy." fontSize={46} fontFamily={inter} fontWeight={700} color={FG} delay={10} charGap={1} /></div>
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
export const VtIter4Burnout: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
