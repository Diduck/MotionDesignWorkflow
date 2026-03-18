/**
 * OliveNetworkIter10 — "Lumière & productivité" (olive-network)
 * Iteration 9/10 — SAFE ZONE: left≥108, right≤972, top≥192, bottom≤1728
 *
 * Layouts: S1=color temperature gradient hero (5000K→2700K) accent CENTER,
 *   S2=split morning cool blue vs evening warm orange accent RIGHT,
 *   S3=network of circadian elements (14 icons) accent LEFT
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
    sun: <><circle cx="14" cy="14" r="5" /><path d="M14 2 L14 6" /><path d="M14 22 L14 26" /><path d="M2 14 L6 14" /><path d="M22 14 L26 14" /><path d="M5 5 L8 8" /><path d="M20 20 L23 23" /><path d="M5 23 L8 20" /><path d="M20 8 L23 5" /></>,
    moon: <path d="M20 14 Q20 22 12 22 Q4 22 4 14 Q4 6 12 6 Q8 6 8 14 Q8 22 20 14 Z" />,
    bulb: <><path d="M10 20 L18 20" /><path d="M11 23 L17 23" /><path d="M14 26 L14 23" /><path d="M10 20 Q4 16 4 10 Q4 2 14 2 Q24 2 24 10 Q24 16 18 20" /></>,
    clock: <><circle cx="14" cy="14" r="10" /><path d="M14 8 L14 14 L18 16" /></>,
    eye: <><path d="M2 14 Q8 6 14 6 Q20 6 26 14 Q20 22 14 22 Q8 22 2 14 Z" /><circle cx="14" cy="14" r="4" /></>,
    wave: <path d="M4 14 C8 8 10 20 14 14 C18 8 20 20 24 14" />,
    body: <><path d="M14 6 L14 16" /><circle cx="14" cy="3" r="2" /><path d="M8 22 L14 16 L20 22" /><path d="M6 12 L14 10 L22 12" /></>,
    energy: <path d="M16 2 L8 14 L14 14 L12 26 L20 14 L14 14 Z" />,
    focus: <><circle cx="14" cy="14" r="10" strokeDasharray="4 2" /><circle cx="14" cy="14" r="4" /></>,
    sleep: <><path d="M6 14 Q6 8 14 6 Q22 4 22 12 Q22 20 14 20 Q10 20 10 16" /><path d="M4 18 L10 18" /><path d="M4 22 L14 22" /></>,
    spectrum: <><path d="M4 20 L24 20" /><path d="M4 20 L4 6" /><path d="M6 18 Q10 10 14 14 Q18 18 22 8" /></>,
    melanin: <><circle cx="14" cy="14" r="6" /><circle cx="14" cy="14" r="2" /><path d="M8 8 L11 11" /><path d="M17 11 L20 8" /><path d="M8 20 L11 17" /><path d="M17 17 L20 20" /></>,
    cortisol: <><circle cx="14" cy="14" r="8" /><path d="M14 6 L14 14 L20 10" /></>,
    rhythm: <path d="M2 14 L6 14 L8 6 L10 22 L12 10 L14 18 L16 12 L18 20 L20 8 L22 14 L26 14" />,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DK, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.sun}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Color temperature gradient hero + accent CENTER
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1i9");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [0.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 0; const eYv = eP * -350; const eSv = 1 + eP * 0.12;
  const eRv = eP * 1; const eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + eXv + skX;
  const camY = cam.wY + oY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const gradP = sp(fl, 4, fps, { stiffness: 40, damping: 14, mass: 1.5 });
  const ruleP = sp(fl, 8, fps, SPRINGS.snappy);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, SPRINGS.snappy);

  const COOL = "#b8d4ff";
  const WARM = "#ff9240";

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
          <Ghost t="5000K" f={fl} s="g1i10" fs={300} x={SL + 10} y={300} r={-3} c={COOL} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d10" />
          {/* Color temperature gradient bar */}
          <div style={{
            position: "absolute",
            left: SL,
            top: ST + 80,
            width: SW,
            height: 420,
            borderRadius: 16,
            background: `linear-gradient(90deg, ${COOL} 0%, #ffffff 40%, #ffe0a0 70%, ${WARM} 100%)`,
            opacity: gradP,
            boxShadow: `0 0 80px ${WARM}40`,
          }} />
          {/* Kelvin scale markers */}
          {[
            { k: "5000K", x: SL + 20, label: "MATIN", color: COOL },
            { k: "4000K", x: SL + SW * 0.33, label: "MIDI", color: SEC },
            { k: "3000K", x: SL + SW * 0.66, label: "APRÈS-MIDI", color: "#ffe0a0" },
            { k: "2700K", x: SR - 80, label: "SOIR", color: WARM },
          ].map((m, i) => {
            const mP = sp(fl, 6 + i * 3, fps, SPRINGS.snappy);
            return (
              <div key={m.k} style={{
                position: "absolute", left: m.x, top: ST + 520,
                opacity: mP, transform: `translateY(${interpolate(mP, [0, 1], [10, 0])}px)`,
                textAlign: "center", width: 90,
              }}>
                <div style={{ fontFamily: mont, fontSize: 20, fontWeight: 800, color: m.color, textShadow: TS }}>{m.k}</div>
                <div style={{ fontFamily: mont, fontSize: 13, fontWeight: 500, color: SEC, opacity: 0.6 }}>{m.label}</div>
              </div>
            );
          })}
          {/* Sun icons: cool sun left, warm sun right */}
          <div style={{
            position: "absolute", left: SL + 20, top: ST + 100,
            opacity: gradP,
          }}>
            <svg width={60} height={60} viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="12" fill="none" stroke={COOL} strokeWidth="3" />
              {[0,45,90,135,180,225,270,315].map(a => (
                <line key={a}
                  x1={30 + Math.cos(a * Math.PI / 180) * 16}
                  y1={30 + Math.sin(a * Math.PI / 180) * 16}
                  x2={30 + Math.cos(a * Math.PI / 180) * 24}
                  y2={30 + Math.sin(a * Math.PI / 180) * 24}
                  stroke={COOL} strokeWidth="2.5" />
              ))}
            </svg>
          </div>
          <div style={{
            position: "absolute", left: SR - 80, top: ST + 100,
            opacity: gradP,
          }}>
            <svg width={60} height={60} viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="16" fill={WARM} opacity="0.3" />
              <circle cx="30" cy="30" r="10" fill="none" stroke={WARM} strokeWidth="3" />
              {[0,60,120,180,240,300].map(a => (
                <line key={a}
                  x1={30 + Math.cos(a * Math.PI / 180) * 14}
                  y1={30 + Math.sin(a * Math.PI / 180) * 14}
                  x2={30 + Math.cos(a * Math.PI / 180) * 22}
                  y2={30 + Math.sin(a * Math.PI / 180) * 22}
                  stroke={WARM} strokeWidth="2.5" />
              ))}
            </svg>
          </div>
        </div>

        {/* Z3 — Text CENTER within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 890, left: SL + 100, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "center",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          {/* Accent CENTER */}
          <div style={{ position: "absolute", top: 920, left: SL, right: 1080 - SR, textAlign: "center" }}>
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
                }}>TEMPÉRATURE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1015, left: SL, right: 1080 - SR, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 34, color: SEC, textShadow: TS }}>
              <span style={{ color: COOL }}>cool matin</span> → <span style={{ color: WARM }}>chaud soir</span>
            </span>
          </div>
          <div style={{
            position: "absolute", top: SB - 100, left: SL + 80, right: 1080 - SR + 80,
            display: "flex", justifyContent: "space-between",
          }}>
            {["5000K matin", "productivité", "2700K soir"].map((t, i) => {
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
          <Bokeh f={fl} n={5} c={BLU} sd="bk1i10" />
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
// SCENE 2 — Split morning (cool blue) vs evening (warm orange) — accent RIGHT
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2i9");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -300; const eYv = eP * 200; const eSv = 1 + eP * 0.1;
  const eRv = eP * -1.5; const eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const leftP = sp(fl, 4, fps, SPRINGS.snappy);
  const rightP = sp(fl, 8, fps, SPRINGS.snappy);

  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 14, fps, SPRINGS.snappy);

  const COOL = "#b8d4ff";
  const WARM = "#ff9240";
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
          <Ghost t="RYTHME" f={fl} s="g2i10" fs={290} x={SL + 30} y={280} r={4} c={PRI} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d10" />
          {/* Divider */}
          <div style={{
            position: "absolute", left: midX - 1, top: ST + 60, width: 2,
            height: SB - ST - 120,
            background: `linear-gradient(180deg, transparent, ${SEC}30, transparent)`,
          }} />
          {/* Morning — cool blue wireframe */}
          <div style={{
            position: "absolute", left: SL + 10, top: ST + 50,
            width: midX - SL - 20, height: 580,
            opacity: leftP,
            transform: `translateX(${interpolate(leftP, [0, 1], [-30, 0])}px)`,
          }}>
            <svg viewBox="0 0 380 460" width="100%" height="100%">
              <defs>
                <radialGradient id="coolGlow9" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor={COOL} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={COOL} stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="190" cy="230" rx="160" ry="200" fill="url(#coolGlow9)" />
              {/* Desk wireframe */}
              <rect x="60" y="160" width="260" height="180" fill="none" stroke={COOL} strokeWidth="2" opacity="0.7" />
              <rect x="80" y="60" width="220" height="120" fill="none" stroke={COOL} strokeWidth="1.5" opacity="0.5" />
              {/* Monitor */}
              <rect x="120" y="80" width="140" height="90" fill="none" stroke={COOL} strokeWidth="1.5" rx="4" opacity="0.8" />
              <line x1="190" y1="170" x2="190" y2="190" stroke={COOL} strokeWidth="1.5" opacity="0.5" />
              <line x1="160" y1="190" x2="220" y2="190" stroke={COOL} strokeWidth="1.5" opacity="0.5" />
              {/* Code lines */}
              {[0,1,2,3].map(i => (
                <rect key={i} x="130" y={95 + i * 18} width={60 + i * 10} height="6" rx="3"
                  fill={COOL} opacity={0.4} />
              ))}
              {/* Energy arrows up */}
              <path d="M190 420 L190 380" stroke={COOL} strokeWidth="2" strokeDasharray="8 4" />
              <path d="M182 390 L190 380 L198 390" fill="none" stroke={COOL} strokeWidth="2" />
              <text x="190" y="445" textAnchor="middle" fontFamily="sans-serif" fontSize="18" fontWeight="bold" fill={COOL}>5000K</text>
              <text x="190" y="462" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fill={COOL} opacity="0.7">MATIN — FOCUS</text>
            </svg>
          </div>
          {/* Evening — warm orange wireframe */}
          <div style={{
            position: "absolute", left: midX + 10, top: ST + 50,
            width: SR - midX - 10, height: 580,
            opacity: rightP,
            transform: `translateX(${interpolate(rightP, [0, 1], [30, 0])}px)`,
          }}>
            <svg viewBox="0 0 360 460" width="100%" height="100%">
              <defs>
                <radialGradient id="warmGlow9" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor={WARM} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={WARM} stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="180" cy="230" rx="150" ry="200" fill="url(#warmGlow9)" />
              {/* Couch / sofa wireframe */}
              <rect x="40" y="200" width="280" height="120" fill="none" stroke={WARM} strokeWidth="2" rx="8" opacity="0.7" />
              <rect x="40" y="160" width="40" height="140" fill="none" stroke={WARM} strokeWidth="1.5" rx="4" opacity="0.6" />
              <rect x="280" y="160" width="40" height="140" fill="none" stroke={WARM} strokeWidth="1.5" rx="4" opacity="0.6" />
              {/* Lamp */}
              <path d="M280 120 L300 80 L260 80 Z" fill="none" stroke={WARM} strokeWidth="1.5" opacity="0.5" />
              <line x1="280" y1="120" x2="280" y2="160" stroke={WARM} strokeWidth="1.5" opacity="0.5" />
              {/* Glow from lamp */}
              <ellipse cx="280" cy="80" rx="40" ry="20" fill={WARM} opacity="0.1" />
              {/* Sleep ZZZ */}
              <text x="140" y="270" fontFamily="sans-serif" fontSize="28" fontWeight="bold" fill={WARM} opacity="0.6">zzz</text>
              <text x="180" y="445" textAnchor="middle" fontFamily="sans-serif" fontSize="18" fontWeight="bold" fill={WARM}>2700K</text>
              <text x="180" y="462" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fill={WARM} opacity="0.7">SOIR — DÉTENTE</text>
            </svg>
          </div>
        </div>
        {/* Z3 — Text RIGHT within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 940, left: SL + 200, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "right",
            transform: `scaleX(${sp(fl, 12, fps, SPRINGS.snappy)})`, opacity: 0.5,
          }} />
          {/* Accent RIGHT */}
          <div style={{ position: "absolute", top: 968, left: SL, right: 1080 - SR, textAlign: "right" }}>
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
                }}>TYPO</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1065, left: SL, right: 1080 - SR, textAlign: "right",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [-20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 34, color: SEC, textShadow: TS }}>
              ton corps <span style={{ color: PRI }}>suit</span>
            </span>
          </div>
          <div style={{
            position: "absolute", top: SB - 100, left: SL + 80, right: 1080 - SR + 80,
            display: "flex", justifyContent: "space-between",
          }}>
            {["mélatonine", "cortisol", "rythme"].map((t, i) => {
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
          <Bokeh f={fl} n={5} c={PRI} sd="bk2i10" />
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
// SCENE 3 — Network: 14 circadian elements — accent LEFT
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3i9");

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
    { type: "sun", label: "lumière" }, { type: "moon", label: "nuit" },
    { type: "bulb", label: "lampe" }, { type: "clock", label: "horloge" },
    { type: "eye", label: "vision" }, { type: "wave", label: "onde" },
    { type: "body", label: "corps" }, { type: "energy", label: "énergie" },
    { type: "focus", label: "focus" }, { type: "sleep", label: "sommeil" },
    { type: "spectrum", label: "spectre" }, { type: "melanin", label: "mélanine" },
    { type: "cortisol", label: "cortisol" }, { type: "rhythm", label: "rythme" },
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
          <Ghost t="CIRCADIEN" f={fl} s="g3i10" fs={260} x={SL + 20} y={900} r={5} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d10" />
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
            <SvgIcon type="sun" size={100} />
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
            const flt = noise2D(`n10i${i}`, fl * 0.03, i) * 3;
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
        {/* Z3 — Text LEFT within safe zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1010, left: SL, width: SW - 200, height: 2,
            background: SEC, transformOrigin: "left",
            transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1040, left: SL, width: SW }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 64,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>DESIGN</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: SB - 80, left: SL + 60, right: 1080 - SR + 60,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>principes</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i10" />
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
export const OliveNetworkIter10: React.FC = () => {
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
