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

// ─── CrashChart SVG ─────────────────────────────────────────────────────────
const CrashChart: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const crashP = interpolate(f, [20, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.06) * 0.005;
  // Rise path: from bottom-left to top-right
  const riseLen = drawP * 250;
  // Crash path: from peak down to bottom-right
  const crashLen = crashP * 180;
  return (
    <svg width={size} height={size} viewBox="0 0 450 450" style={{ transform: `scale(${pulse})` }}>
      {/* Grid lines */}
      {[100, 200, 300].map((gy) => (
        <line key={gy} x1="50" y1={gy} x2="400" y2={gy} stroke={TX} strokeWidth="1" opacity="0.08" />
      ))}
      {/* Rise line — green-ish going up */}
      <line
        x1="60" y1="380"
        x2={60 + riseLen} y2={380 - riseLen * 0.8}
        stroke={TX} strokeWidth="4" strokeLinecap="round" opacity={drawP}
      />
      {/* Crash line — RED going down */}
      {crashP > 0 && (
        <line
          x1={310} y1={180}
          x2={310 + crashLen * 0.5} y2={180 + crashLen * 1.2}
          stroke={RED} strokeWidth="5" strokeLinecap="round" opacity={crashP}
        />
      )}
      {/* Impact flash at crash */}
      {crashP > 0.3 && crashP < 0.7 && (
        <circle cx={310 + crashLen * 0.5} cy={180 + crashLen * 1.2} r="12" fill={RED} opacity={0.4} />
      )}
      {/* X axis */}
      <line x1="50" y1="400" x2="410" y2="400" stroke={TX} strokeWidth="3" opacity={0.15} />
      {/* Y axis */}
      <line x1="50" y1="50" x2="50" y2="400" stroke={TX} strokeWidth="3" opacity={0.15} />
    </svg>
  );
};

