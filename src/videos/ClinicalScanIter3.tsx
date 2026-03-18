/**
 * ClinicalScanIter3 — "La gravité n'est pas une force"
 * Clinical-scan template, iteration 3 — gravity/spacetime theme
 * ACCUMULATED FIXES from iter1+iter2:
 * - contentOp starts 0.6, grid independent, ghost 0.10
 * - CharStagger replaces SplitReveal for concept labels (SplitReveal invisible 2x)
 * - Hero SVG massive + detailed (not abstract dots)
 * - Lower-third filler every scene
 * - Hero-text gap ≤150px
 * - Animated elements ≥20px
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, Typewriter, TextScramble, sp, SPRINGS,
} from "../lib/toolkit";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const interIt = loadInter("italic", {
  weights: ["400", "600", "700", "900"], subsets: ["latin"],
}).fontFamily;
const { fontFamily: playfairIt } = loadPlayfair("italic", {
  weights: ["400"], subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#d8ece6";
const ACCENT = "#2ee8a5";
const ACCENT_BRIGHT = "#00f5a0";
const TX = "#1a2a2a";
const HIGHLIGHT = "#1a1a4e";
const W = 1080;
const H = 1920;
const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,
  wZ: 1 + Math.sin(frame * 0.05) * 0.002,
});

// ─── GRID (independent of contentOp) ────────────────────────────────────────
const GridOverlay: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#96b4aa" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#96b4aa" />
      )),
    )}
  </svg>
);

// ─── FLOWING CURVES ─────────────────────────────────────────────────────────
const FlowingCurves: React.FC<{ frame: number }> = ({ frame }) => {
  const offset = frame * 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const baseX = 180 + i * 320;
        const d = `M${baseX},0 C${baseX + Math.sin(i * 3) * 200},480 ${baseX - Math.sin(i * 3 + 1) * 180},960 ${baseX + Math.sin(i * 3 + 2) * 200},1920`;
        return <path key={i} d={d} fill="none" stroke={ACCENT} strokeWidth={2} opacity={0.35}
          strokeDasharray="800 400" strokeDashoffset={-offset + i * 220} />;
      })}
    </svg>
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ corner: "top-left" | "bottom-right" | "top-right" }> = ({ corner }) => {
  const pos: React.CSSProperties = corner === "top-left"
    ? { left: 60, top: 60 } : corner === "top-right"
    ? { right: 60, top: 60 } : { right: 60, bottom: 120 };
  return (
    <div style={{ position: "absolute", ...pos }}>
      <svg width={120} height={40} viewBox="0 0 120 40">
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={i * 4} y={0} width={i % 3 === 0 ? 3 : 1.5} height={35}
            fill="#2a2a2a" opacity={0.7} />
        ))}
      </svg>
    </div>
  );
};

// ─── DASHED CIRCLE ──────────────────────────────────────────────────────────
const DashedCircle: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const circ = 2 * Math.PI * r;
  const drawP = interpolate(frame, [delay, delay + 24], [circ, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20}
      style={{ position: "absolute", left: cx - r - 10, top: cy - r - 10, pointerEvents: "none" }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none"
        stroke={HIGHLIGHT} strokeWidth={3} strokeDasharray="12 8" strokeDashoffset={drawP} />
    </svg>
  );
};

// ─── MINT GLOW ──────────────────────────────────────────────────────────────
const MintGlow: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const showP = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pulse = 1 + Math.sin(frame * 0.13) * 0.03;
  return (
    <div style={{
      position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
      borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT_BRIGHT} 0%, transparent 70%)`,
      opacity: showP * (0.7 + Math.sin(frame * 0.13) * 0.15),
      transform: `scale(${showP * pulse})`,
      pointerEvents: "none", mixBlendMode: "screen",
    }} />
  );
};

// ─── DASHED ARC ─────────────────────────────────────────────────────────────
const DashedArc: React.FC<{ cx: number; cy: number; r: number; frame: number; delay: number }> = ({
  cx, cy, r, frame, delay,
}) => {
  const rot = frame * 0.5;
  const drawP = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40}
      style={{
        position: "absolute", left: cx - r - 20, top: cy - r - 20,
        transform: `rotate(${rot}deg)`, transformOrigin: "center", pointerEvents: "none",
      }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none"
        stroke={HIGHLIGHT} strokeWidth={2.5} strokeDasharray="16 12" opacity={drawP * 0.8} />
    </svg>
  );
};

// ─── WARPED SPACETIME GRID HERO (700px) ─────────────────────────────────────
const WarpedGridHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  // Create a warped grid showing spacetime curvature
  const gridLines = 12;
  const spacing = size / gridLines;
  const warpCenterX = size * 0.45;
  const warpCenterY = size * 0.5;
  const warpStrength = 40 + Math.sin(frame * 0.03) * 8;

  const warpPoint = (px: number, py: number) => {
    const dx = px - warpCenterX;
    const dy = py - warpCenterY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = size * 0.5;
    if (dist > maxDist) return { x: px, y: py };
    const factor = 1 - Math.pow(1 - dist / maxDist, 2);
    const pull = warpStrength * (1 - factor);
    return {
      x: px + (dx / (dist || 1)) * pull * -0.3,
      y: py + (dy / (dist || 1)) * pull * -0.3 + pull * 0.5,
    };
  };

  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size,
    }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="warpGlow" cx="45%" cy="50%" r="30%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.12" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="massGrad" cx="40%" cy="40%">
            <stop offset="0%" stopColor="#b0b0b0" />
            <stop offset="50%" stopColor="#808080" />
            <stop offset="100%" stopColor="#505050" />
          </radialGradient>
          <filter id="massShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor="rgba(0,0,0,0.15)" />
          </filter>
        </defs>
        {/* Background glow at warp center */}
        <circle cx={warpCenterX} cy={warpCenterY} r={size * 0.3} fill="url(#warpGlow)" />
        {/* Horizontal warped lines */}
        {Array.from({ length: gridLines + 1 }, (_, i) => {
          const baseY = i * spacing;
          const points = Array.from({ length: 30 }, (_, j) => {
            const px = (j / 29) * size;
            const wp = warpPoint(px, baseY);
            return `${wp.x},${wp.y}`;
          });
          return <polyline key={`h${i}`} points={points.join(" ")} fill="none"
            stroke="#808080" strokeWidth={1.5} opacity={0.25} />;
        })}
        {/* Vertical warped lines */}
        {Array.from({ length: gridLines + 1 }, (_, i) => {
          const baseX = i * spacing;
          const points = Array.from({ length: 30 }, (_, j) => {
            const py = (j / 29) * size;
            const wp = warpPoint(baseX, py);
            return `${wp.x},${wp.y}`;
          });
          return <polyline key={`v${i}`} points={points.join(" ")} fill="none"
            stroke="#808080" strokeWidth={1.5} opacity={0.25} />;
        })}
        {/* Mass sphere at center */}
        <circle cx={warpCenterX} cy={warpCenterY} r={55}
          fill="url(#massGrad)" filter="url(#massShadow)" />
        <circle cx={warpCenterX - 12} cy={warpCenterY - 15} r={20}
          fill="rgba(255,255,255,0.12)" />
        {/* Orbiting test particle */}
        {(() => {
          const orbitR = 110 + Math.sin(frame * 0.02) * 15;
          const angle = frame * 0.04;
          const ox = warpCenterX + orbitR * Math.cos(angle);
          const oy = warpCenterY + orbitR * Math.sin(angle) * 0.6;
          return (
            <g>
              {/* Trail */}
              {Array.from({ length: 6 }, (_, i) => {
                const ta = angle - (i + 1) * 0.12;
                const tx = warpCenterX + orbitR * Math.cos(ta);
                const ty = warpCenterY + orbitR * Math.sin(ta) * 0.6;
                return <circle key={`ot${i}`} cx={tx} cy={ty}
                  r={6 - i} fill={ACCENT} opacity={0.3 - i * 0.045} />;
              })}
              <circle cx={ox} cy={oy} r={8} fill={ACCENT} opacity={0.7} />
            </g>
          );
        })()}
        {/* Gravity field lines */}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const innerR = 70;
          const outerR = 180;
          return <line key={`gl${i}`}
            x1={warpCenterX + innerR * Math.cos(a)}
            y1={warpCenterY + innerR * Math.sin(a)}
            x2={warpCenterX + outerR * Math.cos(a)}
            y2={warpCenterY + outerR * Math.sin(a)}
            stroke={ACCENT} strokeWidth={1} opacity={0.15} strokeDasharray="4 8" />;
        })}
      </svg>
    </div>
  );
};

