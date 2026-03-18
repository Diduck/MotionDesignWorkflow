import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/design";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600", "700", "900"], subsets: ["latin"],
});

// Palette
const BD = "#0a0a0a"; const BC = "#f2ede6"; const RED = "#e02020";
const TX = "#1a1a1a"; const W = "#ffffff"; const MU = "#888888";
const SUB = "#c0bcb6"; const BCC = "#000000"; const BDC = "#3a3a3a";
const GHC = "rgba(0,0,0,0.04)"; const GHD = "rgba(255,255,255,0.06)";
const COOL = "#4a9eff"; const WARM = "#ff9a3c";

// Springs
const CAM = { stiffness: 120, damping: 18, mass: 0.8 };
const SLAM = { stiffness: 400, damping: 22, mass: 0.3 };
const SNAP = { stiffness: 200, damping: 18, mass: 0.6 };
const ELAS = { stiffness: 300, damping: 8, mass: 0.4 };
const eA = Easing.bezier(0.4, 0, 1, 1);
const eO = Easing.bezier(0.16, 1, 0.3, 1);

// Blobs
const BA = "M230,15 C340,0 460,55 490,160 C520,265 490,380 430,440 C370,500 250,520 150,480 C50,440 -10,340 5,230 C20,120 70,50 150,20 C230,-10 120,30 230,15Z";
const BB = "M270,25 C390,5 490,100 500,220 C510,340 450,460 340,490 C230,520 110,480 40,390 C-30,300 -10,170 50,90 C110,10 150,45 270,25Z";
const BC2 = "M200,10 C310,-15 440,40 480,150 C520,260 500,400 420,470 C340,540 190,530 90,460 C-10,390 -20,260 20,150 C60,40 90,35 200,10Z";

const Blob: React.FC<{
  d: string; sz: number; x: number; y: number; fill: string;
  rot?: number; f: number; sd: string; op?: number;
}> = ({ d, sz, x, y, fill, rot = 0, f, sd, op = 1 }) => {
  const dx = noise2D(`${sd}bx`, f * 0.006, 0) * 5;
  const dy = noise2D(`${sd}by`, f * 0.005, 0.5) * 5;
  const dr = noise2D(`${sd}br`, f * 0.004, 0.2) * 1;
  return (
    <svg width={sz} height={sz} viewBox="0 0 500 500" style={{
      position: "absolute", left: x + dx, top: y + dy,
      transform: `rotate(${rot + dr}deg)`, opacity: op,
    }}>
      <defs>
        <filter id={`bs-${sd}`}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="30" />
          <feOffset dx="0" dy="18" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={d} fill={fill} filter={`url(#bs-${sd})`} />
    </svg>
  );
};

// ─── Temperature Gradient Bar SVG ───────────────────────────────────────────
const TempBar: React.FC<{ f: number; height: number }> = ({ f, height }) => {
  const drawP = interpolate(f, [0, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.06) * 0.008;
  return (
    <svg width={60} height={height} viewBox={`0 0 60 ${height}`} style={{ transform: `scaleY(${pulse})` }}>
      <defs>
        <linearGradient id="temp-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={COOL} />
          <stop offset="50%" stopColor="#d4d4d4" />
          <stop offset="100%" stopColor={WARM} />
        </linearGradient>
        <clipPath id="temp-clip">
          <rect x="0" y={height * (1 - drawP)} width="60" height={height * drawP} rx="8" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="60" height={height} rx="8" fill="url(#temp-grad)" clipPath="url(#temp-clip)" />
      <rect x="0" y="0" width="60" height={height} rx="8" fill="none" stroke={TX} strokeWidth="3" opacity={0.2 * drawP} />
      {/* 5000K marker */}
      <g opacity={drawP}>
        <line x1="65" y1={height * 0.15} x2="80" y2={height * 0.15} stroke={COOL} strokeWidth="3" />
        <text x="88" y={height * 0.15 + 5} fill={COOL} fontSize="22" fontFamily={inter} fontWeight="700">5000K</text>
      </g>
      {/* 2700K marker */}
      <g opacity={drawP}>
        <line x1="65" y1={height * 0.85} x2="80" y2={height * 0.85} stroke={WARM} strokeWidth="3" />
        <text x="88" y={height * 0.85 + 5} fill={WARM} fontSize="22" fontFamily={inter} fontWeight="700">2700K</text>
      </g>
    </svg>
  );
};

// ─── Sun/Light SVG ──────────────────────────────────────────────────────────
const SunSVG: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const rot = f * 0.3;
  const pulse = 1 + Math.sin(f * 0.07) * 0.015;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `rotate(${rot}deg) scale(${pulse})` }}>
      <defs>
        <radialGradient id="sun-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={WARM} stopOpacity="0.9" />
          <stop offset="40%" stopColor={WARM} stopOpacity="0.6" />
          <stop offset="70%" stopColor="#ffcc66" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#ffcc66" stopOpacity="0" />
        </radialGradient>
        <filter id="sun-glow">
          <feGaussianBlur stdDeviation="8" />
          <feComponentTransfer><feFuncA type="linear" slope="0.3" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Outer glow */}
      <circle cx="200" cy="200" r="180" fill={WARM} filter="url(#sun-glow)" opacity="0.15" />
      {/* Concentric rings */}
      {[150, 120, 90, 60].map((r, i) => (
        <circle key={i} cx="200" cy="200" r={r} fill="none"
          stroke={i < 2 ? WARM : COOL} strokeWidth={3 - i * 0.5}
          opacity={0.25 - i * 0.04} strokeDasharray={i % 2 === 0 ? "none" : "8 6"} />
      ))}
      {/* Rays */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x1 = 200 + Math.cos(a) * 70;
        const y1 = 200 + Math.sin(a) * 70;
        const x2 = 200 + Math.cos(a) * 160;
        const y2 = 200 + Math.sin(a) * 160;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={WARM} strokeWidth={i % 3 === 0 ? 3 : 1.5}
          opacity={0.2 + (i % 3) * 0.08} strokeLinecap="round" />;
      })}
      {/* Core */}
      <circle cx="200" cy="200" r="35" fill="url(#sun-grad)" />
      <circle cx="200" cy="200" r="18" fill={WARM} opacity="0.7" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: left-aligned-with-bar
