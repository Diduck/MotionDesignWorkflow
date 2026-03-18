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
const AMBER = "#f5a623";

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

// ─── NumberedList SVG ────────────────────────────────────────────────────────
const NumberedList: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const items = ["Problème", "Solution", "Chiffre"];
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 300 420">
      {items.map((label, i) => {
        const delay = i * 6;
        const prog = interpolate(f, [delay, delay + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
        const yOff = interpolate(prog, [0, 1], [20, 0]);
        return (
          <g key={i} opacity={prog} transform={`translate(0, ${yOff})`}>
            <circle cx="30" cy={60 + i * 130} r="22" fill="none" stroke={RED} strokeWidth="2.5" opacity={0.8} />
            <text x="30" y={68 + i * 130} textAnchor="middle" fill={RED} fontSize="22" fontWeight="900" fontFamily={inter}>
              {i + 1}
            </text>
            <text x="70" y={68 + i * 130} fill={TX} fontSize="20" fontWeight="600" fontFamily={inter}>
              {label}
            </text>
            <line x1="70" y1={82 + i * 130} x2="250" y2={82 + i * 130} stroke={TX} strokeWidth="1" opacity="0.1" />
          </g>
        );
      })}
    </svg>
  );
};

// ─── ConcentricSquares SVG ───────────────────────────────────────────────────
const ConcentricSquares: React.FC<{ f: number; size: number }> = ({ f, size }) => {
  const pulse = 1 + Math.sin(f * 0.06) * 0.005;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `scale(${pulse})` }}>
      {[160, 110, 60].map((half, i) => {
        const prog = interpolate(f, [i * 5, i * 5 + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
        const rot = noise2D(`sq${i}`, f * 0.005, 0) * 3;
        return (
          <rect
            key={i}
            x={200 - half} y={200 - half}
            width={half * 2} height={half * 2}
            fill="none"
            stroke={i === 0 ? RED : TX}
            strokeWidth={i === 0 ? 3 : 2}
            opacity={prog * (i === 0 ? 0.6 : 0.15)}
            transform={`rotate(${rot + i * 8}, 200, 200)`}
            strokeDasharray={half * 8}
            strokeDashoffset={half * 8 * (1 - prog)}
          />
        );
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: left-heavy-with-list
// "trois règles PITCHER" + numbered list right
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c7ax", fl * 0.012, 0) * 10;
  const wY = noise2D("c7ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c7ar", fl * 0.008, 0.2) * 0.35;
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

  // "trois règles" — slide from left
  const t1 = sp(fl, 4, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-60, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "PITCHER" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // Numbered list — enter from right
  const listP = sp(fl, 6, fps, ELAS);
  const listX = interpolate(listP, [0, 1], [80, 0]);
  const listOp = interpolate(listP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — "IMPACT" pill badge at f24
  const badgeP = sp(fl, 24, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="PITCH" f={fl} s="g7a" fs={320} x={60} y={280} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d7a" />
          </div>
          {/* Z2 Blobs */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={500} y={1300} fill={BCC} rot={15} f={fl} sd="s7a1" />
            <Blob d={BA} sz={300} x={300} y={-80} fill={BCC} rot={-10} f={fl} sd="s7a2" />
            {/* Numbered list — RIGHT side */}
            <div style={{
              position: "absolute", left: 580 + listX, top: 480,
              opacity: listOp,
            }}>
              <NumberedList f={Math.max(0, fl - 6)} size={240} />
            </div>
          </div>
          {/* Z3 Text — LEFT side */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 180, top: 600,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 80, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              trois règles
            </div>
            <div style={{ position: "absolute", left: 175, top: 720 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  PITCHER
                </div>
              </ChromaticAberration>
            </div>
            {/* "IMPACT" badge — 3rd wave */}
            <div style={{
              position: "absolute", left: 185, top: 900,
              transform: `translateY(${badgeY}px)`, opacity: badgeOp,
              fontFamily: inter, fontSize: 16, fontWeight: 700, color: RED,
              padding: "5px 14px", border: `1.5px solid ${RED}`, borderRadius: 20,
            }}>
              IMPACT
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 200, top: 1600, width: 450, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badgeOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk7a" />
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
// SCENE 2 — DARK — Layout: center-word-split
// "un problème CLAIR" + "une solution SIMPLE"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c7bx", fl * 0.012, 0) * 10;
  const wY = noise2D("c7by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c7br", fl * 0.008, 0.2) * 0.35;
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

  // "un problème" — fade
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "CLAIR" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // "une solution" — fade delayed
  const t3op = interpolate(fl, [18, 23], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "SIMPLE" — slam delayed
  const t4 = sp(fl, 22, fps, SLAM);
  const t4s = interpolate(t4, [0, 1], [2.5, 1]);
  const t4op = interpolate(t4, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t4bl = interpolate(t4, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t4ch = interpolate(t4, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // Connecting line between CLAIR and SIMPLE
  const lineP = interpolate(fl, [26, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const lineH = lineP * 120;

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="RÈGLES" f={fl} s="g7b" fs={300} x={30} y={300} r={3} c={GHD} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d7b" />
          </div>
          {/* Z2 Blob */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={-200} y={600} fill={BDC} rot={-18} f={fl} sd="s7b1" op={0.7} />
          </div>
          {/* Z3 Text — center */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "un problème" */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 520, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              un problème
            </div>
            {/* "CLAIR" — slam */}
            <div style={{ position: "absolute", left: 120, right: 120, top: 590, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 180, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px rgba(255,255,255,0.3), 0 0 160px rgba(255,255,255,0.15)` : "none",
                }}>
                  CLAIR
                </div>
              </ChromaticAberration>
            </div>
            {/* Connecting line — 3rd wave */}
            {lineP > 0 && (
              <div style={{
                position: "absolute", left: 540, top: 790,
                width: 2, height: lineH,
                backgroundColor: RED, opacity: 0.5, borderRadius: 1,
                boxShadow: `0 0 8px ${RED}40`,
              }} />
            )}
            {/* "une solution" */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 930, textAlign: "center",
              opacity: t3op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MU,
            }}>
              une solution
            </div>
            {/* "SIMPLE" — slam */}
            <div style={{ position: "absolute", left: 120, right: 120, top: 1000, textAlign: "center" }}>
              <ChromaticAberration intensity={t4ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: AMBER,
                  transform: `scale(${t4s})`, opacity: t4op, filter: `blur(${t4bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t4s < 1.05 ? `0 0 80px ${AMBER}60, 0 0 160px ${AMBER}30` : "none",
                }}>
                  SIMPLE
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 1580,
              display: "flex", justifyContent: "center", gap: 12, opacity: 0.1,
            }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk7b" />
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
// SCENE 3 — CREAM — Layout: full-bleed-number
// Giant "3" + "règles" + concentric squares + badge bar
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c7cx", fl * 0.012, 0) * 10;
  const wY = noise2D("c7cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c7cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.4, 1]);
  const oX = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * 250; const eBl = eP * 20;
  const IMP = 8;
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

  // Giant "3" — slam
  const t1 = sp(fl, 5, fps, SLAM);
  const t1s = interpolate(t1, [0, 1], [3, 1]);
  const t1op = interpolate(t1, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t1bl = interpolate(t1, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t1ch = interpolate(t1, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // "règles" — fade in
  const t2op = interpolate(fl, [12, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Concentric squares — enter
  const sqP = sp(fl, 3, fps, ELAS);
  const sqSc = interpolate(sqP, [0, 1], [0.3, 1]);
  const sqOp = interpolate(sqP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // Badge bar — 3rd wave
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeX = interpolate(badgeP, [0, 1], [-20, 0]);

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="TROIS" f={fl} s="g7c" fs={380} x={80} y={220} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d7c" />
          </div>
          {/* Z2 Blobs + Concentric squares */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={450} x={-150} y={-80} fill={BCC} rot={-8} f={fl} sd="s7c1" />
            <Blob d={BA} sz={350} x={600} y={1300} fill={BCC} rot={12} f={fl} sd="s7c2" />
            {/* Concentric squares — behind text */}
            <div style={{
              position: "absolute", left: 340, top: 500,
              transform: `scale(${sqSc})`, opacity: sqOp, transformOrigin: "center center",
            }}>
              <ConcentricSquares f={fl} size={400} />
            </div>
          </div>
          {/* Z3 Text — centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Giant "3" */}
            <div style={{ position: "absolute", left: 120, right: 120, top: 550, textAlign: "center" }}>
              <ChromaticAberration intensity={t1ch}>
                <div style={{
                  fontFamily: inter, fontSize: 350, fontWeight: 900, color: RED,
                  transform: `scale(${t1s})`, opacity: t1op, filter: `blur(${t1bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 0.85,
                  textShadow: t1s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  3
                </div>
              </ChromaticAberration>
            </div>
            {/* "règles" */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 900, textAlign: "center",
              opacity: t2op,
              fontFamily: inter, fontSize: 65, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em",
            }}>
              règles
            </div>
            {/* Badge bar — 3rd wave */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 1010,
              display: "flex", justifyContent: "center", gap: 12,
              transform: `translateX(${badgeX}px)`, opacity: badgeOp,
            }}>
              {["PROBLÈME", "SOLUTION", "CHIFFRE"].map((t, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 13, fontWeight: 700, color: i === 2 ? RED : MU,
                  padding: "5px 12px", border: `1px solid ${i === 2 ? RED : SUB}`, borderRadius: 16,
                }}>
                  {t}
                </div>
              ))}
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 300, top: 1600, width: 420, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badgeOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk7c" />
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
// SCENE 4 — DARK — Layout: diagonal-impact
// "le reste BRUIT" + red glow + scan lines + interference
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c7dx", fl * 0.012, 0) * 10;
  const wY = noise2D("c7dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c7dr", fl * 0.008, 0.2) * 0.35;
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

  // "le reste" — fade
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "BRUIT" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red backglow
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — interference lines at f20
  const intfOp = interpolate(fl, [20, 26], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave — red dots at f24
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
            <Ghost t="BRUIT" f={fl} s="g7d" fs={500} x={150} y={280} r={-7} c={GHD} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots + interference */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d7d" />
            {/* Interference scan lines — 3rd wave */}
            {intfOp > 0 && (
              <div style={{
                position: "absolute", inset: 0, opacity: intfOp,
                backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(224,32,32,0.06) 3px, rgba(224,32,32,0.06) 5px)",
              }} />
            )}
          </div>
          {/* Z2 Blob + red dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={400} x={-120} y={1200} fill={BDC} rot={-15} f={fl} sd="s7d1" op={0.6} />
            {/* Red dots — 3rd wave */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 150 + random(`dp7d${i}x`) * 780;
              const py = 350 + random(`dp7d${i}y`) * 900;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.3 + random(`dpo7d${i}`) * 0.5),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — diagonal impact */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "le reste" */}
            <div style={{
              position: "absolute", left: 180, top: 700,
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              le reste
            </div>
            {/* "BRUIT" — slam with tilt */}
            <div style={{ position: "absolute", left: 170, top: 770 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 170, fontWeight: 900, color: W,
                  transform: `scale(${t2s}) rotate(-3deg)`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  BRUIT
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler — thin red line */}
            <div style={{
              position: "absolute", left: 200, top: 1580, width: 480, height: 1,
              backgroundColor: RED, opacity: 0.15 * dataOp,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk7d" />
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

export const PitchReelIter7: React.FC = () => {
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
