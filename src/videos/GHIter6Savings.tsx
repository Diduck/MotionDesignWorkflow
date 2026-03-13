/**
 * GHIter6Savings — Your Savings Are Melting (Golden Hustle template)
 * FINAL iteration: ALL rules applied — frame-1 visible (23), text contrast (34),
 * blob semi-transparent (36), text delay=0 (28), oversized SVG (25+35)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import { SplitReveal, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: bebas } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "700", "800"], subsets: ["latin"] });

const BG_TOP = "#E8C832";
const BG_BOTTOM = "#1A1500";
const NEON = "#FFE44D";
const TX_PRIMARY = "#F5D442";
const TX_WHITE = "#FFFFFF";
const BLOB_COLOR = "#4A3D10";
const RED = "#D43030";
const FPS = 24;

const FAST_OPEN = { stiffness: 120, damping: 18, mass: 0.8 };
const INSTANT_HERO = { stiffness: 280, damping: 14, mass: 0.4 };

// Rule 34: HEAVY text shadow for gold-on-gold contrast
const HEAVY_SHADOW = "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)";

const useCamera = (frame: number) => ({
  wX: noise2D("gh6cX", frame * 0.012, 0) * 10,
  wY: noise2D("gh6cY", frame * 0.01, 0.5) * 7,
  wR: noise2D("gh6cR", frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxStyle = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return { transform: `translate(${c.wX * f}px, ${c.wY * f}px)` };
};

// ─── MELTING COIN STACK (650×800) ───────────────────────────────────────────
const MeltingCoins: React.FC<{ frame: number }> = ({ frame }) => {
  const p = sp(frame, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const opacity = Math.max(0.7, interpolate(p, [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" }));
  const meltProgress = interpolate(frame, [8, 44], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", left: 215, top: 150,
      width: 650, height: 800,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={650} height={800} viewBox="0 0 325 400">
        <defs>
          <filter id="gh6-coin-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh6-coin-halo" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.2" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Halo */}
        <ellipse cx="162" cy="200" rx="220" ry="250" fill="url(#gh6-coin-halo)" />
        {/* Alarm rings from top */}
        {[60, 80, 100].map((r, i) => (
          <circle key={i} cx="162" cy="80" r={r + frame * 0.5} fill="none"
            stroke={RED} strokeWidth={2}
            opacity={Math.max(0, 0.3 - (r + frame * 0.5 - 60) * 0.003)} />
        ))}
        {/* Coin stack — 5 coins from top to bottom */}
        {[0, 1, 2, 3, 4].map(i => {
          const y = 60 + i * 55;
          const melt = i >= 3 ? meltProgress * (i - 2) * 15 : 0;
          const dripLen = i >= 3 ? meltProgress * (i - 2) * 40 : 0;
          const wobble = i >= 3 ? Math.sin(frame * 0.15 + i) * meltProgress * 5 : 0;
          return (
            <g key={i}>
              {/* Coin body */}
              <ellipse cx={162 + wobble} cy={y + melt} rx={70 - i * 2} ry={18 + melt * 0.3}
                fill="rgba(10,8,0,0.85)" stroke={NEON} strokeWidth={4}
                filter="url(#gh6-coin-glow)" />
              {/* Coin face line */}
              <line x1={110 + wobble} y1={y + melt} x2={214 + wobble} y2={y + melt}
                stroke={NEON} strokeWidth={1.5} opacity={0.3} />
              {/* $ symbol on coin */}
              <text x={162 + wobble} y={y + melt + 6} textAnchor="middle"
                fill={NEON} fontSize={16} fontFamily={bebas} opacity={0.5}>$</text>
              {/* Drip trails (melting coins) */}
              {dripLen > 0 && (
                <>
                  <line x1={130 + wobble} y1={y + melt + 15}
                    x2={125 + wobble} y2={y + melt + 15 + dripLen}
                    stroke={NEON} strokeWidth={3} opacity={0.4}
                    strokeLinecap="round" />
                  <line x1={195 + wobble} y1={y + melt + 15}
                    x2={200 + wobble} y2={y + melt + 15 + dripLen * 0.7}
                    stroke={NEON} strokeWidth={2.5} opacity={0.3}
                    strokeLinecap="round" />
                  {/* Drip droplet */}
                  <circle cx={125 + wobble} cy={y + melt + 15 + dripLen + 5}
                    r={4} fill={NEON} opacity={0.3 * meltProgress} />
                </>
              )}
            </g>
          );
        })}
        {/* Coin thickness edges */}
        {[0, 1, 2].map(i => {
          const y = 60 + i * 55;
          return (
            <path key={`t${i}`}
              d={`M${92} ${y + 3} Q${162} ${y + 22} ${232} ${y + 3}`}
              fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.2} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── HOURGLASS (700×1100) ───────────────────────────────────────────────────
const Hourglass: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const p = sp(localF, 0, FPS, INSTANT_HERO);
  const scale = interpolate(p, [0, 1], [0.85, 1]);
  const opacity = Math.max(0.7, interpolate(p, [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" }));
  const sandLevel = interpolate(localF, [0, 47], [0.9, 0.2], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const bottomLevel = interpolate(localF, [0, 47], [0.1, 0.8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", left: 190, top: 100,
      width: 700, height: 1100,
      transform: `scale(${scale})`, opacity,
    }}>
      <svg width={700} height={1100} viewBox="0 0 350 550">
        <defs>
          <filter id="gh6-hg-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh6-hg-halo" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.18" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
          <clipPath id="gh6-top-bulb">
            <path d="M100 60 C100 60, 80 180, 160 240 L190 240 C270 180, 250 60, 250 60 Z" />
          </clipPath>
          <clipPath id="gh6-bot-bulb">
            <path d="M160 300 L190 300 C270 360, 250 480, 250 480 L100 480 C100 480, 80 360, 160 300 Z" />
          </clipPath>
        </defs>
        {/* Halo */}
        <ellipse cx="175" cy="275" rx="230" ry="300" fill="url(#gh6-hg-halo)" />
        {/* Timer tick marks */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 - 90) * Math.PI / 180;
          return (
            <line key={i}
              x1={175 + Math.cos(angle) * 150} y1={275 + Math.sin(angle) * 270}
              x2={175 + Math.cos(angle) * 160} y2={275 + Math.sin(angle) * 285}
              stroke={NEON} strokeWidth={2} opacity={0.15 + (i === 0 ? 0.2 : 0)} />
          );
        })}
        {/* Top frame */}
        <rect x="80" y="40" width="190" height="20" rx="4"
          fill="rgba(10,8,0,0.9)" stroke={NEON} strokeWidth={4} filter="url(#gh6-hg-glow)" />
        {/* Top bulb glass */}
        <path d="M100 60 C100 60, 80 180, 160 240 L190 240 C270 180, 250 60, 250 60"
          fill="rgba(10,8,0,0.6)" stroke={NEON} strokeWidth={3.5} filter="url(#gh6-hg-glow)" />
        {/* Sand in top bulb */}
        <rect x="80" y={60 + (1 - sandLevel) * 170} width="190" height={sandLevel * 170}
          fill={NEON} opacity={0.15} clipPath="url(#gh6-top-bulb)" />
        {/* Neck */}
        <rect x="155" y="240" width="40" height="60" rx="4"
          fill="rgba(10,8,0,0.7)" stroke={NEON} strokeWidth={2.5} />
        {/* Falling sand stream */}
        <line x1="175" y1="245" x2="175" y2="295"
          stroke={NEON} strokeWidth={3} opacity={0.4 + Math.sin(frame * 0.2) * 0.15}
          strokeDasharray="4,6" strokeDashoffset={-frame * 2} />
        {/* Bottom bulb glass */}
        <path d="M160 300 L190 300 C270 360, 250 480, 250 480 L100 480 C100 480, 80 360, 160 300"
          fill="rgba(10,8,0,0.6)" stroke={NEON} strokeWidth={3.5} filter="url(#gh6-hg-glow)" />
        {/* Sand in bottom bulb */}
        <rect x="80" y={480 - bottomLevel * 170} width="190" height={bottomLevel * 170}
          fill={NEON} opacity={0.15} clipPath="url(#gh6-bot-bulb)" />
        {/* Bottom frame */}
        <rect x="80" y="480" width="190" height="20" rx="4"
          fill="rgba(10,8,0,0.9)" stroke={NEON} strokeWidth={4} filter="url(#gh6-hg-glow)" />
        {/* Sand particles */}
        {Array.from({ length: 5 }, (_, i) => {
          const py = 260 + ((localF * 3 + i * 20) % 40);
          const px = 170 + Math.sin(frame * 0.3 + i) * 8;
          return (
            <circle key={i} cx={px} cy={py} r={2}
              fill={NEON} opacity={0.3 + Math.sin(frame * 0.2 + i) * 0.15} />
          );
        })}
      </svg>
    </div>
  );
};

// ─── RISING BAR CHART (650×900) ─────────────────────────────────────────────
const BarChart: React.FC<{ frame: number; localF: number }> = ({ frame, localF }) => {
  const bars = [
    { height: 200, delay: 0, label: "20%" },
    { height: 380, delay: 4, label: "55%" },
    { height: 600, delay: 8, label: "92%" },
  ];

  return (
    <div style={{
      position: "absolute", left: 215, top: 120,
      width: 650, height: 900,
      opacity: Math.max(0.7, interpolate(sp(localF, 0, FPS, INSTANT_HERO), [0, 0.3], [0.7, 1], { extrapolateRight: "clamp" })),
    }}>
      <svg width={650} height={900} viewBox="0 0 325 450">
        <defs>
          <filter id="gh6-bar-glow">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={NEON} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={NEON} floodOpacity="0.2" />
          </filter>
          <radialGradient id="gh6-bar-halo" cx="50%" cy="60%" r="65%">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.18" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gh6-bar-fill" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="rgba(10,8,0,0.9)" />
            <stop offset="80%" stopColor="rgba(10,8,0,0.7)" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <ellipse cx="162" cy="280" rx="200" ry="230" fill="url(#gh6-bar-halo)" />
        {/* Baseline */}
        <line x1="30" y1="420" x2="295" y2="420" stroke={NEON} strokeWidth={3} opacity={0.4} />
        {/* Bars */}
        {bars.map((bar, i) => {
          const bp = sp(localF, bar.delay, FPS, INSTANT_HERO);
          const barH = interpolate(bp, [0, 1], [0, bar.height]);
          const x = 50 + i * 95;
          const barTop = 420 - barH;
          return (
            <g key={i}>
              {/* Bar body */}
              <rect x={x} y={barTop} width={70} height={barH} rx={6}
                fill="url(#gh6-bar-fill)" stroke={NEON} strokeWidth={3.5}
                filter="url(#gh6-bar-glow)" />
              {/* Percentage label inside bar */}
              {barH > 60 && (
                <text x={x + 35} y={barTop + 35} textAnchor="middle"
                  fill={NEON} fontSize={18} fontFamily={bebas} opacity={0.7}>
                  {bar.label}
                </text>
              )}
              {/* Top cap glow */}
              <rect x={x + 5} y={barTop} width={60} height={6} rx={3}
                fill={NEON} opacity={0.2 + Math.sin(frame * 0.1 + i) * 0.1} />
            </g>
          );
        })}
        {/* Upward arrow between bars */}
        <path d="M162 380 L162 100 M145 120 L162 95 L179 120"
          fill="none" stroke={NEON} strokeWidth={3} opacity={0.2}
          strokeLinecap="round" strokeLinejoin="round" />
        {/* Star burst on top bar */}
        {(() => {
          const starOp = interpolate(localF, [12, 20], [0, 0.6], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return Array.from({ length: 8 }, (_, i) => {
            const angle = (i * 45 + frame * 2) * Math.PI / 180;
            const r1 = 15, r2 = 30;
            return (
              <line key={i}
                x1={275 + Math.cos(angle) * r1} y1={(420 - bars[2].height * interpolate(sp(localF, 8, FPS, INSTANT_HERO), [0, 1], [0, 1])) + Math.sin(angle) * r1}
                x2={275 + Math.cos(angle) * r2} y2={(420 - bars[2].height * interpolate(sp(localF, 8, FPS, INSTANT_HERO), [0, 1], [0, 1])) + Math.sin(angle) * r2}
                stroke={NEON} strokeWidth={2} opacity={starOp} strokeLinecap="round" />
            );
          });
        })()}
      </svg>
    </div>
  );
};

// ─── BLOB TRANSITION (rule 26: hold 8%, rule 36: semi-transparent) ──────────
const BlobTransition: React.FC<{
  frame: number; start: number; duration?: number; label?: string; seed?: string;
}> = ({ frame, start, duration = 16, label, seed = "gh6blob" }) => {
  const localF = frame - start;
  if (localF < 0 || localF > duration) return null;
  const expandEnd = duration * 0.46;
  const holdEnd = duration * 0.54;
  let coverage: number;
  if (localF < expandEnd) {
    coverage = interpolate(localF, [0, expandEnd], [0, 1], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  } else if (localF < holdEnd) { coverage = 1; }
  else {
    coverage = interpolate(localF, [holdEnd, duration], [1, 0], {
      extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
    });
  }
  if (coverage < 0.01) return null;

  const numPoints = 24;
  const cx = 540, cy = 960, baseR = coverage * 1400;
  const points = Array.from({ length: numPoints }, (_, i) => {
    const angle = (i / numPoints) * Math.PI * 2;
    const noiseVal = noise2D(seed, i * 0.25, localF * 0.06) * 0.45;
    const r = baseR * (1 + noiseVal);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(" ");

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`${seed}-bf`}><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id={`${seed}-bc`}><polygon points={points} /></clipPath>
        </defs>
        <polygon points={points} fill="#6B5A1A" filter={`url(#${seed}-bf)`} opacity={0.7} />
        {/* Rule 36: semi-transparent blob peak (0.92) */}
        <rect width={1080} height={1920} fill={BLOB_COLOR} clipPath={`url(#${seed}-bc)`}
          opacity={0.92} />
      </svg>
      {label && coverage > 0.85 && (
        <div style={{
          position: "absolute", top: "45%", left: "50%",
          transform: "translate(-50%, -50%)", textAlign: "center", zIndex: 101,
        }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 180, color: TX_WHITE }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── DOLLAR THREAD ──────────────────────────────────────────────────────────
const DollarThread: React.FC<{ frame: number }> = ({ frame }) => {
  const count = frame < 48 ? 1 : frame < 96 ? 2 : 3;
  const opacity = interpolate(frame, [2, 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", top: 50, left: 0, width: 1080, zIndex: 15,
      opacity, display: "flex", justifyContent: "center", gap: 24,
    }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{
          fontFamily: bebas, fontSize: 28, color: NEON,
          opacity: 0.7 + Math.sin(frame * 0.12 + i * 1.5) * 0.3,
          filter: `drop-shadow(0 0 6px ${NEON})`,
        }}>$</div>
      ))}
    </div>
  );
};

// ─── LOWER DECORATION ───────────────────────────────────────────────────────
const LowerDeco: React.FC<{ frame: number; scene: number }> = ({ frame, scene }) => {
  const progress = interpolate(frame, [0, 143], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 180, top: 1550, width: 720, height: 4, zIndex: 3 }}>
      <div style={{
        width: `${progress * 100}%`, height: "100%",
        background: `linear-gradient(90deg, ${NEON}, rgba(255,228,77,0.1))`,
        borderRadius: 2, boxShadow: `0 0 12px ${NEON}`, opacity: 0.4,
      }} />
      <div style={{ display: "flex", gap: 24, marginTop: 20, justifyContent: "center" }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: "50%",
            backgroundColor: i <= scene ? NEON : "rgba(255,228,77,0.15)",
            opacity: 0.6 + Math.sin(frame * 0.1 + i) * 0.2,
          }} />
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
const Scene1Coins: React.FC<{ frame: number }> = ({ frame }) => {
  const END = 48;
  if (frame < 0 || frame > END + 8) return null;
  const fl = frame;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);
  const exitP = interpolate(fl, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
  const zoomIn = interpolate(fl, [0, END], [1, 1.05], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="$$$" f={fl} s="gh6g1" fs={350} x={-50} y={350} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh6dt1" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <MeltingCoins frame={fl} />
      </div>
      {/* Rule 34: heavy shadow for text contrast */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1020 }}>
          <SplitReveal text="YOUR SAVINGS" delay={3} fontSize={138} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: HEAVY_SHADOW }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1190 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 138, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: HEAVY_SHADOW,
                }}>ARE MELTING</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh6bk1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2Hourglass: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 48, END = 96;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const exitP = interpolate(fl, [END - START - 8, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="TIME" f={fl} s="gh6g2" fs={300} x={40} y={450} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(255,228,77,0.12)" sd="gh6dt2" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <Hourglass frame={frame} localF={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1000 }}>
          <SplitReveal text="EVERY SECOND" delay={0} fontSize={130} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: HEAVY_SHADOW }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1170 }}>
          {(() => {
            const acP = sp(fl, 8, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 178, fontWeight: 900, color: TX_WHITE,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: HEAVY_SHADOW,
                }}>COUNTS</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={6} c={NEON} sd="gh6bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3Bars: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 96, END = 143;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;
  const cam = useCamera(frame);

  const openP = sp(fl, 0, FPS, FAST_OPEN);
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
        <Ghost t="GROW" f={fl} s="gh6g3" fs={350} x={-30} y={400} c="rgba(255,228,77,0.04)" fontFamily={bebas} />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(255,228,77,0.1)" sd="gh6dt3" />
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
        <BarChart frame={frame} localF={fl} />
      </div>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 180, top: 1050 }}>
          <SplitReveal text="INVEST" delay={0} fontSize={158} fontWeight={900}
            fontFamily={bebas} color={TX_PRIMARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: HEAVY_SHADOW }} />
        </div>
        <div style={{ position: "absolute", left: 180, top: 1230 }}>
          {(() => {
            const acP = sp(fl, 10, FPS, SPRINGS.elastic);
            const acScale = interpolate(acP, [0, 1], [2.2, 1]);
            const acBlur = interpolate(acP, [0, 1], [12, 0], { extrapolateRight: "clamp" });
            const acOp = interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
            return (
              <ChromaticAberration intensity={interpolate(acP, [0.3, 0.6], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <div style={{
                  fontFamily: bebas, fontSize: 178, fontWeight: 900, color: RED,
                  transform: `scale(${acScale})`, transformOrigin: "center center",
                  filter: `blur(${acBlur}px)`, opacity: acOp,
                  textShadow: HEAVY_SHADOW,
                }}>OR LOSE</div>
              </ChromaticAberration>
            );
          })()}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
        <Bokeh f={fl} n={5} c={NEON} sd="gh6bk3" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const GHIter6Savings: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)`,
    }}>
      <Scene1Coins frame={frame} />
      <Scene2Hourglass frame={frame} />
      <Scene3Bars frame={frame} />

      <BlobTransition frame={frame} start={38} duration={16} label="2" seed="gh6b1" />
      <BlobTransition frame={frame} start={86} duration={14} label="3" seed="gh6b2" />

      <DollarThread frame={frame} />
      <LowerDeco frame={frame} scene={frame < 48 ? 0 : frame < 96 ? 1 : 2} />

      <Grain opacity={0.04} />
      <Vignette i={0.55} />
      <EdgeBlur intensity={35} color="rgba(10,8,0,0.6)" />
      <LightLeak progress={frame / 143} />
      <ScanLineFlash progress={frame / 143} />
    </AbsoluteFill>
  );
};
