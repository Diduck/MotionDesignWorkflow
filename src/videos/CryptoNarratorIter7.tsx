/**
 * CryptoNarratorIter7 — "4 secondes. C'est le temps que tu as pour capter l'attention."
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 7/10 — attention/scroll/temps
 *
 * SAFE MARGINS: left>=120px, right>=120px, top>=200px, bottom>=200px
 * All text uses flex layout (no position absolute overlap)
 * Frame 0 bright element (globe glow)
 * Visual anchor in every scene
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["300", "700", "900"],
  subsets: ["latin"],
});

const BG = "#0a0e1a";
const BG_RAD = "#1a2340";
const GOLD = "#c8a832";
const GLOW = "#40b0ff";
const TX_MUTED = "#8899aa";
const TX = "#ffffff";
const RED_ACCENT = "#e05040";

const FPS = 24;
const W = 1080;
const H = 1920;

const ML = 120;
const MR = 120;
const MT = 200;
const MB = 200;

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── LIGHT RAIN ────────────────────────────────────────────────────────────
const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni7-lr",
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`${seed}x${i}`) * W;
      const h = 100 + random(`${seed}h${i}`) * 300;
      const speed = 100 + random(`${seed}s${i}`) * 200;
      const yPos = ((frame * speed / FPS + random(`${seed}y${i}`) * 2000) % 2200) - 200;
      const op = 0.06 + random(`${seed}o${i}`) * 0.09;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${op}), transparent)`,
        }} />
      );
    })}
  </>
);

// ─── GLOBE ─────────────────────────────────────────────────────────────────
const Globe: React.FC<{ frame: number; size: number }> = ({ frame, size }) => {
  const rotY = frame * 0.5;
  const driftY = Math.sin(frame * 0.03) * 5;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0 60%, #0a2050 100%)`,
      boxShadow: `0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`,
      position: "relative", transform: `translateY(${driftY}px)`, overflow: "hidden",
    }}>
      <svg viewBox="0 0 400 400" width={size} height={size} style={{
        position: "absolute", inset: 0, transform: `rotateY(${rotY}deg)`, opacity: 0.5,
      }}>
        <path d="M200 60 Q230 100 220 140 Q250 170 235 210 Q260 240 240 280 Q230 310 210 330 Q195 310 190 270 Q175 240 185 200 Q170 160 180 120 Z"
          fill="none" stroke={TX} strokeWidth="2" opacity="0.6" />
      </svg>
      <div style={{
        position: "absolute", top: "15%", left: "25%",
        width: "30%", height: "20%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
      }} />
    </div>
  );
};

// ─── MASCOT ────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number; opacity?: number }> = ({
  frame, size, opacity: extOp = 1,
}) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;
  return (
    <div style={{
      position: "relative", width: size, height: size * 1.2,
      transform: `scale(${breathe})`, opacity: extOp,
    }}>
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      <div style={{
        position: "absolute", top: 0, left: (size - headSize) / 2,
        width: headSize, height: headSize, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)`,
        boxShadow: `0 0 50px rgba(64,176,255,0.25)`,
      }}>
        <div style={{ position: "absolute", top: "42%", left: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <div style={{ position: "absolute", top: "42%", right: "32%", width: 8, height: 8, borderRadius: "50%", backgroundColor: TX }} />
        <svg style={{ position: "absolute", top: "58%", left: "38%", width: "24%", height: "12%" }} viewBox="0 0 20 8">
          <path d="M2 4 Q10 0, 18 4" fill="none" stroke={TX} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// ─── TIMER RING ────────────────────────────────────────────────────────────
const TimerRing: React.FC<{ frame: number; size: number; progress: number }> = ({
  frame, size, progress,
}) => {
  const r = size / 2 - 12;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - progress);
  const pulse = 0.6 + Math.sin(frame * 0.1) * 0.1;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="cni7-ring-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={RED_ACCENT} floodOpacity="0.4" />
        </filter>
      </defs>
      {/* BG ring */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={TX_MUTED} strokeWidth="4" opacity={0.15} />
      {/* Active ring */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={progress > 0.7 ? RED_ACCENT : GLOW}
        strokeWidth="6" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={dashOffset}
        opacity={pulse} filter="url(#cni7-ring-glow)"
        style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
      />
    </svg>
  );
};

