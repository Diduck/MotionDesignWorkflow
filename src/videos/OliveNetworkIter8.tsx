/**
 * OliveNetworkIter8 — "Storytelling & cerveau" (olive-network)
 * Iteration 8/10 — SAFE ZONE: left≥108, right≤972, top≥192, bottom≤1728
 *
 * Layouts: S1=brain SVG with 5 glowing zones accent RIGHT,
 *   S2=full-bleed stat "5 vs 2" dual counters accent LEFT,
 *   S3=network of story elements (14 icons) accent CENTER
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
const SL = 200; const SR = 880; const ST = 192; const SB = 1728;
const SW = SR - SL;

const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}cX`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}cY`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}cR`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + noise2D(`${s}cZ`, f * 0.05, 0.8) * 0.003,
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
  const s = size;
  const icons: Record<string, React.ReactNode> = {
    brain: <path d="M14 22 L14 14 Q8 14 8 10 Q8 6 12 5 Q10 4 10 2 Q14 0 16 2 Q18 4 16 5 Q20 6 20 10 Q20 14 14 14" />,
    story: <><path d="M4 6 L24 6 L24 22 L4 22 Z" /><path d="M8 10 L20 10" /><path d="M8 14 L20 14" /><path d="M8 18 L16 18" /></>,
    memory: <><circle cx="14" cy="14" r="8" /><path d="M14 8 L14 14 L18 10" /></>,
    emotion: <path d="M14 22 L4 12 Q4 6 9 6 Q14 6 14 10 Q14 6 19 6 Q24 6 24 12 Z" />,
    narrative: <><path d="M4 4 L4 24" /><path d="M4 4 L14 8 L4 12" /><path d="M4 16 L18 16" /><path d="M4 20 L22 20" /></>,
    network: <><circle cx="14" cy="14" r="2" /><circle cx="6" cy="8" r="2" /><circle cx="22" cy="8" r="2" /><circle cx="6" cy="20" r="2" /><circle cx="22" cy="20" r="2" /><path d="M14 14 L6 8" /><path d="M14 14 L22 8" /><path d="M14 14 L6 20" /><path d="M14 14 L22 20" /></>,
    neuron: <><circle cx="14" cy="14" r="3" /><path d="M14 11 L14 4" /><path d="M14 17 L14 24" /><path d="M11 14 L4 14" /><path d="M17 14 L24 14" /><path d="M11 11 L6 6" /><path d="M17 11 L22 6" /></>,
    sense: <><circle cx="14" cy="14" r="6" /><circle cx="14" cy="14" r="2" /><path d="M14 2 L14 6" /><path d="M14 22 L14 26" /></>,
    imagine: <><path d="M8 16 Q14 4 20 16" /><circle cx="14" cy="18" r="4" /></>,
    connect: <><circle cx="8" cy="14" r="3" /><circle cx="20" cy="14" r="3" /><path d="M11 14 L17 14" /><path d="M8 11 L8 6 L20 6 L20 11" /></>,
    spark: <path d="M14 2 L10 12 L14 12 L10 26 L18 10 L13 10 Z" />,
    focus: <><circle cx="14" cy="14" r="10" strokeDasharray="4 2" /><circle cx="14" cy="14" r="4" /><path d="M4 14 L10 14" /><path d="M18 14 L24 14" /><path d="M14 4 L14 10" /><path d="M14 18 L14 24" /></>,
    recall: <><path d="M6 14 Q6 6 14 6 Q22 6 22 14" /><path d="M6 14 Q6 22 14 22 Q22 22 22 14" /><path d="M10 14 L6 14 L6 18" /></>,
    engage: <><circle cx="14" cy="10" r="4" /><path d="M6 26 Q6 18 14 18 Q22 18 22 26" /></>,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DK, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.brain}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// BRAIN SVG with 5 glowing zones
// ═══════════════════════════════════════════════════════════════════════════
const BrainSVG: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.heavy);

  const zones = [
    { cx: 160, cy: 140, r: 35, color: CYN, label: "visuel" },
    { cx: 260, cy: 100, r: 30, color: PRI, label: "moteur" },
    { cx: 310, cy: 180, r: 32, color: GRN, label: "langage" },
    { cx: 200, cy: 220, r: 28, color: BLU, label: "mémoire" },
    { cx: 280, cy: 260, r: 30, color: "#ff6b6b", label: "émotion" },
  ];

  return (
    <svg viewBox="0 0 420 360" width={420} height={360}
      style={{
        position: "absolute",
        left: SL + 10,
        top: ST + 60,
        opacity: interpolate(drawP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${interpolate(drawP, [0, 1], [0.8, 1])})`,
      }}>
      <defs>
        {zones.map((z, i) => (
          <radialGradient key={`zg${i}`} id={`zoneGlow8_${i}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={z.color} stopOpacity="0.5" />
            <stop offset="100%" stopColor={z.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {/* Brain outline */}
      <path d="M80 200 Q60 160 70 120 Q80 80 120 70 Q150 60 170 80 Q180 60 210 55 Q250 50 270 70 Q300 50 330 70 Q370 90 370 140 Q380 180 360 210 Q340 250 300 270 Q260 300 210 300 Q160 300 130 275 Q90 250 80 200 Z"
        fill="none" stroke={SEC} strokeWidth="2.5" opacity={0.5 * drawP} />
      {/* Cortex folds */}
      <path d="M120 130 Q140 110 160 130 Q180 150 200 130" fill="none" stroke={SEC} strokeWidth="1.5" opacity={0.3 * drawP} />
      <path d="M200 130 Q220 110 240 130 Q260 150 280 130" fill="none" stroke={SEC} strokeWidth="1.5" opacity={0.3 * drawP} />
      <path d="M130 190 Q155 170 175 190 Q195 210 215 190" fill="none" stroke={SEC} strokeWidth="1.5" opacity={0.3 * drawP} />
      <path d="M215 190 Q240 170 265 190 Q290 210 315 190" fill="none" stroke={SEC} strokeWidth="1.5" opacity={0.3 * drawP} />
      {/* 5 glowing zones */}
      {zones.map((z, i) => {
        const zP = sp(fl, 6 + i * 3, FPS, SPRINGS.elastic);
        const pulse = 1 + Math.sin(fl * 0.12 + i) * 0.08 * zP;
        return (
          <g key={`zone${i}`}>
            <circle cx={z.cx} cy={z.cy} r={z.r * 1.6} fill={`url(#zoneGlow8_${i})`} opacity={0.7 * zP} />
            <circle cx={z.cx} cy={z.cy} r={z.r * pulse} fill={z.color} opacity={0.25 * zP} />
            <circle cx={z.cx} cy={z.cy} r={8 * zP} fill={z.color} opacity={0.8 * zP} />
            <text x={z.cx} y={z.cy - z.r - 6} textAnchor="middle"
              fontFamily="sans-serif" fontSize={11} fill={z.color} opacity={0.9 * zP}>{z.label}</text>
          </g>
        );
      })}
      {/* Story = 5 zones label */}
      <text x={210} y={340} textAnchor="middle" fontFamily="sans-serif" fontSize={14} fontWeight="bold"
        fill={PRI} opacity={drawP}>STORY = 5 zones actives</text>
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Brain hero + accent RIGHT
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1i8");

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
          <Ghost t="STORY" f={fl} s="g1i8" fs={340} x={SL + 10} y={340} r={-3} c={CYN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d8" />
          <BrainSVG frame={fl} delay={2} />
        </div>

        {/* Z3 — Text RIGHT-ALIGNED within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 920, left: 0, right: 0,
            background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.55) 100%)",
            height: 500,
          }} />
          <div style={{
            position: "absolute", top: 940, left: SL + 200, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "right",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          {/* Accent RIGHT */}
          <div style={{ position: "absolute", top: 970, left: SL, right: 1080 - SR, textAlign: "right" }}>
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
                }}>CERVEAU</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1065, left: SL, right: 1080 - SR, textAlign: "right",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [-20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              5 zones <span style={{ color: PRI }}>allumées</span>
            </span>
          </div>
          <div style={{
            position: "absolute", top: SB - 100, left: SL + 80, right: 1080 - SR + 80,
            display: "flex", justifyContent: "space-between",
          }}>
            {["cortex", "limbique", "mémoire"].map((t, i) => {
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
          <Bokeh f={fl} n={5} c={GRN} sd="bk1i8" />
        </div>
      </div>
      <LightLeak progress={llP} color={CYN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — "5 vs 2" dual counters — accent LEFT
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2i8");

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

  const c5P = sp(fl, 4, fps, SPRINGS.elastic);
  const c2P = sp(fl, 10, fps, SPRINGS.elastic);
  const val5 = Math.round(5 * c5P);
  const val2 = Math.round(2 * c2P);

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
          <Ghost t="5 VS 2" f={fl} s="g2i8" fs={260} x={SL + 20} y={280} r={4} c={PRI} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d8" />
          {/* Dual counters */}
          <div style={{
            position: "absolute", left: SL, right: 1080 - SR, top: ST + 100,
            display: "flex", alignItems: "center", justifyContent: "space-around",
          }}>
            {/* Story counter */}
            <div style={{ textAlign: "center", opacity: c5P }}>
              <div style={{
                fontFamily: mont, fontSize: 200, fontWeight: 800,
                color: PRI, textShadow: `${TS}, 0 0 60px ${PRI}50`,
                transform: `scale(${interpolate(c5P, [0, 1], [0.5, 1])})`,
                lineHeight: 1,
              }}>{val5}</div>
              <div style={{
                fontFamily: mont, fontSize: 22, fontWeight: 700, color: SEC,
                opacity: 0.7, marginTop: -10,
              }}>zones actives</div>
              <div style={{
                fontFamily: mont, fontSize: 16, fontWeight: 500, color: PRI,
                opacity: 0.8, marginTop: 6, textTransform: "uppercase", letterSpacing: 2,
              }}>storytelling</div>
            </div>
            {/* Divider */}
            <div style={{
              width: 2, height: 220,
              background: `linear-gradient(180deg, transparent, ${SEC}40, transparent)`,
            }} />
            {/* Facts counter */}
            <div style={{ textAlign: "center", opacity: c2P }}>
              <div style={{
                fontFamily: mont, fontSize: 200, fontWeight: 800,
                color: CYN, textShadow: `${TS}, 0 0 60px ${CYN}50`,
                transform: `scale(${interpolate(c2P, [0, 1], [0.5, 1])})`,
                lineHeight: 1,
              }}>{val2}</div>
              <div style={{
                fontFamily: mont, fontSize: 22, fontWeight: 700, color: SEC,
                opacity: 0.7, marginTop: -10,
              }}>zones actives</div>
              <div style={{
                fontFamily: mont, fontSize: 16, fontWeight: 500, color: CYN,
                opacity: 0.8, marginTop: 6, textTransform: "uppercase", letterSpacing: 2,
              }}>faits bruts</div>
            </div>
          </div>
        </div>
        {/* Z3 — Text LEFT, within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 900, left: SL, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "left",
            transform: `scaleX(${sp(fl, 12, fps, SPRINGS.snappy)})`, opacity: 0.5,
          }} />
          {/* Accent LEFT */}
          <div style={{ position: "absolute", top: 928, left: SL, width: SW }}>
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
                }}>MÉMOIRE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1025, left: SL, width: SW,
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              <span style={{ color: PRI }}>+150%</span> de rétention
            </span>
          </div>
          <div style={{
            position: "absolute", top: SB - 120, left: SL + 60, right: 1080 - SR + 60,
            height: 5, borderRadius: 3, background: `${SEC}10`,
          }}>
            <div style={{
              height: "100%", borderRadius: 3, width: `${c5P * 100}%`,
              background: `linear-gradient(90deg, ${GRN}, ${PRI})`,
            }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk2i8" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — Network: 14 story elements — accent CENTER
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3i8");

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
  const HUB_CX = 540, HUB_CY = 490, HUB_R = 160;
  const RADIUS = 280;

  const iconData = [
    { type: "brain", label: "cerveau" }, { type: "story", label: "récit" },
    { type: "memory", label: "mémoire" }, { type: "emotion", label: "émotion" },
    { type: "narrative", label: "narration" }, { type: "network", label: "réseau" },
    { type: "neuron", label: "neurone" }, { type: "sense", label: "sens" },
    { type: "imagine", label: "image" }, { type: "connect", label: "lien" },
    { type: "spark", label: "étincelle" }, { type: "focus", label: "focus" },
    { type: "recall", label: "rappel" }, { type: "engage", label: "engagement" },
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
          <Ghost t="RÉCIT" f={fl} s="g3i8" fs={340} x={SL + 80} y={900} r={5} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d8" />
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R - 20, top: HUB_CY - HUB_R - 20,
            width: (HUB_R + 20) * 2, height: (HUB_R + 20) * 2, borderRadius: "50%",
            border: `2.5px solid ${SEC}`, opacity: 0.6 * badgeP,
            transform: `scale(${interpolate(badgeP, [0, 1], [0, 1.04])})`,
          }} />
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R, top: HUB_CY - HUB_R,
            width: HUB_R * 2, height: HUB_R * 2, borderRadius: "50%",
            background: BLU, opacity: interpolate(hubP, [0, 1], [0, 0.85]),
            transform: `scale(${hubP})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 60px ${BLU}50, 0 0 120px ${BLU}25`,
          }}>
            <SvgIcon type="brain" size={100} />
          </div>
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
            const flt = noise2D(`n8i${i}`, fl * 0.03, i) * 3;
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
                  fontFamily: mont, fontSize: 16, fontWeight: 500,
                  color: SEC, opacity: 0.5 * labelP, marginTop: 2, whiteSpace: "nowrap",
                }}>{icon.label}</div>
              </div>
            );
          })}
        </div>
        {/* Z3 — Text CENTER within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1020, left: SL + 100, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "center",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1050, left: SL, right: 1080 - SR, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 68,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>STORYTELLING</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: SB - 80, left: SL + 60, right: 1080 - SR + 60,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>raconte</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i8" />
        </div>
      </div>
      <LightLeak progress={llP} color={GRN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const OliveNetworkIter8: React.FC = () => {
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