// ─── PLANETARY MASS HERO (800px background) ─────────────────────────────────
const PlanetaryMassHero: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.03) * 4;
  const rot = frame * 0.15;
  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size, opacity: 0.25,
    }}>
      <svg width={size} height={size} viewBox="0 0 800 800">
        <defs>
          <radialGradient id="planetGrad" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#c8c8c8" />
            <stop offset="50%" stopColor="#909090" />
            <stop offset="100%" stopColor="#505050" />
          </radialGradient>
          <filter id="planetShadow">
            <feDropShadow dx="0" dy="12" stdDeviation="25" floodColor="rgba(0,0,0,0.15)" />
          </filter>
        </defs>
        {/* Planet */}
        <circle cx={400} cy={400} r={300} fill="url(#planetGrad)" filter="url(#planetShadow)" />
        {/* Surface details */}
        <circle cx={320} cy={340} r={50} fill="rgba(0,0,0,0.05)" />
        <circle cx={460} cy={420} r={35} fill="rgba(0,0,0,0.04)" />
        <circle cx={350} cy={500} r={25} fill="rgba(0,0,0,0.03)" />
        {/* Equatorial ring */}
        <ellipse cx={400} cy={400} rx={340} ry={60} fill="none"
          stroke="#808080" strokeWidth={2} opacity={0.2}
          transform={`rotate(${15 + rot * 0.1} 400 400)`} />
        {/* Highlight */}
        <circle cx={340} cy={320} r={80} fill="rgba(255,255,255,0.08)" />
        {/* Gravity well lines radiating outward */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2 + rot * 0.002;
          return <line key={i}
            x1={400 + 310 * Math.cos(a)} y1={400 + 310 * Math.sin(a)}
            x2={400 + 400 * Math.cos(a)} y2={400 + 400 * Math.sin(a)}
            stroke="#808080" strokeWidth={1} opacity={0.15} />;
        })}
      </svg>
    </div>
  );
};

