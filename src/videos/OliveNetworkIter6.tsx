/**
 * OliveNetworkIter6 — "Posture et biochimie" (olive-network)
 * Iteration 6/10 — SAFE ZONE FIX: 10% margins all sides
 * left≥108, right≤972, top≥192, bottom≤1728
 * ALL text (Ghost, labels, axes, pills) within safe zone
 *
 * Layouts: S1=text-over-visual (posture SVG), S2=full-bleed-stat (-20% ring),
 *   S3=network (14 SVG icons, 160px hub, strict orthogonal)
 * Accent positions: RIGHT (S1), CENTER (S2), LEFT (S3)
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { sp, eAccel, eOut } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { SPRINGS } from "../lib/toolkit";

const { fontFamily: mont } = loadMontserrat("normal", {
  weights: ["500", "700", "800"], subsets: ["latin"],
});

// ─── CONSTANTS ──────────────────────────────────────────────────────────
const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const DK = "#0d1400";
const PRI = "#e8a012"; const SEC = "#ffffff"; const CYN = "#3dd8d8";
const GRN = "#5cb338"; const BLU = "#4a9edb";
const FPS = 24;
const TS = "2px 3px 6px rgba(0,0,0,0.5)";
const OS = { stiffness: 120, damping: 18, mass: 0.8 };
const AG = `0 0 60px ${PRI}50, 0 0 120px ${PRI}25`;
// SAFE ZONE 10%
const SL = 108; const SR = 972; const ST = 192; const SB = 1728;
const SW = SR - SL; // 864px usable width

const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}cX`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}cY`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}cR`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
const pxT = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px)`;
};
const GridZ1: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => (
      <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={SEC} strokeWidth={0.5} opacity={0.04} />
    ))}
    {Array.from({ length: 22 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={SEC} strokeWidth={0.5} opacity={0.04} />
    ))}
  </svg>
);

// ─── SVG Pictogram Icons ─────────────────────────────────────────────────
const SvgIcon: React.FC<{ type: string; size: number }> = ({ type, size }) => {
  const s = size * 0.5;
  const icons: Record<string, React.ReactNode> = {
    body: <><path d="M14 6 L14 16" /><path d="M14 6 Q14 2 14 2" /><circle cx="14" cy="2" r="2" /><path d="M8 22 L14 16 L20 22" /><path d="M6 12 L14 10 L22 12" /></>,
    brain: <path d="M14 22 L14 14 Q8 14 8 10 Q8 6 12 5 Q10 4 10 2 Q14 0 16 2 Q18 4 16 5 Q20 6 20 10 Q20 14 14 14" />,
    heart: <path d="M14 22 L4 12 Q4 6 9 6 Q14 6 14 10 Q14 6 19 6 Q24 6 24 12 Z" />,
    arrow: <><path d="M14 22 L14 6" /><path d="M8 12 L14 6 L20 12" /></>,
    shield: <path d="M14 2 L4 8 L4 14 Q4 22 14 26 Q24 22 24 14 L24 8 Z" />,
    bolt: <path d="M16 2 L8 14 L14 14 L12 26 L20 14 L14 14 Z" />,
    clock: <><circle cx="14" cy="14" r="10" /><path d="M14 8 L14 14 L18 16" /></>,
    muscle: <path d="M6 18 Q6 10 10 8 Q14 6 14 10 Q14 6 18 8 Q22 10 22 18" />,
    lungs: <><path d="M14 4 L14 16" /><path d="M14 10 Q6 10 6 16 Q6 22 12 22 L14 22" /><path d="M14 10 Q22 10 22 16 Q22 22 16 22 L14 22" /></>,
    spine: <><path d="M14 2 L14 26" />{[6,10,14,18,22].map(y => <path key={y} d={`M10 ${y} L18 ${y}`} />)}</>,
    wave: <path d="M4 14 C8 8 10 20 14 14 C18 8 20 20 24 14" />,
    chart: <><path d="M4 22 L4 4" /><path d="M4 22 L24 22" /><polyline points="6,18 10,12 14,14 18,8 22,6" /></>,
    molecule: <><circle cx="14" cy="14" r="4" /><circle cx="6" cy="6" r="2" /><circle cx="22" cy="6" r="2" /><circle cx="6" cy="22" r="2" /><path d="M11 11 L7 7" /><path d="M17 11 L21 7" /><path d="M11 17 L7 21" /></>,
    dna: <><path d="M8 2 Q14 8 8 14 Q14 20 8 26" /><path d="M20 2 Q14 8 20 14 Q14 20 20 26" />{[5,9,13,17,21].map(y => <path key={y} d={`M10 ${y} L18 ${y}`} />)}</>,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DK, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.body}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// POSTURE SVG — hero S1 (standing figure with open shoulders)
// ═══════════════════════════════════════════════════════════════════════════
const PostureSVG: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.heavy);
  const bY = noise2D("pstBy", fl * 0.005, 0) * 3;
  const breathe = Math.sin(fl * 0.06) * 2;

  return (
    <svg viewBox="0 0 400 600" width={420} height={630}
      style={{
        position: "absolute", left: SL + 20, top: ST + 20,
        transform: `translateY(${bY + breathe}px) scale(${interpolate(drawP, [0, 1], [0.7, 1])})`,
        opacity: interpolate(drawP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
      }}>
      <defs>
        <radialGradient id="postGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={CYN} stopOpacity="0.12" />
          <stop offset="100%" stopColor={CYN} stopOpacity="0" />
        </radialGradient>
        <filter id="postShadow">
          <feDropShadow dx="0" dy="4" stdDeviation="10" floodColor="#000" floodOpacity="0.2" />
        </filter>
      </defs>
      <ellipse cx="200" cy="300" rx="180" ry="260" fill="url(#postGlow)" />
      {/* Head */}
      <circle cx="200" cy="80" r={30 * drawP} fill="none" stroke={CYN} strokeWidth="3"
        filter="url(#postShadow)" />
      {/* Spine */}
      <path d="M200 110 L200 350" fill="none" stroke={CYN} strokeWidth="3"
        strokeDasharray="400" strokeDashoffset={400 * (1 - drawP)} />
      {/* Shoulders open — wide */}
      <path d="M200 160 L100 180" fill="none" stroke={GRN} strokeWidth="2.5"
        strokeDasharray="200" strokeDashoffset={200 * (1 - drawP)} />
      <path d="M200 160 L300 180" fill="none" stroke={GRN} strokeWidth="2.5"
        strokeDasharray="200" strokeDashoffset={200 * (1 - drawP)} />
      {/* Arms */}
      <path d="M100 180 L80 280" fill="none" stroke={CYN} strokeWidth="2"
        strokeDasharray="200" strokeDashoffset={200 * (1 - drawP)} opacity="0.7" />
      <path d="M300 180 L320 280" fill="none" stroke={CYN} strokeWidth="2"
        strokeDasharray="200" strokeDashoffset={200 * (1 - drawP)} opacity="0.7" />
      {/* Legs */}
      <path d="M200 350 L150 520" fill="none" stroke={CYN} strokeWidth="2.5"
        strokeDasharray="300" strokeDashoffset={300 * (1 - drawP)} />
      <path d="M200 350 L250 520" fill="none" stroke={CYN} strokeWidth="2.5"
        strokeDasharray="300" strokeDashoffset={300 * (1 - drawP)} />
      {/* Energy arrows upward */}
      {[0, 1, 2].map(i => {
        const aP = sp(fl, 14 + i * 5, FPS, SPRINGS.snappy);
        const y = 400 - i * 60;
        return (
          <g key={`ea${i}`} opacity={0.4 * aP}>
            <path d={`M${160 + i * 20} ${y} L${160 + i * 20} ${y - 40}`} stroke={PRI} strokeWidth="2" />
            <path d={`M${155 + i * 20} ${y - 30} L${160 + i * 20} ${y - 40} L${165 + i * 20} ${y - 30}`} stroke={PRI} strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Posture hero + text RIGHT (within safe zone)
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -350; const eYv = eP * -180; const eSv = 1 + eP * 0.12;
  const eRv = eP * -2; const eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const ruleP = sp(fl, 8, fps, SPRINGS.snappy);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          {/* Ghost within safe zone: x=120 (>108), fs=350 so max width ~350px, right edge ~470 (<972) */}
          <Ghost t="CORPS" f={fl} s="g1i6" fs={350} x={120} y={400} r={-3} c={CYN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d6" />
          <PostureSVG frame={fl} delay={2} />
        </div>

        {/* Z3 — Text RIGHT-ALIGNED, all within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Scrim */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 850, height: 500,
            background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.55) 100%)",
          }} />
          {/* Rule within safe zone */}
          <div style={{
            position: "absolute", top: 920, left: SL + 200, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "right", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          {/* Accent RIGHT — safe: right edge at SR=972 minus padding */}
          <div style={{ position: "absolute", top: 950, left: SL, right: 1080 - SR, textAlign: "right" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "right center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>POSTURE</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Support — within safe zone */}
          <div style={{
            position: "absolute", top: 1050, left: SL, right: 1080 - SR, textAlign: "right",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [-20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              change ta <span style={{ color: PRI }}>biochimie</span>
            </span>
          </div>
          {/* Lower filler within safe zone */}
          <div style={{
            position: "absolute", top: SB - 100, left: SL + 80, right: 1080 - SR + 80,
            display: "flex", justifyContent: "space-between",
          }}>
            {["2 min", "épaules ouvertes", "-20% cortisol"].map((t, i) => {
              const lP = sp(fl, 26 + i * 4, fps, SPRINGS.snappy);
              return (
                <span key={t} style={{
                  fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC,
                  opacity: 0.45 * lP, background: `${SEC}08`, borderRadius: 3, padding: "3px 10px",
                }}>{t}</span>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={GRN} sd="bk1i6" />
        </div>
      </div>
      <LightLeak progress={llP} color={CYN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — Full-bleed stat: ProgressRing cortisol -20% + counter
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 300; const eYv = eP * 200; const eSv = 1 + eP * 0.1;
  const eRv = eP * 1.5; const eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + eXv + skX;
  const camY = cam.wY + oY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ring animation — cortisol dropping from 100% to 80%
  const ringP = sp(fl, 4, fps, { stiffness: 30, damping: 14, mass: 2 });
  const R = 200;
  const circ = 2 * Math.PI * R;
  const cortVal = Math.round(100 - 20 * ringP);

  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, SPRINGS.snappy);

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="-20%" f={fl} s="g2i6" fs={300} x={SL + 50} y={300} r={4} c={PRI} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d6" />
          {/* ProgressRing centered — all within safe zone */}
          <svg width={460} height={460} style={{ position: "absolute", left: 540 - 230, top: 350 }}>
            <defs>
              <filter id="ring-glow-i6">
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={PRI} floodOpacity="0.4" />
              </filter>
            </defs>
            <circle cx={230} cy={230} r={R} fill="none" stroke={SEC} strokeWidth={3} opacity={0.1} />
            <circle cx={230} cy={230} r={R} fill="none" stroke={PRI} strokeWidth={8}
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - (1 - 0.2 * ringP))}
              strokeLinecap="round" transform="rotate(-90 230 230)"
              filter="url(#ring-glow-i6)" />
            {/* Counter */}
            <text x={230} y={215} textAnchor="middle" fontFamily={mont} fontSize={120} fontWeight={800}
              fill={cortVal <= 85 ? PRI : SEC}>{cortVal}%</text>
            <text x={230} y={260} textAnchor="middle" fontFamily={mont} fontSize={28} fontWeight={500}
              fill={SEC} opacity={0.6}>cortisol</text>
          </svg>
        </div>
        {/* Z3 — Text CENTER, within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 880, left: SL, right: 1080 - SR, textAlign: "center",
          }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 72,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>CORTISOL</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 980, left: SL, right: 1080 - SR, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              baisse de <span style={{ color: PRI }}>vingt pourcent</span>
            </span>
          </div>
          {/* Horizontal rule */}
          <div style={{
            position: "absolute", top: 1040, left: SL + 100, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "center", transform: `scaleX(${sp(fl, 12, fps, SPRINGS.snappy)})`, opacity: 0.5,
          }} />
          {/* Lower progress bar within safe zone */}
          <div style={{
            position: "absolute", top: SB - 120, left: SL + 60, right: 1080 - SR + 60,
            height: 5, borderRadius: 3, background: `${SEC}10`,
          }}>
            <div style={{
              height: "100%", borderRadius: 3, width: `${(1 - 0.2 * ringP) * 100}%`,
              background: `linear-gradient(90deg, ${GRN}, ${PRI})`,
            }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk2i6" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — Network: 14 SVG icons, 160px hub, labels, strict orthogonal
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eSv = 1 - eP * 0.04; const eBv = eP * 6; const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + oX + skX;
  const camY = cam.wY + oY + skY;
  const camR = cam.wR + oR;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const hubP = sp(fl, 0, fps, SPRINGS.elastic);
  const badgeP = sp(fl, 22, fps, SPRINGS.elastic);
  const HUB_CX = 540, HUB_CY = 480, HUB_R = 160;
  // RADIUS clamped to keep icons within safe zone (108 to 972)
  // Max X reach: 540 + RADIUS = must be ≤ 972 - 30 = 942 → RADIUS ≤ 402
  // But with icon r=26 + label, keep RADIUS = 280 for comfortable fit
  const RADIUS = 280;

  const iconData = [
    { type: "body", label: "posture" }, { type: "brain", label: "cerveau" },
    { type: "heart", label: "cœur" }, { type: "arrow", label: "hausse" },
    { type: "shield", label: "défense" }, { type: "bolt", label: "énergie" },
    { type: "clock", label: "2 min" }, { type: "muscle", label: "muscle" },
    { type: "lungs", label: "souffle" }, { type: "spine", label: "colonne" },
    { type: "wave", label: "ondes" }, { type: "chart", label: "courbe" },
    { type: "molecule", label: "chimie" }, { type: "dna", label: "ADN" },
  ];

  const ruleP = sp(fl, 8, fps, SPRINGS.snappy);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pulseWave = (i: number) => {
    const wf = fl - 26;
    if (wf < 0) return 1;
    const d = ((wf * 0.6) - i) % 14;
    return 1 + (d >= 0 && d < 3 ? Math.sin(d * Math.PI / 3) * 0.06 : 0);
  };

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="BIO" f={fl} s="g3i6" fs={350} x={SL + 100} y={900} r={5} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d6" />
          {/* Badge outer ring */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R - 20, top: HUB_CY - HUB_R - 20,
            width: (HUB_R + 20) * 2, height: (HUB_R + 20) * 2, borderRadius: "50%",
            border: `2.5px solid ${SEC}`, opacity: 0.6 * badgeP,
            transform: `scale(${interpolate(badgeP, [0, 1], [0, 1.04])})`,
          }} />
          {/* Hub 160px — opaque blue */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R, top: HUB_CY - HUB_R,
            width: HUB_R * 2, height: HUB_R * 2, borderRadius: "50%",
            background: BLU, opacity: interpolate(hubP, [0, 1], [0, 0.85]),
            transform: `scale(${hubP})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 60px ${BLU}50, 0 0 120px ${BLU}25`,
          }}>
            <SvgIcon type="body" size={100} />
          </div>
          {/* 14 SVG icons + strict orthogonal connectors */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {iconData.map((_, i) => {
              const iP = sp(fl, 2 + i, fps, SPRINGS.wobbly);
              const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * RADIUS;
              const ty = HUB_CY + Math.sin(angle) * RADIUS;
              const connP = sp(fl, 5 + i * 1.2, fps, SPRINGS.gentle);
              // STRICT ORTHOGONAL: horizontal first, then vertical
              const midX = HUB_CX + (tx - HUB_CX) * connP;
              const midY = HUB_CY + (ty - HUB_CY) * connP;
              return (
                <g key={`c${i}`}>
                  <polyline
                    points={`${HUB_CX},${HUB_CY} ${midX},${HUB_CY} ${tx},${midY}`}
                    fill="none" stroke={GRN} strokeWidth={1.5} opacity={0.45 * connP}
                    strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={HUB_CX + (tx - HUB_CX) * iP} cy={HUB_CY + (ty - HUB_CY) * iP}
                    r={26 * iP} fill={SEC} opacity={0.92 * iP} />
                </g>
              );
            })}
          </svg>
          {/* Icon SVGs + labels (all within safe zone) */}
          {iconData.map((icon, i) => {
            const iP = sp(fl, 2 + i, fps, SPRINGS.wobbly);
            const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * RADIUS;
            const ty = HUB_CY + Math.sin(angle) * RADIUS;
            const flt = noise2D(`n6i${i}`, fl * 0.03, i) * 3;
            const pw = pulseWave(i);
            const labelP = sp(fl, 8 + i, fps, SPRINGS.snappy);
            // Clamp icon position to safe zone
            const cx = Math.max(SL + 30, Math.min(SR - 30, HUB_CX + (tx - HUB_CX) * iP));
            const cy = Math.max(ST + 30, Math.min(SB - 40, HUB_CY + (ty - HUB_CY) * iP));
            return (
              <div key={`ei${i}`} style={{
                position: "absolute", left: cx - 20, top: cy - 20 + flt,
                opacity: iP > 0.5 ? 1 : 0,
                transform: `scale(${iP * pw})`,
                textAlign: "center", width: 40,
              }}>
                <SvgIcon type={icon.type} size={28} />
                <div style={{
                  fontFamily: mont, fontSize: 14, fontWeight: 500,
                  color: SEC, opacity: 0.5 * labelP, marginTop: 2, whiteSpace: "nowrap",
                }}>{icon.label}</div>
              </div>
            );
          })}
        </div>
        {/* Z3 — Text LEFT-ALIGNED, within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1000, left: SL, width: SW, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1030, left: SL, width: SW }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>BIOCHIMIE</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Lower filler within safe zone */}
          <div style={{
            position: "absolute", top: SB - 80, left: SL + 60, right: 1080 - SR + 60,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>corps</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i6" />
        </div>
      </div>
      <LightLeak progress={llP} color={GRN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const OliveNetworkIter6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DK }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
