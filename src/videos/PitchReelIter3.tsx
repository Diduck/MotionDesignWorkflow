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

// ─── Fingerprint SVG (complex, multi-layer) ─────────────────────────────────
const Fingerprint: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.06) * 0.01;
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 300 390" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <linearGradient id="fp-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TX} stopOpacity="0.9" />
          <stop offset="100%" stopColor={TX} stopOpacity="0.5" />
        </linearGradient>
        <filter id="fp-glow">
          <feGaussianBlur stdDeviation="4" />
          <feComponentTransfer><feFuncA type="linear" slope="0.15" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Glow behind */}
      <ellipse cx="150" cy="200" rx="100" ry="130" fill={RED} filter="url(#fp-glow)" opacity="0.2" />
      {/* Fingerprint ridges — concentric arcs */}
      {[30, 50, 70, 90, 110, 130, 150, 170].map((r, i) => {
        const offset = drawP * 1200;
        const dash = Math.min(offset, r * 3.14);
        return (
          <ellipse key={i} cx="150" cy={200 + i * 3} rx={r * 0.7} ry={r}
            fill="none" stroke="url(#fp-grad)" strokeWidth={2.5 - i * 0.15}
            strokeDasharray={`${dash} ${r * 6.28}`}
            strokeLinecap="round" opacity={0.7 - i * 0.05}
            transform={`rotate(${i * 2 - 7} 150 ${200 + i * 3})`} />
        );
      })}
      {/* Core whorl detail */}
      <path d="M140,180 Q150,160 160,180 Q170,200 150,210 Q130,200 140,180Z"
        fill="none" stroke={TX} strokeWidth="2" opacity={0.5 * drawP} />
      <circle cx="150" cy="190" r="4" fill={RED} opacity={0.6 * drawP} />
      {/* Rim light */}
      <ellipse cx="150" cy="200" rx="110" ry="145" fill="none"
        stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
    </svg>
  );
};

// ─── Iris SVG (complex, multi-ring) ─────────────────────────────────────────
const IrisSVG: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const irisRot = f * 0.2;
  const pupilPulse = 0.9 + Math.sin(f * 0.08) * 0.08;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `rotate(${irisRot}deg)` }}>
      <defs>
        <radialGradient id="ir-outer" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a4a3a" />
          <stop offset="40%" stopColor="#2a6a4a" />
          <stop offset="70%" stopColor="#3a8a5a" />
          <stop offset="85%" stopColor="#1a3a2a" />
          <stop offset="100%" stopColor="#0a1a0a" />
        </radialGradient>
        <radialGradient id="ir-pupil" cx="45%" cy="40%" r="35%">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="80%" stopColor="#0a0a0a" />
          <stop offset="100%" stopColor="#1a1a1a" />
        </radialGradient>
        <filter id="ir-shadow">
          <feGaussianBlur stdDeviation="10" />
          <feComponentTransfer><feFuncA type="linear" slope="0.12" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Shadow */}
      <ellipse cx="200" cy="385" rx="100" ry="12" fill="#000" filter="url(#ir-shadow)" />
      {/* Sclera (white of eye) */}
      <ellipse cx="200" cy="200" rx="180" ry="160" fill="#f0ece5" />
      {/* Iris */}
      <circle cx="200" cy="200" r="120" fill="url(#ir-outer)" />
      {/* Iris texture — radial lines */}
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const x1 = 200 + Math.cos(a) * 45;
        const y1 = 200 + Math.sin(a) * 45;
        const x2 = 200 + Math.cos(a) * 115;
        const y2 = 200 + Math.sin(a) * 115;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke="#1a3a2a" strokeWidth={0.8} opacity={0.3 + (i % 3) * 0.1} />;
      })}
      {/* Pupil */}
      <circle cx="200" cy="200" r={40 * pupilPulse} fill="url(#ir-pupil)" />
      {/* Light reflection */}
      <ellipse cx="175" cy="175" rx="18" ry="22" fill="#ffffff" opacity="0.6" />
      <ellipse cx="220" cy="185" rx="8" ry="10" fill="#ffffff" opacity="0.25" />
      {/* Limbal ring */}
      <circle cx="200" cy="200" r="120" fill="none" stroke="#0a1a0a" strokeWidth="3" opacity="0.5" />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: split-horizontal (text RIGHT, visual LEFT)