// "la lumière CHANGE tout" + Temperature gradient bar
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.5, 1]);
  const oX = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [50, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * -300; const eBl = eP * 20;
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = wX + oX + eXv + skX;
  const camY = wY + oY + eYv + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.2);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // Temperature bar entrance — slide from bottom
  const barP = sp(fl, 3, fps, ELAS);
  const barY = interpolate(barP, [0, 1], [120, 0]);
  const barOp = interpolate(barP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const barFloat = fl > 14 ? Math.sin((fl - 14) * 0.07) * 5 : 0;

  // "la lumière" — slide from left
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "CHANGE" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "tout" — fade, max delay 8 from accent
  const t3 = sp(fl, 15, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — "CIRCADIEN" badge at f22
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);

  // 3rd wave — rule line at f20
  const w3 = sp(fl, 20, fps, SNAP);
  const w3w = interpolate(w3, [0, 1], [0, 280]);
  const w3op = interpolate(w3, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="LUMIÈRE" f={fl} s="g1" fs={280} x={80} y={250} r={-3} c={GHC} fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d1" />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={580} y={1250} fill={BCC} rot={-15} f={fl} sd="s1a" />
            <Blob d={BA} sz={300} x={650} y={-80} fill={BCC} rot={8} f={fl} sd="s1b" />
            {/* Temperature bar — RIGHT side */}
            <div style={{
              position: "absolute", left: 750, top: 380 + barY + barFloat,
              opacity: barOp,
            }}>
              <TempBar f={fl} height={800} />
            </div>
          </div>
          {/* Z3 Text — LEFT side */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 100, top: 580,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 90, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              la lumière
            </div>
            <div style={{ position: "absolute", left: 100, top: 710 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  CHANGE
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 105, top: 880, opacity: t3op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              tout
            </div>
            {/* Rule line — 3rd wave */}
            <div style={{
              position: "absolute", left: 100, top: 960,
              width: w3w, height: 0, borderTop: `2px dashed ${TX}`,
              opacity: w3op,
            }} />
            {/* "CIRCADIEN" badge — 3rd wave */}
            <div style={{
              position: "absolute", left: 100, top: 990,
              transform: `translateY(${badgeY}px)`, opacity: badgeOp,
              fontFamily: inter, fontSize: 18, fontWeight: 700, color: MU,
              padding: "6px 16px", border: `1px solid ${SUB}`, borderRadius: 20,
            }}>
              CIRCADIEN
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 340, top: 1550, width: 400, height: 3,
              backgroundColor: SUB, opacity: 0.4 * badgeOp, borderRadius: 2,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk1" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.3)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — DARK — Layout: split-two-numbers
// "5000K le matin" + "2700K" + gradient circle
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * -500; const eYv = eP * 300; const eBl = eP * 20;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = wX + oX + eXv + skX;
  const camY = wY + oY + eYv + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.2);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "5000K" — slam with blue glow
  const t1 = sp(fl, 5, fps, SLAM);
  const t1s = interpolate(t1, [0, 1], [2.5, 1]);
  const t1op = interpolate(t1, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t1bl = interpolate(t1, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t1ch = interpolate(t1, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "le matin" — fade, max delay 8 from accent
  const t2 = sp(fl, 11, fps, SNAP);
  const t2y = interpolate(t2, [0, 1], [20, 0]);
  const t2op = interpolate(t2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // "2700K" — delayed entrance from bottom
  const t3 = sp(fl, 18, fps, SNAP);
  const t3y = interpolate(t3, [0, 1], [80, 0]);
  const t3op = interpolate(t3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // Gradient circle expanding from center
  const circR = interpolate(fl, [3, 30], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const circOp = fl >= 3 ? 0.2 + Math.sin(fl * 0.06) * 0.05 : 0;

  // 3rd wave — scanning line at f22
  const scanY = fl >= 20 ? interpolate(fl, [20, 40], [400, 1200], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : -100;
  const scanOp = fl >= 20 && fl < 40 ? 0.15 : 0;

  // 3rd wave — dot pattern at f25
  const dotW3 = sp(fl, 25, fps, SNAP);
  const dotW3op = interpolate(dotW3, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="5000K" f={fl} s="g2" fs={350} x={60} y={280} r={4} c={GHD} fontFamily={inter} />
            {/* Gradient circle — warm-to-cool */}
            <div style={{
              position: "absolute", left: 540 - circR, top: 900 - circR,
              width: circR * 2, height: circR * 2, borderRadius: "50%",
              background: `radial-gradient(circle, ${WARM}${Math.round(circOp * 255).toString(16).padStart(2, "0")} 0%, ${COOL}${Math.round(circOp * 128).toString(16).padStart(2, "0")} 50%, transparent 70%)`,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d2" />
            {/* Scanning line — 3rd wave */}
            {scanOp > 0 && <div style={{
              position: "absolute", left: 100, top: scanY, width: 880, height: 2,
              backgroundColor: COOL, opacity: scanOp, boxShadow: `0 0 20px ${COOL}80`,
            }} />}
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={-200} y={600} fill={BDC} rot={12} f={fl} sd="s2a" op={0.7} />
            {/* Dot pattern — 3rd wave */}
            {dotW3op > 0 && (
              <div style={{ position: "absolute", left: 700, top: 400, opacity: dotW3op }}>
                {Array.from({ length: 12 }, (_, i) => (
                  <div key={i} style={{
                    position: "absolute",
                    left: (i % 4) * 25, top: Math.floor(i / 4) * 25,
                    width: 4, height: 4, borderRadius: "50%", backgroundColor: COOL,
                  }} />
                ))}
              </div>
            )}
          </div>
          {/* Z3 Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "5000K" — slam top */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}>
              <ChromaticAberration intensity={t1ch}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: COOL,
                  transform: `scale(${t1s})`, opacity: t1op, filter: `blur(${t1bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t1s < 1.05 ? `0 0 80px ${COOL}60, 0 0 160px ${COOL}30` : "none",
                }}>
                  5000K
                </div>
              </ChromaticAberration>
            </div>
            {/* "le matin" — support */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 720,
              textAlign: "center",
              transform: `translateY(${t2y}px)`, opacity: t2op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              le matin
            </div>
            {/* "2700K" — delayed from bottom */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 900,
              textAlign: "center",
              transform: `translateY(${t3y}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 120, fontWeight: 900, color: WARM,
              letterSpacing: "-0.02em",
              textShadow: t3op > 0.8 ? `0 0 60px ${WARM}50, 0 0 120px ${WARM}25` : "none",
            }}>
              2700K
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1500,
              display: "flex", justifyContent: "center", gap: 15, opacity: 0.1,
            }}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={COOL} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.65} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — CREAM — Layout: center-hero-text
// "ton corps SUIT la lumière" + Sun SVG
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c3x", fl * 0.012, 0) * 10;
  const wY = noise2D("c3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.4, 1]);
  const oX = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 400; const eYv = eP * 350; const eBl = eP * 20;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = wX + oX + eXv + skX;
  const camY = wY + oY + eYv + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.15);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // Sun entrance — scale up from center
  const sunP = sp(fl, 2, fps, ELAS);
  const sunSc = interpolate(sunP, [0, 1], [0.3, 1]);
  const sunOp = interpolate(sunP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "ton corps" — fade
  const t1op = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "SUIT" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "la lumière" — fade, max delay 8 from accent
  const t3 = sp(fl, 15, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — badge bar at f22
  const badgeW = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeW, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeX = interpolate(badgeW, [0, 1], [-30, 0]);

  // 3rd wave — rule line at f20
  const ruleP = sp(fl, 20, fps, SNAP);
  const ruleW = interpolate(ruleP, [0, 1], [0, 350]);
  const ruleOp = interpolate(ruleP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="SUIT" f={fl} s="g3" fs={400} x={100} y={200} r={-5} c={GHC} fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d3" />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={450} x={-180} y={-60} fill={BCC} rot={-10} f={fl} sd="s3a" />
            <Blob d={BA} sz={350} x={720} y={1300} fill={BCC} rot={18} f={fl} sd="s3b" />
            {/* Sun — centered above text */}
            <div style={{
              position: "absolute", left: (1080 - 500) / 2, top: 280,
              transform: `scale(${sunSc})`, opacity: sunOp, transformOrigin: "center center",
            }}>
              <SunSVG size={500} f={fl} />
            </div>
          </div>
          {/* Z3 Text — below sun */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 820,
              textAlign: "center", opacity: t1op,
              fontFamily: inter, fontSize: 80, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em",
            }}>
              ton corps
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 920, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 200, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  SUIT
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1140,
              textAlign: "center", opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              la lumière
            </div>
            {/* Rule line — 3rd wave */}
            <div style={{
              position: "absolute", left: (1080 - 350) / 2, top: 1220,
              width: ruleW, height: 0, borderTop: `2px solid ${SUB}`,
              opacity: ruleOp,
            }} />
            {/* Badge bar — 3rd wave */}
            <div style={{
              position: "absolute", left: 180, top: 1260,
              transform: `translateX(${badgeX}px)`, opacity: badgeOp,
              display: "flex", gap: 10,
            }}>
              {["MATIN", "5000K", "SOIR", "2700K"].map((t, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 12, fontWeight: 700, color: MU,
                  padding: "5px 12px", border: `1px solid ${SUB}`, borderRadius: 16,
                }}>
                  {t}
                </div>
              ))}
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 340, top: 1550, width: 400, height: 3,
              backgroundColor: SUB, opacity: 0.4 * badgeOp, borderRadius: 2,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk3" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.3)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 4 — DARK — Layout: center-word-glow
// "ta PRODUCTIVITÉ" + warm amber backglow
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c4x", fl * 0.012, 0) * 10;
  const wY = noise2D("c4y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c4r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [3, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 6, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eS2 = 1 - eP * 0.3;
  const eBl = eP * 15;
  const eOp2 = interpolate(eP, [0, 0.7, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 12);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 7 * skD : 0;
  const camX = wX + oX + skX;
  const camY = wY + oY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS2;
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "ta" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "PRODUCTIVITÉ" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Warm amber backglow
  const glowR = interpolate(fl, [8, 22], [0, 350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.3 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — grid lines at f20
  const gridOp = interpolate(fl, [20, 26], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave — warm data dots at f24
  const dataP = sp(fl, 24, fps, SNAP);
  const dataOp = interpolate(dataP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="LUX" f={fl} s="g4" fs={500} x={200} y={300} r={-8} c={GHD} fontFamily={inter} />
            {/* Warm amber backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 820 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(255,154,60,${glowOp}) 0%, rgba(255,154,60,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d4" />
            {/* Grid lines — 3rd wave */}
            {gridOp > 0 && (
              <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: gridOp }}>
                {Array.from({ length: 8 }, (_, i) => (
                  <React.Fragment key={i}>
                    <line x1={0} y1={200 + i * 200} x2={1080} y2={200 + i * 200} stroke={W} strokeWidth="0.5" />
                    <line x1={100 + i * 130} y1={0} x2={100 + i * 130} y2={1920} stroke={W} strokeWidth="0.5" />
                  </React.Fragment>
                ))}
              </svg>
            )}
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={450} x={-100} y={1200} fill={BDC} rot={-20} f={fl} sd="s4a" op={0.6} />
            {/* Warm data dots — 3rd wave */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 200 + random(`dp4${i}x`) * 680;
              const py = 400 + random(`dp4${i}y`) * 800;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: WARM, opacity: dataOp * (0.3 + random(`dpo4${i}`) * 0.5),
                boxShadow: `0 0 8px ${WARM}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 720, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              ta
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${WARM}80, 0 0 160px ${WARM}40`,
                }}>
                  PRODUCTIVITÉ
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler — thin warm line */}
            <div style={{
              position: "absolute", left: 120, top: 1500, width: 500, height: 1,
              backgroundColor: WARM, opacity: 0.15 * dataOp,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk4" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={WARM} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

export const PitchReelIter4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