// ─── ShieldCheck SVG ────────────────────────────────────────────────────────
const ShieldCheck: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const checkP = interpolate(f, [18, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.05) * 0.008;
  return (
    <svg width={size} height={size} viewBox="0 0 400 450" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <linearGradient id="shield-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RED} stopOpacity="0.15" />
          <stop offset="100%" stopColor={RED} stopOpacity="0.03" />
        </linearGradient>
      </defs>
      {/* Shield body */}
      <path
        d="M200,30 L370,100 L350,300 L200,420 L50,300 L30,100 Z"
        fill="url(#shield-grad)"
        stroke={TX}
        strokeWidth="4"
        opacity={drawP}
        strokeDasharray={1200}
        strokeDashoffset={1200 * (1 - drawP)}
      />
      {/* Inner shield outline */}
      <path
        d="M200,70 L330,125 L315,285 L200,380 L85,285 L70,125 Z"
        fill="none"
        stroke={RED}
        strokeWidth="3"
        opacity={drawP * 0.4}
        strokeDasharray="8 6"
      />
      {/* Checkmark */}
      {checkP > 0 && (
        <path
          d="M140,220 L180,270 L270,170"
          fill="none"
          stroke={RED}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={200}
          strokeDashoffset={200 * (1 - checkP)}
        />
      )}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: right-heavy (text right, visual left)
// "sans plan CATASTROPHE c'est fini" + crash chart SVG
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c5ax", fl * 0.012, 0) * 10;
  const wY = noise2D("c5ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c5ar", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.5, 1]);
  const oX = interpolate(oP, [0, 1], [120, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-40, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * -500; const eYv = eP * 300; const eBl = eP * 20;
  const IMP = 10;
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

  // Chart entrance — slide from left
  const chartP = sp(fl, 2, fps, ELAS);
  const chartX = interpolate(chartP, [0, 1], [-80, 0]);
  const chartOp = interpolate(chartP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "sans plan" — slide from right
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [50, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "CATASTROPHE" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "c'est fini" — fade, max 8f after accent
  const t3 = sp(fl, 15, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — "RISQUE" pill badge at f22
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);

  // 3rd wave — dashed vertical line at f20
  const w3 = sp(fl, 20, fps, SNAP);
  const w3h = interpolate(w3, [0, 1], [0, 300]);
  const w3op = interpolate(w3, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="PLAN" f={fl} s="g5a" fs={320} x={60} y={280} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d5a" />
          </div>
          {/* Z2 Blobs + visuals */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={-180} y={-100} fill={BCC} rot={-12} f={fl} sd="s5a1" />
            <Blob d={BA} sz={350} x={300} y={1350} fill={BCC} rot={15} f={fl} sd="s5a2" />
            {/* Crash chart — LEFT side */}
            <div style={{
              position: "absolute", left: 30 + chartX, top: 500,
              opacity: chartOp,
            }}>
              <CrashChart size={450} f={fl} />
            </div>
          </div>
          {/* Z3 Text — RIGHT side */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 500, top: 600,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 70, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              sans plan
            </div>
            <div style={{ position: "absolute", left: 490, top: 700 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 130, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  CATA
                </div>
              </ChromaticAberration>
            </div>
            <div style={{ position: "absolute", left: 490, top: 830 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 130, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  STROPHE
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 505, top: 980, opacity: t3op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: MU,
            }}>
              c&apos;est fini
            </div>
            {/* Dashed vertical line — 3rd wave */}
            <div style={{
              position: "absolute", left: 475, top: 580,
              width: 0, height: w3h, borderLeft: `2px dashed ${TX}`,
              opacity: w3op,
            }} />
            {/* "RISQUE" badge — 3rd wave */}
            <div style={{
              position: "absolute", left: 510, top: 1050,
              transform: `translateY(${badgeY}px)`, opacity: badgeOp,
              fontFamily: inter, fontSize: 16, fontWeight: 700, color: RED,
              padding: "5px 14px", border: `1.5px solid ${RED}`, borderRadius: 20,
            }}>
              RISQUE
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 200, top: 1550, width: 450, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badgeOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk5a" />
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
// SCENE 2 — DARK — Layout: full-bleed-stat
// Giant "ESPOIR" crossed out + "c'est un" above
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c5bx", fl * 0.012, 0) * 10;
  const wY = noise2D("c5by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c5br", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * -300; const eBl = eP * 20;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 7 * skD : 0;
  const camX = wX + oX + eXv + skX;
  const camY = wY + oY + eYv + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.2);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "c'est un" — fade
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "ESPOIR" — slam
  const t2 = sp(fl, 7, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red strikethrough line — animating across ESPOIR
  const strikeP = interpolate(fl, [18, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const strikeW = strikeP * 780;

  // 3rd wave — warning triangle at f22
  const warnP = sp(fl, 22, fps, SNAP);
  const warnOp = interpolate(warnP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });
  const warnY = interpolate(warnP, [0, 1], [20, 0]);

  // 3rd wave — data dots at f25
  const dotW = sp(fl, 25, fps, SNAP);
  const dotOp = interpolate(dotW, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="ESPOIR" f={fl} s="g5b" fs={300} x={30} y={300} r={3} c={GHD} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d5b" />
          </div>
          {/* Z2 Blobs */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={600} y={500} fill={BDC} rot={-18} f={fl} sd="s5b1" op={0.7} />
            {/* Data dots — 3rd wave */}
            {dotOp > 0 && Array.from({ length: 10 }, (_, i) => {
              const px = 100 + random(`dp5b${i}x`) * 880;
              const py = 300 + random(`dp5b${i}y`) * 1000;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 4, height: 4, borderRadius: "50%",
                backgroundColor: RED, opacity: dotOp * (0.3 + random(`dpo5b${i}`) * 0.5),
                boxShadow: `0 0 6px ${RED}60`,
              }} />;
            })}
          </div>
          {/* Z3 Text — center */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "c'est un" — above */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 680, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              c&apos;est un
            </div>
            {/* "ESPOIR" — giant slam */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 200, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px rgba(255,255,255,0.3), 0 0 160px rgba(255,255,255,0.15)` : "none",
                }}>
                  ESPOIR
                </div>
              </ChromaticAberration>
            </div>
            {/* Red strikethrough */}
            {strikeP > 0 && (
              <div style={{
                position: "absolute", left: (1080 - 780) / 2, top: 855,
                width: strikeW, height: 6, backgroundColor: RED,
                borderRadius: 3, boxShadow: `0 0 20px ${RED}80`,
              }} />
            )}
            {/* Warning triangle — 3rd wave */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1000,
              textAlign: "center",
              transform: `translateY(${warnY}px)`, opacity: warnOp,
            }}>
              <svg width="40" height="36" viewBox="0 0 40 36">
                <path d="M20,2 L38,34 L2,34 Z" fill="none" stroke={RED} strokeWidth="3" strokeLinejoin="round" />
                <text x="20" y="28" textAnchor="middle" fill={RED} fontSize="18" fontWeight="900" fontFamily={inter}>!</text>
              </svg>
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1520,
              display: "flex", justifyContent: "center", gap: 12, opacity: 0.1,
            }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk5b" />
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
// SCENE 3 — CREAM — Layout: left-aligned-cascade
// "stress-test SÉPARE amateurs / pros" + shield/checkmark SVG
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c5cx", fl * 0.012, 0) * 10;
  const wY = noise2D("c5cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c5cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.4, 1]);
  const oX = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * 250; const eBl = eP * 20;
  const IMP = 12;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 5 * skD : 0;
  const camX = wX + oX + eXv + skX;
  const camY = wY + oY + eYv + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.15);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // Shield entrance — scale up from right
  const shieldP = sp(fl, 3, fps, ELAS);
  const shieldSc = interpolate(shieldP, [0, 1], [0.3, 1]);
  const shieldOp = interpolate(shieldP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "stress-test" — slide from left
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "SÉPARE" — slam
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "amateurs / pros" — fade, max 8f after accent
  const t3 = sp(fl, 16, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — progress bar at f20
  const barP = sp(fl, 20, fps, SNAP);
  const barW = interpolate(barP, [0, 1], [0, 320]);
  const barOp = interpolate(barP, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" });

  // 3rd wave — badges at f24
  const badge3P = sp(fl, 24, fps, SNAP);
  const badge3Op = interpolate(badge3P, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badge3X = interpolate(badge3P, [0, 1], [-20, 0]);

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="TEST" f={fl} s="g5c" fs={380} x={80} y={220} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d5c" />
          </div>
          {/* Z2 Blobs + Shield */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={450} x={-150} y={1250} fill={BCC} rot={-8} f={fl} sd="s5c1" />
            <Blob d={BA} sz={300} x={700} y={-80} fill={BCC} rot={12} f={fl} sd="s5c2" />
            {/* Shield — right side */}
            <div style={{
              position: "absolute", left: 600, top: 450,
              transform: `scale(${shieldSc})`, opacity: shieldOp, transformOrigin: "center center",
            }}>
              <ShieldCheck size={500} f={fl} />
            </div>
          </div>
          {/* Z3 Text — left-aligned */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 100, top: 600,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 75, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              stress-test
            </div>
            <div style={{ position: "absolute", left: 95, top: 710 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  SÉPARE
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 105, top: 890, opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              amateurs / pros
            </div>
            {/* Progress bar — 3rd wave */}
            <div style={{
              position: "absolute", left: 100, top: 970, opacity: barOp,
            }}>
              <div style={{
                width: 320, height: 6, backgroundColor: SUB, borderRadius: 3, opacity: 0.4,
              }} />
              <div style={{
                position: "absolute", left: 0, top: 0,
                width: barW, height: 6, backgroundColor: RED, borderRadius: 3,
              }} />
            </div>
            {/* Badge pills — 3rd wave */}
            <div style={{
              position: "absolute", left: 100, top: 1000,
              transform: `translateX(${badge3X}px)`, opacity: badge3Op,
              display: "flex", gap: 10,
            }}>
              {["PLAN", "TEST", "PRO"].map((t, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 13, fontWeight: 700, color: MU,
                  padding: "5px 12px", border: `1px solid ${SUB}`, borderRadius: 16,
                }}>
                  {t}
                </div>
              ))}
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 300, top: 1560, width: 420, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badge3Op, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk5c" />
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
// SCENE 4 — DARK — Layout: center-stack-impact
// "les PROS" + red backglow + warm exit
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c5dx", fl * 0.012, 0) * 10;
  const wY = noise2D("c5dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c5dr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-3, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // WARM EXIT — slow zoom-out with maintained glow
  const eP = interpolate(fl, [LEN - 8, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eS2 = 1 - eP * 0.25;
  const eBl = eP * 12;
  const eOp2 = interpolate(eP, [0, 0.8, 1], [1, 0.6, 0], { extrapolateRight: "clamp" });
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

  // "les" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "PROS" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red backglow expanding
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — grid at f20
  const gridOp = interpolate(fl, [20, 26], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave — red data points at f24
  const dataP = sp(fl, 24, fps, SNAP);
  const dataOp = interpolate(dataP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          {/* Z0 Ghost + red backglow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="PRO" f={fl} s="g5d" fs={500} x={150} y={280} r={-7} c={GHD} fontFamily={inter} />
            {/* Red-amber backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots + grid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d5d" />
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
          {/* Z2 Blob + data dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={400} x={650} y={-50} fill={BDC} rot={-15} f={fl} sd="s5d1" op={0.6} />
            {/* Red data points — 3rd wave */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 150 + random(`dp5d${i}x`) * 780;
              const py = 350 + random(`dp5d${i}y`) * 900;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.3 + random(`dpo5d${i}`) * 0.5),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 740, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              les
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 180, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  PROS
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler — thin red line */}
            <div style={{
              position: "absolute", left: 150, top: 1520, width: 480, height: 1,
              backgroundColor: RED, opacity: 0.15 * dataOp,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk5d" />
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

export const PitchReelIter5: React.FC = () => {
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
