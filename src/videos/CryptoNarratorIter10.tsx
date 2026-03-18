/**
 * CryptoNarratorIter10 — "Le cerveau traite les images 60 000 fois plus vite que le texte"
 * Template: crypto-narrator | Duration: 10s (240f @ 24fps)
 * Iteration 10/10 (FINAL) — visuel vs texte/cerveau/vitesse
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
import { sp, SPRINGS, CounterRoll } from "../lib/toolkit";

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

const LightRain: React.FC<{ frame: number; count?: number; seed?: string }> = ({
  frame, count = 10, seed = "cni10-lr",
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

// ─── GLOBE ──────────────────────────────────────────────────────────────────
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

// ─── MASCOT ─────────────────────────────────────────────────────────────────
const Mascot: React.FC<{ frame: number; size: number; pointing?: boolean }> = ({
  frame, size, pointing = false,
}) => {
  const breathe = 1 + Math.sin(frame * 0.06) * 0.02;
  const headSize = size * 0.55;
  const bodySize = size * 0.7;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.2, transform: `scale(${breathe})` }}>
      <div style={{
        position: "absolute", bottom: 0, left: (size - bodySize) / 2,
        width: bodySize, height: bodySize * 0.55,
        borderRadius: `${bodySize}px ${bodySize}px 0 0`,
        background: `radial-gradient(circle at 50% 80%, #0a1530, #1a3a6a 70%, #2060a0)`,
        boxShadow: `0 0 40px rgba(64,176,255,0.2)`,
      }} />
      {/* Pointing arm */}
      {pointing && (
        <div style={{
          position: "absolute", bottom: bodySize * 0.25, right: -size * 0.3,
          width: size * 0.5, height: 6, borderRadius: 3,
          background: `linear-gradient(to right, #1a3a6a, ${GLOW}80)`,
          transform: "rotate(-15deg)",
          transformOrigin: "left center",
        }}>
          {/* Hand/pointer */}
          <div style={{
            position: "absolute", right: -8, top: -6, width: 18, height: 18,
            borderRadius: "50%", background: GLOW,
            boxShadow: `0 0 15px ${GLOW}80`,
          }} />
        </div>
      )}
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

// ─── EYE/LENS SVG ICON ──────────────────────────────────────────────────────
const EyeIcon: React.FC<{ size: number; color: string; frame: number }> = ({ size, color, frame }) => {
  const pupilScale = 1 + Math.sin(frame * 0.08) * 0.08;
  return (
    <svg viewBox="0 0 120 80" width={size} height={size * 0.67}>
      {/* Outer eye shape */}
      <path d="M10 40 Q60 0 110 40 Q60 80 10 40Z"
        fill="none" stroke={color} strokeWidth="3" opacity="0.8" />
      {/* Iris */}
      <circle cx="60" cy="40" r="18" fill="none" stroke={color} strokeWidth="2.5" opacity="0.7" />
      {/* Pupil */}
      <circle cx="60" cy="40" r={8 * pupilScale} fill={color} opacity="0.9" />
      {/* Highlight */}
      <circle cx="53" cy="34" r="4" fill="rgba(255,255,255,0.5)" />
      {/* Scan lines radiating */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i * 60 + frame * 2) * Math.PI / 180;
        const r1 = 22;
        const r2 = 30;
        return (
          <line key={i}
            x1={60 + Math.cos(angle) * r1} y1={40 + Math.sin(angle) * r1}
            x2={60 + Math.cos(angle) * r2} y2={40 + Math.sin(angle) * r2}
            stroke={color} strokeWidth="1.5" opacity="0.3"
          />
        );
      })}
    </svg>
  );
};

// ─── TEXT ICON (Aa) ─────────────────────────────────────────────────────────
const TextIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg viewBox="0 0 100 80" width={size} height={size * 0.8}>
    {/* Page/document outline */}
    <rect x="15" y="10" width="70" height="60" rx="4"
      fill="none" stroke={color} strokeWidth="2" opacity="0.5" />
    {/* Text lines */}
    <line x1="28" y1="28" x2="72" y2="28" stroke={color} strokeWidth="2.5" opacity="0.6" />
    <line x1="28" y1="40" x2="65" y2="40" stroke={color} strokeWidth="2.5" opacity="0.4" />
    <line x1="28" y1="52" x2="55" y2="52" stroke={color} strokeWidth="2.5" opacity="0.3" />
  </svg>
);

