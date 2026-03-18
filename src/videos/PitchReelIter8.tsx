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

// ─── Diamond SVG ─────────────────────────────────────────────────────────────
const DiamondGem: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sparkle = 1 + Math.sin(f * 0.08) * 0.006;
  return (
    <svg width={size} height={size} viewBox="0 0 400 450" style={{ transform: `scale(${sparkle})` }}>
      {/* Diamond top facets */}
      <path
        d="M200,30 L350,150 L200,420 L50,150 Z"
        fill="none" stroke={TX} strokeWidth="3" opacity={drawP}
        strokeDasharray={1200} strokeDashoffset={1200 * (1 - drawP)}
      />
      {/* Inner facet lines */}
      <line x1="200" y1="30" x2="120" y2="150" stroke={TX} strokeWidth="1.5" opacity={drawP * 0.5}
        strokeDasharray={200} strokeDashoffset={200 * (1 - drawP)} />
      <line x1="200" y1="30" x2="280" y2="150" stroke={TX} strokeWidth="1.5" opacity={drawP * 0.5}
        strokeDasharray={200} strokeDashoffset={200 * (1 - drawP)} />
      <line x1="50" y1="150" x2="350" y2="150" stroke={TX} strokeWidth="2" opacity={drawP * 0.4}
        strokeDasharray={300} strokeDashoffset={300 * (1 - drawP)} />
      <line x1="120" y1="150" x2="200" y2="420" stroke={RED} strokeWidth="1.5" opacity={drawP * 0.3}
        strokeDasharray={300} strokeDashoffset={300 * (1 - drawP)} />
      <line x1="280" y1="150" x2="200" y2="420" stroke={RED} strokeWidth="1.5" opacity={drawP * 0.3}
        strokeDasharray={300} strokeDashoffset={300 * (1 - drawP)} />
      {/* Sparkle dots */}
      {drawP > 0.5 && (
        <>
          <circle cx="200" cy="30" r="4" fill={RED} opacity={0.5 + Math.sin(f * 0.12) * 0.3} />
          <circle cx="350" cy="150" r="3" fill={RED} opacity={0.3 + Math.sin(f * 0.1 + 1) * 0.2} />
        </>
      )}
    </svg>
  );
};

// ─── Abstract Price Tag SVG ──────────────────────────────────────────────────
const PriceTag: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.06) * 0.005;
  return (
    <svg width={size} height={size} viewBox="0 0 400 500" style={{ transform: `scale(${pulse})` }}>
      {/* Tag body */}
      <path
        d="M80,50 L320,50 L320,350 L200,450 L80,350 Z"
        fill="none" stroke={TX} strokeWidth="3" opacity={drawP}
        strokeDasharray={1400} strokeDashoffset={1400 * (1 - drawP)}
      />
      {/* Hole circle */}
      <circle cx="200" cy="130" r="30" fill="none" stroke={TX} strokeWidth="2.5" opacity={drawP * 0.6}
        strokeDasharray={190} strokeDashoffset={190 * (1 - drawP)} />
      {/* Price lines */}
      <line x1="140" y1="220" x2="260" y2="220" stroke={RED} strokeWidth="3" opacity={drawP * 0.5}
        strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      <line x1="160" y1="260" x2="240" y2="260" stroke={SUB} strokeWidth="2" opacity={drawP * 0.3}
        strokeDasharray={80} strokeDashoffset={80 * (1 - drawP)} />
      <line x1="170" y1="295" x2="230" y2="295" stroke={SUB} strokeWidth="1.5" opacity={drawP * 0.2}
        strokeDasharray={60} strokeDashoffset={60 * (1 - drawP)} />
    </svg>
  );
};

