import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random, Img, staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { sp } from "../lib/design";

// ─── Font ───────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600", "700", "900"], subsets: ["latin"],
});

// ─── Palette (pitch-reel) ───────────────────────────────────────────────────
const BG_DARK = "#0a0a0a";
const BG_CREAM = "#f2ede6";
const RED = "#e02020";
const TX = "#1a1a1a";
const W = "#ffffff";
const MUTED = "#888888";
const SUBTLE = "#c0bcb6";
const BLOB_ON_CREAM = "#000000";
const BLOB_ON_DARK = "#3a3a3a";
const GHOST_C = "rgba(0,0,0,0.04)";
const GHOST_D = "rgba(255,255,255,0.06)";

// ─── Springs & easings ──────────────────────────────────────────────────────
const CAM = { stiffness: 120, damping: 18, mass: 0.8 };
const SLAM = { stiffness: 400, damping: 22, mass: 0.3 };
const SNAPPY = { stiffness: 200, damping: 18, mass: 0.6 };
const ELASTIC = { stiffness: 300, damping: 8, mass: 0.4 };
const eA = Easing.bezier(0.4, 0, 1, 1);
const eO = Easing.bezier(0.16, 1, 0.3, 1);

// ─── Blob paths — cubic bezier, 8-12 control points, smooth organic ─────────
const B_A = "M230,15 C340,0 460,55 490,160 C520,265 490,380 430,440 C370,500 250,520 150,480 C50,440 -10,340 5,230 C20,120 70,50 150,20 C230,-10 120,30 230,15Z";
const B_B = "M270,25 C390,5 490,100 500,220 C510,340 450,460 340,490 C230,520 110,480 40,390 C-30,300 -10,170 50,90 C110,10 150,45 270,25Z";
const B_C = "M200,10 C310,-15 440,40 480,150 C520,260 500,400 420,470 C340,540 190,530 90,460 C-10,390 -20,260 20,150 C60,40 90,35 200,10Z";

// ─── Organic Blob ───────────────────────────────────────────────────────────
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

// ─── Water Droplet SVG (complex fallback) ───────────────────────────────────
const WaterDrop: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const pulse = 1 + Math.sin(f * 0.08) * 0.015;
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 200 260" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <radialGradient id="wd-body" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#e8f4fd" />
          <stop offset="35%" stopColor="#a8d8f0" />
          <stop offset="70%" stopColor="#5bb5d8" />
          <stop offset="100%" stopColor="#2a7fb5" />
        </radialGradient>
        <radialGradient id="wd-caustic" cx="35%" cy="30%" r="40%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wd-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#87ceeb" stopOpacity="0.2" />
        </linearGradient>
        <filter id="wd-shadow">
          <feGaussianBlur stdDeviation="8" />
          <feComponentTransfer><feFuncA type="linear" slope="0.15" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Shadow */}
      <ellipse cx="100" cy="245" rx="50" ry="10" fill="#2a7fb5" filter="url(#wd-shadow)" />
      {/* Body */}
      <path d="M100,15 C100,15 45,100 45,155 C45,185 55,210 75,225 C85,232 92,237 100,238 C108,237 115,232 125,225 C145,210 155,185 155,155 C155,100 100,15 100,15Z"
        fill="url(#wd-body)" />
      {/* Internal caustic */}
      <ellipse cx="82" cy="140" rx="28" ry="35" fill="url(#wd-caustic)" />
      {/* Rim light */}
      <path d="M100,15 C100,15 45,100 45,155 C45,185 55,210 75,225 C85,232 92,237 100,238 C108,237 115,232 125,225 C145,210 155,185 155,155 C155,100 100,15 100,15Z"
        fill="none" stroke="url(#wd-rim)" strokeWidth="2.5" />
      {/* Specular highlight */}
      <ellipse cx="78" cy="100" rx="14" ry="22" fill="#ffffff" opacity="0.55"
        transform="rotate(-15 78 100)" />
      <ellipse cx="85" cy="85" rx="6" ry="10" fill="#ffffff" opacity="0.3"
        transform="rotate(-20 85 85)" />
      {/* Inner ripple details */}
      <path d="M70,170 Q85,160 100,172 Q115,184 130,170" fill="none" stroke="#ffffff"
        strokeWidth="1" opacity="0.15" />
      <path d="M75,185 Q90,175 105,187 Q120,199 135,185" fill="none" stroke="#ffffff"
        strokeWidth="0.8" opacity="0.1" />
    </svg>
  );
};