// ─── PHONE OUTLINE SVG ─────────────────────────────────────────────────────
const PhoneOutline: React.FC<{ size: number; opacity?: number }> = ({
  size, opacity: op = 0.4,
}) => (
  <svg width={size} height={size * 2} viewBox="0 0 200 400" opacity={op}>
    <rect x="10" y="10" width="180" height="380" rx="30" ry="30"
      fill="none" stroke={GLOW} strokeWidth="3" />
    {/* Top notch */}
    <rect x="70" y="20" width="60" height="6" rx="3" fill={GLOW} opacity={0.3} />
    {/* Screen area */}
    <rect x="20" y="50" width="160" height="300" rx="4"
      fill="none" stroke={TX_MUTED} strokeWidth="1" opacity={0.2} />
    {/* Home bar */}
    <rect x="65" y="370" width="70" height="5" rx="2.5" fill={TX_MUTED} opacity={0.3} />
  </svg>
);

// ─── SWIPE LINES ───────────────────────────────────────────────────────────
const SwipeLines: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = frame - delay;
  if (fl < 0) return null;
  return (
    <>
      {Array.from({ length: 5 }, (_, i) => {
        const lineP = interpolate(fl - i * 3, [0, 12], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const yStart = 300 + i * 80;
        const yEnd = yStart + 200;
        const y = interpolate(lineP, [0, 1], [yStart, yEnd]);
        const op = interpolate(lineP, [0, 0.2, 0.8, 1], [0, 0.5, 0.3, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        return (
          <div key={i} style={{
            position: "absolute",
            left: W / 2 + 60 - 40 + random(`cni7sw${i}`) * 80,
            top: y + 60,
            width: 3, height: 60,
            borderRadius: 2,
            background: `linear-gradient(to bottom, transparent, ${GLOW}60, transparent)`,
            opacity: op,
          }} />
        );
      })}
    </>
  );
};

// ─── FLEX WORD ROW ─────────────────────────────────────────────────────────
const FlexWords: React.FC<{
  words: Array<{ text: string; emphasis?: boolean; color?: string }>;
  frame: number; delay: number;
  x: number; y: number; maxW?: number; align?: "left" | "center" | "right";
  fontSize?: number; emphasisSize?: number;
}> = ({ words, frame, delay, x, y, maxW = W - ML - MR, align = "left",
  fontSize = 38, emphasisSize = 54,
}) => (
  <div style={{
    position: "absolute", left: x, top: y, maxWidth: maxW,
    display: "flex", flexWrap: "wrap", gap: "4px 14px",
    justifyContent: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
  }}>
    {words.map((w, i) => {
      const wP = sp(frame, delay + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
      const colShift = interpolate(wP, [0.5, 1], [0, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
      return (
        <span key={i} style={{
          fontFamily: inter, fontSize: w.emphasis ? emphasisSize : fontSize,
          fontWeight: w.emphasis ? 700 : 300,
          color: w.color ?? (w.emphasis ? TX : `rgb(${136 + colShift * 119},${153 + colShift * 102},${170 + colShift * 85})`),
          opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          transform: `scale(${interpolate(wP, [0, 1], [0.85, 1])})`,
          display: "inline-block", lineHeight: 1.3,
        }}>
          {w.text}
        </span>
      );
    })}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "4 SECONDES" countdown + timer ring + globe
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 84;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i7s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Countdown 4 -> 0
  const countdownDur = 60; // frames for countdown
  const countdownP = interpolate(fl, [8, 8 + countdownDur], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const countVal = Math.max(0, 4 - Math.floor(countdownP * 4.99));

  // Timer ring progress (shrinks from full to empty)
  const ringProgress = 1 - countdownP;

  // Counter digit spring pop on each change
  const prevCount = Math.max(0, 4 - Math.floor(
    interpolate(fl - 1, [8, 8 + countdownDur], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }) * 4.99
  ));
  const digitChanged = countVal !== prevCount && fl > 8;
  const digitScale = digitChanged
    ? interpolate(fl % 15, [0, 3, 8], [1.3, 0.95, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 1;

  // "SECONDES" accent ChromaticAberration
  const accentP = sp(fl, 14, FPS, SPRINGS.elastic);
  const chromaI = interpolate(fl, [18, 22, 30], [0, 1.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on accent
  const shakeF = 20;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="TIME" f={fl} s="cni7g1" fs={280} x={-60} y={400}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni7-lr1" />
          {/* BRIGHT GLOW frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 700 + 60,
            width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.35, filter: "blur(25px)",
          }} />
        </div>

        {/* Z1 — Globe behind counter */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 180, top: 850 + 60,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.3, 0.5], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={360} />
        </div>

        {/* Z2 — Timer ring + dashed rotating circle */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Timer ring centered */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 160, top: 600 + 60,
            opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.3], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}>
            <TimerRing frame={fl} size={320} progress={ringProgress} />
          </div>

          {/* Dashed orbit circle */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 560 + 60,
            width: 400, height: 400,
          }} viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="180" fill="none"
              stroke={GLOW} strokeWidth="1.5" strokeDasharray="10 8"
              opacity={0.25}
              style={{ transform: `rotate(${fl * 0.6}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Word-by-word top */}
          <FlexWords
            words={[
              { text: "C'est" }, { text: "le" }, { text: "temps", emphasis: true },
              { text: "que" }, { text: "tu" }, { text: "as" },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
          />

          {/* Giant counter center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60,
            top: 660 + 60, textAlign: "center",
          }}>
            <div style={{
              fontFamily: inter, fontSize: 180, fontWeight: 900,
              color: countVal <= 1 ? RED_ACCENT : TX,
              lineHeight: 1,
              textShadow: countVal <= 1
                ? `0 0 60px ${RED_ACCENT}60, 0 0 120px ${RED_ACCENT}30`
                : `0 0 60px ${GLOW}40, 0 0 120px ${GLOW}20`,
              opacity: interpolate(sp(fl, 6, FPS, SPRINGS.elastic), [0, 0.3], [0, 1], {
                extrapolateRight: "clamp",
              }),
              transform: `scale(${digitScale})`,
              display: "inline-block",
            }}>
              {countVal}
            </div>
          </div>

          {/* "SECONDES" accent below ring */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60,
            top: 960 + 60, textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 56, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                display: "inline-block",
              }}>
                SECONDES
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash on accent */}
          {fl >= 18 && fl <= 21 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [18, 21], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Z4 — foreground particles */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni7bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni7dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "SCROLL" + phone + swipe motion
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80, END = 164;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 5]);
  const exitOp = interpolate(exitP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "i7s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Phone entrance
  const phoneP = sp(fl, 4, FPS, SPRINGS.snappy);
  const phoneScale = interpolate(phoneP, [0, 1], [0.7, 1]);

  // "SCROLL" accent
  const accentP = sp(fl, 18, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [2.5, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [10, 0]);
  const chromaI2 = interpolate(fl, [22, 26, 34], [0, 1.3, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Strikethrough line across "SCROLL"
  const strikeP = interpolate(fl, [24, 34], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Screen shake
  const shakeF = 24;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 4.5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3 * skD : 0;

  // Silhouette finger (scrolling gesture)
  const fingerY = interpolate(fl, [8, 50], [0, 300], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="SWIPE" f={fl} s="cni7g2" fs={240} x={-50} y={550}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni7-lr2" />
          {/* Silhouette scrolling figure */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 + 100, top: 400 + 60,
            width: 200, height: 500,
          }} viewBox="0 0 200 500" opacity={0.08}>
            <ellipse cx="100" cy="70" rx="40" ry="50" fill="#1a2a50" />
            <path d="M100 120 C60 120 30 150 20 190 L10 280 L20 300 L50 240 L70 200 L90 180 L100 175 L110 180 L130 200 L150 240 L180 300 L190 280 L180 190 C170 150 140 120 100 120Z"
              fill="#1a2a50" />
            {/* Extended arm pointing down (scrolling) */}
            <path d={`M140 200 L160 ${250 + fingerY * 0.3} L150 ${260 + fingerY * 0.3} L135 210Z`}
              fill="#1a2a50" />
          </svg>
        </div>

        {/* Z1 — Phone outline */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 80, top: 500 + 60,
          transform: pxZ(1, cam, `scale(${phoneScale})`),
          opacity: interpolate(phoneP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <PhoneOutline size={160} opacity={0.5} />
          {/* Scroll content lines inside phone */}
          {Array.from({ length: 6 }, (_, i) => {
            const lineY = 80 + i * 45 - fingerY * 0.4;
            const lineOp = interpolate(lineY, [60, 80, 280, 300], [0, 0.3, 0.3, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            return (
              <div key={i} style={{
                position: "absolute", left: 30, top: lineY,
                width: 100 + random(`cni7ln${i}`) * 50, height: 6,
                borderRadius: 3,
                background: `linear-gradient(to right, ${GLOW}30, ${TX_MUTED}20)`,
                opacity: lineOp,
              }} />
            );
          })}
        </div>

        {/* Z2 — Swipe motion lines */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <SwipeLines frame={fl} delay={8} />
          {/* Floating finger icon */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 30, top: 700 + 60 + fingerY * 0.5,
            opacity: interpolate(fl, [8, 14, 50, 56], [0, 0.5, 0.5, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <svg width="40" height="50" viewBox="0 0 40 50">
              <ellipse cx="20" cy="12" rx="10" ry="12" fill={GLOW} opacity={0.3} />
              <rect x="14" y="12" width="12" height="30" rx="6" fill={GLOW} opacity={0.25} />
            </svg>
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Words top-right */}
          <FlexWords
            words={[
              { text: "Le" }, { text: "scroll" }, { text: "continue." },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
            align="right"
          />

          {/* "SCROLL" accent bottom-left */}
          <div style={{
            position: "absolute", left: ML + 60, top: H - MB + 60 - 160,
          }}>
            <ChromaticAberration intensity={chromaI2}>
              <div style={{ position: "relative", display: "inline-block" }}>
                <div style={{
                  fontFamily: inter, fontSize: 72, fontWeight: 900,
                  color: RED_ACCENT, lineHeight: 1.1,
                  textShadow: `0 0 60px ${RED_ACCENT}50`,
                  opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `scale(${accentScale})`,
                  filter: `blur(${accentBlur}px)`,
                  display: "inline-block",
                }}>
                  SCROLL
                </div>
                {/* Red strikethrough */}
                <div style={{
                  position: "absolute", left: -8, top: "50%",
                  width: `${strikeP * 110}%`, height: 4,
                  background: RED_ACCENT, borderRadius: 2,
                  opacity: 0.8, transform: "translateY(-50%)",
                }} />
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 22 && fl <= 25 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [22, 25], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third line */}
        <div style={{
          position: "absolute", left: 300 + 60, top: H - MB + 60 - 20,
          width: 400, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}25, transparent)`,
          opacity: 0.3,
        }} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni7bk2" />
          <Dots f={fl} n={8} c={GLOW} sd="cni7dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "SANS TOI" + mascot fading + globe glow
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160, END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i7s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "SANS TOI" accent
  const accentP = sp(fl, 12, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [2.5, 1]);
  const accentBlur3 = interpolate(accentP, [0, 1], [10, 0]);
  const chromaI3 = interpolate(fl, [16, 20, 28], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake
  const shakeF = 18;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Mascot fading away
  const mascotFade = interpolate(fl, [20, 60], [1, 0.08], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const mascotDriftY = interpolate(fl, [20, 60], [0, 40], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Globe thread glow pulsing
  const globePulse = 0.15 + Math.sin(fl * 0.08) * 0.05;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — globe glow thread bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="ALONE" f={fl} s="cni7g3" fs={240} x={-40} y={500}
            c="rgba(64,176,255,0.02)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni7-lr3" />
          {/* Globe glow thread — multiple concentric rings */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 300, top: 700 + 60,
            width: 600, height: 600,
          }}>
            {Array.from({ length: 4 }, (_, i) => {
              const ringSize = 200 + i * 100;
              const ringOp = globePulse * (1 - i * 0.2);
              return (
                <div key={i} style={{
                  position: "absolute",
                  left: (600 - ringSize) / 2, top: (600 - ringSize) / 2,
                  width: ringSize, height: ringSize, borderRadius: "50%",
                  border: `1px solid ${GLOW}${Math.round(ringOp * 255).toString(16).padStart(2, "0")}`,
                  opacity: ringOp,
                }} />
              );
            })}
            {/* Core glow */}
            <div style={{
              position: "absolute", left: 200, top: 200,
              width: 200, height: 200, borderRadius: "50%",
              background: `radial-gradient(circle, ${GLOW}30, transparent 70%)`,
              opacity: globePulse * 2, filter: "blur(30px)",
            }} />
          </div>
        </div>

        {/* Z1 — Fading mascot */}
        <div style={{
          position: "absolute",
          left: W / 2 + 60 - 80, top: 850 + 60 + mascotDriftY,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Mascot frame={fl} size={160} opacity={mascotFade} />
        </div>

        {/* Z2 — Dashed circle + accent ring */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 180, top: 550 + 60,
            width: 360, height: 360,
          }} viewBox="0 0 360 360">
            <circle cx="180" cy="180" r="160" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.35}
              style={{ transform: `rotate(${-fl * 0.4}deg)`, transformOrigin: "center" }}
            />
          </svg>
          {/* Small accent dots at corners */}
          {[{ x: ML + 100 + 60, y: 500 + 60 }, { x: W - MR - 40 + 60, y: 600 + 60 }].map((pos, i) => (
            <div key={i} style={{
              position: "absolute", left: pos.x, top: pos.y,
              width: 6, height: 6, borderRadius: "50%",
              backgroundColor: GOLD, opacity: 0.3,
              transform: `scale(${interpolate(sp(fl, 10 + i * 6, FPS, SPRINGS.elastic), [0, 1], [0, 1])})`,
            }} />
          ))}
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "Sans toi." intro muted */}
          <FlexWords
            words={[
              { text: "Apres," }, { text: "le" }, { text: "scroll" },
              { text: "continue." },
            ]}
            frame={fl} delay={4}
            x={ML + 60} y={MT + 60} maxW={W - ML - MR}
            align="center"
          />

          {/* "SANS TOI" gold large center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60,
            top: 500 + 60, textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 90, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 80px ${GOLD}60, 0 0 160px ${GOLD}30`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur3}px)`,
                display: "inline-block",
              }}>
                SANS TOI
              </div>
            </ChromaticAberration>
          </div>

          {/* Flash */}
          {fl >= 16 && fl <= 19 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(200,168,50,${interpolate(fl, [16, 19], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third label */}
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 14, fontWeight: 700,
          color: GOLD, opacity: 0.2, letterSpacing: "0.25em",
        }}>
          ATTENTION SPAN
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni7bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni7dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter7: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, ${BG_RAD}, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.15, 0], {
        extrapolateRight: "clamp",
      })} color={GLOW} />
      <ScanLineFlash progress={interpolate(frame, [78, 84], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [158, 164], [0, 0.3], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <Grain opacity={0.04} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
