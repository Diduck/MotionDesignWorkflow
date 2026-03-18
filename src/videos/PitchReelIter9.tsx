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

// ─── ProportionRects SVG — 3 nested rectangles showing 60/30/10 ────────────
const ProportionRects: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const draw60 = interpolate(f, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const draw30 = interpolate(f, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const draw10 = interpolate(f, [16, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(f * 0.04) * 0.004;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `scale(${pulse})` }}>
      {/* 60% — outer rect */}
      <rect x="20" y="20" width="360" height="360" rx="6"
        fill="none" stroke={TX} strokeWidth="3" opacity={draw60 * 0.6}
        strokeDasharray={1440} strokeDashoffset={1440 * (1 - draw60)} />
      {/* 30% — mid rect */}
      <rect x="80" y="80" width="240" height="240" rx="4"
        fill="none" stroke={RED} strokeWidth="3" opacity={draw30 * 0.7}
        strokeDasharray={960} strokeDashoffset={960 * (1 - draw30)} />
      {/* 10% — inner rect */}
      <rect x="150" y="150" width="100" height="100" rx="3"
        fill={RED} fillOpacity={draw10 * 0.15} stroke={RED} strokeWidth="4" opacity={draw10}
        strokeDasharray={400} strokeDashoffset={400 * (1 - draw10)} />
      {/* Labels */}
      <text x="40" y="55" fill={TX} fontSize="16" fontFamily={inter} fontWeight="700" opacity={draw60 * 0.5}>60%</text>
      <text x="95" y="115" fill={RED} fontSize="14" fontFamily={inter} fontWeight="700" opacity={draw30 * 0.6}>30%</text>
      <text x="178" y="210" fill={RED} fontSize="13" fontFamily={inter} fontWeight="900" opacity={draw10 * 0.8}>10%</text>
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: center-stack
// "le ratio 60-30-10 en design" + nested proportion rects
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("r9ax", fl * 0.012, 0) * 10;
  const wY = noise2D("r9ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("r9ar", fl * 0.008, 0.2) * 0.35;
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

  // Rects entrance
  const rectsP = sp(fl, 2, fps, ELAS);
  const rectsSc = interpolate(rectsP, [0, 1], [0.4, 1]);
  const rectsOp = interpolate(rectsP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "le ratio" — fade slide
  const t1 = sp(fl, 4, fps, SNAP);
  const t1y = interpolate(t1, [0, 1], [25, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "60-30-10" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "en design" — fade
  const t3 = sp(fl, 14, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — "COULEUR" pill at f22
  const pillP = sp(fl, 22, fps, SNAP);
  const pillOp = interpolate(pillP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const pillY = interpolate(pillP, [0, 1], [15, 0]);

  // 3rd wave — thin rule line at f20
  const ruleP = sp(fl, 20, fps, SNAP);
  const ruleW = interpolate(ruleP, [0, 1], [0, 350]);
  const ruleOp = interpolate(ruleP, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="RATIO" f={fl} s="g9a" fs={320} x={60} y={280} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d9a" />
          </div>
          {/* Z2 Blobs + proportion rects */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={580} y={-120} fill={BCC} rot={-10} f={fl} sd="s9a1" />
            <Blob d={BA} sz={400} x={-180} y={1300} fill={BCC} rot={18} f={fl} sd="s9a2" />
            {/* Proportion rects — center */}
            <div style={{
              position: "absolute", left: 340, top: 350,
              transform: `scale(${rectsSc})`, opacity: rectsOp, transformOrigin: "center center",
            }}>
              <ProportionRects size={400} f={fl} />
            </div>
          </div>
          {/* Z3 Text — center-stack */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "le ratio" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 810,
              transform: `translateY(${t1y}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 80, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1, textAlign: "center",
            }}>
              le ratio
            </div>
            {/* "60-30-10" — slam RED */}
            <div style={{ position: "absolute", left: 180, right: 120, top: 900, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  60-30-10
                </div>
              </ChromaticAberration>
            </div>
            {/* "en design" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 1070, textAlign: "center",
              opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              en design
            </div>
            {/* Thin rule line — 3rd wave */}
            <div style={{
              position: "absolute", left: (1080 - 350) / 2, top: 1150,
              width: ruleW, height: 2, backgroundColor: SUB, opacity: ruleOp, borderRadius: 1,
            }} />
            {/* "COULEUR" pill — 3rd wave */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 1170,
              display: "flex", justifyContent: "center",
              transform: `translateY(${pillY}px)`, opacity: pillOp,
            }}>
              <div style={{
                fontFamily: inter, fontSize: 16, fontWeight: 700, color: RED,
                padding: "5px 14px", border: `1.5px solid ${RED}`, borderRadius: 20,
              }}>
                COULEUR
              </div>
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 300, top: 1580, width: 420, height: 3,
              backgroundColor: SUB, opacity: 0.35 * pillOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk9a" />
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
// SCENE 2 — DARK — Layout: data-split
// "60% DOMINANTE" left, "30% SECONDAIRE" right + proportion bar
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("r9bx", fl * 0.012, 0) * 10;
  const wY = noise2D("r9by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("r9br", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * -300; const eBl = eP * 20;
  const IMP = 10;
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

  // Left column: "60%" — slam
  const l1 = sp(fl, 5, fps, SLAM);
  const l1s = interpolate(l1, [0, 1], [2.5, 1]);
  const l1op = interpolate(l1, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const l1bl = interpolate(l1, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });

  // "DOMINANTE" — fade after
  const l2 = sp(fl, 11, fps, SNAP);
  const l2op = interpolate(l2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const l2x = interpolate(l2, [0, 1], [-20, 0]);

  // Right column: "30%" — slam staggered
  const r1 = sp(fl, 14, fps, SLAM);
  const r1s = interpolate(r1, [0, 1], [2.2, 1]);
  const r1op = interpolate(r1, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const r1bl = interpolate(r1, [0, 0.1, 0.4, 1], [10, 3, 0, 0], { extrapolateRight: "clamp" });

  // "SECONDAIRE" — fade after
  const r2 = sp(fl, 19, fps, SNAP);
  const r2op = interpolate(r2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const r2x = interpolate(r2, [0, 1], [20, 0]);

  // 3rd wave — proportion bar at f24
  const barP = sp(fl, 24, fps, SNAP);
  const barW = interpolate(barP, [0, 1], [0, 700]);
  const barOp = interpolate(barP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });

  // 3rd wave — data dots at f28
  const dotW = sp(fl, 28, fps, SNAP);
  const dotOp = interpolate(dotW, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="60" f={fl} s="g9b" fs={400} x={30} y={250} r={3} c={GHD} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d9b" />
          </div>
          {/* Z2 Blob + data dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={280} y={1250} fill={BDC} rot={-12} f={fl} sd="s9b1" op={0.7} />
            {/* Data dots — 3rd wave */}
            {dotOp > 0 && Array.from({ length: 10 }, (_, i) => {
              const px = 100 + random(`dp9b${i}x`) * 880;
              const py = 300 + random(`dp9b${i}y`) * 1000;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 4, height: 4, borderRadius: "50%",
                backgroundColor: RED, opacity: dotOp * (0.3 + random(`dpo9b${i}`) * 0.5),
                boxShadow: `0 0 6px ${RED}60`,
              }} />;
            })}
          </div>
          {/* Z3 Text — data-split layout */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Left column */}
            <div style={{
              position: "absolute", left: 180, top: 700,
              transform: `scale(${l1s})`, opacity: l1op, filter: `blur(${l1bl}px)`,
              fontFamily: inter, fontSize: 120, fontWeight: 900, color: W,
              letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
            }}>
              60%
            </div>
            <div style={{
              position: "absolute", left: 185, top: 835,
              transform: `translateX(${l2x}px)`, opacity: l2op,
              fontFamily: inter, fontSize: 50, fontWeight: 700, color: RED,
              letterSpacing: "0.05em",
            }}>
              DOMINANTE
            </div>
            {/* Right column */}
            <div style={{
              position: "absolute", left: 540, top: 950,
              transform: `scale(${r1s})`, opacity: r1op, filter: `blur(${r1bl}px)`,
              fontFamily: inter, fontSize: 100, fontWeight: 900, color: W,
              letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
            }}>
              30%
            </div>
            <div style={{
              position: "absolute", left: 545, top: 1065,
              transform: `translateX(${r2x}px)`, opacity: r2op,
              fontFamily: inter, fontSize: 42, fontWeight: 700, color: RED,
              letterSpacing: "0.05em",
            }}>
              SECONDAIRE
            </div>
            {/* Proportion bar — 3rd wave */}
            {barOp > 0 && (
              <div style={{
                position: "absolute", left: 190, top: 1200, opacity: barOp,
                display: "flex", height: 10, borderRadius: 5, overflow: "hidden",
                width: barW,
              }}>
                <div style={{ flex: 6, backgroundColor: W, opacity: 0.8 }} />
                <div style={{ flex: 3, backgroundColor: RED, opacity: 0.7 }} />
                <div style={{ flex: 1, backgroundColor: RED }} />
              </div>
            )}
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 250, right: 250, top: 1580,
              display: "flex", justifyContent: "center", gap: 12, opacity: 0.1,
            }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk9b" />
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
// SCENE 3 — CREAM — Layout: single-word-massive
// "ACCENT" (160px RED slam) + pulsing dot with radiating rings
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("r9cx", fl * 0.012, 0) * 10;
  const wY = noise2D("r9cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("r9cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.4, 1]);
  const oX = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eXv = eP * 500; const eYv = eP * 250; const eBl = eP * 20;
  const IMP = 10;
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

  // "seulement" — fade
  const t1 = sp(fl, 4, fps, SNAP);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t1y = interpolate(t1, [0, 1], [15, 0]);

  // "ACCENT" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // "10%" — fade after
  const t3 = sp(fl, 14, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Pulsing accent dot + radiating rings
  const dotP = sp(fl, 6, fps, ELAS);
  const dotSc = interpolate(dotP, [0, 1], [0, 1]);
  const dotPulse = 1 + Math.sin(fl * 0.12) * 0.15;
  const ringP1 = interpolate(fl, [12, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringP2 = interpolate(fl, [18, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringP3 = interpolate(fl, [24, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 3rd wave — staggered badges at f22
  const badges = ["\u0049NT\u00C9RIEURS", "SITES", "VID\u00C9OS"];
  const badgeOps = badges.map((_, i) => {
    const bp = sp(fl, 22 + i * 3, fps, SNAP);
    return {
      op: interpolate(bp, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      y: interpolate(bp, [0, 1], [18, 0]),
    };
  });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="10%" f={fl} s="g9c" fs={380} x={80} y={220} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d9c" />
          </div>
          {/* Z2 Blobs + accent dot */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={350} x={-120} y={600} fill={BCC} rot={-8} f={fl} sd="s9c1" />
            <Blob d={BA} sz={300} x={720} y={-60} fill={BCC} rot={12} f={fl} sd="s9c2" />
            {/* Pulsing red dot with rings — centered above text */}
            <div style={{
              position: "absolute", left: 500, top: 500, transformOrigin: "center center",
              transform: `scale(${dotSc})`,
            }}>
              {/* Radiating rings */}
              {[ringP1, ringP2, ringP3].map((rp, i) => {
                const r = 20 + rp * 80;
                const rop = interpolate(rp, [0, 0.3, 1], [0, 0.5, 0], { extrapolateRight: "clamp" });
                return <div key={i} style={{
                  position: "absolute", left: 40 - r, top: 40 - r,
                  width: r * 2, height: r * 2, borderRadius: "50%",
                  border: `2px solid ${RED}`, opacity: rop,
                }} />;
              })}
              {/* Center dot */}
              <div style={{
                position: "absolute", left: 20, top: 20,
                width: 40, height: 40, borderRadius: "50%",
                backgroundColor: RED, transform: `scale(${dotPulse})`,
                boxShadow: `0 0 30px ${RED}80, 0 0 60px ${RED}40`,
              }} />
            </div>
          </div>
          {/* Z3 Text — single-word-massive */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "seulement" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 760, textAlign: "center",
              transform: `translateY(${t1y}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: TX,
            }}>
              seulement
            </div>
            {/* "ACCENT" — slam RED */}
            <div style={{ position: "absolute", left: 180, right: 120, top: 820, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  ACCENT
                </div>
              </ChromaticAberration>
            </div>
            {/* "10%" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 1010, textAlign: "center",
              opacity: t3op,
              fontFamily: inter, fontSize: 90, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em",
            }}>
              10%
            </div>
            {/* Staggered badges — 3rd wave */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 1140,
              display: "flex", justifyContent: "center", gap: 12,
            }}>
              {badges.map((label, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 14, fontWeight: 700, color: MU,
                  padding: "5px 12px", border: `1px solid ${SUB}`, borderRadius: 16,
                  transform: `translateY(${badgeOps[i].y}px)`, opacity: badgeOps[i].op,
                }}>
                  {label}
                </div>
              ))}
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 250, top: 1600, width: 480, height: 3,
              backgroundColor: SUB, opacity: 0.3 * (badgeOps[2]?.op ?? 0), borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk9c" />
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
// SCENE 4 — DARK — Layout: center-impact
// "ça MARCHE pour tout" + red backglow + color swatches + warm exit
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("r9dx", fl * 0.012, 0) * 10;
  const wY = noise2D("r9dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("r9dr", fl * 0.008, 0.2) * 0.35;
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

  // "ça" — fade
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "MARCHE" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // "pour tout" — fade
  const t3 = sp(fl, 14, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Red backglow
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — color swatches at f20
  const swatchP = sp(fl, 20, fps, SNAP);
  const swatchOp = interpolate(swatchP, [0, 0.3], [0, 0.8], { extrapolateRight: "clamp" });
  const swatchY = interpolate(swatchP, [0, 1], [20, 0]);

  // 3rd wave — scanning grid at f24
  const gridOp = interpolate(fl, [24, 30], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BD }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          {/* Z0 Ghost + red backglow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="MARCHE" f={fl} s="g9d" fs={350} x={50} y={280} r={-7} c={GHD} fontFamily={inter} />
            {/* Red backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 830 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots + grid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d9d" />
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
          {/* Z2 Blob */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={400} x={-100} y={-50} fill={BDC} rot={-15} f={fl} sd="s9d1" op={0.6} />
          </div>
          {/* Z3 Text — centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "ça" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 740, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              {"\u00E7a"}
            </div>
            {/* "MARCHE" — slam */}
            <div style={{ position: "absolute", left: 180, right: 120, top: 800, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  MARCHE
                </div>
              </ChromaticAberration>
            </div>
            {/* "pour tout" */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 980, textAlign: "center",
              opacity: t3op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: MU,
            }}>
              pour tout
            </div>
            {/* Three color swatches — 3rd wave */}
            <div style={{
              position: "absolute", left: 180, right: 120, top: 1080,
              display: "flex", justifyContent: "center", gap: 16, alignItems: "flex-end",
              transform: `translateY(${swatchY}px)`, opacity: swatchOp,
            }}>
              {/* 60% swatch */}
              <div style={{
                width: 120, height: 60, borderRadius: 6,
                backgroundColor: W, opacity: 0.8,
              }} />
              {/* 30% swatch */}
              <div style={{
                width: 60, height: 45, borderRadius: 5,
                backgroundColor: MU, opacity: 0.7,
              }} />
              {/* 10% swatch */}
              <div style={{
                width: 22, height: 30, borderRadius: 4,
                backgroundColor: RED, opacity: 0.9,
                boxShadow: `0 0 12px ${RED}60`,
              }} />
            </div>
            {/* Lower filler — thin red line */}
            <div style={{
              position: "absolute", left: 200, top: 1600, width: 480, height: 1,
              backgroundColor: RED, opacity: 0.15 * swatchOp,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk9d" />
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

export const PitchReelIter9: React.FC = () => {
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
