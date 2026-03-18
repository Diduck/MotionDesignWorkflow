/**
 * GlassShatterIter1 — "Boucle Infinie" (glass-shatter template)
 * Transcription: Le café stimule ta dopamine pendant 45 minutes.
 * Ensuite, le crash arrive. Et tu en reprends un autre. Boucle infinie.
 *
 * Visual subject: coffee cycle, dopamine, energy crash
 * Layout variation: S1=band+hero-center, S2=triangle+hero-left, S3=beam+hero-right,
 *                   S4=circle+cascade+shatter, S5=clean center
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, sp, SPRINGS } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (glass-shatter) ────────────────────────────────────────────────
const BG_CENTER = "#eae7e2";
const BG_EDGE = "#b0ada8";
const PRIMARY = "#1a1a1a";
const ACCENT_GREEN = "#1B8C4E";
const HIGHLIGHT_PINK = "#F2A0B7";
const WHITE = "#ffffff";
const SUBTLE = "#888888";
const SUBTLE_MID = "#555555";

const FPS = 24;

// ─── SCENE BOUNDARIES ──────────────────────────────────────────────────────
const S1_START = 0;
const S1_END = 36;
const S2_START = 32;
const S2_END = 60;
const S3_START = 56;
const S3_END = 80;
const S4_START = 76;
const S4_END = 124;
const S5_START = 116;
const S5_END = 144;

// ─── CAMERA HELPER ──────────────────────────────────────────────────────────
const useCamera = (frame: number, seedSuffix: string) => ({
  wX: noise2D(`c${seedSuffix}x`, frame * 0.012, 0) * 10,
  wY: noise2D(`c${seedSuffix}y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`c${seedSuffix}r`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── REGISTRATION MARKS ─────────────────────────────────────────────────────
const RegistrationMarks: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    <div style={{ position: "absolute", right: 40, top: 40 }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
    </div>
    <div style={{ position: "absolute", left: 40, bottom: 40 }}>
      <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginBottom: 4 }} />
      <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
    </div>
  </>
);

// ─── EDITORIAL BODY FILLER ──────────────────────────────────────────────────
const BodyFiller: React.FC<{
  x: number; y: number; width: number; opacity: number; color?: string;
}> = ({ x, y, width, opacity, color = SUBTLE_MID }) => (
  <div style={{
    position: "absolute", left: x, top: y, width,
    fontFamily: playfair, fontSize: 16, fontStyle: "italic",
    color, opacity, lineHeight: 1.5, letterSpacing: "0.01em",
  }}>
    La dopamine, neurotransmetteur du plaisir et de la motivation, orchestre les circuits de récompense de notre cerveau.
    Une tasse suffit à déclencher la cascade biochimique qui transforme la fatigue en vigilance éphémère.
  </div>
);

// ─── PENDULUM LINES ─────────────────────────────────────────────────────────
const PendulumLines: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const yOff = interpolate(p, [0, 1], [-100, 0]);
  const swing = Math.sin(frame * 0.04) * 3;
  return (
    <>
      <div style={{
        position: "absolute", left: "15%", top: 0, width: 1, height: 180 + yOff,
        backgroundColor: PRIMARY, opacity: 0.15, transform: `rotate(${swing}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.4 }} />
      </div>
      <div style={{
        position: "absolute", right: "15%", top: 0, width: 1, height: 150 + yOff,
        backgroundColor: PRIMARY, opacity: 0.12, transform: `rotate(${-swing * 0.7}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.35 }} />
      </div>
    </>
  );
};

// ─── MAGNIFYING GLASS ───────────────────────────────────────────────────────
const MagnifyingGlass: React.FC<{
  x: number; y: number; size: number; frame: number; delay: number;
}> = ({ x, y, size, frame, delay }) => {
  if (frame >= S5_START) return null;
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const orbitAngle = frame * 0.5;
  const oX = Math.cos(orbitAngle * Math.PI / 180) * 10;
  const oY = Math.sin(orbitAngle * Math.PI / 180) * 10;
  const scale = interpolate(p, [0, 1], [0.6, 1]);
  const op = interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x + oX, top: y + oY, transform: `scale(${scale})`, opacity: op }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" />
        <circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" />
        <line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" />
        <path d="M25 28 C28 22, 35 20, 38 22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// ─── SHATTER FRAGMENTS ──────────────────────────────────────────────────────
const ShatterFragments: React.FC<{
  frame: number; triggerFrame: number; centerX: number; centerY: number;
  radius: number; count?: number;
}> = ({ frame, triggerFrame, centerX, centerY, radius, count = 55 }) => {
  if (frame >= S5_START) return null;
  const elapsed = frame - triggerFrame;
  if (elapsed < 0) return null;

  const CLEANUP_FRAME = S5_START - 6;

  // Phase 1: Crack lines (3f)
  if (elapsed < 3) {
    const crackP = elapsed / 3;
    return (
      <svg
        style={{ position: "absolute", left: centerX - radius, top: centerY - radius }}
        width={radius * 2} height={radius * 2} viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          const len = radius * crackP;
          return (
            <line key={i} x1={radius} y1={radius}
              x2={radius + Math.cos(angle) * len} y2={radius + Math.sin(angle) * len}
              stroke={WHITE} strokeWidth={1.5} opacity={0.9}
            />
          );
        })}
      </svg>
    );
  }

  // Phase 2+3: Explode + Clear (32f)
  if (elapsed < 35) {
    const explodeT = (elapsed - 3) / 32;
    return (
      <>
        {Array.from({ length: count }, (_, i) => {
          const angle = random(`sh-a-${i}`) * Math.PI * 2;
          const speed = 400 + random(`sh-sp-${i}`) * 800;
          const rotSpeed = (random(`sh-r-${i}`) - 0.5) * 720;
          const gravity = 400;
          const t = explodeT;
          const x = centerX + Math.cos(angle) * speed * t;
          const y = centerY + Math.sin(angle) * speed * t + gravity * t * t;
          const rot = rotSpeed * t;
          const baseOp = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
          const fragOp = frame >= CLEANUP_FRAME
            ? Math.max(0, baseOp * (1 - (frame - CLEANUP_FRAME) / 6))
            : baseOp;
          const w = 15 + random(`sh-w-${i}`) * 35;
          const h = 12 + random(`sh-h-${i}`) * 25;
          const isGreen = random(`sh-c-${i}`) > 0.35;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: isGreen ? ACCENT_GREEN : (random(`sh-c2-${i}`) > 0.5 ? PRIMARY : HIGHLIGHT_PINK),
              transform: `rotate(${rot}deg)`, opacity: fragOp,
              clipPath: `polygon(${random(`p1-${i}`) * 30}% 0%, 100% ${random(`p2-${i}`) * 40}%, ${60 + random(`p3-${i}`) * 40}% 100%, 0% ${60 + random(`p4-${i}`) * 40}%)`,
            }} />
          );
        })}
      </>
    );
  }
  return null;
};

// ─── UNDERLINE SWOOSH ───────────────────────────────────────────────────────
const UnderlineSwoosh: React.FC<{
  x: number; y: number; width: number; frame: number; delay: number;
}> = ({ x, y, width, frame, delay }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={width} height={20} viewBox={`0 0 ${width} 20`}>
      <path
        d={`M0 10 C${width * 0.2} 2, ${width * 0.5} 18, ${width} 8`}
        fill="none" stroke={PRIMARY} strokeWidth={2.5}
        strokeDasharray={width * 1.5}
        strokeDashoffset={width * 1.5 * (1 - p)}
        opacity={0.8}
      />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "DOPAMINE · 45 min" (hook with green band + coffee hero)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1_START;
  if (fl < 0 || frame > S1_END + 2) return null;

  const cam = useCamera(fl, "1a");
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);
  const openX = interpolate(openP, [0, 1], [-40, 0]);
  const openY = interpolate(openP, [0, 1], [25, 0]);

  const exitP = interpolate(fl, [S1_END - S1_START - 4, S1_END - S1_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 8;
  const exitX = exitP * 300;
  const exitY = exitP * -180;

  // Accent "DOPAMINE" screen shake at fl=6
  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, exitBlur);

  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Green band mask expand
  const bandP = sp(fl, 0, FPS, { stiffness: 180, damping: 16, mass: 0.6 });
  const bandClip = `inset(0 ${100 - bandP * 100}% 0 0)`;

  // Accent text animation
  const accentP = sp(fl, 2, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [4, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "45 min" SplitReveal
  const splitP = sp(fl, 6, FPS, SPRINGS.snappy);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const splitY = interpolate(splitP, [0, 1], [30, 0]);

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 — Deep background */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="CAFÉ" f={fl} s="g1a" fs={350} x={-60} y={250} r={-3} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{
            position: "absolute", left: 400, top: 600, width: 300, height: 300, borderRadius: "50%",
            background: `radial-gradient(circle, ${ACCENT_GREEN}15 0%, transparent 70%)`,
          }} />
        </div>

        {/* Z1 — Grid + deco */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          <PendulumLines frame={fl} delay={8} />
        </div>

        {/* Z2 — Visuels principaux */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={18} c={PRIMARY} sp={0.3} sd="s1d" />

          {/* Green horizontal band */}
          <div style={{
            position: "absolute", left: 0, top: 780, width: 1080, height: 200,
            backgroundColor: ACCENT_GREEN, clipPath: bandClip,
          }} />

          {/* Coffee cup hero image */}
          <div style={{
            position: "absolute", left: 540 - 210, top: 280,
            filter: "grayscale(100%) contrast(1.1)",
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter1-coffee.png"
              width={420} height={420}
              entrance="scale-rotate"
              delay={S1_START + 2}
              exitFrame={S1_END - 2}
              seed="cof1"
              shadow
            />
          </div>

          {/* Body filler on the band */}
          <BodyFiller x={100} y={800} width={350} opacity={0.5} color={WHITE} />

          <RegistrationMarks />
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "DOPAMINE" accent */}
          <div style={{ position: "absolute", top: 640, left: 100, right: 80 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 110, fontWeight: 900, color: colorFlash < 1 ? WHITE : PRIMARY,
                  letterSpacing: -2, textShadow: colorFlash >= 1 ? `0 0 60px ${ACCENT_GREEN}50, 0 0 120px ${ACCENT_GREEN}25` : "none",
                }}>
                  DOPAMINE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "45 min" on the band */}
          <div style={{
            position: "absolute", top: 840, left: 600,
            opacity: splitOp, transform: `translateY(${splitY}px)`,
          }}>
            <span style={{
              fontFamily: inter, fontSize: 72, fontWeight: 700, color: HIGHLIGHT_PINK,
            }}>
              45 min
            </span>
          </div>
        </div>

        {/* Z4 — Foreground bokeh */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={ACCENT_GREEN} sd="bk1a" />
        </div>
      </div>

      {/* POST-PROCESS */}
      <LightLeak progress={llP} color={ACCENT_GREEN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "CRASH arrive" (triangle + brain hero left)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2_START;
  if (fl < 0 || frame > S2_END + 2) return null;

  const cam = useCamera(fl, "2b");
  const openP = sp(fl, 0, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.12, 1]);
  const openX = interpolate(openP, [0, 1], [60, 0]);
  const openY = interpolate(openP, [0, 1], [-30, 0]);

  const exitP = interpolate(fl, [S2_END - S2_START - 4, S2_END - S2_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 8;
  const exitX = exitP * -300;
  const exitY = exitP * 200;

  // Accent "CRASH" screen shake at fl=8
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, exitBlur);

  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Green triangle expand
  const triP = sp(fl, 0, FPS, { stiffness: 140, damping: 14, mass: 0.7 });
  const triClip = `inset(0 ${100 - triP * 100}% 0 0)`;

  // Accent "CRASH" animation
  const accentP = sp(fl, 4, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [6, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "arrive" stagger
  const arriveP = sp(fl, 10, FPS, SPRINGS.snappy);
  const arriveOp = interpolate(arriveP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="CRASH" f={fl} s="g2b" fs={380} x={600} y={300} r={4} fontFamily={inter} c="rgba(0,0,0,0.04)" />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={14} c={PRIMARY} sp={0.25} sd="s2d" />

          {/* Green speech triangle */}
          <div style={{
            position: "absolute", left: 320, top: 350, width: 700, height: 420,
            backgroundColor: ACCENT_GREEN,
            clipPath: triClip,
            transform: "rotate(-5deg)",
            transformOrigin: "left center",
          }}>
            <div style={{
              width: "100%", height: "100%",
              clipPath: "polygon(0% 0%, 100% 15%, 100% 85%, 0% 100%)",
            }} />
          </div>

          {/* Crash brain halftone hero */}
          <div style={{
            position: "absolute", left: 40, top: 250,
            filter: "grayscale(100%) contrast(1.2)",
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter1-crash.png"
              width={380} height={500}
              entrance="slide-up"
              delay={S2_START}
              exitFrame={S2_END - 2}
              seed="crsh"
              shadow
            />
          </div>

          <BodyFiller x={450} y={750} width={300} opacity={0.4} color={SUBTLE_MID} />
          <RegistrationMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "CRASH" accent inside triangle area */}
          <div style={{ position: "absolute", top: 480, left: 420, right: 80 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`,
                opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 100, fontWeight: 900,
                  color: colorFlash < 1 ? WHITE : HIGHLIGHT_PINK,
                  textShadow: colorFlash >= 1 ? `0 0 60px ${HIGHLIGHT_PINK}60, 0 0 120px ${HIGHLIGHT_PINK}30` : "none",
                }}>
                  CRASH
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "arrive" */}
          <div style={{ position: "absolute", top: 610, left: 500, opacity: arriveOp }}>
            <CharStagger
              text="arrive"
              delay={S2_START + 10}
              fontSize={52} fontWeight={700} fontFamily={inter}
              color={WHITE} from="bottom" springConfig={SPRINGS.snappy}
            />
          </div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={HIGHLIGHT_PINK} sd="bk2b" />
        </div>
      </div>

      <LightLeak progress={llP} color={HIGHLIGHT_PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "ENCORE un autre" (diagonal beam + loop hero)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3_START;
  if (fl < 0 || frame > S3_END + 2) return null;

  const cam = useCamera(fl, "3c");
  const openP = sp(fl, 0, FPS, { stiffness: 90, damping: 17, mass: 1.0 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openY = interpolate(openP, [0, 1], [60, 0]);

  const exitP = interpolate(fl, [S3_END - S3_START - 4, S3_END - S3_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 8;
  const exitX = exitP * 250;
  const exitY = exitP * -250;

  const camX = cam.wX + exitX;
  const camY = cam.wY + openY + exitY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, exitBlur);

  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Diagonal beam MaskExpand
  const beamP = sp(fl, 0, FPS, { stiffness: 120, damping: 15, mass: 0.8 });
  const beamScale = interpolate(beamP, [0, 1], [0, 1]);

  // Accent "ENCORE"
  const accentP = sp(fl, 2, FPS, { stiffness: 200, damping: 12, mass: 1.0 });
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const encoreClip = `inset(0 ${100 - accentP * 100}% 0 0)`;

  // "un autre"
  const autreP = sp(fl, 6, FPS, SPRINGS.snappy);
  const autreOp = interpolate(autreP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="LOOP" f={fl} s="g3c" fs={420} x={-100} y={500} r={-5} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={16} c={PRIMARY} sp={0.35} sd="s3d" />

          {/* Diagonal beam */}
          <div style={{
            position: "absolute", left: 200, top: 150, width: 500, height: 1100,
            backgroundColor: ACCENT_GREEN, opacity: 0.8,
            transform: `rotate(20deg) scale(${beamScale})`, transformOrigin: "bottom right",
          }} />

          {/* Loop arrows hero */}
          <div style={{
            position: "absolute", left: 550, top: 400,
            filter: "grayscale(100%) contrast(1.1)",
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter1-loop.png"
              width={400} height={400}
              entrance="scale-rotate"
              delay={S3_START + 1}
              exitFrame={S3_END - 2}
              seed="lp3"
              springConfig={{ stiffness: 300, damping: 8, mass: 0.4 }}
              shadow
            />
          </div>

          <RegistrationMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "ENCORE" clip-path reveal */}
          <div style={{ position: "absolute", top: 550, left: 100, clipPath: encoreClip, opacity: accentOp }}>
            <span style={{
              fontFamily: inter, fontSize: 90, fontWeight: 900, color: PRIMARY,
              letterSpacing: 3,
            }}>
              ENCORE
            </span>
          </div>

          {/* "un autre" */}
          <div style={{ position: "absolute", top: 660, left: 100, opacity: autreOp }}>
            <CharStagger
              text="un autre"
              delay={S3_START + 6}
              fontSize={48} fontWeight={700} fontFamily={inter}
              color={HIGHLIGHT_PINK} from="bottom" springConfig={SPRINGS.snappy}
            />
          </div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={5} c={ACCENT_GREEN} sd="bk3c" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT_GREEN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 4 — "BOUCLE" + SHATTER (green circle + cascade + explosion)
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4_START;
  if (fl < 0 || frame > S4_END + 2) return null;
  // Hard kill S4 elements when S5 starts
  const s5Kill = frame >= S5_START;

  const cam = useCamera(fl, "4d");
  const openP = sp(fl, 0, FPS, { stiffness: 80, damping: 15, mass: 1.1 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [-30, 0]);
  const openY = interpolate(openP, [0, 1], [-20, 0]);

  // No standard exit — shatter IS the transition
  const SHATTER_TRIGGER = S4_START + 36;
  const shatterActive = frame >= SHATTER_TRIGGER;

  // Micro shake at shatter
  const skD = shatterActive ? Math.max(0, 1 - (frame - SHATTER_TRIGGER) / 12) : 0;
  const skX = shatterActive ? Math.sin(frame * 4.2) * 10 * skD : 0;
  const skY = shatterActive ? Math.cos(frame * 5.5) * 8 * skD : 0;

  const camX = cam.wX + openX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;

  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Green circle
  const circleP = sp(fl, 0, FPS, SPRINGS.elastic);
  const circleScale = interpolate(circleP, [0, 1], [0, 1]);
  const circleOp = s5Kill ? 0 : (shatterActive ? interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1);

  // Word cascade on circle
  const words = [
    { text: "et", delay: 4, size: 42, color: HIGHLIGHT_PINK, weight: 700 },
    { text: "tu", delay: 8, size: 42, color: HIGHLIGHT_PINK, weight: 700 },
    { text: "reprends", delay: 12, size: 56, color: WHITE, weight: 900 },
  ];

  // "BOUCLE" accent
  const boucleDelay = 20;
  const boucleP = sp(fl, boucleDelay, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const boucleScale = interpolate(boucleP, [0, 1], [2.2, 1]);
  const boucleOp = interpolate(boucleP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const boucleBlur = interpolate(boucleP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const boucleChroma = interpolate(boucleP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  const CX = 540;
  const CY = 700;
  const CR = 275;

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, #eae7e2 0%, #b8b5b0 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="∞" f={fl} s="g4d" fs={500} x={200} y={400} r={2} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={12} c={PRIMARY} sp={0.2} sd="s4d" />

          {/* Green circle */}
          <div style={{
            position: "absolute",
            left: CX - CR, top: CY - CR,
            width: CR * 2, height: CR * 2,
            borderRadius: "50%",
            backgroundColor: ACCENT_GREEN,
            transform: `scale(${circleScale})`,
            opacity: circleOp,
            boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
          }} />

          {/* Magnifying glasses */}
          <MagnifyingGlass x={700} y={380} size={120} frame={frame} delay={S4_START} />
          <MagnifyingGlass x={60} y={900} size={140} frame={frame} delay={S4_START + 3} />
          <MagnifyingGlass x={720} y={950} size={100} frame={frame} delay={S4_START + 6} />

          {/* Shatter fragments */}
          <ShatterFragments
            frame={frame} triggerFrame={SHATTER_TRIGGER}
            centerX={CX} centerY={CY} radius={CR}
          />

          <RegistrationMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word cascade on circle */}
          {!s5Kill && words.map((w, idx) => {
            const wP = sp(fl, w.delay, FPS, SPRINGS.snappy);
            const wOp = interpolate(wP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
            const wY = interpolate(wP, [0, 1], [20, 0]);
            // Fade out at shatter
            const shatterFade = shatterActive
              ? interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
              : 1;
            return (
              <div key={idx} style={{
                position: "absolute",
                top: CY - 80 + idx * 55,
                left: CX - 100,
                width: 200, textAlign: "center",
                opacity: wOp * shatterFade,
                transform: `translateY(${wY}px)`,
              }}>
                <span style={{
                  fontFamily: inter, fontSize: w.size, fontWeight: w.weight,
                  color: w.color,
                }}>
                  {w.text}
                </span>
              </div>
            );
          })}

          {/* "BOUCLE" accent */}
          {!s5Kill && (
            <div style={{
              position: "absolute", top: CY + 60, left: 0, width: 1080, textAlign: "center",
            }}>
              <ChromaticAberration intensity={boucleChroma}>
                <div style={{
                  transform: `scale(${boucleScale})`,
                  opacity: boucleOp * (shatterActive ? interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1),
                  filter: boucleBlur > 0.1 ? `blur(${boucleBlur}px)` : undefined,
                  transformOrigin: "center center",
                }}>
                  <span style={{
                    fontFamily: inter, fontSize: 70, fontWeight: 900, color: WHITE,
                    textShadow: `0 0 60px ${ACCENT_GREEN}50, 0 0 120px ${ACCENT_GREEN}25`,
                  }}>
                    BOUCLE
                  </span>
                </div>
              </ChromaticAberration>
            </div>
          )}
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={ACCENT_GREEN} sd="bk4d" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT_GREEN} />
      <ScanLineFlash progress={llP} />
      {shatterActive && <ChromaticAberration intensity={interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 6], [0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <div style={{ position: "absolute", inset: 0 }} />
      </ChromaticAberration>}
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 5 — "Boucle infinie" (clean resolution)
// ═════════════════════════════════════════════════════════════════════════════
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5_START;
  if (fl < 0 || frame > S5_END) return null;

  const cam = useCamera(fl, "5e");
  const openP = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const camX = cam.wX;
  const camY = cam.wY + interpolate(openP, [0, 1], [-15, 0]);
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;

  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "Boucle" typewriter
  const boucleTypeP = interpolate(fl, [2, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boucleChars = Math.floor(boucleTypeP * 6);

  // "infinie" bold
  const infinieP = sp(fl, 8, FPS, SPRINGS.snappy);
  const infinieOp = interpolate(infinieP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const infinieY = interpolate(infinieP, [0, 1], [20, 0]);

  // Attribution
  const attrP = interpolate(fl, [14, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const attrOp = interpolate(attrP, [0, 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 50%, #f5f2ed 0%, ${BG_EDGE} 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
        opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          {/* Soft warm glow */}
          <div style={{
            position: "absolute", left: 340, top: 700, width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, rgba(27,140,78,0.08) 0%, transparent 70%)`,
          }} />
        </div>

        {/* Z1 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={PRIMARY} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={8} c={PRIMARY} sp={0.15} sd="s5d" />
        </div>

        {/* Z3 — Clean centered text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 820, left: 0, width: 1080,
            textAlign: "center", padding: "0 60px",
          }}>
            {/* "Boucle" typewriter */}
            <span style={{
              fontFamily: inter, fontSize: 52, fontWeight: 400, color: SUBTLE_MID,
            }}>
              {"Boucle".slice(0, boucleChars)}
              {boucleChars < 6 && <span style={{ opacity: Math.sin(fl * 0.5) > 0 ? 0.8 : 0 }}>|</span>}
            </span>

            {/* "infinie" bold */}
            <div style={{
              marginTop: 10, opacity: infinieOp,
              transform: `translateY(${infinieY}px)`,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 52, fontWeight: 900, color: PRIMARY,
              }}>
                infinie
              </span>
            </div>

            {/* Underline swoosh */}
            <UnderlineSwoosh x={380} y={920} width={320} frame={fl} delay={10} />
          </div>

          {/* Attribution */}
          <div style={{
            position: "absolute", top: 960, left: 0, width: 1080,
            textAlign: "center", opacity: attrOp,
          }}>
            <span style={{
              fontFamily: playfair, fontSize: 28, fontStyle: "italic", color: SUBTLE_MID,
            }}>
              —café loop
            </span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={4} c={PRIMARY} sd="bk5e" />
        </div>
      </div>

      <LightLeak progress={llP} color={WHITE} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const GlassShatterIter1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`,
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