// =============================================================================
// SCENE 1 -- CREAM -- Layout: center-stack
// "le luxe NE VEND PAS des objets" + diamond SVG
// =============================================================================
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c8ax", fl * 0.012, 0) * 10;
  const wY = noise2D("c8ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c8ar", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.5, 1]);
  const oX = interpolate(oP, [0, 1], [100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-50, 0], { easing: eO });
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

  // Diamond entrance
  const diamP = sp(fl, 2, fps, ELAS);
  const diamSc = interpolate(diamP, [0, 1], [0.3, 1]);
  const diamOp = interpolate(diamP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "le luxe" -- slide in
  const t1 = sp(fl, 4, fps, SNAP);
  const t1y = interpolate(t1, [0, 1], [30, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "NE VEND PAS" -- slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "des objets" -- fade, max 8f after accent
  const t3 = sp(fl, 14, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave -- "EXCLUSIF" pill at f22
  const pillP = sp(fl, 22, fps, SNAP);
  const pillOp = interpolate(pillP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const pillY = interpolate(pillP, [0, 1], [15, 0]);

  // 3rd wave -- gold rule line at f20
  const lineP = sp(fl, 20, fps, SNAP);
  const lineW = interpolate(lineP, [0, 1], [0, 350]);
  const lineOp = interpolate(lineP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="LUXE" f={fl} s="g8a" fs={340} x={50} y={260} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d8a" />
          </div>
          {/* Z2 Blobs + Diamond */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={-180} y={-100} fill={BCC} rot={-12} f={fl} sd="s8a1" />
            <Blob d={BA} sz={400} x={400} y={1300} fill={BCC} rot={18} f={fl} sd="s8a2" />
            {/* Diamond -- center-right */}
            <div style={{
              position: "absolute", left: 580, top: 500,
              transform: `scale(${diamSc})`, opacity: diamOp, transformOrigin: "center center",
            }}>
              <DiamondGem size={500} f={fl} />
            </div>
          </div>
          {/* Z3 Text -- center-stack */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "le luxe" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 620, textAlign: "center",
              transform: `translateY(${t1y}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 90, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              le luxe
            </div>
            {/* "NE VEND PAS" -- slam RED */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  NE VEND PAS
                </div>
              </ChromaticAberration>
            </div>
            {/* "des objets" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 870, textAlign: "center",
              opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              des objets
            </div>
            {/* Gold rule line -- 3rd wave */}
            <div style={{
              position: "absolute", left: (1080 - 350) / 2, top: 940,
              width: lineW, height: 3, backgroundColor: RED, borderRadius: 2,
              opacity: lineOp,
            }} />
            {/* "EXCLUSIF" pill -- 3rd wave */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 960, textAlign: "center",
              transform: `translateY(${pillY}px)`, opacity: pillOp,
            }}>
              <span style={{
                fontFamily: inter, fontSize: 16, fontWeight: 700, color: RED,
                padding: "5px 14px", border: `1.5px solid ${RED}`, borderRadius: 20,
                display: "inline-block",
              }}>
                EXCLUSIF
              </span>
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 250, top: 1600, width: 450, height: 3,
              backgroundColor: SUB, opacity: 0.35 * pillOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk8a" />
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

// =============================================================================
// SCENE 2 -- DARK -- Layout: single-word-massive
// "il vend EXCLUSION" + red glow
// =============================================================================
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c8bx", fl * 0.012, 0) * 10;
  const wY = noise2D("c8by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c8br", fl * 0.008, 0.2) * 0.35;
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

  // "il vend" -- fade
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "EXCLUSION" -- slam
  const t2 = sp(fl, 7, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red glow behind EXCLUSION
  const glowR = interpolate(fl, [7, 22], [0, 350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 7 ? 0.3 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave -- luxury dot pattern at f20
  const dotW = sp(fl, 20, fps, SNAP);
  const dotOp = interpolate(dotW, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  // 3rd wave -- red accent line at f24
  const lineP = sp(fl, 24, fps, SNAP);
  const lineW = interpolate(lineP, [0, 1], [0, 400]);
  const lineOp = interpolate(lineP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + red glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="EXCLU" f={fl} s="g8b" fs={300} x={30} y={300} r={3} c={GHD} fontFamily={inter} />
            {/* Red backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d8b" />
          </div>
          {/* Z2 Blob + luxury dot pattern */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={600} y={500} fill={BDC} rot={-18} f={fl} sd="s8b1" op={0.7} />
            {/* Luxury dot pattern -- 3rd wave */}
            {dotOp > 0 && Array.from({ length: 12 }, (_, i) => {
              const px = 120 + random(`dp8b${i}x`) * 840;
              const py = 350 + random(`dp8b${i}y`) * 950;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 4, height: 4, borderRadius: "50%",
                backgroundColor: RED, opacity: dotOp * (0.3 + random(`dpo8b${i}`) * 0.5),
                boxShadow: `0 0 6px ${RED}60`,
              }} />;
            })}
          </div>
          {/* Z3 Text -- center */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "il vend" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 680, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              il vend
            </div>
            {/* "EXCLUSION" -- giant slam */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  EXCLUSION
                </div>
              </ChromaticAberration>
            </div>
            {/* Red accent line -- 3rd wave */}
            <div style={{
              position: "absolute", left: (1080 - 400) / 2, top: 940,
              width: lineW, height: 3, backgroundColor: RED, borderRadius: 2,
              opacity: lineOp, boxShadow: `0 0 12px ${RED}60`,
            }} />
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1560,
              display: "flex", justifyContent: "center", gap: 12, opacity: 0.1,
            }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk8b" />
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

// =============================================================================
// SCENE 3 -- CREAM -- Layout: left-aligned-bold
// "ce que tu ACHETES" + price tag SVG
// =============================================================================
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c8cx", fl * 0.012, 0) * 10;
  const wY = noise2D("c8cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c8cr", fl * 0.008, 0.2) * 0.35;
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

  // Price tag entrance
  const tagP = sp(fl, 3, fps, ELAS);
  const tagSc = interpolate(tagP, [0, 1], [0.3, 1]);
  const tagOp = interpolate(tagP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "ce que tu" -- slide from left
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "ACHETES" -- slam
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // 3rd wave -- progress line at f20
  const barP = sp(fl, 20, fps, SNAP);
  const barW = interpolate(barP, [0, 1], [0, 320]);
  const barOp = interpolate(barP, [0, 0.3], [0, 0.7], { extrapolateRight: "clamp" });

  // 3rd wave -- badge bar at f24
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
            <Ghost t="PRIX" f={fl} s="g8c" fs={380} x={80} y={220} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d8c" />
          </div>
          {/* Z2 Blobs + Price Tag */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={450} x={-150} y={1250} fill={BCC} rot={-8} f={fl} sd="s8c1" />
            <Blob d={BA} sz={300} x={700} y={-80} fill={BCC} rot={12} f={fl} sd="s8c2" />
            {/* Price tag -- right side */}
            <div style={{
              position: "absolute", left: 600, top: 480,
              transform: `scale(${tagSc})`, opacity: tagOp, transformOrigin: "center center",
            }}>
              <PriceTag size={450} f={fl} />
            </div>
          </div>
          {/* Z3 Text -- left-aligned */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 180, top: 620,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 65, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              ce que tu
            </div>
            <div style={{ position: "absolute", left: 175, top: 720 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  ACH{"\u00C8"}TES
                </div>
              </ChromaticAberration>
            </div>
            {/* Progress bar -- 3rd wave */}
            <div style={{
              position: "absolute", left: 180, top: 900, opacity: barOp,
            }}>
              <div style={{
                width: 320, height: 6, backgroundColor: SUB, borderRadius: 3, opacity: 0.4,
              }} />
              <div style={{
                position: "absolute", left: 0, top: 0,
                width: barW, height: 6, backgroundColor: RED, borderRadius: 3,
              }} />
            </div>
            {/* Badge pills -- 3rd wave */}
            <div style={{
              position: "absolute", left: 180, top: 930,
              transform: `translateX(${badge3X}px)`, opacity: badge3Op,
              display: "flex", gap: 10,
            }}>
              {["LUXE", "RARE", "D\u00c9SIR"].map((t, i) => (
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
              position: "absolute", left: 300, top: 1600, width: 420, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badge3Op, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk8c" />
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

// =============================================================================
// SCENE 4 -- DARK -- Layout: center-impact
// "les autres N'ONT PAS" + red backglow + emotional exit
// =============================================================================
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c8dx", fl * 0.012, 0) * 10;
  const wY = noise2D("c8dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c8dr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-3, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // WARM EXIT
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

  // "les autres" -- fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "N'ONT PAS" -- slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red backglow
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave -- grid at f20
  const gridOp = interpolate(fl, [20, 26], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave -- data dots at f24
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
            <Ghost t="VIDE" f={fl} s="g8d" fs={500} x={150} y={280} r={-7} c={GHD} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots + grid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d8d" />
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
            <Blob d={BB} sz={400} x={-100} y={-50} fill={BDC} rot={-15} f={fl} sd="s8d1" op={0.6} />
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 150 + random(`dp8d${i}x`) * 780;
              const py = 350 + random(`dp8d${i}y`) * 900;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.3 + random(`dpo8d${i}`) * 0.5),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text -- centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 0, right: 0, top: 720, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              les autres
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  N&apos;ONT PAS
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler -- thin red line */}
            <div style={{
              position: "absolute", left: 200, top: 1560, width: 480, height: 1,
              backgroundColor: RED, opacity: 0.15 * dataOp,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk8d" />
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

export const PitchReelIter8: React.FC = () => {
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
