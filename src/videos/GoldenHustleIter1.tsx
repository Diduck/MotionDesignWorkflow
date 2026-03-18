/**
 * GoldenHustleIter1 — "3 règles pour pitcher"
 * Golden Hustle iteration 1/5 — presentation/clarity/impact
 * Transcription: « Trois règles pour pitcher : un problème clair,
 * une solution simple, un chiffre qui frappe. Le reste, c'est du bruit. »
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ChromaticAberration,
  ScanLineFlash,
} from "../lib/effects";
import { AnimatedImage } from "../lib/visuals";
import { sp } from "../lib/design";

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: bebas } = loadBebas("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (Golden Hustle) ───────────────────────────────────────────────
const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED_DANGER = "#D43030";

// ─── HELPERS ───────────────────────────────────────────────────────────────
const W = 1080;
const H = 1920;

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: Speaker silhouette + "3 RÈGLES" / "PITCHER"
// Layout: hero-center + text-overlay-waist
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 82;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("gh1s1x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh1s1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh1s1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — fast (rule 12 BIBLE)
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [30, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — right-up
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;
  const eY = eP * -200;
  const eS = 1 + eP * 0.15;
  const eRot = eP * 2;
  const eB = eP * 20;

  // Screen shake on "PITCHER" (frame 8)
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  // Combined camera
  const camX = wX + fl * 0.6 + openX + eX + skX;
  const camY = wY + fl * 0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // LightLeak timing
  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Content opacity (ramp in frames 0-4)
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Red chart line (draw-on) ──
  const redP = interpolate(fl, [6, 48], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });
  const dashLen = 2400;

  // ── "3 RÈGLES" fade-down ──
  const t1 = sp(fl, 2, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // ── "PITCHER" scale-explode ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25` : "none";

  // Speaker silhouette entrance
  const heroP = sp(fl, 0, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const heroScale = interpolate(heroP, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });
  const heroOp = interpolate(heroP, [0, 0.15], [0.6, 1], { extrapolateRight: "clamp" });
  const breathe = Math.sin(fl * 0.06) * 3;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Gold gradient BG */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      {/* Camera container */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>

        {/* Z0 — Deep background (parallax 0.15x, blur 4px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="PITCH" f={fl} s="gh1g1" fs={350} x={-100} y={300} r={-5}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          {/* Radial glow */}
          <div style={{
            position: "absolute", left: 340, top: 600, width: 400, height: 400,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${NEON}15 0%, transparent 70%)`,
          }} />
        </div>

        {/* Z1 — Grid & deco (parallax 0.3x, blur 1.5px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* Red chart line — draw on */}
          <svg width={900} height={600} viewBox="0 0 900 600"
            style={{ position: "absolute", left: 90, top: 400 }}>
            <path
              d="M0 300 L80 300 L120 200 L160 400 L200 100 L240 350 L280 250 L350 300 L390 200 L430 400 L470 150 L510 300 L600 300 L660 180 L720 420 L780 260 L900 300"
              fill="none" stroke={RED_DANGER} strokeWidth={4}
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - redP)}
              opacity={0.5}
            />
          </svg>
        </div>

        {/* Z2 — Visuals (parallax 0.55x, sharp) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={NEON} sp={0.3} sd="gh1d1" />
          {/* Speaker silhouette — AI image */}
          <div style={{
            position: "absolute", left: 190, top: 200 + breathe,
            transform: `scale(${heroScale})`,
            opacity: heroOp,
            filter: `drop-shadow(0 0 12px ${NEON}) drop-shadow(0 0 24px rgba(255,228,77,0.3))`,
            transformOrigin: "center center",
          }}>
            <AnimatedImage
              src="generated/speaker-podium.png"
              entrance="fade-float"
              width={700} height={1300}
              delay={START} exitFrame={END - 8}
            />
          </div>
        </div>

        {/* Text scrim — dark band for gold text readability */}
        <div style={{
          position: "absolute", left: 0, top: 900, width: W, height: 500,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.5) 30%, rgba(10,8,0,0.6) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "3 RÈGLES" */}
          <div style={{
            position: "absolute", top: 1020, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`,
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: bebas, fontWeight: 400, fontSize: 108,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
              letterSpacing: "-0.01em",
            }}>
              3 RÈGLES
            </span>
          </div>

          {/* "PITCHER" — accent word */}
          <div style={{
            position: "absolute", top: 1150, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 162,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  PITCHER
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="gh1bk1" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// BLOB TRANSITION COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
const BlobTransition: React.FC<{
  frame: number;
  startFrame: number;
  duration: number;
  label?: string;
  labelColor?: string;
}> = ({ frame, startFrame, duration, label, labelColor = TX_PRIMARY }) => {
  const fl = frame - startFrame;
  if (fl < -2 || fl > duration + 2) return null;

  // Expand 45% / hold 10% / recede 45%
  const expandEnd = Math.floor(duration * 0.45);
  const holdEnd = Math.floor(duration * 0.55);

  const coverage = fl <= expandEnd
    ? interpolate(fl, [0, expandEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut })
    : fl <= holdEnd
    ? 1
    : interpolate(fl, [holdEnd, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut });

  if (coverage < 0.01) return null;

  // Generate organic blob path with noise
  const points = 24;
  const cx = 540;
  const cy = 960;
  const baseR = 1200 * coverage;
  const pathParts: string[] = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const noiseVal = noise2D("blob", i * 0.3, (fl + startFrame) * 0.02);
    const r = baseR * (1 + noiseVal * 0.4);
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    pathParts.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
  }
  pathParts.push("Z");

  const labelOp = coverage > 0.85 ? interpolate(coverage, [0.85, 0.95], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) : 0;

  return (
    <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none" }}>
      {/* Feather edge blob */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="blob-feather">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path d={pathParts.join(" ")} fill="#6B5A1A" filter="url(#blob-feather)" opacity={0.7} />
      </svg>
      {/* Main blob */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={pathParts.join(" ")} fill={BLOB_COLOR} opacity={0.92} />
      </svg>
      {/* Label */}
      {label && labelOp > 0 && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: labelOp,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 700, fontSize: 72,
            color: labelColor,
            textShadow: "0 2px 12px rgba(0,0,0,0.5)",
          }}>
            {label}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — CONTENT: 3 Numbered Cards + cycling text
// Layout: cards-zigzag + text-cycling-overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 78;
  const END = 168;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("gh1s2x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh1s2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh1s2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — from right
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openRot = interpolate(openP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — left-down
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -350;
  const eYv = eP * 250;
  const eS = 1 + eP * 0.12;
  const eRot = eP * -2;
  const eB = eP * 20;

  // Screen shake on "CHIFFRE" (fl=56)
  const IMPACT = 56;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  // Combined camera
  const camX = wX + fl * 0.4 + openX + eX + skX;
  const camY = wY + fl * 0.2 + openY + eYv + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const contentOp = interpolate(fl, [0, 3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Numbered cards ──
  const cardPositions = [
    { x: 270, y: 400 },
    { x: 810, y: 700 },
    { x: 270, y: 1000 },
  ];

  // ── Cycling text ──
  const texts = ["PROBLÈME", "SOLUTION", "CHIFFRE"];
  const timings = [0, 28, 56];
  let activeText = 0;
  for (let i = timings.length - 1; i >= 0; i--) {
    if (fl >= timings[i]) { activeText = i; break; }
  }

  // Text entrance for each cycling word
  const textLocalFrame = fl - timings[activeText];
  const textP = sp(textLocalFrame, 0, fps, { stiffness: 200, damping: 18, mass: 0.6 });
  const textScale = interpolate(textP, [0, 1], [0.8, 1]);
  const textOp = interpolate(textP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Chiffre accent treatment
  const isAccent = activeText === 2;
  const accentLocalP = isAccent ? sp(textLocalFrame, 0, fps, { stiffness: 220, damping: 13, mass: 1.1 }) : 0;
  const chiffreScale = isAccent ? interpolate(accentLocalP as number, [0, 1], [2.2, 1]) : textScale;
  const chiffreChroma = isAccent ? interpolate(accentLocalP as number, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" }) : 0;
  const chiffreFlash = isAccent ? interpolate(textLocalFrame, [2, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Gold gradient BG */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      {/* Camera container */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>

        {/* Z0 — Ghost */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="RULES" f={fl} s="gh1g2" fs={300} x={-60} y={250} r={-3}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
        </div>

        {/* Z1 — Grid (parallax 0.3x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* Microphone illustration behind cards */}
          <div style={{
            position: "absolute", left: 290, top: 300,
            opacity: interpolate(fl, [0, 24], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `scale(${1 + Math.sin(fl * 0.04) * 0.005})`,
          }}>
            <AnimatedImage
              src="generated/microphone-gold.png"
              entrance="fade-float"
              width={500} height={700}
              delay={START} exitFrame={END - 6}
            />
          </div>
        </div>

        {/* Z2 — Cards & particles (parallax 0.55x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={16} c={NEON} sp={0.3} sd="gh1d2" />
          {cardPositions.map((pos, i) => {
            const cardP = sp(fl, 4 + i * 3, fps, { stiffness: 200, damping: 18, mass: 0.6 });
            const cardScale = interpolate(cardP, [0, 1], [0.3, 1]);
            const cardOp = interpolate(cardP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
            const slideX = interpolate(cardP, [0, 1], [i % 2 === 0 ? -160 : 160, 0]);
            const glowOp = 0.35 + Math.sin(frame * 0.13 + i) * 0.15;
            return (
              <div key={i} style={{
                position: "absolute",
                left: pos.x - 135, top: pos.y - 135,
                width: 270, height: 270,
                border: `6px solid ${NEON}`,
                borderRadius: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                transform: `scale(${cardScale}) translateX(${slideX}px)`,
                opacity: cardOp,
                boxShadow: `0 0 27px 9px rgba(255,228,77,${glowOp})`,
              }}>
                <span style={{
                  fontFamily: inter, fontWeight: 800, fontSize: 162,
                  color: TX_WHITE,
                  textShadow: "0 2px 18px rgba(0,0,0,0.65)",
                }}>
                  {i + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Text scrim */}
        <div style={{
          position: "absolute", left: 0, top: 1100, width: W, height: 500,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.5) 30%, rgba(10,8,0,0.6) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1280, left: 80, right: 80, textAlign: "center",
          }}>
            {isAccent ? (
              <ChromaticAberration intensity={chiffreChroma}>
                <div style={{
                  transform: `scale(${chiffreScale})`,
                  opacity: textOp,
                  transformOrigin: "center center",
                }}>
                  <span style={{
                    fontFamily: bebas, fontWeight: 400, fontSize: 140,
                    color: chiffreFlash < 1 ? TX_WHITE : TX_PRIMARY,
                    textShadow: `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25, 0 4px 24px rgba(0,0,0,0.8)`,
                    letterSpacing: "-0.01em",
                  }}>
                    {texts[activeText]}
                  </span>
                </div>
              </ChromaticAberration>
            ) : (
              <div style={{
                transform: `scale(${textScale})`,
                opacity: textOp,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 120,
                  color: TX_PRIMARY,
                  textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
                  letterSpacing: "-0.01em",
                }}>
                  {texts[activeText]}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={NEON} sd="gh1bk2" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// NOISE BURST SVG — abstract static/noise explosion shape
// ═════════════════════════════════════════════════════════════════════════════
const NoiseBurst: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const r = size / 2;
  const cx = r;
  const cy = r;
  const spikes = 32;
  const pathParts: string[] = [];

  for (let i = 0; i <= spikes; i++) {
    const angle = (i / spikes) * Math.PI * 2;
    const noiseVal = noise2D("burst", i * 0.5, frame * 0.03);
    const isSpike = i % 2 === 0;
    const rad = isSpike ? r * (0.6 + noiseVal * 0.4) : r * (0.35 + noiseVal * 0.15);
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    pathParts.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
  }
  pathParts.push("Z");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="burst-glow">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <radialGradient id="burst-grad" cx="50%" cy="50%">
          <stop offset="0%" stopColor={NEON} stopOpacity="0.3" />
          <stop offset="60%" stopColor={NEON} stopOpacity="0.1" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={cx} cy={cy} r={r * 0.9} fill="url(#burst-grad)" />
      {/* Inner glow */}
      <path d={pathParts.join(" ")} fill="rgba(255,228,77,0.08)"
        stroke={NEON} strokeWidth={2} filter="url(#burst-glow)" opacity={0.5} />
      {/* Main shape */}
      <path d={pathParts.join(" ")} fill="rgba(10,8,0,0.7)"
        stroke={NEON} strokeWidth={3} />
      {/* Inner detail lines */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const innerR = r * 0.15;
        const outerR = r * (0.3 + noise2D("det", i, frame * 0.02) * 0.15);
        return (
          <line key={i}
            x1={cx + Math.cos(angle) * innerR} y1={cy + Math.sin(angle) * innerR}
            x2={cx + Math.cos(angle) * outerR} y2={cy + Math.sin(angle) * outerR}
            stroke={NEON} strokeWidth={1.5} opacity={0.4}
          />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PUNCH: Noise burst + "LE RESTE" / "BRUIT"
// Layout: hero-center-burst + text-over
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 164;
  const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // Camera wander
  const wX = noise2D("gh1s3x", fl * 0.012, 0) * 10;
  const wY = noise2D("gh1s3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("gh1s3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — drop from top
  const openP = sp(fl, 0, fps, { stiffness: 45, damping: 18, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — fade-zoom
  const eP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 - eP * 0.06;
  const eB = eP * 8;
  const exitOp = 1 - eP;

  // Screen shake on "BRUIT" (fl=10)
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  // Combined camera
  const camX = wX + fl * 0.3 + openX + skX;
  const camY = wY + fl * 0.15 + openY + skY;
  const camR = wR + openRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const contentOp = interpolate(fl, [0, 3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) * exitOp;

  // ── Noise burst hero entrance ──
  const burstP = sp(fl, 0, fps, { stiffness: 300, damping: 8, mass: 0.4 });
  const burstScale = interpolate(burstP, [0, 1], [0.5, 1]);
  const burstOp = interpolate(burstP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" });
  const burstRot = interpolate(burstP, [0, 1], [15, 0]);
  const burstVibrate = Math.sin(fl * 0.8) * 4;

  // ── "LE RESTE" fade-up ──
  const t1 = sp(fl, 4, fps, { stiffness: 100, damping: 24, mass: 1 });
  const t1y = interpolate(t1, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const t1op = interpolate(t1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // ── "BRUIT" accent explode ──
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${TX_PRIMARY}50, 0 0 120px ${TX_PRIMARY}25` : "none";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Gold gradient BG */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
      }} />

      {/* Camera container */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>

        {/* Z0 — Ghost */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="NOISE" f={fl} s="gh1g3" fs={400} x={-120} y={350} r={-4}
            c="rgba(244,212,66,0.04)" fontFamily={bebas} />
          <div style={{
            position: "absolute", left: 300, top: 500, width: 500, height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${RED_DANGER}12 0%, transparent 60%)`,
          }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={H}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={W} y2={i * 89}
                stroke={NEON} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Noise burst hero + particles */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={20} c={NEON} sp={0.3} sd="gh1d3" />
          <div style={{
            position: "absolute",
            left: 540 - 325 + burstVibrate, top: 400,
            transform: `scale(${burstScale}) rotate(${burstRot}deg)`,
            opacity: burstOp,
            transformOrigin: "center center",
            filter: `drop-shadow(0 0 15px ${NEON}) drop-shadow(0 0 30px rgba(255,228,77,0.25))`,
          }}>
            <NoiseBurst frame={fl} size={650} />
          </div>
        </div>

        {/* Text scrim */}
        <div style={{
          position: "absolute", left: 0, top: 950, width: W, height: 600,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.5) 25%, rgba(10,8,0,0.65) 100%)",
          zIndex: 2,
        }} />

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "LE RESTE" */}
          <div style={{
            position: "absolute", top: 1100, left: 80, right: 80, textAlign: "center",
            transform: `translateY(${t1y}px)`,
            opacity: t1op,
          }}>
            <span style={{
              fontFamily: bebas, fontWeight: 400, fontSize: 90,
              color: TX_WHITE,
              textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)",
              letterSpacing: "-0.01em",
            }}>
              LE RESTE
            </span>
          </div>

          {/* "BRUIT" — accent */}
          <div style={{
            position: "absolute", top: 1240, left: 80, right: 80, textAlign: "center",
          }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: bebas, fontWeight: 400, fontSize: 162,
                  color: colorFlash < 1 ? TX_WHITE : TX_PRIMARY,
                  textShadow: `${accentGlow}, 0 4px 24px rgba(0,0,0,0.8)`,
                  letterSpacing: "-0.01em",
                }}>
                  BRUIT
                </span>
              </div>
            </ChromaticAberration>
          </div>
        </div>

        {/* Z4 — Bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={NEON} sd="gh1bk3" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={TX_PRIMARY} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(10,8,0,0.7)" />
      <Grain opacity={0.04} />
      <Vignette i={0.55} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const GoldenHustleIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{
      backgroundColor: BG_BOTTOM,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} fps={fps} />
      {/* Blob transition S1 → S2 */}
      <BlobTransition frame={frame} startFrame={70} duration={24} />
      <Scene2 frame={frame} fps={fps} />
      {/* Blob transition S2 → S3 */}
      <BlobTransition frame={frame} startFrame={156} duration={24} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
