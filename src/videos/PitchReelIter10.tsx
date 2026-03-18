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
const SUB = "#c0bcb6"; const BCC = "#000000"; const BDC = "#6a6a6a"; // FIX4: brighter blob on dark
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

// Blob component — FIX4: dark scenes use stdDev=15
const Blob: React.FC<{
  d: string; sz: number; x: number; y: number; fill: string;
  rot?: number; f: number; sd: string; op?: number; dark?: boolean;
}> = ({ d, sz, x, y, fill, rot = 0, f, sd, op = 1, dark = false }) => {
  const dx = noise2D(`${sd}bx`, f * 0.006, 0) * 5;
  const dy = noise2D(`${sd}by`, f * 0.005, 0.5) * 5;
  const dr = noise2D(`${sd}br`, f * 0.004, 0.2) * 1;
  const stdDev = dark ? 15 : 30; // FIX4
  return (
    <svg width={sz} height={sz} viewBox="0 0 500 500" style={{
      position: "absolute", left: x + dx, top: y + dy,
      transform: `rotate(${rot + dr}deg)`, opacity: op,
    }}>
      <defs>
        <filter id={`bs-${sd}`}>
          <feGaussianBlur in="SourceAlpha" stdDeviation={stdDev} />
          <feOffset dx="0" dy="18" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={d} fill={fill} filter={`url(#bs-${sd})`} />
    </svg>
  );
};

// ─── Letter "Aa" SVG visual ──────────────────────────────────────────────────
const LetterAaSvg: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.04) * 0.006;
  const rimOp = 0.3 + Math.sin(f * 0.08) * 0.1;
  return (
    <svg width={size} height={size} viewBox="0 0 500 600" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <linearGradient id="aa-grad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={TX} stopOpacity="0.9" />
          <stop offset="50%" stopColor={RED} stopOpacity="0.4" />
          <stop offset="100%" stopColor={TX} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="aa-grad2" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={RED} stopOpacity="0.15" />
          <stop offset="100%" stopColor={TX} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Large serif "A" */}
      <text x="50" y="400" fontSize="420" fontWeight="900" fontFamily="Georgia, serif"
        fill="url(#aa-grad1)" opacity={drawP}
        strokeDasharray={2000} strokeDashoffset={2000 * (1 - drawP)}
        stroke={TX} strokeWidth="1"
      >A</text>
      {/* Overlapping sans "a" */}
      <text x="260" y="480" fontSize="280" fontWeight="700" fontFamily={inter}
        fill="url(#aa-grad2)" opacity={drawP * 0.7}
      >a</text>
      {/* Rim light */}
      <text x="50" y="400" fontSize="420" fontWeight="900" fontFamily="Georgia, serif"
        fill="none" stroke={RED} strokeWidth="1.5" opacity={rimOp * drawP}
      >A</text>
      {/* Decorative dots along the letter */}
      {Array.from({ length: 12 }, (_, i) => {
        const px = 80 + i * 32;
        const py = 350 - Math.abs(i - 6) * 25 + noise2D(`aadot${i}`, f * 0.01, 0) * 4;
        return <circle key={i} cx={px} cy={py} r={3} fill={RED} opacity={drawP * 0.4} />;
      })}
    </svg>
  );
};

