/**
 * OliveNetworkIter5 — "Feng Shui = UX Design" (olive-network)
 * Iteration 5/5 FINAL — Subject: espace/flux/organisation
 * ALL learnings: hub 160px, 14 SVG icons with 16px labels, accent variety,
 *   progressive micro-animations, strict orthogonal connectors, data-viz
 *
 * Layouts:
 *   S1 = text-over-visual (flow arrows fullscreen) — accent RIGHT
 *   S2 = split-horizontal (room left + wireframe right) — accent LEFT
 *   S3 = network full-canvas (14 SVG icons, 160px hub, labels) — accent CENTER
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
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

const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const DKC = "#0d1400";
const PRI = "#e8a012";
const SEC = "#ffffff";
const CYN = "#3dd8d8";
const GRN = "#5cb338";
const BLU = "#4a9edb";
const FPS = 24;
const TS = "2px 3px 6px rgba(0,0,0,0.5)";
const OS = { stiffness: 120, damping: 18, mass: 0.8 };
const AG = `0 0 60px ${PRI}50, 0 0 120px ${PRI}25`;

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

// SVG Pictogram Icons
const SvgIcon: React.FC<{ type: string; size: number }> = ({ type, size }) => {
  const s = size * 0.5;
  const icons: Record<string, React.ReactNode> = {
    flow: <><path d="M4 14 L10 14 L14 8 L18 20 L22 14 L24 14" /><path d="M20 11 L24 14 L20 17" /></>,
    eye: <><ellipse cx="14" cy="14" rx="9" ry="5" /><circle cx="14" cy="14" r="3" /></>,
    grid: <><rect x="4" y="4" width="8" height="8" rx="1" /><rect x="16" y="4" width="8" height="8" rx="1" /><rect x="4" y="16" width="8" height="8" rx="1" /><rect x="16" y="16" width="8" height="8" rx="1" /></>,
    compass: <><circle cx="14" cy="14" r="10" /><path d="M14 4 L14 8" /><path d="M14 20 L14 24" /><path d="M4 14 L8 14" /><path d="M20 14 L24 14" /><path d="M14 10 L16 14 L14 18 L12 14 Z" /></>,
    room: <><rect x="4" y="4" width="20" height="20" rx="2" /><rect x="8" y="8" width="6" height="4" rx="1" /><circle cx="20" cy="20" r="2" /><path d="M4 16 L24 16" /></>,
    hierarchy: <><circle cx="14" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><circle cx="22" cy="18" r="3" /><path d="M14 9 L6 15" /><path d="M14 9 L22 15" /></>,
    balance: <><path d="M14 4 L14 22" /><path d="M6 10 L14 6 L22 10" /><path d="M4 10 L4 15 Q6 17 8 15" /><path d="M24 10 L24 15 Q22 17 20 15" /></>,
    arrow: <><path d="M4 20 L20 4" /><path d="M12 4 L20 4 L20 12" /></>,
    space: <><path d="M4 4 L24 4 L24 24 L4 24 Z" /><circle cx="14" cy="14" r="4" /><path d="M4 4 L10 10" /><path d="M24 4 L18 10" /></>,
    focal: <><circle cx="14" cy="14" r="10" /><circle cx="14" cy="14" r="2" /><path d="M14 4 L14 8" /><path d="M14 20 L14 24" /><path d="M4 14 L8 14" /><path d="M20 14 L24 14" /></>,
    path: <><path d="M4 20 C8 20 8 8 14 8 C20 8 20 20 24 20" /></>,
    light: <><path d="M10 18 L10 14 Q6 12 6 8 Q6 2 14 2 Q22 2 22 8 Q22 12 18 14 L18 18 Z" /><path d="M10 20 L18 20" /></>,
    zen: <><circle cx="14" cy="10" r="6" /><path d="M8 22 Q14 16 20 22" /></>,
    link: <><path d="M10 14 L6 14 Q2 14 2 10 L2 10 Q2 6 6 6 L10 6" /><path d="M18 6 L22 6 Q26 6 26 10 L26 10 Q26 14 22 14 L18 14" /><path d="M10 10 L18 10" /></>,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DKC, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.flow}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// FLOW ARROWS — hero visual S1
// ═══════════════════════════════════════════════════════════════════════════
const FlowArrows: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, { stiffness: 35, damping: 14, mass: 1.8 });
  const bY = noise2D("flBy", fl * 0.004, 0) * 3;

  const arrows = [
    { x1: 100, y1: 400, x2: 300, y2: 200, x3: 500, y3: 350, c: CYN },
    { x1: 200, y1: 600, x2: 500, y2: 500, x3: 800, y3: 300, c: GRN },
    { x1: 80, y1: 300, x2: 400, y2: 150, x3: 700, y3: 200, c: PRI },
    { x1: 300, y1: 700, x2: 600, y2: 600, x3: 900, y3: 400, c: BLU },
  ];

  return (
    <svg viewBox="0 0 1000 800" width={1000} height={800}
      style={{ position: "absolute", left: 40, top: 200, transform: `translateY(${bY}px)` }}>
      <defs>
        <filter id="arrowGlow">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={CYN} floodOpacity="0.3" />
        </filter>
      </defs>
      {arrows.map((a, i) => {
        const aP = interpolate(drawP, [i * 0.1, i * 0.1 + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const path = `M${a.x1},${a.y1} Q${a.x2},${a.y2} ${a.x3},${a.y3}`;
        return (
          <g key={`ar${i}`}>
            <path d={path} fill="none" stroke={a.c} strokeWidth={3} opacity={0.5 * aP}
              strokeDasharray={1200} strokeDashoffset={1200 * (1 - aP)}
              strokeLinecap="round" filter="url(#arrowGlow)" />
            {/* Arrow head */}
            {aP > 0.8 && (
              <circle cx={a.x3} cy={a.y3} r={6} fill={a.c} opacity={0.7}>
                <animate attributeName="r" values="4;8;4" dur="1.5s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}
      {/* Focal points */}
      {[
        { x: 450, y: 350, r: 40, label: "focal" },
        { x: 700, y: 280, r: 30, label: "point" },
      ].map((fp, i) => {
        const fpP = sp(fl, 14 + i * 6, FPS, SPRINGS.elastic);
        return (
          <g key={`fp${i}`}>
            <circle cx={fp.x} cy={fp.y} r={fp.r * fpP} fill="none" stroke={PRI}
              strokeWidth={2} opacity={0.4 * fpP} strokeDasharray="4 4" />
            <text x={fp.x} y={fp.y + 4} textAnchor="middle" fontFamily={mont}
              fontSize={14} fontWeight={700} fill={PRI} opacity={0.6 * fpP}>{fp.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Flow diagram hero + text RIGHT-ALIGNED
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [-30, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -350, eYv = eP * -180, eSv = 1 + eP * 0.12, eRv = eP * -2, eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + oY + eYv + skY;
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
    <AbsoluteFill style={{ backgroundColor: DKC, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="FLUX" f={fl} s="g1i5" fs={400} x={-80} y={500} r={-4} c={CYN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d5" />
          <FlowArrows frame={fl} delay={2} />
        </div>
        {/* Z3 — Text RIGHT-ALIGNED */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 850, height: 450,
            background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.55) 100%)",
          }} />
          <div style={{
            position: "absolute", top: 920, left: 400, width: 580, height: 2,
            background: SEC, transformOrigin: "right", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 950, right: 100, textAlign: "right" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "right center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>FENG SHUI</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1050, right: 100, textAlign: "right",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [-30, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 38, color: SEC, textShadow: TS }}>
              = <span style={{ color: PRI }}>UX design</span> physique
            </span>
          </div>
          <div style={{
            position: "absolute", top: 1500, left: 200, right: 200,
            display: "flex", justifyContent: "space-between",
          }}>
            {["flux", "hiérarchie", "focaux"].map((t, i) => {
              const lP = sp(fl, 28 + i * 4, fps, SPRINGS.snappy);
              return (
                <span key={t} style={{
                  fontFamily: mont, fontWeight: 500, fontSize: 18, color: SEC,
                  opacity: 0.45 * lP, background: `${SEC}08`, borderRadius: 3, padding: "3px 12px",
                }}>{t}</span>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={GRN} sd="bk1i5" />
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
// SCENE 2 — Split: Room layout (left) vs Screen wireframe (right)
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-70, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 350, eYv = eP * 200, eSv = 1 + eP * 0.1, eRv = eP * 2, eBv = eP * 16;

  const IMPACT = 12;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Room layout SVG (left)
  const roomP = sp(fl, 2, fps, SPRINGS.heavy);
  // Wireframe SVG (right)
  const wireP = sp(fl, 6, fps, SPRINGS.heavy);

  const vlP = sp(fl, 4, fps, SPRINGS.gentle);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 16, fps, SPRINGS.snappy);

  // "=" sign appearing between the two
  const eqP = sp(fl, 20, fps, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{ backgroundColor: DKC, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="ESPACE" f={fl} s="g2i5" fs={300} x={650} y={300} r={5} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d5" />
          {/* Room layout (left) */}
          <svg viewBox="0 0 400 400" width={420} height={420}
            style={{
              position: "absolute", left: 40, top: 280,
              opacity: interpolate(roomP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(roomP, [0, 1], [0.8, 1])})`,
            }}>
            <rect x={20} y={20} width={360} height={360} rx={8} fill="none" stroke={CYN} strokeWidth={2} opacity={0.5} />
            <rect x={40} y={40} width={120} height={80} rx={4} fill={`${CYN}15`} stroke={CYN} strokeWidth={1} opacity={0.6} />
            <text x={100} y={85} textAnchor="middle" fontFamily={mont} fontSize={14} fill={SEC} opacity={0.5}>salon</text>
            <rect x={200} y={60} width={80} height={60} rx={4} fill={`${GRN}15`} stroke={GRN} strokeWidth={1} opacity={0.6} />
            <text x={240} y={95} textAnchor="middle" fontFamily={mont} fontSize={12} fill={SEC} opacity={0.5}>cuisine</text>
            <circle cx={100} cy={250} r={30} fill={`${PRI}15`} stroke={PRI} strokeWidth={1.5} opacity={0.6} />
            <text x={100} y={255} textAnchor="middle" fontFamily={mont} fontSize={12} fill={PRI} opacity={0.7}>focal</text>
            {/* Flow arrows */}
            <path d="M160 80 Q200 120 200 170 Q200 240 160 260" fill="none" stroke={SEC} strokeWidth={1.5} opacity={0.3} strokeDasharray="6 4" />
            <path d="M280 100 Q300 160 260 200" fill="none" stroke={SEC} strokeWidth={1.5} opacity={0.3} strokeDasharray="6 4" />
          </svg>
          {/* "=" sign */}
          <div style={{
            position: "absolute", left: 480, top: 440, width: 80, textAlign: "center",
            fontFamily: mont, fontWeight: 800, fontSize: 48, color: PRI, textShadow: TS,
            transform: `scale(${eqP})`, opacity: eqP,
          }}>=</div>
          {/* Wireframe (right) */}
          <svg viewBox="0 0 400 400" width={420} height={420}
            style={{
              position: "absolute", left: 580, top: 280,
              opacity: interpolate(wireP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(wireP, [0, 1], [0.8, 1])})`,
            }}>
            <rect x={20} y={20} width={360} height={360} rx={8} fill="none" stroke={BLU} strokeWidth={2} opacity={0.5} />
            {/* Header */}
            <rect x={40} y={40} width={320} height={40} rx={4} fill={`${BLU}15`} stroke={BLU} strokeWidth={1} opacity={0.6} />
            <text x={200} y={65} textAnchor="middle" fontFamily={mont} fontSize={14} fill={SEC} opacity={0.5}>header</text>
            {/* Hero */}
            <rect x={40} y={100} width={200} height={120} rx={4} fill={`${PRI}15`} stroke={PRI} strokeWidth={1.5} opacity={0.6} />
            <text x={140} y={165} textAnchor="middle" fontFamily={mont} fontSize={12} fill={PRI} opacity={0.7}>hero</text>
            {/* Sidebar */}
            <rect x={260} y={100} width={100} height={120} rx={4} fill={`${GRN}12`} stroke={GRN} strokeWidth={1} opacity={0.5} />
            <text x={310} y={165} textAnchor="middle" fontFamily={mont} fontSize={11} fill={SEC} opacity={0.4}>sidebar</text>
            {/* CTA */}
            <rect x={120} y={250} width={160} height={40} rx={20} fill={`${CYN}20`} stroke={CYN} strokeWidth={1.5} opacity={0.7} />
            <text x={200} y={275} textAnchor="middle" fontFamily={mont} fontSize={14} fill={SEC} opacity={0.6}>CTA</text>
          </svg>
        </div>
        {/* Z3 — Text LEFT-ALIGNED */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 180, top: 780, width: 2, height: 300,
            background: SEC, transformOrigin: "top", transform: `scaleY(${vlP})`, opacity: 0.4,
          }} />
          <div style={{ position: "absolute", top: 800, left: 200, width: 600 }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 64,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>LOGIQUE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 890, left: 200,
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [30, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              <span style={{ color: PRI }}>même</span> logique
            </span>
          </div>
          <div style={{
            position: "absolute", top: 1500, left: 200, right: 200, height: 2,
            background: `linear-gradient(90deg, ${CYN}40, transparent, ${BLU}40)`, opacity: 0.5,
          }} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk2i5" />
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
// SCENE 3 — Network: 14 SVG icons, 160px hub, labeled
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [50, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eSv = 1 - eP * 0.04;
  const eBv = eP * 6;
  const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + skX;
  const camY = cam.wY + oY + skY;
  const camR = cam.wR + oR;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const hubP = sp(fl, 0, fps, SPRINGS.elastic);
  const badgeP = sp(fl, 22, fps, SPRINGS.elastic);
  const HUB_CX = 540, HUB_CY = 480, HUB_R = 160, RADIUS = 320;

  const iconData = [
    { type: "flow", label: "flux" }, { type: "eye", label: "vision" },
    { type: "grid", label: "grille" }, { type: "compass", label: "orient." },
    { type: "room", label: "espace" }, { type: "hierarchy", label: "hiérarchie" },
    { type: "balance", label: "balance" }, { type: "arrow", label: "direction" },
    { type: "space", label: "volume" }, { type: "focal", label: "focaux" },
    { type: "path", label: "chemin" }, { type: "light", label: "lumière" },
    { type: "zen", label: "zen" }, { type: "link", label: "lien" },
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
    <AbsoluteFill style={{ backgroundColor: DKC, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="UX" f={fl} s="g3i5" fs={500} x={200} y={1000} r={6} c={BLU} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d5" />
          {/* Badge */}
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
            <SvgIcon type="compass" size={100} />
          </div>
          {/* 14 icons + connectors */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {iconData.map((_, i) => {
              const iP = sp(fl, 2 + i * 1, fps, SPRINGS.wobbly);
              const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * RADIUS;
              const ty = HUB_CY + Math.sin(angle) * RADIUS;
              const connP = sp(fl, 5 + i * 1.2, fps, SPRINGS.gentle);
              return (
                <g key={`c${i}`}>
                  <polyline
                    points={`${HUB_CX},${HUB_CY} ${HUB_CX + (tx - HUB_CX) * connP},${HUB_CY} ${tx},${HUB_CY + (ty - HUB_CY) * connP}`}
                    fill="none" stroke={GRN} strokeWidth={1.5} opacity={0.45 * connP}
                    strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={HUB_CX + (tx - HUB_CX) * iP} cy={HUB_CY + (ty - HUB_CY) * iP}
                    r={26 * iP} fill={SEC} opacity={0.92 * iP} />
                </g>
              );
            })}
          </svg>
          {iconData.map((icon, i) => {
            const iP = sp(fl, 2 + i * 1, fps, SPRINGS.wobbly);
            const angle = (i * (360 / 14) - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * RADIUS;
            const ty = HUB_CY + Math.sin(angle) * RADIUS;
            const flt = noise2D(`n5i${i}`, fl * 0.03, i) * 3;
            const pw = pulseWave(i);
            const labelP = sp(fl, 8 + i * 1, fps, SPRINGS.snappy);
            return (
              <div key={`ei${i}`} style={{
                position: "absolute",
                left: (HUB_CX + (tx - HUB_CX) * iP) - 20,
                top: (HUB_CY + (ty - HUB_CY) * iP) - 20 + flt,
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
        {/* Z3 — Center accent */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1000, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1030, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>MÊME LOGIQUE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1550, left: 200, right: 200,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>☯</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={CYN} sd="bk3i5" />
        </div>
      </div>
      <LightLeak progress={llP} color={BLU} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const OliveNetworkIter5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DKC }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