// "empreinte UNIQUE" + fingerprint SVG
// Blobs: bottom-right + top-center-right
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

  // Fingerprint entrance — arc from left
  const fpP = sp(fl, 3, fps, ELAS);
  const fpX = interpolate(fpP, [0, 1], [-150, 0]);
  const fpArc = -0.4 * 120 * Math.sin(fpP * Math.PI);
  const fpOp = interpolate(fpP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const fpFloat = fl > 14 ? Math.sin((fl - 14) * 0.07) * 6 : 0;

  // "empreinte" — slide from right
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "UNIQUE" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // 3rd wave — dashed accent line at f20
  const w3 = sp(fl, 20, fps, SNAP);
  const w3w = interpolate(w3, [0, 1], [0, 300]);
  const w3op = interpolate(w3, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });

  // 3rd wave — "8 milliards" badge at f22
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="UNIQUE" f={fl} s="g1" fs={320} x={200} y={280} r={-3} c={GHC} fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d1" />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={480} x={650} y={1300} fill={BCC} rot={-15} f={fl} sd="s1a" />
            <Blob d={BA} sz={380} x={580} y={-120} fill={BCC} rot={8} f={fl} sd="s1b" />
            {/* Fingerprint — LEFT side */}
            <div style={{
              position: "absolute", left: 60 + fpX, top: 420 + fpArc + fpFloat,
              opacity: fpOp,
            }}>
              <Fingerprint size={420} f={fl} />
            </div>
          </div>
          {/* Z3 Text — RIGHT side */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", right: 100, top: 550,
              textAlign: "right", transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 80, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              empreinte
            </div>
            <div style={{ position: "absolute", right: 100, top: 680, textAlign: "right" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "right center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  UNIQUE
                </div>
              </ChromaticAberration>
            </div>
            {/* Dashed accent line — 3rd wave */}
            <div style={{
              position: "absolute", right: 100, top: 850,
              width: w3w, height: 0, borderTop: `2px dashed ${TX}`,
              opacity: w3op,
            }} />
            {/* "8 milliards" badge — 3rd wave */}
            <div style={{
              position: "absolute", right: 100, top: 880,
              transform: `translateY(${badgeY}px)`, opacity: badgeOp,
              fontFamily: inter, fontSize: 18, fontWeight: 700, color: MU,
              padding: "6px 16px", border: `1px solid ${SUB}`, borderRadius: 20,
            }}>
              8 MILLIARDS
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
// SCENE 2 — DARK — Layout: counter + cascade
// "8 milliards → 266 POINTS" with CounterRoll-style number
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

  // "266" counter roll
  const counterP = interpolate(fl, [3, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const counterVal = Math.round(266 * counterP);
  const counterOp = interpolate(fl, [3, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "POINTS" — slam
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "d'identification" — fade up, max delay 8 from accent
  const t3 = sp(fl, 16, fps, SNAP);
  const t3y = interpolate(t3, [0, 1], [20, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Red backglow
  const glowR = interpolate(fl, [10, 22], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 10 ? 0.25 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — scanning line effect at f22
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
            <Ghost t="266" f={fl} s="g2" fs={400} x={100} y={300} r={4} c={GHD} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 850 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, transparent 70%)`,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d2" />
            {/* Scanning line — 3rd wave */}
            {scanOp > 0 && <div style={{
              position: "absolute", left: 100, top: scanY, width: 880, height: 2,
              backgroundColor: RED, opacity: scanOp, boxShadow: `0 0 20px ${RED}80`,
            }} />}
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={450} x={-180} y={600} fill={BDC} rot={12} f={fl} sd="s2a" op={0.7} />
            {/* Dot pattern — 3rd wave */}
            {dotW3op > 0 && (
              <div style={{ position: "absolute", left: 700, top: 400, opacity: dotW3op }}>
                {Array.from({ length: 12 }, (_, i) => (
                  <div key={i} style={{
                    position: "absolute",
                    left: (i % 4) * 25, top: Math.floor(i / 4) * 25,
                    width: 4, height: 4, borderRadius: "50%", backgroundColor: W,
                  }} />
                ))}
              </div>
            )}
          </div>
          {/* Z3 Text */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "266" counter — top area */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 550,
              textAlign: "center", opacity: counterOp,
              fontFamily: inter, fontSize: 180, fontWeight: 900, color: W,
              fontVariantNumeric: "tabular-nums",
              transform: `translateY(${counterP < 1 ? Math.sin(fl * 2) * 2 : 0}px)`,
            }}>
              {counterVal}
            </div>
            {/* "POINTS" — slam below */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  POINTS
                </div>
              </ChromaticAberration>
            </div>
            {/* "d'identification" — support, delay max 8 from accent */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 920,
              textAlign: "center",
              transform: `translateY(${t3y}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: MU,
            }}>
              d'identification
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
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.65} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — CREAM — Layout: center-hero with badge
// Iris SVG center + "ton IRIS" + badge bar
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

  // Iris entrance — scale up from center
  const irisP = sp(fl, 2, fps, ELAS);
  const irisSc = interpolate(irisP, [0, 1], [0.3, 1]);
  const irisOp = interpolate(irisP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "ton" — fade
  const t1op = interpolate(fl, [5, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "IRIS" — slam, delay 8
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "encore plus" — fade, max delay 8 from accent
  const t3 = sp(fl, 15, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — badge bar at f20
  const badgeW = sp(fl, 20, fps, SNAP);
  const badgeOp = interpolate(badgeW, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeX = interpolate(badgeW, [0, 1], [-30, 0]);

  // 3rd wave — concentric circle at f24
  const circP = sp(fl, 24, fps, { stiffness: 60, damping: 20, mass: 1.5 });
  const circS = interpolate(circP, [0, 1], [0, 1]);
  const circOp = interpolate(circP, [0, 0.3, 1], [0, 0.12, 0.08], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="IRIS" f={fl} s="g3" fs={400} x={100} y={200} r={-5} c={GHC} fontFamily={inter} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d3" />
            {/* Concentric circle — 3rd wave */}
            {circOp > 0 && <div style={{
              position: "absolute", left: 540 - 200 * circS, top: 600 - 200 * circS,
              width: 400 * circS, height: 400 * circS, borderRadius: "50%",
              border: `1.5px solid rgba(26,26,26,${circOp})`,
            }} />}
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={500} x={-200} y={-100} fill={BCC} rot={-10} f={fl} sd="s3a" />
            <Blob d={BA} sz={350} x={750} y={1350} fill={BCC} rot={18} f={fl} sd="s3b" />
            {/* Iris — centered */}
            <div style={{
              position: "absolute", left: (1080 - 450) / 2, top: 350,
              transform: `scale(${irisSc})`, opacity: irisOp, transformOrigin: "center center",
            }}>
              <IrisSVG size={450} f={fl} />
            </div>
          </div>
          {/* Z3 Text — below iris */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 840,
              textAlign: "center", opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 600, color: TX,
            }}>
              ton
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 910, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  IRIS
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1090,
              textAlign: "center", opacity: t3op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: MU,
            }}>
              encore plus
            </div>
            {/* Badge bar — 3rd wave */}
            <div style={{
              position: "absolute", left: 300, top: 1200,
              transform: `translateX(${badgeX}px)`, opacity: badgeOp,
              display: "flex", gap: 10,
            }}>
              {["BIOMÉTRIE", "266 PTS", "UNIQUE"].map((t, i) => (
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
// SCENE 4 — DARK CTA — Layout: diagonal text
// "IDENTITÉ" with diagonal tilt + scanning grid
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

  // "chaque" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "IDENTITÉ" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red backglow
  const glowR = interpolate(fl, [8, 22], [0, 350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.3 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — scanning grid lines at f18
  const gridOp = interpolate(fl, [18, 24], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave — data points at f22
  const dataP = sp(fl, 22, fps, SNAP);
  const dataOp = interpolate(dataP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="ID" f={fl} s="g4" fs={500} x={200} y={300} r={-8} c={GHD} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 820 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, transparent 70%)`,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d4" />
            {/* Scanning grid — 3rd wave */}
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
            <Blob d={BB} sz={480} x={650} y={-100} fill={BDC} rot={-20} f={fl} sd="s4a" op={0.6} />
            {/* Data points — 3rd wave */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 200 + random(`dp${i}x`) * 680;
              const py = 400 + random(`dp${i}y`) * 800;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.3 + random(`dpo${i}`) * 0.5),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — diagonal tilt */}
          <div style={{ position: "absolute", inset: 0, transform: "rotate(-3deg)" }}>
            <div style={{
              position: "absolute", left: 120, top: 680, opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              chaque
            </div>
            <div style={{ position: "absolute", left: 100, top: 760 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  IDENTITÉ
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler — thin scanning line */}
            <div style={{
              position: "absolute", left: 120, top: 1500, width: 500, height: 1,
              backgroundColor: RED, opacity: 0.15 * dataOp,
            }} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk4" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

export const PitchReelIter3: React.FC = () => {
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
