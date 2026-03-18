/**
 * OliveNetworkIter7 — "Acier vs diamant" (olive-network)
 * Iteration 7/10 — SAFE ZONE: left≥108, right≤972, top≥192, bottom≤1728
 *
 * Layouts: S1=split comparison (diamond left vs steel right) accent LEFT,
 *   S2=BarChart hardness vs resistance accent CENTER,
 *   S3=network (14 SVG icons) accent RIGHT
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
    diamond: <><path d="M14 2 L4 10 L14 26 L24 10 Z" /><path d="M4 10 L14 14 L24 10" /><path d="M14 2 L14 14" /></>,
    steel: <><rect x="6" y="8" width="16" height="16" rx="1" /><path d="M6 12 L22 12" /><path d="M10 8 L10 24" /></>,
    hardness: <><circle cx="14" cy="14" r="8" /><path d="M14 6 L14 8" /><path d="M14 20 L14 22" /><path d="M6 14 L8 14" /><path d="M20 14 L22 14" /></>,
    flex: <path d="M4 22 Q4 10 14 8 Q24 6 24 18" />,
    crystal: <><path d="M14 2 L6 10 L10 22 L18 22 L22 10 Z" /><path d="M6 10 L18 10" /><path d="M14 2 L10 10" /><path d="M14 2 L18 10" /></>,
    weight: <><ellipse cx="14" cy="16" rx="8" ry="6" /><path d="M14 10 L14 4" /><path d="M10 4 L18 4" /></>,
    fracture: <path d="M4 20 L10 12 L8 8 L16 4 L14 12 L20 8 L24 16" />,
    bond: <><circle cx="8" cy="8" r="3" /><circle cx="20" cy="8" r="3" /><circle cx="8" cy="20" r="3" /><circle cx="20" cy="20" r="3" /><path d="M8 8 L20 8 L20 20 L8 20 Z" /></>,
    atom: <><circle cx="14" cy="14" r="3" /><ellipse cx="14" cy="14" rx="10" ry="5" /><ellipse cx="14" cy="14" rx="10" ry="5" transform="rotate(60 14 14)" /><ellipse cx="14" cy="14" rx="10" ry="5" transform="rotate(120 14 14)" /></>,
    graph: <><path d="M4 22 L4 4" /><path d="M4 22 L24 22" /><rect x="6" y="12" width="4" height="10" opacity="0.8" /><rect x="12" y="8" width="4" height="14" opacity="0.8" /><rect x="18" y="16" width="4" height="6" opacity="0.8" /></>,
    scale: <><path d="M14 4 L14 22" /><path d="M8 22 L20 22" /><path d="M4 10 L24 10" /><path d="M4 10 L8 18" /><path d="M24 10 L20 18" /></>,
    pressure: <><circle cx="14" cy="14" r="8" strokeDasharray="4 2" /><path d="M14 6 L14 2" /><path d="M14 22 L14 26" /><path d="M6 14 L2 14" /><path d="M22 14 L26 14" /></>,
    layer: <><path d="M4 18 L14 22 L24 18" /><path d="M4 14 L14 18 L24 14" /><path d="M4 10 L14 14 L24 10" /><path d="M4 6 L14 10 L24 6" /></>,
    micro: <><circle cx="14" cy="14" r="6" /><circle cx="14" cy="14" r="2" /><path d="M14 2 L14 8" /><path d="M14 20 L14 26" /><path d="M2 14 L8 14" /><path d="M20 14 L26 14" /></>,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DK, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.diamond}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Split: diamond LEFT vs steel RIGHT + accent LEFT
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1i7");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 350; const eYv = eP * -180; const eSv = 1 + eP * 0.12;
  const eRv = eP * 2; const eBv = eP * 18;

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
  const leftP = sp(fl, 4, fps, SPRINGS.snappy);
  const rightP = sp(fl, 8, fps, SPRINGS.snappy);

  const midX = SL + SW / 2;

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
          <Ghost t="ACIER" f={fl} s="g1i7" fs={320} x={SL + 10} y={300} r={-3} c={CYN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d7" />
          {/* Divider line */}
          <div style={{
            position: "absolute", left: midX - 1, top: ST + 60,
            width: 2, height: SB - ST - 120,
            background: `linear-gradient(180deg, transparent, ${SEC}30, transparent)`,
          }} />
          {/* Diamond side — LEFT */}
          <svg viewBox="0 0 200 260" width={200} height={260}
            style={{
              position: "absolute",
              left: SL + 20,
              top: ST + 80,
              opacity: leftP,
              transform: `translateX(${interpolate(leftP, [0, 1], [-40, 0])}px)`,
            }}>
            <defs>
              <radialGradient id="diamGlow7" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor={CYN} stopOpacity="0.2" />
                <stop offset="100%" stopColor={CYN} stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="130" rx="80" ry="100" fill="url(#diamGlow7)" />
            {/* Diamond octagon */}
            <polygon points="100,10 160,50 180,130 160,210 100,240 40,210 20,130 40,50"
              fill="none" stroke={CYN} strokeWidth="2.5" />
            <line x1="100" y1="10" x2="100" y2="240" stroke={CYN} strokeWidth="1" opacity="0.4" />
            <line x1="20" y1="130" x2="180" y2="130" stroke={CYN} strokeWidth="1" opacity="0.4" />
            <line x1="40" y1="50" x2="160" y2="210" stroke={CYN} strokeWidth="1" opacity="0.3" />
            <line x1="160" y1="50" x2="40" y2="210" stroke={CYN} strokeWidth="1" opacity="0.3" />
            {/* Hardness label */}
            <text x="100" y="130" textAnchor="middle" fontFamily={mont} fontSize="22" fontWeight="800" fill={CYN}>10</text>
            <text x="100" y="155" textAnchor="middle" fontFamily={mont} fontSize="12" fontWeight="500" fill={SEC} opacity="0.6">DURETÉ</text>
          </svg>
          {/* Steel side — RIGHT */}
          <svg viewBox="0 0 200 260" width={200} height={260}
            style={{
              position: "absolute",
              left: midX + 30,
              top: ST + 80,
              opacity: rightP,
              transform: `translateX(${interpolate(rightP, [0, 1], [40, 0])}px)`,
            }}>
            <defs>
              <radialGradient id="steelGlow7" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor={PRI} stopOpacity="0.2" />
                <stop offset="100%" stopColor={PRI} stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="130" rx="80" ry="100" fill="url(#steelGlow7)" />
            {/* Steel I-beam */}
            <rect x="40" y="30" width="120" height="20" fill="none" stroke={PRI} strokeWidth="2.5" />
            <rect x="40" y="210" width="120" height="20" fill="none" stroke={PRI} strokeWidth="2.5" />
            <rect x="90" y="50" width="20" height="160" fill="none" stroke={PRI} strokeWidth="2.5" />
            {/* Flex arrows */}
            <path d="M20 80 Q10 130 20 180" fill="none" stroke={GRN} strokeWidth="2" strokeDasharray="6 3" />
            <path d="M180 80 Q190 130 180 180" fill="none" stroke={GRN} strokeWidth="2" strokeDasharray="6 3" />
            <text x="100" y="145" textAnchor="middle" fontFamily={mont} fontSize="22" fontWeight="800" fill={PRI}>+FLEX</text>
            <text x="100" y="168" textAnchor="middle" fontFamily={mont} fontSize="12" fontWeight="500" fill={SEC} opacity="0.6">RÉSISTANCE</text>
          </svg>
          {/* Labels below */}
          <div style={{
            position: "absolute", left: SL + 20, top: ST + 380,
            width: SW / 2 - 30, textAlign: "center",
            opacity: leftP,
          }}>
            <span style={{ fontFamily: mont, fontSize: 18, fontWeight: 700, color: CYN, textShadow: TS }}>DIAMANT</span>
          </div>
          <div style={{
            position: "absolute", left: midX + 10, top: ST + 380,
            width: SW / 2 - 30, textAlign: "center",
            opacity: rightP,
          }}>
            <span style={{ fontFamily: mont, fontSize: 18, fontWeight: 700, color: PRI, textShadow: TS }}>ACIER</span>
          </div>
        </div>

        {/* Z3 — Text LEFT-ALIGNED within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 900, left: SL, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "left",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          {/* Accent LEFT */}
          <div style={{ position: "absolute", top: 930, left: SL, width: SW }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>DURETÉ ≠</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1030, left: SL, width: SW,
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              <span style={{ color: PRI }}>résistance</span>
            </span>
          </div>
          {/* Pills within safe zone */}
          <div style={{
            position: "absolute", top: SB - 100, left: SL + 80, right: 1080 - SR + 80,
            display: "flex", justifyContent: "space-between",
          }}>
            {["dureté 10", "flexion 0%", "flexibilité +"].map((t, i) => {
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
          <Bokeh f={fl} n={5} c={CYN} sd="bk1i7" />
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
// SCENE 2 — BarChart hardness vs resistance — accent CENTER
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2i7");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -300; const eYv = eP * 200; const eSv = 1 + eP * 0.1;
  const eRv = eP * -1.5; const eBv = eP * 18;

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

  const barP = sp(fl, 4, fps, { stiffness: 60, damping: 16, mass: 1.5 });

  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, SPRINGS.snappy);

  // Bar chart data: hardness and resistance for diamond and steel
  const bars = [
    { label: "Dureté", diamond: 10, steel: 6, diamColor: CYN, steelColor: PRI },
    { label: "Résistance flexion", diamond: 2, steel: 9, diamColor: CYN, steelColor: PRI },
  ];
  const BAR_MAX = 10;
  const BAR_TOTAL_H = 300;
  const BAR_W = 100;
  const chartLeft = SL + 60;
  const chartTop = ST + 120;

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
          <Ghost t="VS" f={fl} s="g2i7" fs={340} x={SL + 200} y={250} r={4} c={PRI} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d7" />
          {/* Bar chart */}
          <svg width={SW} height={BAR_TOTAL_H + 80}
            style={{ position: "absolute", left: SL, top: chartTop }}>
            {/* Y axis */}
            <line x1={60} y1={0} x2={60} y2={BAR_TOTAL_H} stroke={SEC} strokeWidth={1} opacity={0.3} />
            {/* X axis */}
            <line x1={60} y1={BAR_TOTAL_H} x2={SW - 40} y2={BAR_TOTAL_H} stroke={SEC} strokeWidth={1} opacity={0.3} />
            {/* Bars */}
            {bars.map((b, bi) => {
              const xBase = 100 + bi * 280;
              const dH = (b.diamond / BAR_MAX) * BAR_TOTAL_H * barP;
              const sH = (b.steel / BAR_MAX) * BAR_TOTAL_H * barP;
              return (
                <g key={`bar${bi}`}>
                  {/* Diamond bar */}
                  <rect x={xBase} y={BAR_TOTAL_H - dH} width={BAR_W} height={dH}
                    fill={b.diamColor} opacity={0.7} rx={4} />
                  <text x={xBase + BAR_W / 2} y={BAR_TOTAL_H - dH - 8}
                    textAnchor="middle" fontFamily={mont} fontSize={18} fontWeight={700} fill={b.diamColor}>
                    {b.diamond}
                  </text>
                  {/* Steel bar */}
                  <rect x={xBase + BAR_W + 10} y={BAR_TOTAL_H - sH} width={BAR_W} height={sH}
                    fill={b.steelColor} opacity={0.7} rx={4} />
                  <text x={xBase + BAR_W + 10 + BAR_W / 2} y={BAR_TOTAL_H - sH - 8}
                    textAnchor="middle" fontFamily={mont} fontSize={18} fontWeight={700} fill={b.steelColor}>
                    {b.steel}
                  </text>
                  {/* Group label */}
                  <text x={xBase + BAR_W + 5} y={BAR_TOTAL_H + 24}
                    textAnchor="middle" fontFamily={mont} fontSize={13} fontWeight={500} fill={SEC} opacity={0.5}>
                    {b.label}
                  </text>
                </g>
              );
            })}
            {/* Legend */}
            <rect x={62} y={BAR_TOTAL_H + 50} width={14} height={14} fill={CYN} opacity={0.7} rx={2} />
            <text x={82} y={BAR_TOTAL_H + 62} fontFamily={mont} fontSize={13} fill={CYN} opacity={0.8}>Diamant</text>
            <rect x={152} y={BAR_TOTAL_H + 50} width={14} height={14} fill={PRI} opacity={0.7} rx={2} />
            <text x={172} y={BAR_TOTAL_H + 62} fontFamily={mont} fontSize={13} fill={PRI} opacity={0.8}>Acier</text>
          </svg>
        </div>
        {/* Z3 — Text CENTER within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 900, left: SL, right: 1080 - SR, textAlign: "center",
          }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 64,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>RÉSISTANCE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 990, left: SL, right: 1080 - SR, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 34, color: SEC, textShadow: TS }}>
              l'acier <span style={{ color: PRI }}>gagne en flexion</span>
            </span>
          </div>
          <div style={{
            position: "absolute", top: 1055, left: SL + 100, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "center",
            transform: `scaleX(${sp(fl, 12, fps, SPRINGS.snappy)})`, opacity: 0.5,
          }} />
          {/* micro-animation progress bar */}
          <div style={{
            position: "absolute", top: SB - 120, left: SL + 60, right: 1080 - SR + 60,
            height: 5, borderRadius: 3, background: `${SEC}10`,
          }}>
            <div style={{
              height: "100%", borderRadius: 3, width: `${barP * 100}%`,
              background: `linear-gradient(90deg, ${CYN}, ${PRI})`,
            }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk2i7" />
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
// SCENE 3 — Network: 14 material property icons — accent RIGHT
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3i7");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [-0.8, 0], { extrapolateRight: "clamp" });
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
  const HUB_CX = 540, HUB_CY = 500, HUB_R = 160;
  const RADIUS = 280;

  const iconData = [
    { type: "diamond", label: "diamant" }, { type: "steel", label: "acier" },
    { type: "hardness", label: "dureté" }, { type: "flex", label: "flexion" },
    { type: "crystal", label: "cristal" }, { type: "weight", label: "poids" },
    { type: "fracture", label: "fracture" }, { type: "bond", label: "liaison" },
    { type: "atom", label: "atome" }, { type: "graph", label: "courbe" },
    { type: "scale", label: "balance" }, { type: "pressure", label: "pression" },
    { type: "layer", label: "couches" }, { type: "micro", label: "micro" },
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
          <Ghost t="MATIÈRE" f={fl} s="g3i7" fs={300} x={SL + 50} y={900} r={5} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d7" />
          {/* Badge outer ring */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R - 20, top: HUB_CY - HUB_R - 20,
            width: (HUB_R + 20) * 2, height: (HUB_R + 20) * 2, borderRadius: "50%",
            border: `2.5px solid ${SEC}`, opacity: 0.6 * badgeP,
            transform: `scale(${interpolate(badgeP, [0, 1], [0, 1.04])})`,
          }} />
          {/* Hub 160px */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R, top: HUB_CY - HUB_R,
            width: HUB_R * 2, height: HUB_R * 2, borderRadius: "50%",
            background: BLU, opacity: interpolate(hubP, [0, 1], [0, 0.85]),
            transform: `scale(${hubP})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 60px ${BLU}50, 0 0 120px ${BLU}25`,
          }}>
            <SvgIcon type="diamond" size={100} />
          </div>
          {/* 14 icons + orthogonal connectors */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {iconData.map((_, i) => {
              const iP = sp(fl, 2 + i, fps, SPRINGS.wobbly);
              const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * RADIUS;
              const ty = HUB_CY + Math.sin(angle) * RADIUS;
              const connP = sp(fl, 5 + i * 1.2, fps, SPRINGS.gentle);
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
          {iconData.map((icon, i) => {
            const iP = sp(fl, 2 + i, fps, SPRINGS.wobbly);
            const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * RADIUS;
            const ty = HUB_CY + Math.sin(angle) * RADIUS;
            const flt = noise2D(`n7i${i}`, fl * 0.03, i) * 3;
            const pw = pulseWave(i);
            const labelP = sp(fl, 8 + i, fps, SPRINGS.snappy);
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
        {/* Z3 — Text RIGHT-ALIGNED within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1020, left: SL + 200, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "right",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1050, left: SL, right: 1080 - SR, textAlign: "right" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "right center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>MATÉRIAUX</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: SB - 80, left: SL + 60, right: 1080 - SR + 60,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>science</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i7" />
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
export const OliveNetworkIter7: React.FC = () => {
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