// ─── IMAGE ICON (landscape photo) ───────────────────────────────────────────
const ImageIcon: React.FC<{ size: number; color: string; frame: number }> = ({ size, color, frame }) => {
  const glow = 0.6 + Math.sin(frame * 0.1) * 0.15;
  return (
    <svg viewBox="0 0 100 80" width={size} height={size * 0.8}>
      {/* Frame */}
      <rect x="10" y="10" width="80" height="60" rx="4"
        fill={`${color}15`} stroke={color} strokeWidth="2.5" opacity={glow} />
      {/* Mountain landscape */}
      <polygon points="20,55 40,30 55,45 65,28 80,55"
        fill={color} opacity="0.4" />
      {/* Sun */}
      <circle cx="70" cy="25" r="8" fill={color} opacity="0.5" />
    </svg>
  );
};

// ─── SPEED LINES RADIATING ──────────────────────────────────────────────────
const SpeedLines: React.FC<{
  frame: number; cx: number; cy: number; count: number; maxLen: number; color: string; delay: number;
}> = ({ frame, cx, cy, count, maxLen, color, delay }) => {
  const progress = sp(frame, delay, FPS, { stiffness: 100, damping: 16, mass: 0.8 });
  return (
    <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} viewBox={`0 0 ${W} ${H}`}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.3;
        const rInner = 120 + random(`sl${i}r`) * 80;
        const len = (maxLen * 0.5 + random(`sl${i}l`) * maxLen * 0.5) * progress;
        const x1 = cx + Math.cos(angle) * rInner;
        const y1 = cy + Math.sin(angle) * rInner;
        const x2 = cx + Math.cos(angle) * (rInner + len);
        const y2 = cy + Math.sin(angle) * (rInner + len);
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={color} strokeWidth={1.5 + random(`sl${i}w`) * 2}
            opacity={0.15 + random(`sl${i}o`) * 0.2}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

// ─── SPEED COMPARISON BARS ──────────────────────────────────────────────────
const SpeedBar: React.FC<{
  frame: number; delay: number; x: number; y: number; width: number; height: number;
  color: string; label: string; fast?: boolean;
}> = ({ frame, delay, x, y, width, height, color, label, fast = false }) => {
  const growP = sp(frame, delay, FPS, fast
    ? { stiffness: 300, damping: 14, mass: 0.4 }
    : { stiffness: 40, damping: 18, mass: 1.5 });
  const barW = width * growP;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {/* Bar background track */}
      <div style={{
        width, height, borderRadius: height / 2,
        background: `${color}15`, border: `1px solid ${color}20`,
      }} />
      {/* Bar fill */}
      <div style={{
        position: "absolute", left: 0, top: 0,
        width: barW, height, borderRadius: height / 2,
        background: `linear-gradient(to right, ${color}40, ${color})`,
        boxShadow: fast ? `0 0 20px ${color}40` : "none",
      }} />
      {/* Label */}
      <div style={{
        position: "absolute", left: 12, top: (height - 20) / 2,
        fontFamily: inter, fontSize: 18, fontWeight: 700,
        color: TX, opacity: interpolate(growP, [0.3, 0.6], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        }),
      }}>
        {label}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — Giant CounterRoll 0->60000 + eye icon + "60 000 FOIS"
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 84;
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

  const cam = useCamera(frame, "i10s1");
  const pushZoom = interpolate(fl, [0, END - START], [1, 1.025], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "60 000 FOIS" accent
  const accentP = sp(fl, 20, FPS, SPRINGS.elastic);
  const accentScale = interpolate(accentP, [0, 1], [2.5, 1]);
  const accentBlur = interpolate(accentP, [0, 1], [10, 0]);
  const chromaI = interpolate(fl, [24, 28, 36], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Screen shake on accent
  const shakeF = 24;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  // Eye icon entrance
  const eyeP = sp(fl, 6, FPS, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * pushZoom * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="BRAIN" f={fl} s="cni10g1" fs={260} x={-50} y={480}
            c="rgba(64,176,255,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni10-lr1" />
          {/* BRIGHT GLOW frame 0 */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 300, top: 500 + 60,
            width: 600, height: 600, borderRadius: "50%",
            background: `radial-gradient(circle, ${GLOW}50, transparent 70%)`,
            opacity: 0.35, filter: "blur(30px)",
          }} />
        </div>

        {/* Z1 — Globe (lower, as visual anchor) */}
        <div style={{
          position: "absolute", left: W / 2 + 60 - 250, top: 1100 + 60,
          transform: pxZ(1, cam),
          opacity: interpolate(sp(fl, 2, FPS, SPRINGS.snappy), [0, 0.2], [0.5, 0.7], {
            extrapolateRight: "clamp",
          }),
        }}>
          <Globe frame={fl} size={500} />
        </div>

        {/* Z2 — Eye icon + speed lines + dashed circle */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Eye/lens icon center-top */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 60, top: 380 + 60,
            opacity: interpolate(eyeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(eyeP, [0, 1], [0.5, 1])})`,
          }}>
            <EyeIcon size={120} color={GLOW} frame={fl} />
          </div>

          {/* Speed lines radiating from center */}
          <SpeedLines frame={fl} cx={W / 2 + 60} cy={700 + 60} count={18} maxLen={250} color={GLOW} delay={12} />

          {/* Dashed circle accent */}
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 180, top: 550 + 60,
            width: 360, height: 360,
          }} viewBox="0 0 360 360">
            <circle cx="180" cy="180" r="160" fill="none"
              stroke={GOLD} strokeWidth="2" strokeDasharray="12 8"
              opacity={0.4}
              style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z3 — Text (safe margins enforced) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Counter "60,000" giant center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 600 + 60,
            textAlign: "center",
          }}>
            <CounterRoll
              from={0} to={60000} delay={4} duration={36}
              fontSize={140} fontWeight={900} fontFamily={inter}
              color={TX}
              style={{ textShadow: `0 0 40px ${GLOW}30` }}
            />
          </div>

          {/* "60 000 FOIS" accent gold below counter */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 780 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 64, fontWeight: 900,
                color: GOLD, lineHeight: 1.1,
                textShadow: `0 0 60px ${GOLD}50, 0 0 120px ${GOLD}25`,
                opacity: interpolate(accentP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${accentScale})`,
                filter: `blur(${accentBlur}px)`,
                display: "inline-block",
              }}>
                60 000 FOIS
              </div>
            </ChromaticAberration>
          </div>

          {/* Muted subtitle "plus vite" */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 870 + 60,
            textAlign: "center",
            fontFamily: inter, fontSize: 32, fontWeight: 300,
            color: TX_MUTED, lineHeight: 1.3,
            opacity: interpolate(sp(fl, 28, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.8], {
              extrapolateRight: "clamp",
            }),
          }}>
            plus vite
          </div>

          {/* Flash */}
          {fl >= 24 && fl <= 27 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(255,255,255,${interpolate(fl, [24, 27], [0.1, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third decorative */}
        <div style={{
          position: "absolute", left: 300 + 60, top: H - MB + 60 - 40,
          width: 480, height: 2, borderRadius: 1,
          background: `linear-gradient(to right, transparent, ${GLOW}30, transparent)`,
          opacity: 0.4,
        }} />
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          VISUAL PROCESSING
        </div>

        {/* Z4 — foreground */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni10bk1" />
          <Dots f={fl} n={10} c={GLOW} sd="cni10dt1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — Split: IMAGES (eye, fast) vs TEXTE (Aa, slow) with speed bars
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 80;
  const END = 164;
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

  const cam = useCamera(frame, "i10s2");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Divider entrance
  const divP = sp(fl, 4, FPS, SPRINGS.snappy);

  // Left icon (image/eye - fast)
  const leftP = sp(fl, 8, FPS, SPRINGS.elastic);
  // Right icon (text - slow)
  const rightP = sp(fl, 14, FPS, { stiffness: 40, damping: 18, mass: 1.5 });

  // "IMAGES" accent
  const imgLabelP = sp(fl, 10, FPS, SPRINGS.snappy);
  // "TEXTE" label
  const txtLabelP = sp(fl, 18, FPS, SPRINGS.snappy);

  const shakeF = 12;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 3 * skD : 0;

  // Chromatic on "IMAGES"
  const chromaI = interpolate(fl, [12, 16, 24], [0, 1.2, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const halfW = (W - ML - MR) / 2;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      opacity: exitOp,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="SPEED" f={fl} s="cni10g2" fs={200} x={-20} y={520}
            c="rgba(200,168,50,0.025)" fontFamily={inter} />
          <LightRain frame={fl} count={6} seed="cni10-lr2" />
        </div>

        {/* Z1 — divider line */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <div style={{
            position: "absolute", left: W / 2 + 60, top: MT + 60,
            width: 2, height: H - MT - MB,
            background: `linear-gradient(to bottom, transparent, ${GLOW}40, transparent)`,
            opacity: interpolate(divP, [0, 1], [0, 0.6]),
          }} />
          {/* Glow behind */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 100, top: 600 + 60,
            width: 200, height: 400, borderRadius: "50%",
            background: `radial-gradient(ellipse, ${GLOW}15, transparent 70%)`,
            filter: "blur(20px)",
          }} />
        </div>

        {/* Z2 — Icons */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* LEFT — Image/Eye icon (bright, fast entrance) */}
          <div style={{
            position: "absolute", left: ML + 60 + halfW / 2 - 60, top: 500 + 60,
            opacity: interpolate(leftP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(leftP, [0, 1], [0.3, 1])})`,
          }}>
            <ImageIcon size={120} color={GOLD} frame={fl} />
            {/* Glow ring */}
            <div style={{
              position: "absolute", inset: -20, borderRadius: "50%",
              boxShadow: `0 0 40px ${GOLD}40`, border: `2px solid ${GOLD}30`,
            }} />
          </div>

          {/* RIGHT — Text icon (muted, slow entrance) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + halfW / 2 - 50, top: 510 + 60,
            opacity: interpolate(rightP, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(rightP, [0, 1], [0.5, 1])})`,
          }}>
            <TextIcon size={100} color={TX_MUTED} />
          </div>
        </div>

        {/* Z3 — Text + speed bars */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* LEFT label: "IMAGES" in gold */}
          <div style={{
            position: "absolute", left: ML + 60, top: MT + 60,
            width: halfW,
          }}>
            <ChromaticAberration intensity={chromaI}>
              <div style={{
                fontFamily: inter, fontSize: 56, fontWeight: 900,
                color: GOLD, lineHeight: 1.1, textAlign: "center",
                textShadow: `0 0 50px ${GOLD}50`,
                opacity: interpolate(imgLabelP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${interpolate(imgLabelP, [0, 1], [0.7, 1])})`,
              }}>
                IMAGES
              </div>
            </ChromaticAberration>
            <div style={{
              fontFamily: inter, fontSize: 20, fontWeight: 300,
              color: TX_MUTED, textAlign: "center", marginTop: 8,
              opacity: interpolate(imgLabelP, [0.3, 0.6], [0, 0.7], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              rapide, intuitif
            </div>
          </div>

          {/* RIGHT label: "TEXTE" muted */}
          <div style={{
            position: "absolute", left: W / 2 + 60, top: MT + 60,
            width: halfW,
          }}>
            <div style={{
              fontFamily: inter, fontSize: 44, fontWeight: 700,
              color: TX_MUTED, lineHeight: 1.1, textAlign: "center",
              opacity: interpolate(txtLabelP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(txtLabelP, [0, 1], [0.7, 1])})`,
            }}>
              TEXTE
            </div>
            <div style={{
              fontFamily: inter, fontSize: 20, fontWeight: 300,
              color: TX_MUTED, textAlign: "center", marginTop: 8,
              opacity: interpolate(txtLabelP, [0.3, 0.6], [0, 0.4], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              lent, cognitif
            </div>
          </div>

          {/* Speed comparison bars below icons */}
          <SpeedBar
            frame={fl} delay={16}
            x={ML + 60 + 20} y={750 + 60}
            width={halfW - 40} height={32}
            color={GOLD} label="60 000x" fast
          />
          <SpeedBar
            frame={fl} delay={22}
            x={W / 2 + 60 + 20} y={750 + 60}
            width={halfW - 40} height={32}
            color={TX_MUTED} label="1x"
          />

          {/* "Le cerveau" word flex below bars */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 900 + 60,
            display: "flex", flexWrap: "wrap", gap: "4px 12px", justifyContent: "center",
          }}>
            {[
              { text: "Le", emphasis: false },
              { text: "cerveau", emphasis: true },
              { text: "traite", emphasis: false },
              { text: "les", emphasis: false },
              { text: "images", emphasis: true },
            ].map((w, i) => {
              const wP = sp(fl, 24 + i * 5, FPS, { stiffness: 200, damping: 20, mass: 0.6 });
              const colShift = interpolate(wP, [0.5, 1], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              return (
                <span key={i} style={{
                  fontFamily: inter, fontSize: w.emphasis ? 48 : 34,
                  fontWeight: w.emphasis ? 700 : 300,
                  color: w.emphasis ? TX : `rgb(${136 + colShift * 119},${153 + colShift * 102},${170 + colShift * 85})`,
                  opacity: interpolate(wP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `scale(${interpolate(wP, [0, 1], [0.85, 1])})`,
                  display: "inline-block", lineHeight: 1.3,
                }}>
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: H - MB + 60 - 30,
          textAlign: "center",
          fontFamily: inter, fontSize: 14, fontWeight: 300,
          color: TX_MUTED, opacity: 0.3, letterSpacing: "0.2em",
        }}>
          IMAGE vs TEXT PROCESSING
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={4} c={GLOW} sd="cni10bk2" />
          <Dots f={fl} n={6} c={GLOW} sd="cni10dt2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "MONTRE" gold center + crossed-out "ne dis pas" + mascot
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 160;
  const END = 240;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.04, 1]);

  const cam = useCamera(frame, "i10s3");
  const contentOp = interpolate(fl, [0, 3], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "MONTRE" accent
  const montreP = sp(fl, 6, FPS, SPRINGS.elastic);
  const montreScale = interpolate(montreP, [0, 1], [3, 1]);
  const montreBlur = interpolate(montreP, [0, 1], [12, 0]);
  const chromaI3 = interpolate(fl, [10, 14, 22], [0, 1.5, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "ne dis pas" strikethrough
  const strikeP = sp(fl, 18, FPS, SPRINGS.snappy);
  const strikeW = interpolate(strikeP, [0, 1], [0, 100]);

  // "NEUROLOGIQUE" subtitle
  const neuroP = sp(fl, 24, FPS, SPRINGS.snappy);

  // Mascot entrance
  const mascotP = sp(fl, 12, FPS, SPRINGS.elastic);

  // Image icon (mascot points at it)
  const imgIconP = sp(fl, 16, FPS, SPRINGS.snappy);

  // Screen shake
  const shakeF = 10;
  const skD = Math.max(0, 1 - (fl - shakeF) / 10);
  const skX = fl >= shakeF ? Math.sin(fl * 4.2) * 5 * skD : 0;
  const skY = fl >= shakeF ? Math.cos(fl * 5.5) * 3.5 * skD : 0;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + skX}px, ${cam.wY + skY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: -120, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(0, cam) }}>
          <Ghost t="SHOW" f={fl} s="cni10g3" fs={280} x={-40} y={480}
            c="rgba(200,168,50,0.03)" fontFamily={inter} />
          <LightRain frame={fl} count={8} seed="cni10-lr3" />
          {/* Ambient glow */}
          <div style={{
            position: "absolute", left: W / 2 + 60 - 250, top: 500 + 60,
            width: 500, height: 400, borderRadius: "50%",
            background: `radial-gradient(ellipse, ${GOLD}20, transparent 70%)`,
            opacity: 0.25, filter: "blur(30px)",
          }} />
        </div>

        {/* Z1 — Dashed circle accent */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(1, cam) }}>
          <svg style={{
            position: "absolute", left: W / 2 + 60 - 200, top: 450 + 60,
            width: 400, height: 400,
          }} viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="180" fill="none"
              stroke={GOLD} strokeWidth="2.5" strokeDasharray="14 9"
              opacity={0.35}
              style={{ transform: `rotate(${-fl * 0.5}deg)`, transformOrigin: "center" }}
            />
          </svg>
        </div>

        {/* Z2 — Mascot pointing + image icon */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(2, cam) }}>
          {/* Mascot centered-left */}
          <div style={{
            position: "absolute", left: ML + 60 + 60, top: 850 + 60,
            opacity: interpolate(mascotP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(mascotP, [0, 1], [0.4, 1])})`,
          }}>
            <Mascot frame={fl} size={160} pointing />
          </div>

          {/* Image icon (what mascot points at) */}
          <div style={{
            position: "absolute", left: W / 2 + 60 + 80, top: 920 + 60,
            opacity: interpolate(imgIconP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(imgIconP, [0, 1], [0.5, 1])})`,
          }}>
            <ImageIcon size={100} color={GOLD} frame={fl} />
            {/* Glow */}
            <div style={{
              position: "absolute", inset: -15, borderRadius: 12,
              boxShadow: `0 0 30px ${GOLD}30`,
              border: `2px solid ${GOLD}25`,
            }} />
          </div>
        </div>

        {/* Z3 — Text (safe margins) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "MONTRE" giant gold center */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 380 + 60,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={chromaI3}>
              <div style={{
                fontFamily: inter, fontSize: 100, fontWeight: 900,
                color: GOLD, lineHeight: 1.0,
                textShadow: `0 0 80px ${GOLD}50, 0 0 160px ${GOLD}25`,
                opacity: interpolate(montreP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${montreScale})`,
                filter: `blur(${montreBlur}px)`,
                display: "inline-block",
              }}>
                MONTRE
              </div>
            </ChromaticAberration>
          </div>

          {/* "ne dis pas" crossed out below */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 520 + 60,
            textAlign: "center",
          }}>
            <div style={{
              fontFamily: inter, fontSize: 34, fontWeight: 300,
              color: TX_MUTED, lineHeight: 1.3,
              opacity: interpolate(sp(fl, 14, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], {
                extrapolateRight: "clamp",
              }),
              display: "inline-block",
            }}>
              ne dis pas
              {/* Strikethrough line */}
              <div style={{
                position: "absolute", left: "10%", top: "50%",
                width: `${strikeW}%`, height: 3, borderRadius: 2,
                background: `linear-gradient(to right, transparent, #e05040, #e05040)`,
                opacity: 0.7,
              }} />
            </div>
          </div>

          {/* "NEUROLOGIQUE" subtitle */}
          <div style={{
            position: "absolute", left: ML + 60, right: MR + 60, top: 620 + 60,
            textAlign: "center",
          }}>
            <div style={{
              fontFamily: inter, fontSize: 28, fontWeight: 700,
              color: GLOW, letterSpacing: "0.15em", lineHeight: 1.3,
              opacity: interpolate(neuroP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(neuroP, [0, 1], [0.9, 1])})`,
            }}>
              C'EST NEUROLOGIQUE
            </div>
            <div style={{
              fontFamily: inter, fontSize: 20, fontWeight: 300,
              color: TX_MUTED, marginTop: 6,
              opacity: interpolate(sp(fl, 30, FPS, SPRINGS.snappy), [0, 0.3], [0, 0.5], {
                extrapolateRight: "clamp",
              }),
            }}>
              pas stylistique
            </div>
          </div>

          {/* Flash */}
          {fl >= 10 && fl <= 13 && (
            <div style={{
              position: "absolute", inset: 0,
              background: `rgba(200,168,50,${interpolate(fl, [10, 13], [0.08, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })})`,
              pointerEvents: "none",
            }} />
          )}
        </div>

        {/* Lower-third */}
        <div style={{
          position: "absolute", left: ML + 60, top: H - MB + 60 - 30,
          fontFamily: inter, fontSize: 16, fontWeight: 700,
          color: GOLD, opacity: 0.25, letterSpacing: "0.25em",
        }}>
          SHOW DON'T TELL
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxZ(4, cam) }}>
          <Bokeh f={fl} n={5} c={GLOW} sd="cni10bk3" />
          <Dots f={fl} n={8} c={GLOW} sd="cni10dt3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const CryptoNarratorIter10: React.FC = () => {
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
