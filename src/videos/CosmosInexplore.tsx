import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";

// ─── minimal-brain palette ──────────────────────────────────────────
const BG = "#f5f5f5";
const ACCENT = "#d4382c";
const HERO_COL = "#e8706a";
const HERO_SH = "#c94f4a";
const HERO_HL = "#f0918b";
const TX = "#1a1a1a";
const SUBTLE = "#d5d5d5";
const GRID_DOT = "#c8c8c8";
const PIN_COL = "#b0b0b0";
const ZIG_COL = "#2a2a2a";
const WHITE = "#ffffff";

// ─── Fonts ──────────────────────────────────────────────────────────
const { fontFamily: INTER } = loadInter("normal", {
  weights: ["400", "900"], subsets: ["latin"],
});
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", {
  weights: ["700"], subsets: ["latin"],
});

// ─── Planet Hero (inline SVG) ───────────────────────────────────────
const Planet: React.FC<{
  size: number; grey: number; frame: number; style?: React.CSSProperties;
}> = ({ size, grey, frame, style }) => {
  const floatY = Math.sin(frame * 0.08) * 5;
  const floatR = Math.sin(frame * 0.06) * 2;
  return (
    <div style={{
      width: size, height: size,
      transform: `translateY(${floatY}px) rotate(${floatR}deg)`,
      filter: `grayscale(${grey}) drop-shadow(0px 10px 10px rgba(0,0,0,0.05))`,
      ...style,
    }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        <defs>
          <radialGradient id="pl-g" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor={HERO_HL} />
            <stop offset="50%" stopColor={HERO_COL} />
            <stop offset="100%" stopColor={HERO_SH} />
          </radialGradient>
          <radialGradient id="pl-atmo" cx="50%" cy="50%" r="50%">
            <stop offset="85%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
          </radialGradient>
        </defs>
        <circle cx={100} cy={100} r={90} fill="url(#pl-g)" />
        <ellipse cx={100} cy={80} rx={75} ry={14} fill="none" stroke={HERO_SH}
          strokeWidth={0.8} opacity={0.2} />
        <ellipse cx={100} cy={115} rx={65} ry={11} fill="none" stroke={HERO_SH}
          strokeWidth={0.5} opacity={0.15} />
        <circle cx={100} cy={100} r={90} fill="url(#pl-atmo)" />
        <circle cx={68} cy={72} r={7} fill="none" stroke={HERO_SH}
          strokeWidth={0.3} opacity={0.12} />
        <circle cx={128} cy={108} r={5} fill="none" stroke={HERO_SH}
          strokeWidth={0.3} opacity={0.1} />
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 1 — TITLE CARD: Small planet on pin, ghost "cosmos"
// Layout: centered-hero | Camera: static-float | Reveals: Typewriter, spring-scale
// ═════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 72;
  if (frame > END) return null;
  const fl = frame;

  // ── Camera: very subtle wander (minimal-brain = clinical stillness) ──
  const wX = noise2D("c1x", fl * 0.006, 0) * 3;
  const wY = noise2D("c1y", fl * 0.005, 0.5) * 2;
  const wR = noise2D("c1r", fl * 0.004, 0.3) * 0.12;
  const wZ = 1 + Math.sin(fl * 0.04) * 0.001;

  const openP = sp(fl, 0, fps, { stiffness: 40, damping: 22, mass: 1.5 });
  const openScale = interpolate(openP, [0, 1], [1.04, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.4, 1], [2.5, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit push-in (gentle zoom towards planet as transition to Scene 2)
  const eP = interpolate(frame, [END - 12, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eS = 1 + eP * 0.15;
  const eB = eP * 3;

  const camX = wX;
  const camY = wY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── Ghost watermark "cosmos" ──
  const ghostOp = interpolate(fl, [5, 18], [0, 0.8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ghostFade = interpolate(fl, [END - 18, END], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Pin-needle ──
  const pinOp = interpolate(fl, [3, 13], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pinFade = interpolate(fl, [END - 15, END], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── "l'espace est" label ──
  const t1P = sp(fl, 8, fps, { stiffness: 60, damping: 22, mass: 1.5 });
  const t1Op = interpolate(t1P, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const t1Y = interpolate(t1P, [0, 1], [12, 0], { extrapolateRight: "clamp", easing: eOut });

  // ── "infini" accent keyword — spring scale pop ──
  const t2P = sp(fl, 20, fps, { stiffness: 200, damping: 12, mass: 0.8 });
  const t2Scale = interpolate(t2P, [0, 1], [0, 1]); // allow overshoot
  const t2Op = interpolate(t2P, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // ── "il s'étend sans fin" typewriter ──
  const twDelay = 34;
  const twElapsed = Math.max(0, fl - twDelay);
  const twText = "il s'étend sans fin";
  const twCount = Math.min(Math.floor(twElapsed / 1.5), twText.length);
  const twVisible = twText.slice(0, twCount);
  const twDone = twCount >= twText.length;
  const twCursor = !twDone || Math.sin(fl * 0.4) > 0;

  // ── Zigzag corners ──
  const zigP = sp(fl, 5, fps, { stiffness: 180, damping: 18, mass: 0.6 });
  const zigSlide = interpolate(zigP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const zigOp = interpolate(zigP, [0, 0.5], [0, 0.7], { extrapolateRight: "clamp" });
  const zigFade = interpolate(fl, [END - 12, END], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Swoosh arc (subtle, decorative) ──
  const swooshDraw = interpolate(fl, [10, 45], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });

  // ── Planet entrance ──
  const planetP = sp(fl, 2, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const planetOp = interpolate(planetP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const planetScale = interpolate(planetP, [0, 1], [0.6, 1], { extrapolateRight: "clamp", easing: eOutBack });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -60,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Background warmth (parallax 0.1x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.1}px, ${camY * 0.1}px)`,
        }}>
          <div style={{
            position: "absolute", left: 190, top: 550, width: 700, height: 700,
            background: `radial-gradient(circle, rgba(232,112,106,0.035) 0%, transparent 70%)`,
            borderRadius: "50%",
          }} />
        </div>

        {/* Z1 — Ghost watermark + swoosh (parallax 0.2x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.2}px, ${camY * 0.2}px)`,
        }}>
          {/* Ghost watermark */}
          <div style={{
            position: "absolute", top: 710, width: 1080, textAlign: "center",
            fontSize: 140, fontFamily: INTER, fontWeight: 900,
            color: SUBTLE, letterSpacing: "-2px", lineHeight: 1,
            opacity: ghostOp * ghostFade,
            pointerEvents: "none",
          }}>
            cosmos
          </div>
          {/* Swoosh arc */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M 960 180 Q 1020 960 960 1740" fill="none" stroke="#e0e0e0"
              strokeWidth={1.5} opacity={0.3}
              strokeDasharray={1620} strokeDashoffset={1620 * (1 - swooshDraw)} />
          </svg>
          {/* Dot-grid (very subtle, full) */}
          <div style={{
            position: "absolute", inset: 0, opacity: 0.15,
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "22px 22px", pointerEvents: "none",
          }} />
        </div>

        {/* Z2 — Planet + pin + zigzag (parallax 0.35x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.35}px, ${camY * 0.35}px)`,
        }}>
          {/* Planet */}
          <div style={{
            position: "absolute", left: 540 - 60, top: 730,
            opacity: planetOp,
            transform: `scale(${planetScale})`,
            transformOrigin: "60px 60px",
          }}>
            <Planet size={120} grey={1} frame={fl} />
          </div>
          {/* Pin-needle below planet */}
          <div style={{
            position: "absolute", left: 540 - 7, top: 860,
            display: "flex", flexDirection: "column", alignItems: "center",
            opacity: pinOp * pinFade,
          }}>
            <svg width={14} height={10} viewBox="0 0 14 10">
              <polygon points="0,0 14,0 7,10" fill={PIN_COL} />
            </svg>
            <div style={{ width: 2, height: 260, backgroundColor: PIN_COL }} />
          </div>
          {/* Zigzag top-left */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", left: 65 + zigSlide, top: 140,
            opacity: zigOp * zigFade,
          }}>
            <polyline points="0,10 10,2 20,10 30,2 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>
          {/* Zigzag bottom-right */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", right: 65 - zigSlide, bottom: 420,
            opacity: zigOp * zigFade,
          }}>
            <polyline points="0,10 10,18 20,10 30,18 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>
          {/* Floating light particles */}
          {Array.from({ length: 5 }, (_, i) => {
            const px = random(`s1px${i}`) * 900 + 90;
            const py = random(`s1py${i}`) * 1600 + 160;
            const sz = 2 + random(`s1ps${i}`) * 3;
            const drift = noise2D(`s1pd${i}`, fl * 0.004, 0) * 12;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: py,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT,
                opacity: 0.2 + random(`s1po${i}`) * 0.12,
              }} />
            );
          })}
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "l'espace est" */}
          <div style={{
            position: "absolute", top: 660, width: 1080, textAlign: "center",
            opacity: t1Op, transform: `translateY(${t1Y}px)`,
          }}>
            <span style={{
              fontSize: 22, fontFamily: INTER, fontWeight: 400,
              color: TX, letterSpacing: "0.08em",
              textTransform: "uppercase" as const,
            }}>
              l'espace est
            </span>
          </div>
          {/* "infini" accent */}
          <div style={{
            position: "absolute", top: 920, width: 1080, textAlign: "center",
            transform: `scale(${t2Scale})`, opacity: t2Op,
            transformOrigin: "center center",
          }}>
            <span style={{
              fontSize: 48, fontFamily: PLAYFAIR, fontStyle: "italic",
              fontWeight: 700, color: ACCENT,
            }}>
              infini
            </span>
          </div>
          {/* "il s'étend sans fin" typewriter */}
          <div style={{
            position: "absolute", top: 1180, width: 1080, textAlign: "center",
            opacity: fl >= twDelay ? 1 : 0,
          }}>
            <span style={{
              fontSize: 20, fontFamily: INTER, fontWeight: 400,
              color: TX, opacity: 0.5,
            }}>
              {twVisible}
              {twCursor && <span style={{ opacity: 0.4 }}>|</span>}
            </span>
          </div>
        </div>

        {/* Z4 — Foreground subtle particles (parallax -0.15x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.15}px, ${camY * -0.15}px)`,
          filter: "blur(2px)",
        }}>
          {Array.from({ length: 4 }, (_, i) => {
            const px = random(`fg1x${i}`) * 1000 + 40;
            const bY = random(`fg1y${i}`) * 1800 + 60;
            const sz = 8 + random(`fg1s${i}`) * 12;
            const drift = noise2D(`fg1d${i}`, fl * 0.003, 0) * 20;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: bY,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT, opacity: 0.06,
              }} />
            );
          })}
        </div>
      </div>

      {/* Post-process — clinical minimal */}
      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 2 — DEVELOPMENT: Planet scales up, shifts right. Bullet list left.
// Layout: split-asymmetric | Camera: push-in | Reveals: SplitReveal, spring-pop
// ═════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 68; const END = 156;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── Camera: subtle wander ──
  const wX = noise2D("c2x", fl * 0.005, 0) * 3;
  const wY = noise2D("c2y", fl * 0.004, 0.5) * 2;
  const wR = noise2D("c2r", fl * 0.003, 0.2) * 0.1;
  const wZ = 1 + Math.sin(fl * 0.035) * 0.001;

  const openP = sp(fl, 0, fps, { stiffness: 35, damping: 20, mass: 1.6 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit: horizontal slide begin
  const eP = interpolate(frame, [END - 10, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * -200;
  const eB = eP * 3;

  const camX = wX + eX;
  const camY = wY;
  const camR = wR;
  const camZ = wZ * openScale;
  const camB = Math.max(openBlur, eB);

  // ── Planet morph: small→large, grey→color, center→right ──
  const morphP = sp(fl, 0, fps, { stiffness: 30, damping: 16, mass: 1.4 });
  const planetScale = interpolate(morphP, [0, 1], [0.22, 1], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const planetGrey = interpolate(morphP, [0, 0.6, 1], [1, 0.3, 0], {
    extrapolateRight: "clamp",
  });
  const planetX = interpolate(morphP, [0, 1], [540, 700], {
    extrapolateRight: "clamp", easing: eOut,
  });
  const planetY = interpolate(morphP, [0, 1], [790, 650], {
    extrapolateRight: "clamp", easing: eOut,
  });
  const planetSize = 500;

  // ── Dot-grid left half ──
  const dotOp = interpolate(fl, [4, 20], [0, 0.35], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Swoosh curve right ──
  const swooshP = interpolate(fl, [2, 30], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });

  // ── "au-delà des" ── SplitReveal-like
  const t1P = sp(fl, 10, fps, { stiffness: 100, damping: 20, mass: 1 });
  const t1Split = interpolate(t1P, [0, 1], [30, 0]);
  const t1Op = interpolate(t1P, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // ── "ÉTOILES" accent — spring pop ──
  const t2P = sp(fl, 20, fps, { stiffness: 200, damping: 12, mass: 0.9 });
  const t2Scale = interpolate(t2P, [0, 1], [0, 1]); // overshoot
  const t2Op = interpolate(t2P, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });

  // Screen shake on ÉTOILES
  const shakeD = Math.max(0, 1 - (fl - 20) / 12);
  const skX = fl >= 20 ? Math.sin(fl * 3.8) * 2.5 * shakeD : 0;
  const skY = fl >= 20 ? Math.cos(fl * 4.5) * 1.5 * shakeD : 0;

  // ── Bullets stagger ──
  const bullets = ["Lointaines", "Mystérieuses", "Infinies"];
  const bulletDelays = [30, 37, 44];

  // ── Ghost watermark faded ──
  const ghostFadeIn = interpolate(fl, [5, 15], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ghostFadeOut = interpolate(fl, [END - START - 15, END - START], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -60,
        transform: `translate(${-camX - skX}px, ${-camY - skY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Background (parallax 0.1x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.1}px, ${(camY + skY) * 0.1}px)`,
        }}>
          <div style={{
            position: "absolute", left: 400, top: 400, width: 800, height: 800,
            background: `radial-gradient(circle, rgba(232,112,106,0.04) 0%, transparent 65%)`,
            borderRadius: "50%",
          }} />
          {/* Ghost watermark */}
          <div style={{
            position: "absolute", top: 350, left: -40,
            fontSize: 130, fontFamily: INTER, fontWeight: 900,
            color: SUBTLE, letterSpacing: "-2px", lineHeight: 1,
            opacity: ghostFadeIn * ghostFadeOut,
            pointerEvents: "none", whiteSpace: "nowrap",
            transform: `rotate(-4deg)`,
          }}>
            étoiles
          </div>
        </div>

        {/* Z1 — Dot-grid + swoosh (parallax 0.2x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.2}px, ${(camY + skY) * 0.2}px)`,
        }}>
          {/* Dot-grid left half */}
          <div style={{
            position: "absolute", left: 0, top: 0, width: "50%", height: "100%",
            opacity: dotOp,
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "20px 20px", pointerEvents: "none",
          }} />
          {/* Swoosh curve right */}
          <svg width={1080} height={1920} style={{
            position: "absolute", inset: 0, pointerEvents: "none",
          }}>
            <defs>
              <linearGradient id="sw2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0e0e0" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#e0e0e0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d="M 850 100 Q 920 960 850 1820" fill="none" stroke="url(#sw2)"
              strokeWidth={80} opacity={0.15}
              strokeDasharray={1800} strokeDashoffset={1800 * (1 - swooshP)} />
          </svg>
        </div>

        {/* Z2 — Planet hero + particles (parallax 0.35x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.35}px, ${(camY + skY) * 0.35}px)`,
        }}>
          {/* Planet — large coral, right-center, partially cropped */}
          <div style={{
            position: "absolute",
            left: planetX - planetSize / 2,
            top: planetY - planetSize / 2,
            transform: `scale(${planetScale})`,
            transformOrigin: "center center",
          }}>
            <Planet size={planetSize} grey={planetGrey} frame={fl} />
          </div>
          {/* Light particles */}
          {Array.from({ length: 6 }, (_, i) => {
            const px = random(`s2px${i}`) * 500 + 40;
            const py = random(`s2py${i}`) * 1600 + 160;
            const sz = 2 + random(`s2ps${i}`) * 3;
            const drift = noise2D(`s2pd${i}`, fl * 0.005, 0) * 10;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: py,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT,
                opacity: 0.18 + random(`s2po${i}`) * 0.1,
              }} />
            );
          })}
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "au-delà des" — split reveal */}
          <div style={{
            position: "absolute", top: 520, left: 80,
            overflow: "hidden", height: 32,
          }}>
            <div style={{
              transform: `translateY(${-t1Split}px)`, opacity: t1Op,
            }}>
              <span style={{
                fontSize: 22, fontFamily: INTER, fontWeight: 400,
                color: TX, letterSpacing: "0.08em",
                textTransform: "uppercase" as const,
              }}>
                au-delà des
              </span>
            </div>
          </div>

          {/* "ÉTOILES" accent */}
          <div style={{
            position: "absolute", top: 560, left: 80,
            transform: `scale(${t2Scale})`, opacity: t2Op,
            transformOrigin: "left center",
          }}>
            <span style={{
              fontSize: 44, fontFamily: PLAYFAIR, fontStyle: "italic",
              fontWeight: 700, color: ACCENT,
            }}>
              étoiles
            </span>
          </div>

          {/* Bullet list — staggered */}
          {bullets.map((b, i) => {
            const bP = sp(fl, bulletDelays[i], fps, {
              stiffness: 80, damping: 20, mass: 1,
            });
            const bOp = interpolate(bP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{
                position: "absolute", top: 650 + i * 55, left: 80,
                opacity: bOp, transform: `translateY(${bY}px)`,
              }}>
                <span style={{
                  fontSize: 38, fontFamily: PLAYFAIR, fontStyle: "italic",
                  fontWeight: 700, color: TX,
                }}>
                  •&nbsp;&nbsp;{b}
                </span>
              </div>
            );
          })}
        </div>

        {/* Z4 — Foreground (parallax -0.15x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * -0.15}px, ${(camY + skY) * -0.15}px)`,
          filter: "blur(2px)",
        }}>
          {Array.from({ length: 3 }, (_, i) => {
            const px = random(`fg2x${i}`) * 900 + 90;
            const bY = random(`fg2y${i}`) * 1700 + 100;
            const sz = 10 + random(`fg2s${i}`) * 15;
            const drift = noise2D(`fg2d${i}`, fl * 0.003, 0) * 18;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: bY,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT, opacity: 0.05,
              }} />
            );
          })}
        </div>
      </div>

      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// SCENE 3 — RESOLUTION: Planet slides left. Bullet list right. "EXPLORÉ"
// Layout: split-mirror | Camera: pan-horizontal | Reveals: TextScramble, scale-majestic
// ═════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 152; const END = 240;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── Camera: subtle wander ──
  const wX = noise2D("c3x", fl * 0.005, 0) * 2.5;
  const wY = noise2D("c3y", fl * 0.004, 0.4) * 2;
  const wR = noise2D("c3r", fl * 0.003, 0.6) * 0.1;
  const wZ = 1 + Math.sin(fl * 0.03) * 0.001;

  const openP = sp(fl, 0, fps, { stiffness: 30, damping: 18, mass: 1.8 });
  const openScale = interpolate(openP, [0, 1], [1.05, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  // Exit: gentle fade + slight scale-down
  const eP = interpolate(frame, [END - 16, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const eOp = interpolate(eP, [0.3, 1], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const eS = 1 - eP * 0.05;
  const eB = eP * 4;

  const camX = wX;
  const camY = wY;
  const camR = wR;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // ── Planet slides from right→left ──
  const slideP = sp(fl, 0, fps, { stiffness: 25, damping: 16, mass: 1.5 });
  const planetX = interpolate(slideP, [0, 1], [700, 300], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const planetSize = 500;

  // ── Dot-grid right half ──
  const dotOp = interpolate(fl, [6, 24], [0, 0.35], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Swoosh curve left ──
  const swooshP = interpolate(fl, [3, 28], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eOut,
  });

  // ── "que nul" — TextScramble-like ──
  const scramDelay = 8;
  const scramDur = 18;
  const scramText = "QUE NUL";
  const scramProg = interpolate(fl, [scramDelay, scramDelay + scramDur], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const scramChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const scramResult = scramText.split("").map((ch, i) => {
    if (ch === " ") return " ";
    const cp = interpolate(scramProg, [i / scramText.length, Math.min((i + 3) / scramText.length, 1)], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });
    if (cp >= 1) return ch;
    const ri = Math.floor(random(`sc3-${i}-${frame}`) * scramChars.length);
    return scramChars[ri];
  });
  const scramOp = interpolate(fl, [scramDelay, scramDelay + 3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── "N'A EXPLORÉ" accent — majestic scale-in ──
  const t2P = sp(fl, 22, fps, { stiffness: 100, damping: 16, mass: 1.2 });
  const t2Scale = interpolate(t2P, [0, 1], [0.3, 1], { extrapolateRight: "clamp", easing: eOutBack });
  const t2Op = interpolate(t2P, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const t2Blur = interpolate(t2P, [0, 0.15, 0.5, 1], [8, 3, 0, 0], { extrapolateRight: "clamp" });

  // Screen shake on accent
  const shakeD = Math.max(0, 1 - (fl - 22) / 12);
  const skX = fl >= 22 ? Math.sin(fl * 3.5) * 2 * shakeD : 0;
  const skY = fl >= 22 ? Math.cos(fl * 4.2) * 1.5 * shakeD : 0;

  // ── Bullets stagger ──
  const bullets = ["Cachés", "Inconnus", "Vierges"];
  const bulletDelays = [32, 39, 46];

  // ── Ghost watermark ──
  const ghostIn = interpolate(fl, [4, 14], [0, 0.5], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ghostOut = interpolate(fl, [END - START - 18, END - START], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // ── Zigzag marks (resolve scene) ──
  const zigP = sp(fl, 6, fps, { stiffness: 180, damping: 18, mass: 0.6 });
  const zigSlide = interpolate(zigP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const zigOp = interpolate(zigP, [0, 0.5], [0, 0.6], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity: eOp }}>
      <div style={{
        position: "absolute", inset: -60,
        transform: `translate(${-camX - skX}px, ${-camY - skY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Background (parallax 0.1x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.1}px, ${(camY + skY) * 0.1}px)`,
        }}>
          <div style={{
            position: "absolute", left: 50, top: 400, width: 700, height: 700,
            background: `radial-gradient(circle, rgba(232,112,106,0.04) 0%, transparent 65%)`,
            borderRadius: "50%",
          }} />
          {/* Ghost watermark */}
          <div style={{
            position: "absolute", top: 380, right: -60,
            fontSize: 120, fontFamily: INTER, fontWeight: 900,
            color: SUBTLE, letterSpacing: "-2px", lineHeight: 1,
            opacity: ghostIn * ghostOut,
            pointerEvents: "none", whiteSpace: "nowrap",
            transform: "rotate(3deg)",
          }}>
            mondes
          </div>
        </div>

        {/* Z1 — Dot-grid + swoosh (parallax 0.2x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.2}px, ${(camY + skY) * 0.2}px)`,
        }}>
          {/* Dot-grid right half */}
          <div style={{
            position: "absolute", left: "50%", top: 0, width: "50%", height: "100%",
            opacity: dotOp,
            background: `radial-gradient(circle, ${GRID_DOT} 1px, transparent 1px)`,
            backgroundSize: "20px 20px", pointerEvents: "none",
          }} />
          {/* Swoosh curve left */}
          <svg width={1080} height={1920} style={{
            position: "absolute", inset: 0, pointerEvents: "none",
          }}>
            <defs>
              <linearGradient id="sw3" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0e0e0" stopOpacity={0} />
                <stop offset="50%" stopColor="#e0e0e0" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#e0e0e0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d="M 230 100 Q 160 960 230 1820" fill="none" stroke="url(#sw3)"
              strokeWidth={80} opacity={0.15}
              strokeDasharray={1800} strokeDashoffset={1800 * (1 - swooshP)} />
          </svg>
        </div>

        {/* Z2 — Planet + particles + zigzag (parallax 0.35x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * 0.35}px, ${(camY + skY) * 0.35}px)`,
        }}>
          {/* Planet — large coral, left-center */}
          <div style={{
            position: "absolute",
            left: planetX - planetSize / 2,
            top: 650 - planetSize / 2,
          }}>
            <Planet size={planetSize} grey={0} frame={fl} />
          </div>
          {/* Zigzag top-right */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", right: 80 - zigSlide, top: 180,
            opacity: zigOp,
          }}>
            <polyline points="0,10 10,2 20,10 30,2 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>
          {/* Zigzag bottom-left */}
          <svg width={40} height={20} viewBox="0 0 40 20" style={{
            position: "absolute", left: 80 + zigSlide, bottom: 350,
            opacity: zigOp,
          }}>
            <polyline points="0,10 10,18 20,10 30,18 40,10" fill="none"
              stroke={ZIG_COL} strokeWidth={2} strokeLinecap="round" />
          </svg>
          {/* Light particles */}
          {Array.from({ length: 5 }, (_, i) => {
            const px = random(`s3px${i}`) * 500 + 540;
            const py = random(`s3py${i}`) * 1600 + 160;
            const sz = 2 + random(`s3ps${i}`) * 3;
            const drift = noise2D(`s3pd${i}`, fl * 0.005, 0) * 10;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: py,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT,
                opacity: 0.18 + random(`s3po${i}`) * 0.1,
              }} />
            );
          })}
        </div>

        {/* Z3 — Text (no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "QUE NUL" — scramble */}
          <div style={{
            position: "absolute", top: 520, right: 80,
            opacity: scramOp, textAlign: "right",
          }}>
            {scramResult.map((ch, i) => {
              const resolved = ch === scramText[i];
              return (
                <span key={i} style={{
                  fontSize: 22, fontFamily: INTER, fontWeight: 400,
                  color: TX, letterSpacing: "0.08em",
                  opacity: resolved ? 1 : 0.4,
                }}>
                  {ch}
                </span>
              );
            })}
          </div>

          {/* "n'a exploré" accent — majestic */}
          <div style={{
            position: "absolute", top: 560, right: 80,
            transform: `scale(${t2Scale})`, opacity: t2Op,
            filter: t2Blur > 0.1 ? `blur(${t2Blur}px)` : undefined,
            transformOrigin: "right center",
          }}>
            <span style={{
              fontSize: 44, fontFamily: PLAYFAIR, fontStyle: "italic",
              fontWeight: 700, color: ACCENT,
            }}>
              n'a exploré
            </span>
          </div>

          {/* Bullet list — right-aligned, staggered */}
          {bullets.map((b, i) => {
            const bP = sp(fl, bulletDelays[i], fps, {
              stiffness: 80, damping: 20, mass: 1,
            });
            const bOp = interpolate(bP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
            const bY = interpolate(bP, [0, 1], [20, 0], { extrapolateRight: "clamp", easing: eOut });
            return (
              <div key={i} style={{
                position: "absolute", top: 650 + i * 55, right: 80,
                opacity: bOp, transform: `translateY(${bY}px)`,
                textAlign: "right",
              }}>
                <span style={{
                  fontSize: 38, fontFamily: PLAYFAIR, fontStyle: "italic",
                  fontWeight: 700, color: TX,
                }}>
                  {b}&nbsp;&nbsp;•
                </span>
              </div>
            );
          })}

          {/* Watermark branding bottom */}
          <div style={{
            position: "absolute", bottom: 160, width: 1080, textAlign: "center",
            opacity: interpolate(fl, [50, 60], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }) * eOp,
          }}>
            <span style={{
              fontSize: 14, fontFamily: INTER, fontWeight: 700,
              color: TX, letterSpacing: "0.15em",
              textTransform: "uppercase" as const,
            }}>
              cosmos · inexploré
            </span>
          </div>
        </div>

        {/* Z4 — Foreground (parallax -0.15x) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${(camX + skX) * -0.15}px, ${(camY + skY) * -0.15}px)`,
          filter: "blur(2px)",
        }}>
          {Array.from({ length: 4 }, (_, i) => {
            const px = random(`fg3x${i}`) * 900 + 90;
            const bY = random(`fg3y${i}`) * 1700 + 100;
            const sz = 8 + random(`fg3s${i}`) * 14;
            const drift = noise2D(`fg3d${i}`, fl * 0.003, 0) * 20;
            return (
              <div key={i} style={{
                position: "absolute", left: px + drift, top: bY,
                width: sz, height: sz, borderRadius: "50%",
                backgroundColor: GRID_DOT, opacity: 0.05,
              }} />
            );
          })}
        </div>
      </div>

      <Vignette i={0.03} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════
// EXPORT
// ═════════════════════════════════════════════════════════════════════
export const CosmosInexplore: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
