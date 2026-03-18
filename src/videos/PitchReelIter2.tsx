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

// ─── Palette (pitch-reel) ───────────────────────────────────────────────────
const BG_D = "#0a0a0a";
const BG_C = "#f2ede6";
const RED = "#e02020";
const TX = "#1a1a1a";
const W = "#ffffff";
const MU = "#888888";
const SUB = "#c0bcb6";
const B_C_COL = "#000000";
const B_D_COL = "#3a3a3a";
const GH_C = "rgba(0,0,0,0.04)";
const GH_D = "rgba(255,255,255,0.06)";

// ─── Springs ────────────────────────────────────────────────────────────────
const CAM = { stiffness: 120, damping: 18, mass: 0.8 };
const SLAM = { stiffness: 400, damping: 22, mass: 0.3 };
const SNAP = { stiffness: 200, damping: 18, mass: 0.6 };
const ELAS = { stiffness: 300, damping: 8, mass: 0.4 };
const eA = Easing.bezier(0.4, 0, 1, 1);
const eO = Easing.bezier(0.16, 1, 0.3, 1);

// ─── Blob paths ─────────────────────────────────────────────────────────────
const BA = "M230,15 C340,0 460,55 490,160 C520,265 490,380 430,440 C370,500 250,520 150,480 C50,440 -10,340 5,230 C20,120 70,50 150,20 C230,-10 120,30 230,15Z";
const BB = "M270,25 C390,5 490,100 500,220 C510,340 450,460 340,490 C230,520 110,480 40,390 C-30,300 -10,170 50,90 C110,10 150,45 270,25Z";
const BC = "M200,10 C310,-15 440,40 480,150 C520,260 500,400 420,470 C340,540 190,530 90,460 C-10,390 -20,260 20,150 C60,40 90,35 200,10Z";

// ─── Blob component ────────────────────────────────────────────────────────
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

// ─── Cosmic Void SVG (dark sphere w/ star specks) ───────────────────────────
const CosmicVoid: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const pulse = 1 + Math.sin(f * 0.06) * 0.02;
  const shimmer = Math.sin(f * 0.12) * 0.15;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <radialGradient id="cv-body" cx="40%" cy="35%" r="50%">
          <stop offset="0%" stopColor="#1a1a2e" />
          <stop offset="40%" stopColor="#0d0d1a" />
          <stop offset="75%" stopColor="#050510" />
          <stop offset="100%" stopColor="#000005" />
        </radialGradient>
        <radialGradient id="cv-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="70%" stopColor="transparent" />
          <stop offset="85%" stopColor="rgba(100,80,200,0.12)" />
          <stop offset="100%" stopColor="rgba(60,40,150,0.06)" />
        </radialGradient>
        <radialGradient id="cv-rim" cx="60%" cy="30%" r="52%">
          <stop offset="85%" stopColor="transparent" />
          <stop offset="95%" stopColor="rgba(180,160,255,0.2)" />
          <stop offset="100%" stopColor="rgba(120,100,200,0.05)" />
        </radialGradient>
        <filter id="cv-blur">
          <feGaussianBlur stdDeviation="12" />
          <feComponentTransfer><feFuncA type="linear" slope="0.1" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Outer glow */}
      <circle cx="200" cy="200" r="185" fill="url(#cv-glow)" />
      {/* Shadow */}
      <ellipse cx="200" cy="380" rx="120" ry="15" fill="#000" filter="url(#cv-blur)" />
      {/* Main sphere */}
      <circle cx="200" cy="200" r="160" fill="url(#cv-body)" />
      {/* Rim light */}
      <circle cx="200" cy="200" r="160" fill="url(#cv-rim)" />
      {/* Star specks */}
      {Array.from({ length: 25 }, (_, i) => {
        const angle = random(`star${i}`) * Math.PI * 2;
        const dist = 40 + random(`stard${i}`) * 110;
        const sx = 200 + Math.cos(angle + f * 0.002 * (i % 3 === 0 ? 1 : -1)) * dist;
        const sy = 200 + Math.sin(angle + f * 0.002 * (i % 3 === 0 ? 1 : -1)) * dist;
        const starOp = 0.3 + random(`staro${i}`) * 0.5 + Math.sin(f * 0.15 + i) * 0.15;
        const starSz = 0.8 + random(`stars${i}`) * 1.8;
        return <circle key={i} cx={sx} cy={sy} r={starSz} fill="#ffffff" opacity={Math.max(0, starOp + shimmer * (i % 2))} />;
      })}
      {/* Specular highlight */}
      <ellipse cx="165" cy="155" rx="30" ry="40" fill="#ffffff" opacity="0.06" transform="rotate(-20 165 155)" />
    </svg>
  );
};