// ─── EINSTEIN SILHOUETTE (600px) ────────────────────────────────────────────
const EinsteinSilhouette: React.FC<{ frame: number; x: number; y: number; size: number }> = ({
  frame, x, y, size,
}) => {
  const breathe = Math.sin(frame * 0.04) * 3;
  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2 + breathe,
      width: size, height: size,
    }}>
      <svg width={size} height={size} viewBox="0 0 600 600">
        <defs>
          <radialGradient id="eGrad" cx="45%" cy="35%">
            <stop offset="0%" stopColor="#b0b0b0" />
            <stop offset="60%" stopColor="#808080" />
            <stop offset="100%" stopColor="#585858" />
          </radialGradient>
          <filter id="eShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="18" floodColor="rgba(0,0,0,0.12)" />
          </filter>
          <radialGradient id="eHalo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={ACCENT_BRIGHT} stopOpacity="0.06" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <circle cx={300} cy={320} r={260} fill="url(#eHalo)" />
        {/* Head silhouette — stylized bust */}
        <path
          d="M300 100 C350 100, 400 130, 420 180 C440 230, 430 270, 420 300 C415 320, 420 340, 410 370 C400 400, 380 420, 360 440 L340 460 C330 470, 310 480, 300 480 C290 480, 270 470, 260 460 L240 440 C220 420, 200 400, 190 370 C180 340, 185 320, 180 300 C170 270, 160 230, 180 180 C200 130, 250 100, 300 100Z"
          fill="url(#eGrad)" filter="url(#eShadow)" />
        {/* Hair — wild Einstein hair */}
        <path
          d="M180 180 C160 150, 170 110, 200 90 C220 75, 250 70, 280 75 C290 72, 310 72, 320 75 C350 70, 380 75, 400 90 C430 110, 440 150, 420 180"
          fill="#707070" opacity={0.8} />
        <path
          d="M175 170 C155 140, 145 110, 165 80 C170 72, 190 60, 210 65"
          fill="none" stroke="#606060" strokeWidth={3} opacity={0.5} />
        <path
          d="M425 170 C445 140, 455 110, 435 80 C430 72, 410 60, 390 65"
          fill="none" stroke="#606060" strokeWidth={3} opacity={0.5} />
        {/* Eyes suggestion */}
        <ellipse cx={270} cy={230} rx={18} ry={12} fill="rgba(0,0,0,0.15)" />
        <ellipse cx={330} cy={230} rx={18} ry={12} fill="rgba(0,0,0,0.15)" />
        {/* Nose */}
        <path d="M298 250 L290 290 L310 290" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={2} />
        {/* Mustache */}
        <path
          d="M260 310 C270 300, 290 295, 300 298 C310 295, 330 300, 340 310"
          fill="#606060" opacity={0.5} />
        {/* Shoulders */}
        <path
          d="M240 440 C200 460, 140 500, 120 560 L120 600 L480 600 L480 560 C460 500, 400 460, 360 440"
          fill="url(#eGrad)" opacity={0.7} />
        {/* Highlight */}
        <circle cx={280} cy={160} r={40} fill="rgba(255,255,255,0.1)" />
        {/* E=mc² floating near */}
        <text x={440} y={200} fontSize={28} fontFamily={interIt} fontWeight={700}
          fill={ACCENT} opacity={0.3 + Math.sin(frame * 0.06) * 0.1}
          style={{ fontStyle: "italic" }}>E=mc²</text>
      </svg>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK: "courbure" — hero-right-crop
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0;
  const END = 48;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i3c1");
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-35, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eB = eP * 12;
  const eY = eP * 250;

  const IMPACT = 5;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 6 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 4 * skD : 0;

  const camX = cam.wX + openX + skX;
  const camY = cam.wY + eY + skY;
  const camZ = cam.wZ * openScale;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const accentP = sp(fl, 3, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.8, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="FORCE" f={fl} s="i3g1" fs={380} x={-30} y={300} r={-5} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={14} c="rgba(46,232,165,0.08)" sd="i3d1" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <WarpedGridHero frame={fl} x={750} y={650} size={700} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 180, top: 750, right: 80 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: interIt, fontSize: 100, fontWeight: 900, fontStyle: "italic", color: TX,
                  textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25`,
                }}>courbure</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", left: 180, top: 880 }}>
            <Typewriter text="pas une force." delay={10} speed={1.5}
              fontSize={28} fontWeight={400} fontFamily={interIt} color={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, right: 180, top: 1500, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="top-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i3b1" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — DETAIL: "espace-temps" — hero-center-bg, text-overlay
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 46;
  const END = 98;
  if (frame < START - 1 || frame > END + 2) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i3c2");
  const openP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 0.9 });
  const openScale = interpolate(openP, [0, 1], [1.06, 1], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const zoom = interpolate(fl, [0, END - START], [1.0, 1.05], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const eP = interpolate(frame, [END - 3, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const eB = eP * 12;
  const eX = eP * -300;

  const camX = cam.wX + eX;
  const camY = cam.wY;
  const camZ = cam.wZ * openScale * zoom;
  const camB = Math.max(openBlur, eB);
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="MASSE" f={fl} s="i3g2" fs={350} x={100} y={400} r={4} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={12} c="rgba(46,232,165,0.07)" sd="i3d2" />
        </div>
        {/* Z2 — Planet as BG + dashed circle */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <PlanetaryMassHero frame={fl} x={540} y={650} size={800} />
          <MintGlow cx={540} cy={650} r={120} frame={fl} delay={4} />
          <DashedCircle cx={540} cy={650} r={140} frame={fl} delay={3} />
        </div>
        {/* Z3 — Text overlay on hero-bg */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* ITER2 FIX: CharStagger instead of SplitReveal */}
          <div style={{ position: "absolute", left: 180, top: 420 }}>
            <CharStagger text="espace-temps" delay={3} charGap={1}
              fontSize={52} fontWeight={700} fontFamily={interIt}
              color={ACCENT} from="scale" springConfig={SPRINGS.snappy}
              style={{ fontStyle: "italic" }} />
          </div>
          {[
            { text: "> courbure locale", delay: 12 },
            { text: "> masse déforme", delay: 24 },
            { text: "> trajectoire courbe", delay: 36 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: 180, top: 530 + i * 55 }}>
              <Typewriter text={b.text} delay={b.delay} speed={1.2}
                fontSize={28} fontWeight={400} fontFamily={interIt}
                color={TX} cursorColor={ACCENT} style={{ fontStyle: "italic" }} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 180, top: 1500, display: "flex", gap: 16 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{
                width: i === 1 ? 30 : 12, height: 12, borderRadius: 6,
                backgroundColor: i === 1 ? ACCENT : TX, opacity: i === 1 ? 0.5 : 0.15,
              }} />
            ))}
          </div>
          <Barcode corner="top-left" />
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center",
            fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i3b2" />
        </div>
      </div>
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — CONCLUSION: "Einstein" — hero-left, text-right
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 96;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const cam = useCamera(frame, "i3c3");
  const openP = sp(fl, 0, fps, { stiffness: 90, damping: 16, mass: 1.0 });
  const openScale = interpolate(openP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.2, 1], [3, 0.5, 0], { extrapolateRight: "clamp" });

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + openX + skX;
  const camY = cam.wY + skY;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const glitchOp = interpolate(fl, [END - START - 8, END - START], [0, 0.35], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <GridOverlay />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${cam.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="E=mc²" f={fl} s="i3g3" fs={300} x={200} y={600} r={3} c="rgba(46,232,165,0.10)" fontFamily={interIt} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <FlowingCurves frame={fl} />
          <Dots f={fl} n={10} c="rgba(46,232,165,0.07)" sd="i3d3" />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <EinsteinSilhouette frame={fl} x={320} y={650} size={600} />
          <DashedArc cx={320} cy={550} r={160} frame={fl} delay={3} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 550, top: 500, right: 80 }}>
            <TextScramble text="Einstein" delay={4} duration={18}
              fontSize={100} fontWeight={900} fontFamily={interIt}
              color={ACCENT} scrambleColor={TX} style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 550, top: 640 }}>
            <Typewriter text="Newton utile, mais tort." delay={14} speed={1.5}
              fontSize={26} fontWeight={400} fontFamily={interIt} color={TX}
              style={{ fontStyle: "italic" }} />
          </div>
          <div style={{ position: "absolute", left: 180, right: 180, top: 1450, height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}40, transparent)`, opacity: 0.5 }} />
          <Barcode corner="bottom-right" />
          <div style={{ position: "absolute", right: 100, top: 60, fontFamily: playfairIt, fontSize: 40, color: ACCENT, fontStyle: "italic" }}>EM</div>
          <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center",
            fontFamily: playfairIt, fontSize: 24, color: ACCENT, fontStyle: "italic" }}>editmastery</div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={3} c={ACCENT} sd="i3b3" />
        </div>
      </div>
      {glitchOp > 0.01 && (
        <div style={{ position: "absolute", inset: 0,
          background: "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(46,232,165,0.03) 4px, rgba(46,232,165,0.03) 6px)",
          opacity: glitchOp, pointerEvents: "none" }} />
      )}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={20} color="rgba(180,200,190,0.3)" />
      <Grain opacity={0.02} />
      <Vignette i={0.3} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const ClinicalScanIter3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