// ─── Water Glass SVG (complex fallback) ─────────────────────────────────────
const WaterGlass: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const wobble = Math.sin(f * 0.06) * 1.5;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 120 168" style={{ transform: `rotate(${wobble}deg)` }}>
      <defs>
        <linearGradient id="wg-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="wg-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7ec8e3" stopOpacity="0.5" />
          <stop offset="50%" stopColor="#4fa8c9" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#2a7fb5" stopOpacity="0.7" />
        </linearGradient>
        <filter id="wg-sh">
          <feGaussianBlur stdDeviation="6" />
          <feComponentTransfer><feFuncA type="linear" slope="0.12" /></feComponentTransfer>
        </filter>
      </defs>
      {/* Shadow */}
      <ellipse cx="60" cy="162" rx="35" ry="5" fill="#333" filter="url(#wg-sh)" />
      {/* Glass body */}
      <path d="M25,20 L30,145 C30,152 40,158 60,158 C80,158 90,152 90,145 L95,20Z"
        fill="url(#wg-glass)" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.3" />
      {/* Water fill */}
      <path d="M31,55 L33,145 C33,150 42,155 60,155 C78,155 87,150 87,145 L89,55 Q75,62 60,55 Q45,48 31,55Z"
        fill="url(#wg-water)" />
      {/* Ice cubes */}
      <rect x="40" y="60" width="16" height="14" rx="3" fill="#ffffff" opacity="0.25"
        transform="rotate(8 48 67)" />
      <rect x="62" y="72" width="14" height="12" rx="3" fill="#ffffff" opacity="0.2"
        transform="rotate(-5 69 78)" />
      {/* Rim highlight */}
      <ellipse cx="60" cy="20" rx="35" ry="4" fill="none" stroke="#ffffff"
        strokeWidth="1.5" opacity="0.4" />
      {/* Condensation dots */}
      {[35, 42, 50, 75, 82, 88].map((cx, i) => (
        <circle key={i} cx={cx} cy={90 + i * 8} r={1.2 + random(`cond${i}`) * 0.8}
          fill="#ffffff" opacity={0.15 + random(`co${i}`) * 0.1} />
      ))}
    </svg>
  );
};