// ─── Starburst SVG (radial light rays) ──────────────────────────────────────
const Starburst: React.FC<{ size: number; f: number; color?: string }> = ({ size, f, color = "#ffffff" }) => {
  const rot = f * 0.15;
  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{
      position: "absolute", left: (1080 - size) / 2, top: (1920 - size) / 2,
      transform: `rotate(${rot}deg)`, opacity: 0.06 + Math.sin(f * 0.08) * 0.02,
    }}>
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const x2 = 300 + Math.cos(angle) * 290;
        const y2 = 300 + Math.sin(angle) * 290;
        return <line key={i} x1="300" y1="300" x2={x2} y2={y2}
          stroke={color} strokeWidth={1.5 + (i % 3) * 0.5} opacity={0.3 + (i % 2) * 0.2} />;
      })}
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM HOOK — Layout: center-stack
// "le noir ABSOLU n'existe pas" + cosmic void sphere
// Blobs: top-left + bottom-left
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  // Camera
  const wX = noise2D("c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.5, 1]);
  const oX = interpolate(oP, [0, 1], [80, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * -500; const eY = eP * -300; const eBl = eP * 20;
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.2);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "le noir" — CharStagger from bottom
  const t1 = sp(fl, 3, fps, SNAP);
  const t1y = interpolate(t1, [0, 1], [50, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "ABSOLU" — slam scale
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const acGlow = t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none";

  // "n'existe pas" — fade up
  const t3 = sp(fl, 14, fps, SNAP);
  const t3y = interpolate(t3, [0, 1], [25, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Cosmic void entrance
  const cv = sp(fl, 5, fps, ELAS);
  const cvS = interpolate(cv, [0, 1], [0.4, 1]);
  const cvOp = interpolate(cv, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const cvFloat = fl > 15 ? Math.sin((fl - 15) * 0.07) * 8 : 0;

  // Secondary beat at f25 — micro pulse on ABSOLU
  const pulseT = fl >= 25 && fl <= 33 ? 1 + Math.sin((fl - 25) * 0.8) * 0.03 : 1;

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_C }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="NOIR" f={fl} s="g1" fs={380} x={100} y={250} r={-4} c={GH_C} fontFamily={inter} />
          </div>

          {/* Z1 Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d1" />
          </div>

          {/* Z2 Blobs + Cosmic Void */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={500} x={-200} y={-100} fill={B_C_COL} rot={10} f={fl} sd="s1a" />
            <Blob d={BB} sz={400} x={-150} y={1400} fill={B_C_COL} rot={-12} f={fl} sd="s1b" />
            <div style={{
              position: "absolute", left: 560, top: 400 + cvFloat,
              transform: `scale(${cvS})`, opacity: cvOp,
              transformOrigin: "center center",
            }}>
              <CosmicVoid size={450} f={fl} />
            </div>
          </div>

          {/* Z3 Text (center-stack, NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "le noir" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 550,
              textAlign: "center",
              transform: `translateY(${t1y}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 120, fontWeight: 900, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1,
            }}>
              le noir
            </div>

            {/* "ABSOLU" — slam */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 150, fontWeight: 900, color: RED,
                  transform: `scale(${t2s * pulseT})`, opacity: t2op,
                  filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: acGlow,
                }}>
                  ABSOLU
                </div>
              </ChromaticAberration>
            </div>

            {/* "n'existe pas" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 890,
              textAlign: "center",
              transform: `translateY(${t3y}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 600, color: MU,
            }}>
              n'existe pas
            </div>

            {/* Lower filler — dots separator */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1550,
              display: "flex", justifyContent: "center", gap: 16, opacity: t3op * 0.5,
            }}>
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", backgroundColor: TX, opacity: 0.3,
                }} />
              ))}
            </div>
          </div>

          {/* Z4 Bokeh */}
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
// SCENE 2 — DARK — Layout: reveal-cascade
// "l'espace RAYONNE toujours" — words at different positions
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
  const oX = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [70, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * 400; const eY = eP * 300; const eBl = eP * 20;
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 7 * skD : 0;
  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.2);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "l'espace" — TextScramble (manual implementation)
  const scrP = interpolate(fl, [3, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scrText = "l'espace";
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const scrResult = scrText.split("").map((ch, i) => {
    if (ch === " " || ch === "'") return ch;
    const cp = interpolate(scrP, [i / scrText.length, Math.min((i + 3) / scrText.length, 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    if (cp >= 1) return ch;
    return charset[Math.floor(random(`scr${i}${Math.floor(fl)}`) * charset.length)];
  }).join("");
  const scrOp = interpolate(fl, [3, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "RAYONNE" — slam scale
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.7, 0, 0], { extrapolateRight: "clamp" });

  // "toujours" — fade from right
  const t3 = sp(fl, 16, fps, SNAP);
  const t3x = interpolate(t3, [0, 1], [40, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Red-orange backglow
  const glowR = interpolate(fl, [8, 20], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.25 + Math.sin(fl * 0.06) * 0.08 : 0;

  // Expanding rings
  const ring1 = interpolate(fl, [10, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring2 = interpolate(fl, [16, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring3 = interpolate(fl, [22, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Secondary beat at f25: ring flash
  const flashOp = fl >= 24 && fl <= 28 ? interpolate(fl, [24, 26, 28], [0, 0.15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_D }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="RAYONNE" f={fl} s="g2" fs={250} x={-30} y={400} r={5} c={GH_D} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 800 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,120,32,${glowOp}) 0%, rgba(224,32,32,${glowOp * 0.5}) 50%, transparent 70%)`,
            }} />
          </div>

          {/* Z1 Dots + rings */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d2" />
            {[ring1, ring2, ring3].map((rp, i) => rp > 0 && rp < 1 && (
              <div key={i} style={{
                position: "absolute", left: 540 - rp * 280, top: 850 - rp * 280,
                width: rp * 560, height: rp * 560, borderRadius: "50%",
                border: `1.5px solid rgba(255,200,100,${0.1 * (1 - rp)})`,
              }} />
            ))}
            {/* Flash beat */}
            {flashOp > 0 && <div style={{
              position: "absolute", left: 340, top: 650, width: 400, height: 400, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(255,200,100,${flashOp}) 0%, transparent 60%)`,
            }} />}
          </div>

          {/* Z2 Blob */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BC} sz={500} x={650} y={1300} fill={B_D_COL} rot={-18} f={fl} sd="s2c" op={0.7} />
          </div>

          {/* Z3 Text — reveal-cascade (words at different positions) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "l'espace" — scramble, top-right area */}
            <div style={{
              position: "absolute", right: 120, top: 600,
              fontFamily: inter, fontSize: 55, fontWeight: 600, color: MU,
              letterSpacing: "-0.02em", opacity: scrOp,
            }}>
              {scrResult}
            </div>

            {/* "RAYONNE" — center, massive slam */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 170, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op,
                  filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px rgba(224,120,32,0.6), 0 0 160px rgba(224,32,32,0.3)`,
                }}>
                  RAYONNE
                </div>
              </ChromaticAberration>
            </div>

            {/* "toujours" — bottom-left, fade from right */}
            <div style={{
              position: "absolute", left: 180, top: 960,
              transform: `translateX(${t3x}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              toujours
            </div>

            {/* Lower filler */}
            <div style={{
              position: "absolute", left: 340, top: 1500, width: 400, height: 2,
              backgroundColor: W, opacity: 0.08,
            }} />
          </div>

          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk2" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color="#e07820" />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.65} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — CREAM — Layout: single-word massive
// "TOUT émet" — one huge word fills the frame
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
  const oS = interpolate(oP, [0, 1], [1.8, 1]);
  const oX = interpolate(oP, [0, 1], [0, 0]);
  const oY = interpolate(oP, [0, 1], [100, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-3, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 4, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * -400; const eY = eP * -350; const eBl = eP * 20;
  const IMP = 6;
  const skD = Math.max(0, 1 - (fl - IMP) / 10);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 12 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 8 * skD : 0;
  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * (1 + eP * 0.15);
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpE = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "TOUT" — slam 4→1 MASSIVE
  const t1 = sp(fl, 3, fps, SLAM);
  const t1s = interpolate(t1, [0, 1], [4, 1]);
  const t1op = interpolate(t1, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const t1bl = interpolate(t1, [0, 0.08, 0.3, 1], [15, 6, 0, 0], { extrapolateRight: "clamp" });
  const t1ch = interpolate(t1, [0, 0.15, 0.5, 1], [1.5, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // "émet" — delayed fade
  const t2 = sp(fl, 15, fps, SNAP);
  const t2op = interpolate(t2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const t2y = interpolate(t2, [0, 1], [20, 0]);

  // Light rays emanating from center
  const rayOp = interpolate(fl, [6, 14], [0, 0.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rayRot = fl * 0.1;

  // Secondary beat — light pulse at f22
  const lightPulse = fl >= 20 && fl <= 30 ? interpolate(fl, [20, 24, 30], [0, 0.12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_C }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpE }}>
          {/* Z0 Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="TOUT" f={fl} s="g3" fs={450} x={-20} y={300} r={2} c={GH_C} fontFamily={inter} />
          </div>

          {/* Z1 Dots + light rays */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d3" />
            {/* Diagonal light rays */}
            {rayOp > 0 && (
              <svg width={1200} height={2100} style={{
                position: "absolute", left: -60, top: -90,
                transform: `rotate(${rayRot}deg)`, opacity: rayOp,
                transformOrigin: "540px 850px",
              }}>
                {Array.from({ length: 8 }, (_, i) => {
                  const ang = (i / 8) * Math.PI * 2;
                  const x2 = 540 + Math.cos(ang) * 900;
                  const y2 = 850 + Math.sin(ang) * 900;
                  return <line key={i} x1="540" y1="850" x2={x2} y2={y2}
                    stroke={TX} strokeWidth={2 + (i % 3)} opacity={0.15 + (i % 2) * 0.1} />;
                })}
              </svg>
            )}
            {/* Light pulse */}
            {lightPulse > 0 && <div style={{
              position: "absolute", left: 240, top: 550, width: 600, height: 600, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${lightPulse}) 0%, transparent 60%)`,
            }} />}
          </div>

          {/* Z2 Blobs */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BB} sz={550} x={650} y={-150} fill={B_C_COL} rot={22} f={fl} sd="s3a" />
            <Blob d={BA} sz={350} x={-120} y={1350} fill={B_C_COL} rot={-8} f={fl} sd="s3b" />
          </div>

          {/* Z3 Text — single massive word */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "TOUT" — massive */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center" }}>
              <ChromaticAberration intensity={t1ch}>
                <div style={{
                  fontFamily: inter, fontSize: 250, fontWeight: 900, color: RED,
                  transform: `scale(${t1s})`, opacity: t1op,
                  filter: `blur(${t1bl}px)`,
                  letterSpacing: "-0.04em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}60, 0 0 160px ${RED}30`,
                }}>
                  TOUT
                </div>
              </ChromaticAberration>
            </div>

            {/* "émet" — below, smaller */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 970,
              textAlign: "center",
              transform: `translateY(${t2y}px)`, opacity: t2op,
              fontFamily: inter, fontSize: 65, fontWeight: 600, color: MU,
            }}>
              émet
            </div>

            {/* Lower filler — thin line */}
            <div style={{
              position: "absolute", left: 280, top: 1550, width: 520, height: 3,
              backgroundColor: SUB, opacity: 0.4 * t2op, borderRadius: 2,
            }} />
          </div>

          {/* Z4 Bokeh */}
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
// SCENE 4 — DARK CTA — Layout: center-stack dark
// "de la LUMIÈRE" — with starburst + warm glow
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
  const oS = interpolate(oP, [0, 1], [1.7, 1]);
  const oX = interpolate(oP, [0, 1], [0, 0]);
  const oY = interpolate(oP, [0, 1], [-90, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(fl, [LEN - 6, LEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eS2 = 1 - eP * 0.3;
  const eBl = eP * 15;
  const eOp2 = interpolate(eP, [0, 0.7, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  const IMP = 10;
  const skD = Math.max(0, 1 - (fl - IMP) / 12);
  const skX = fl >= IMP ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMP ? Math.cos(fl * 5.5) * 6 * skD : 0;
  const camX = wX + oX + skX;
  const camY = wY + oY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS2;
  const camB = Math.max(oB, eBl);
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "de la" — fade in
  const t1op = interpolate(fl, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "LUMIÈRE" — slam scale (NOT SplitReveal — learned from iter1)
  const t2 = sp(fl, 8, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2ch = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.8, 0, 0], { extrapolateRight: "clamp" });

  // Warm amber backglow
  const glowR = interpolate(fl, [8, 24], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.3 + Math.sin(fl * 0.06) * 0.1 : 0;

  // Starburst entrance
  const starOp = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Secondary beat — warm flash at f22
  const warmFlash = fl >= 20 && fl <= 28 ? interpolate(fl, [20, 23, 28], [0, 0.15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_D }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp2 }}>
          {/* Z0 Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="LUMIÈRE" f={fl} s="g4" fs={300} x={50} y={350} r={-3} c={GH_D} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 540 - glowR, top: 800 - glowR * 0.6,
              width: glowR * 2, height: glowR * 1.2, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(255,180,60,${glowOp}) 0%, rgba(224,120,32,${glowOp * 0.5}) 40%, transparent 70%)`,
            }} />
          </div>

          {/* Z1 Starburst + Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            {starOp > 0 && <div style={{ opacity: starOp }}>
              <Starburst size={700} f={fl} color="#ffcc66" />
            </div>}
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d4" />
            {/* Warm flash */}
            {warmFlash > 0 && <div style={{
              position: "absolute", left: 240, top: 560, width: 600, height: 600, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(255,200,80,${warmFlash}) 0%, transparent 50%)`,
            }} />}
          </div>

          {/* Z2 Blob */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={BA} sz={450} x={-180} y={-80} fill={B_D_COL} rot={15} f={fl} sd="s4a" op={0.6} />
          </div>

          {/* Z3 Text (center-stack dark, NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "de la" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 650,
              textAlign: "center", opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 400, color: MU,
            }}>
              de la
            </div>

            {/* "LUMIÈRE" — slam (reliable, no SplitReveal) */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center" }}>
              <ChromaticAberration intensity={t2ch}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op,
                  filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px rgba(255,180,60,0.7), 0 0 160px rgba(224,120,32,0.4), 0 0 240px rgba(224,32,32,0.2)`,
                }}>
                  LUMIÈRE
                </div>
              </ChromaticAberration>
            </div>

            {/* Lower filler — warm dots */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1500,
              display: "flex", justifyContent: "center", gap: 20, opacity: 0.15,
            }}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  backgroundColor: i % 2 === 0 ? "#ffcc66" : W,
                }} />
              ))}
            </div>
          </div>

          {/* Z4 Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={6} c="#ffcc66" sd="bk4" />
          </div>
        </div>
      </div>
      <LightLeak progress={llP} color="#ffaa33" />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.03} />
      <Vignette i={0.7} />
      <EdgeBlur intensity={35} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const PitchReelIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_D }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
