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

// ─── Brain Outline SVG ─────────────────────────────────────────────────────
const BrainOutline: React.FC<{ size: number; f: number; shrink: number }> = ({ size, f, shrink }) => {
  const pulse = 1 + Math.sin(f * 0.05) * 0.005;
  const drawP = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `scale(${pulse * shrink})` }}>
      {/* Brain left hemisphere */}
      <path
        d="M200,50 C130,50 70,100 60,170 C50,240 80,300 120,340 C150,370 180,380 200,380"
        fill="none" stroke={TX} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={800} strokeDashoffset={800 * (1 - drawP)}
        opacity={drawP}
      />
      {/* Brain right hemisphere */}
      <path
        d="M200,50 C270,50 330,100 340,170 C350,240 320,300 280,340 C250,370 220,380 200,380"
        fill="none" stroke={TX} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={800} strokeDashoffset={800 * (1 - drawP)}
        opacity={drawP}
      />
      {/* Central fissure */}
      <line x1="200" y1="55" x2="200" y2="375" stroke={TX} strokeWidth="3"
        strokeDasharray="6 4" opacity={drawP * 0.3} />
      {/* Sulci lines left */}
      <path d="M100,150 Q140,160 170,140" fill="none" stroke={TX} strokeWidth="3"
        opacity={drawP * 0.5} strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      <path d="M80,220 Q130,230 160,210" fill="none" stroke={TX} strokeWidth="3"
        opacity={drawP * 0.5} strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      <path d="M110,290 Q150,300 180,280" fill="none" stroke={TX} strokeWidth="3"
        opacity={drawP * 0.4} strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      {/* Sulci lines right */}
      <path d="M300,150 Q260,160 230,140" fill="none" stroke={TX} strokeWidth="3"
        opacity={drawP * 0.5} strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      <path d="M320,220 Q270,230 240,210" fill="none" stroke={TX} strokeWidth="3"
        opacity={drawP * 0.5} strokeDasharray={120} strokeDashoffset={120 * (1 - drawP)} />
      {/* Hippocampus region highlight */}
      <ellipse cx="155" cy="260" rx="35" ry="18" fill={RED} opacity={drawP * 0.12} />
      <ellipse cx="245" cy="260" rx="35" ry="18" fill={RED} opacity={drawP * 0.12} />
    </svg>
  );
};

// ─── Pulsing Rings SVG ─────────────────────────────────────────────────────
const PulsingRings: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const rings = [0, 8, 16];
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      {rings.map((delay, i) => {
        const rP = interpolate(f - delay, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const r = 20 + rP * 160;
        const op = interpolate(rP, [0, 0.2, 0.7, 1], [0, 0.6, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <circle key={i} cx="200" cy="200" r={r}
            fill="none" stroke={RED} strokeWidth="3" opacity={op} />
        );
      })}
      {/* Center dot */}
      <circle cx="200" cy="200" r="8" fill={RED} opacity={0.7 + Math.sin(f * 0.1) * 0.15} />
    </svg>
  );
};