// ─── Typography Grid SVG ─────────────────────────────────────────────────────
const TypoGridSvg: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.05) * 0.005;
  return (
    <svg width={size} height={size} viewBox="0 0 500 500" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <linearGradient id="tg-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={TX} stopOpacity="0.6" />
          <stop offset="100%" stopColor={RED} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {Array.from({ length: 6 }, (_, i) => (
        <React.Fragment key={i}>
          <line x1={0} y1={i * 100} x2={500} y2={i * 100} stroke={TX} strokeWidth="0.5" opacity={0.1 * drawP} />
          <line x1={i * 100} y1={0} x2={i * 100} y2={500} stroke={TX} strokeWidth="0.5" opacity={0.1 * drawP} />
        </React.Fragment>
      ))}
      {/* Letterforms in grid */}
      {["T", "y", "p", "o"].map((ch, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const lineDrawP = interpolate(f, [5 + i * 4, 20 + i * 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <text key={i}
            x={50 + col * 220} y={140 + row * 220}
            fontSize="160" fontWeight="900" fontFamily={inter}
            fill="url(#tg-grad)" opacity={lineDrawP * 0.5}
          >{ch}</text>
        );
      })}
      {/* Accent strokes */}
      <line x1="30" y1="250" x2={30 + drawP * 440} y2="250" stroke={RED} strokeWidth="3" opacity={0.5 * drawP} />
      <line x1="250" y1="30" x2="250" y2={30 + drawP * 440} stroke={RED} strokeWidth="1.5" opacity={0.3 * drawP} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — "left-aligned-offset"
// "la typographie" + "95%" RED slam + "du design web"
// Visual RIGHT: Large letter "Aa" SVG
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c10ax", fl * 0.012, 0) * 10;
  const wY = noise2D("c10ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c10ar", fl * 0.008, 0.2) * 0.35;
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
  // FIX1: frame 0 starts at 0.6
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "Aa" SVG entrance
  const aaP = sp(fl, 2, fps, ELAS);
  const aaX = interpolate(aaP, [0, 1], [80, 0]);
  const aaOp = interpolate(aaP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "la typographie" — slide from left
  const t1 = sp(fl, 4, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "95%" — RED slam — FIX2: RED on cream scene
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  // FIX5: idle letterSpacing oscillation after slam resolves
  const t2ls = t2 > 0.95 ? Math.sin(fl * 0.15) * 0.5 : 0;

  // "du design web" — follow-through 3f after slam
  const t3 = sp(fl, 12, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  // FIX5: idle Y drift
  const t3drift = t3 > 0.9 ? Math.sin(fl * 0.1) * 3 : 0;

  // 3rd wave — "TYPE" pill badge f22
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);
  // FIX5: badge idle pulse
  const badgePulse = badgeP > 0.9 ? 1 + Math.sin(fl * 0.12) * 0.02 : 1;

  // 3rd wave — rule line at f20
  const w3 = sp(fl, 20, fps, SNAP);
  const w3w = interpolate(w3, [0, 1], [0, 400]);
  const w3op = interpolate(w3, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }); // FIX3: >=0.5

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="TYPO" f={fl} s="g10a" fs={320} x={60} y={280} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d10a" />
          </div>
          {/* Z2 Blobs + Aa visual */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            {/* FIX4: 2 blobs on cream — top-right + bottom-left */}
            <Blob d={BA} sz={500} x={550} y={-150} fill={BCC} rot={-12} f={fl} sd="s10a1" />
            <Blob d={BB} sz={400} x={-180} y={1300} fill={BCC} rot={15} f={fl} sd="s10a2" />
            {/* Aa SVG — RIGHT side */}
            <div style={{
              position: "absolute", left: 500 + aaX, top: 350,
              opacity: aaOp,
            }}>
              <LetterAaSvg size={550} f={fl} />
            </div>
          </div>
          {/* Z3 Text — LEFT side — FIX7: left>=200 */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 200, top: 550,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 70, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              la typographie
            </div>
            {/* FIX2: RED accent — FIX7: transformOrigin center center */}
            <div style={{ position: "absolute", left: 200, top: 650 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: `calc(-0.03em + ${t2ls}px)`, lineHeight: 1,
                  transformOrigin: "center center", // FIX7
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  95%
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 200, top: 820, opacity: t3op,
              fontFamily: inter, fontSize: 48, fontWeight: 400, color: MU,
              transform: `translateY(${t3drift}px)`,
            }}>
              du design web
            </div>
            {/* 3rd wave — rule line at y=1600 — FIX3: h>=2, opacity>=0.5 */}
            <div style={{
              position: "absolute", left: 200, top: 1600,
              width: w3w, height: 2, backgroundColor: SUB, opacity: w3op,
              borderRadius: 1,
            }} />
            {/* 3rd wave — "TYPE" pill badge — FIX3: text>=20px, opacity>=0.4 */}
            <div style={{
              position: "absolute", left: 200, top: 1620,
              transform: `translateY(${badgeY}px) scale(${badgePulse})`, opacity: badgeOp,
              fontFamily: inter, fontSize: 22, fontWeight: 700, color: RED,
              padding: "5px 16px", border: `1.5px solid ${RED}`, borderRadius: 20,
            }}>
              TYPE
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk10a" />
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
// SCENE 2 — DARK — "center-massive"
// "et pourtant" + "NEGLIGEE" RED slam + red backglow
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c10bx", fl * 0.012, 0) * 10;
  const wY = noise2D("c10by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c10br", fl * 0.008, 0.2) * 0.35;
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
  // FIX1: frame 0 starts at 0.6
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "et pourtant" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // FIX5: idle X drift
  const t1drift = fl > 10 ? Math.sin(fl * 0.08) * 4 : 0;

  // "NEGLIGEE" — RED slam — FIX2: RED on dark (not white!)
  const t2 = sp(fl, 7, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });
  // FIX5: idle pulse after slam
  const t2pulse = t2 > 0.95 ? 1 + Math.sin(fl * 0.1) * 0.008 : 1;

  // Red backglow — FIX: persistent at 0.35 + sin oscillation
  const glowR = interpolate(fl, [7, 22], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 7 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — scanning grid f22
  const gridP = sp(fl, 22, fps, SNAP);
  const gridOp = interpolate(gridP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }); // FIX3: >=0.4

  // 3rd wave — data dots f25 — FIX3: dots>=10px, opacity>=0.4
  const dotW = sp(fl, 25, fps, SNAP);
  const dotOp = interpolate(dotW, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + backglow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="TYPO" f={fl} s="g10b" fs={300} x={30} y={300} r={3} c={GHD} fontFamily={inter} />
            {/* Red backglow — persistent */}
            {glowOp > 0 && (
              <div style={{
                position: "absolute", left: 540 - glowR, top: 800 - glowR * 0.7,
                width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
                background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
              }} />
            )}
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d10b" />
          </div>
          {/* Z2 Blobs — FIX4: 2 blobs, #6a6a6a, dark=true */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={-200} y={1200} fill={BDC} rot={-18} f={fl} sd="s10b1" op={0.8} dark />
            <Blob d={BB} sz={350} x={650} y={-120} fill={BDC} rot={10} f={fl} sd="s10b2" op={0.7} dark />
            {/* 3rd wave — scanning grid lines */}
            {gridOp > 0 && (
              <svg width={680} height={60} style={{ position: "absolute", left: 200, top: 1580, opacity: gridOp }}>
                {Array.from({ length: 4 }, (_, i) => (
                  <line key={i} x1={0} y1={i * 15} x2={680} y2={i * 15} stroke={W} strokeWidth="2" opacity={0.5} />
                ))}
              </svg>
            )}
            {/* 3rd wave — data dots — FIX3: 10px dots */}
            {dotOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 220 + random(`dp10b${i}x`) * 600;
              const py = 1580 + random(`dp10b${i}y`) * 50;
              // FIX5: dots idle drift
              const driftX = Math.sin(fl * 0.1 + i) * 2;
              return <div key={i} style={{
                position: "absolute", left: px + driftX, top: py,
                width: 10, height: 10, borderRadius: "50%",
                backgroundColor: RED, opacity: dotOp * (0.5 + random(`dpo10b${i}`) * 0.3),
                boxShadow: `0 0 6px ${RED}60`,
              }} />;
            })}
          </div>
          {/* Z3 Text — center — FIX7: margins */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "et pourtant" — above, white MU */}
            <div style={{
              position: "absolute", left: 200, right: 200, top: 650, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
              transform: `translateX(${t1drift}px)`,
            }}>
              et pourtant
            </div>
            {/* "NEGLIGEE" — RED slam — FIX2: color=RED on dark scene */}
            <div style={{ position: "absolute", left: 200, right: 200, top: 720, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: RED, // FIX2
                  transform: `scale(${t2s * t2pulse})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  transformOrigin: "center center", // FIX7
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}80, 0 0 160px ${RED}40` : "none",
                }}>
                  {`N\u00C9GLIG\u00C9E`}
                </div>
              </ChromaticAberration>
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk10b" />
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
// SCENE 3 — CREAM — "right-heavy-split"
// "la comp\u00E9tence" + "LA PLUS" RED slam + TypoGrid SVG right
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c10cx", fl * 0.012, 0) * 10;
  const wY = noise2D("c10cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c10cr", fl * 0.008, 0.2) * 0.35;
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
  // FIX1: frame 0 starts at 0.6
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // TypoGrid entrance
  const gridP = sp(fl, 3, fps, ELAS);
  const gridSc = interpolate(gridP, [0, 1], [0.3, 1]);
  const gridOp = interpolate(gridP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "la comp\u00E9tence" — slide from left
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "LA PLUS" — RED slam
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  // FIX5: idle pulse
  const t2pulse = t2 > 0.95 ? 1 + Math.sin(fl * 0.12) * 0.006 : 1;

  // 3rd wave — staggered badges f22
  const badge3P = sp(fl, 22, fps, SNAP);
  const badge3Op = interpolate(badge3P, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" }); // FIX3: >=0.4

  // 3rd wave — progress line f20
  const lineP = sp(fl, 20, fps, SNAP);
  const lineW = interpolate(lineP, [0, 1], [0, 400]);
  const lineOp = interpolate(lineP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }); // FIX3

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="PLUS" f={fl} s="g10c" fs={380} x={80} y={220} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d10c" />
          </div>
          {/* Z2 Blobs + TypoGrid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            {/* FIX4: 2 blobs — top-left + bottom-right */}
            <Blob d={BC2} sz={400} x={-150} y={-100} fill={BCC} rot={-8} f={fl} sd="s10c1" />
            <Blob d={BA} sz={450} x={600} y={1250} fill={BCC} rot={12} f={fl} sd="s10c2" />
            {/* TypoGrid — right side */}
            <div style={{
              position: "absolute", left: 530, top: 400,
              transform: `scale(${gridSc})`, opacity: gridOp, transformOrigin: "center center",
            }}>
              <TypoGridSvg size={500} f={fl} />
            </div>
          </div>
          {/* Z3 Text — LEFT side — FIX7 */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 200, top: 550,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 60, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              {`la comp\u00E9tence`}
            </div>
            {/* "LA PLUS" — RED slam — FIX7: transformOrigin center center */}
            <div style={{ position: "absolute", left: 200, top: 640 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: RED,
                  transform: `scale(${t2s * t2pulse})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  transformOrigin: "center center", // FIX7
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  LA PLUS
                </div>
              </ChromaticAberration>
            </div>
            {/* 3rd wave — progress line at y=1600 — FIX3 */}
            <div style={{
              position: "absolute", left: 200, top: 1600, opacity: lineOp,
            }}>
              <div style={{ width: 400, height: 2, backgroundColor: SUB, borderRadius: 1, opacity: 0.5 }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: lineW, height: 2, backgroundColor: RED, borderRadius: 1 }} />
            </div>
            {/* 3rd wave — badges — FIX3: text>=20px, opacity>=0.4 */}
            <div style={{
              position: "absolute", left: 200, top: 1620,
              opacity: badge3Op, display: "flex", gap: 10,
            }}>
              {["JUNIORS", "DESIGN", "WEB"].map((t, i) => {
                // FIX5: stagger entrance + idle scale pulse
                const stagger = sp(fl, 22 + i * 3, fps, SNAP);
                const bOp = interpolate(stagger, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
                const bScale = stagger > 0.9 ? 1 + Math.sin(fl * 0.1 + i * 2) * 0.02 : interpolate(stagger, [0, 1], [0.8, 1]);
                return (
                  <div key={i} style={{
                    fontFamily: inter, fontSize: 22, fontWeight: 700, color: MU,
                    padding: "5px 14px", border: `1px solid ${SUB}`, borderRadius: 16,
                    transform: `scale(${bScale})`, opacity: bOp,
                  }}>
                    {t}
                  </div>
                );
              })}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk10c" />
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
// SCENE 4 — DARK — "center-emotional-close"
// "chez les" + "DESIGNERS" RED slam + warm exit
// FIX6: final frame >=0.15 opacity, exit max 4f, closing LightLeak
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c10dx", fl * 0.012, 0) * 10;
  const wY = noise2D("c10dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c10dr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-3, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // FIX6: exit max 4 frames, clamp opacity to >=0.15
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eS2 = 1 - eP * 0.15;
  const eBl = eP * 6;
  // FIX6: clamp to min 0.15
  const eOp2 = Math.max(0.15, interpolate(eP, [0, 0.8, 1], [1, 0.5, 0.15], { extrapolateRight: "clamp" }));
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 12);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 7 * skD : 0;
  const camX = wX + oX + skX;
  const camY = wY + oY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS2;
  const camB = Math.max(oB, eBl);
  // FIX1: frame 0 starts at 0.6
  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateRight: "clamp" });

  // "chez les" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // FIX5: idle drift
  const t1drift = fl > 10 ? Math.sin(fl * 0.09) * 3 : 0;

  // "DESIGNERS" — RED slam — FIX2: RED on dark
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });
  // FIX5: idle pulse
  const t2pulse = t2 > 0.95 ? 1 + Math.sin(fl * 0.08) * 0.008 : 1;

  // Red backglow — persistent
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — typography specimen lines f20
  const specP = sp(fl, 20, fps, SNAP);
  const specOp = interpolate(specP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }); // FIX3

  // 3rd wave — red data points f24
  const dataP = sp(fl, 24, fps, SNAP);
  const dataOp = interpolate(dataP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" }); // FIX3

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // FIX6: closing LightLeak pulse
  const llClose = interpolate(fl, [LEN - 6, LEN - 3, LEN], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          {/* Z0 Ghost + red backglow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="WEB" f={fl} s="g10d" fs={500} x={150} y={280} r={-7} c={GHD} fontFamily={inter} />
            {/* Red backglow — persistent */}
            {glowOp > 0 && (
              <div style={{
                position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
                width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
                background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
              }} />
            )}
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d10d" />
          </div>
          {/* Z2 Blobs + spec lines + data points */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            {/* FIX4: 2 blobs, #6a6a6a, dark=true */}
            <Blob d={BB} sz={450} x={-180} y={-80} fill={BDC} rot={-15} f={fl} sd="s10d1" op={0.8} dark />
            <Blob d={BC2} sz={350} x={650} y={1350} fill={BDC} rot={18} f={fl} sd="s10d2" op={0.7} dark />
            {/* 3rd wave — typography specimen lines */}
            {specOp > 0 && (
              <div style={{ position: "absolute", left: 200, top: 1550, opacity: specOp }}>
                {[
                  { text: "Aa Bb Cc", weight: 300, size: 28 },
                  { text: "Dd Ee Ff", weight: 700, size: 24 },
                  { text: "Gg Hh Ii", weight: 900, size: 20 },
                ].map((spec, i) => {
                  // FIX5: idle tracking animation
                  const tracking = Math.sin(fl * 0.08 + i * 1.5) * 0.3;
                  return (
                    <div key={i} style={{
                      fontFamily: inter, fontSize: spec.size, fontWeight: spec.weight,
                      color: W, opacity: 0.5, letterSpacing: `${tracking}px`,
                      marginBottom: 4,
                    }}>
                      {spec.text}
                    </div>
                  );
                })}
              </div>
            )}
            {/* 3rd wave — red data points — FIX3: 10px */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 250 + random(`dp10d${i}x`) * 580;
              const py = 1560 + random(`dp10d${i}y`) * 60;
              const drift = Math.sin(fl * 0.1 + i * 0.8) * 3; // FIX5
              return <div key={i} style={{
                position: "absolute", left: px + drift, top: py,
                width: 10, height: 10, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.4 + random(`dpo10d${i}`) * 0.4),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — centered — FIX7: margins */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 200, right: 200, top: 700, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: W, // FIX2: white supporting text
              transform: `translateX(${t1drift}px)`,
            }}>
              chez les
            </div>
            {/* "DESIGNERS" — RED slam — FIX2: RED on dark */}
            <div style={{ position: "absolute", left: 200, right: 200, top: 770, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 130, fontWeight: 900, color: RED, // FIX2
                  transform: `scale(${t2s * t2pulse})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  transformOrigin: "center center", // FIX7
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  DESIGNERS
                </div>
              </ChromaticAberration>
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk10d" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      {/* FIX6: closing LightLeak pulse */}
      <LightLeak progress={llClose} color={RED} />
      <Grain opacity={0.03} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

export const PitchReelIter10: React.FC = () => {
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