// ─── AI Image with fallback ─────────────────────────────────────────────────
const AIImage: React.FC<{
  src: string; fallback: React.ReactNode; size: number;
  style?: React.CSSProperties;
}> = ({ src, fallback, size, style }) => {
  try {
    return <Img src={staticFile(src)} width={size} style={{ objectFit: "contain", ...style }} />;
  } catch {
    return <div style={{ width: size, ...style }}>{fallback}</div>;
  }
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — CREAM HOOK — Layout: left-heavy
// Text left + blobs right + water droplet right
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 0, E = 59;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  // Camera wander
  const wX = noise2D("c1x", fl * 0.012, 0) * 10;
  const wY = noise2D("c1y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c1r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Camera open
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.5, 1]);
  const oX = interpolate(oP, [0, 1], [-120, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [60, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [2.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // Camera exit
  const eP = interpolate(fl, [E - 4, E], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * 500; const eY = eP * -300; const eS = 1 + eP * 0.2; const eBl = eP * 20;
  // Shake on "60%"
  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS;
  const camB = Math.max(oB, eBl);

  // Content opacity
  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpExit = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "L'EAU" — slide from left
  const t1 = sp(fl, 3, fps, SNAPPY);
  const t1x = interpolate(t1, [0, 1], [-80, 0]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "60%" — slam scale
  const t2 = sp(fl, 10, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [2.5, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [12, 4, 0, 0], { extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
  const accentGlow = t2s < 1.05 ? `0 0 80px ${RED}60, 0 0 160px ${RED}30` : "none";

  // "de ton corps" — fade up
  const t3 = sp(fl, 16, fps, SNAPPY);
  const t3y = interpolate(t3, [0, 1], [30, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Water droplet arc entrance
  const drop = sp(fl, 8, fps, ELASTIC);
  const dropX = interpolate(drop, [0, 1], [200, 0]);
  const dropArcY = -0.5 * 180 * Math.sin(drop * Math.PI);
  const dropY = interpolate(drop, [0, 1], [80, 0]) + dropArcY;
  const dropOp = interpolate(drop, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const dropFloat = fl > 18 ? Math.sin((fl - 18) * 0.08) * 8 : 0;

  // ProgressRing 60%
  const ringP = sp(fl, 16, fps, { stiffness: 40, damping: 18, mass: 1.2 });
  const ringAngle = interpolate(ringP, [0, 1], [0, 216]);

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_CREAM }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpExit }}>
          {/* Z0 — Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="EAU" f={fl} s="g1" fs={350} x={-60} y={300} r={-5} c={GHOST_C} fontFamily={inter} />
            <div style={{
              position: "absolute", left: 300, top: 700, width: 500, height: 500,
              background: `radial-gradient(circle, rgba(168,216,240,0.08) 0%, transparent 70%)`,
            }} />
          </div>

          {/* Z1 — Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={12} c={TX} sp={0.3} sd="d1" />
          </div>

          {/* Z2 — Blobs + Water Droplet (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={B_A} sz={550} x={680} y={-150} fill={BLOB_ON_CREAM} rot={15} f={fl} sd="s1ba" />
            <Blob d={B_B} sz={450} x={750} y={1400} fill={BLOB_ON_CREAM} rot={-10} f={fl} sd="s1bb" />

            {/* Water droplet */}
            <div style={{
              position: "absolute", left: 620 + dropX, top: 480 + dropY + dropFloat,
              opacity: dropOp,
            }}>
              <WaterDrop size={350} f={fl} />
            </div>

            {/* ProgressRing 60% at bottom */}
            <svg width={180} height={180} style={{ position: "absolute", left: 700, top: 1200 }}>
              <circle cx={90} cy={90} r={72} fill="none" stroke={SUBTLE} strokeWidth={6} opacity={0.3} />
              {ringAngle > 0.5 && (() => {
                const rad = (ringAngle - 90) * Math.PI / 180;
                const ex = 90 + 72 * Math.cos(rad);
                const ey = 90 + 72 * Math.sin(rad);
                const la = ringAngle > 180 ? 1 : 0;
                return <path d={`M90,18 A72,72,0,${la},1,${ex},${ey}`} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />;
              })()}
              <text x={90} y={96} textAnchor="middle" fontFamily={inter} fontSize={32} fontWeight={900} fill={TX}>
                {Math.round(interpolate(ringP, [0, 1], [0, 60]))}%
              </text>
            </svg>
          </div>

          {/* Z3 — Text (NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* L'EAU */}
            <div style={{
              position: "absolute", left: 180, top: 480,
              transform: `translateX(${t1x}px)`, opacity: t1op,
              fontFamily: inter, fontSize: 130, fontWeight: 900, color: TX,
              letterSpacing: "-0.02em", lineHeight: 1,
            }}>
              L'EAU
            </div>

            {/* 60% — accent slam */}
            <div style={{ position: "absolute", left: 180, top: 640 }}>
              <ChromaticAberration intensity={t2chroma}>
                <div style={{
                  fontFamily: inter, fontSize: 160, fontWeight: 900, color: RED,
                  transform: `scale(${t2s})`, opacity: t2op,
                  filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: accentGlow,
                  transformOrigin: "left center",
                }}>
                  60%
                </div>
              </ChromaticAberration>
            </div>

            {/* de ton corps */}
            <div style={{
              position: "absolute", left: 180, top: 840,
              transform: `translateY(${t3y}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 55, fontWeight: 600, color: MUTED,
              lineHeight: 1.2,
            }}>
              de ton corps
            </div>

            {/* Lower decorative element — thin progress line */}
            <div style={{
              position: "absolute", left: 180, top: 1550, width: 350, height: 3,
              backgroundColor: SUBTLE, opacity: 0.5 * t3op,
              borderRadius: 2,
            }}>
              <div style={{
                width: `${interpolate(ringP, [0, 1], [0, 60])}%`, height: "100%",
                backgroundColor: RED, borderRadius: 2,
              }} />
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={TX} sd="bk1" />
          </div>
        </div>
      </div>

      {/* Effects */}
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={slP} />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
      <EdgeBlur intensity={30} color="rgba(0,0,0,0.3)" />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — DARK PROBLEM — Layout: single-word "JAMAIS"
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 57, E = 119;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  // Camera wander
  const wX = noise2D("c2x", fl * 0.012, 0) * 10;
  const wY = noise2D("c2y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c2r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Camera open — swing from right
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.6, 1]);
  const oX = interpolate(oP, [0, 1], [100, 0], { easing: eO });
  const oY = interpolate(oP, [0, 1], [-80, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-2, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // Camera exit
  const eP = interpolate(fl, [E - S - 4, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * -500; const eY = eP * 300; const eS = 1 + eP * 0.2; const eBl = eP * 20;
  // Shake
  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 7 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS;
  const camB = Math.max(oB, eBl);

  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpExit = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // "tu n'en bois" — fade in
  const t1op = interpolate(fl, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "JAMAIS" — slam scale
  const t2 = sp(fl, 6, fps, SLAM);
  const t2s = interpolate(t2, [0, 1], [3, 1]);
  const t2op = interpolate(t2, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const t2bl = interpolate(t2, [0, 0.1, 0.4, 1], [15, 5, 0, 0], { extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.2, 0.6, 1], [1.2, 0.7, 0, 0], { extrapolateRight: "clamp" });

  // "assez" — fade up
  const t3 = sp(fl, 14, fps, SNAPPY);
  const t3y = interpolate(t3, [0, 1], [30, 0]);
  const t3op = interpolate(t3, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  // Red backglow expansion
  const glowR = interpolate(fl, [6, 18], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 6 ? 0.25 + Math.sin(fl * 0.06) * 0.08 : 0;

  // Expanding rings
  const ringP1 = interpolate(fl, [8, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringP2 = interpolate(fl, [14, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpExit }}>
          {/* Z0 — Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="JAMAIS" f={fl} s="g2" fs={280} x={-40} y={500} r={4} c={GHOST_D} fontFamily={inter} />
            {/* Red glow source */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 850 - glowR,
              width: glowR * 2, height: glowR * 2, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, transparent 70%)`,
            }} />
          </div>

          {/* Z1 — Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={W} sp={0.4} sd="d2" />
            {/* Expanding rings */}
            {[ringP1, ringP2].map((rp, i) => rp > 0 && rp < 1 && (
              <div key={i} style={{
                position: "absolute", left: 540 - rp * 250, top: 900 - rp * 250,
                width: rp * 500, height: rp * 500, borderRadius: "50%",
                border: `1.5px solid rgba(255,255,255,${0.08 * (1 - rp)})`,
              }} />
            ))}
          </div>

          {/* Z2 — Grey blob on dark (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={B_C} sz={500} x={-200} y={400} fill={BLOB_ON_DARK} rot={20} f={fl} sd="s2bc" op={0.7} />
          </div>

          {/* Z3 — Text (NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "tu n'en bois" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 650,
              textAlign: "center", opacity: t1op,
              fontFamily: inter, fontSize: 50, fontWeight: 600, color: MUTED,
            }}>
              tu n'en bois
            </div>

            {/* "JAMAIS" — massive slam */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center" }}>
              <ChromaticAberration intensity={t2chroma}>
                <div style={{
                  fontFamily: inter, fontSize: 180, fontWeight: 900, color: W,
                  transform: `scale(${t2s})`, opacity: t2op,
                  filter: `blur(${t2bl}px)`,
                  letterSpacing: "-0.03em", lineHeight: 1,
                  textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40, 0 0 240px ${RED}20`,
                }}>
                  JAMAIS
                </div>
              </ChromaticAberration>
            </div>

            {/* "assez" */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 980,
              textAlign: "center",
              transform: `translateY(${t3y}px)`, opacity: t3op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MUTED,
            }}>
              assez
            </div>

            {/* Lower filler — subtle line */}
            <div style={{
              position: "absolute", left: 340, top: 1500, width: 400, height: 2,
              backgroundColor: W, opacity: 0.08,
            }} />
          </div>

          {/* Z4 — Bokeh */}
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
// SCENE 3 — CREAM FACT — Layout: dashed-container
// Massive blob left, dashed rect with text, water glass bottom
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 117, E = 179;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  // Camera wander
  const wX = noise2D("c3x", fl * 0.012, 0) * 10;
  const wY = noise2D("c3y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c3r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Camera open — drop from top
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.4, 1]);
  const oX = interpolate(oP, [0, 1], [0, 0]);
  const oY = interpolate(oP, [0, 1], [-100, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // Camera exit
  const eP = interpolate(fl, [E - S - 4, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eX = eP * 400; const eY = eP * 350; const eS = 1 + eP * 0.15; const eBl = eP * 20;
  // Shake
  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = wX + oX + eX + skX;
  const camY = wY + oY + eY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS;
  const camB = Math.max(oB, eBl);

  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOpExit = interpolate(eP, [0, 0.6], [1, 0], { extrapolateRight: "clamp" });

  // Dashed container entrance
  const dashP = sp(fl, 2, fps, SNAPPY);
  const dashScale = interpolate(dashP, [0, 1], [0.9, 1]);
  const dashOp = interpolate(dashP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "le nutriment" — scale in
  const t1 = sp(fl, 4, fps, SNAPPY);
  const t1s = interpolate(t1, [0, 1], [0.5, 1]);
  const t1op = interpolate(t1, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "le plus" — scale in
  const t2 = sp(fl, 7, fps, SNAPPY);
  const t2s = interpolate(t2, [0, 1], [0.5, 1]);
  const t2op = interpolate(t2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  // "NÉGLIGÉ" — color reveal ghost pink → red
  const t3 = sp(fl, 10, fps, { stiffness: 100, damping: 20, mass: 1 });
  const t3s = interpolate(t3, [0, 1], [0.8, 1]);
  const t3op = interpolate(t3, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const t3col = interpolate(fl, [10, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t3r = Math.round(interpolate(t3col, [0, 1], [245, 224]));
  const t3g = Math.round(interpolate(t3col, [0, 1], [200, 32]));
  const t3b = Math.round(interpolate(t3col, [0, 1], [200, 32]));
  const t3chroma = interpolate(t3col, [0, 0.3, 0.7, 1], [0, 0.5, 0.8, 0], { extrapolateRight: "clamp" });

  // Water glass entrance
  const glass = sp(fl, 18, fps, ELASTIC);
  const glassS = interpolate(glass, [0, 1], [0.3, 1]);
  const glassOp = interpolate(glass, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  const glassFloat = fl > 26 ? Math.sin((fl - 26) * 0.06) * 6 : 0;

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_CREAM }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * cOpExit }}>
          {/* Z0 — Ghost */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)` }}>
            <Ghost t="NUTRIMENT" f={fl} s="g3" fs={220} x={100} y={200} r={3} c={GHOST_C} fontFamily={inter} />
          </div>

          {/* Z1 — Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1.5px)" }}>
            <Dots f={fl} n={10} c={TX} sp={0.3} sd="d3" />
          </div>

          {/* Z2 — Blob + Glass (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={B_B} sz={600} x={-250} y={200} fill={BLOB_ON_CREAM} rot={-8} f={fl} sd="s3bb" />

            {/* Water glass */}
            <div style={{
              position: "absolute", left: 100, top: 1250 + glassFloat,
              transform: `scale(${glassS})`, opacity: glassOp,
              transformOrigin: "center bottom",
            }}>
              <WaterGlass size={260} f={fl} />
            </div>
          </div>

          {/* Z3 — Text + Dashed Container (NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* Dashed container */}
            <div style={{
              position: "absolute", left: 200, top: 550, width: 680, height: 500,
              border: `2px dashed ${TX}`, borderRadius: 0,
              transform: `scale(${dashScale})`, opacity: dashOp,
              transformOrigin: "center center",
              display: "flex", flexDirection: "column", justifyContent: "center",
              paddingLeft: 50, paddingRight: 50,
            }}>
              {/* "le nutriment" */}
              <div style={{
                fontFamily: inter, fontSize: 55, fontWeight: 700, color: TX,
                transform: `scale(${t1s})`, opacity: t1op,
                lineHeight: 1.3,
              }}>
                le nutriment
              </div>

              {/* "le plus" */}
              <div style={{
                fontFamily: inter, fontSize: 50, fontWeight: 600, color: MUTED,
                transform: `scale(${t2s})`, opacity: t2op,
                lineHeight: 1.3, marginTop: 10,
              }}>
                le plus
              </div>

              {/* "NÉGLIGÉ" — color reveal */}
              <div style={{ marginTop: 15 }}>
                <ChromaticAberration intensity={t3chroma}>
                  <div style={{
                    fontFamily: inter, fontSize: 110, fontWeight: 900,
                    color: `rgb(${t3r},${t3g},${t3b})`,
                    transform: `scale(${t3s})`, opacity: t3op,
                    letterSpacing: "-0.02em", lineHeight: 1,
                    textShadow: t3col > 0.8 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none",
                  }}>
                    NÉGLIGÉ
                  </div>
                </ChromaticAberration>
              </div>

              {/* Cursor icon bottom-right */}
              <div style={{
                position: "absolute", right: 15, bottom: 15, opacity: dashOp * 0.6,
              }}>
                <svg width={20} height={20} viewBox="0 0 24 24">
                  <path d="M5,3 L19,12 L12,13 L15,21 L12,22 L9,14 L5,17Z" fill={TX} />
                </svg>
              </div>
            </div>

            {/* Lower filler — pill labels */}
            <div style={{
              position: "absolute", left: 200, top: 1550,
              display: "flex", gap: 12, opacity: t2op * 0.5,
            }}>
              {["H2O", "HYDRATATION", "SANTÉ"].map((label, i) => (
                <div key={i} style={{
                  fontFamily: inter, fontSize: 14, fontWeight: 700, color: MUTED,
                  padding: "6px 14px", border: `1px solid ${SUBTLE}`, borderRadius: 20,
                }}>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Z4 — Bokeh */}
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
// SCENE 4 — DARK CTA — Layout: split-two
// Small "c'est" top + massive "ESSENTIEL" bottom + S-curve ribbon
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const S = 177, E = 239;
  if (frame < S || frame > E) return null;
  const fl = frame - S;

  // Camera wander
  const wX = noise2D("c4x", fl * 0.012, 0) * 10;
  const wY = noise2D("c4y", fl * 0.01, 0.5) * 7;
  const wR = noise2D("c4r", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Camera open — zoom from bottom
  const oP = sp(fl, 0, fps, CAM);
  const oS = interpolate(oP, [0, 1], [1.7, 1]);
  const oX = interpolate(oP, [0, 1], [0, 0]);
  const oY = interpolate(oP, [0, 1], [120, 0], { easing: eO });
  const oR = interpolate(oP, [0, 1], [-1.5, 0]);
  const oB = interpolate(oP, [0, 0.4, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  // Camera exit — zoom out
  const eP = interpolate(fl, [E - S - 6, E - S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eA });
  const eS = 1 - eP * 0.3;
  const eBl = eP * 15;
  const eOp = interpolate(eP, [0, 0.7, 1], [1, 0.5, 0], { extrapolateRight: "clamp" });
  // Shake
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 12);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = wX + oX + skX;
  const camY = wY + oY + skY;
  const camR = wR + oR;
  const camZ = wZ * oS * eS;
  const camB = Math.max(oB, eBl);

  const cOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "c'est" fade in
  const t1op = interpolate(fl, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "ESSENTIEL" — split reveal
  const t2 = sp(fl, 8, fps, SNAPPY);
  const t2split = interpolate(t2, [0, 1], [40, 0]);
  const t2op = interpolate(t2, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const t2chroma = interpolate(t2, [0, 0.2, 0.6, 1], [1, 0.8, 0, 0], { extrapolateRight: "clamp" });
  const halfH = 140 * 0.55;

  // Red backglow
  const glowR = interpolate(fl, [8, 22], [0, 350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const glowOp = fl >= 8 ? 0.3 + Math.sin(fl * 0.06) * 0.08 : 0;

  // S-curve ribbon
  const ribOp = interpolate(fl, [0, 6], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // LightLeak + ScanLine
  const llP = interpolate(fl, [0, 6, 20], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slP = interpolate(fl, [0, 4, 15], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) scale(${camZ}) rotate(${camR}deg)`,
        filter: `blur(${camB}px)`,
      }}>
        <div style={{ position: "absolute", inset: 120, opacity: cOp * eOp }}>
          {/* Z0 — Ghost + glow */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.15}px, ${wY * 0.15}px)`, filter: "blur(4px)" }}>
            <Ghost t="BOIS" f={fl} s="g4" fs={400} x={200} y={350} r={-6} c={GHOST_D} fontFamily={inter} />
            {/* Red backglow */}
            <div style={{
              position: "absolute", left: 540 - glowR, top: 820 - glowR * 0.7,
              width: glowR * 2, height: glowR * 1.4, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(224,32,32,${glowOp}) 0%, transparent 70%)`,
            }} />
          </div>

          {/* Z1 — S-curve ribbon + Dots */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.3}px, ${wY * 0.3}px)`, filter: "blur(1px)" }}>
            {/* S-curve ribbon */}
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: ribOp }}>
              <path d="M540,0 C300,400 780,600 540,960 C300,1320 780,1520 540,1920"
                fill="none" stroke={SUBTLE} strokeWidth={80} strokeLinecap="round" />
            </svg>
            <Dots f={fl} n={8} c={W} sp={0.3} sd="d4" />
          </div>

          {/* Z2 — Grey blob (parallax 0.55x) */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * 0.55}px, ${wY * 0.55}px)` }}>
            <Blob d={B_A} sz={450} x={700} y={1300} fill={BLOB_ON_DARK} rot={-15} f={fl} sd="s4ba" op={0.6} />
          </div>

          {/* Z3 — Text (NO parallax) */}
          <div style={{ position: "absolute", inset: 0 }}>
            {/* "c'est" — small connector top */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 600,
              textAlign: "center", opacity: t1op,
              fontFamily: inter, fontSize: 55, fontWeight: 400, color: MUTED,
            }}>
              c'est
            </div>

            {/* "ESSENTIEL" — SplitReveal horizontal */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 740,
              textAlign: "center",
            }}>
              <ChromaticAberration intensity={t2chroma}>
                <div style={{
                  position: "relative", display: "inline-block",
                  height: 140 * 1.2, lineHeight: `${140 * 1.2}px`, overflow: "hidden",
                }}>
                  {/* Top half */}
                  <div style={{
                    position: "absolute", inset: 0,
                    clipPath: `inset(0 0 ${halfH}px 0)`,
                    transform: `translateY(${-t2split}px)`, opacity: t2op,
                  }}>
                    <span style={{
                      fontFamily: inter, fontSize: 140, fontWeight: 900, color: W,
                      letterSpacing: "-0.03em",
                      textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                    }}>ESSENTIEL</span>
                  </div>
                  {/* Bottom half */}
                  <div style={{
                    position: "absolute", inset: 0,
                    clipPath: `inset(${halfH}px 0 0 0)`,
                    transform: `translateY(${t2split}px)`, opacity: t2op,
                  }}>
                    <span style={{
                      fontFamily: inter, fontSize: 140, fontWeight: 900, color: W,
                      letterSpacing: "-0.03em",
                      textShadow: `0 0 80px ${RED}80, 0 0 160px ${RED}40`,
                    }}>ESSENTIEL</span>
                  </div>
                </div>
              </ChromaticAberration>
            </div>

            {/* Lower filler — subtle decorative dots */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: 1500,
              display: "flex", justifyContent: "center", gap: 20, opacity: 0.12,
            }}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%", backgroundColor: W,
                }} />
              ))}
            </div>
          </div>

          {/* Z4 — Bokeh */}
          <div style={{ position: "absolute", inset: 0, transform: `translate(${wX * -0.3}px, ${wY * -0.3}px)`, filter: "blur(3px)" }}>
            <Bokeh f={fl} n={5} c={W} sd="bk4" />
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

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const PitchReelIter1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
      <Scene4 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