// ─── Volume Brain SVG (with gradient loss) ─────────────────────────────────
const VolumeBrain: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const drawP = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lossP = interpolate(f, [20, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={size} height={size} viewBox="0 0 400 450">
      <defs>
        <linearGradient id="brain-loss-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TX} stopOpacity={0.15} />
          <stop offset={`${60 + lossP * 30}%`} stopColor={RED} stopOpacity={0.08 + lossP * 0.15} />
          <stop offset="100%" stopColor={RED} stopOpacity={lossP * 0.3} />
        </linearGradient>
      </defs>
      {/* Brain mass shape */}
      <path
        d="M200,40 C100,40 30,120 30,220 C30,320 90,400 200,410 C310,400 370,320 370,220 C370,120 300,40 200,40Z"
        fill="url(#brain-loss-grad)"
        stroke={TX} strokeWidth="4" opacity={drawP}
        strokeDasharray={1200} strokeDashoffset={1200 * (1 - drawP)}
      />
      {/* Shrinking inner outline */}
      <path
        d="M200,80 C130,80 70,140 70,220 C70,300 120,360 200,370 C280,360 330,300 330,220 C330,140 270,80 200,80Z"
        fill="none" stroke={RED} strokeWidth="3" opacity={drawP * 0.4}
        strokeDasharray="8 6"
        transform={`scale(${1 - lossP * 0.15}) translate(${lossP * 14},${lossP * 10})`}
      />
      {/* Volume loss arrows */}
      {lossP > 0.3 && (
        <>
          <path d="M120,160 L90,130" stroke={RED} strokeWidth="3" opacity={lossP * 0.5} strokeLinecap="round" />
          <path d="M280,160 L310,130" stroke={RED} strokeWidth="3" opacity={lossP * 0.5} strokeLinecap="round" />
          <path d="M200,380 L200,410" stroke={RED} strokeWidth="3" opacity={lossP * 0.5} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM — Layout: center-stack-offset (text slightly left of center)
// "ton cerveau RÉTRÉCIT littéralement" + brain outline shrinking
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c6ax", fl * 0.012, 0) * 10;
  const wY = noise2D("c6ay", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c6ar", fl * 0.008, 0.2) * 0.35;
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

  // Brain entrance — scale up
  const brainP = sp(fl, 2, fps, ELAS);
  const brainSc = interpolate(brainP, [0, 1], [0.3, 1]);
  const brainOp = interpolate(brainP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  // Brain shrink animation (starts around f25)
  const shrinkP = interpolate(fl, [25, 50], [1, 0.78], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });

  // "ton cerveau" — slide from left
  const t1 = sp(fl, 4, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [-50, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "RÉTRÉCIT" — slam
  const t2 = sp(fl, 9, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "littéralement" — fade, max 8 frames after accent
  const t3 = sp(fl, 15, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — "HIPPOCAMPE" badge at f22
  const badgeP = sp(fl, 22, fps, SNAP);
  const badgeOp = interpolate(badgeP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(badgeP, [0, 1], [15, 0]);

  // 3rd wave — dashed line at f20
  const w3 = sp(fl, 20, fps, SNAP);
  const w3h = interpolate(w3, [0, 1], [0, 250]);
  const w3op = interpolate(w3, [0, 0.3], [0, 0.5], { extrapolateRight: "clamp" });

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BC }}>
      <div style={{ position: "absolute", inset: -120, transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`, filter: `blur(${camB}px)` }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="BRAIN" f={fl} s="g6a" fs={320} x={50} y={300} r={-4} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d6a" />
          </div>
          {/* Z2 Blobs + Brain visual */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={500} x={550} y={-120} fill={BCC} rot={-10} f={fl} sd="s6a1" />
            <Blob d={BA} sz={350} x={-100} y={1350} fill={BCC} rot={18} f={fl} sd="s6a2" />
            {/* Brain outline — RIGHT side */}
            <div style={{
              position: "absolute", left: 560, top: 400,
              transform: `scale(${brainSc})`, opacity: brainOp, transformOrigin: "center center",
            }}>
              <BrainOutline size={450} f={fl} shrink={shrinkP} />
            </div>
          </div>
          {/* Z3 Text — slightly left of center */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 180, top: 500,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 80, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              ton cerveau
            </div>
            <div style={{ position: "absolute", left: 170, top: 600 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 140, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  RÉTRÉCIT
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 185, top: 780, opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              litt&eacute;ralement
            </div>
            {/* Dashed vertical line — 3rd wave */}
            <div style={{
              position: "absolute", left: 155, top: 490,
              width: 0, height: w3h, borderLeft: `2px dashed ${TX}`,
              opacity: w3op,
            }} />
            {/* "HIPPOCAMPE" badge — 3rd wave */}
            <div style={{
              position: "absolute", left: 190, top: 860,
              transform: `translateY(${badgeY}px)`, opacity: badgeOp,
              fontFamily: inter, fontSize: 16, fontWeight: 700, color: RED,
              padding: "5px 14px", border: `1.5px solid ${RED}`, borderRadius: 20,
            }}>
              HIPPOCAMPE
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 200, top: 1600, width: 450, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badgeOp, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk6a" />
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
// SCENE 2 — DARK — Layout: single-word-massive
// Giant "STRESS" with red pulsing glow + "chronique" above
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c6bx", fl * 0.012, 0) * 10;
  const wY = noise2D("c6by", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c6br", fl * 0.008, 0.2) * 0.35;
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

  // "chronique" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "STRESS" — slam
  const t2 = sp(fl, 7, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red pulsing glow behind STRESS
  const glowPulse = t2s < 1.05 ? 0.5 + Math.sin(fl * 0.08) * 0.15 : 0;

  // Pulsing rings entrance
  const ringsP = sp(fl, 10, fps, SNAP);
  const ringsOp = interpolate(ringsP, [0, 0.3], [0, 0.6], { extrapolateRight: "clamp" });

  // 3rd wave — warning icon at f22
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
            <Ghost t="STRESS" f={fl} s="g6b" fs={300} x={20} y={300} r={3} c={GHD} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d6b" />
          </div>
          {/* Z2 Blob + rings */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={600} y={1200} fill={BDC} rot={-18} f={fl} sd="s6b1" op={0.7} />
            {/* Pulsing rings — behind text */}
            <div style={{
              position: "absolute", left: 340, top: 680,
              opacity: ringsOp,
            }}>
              <PulsingRings size={400} f={fl} />
            </div>
            {/* Data dots — 3rd wave */}
            {dotOp > 0 && Array.from({ length: 10 }, (_, i) => {
              const px = 120 + random(`dp6b${i}x`) * 840;
              const py = 300 + random(`dp6b${i}y`) * 1000;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 4, height: 4, borderRadius: "50%",
                backgroundColor: RED, opacity: dotOp * (0.3 + random(`dpo6b${i}`) * 0.5),
                boxShadow: `0 0 6px ${RED}60`,
              }} />;
            })}
          </div>
          {/* Z3 Text — center */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "chronique" — above */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 720, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              chronique
            </div>
            {/* "STRESS" — giant slam */}
            <div style={{ position: "absolute", left: 120, right: 120, top: 780, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 200, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: glowPulse > 0
                    ? `0 0 80px rgba(224,32,32,${glowPulse}), 0 0 160px rgba(224,32,32,${glowPulse * 0.5})`
                    : "none",
                }}>
                  STRESS
                </div>
              </ChromaticAberration>
            </div>
            {/* Warning icon — 3rd wave */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 1020,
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
              position: "absolute", left: 120, right: 120, top: 1600,
              display: "flex", justifyContent: "center", gap: 12, opacity: 0.1,
            }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: W }} />
              ))}
            </div>
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk6b" />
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
// SCENE 3 — CREAM — Layout: right-heavy (text right, visual left)
// "charge MENTALE perd du volume" + abstract brain with volume loss
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c6cx", fl * 0.012, 0) * 10;
  const wY = noise2D("c6cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c6cr", fl * 0.008, 0.2) * 0.35;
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

  // Volume brain entrance — scale up from left
  const vbrainP = sp(fl, 3, fps, ELAS);
  const vbrainSc = interpolate(vbrainP, [0, 1], [0.3, 1]);
  const vbrainOp = interpolate(vbrainP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

  // "charge" — slide from right
  const t1 = sp(fl, 5, fps, SNAP);
  const t1x = interpolate(t1, [0, 1], [50, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "MENTALE" — slam
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });

  // "perd du volume" — fade, max 8f after accent
  const t3 = sp(fl, 16, fps, SNAP);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // 3rd wave — progress bar depleting at f20
  const barP = sp(fl, 20, fps, SNAP);
  const barFill = interpolate(barP, [0, 1], [280, 80]);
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
            <Ghost t="VOLUME" f={fl} s="g6c" fs={350} x={60} y={250} r={-5} c={GHC} fontFamily={inter} />
          </div>
          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d6c" />
          </div>
          {/* Z2 Blobs + Volume Brain */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC2} sz={400} x={-120} y={-80} fill={BCC} rot={-8} f={fl} sd="s6c1" />
            <Blob d={BA} sz={350} x={680} y={1300} fill={BCC} rot={12} f={fl} sd="s6c2" />
            {/* Volume brain — LEFT side */}
            <div style={{
              position: "absolute", left: 30, top: 480,
              transform: `scale(${vbrainSc})`, opacity: vbrainOp, transformOrigin: "center center",
            }}>
              <VolumeBrain size={500} f={fl} />
            </div>
          </div>
          {/* Z3 Text — RIGHT side */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 460, top: 600,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 70, fontWeight: 700, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1.1,
            }}>
              charge
            </div>
            <div style={{ position: "absolute", left: 450, top: 700 }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 120, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1, transformOrigin: "left center",
                  textShadow: t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none",
                }}>
                  MENTALE
                </div>
              </ChromaticAberration>
            </div>
            <div style={{
              position: "absolute", left: 465, top: 850, opacity: t3op,
              fontFamily: inter, fontSize: 45, fontWeight: 400, color: MU,
            }}>
              perd du volume
            </div>
            {/* Progress bar depleting — 3rd wave */}
            <div style={{
              position: "absolute", left: 460, top: 920, opacity: barOp,
            }}>
              <div style={{
                width: 280, height: 6, backgroundColor: SUB, borderRadius: 3, opacity: 0.4,
              }} />
              <div style={{
                position: "absolute", left: 0, top: 0,
                width: barFill, height: 6, backgroundColor: RED, borderRadius: 3,
              }} />
            </div>
            {/* Badge pills — 3rd wave */}
            <div style={{
              position: "absolute", left: 460, top: 950,
              transform: `translateX(${badge3X}px)`, opacity: badge3Op,
              display: "flex", gap: 10,
            }}>
              {["CORTISOL", "STRESS"].map((t, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 13, fontWeight: 700, color: RED,
                  padding: "5px 12px", border: `1px solid ${RED}40`, borderRadius: 16,
                }}>
                  {t}
                </div>
              ))}
            </div>
            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 300, top: 1620, width: 420, height: 3,
              backgroundColor: SUB, opacity: 0.35 * badge3Op, borderRadius: 2,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk6c" />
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
// SCENE 4 — DARK — Layout: center-impact-final
// "ta CHARGE" + red backglow + scanning grid + warm exit
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239, LEN = E - S;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  const wX = noise2D("c6dx", fl * 0.012, 0) * 10;
  const wY = noise2D("c6dy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c6dr", fl * 0.008, 0.2) * 0.35;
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

  // "ta" — fade in
  const t1op = interpolate(fl, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "CHARGE" — slam
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Red backglow expanding
  const glowR = interpolate(fl, [8, 25], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.35 + Math.sin(fl * 0.06) * 0.08 : 0;

  // 3rd wave — scanning grid at f20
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
            <Ghost t="CHARGE" f={fl} s="g6d" fs={450} x={100} y={280} r={-7} c={GHD} fontFamily={inter} />
            {/* Red-amber backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 850 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.3}) 40%, transparent 70%)`,
            }} />
          </div>
          {/* Z1 Dots + grid */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d6d" />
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
            <Blob d={BB} sz={450} x={-120} y={-80} fill={BDC} rot={-15} f={fl} sd="s6d1" op={0.6} />
            {/* Red data points — 3rd wave */}
            {dataOp > 0 && Array.from({ length: 8 }, (_, i) => {
              const px = 150 + random(`dp6d${i}x`) * 780;
              const py = 350 + random(`dp6d${i}y`) * 900;
              return <div key={i} style={{
                position: "absolute", left: px, top: py,
                width: 5, height: 5, borderRadius: "50%",
                backgroundColor: RED, opacity: dataOp * (0.3 + random(`dpo6d${i}`) * 0.5),
                boxShadow: `0 0 8px ${RED}80`,
              }} />;
            })}
          </div>
          {/* Z3 Text — centered */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{
              position: "absolute", left: 120, right: 120, top: 740, textAlign: "center",
              opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              ta
            </div>
            <div style={{ position: "absolute", left: 120, right: 120, top: 800, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op, filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                }}>
                  CHARGE
                </div>
              </ChromaticAberration>
            </div>
            {/* Lower filler — thin red line */}
            <div style={{
              position: "absolute", left: 200, top: 1600, width: 480, height: 1,
              backgroundColor: RED, opacity: 0.15 * dataOp,
            }} />
          </div>
          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c={W} sd="bk6d" />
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

export const PitchReelIter6: React.FC = () => {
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
