/**
 * OliveNetworkIter4 — "Dunning-Kruger" (olive-network)
 * Iteration 4/5 — Subject: confiance/compétence/paradoxe
 *
 * Layouts:
 *   S1 = hero-center (DK curve SVG 550px) + text overlay below
 *   S2 = split vertical (two ProgressRings side by side)
 *   S3 = network full-canvas (12 icons, concentric badge hub, orthogonal connectors)
 *
 * Signature: orange/white two-tone, horizontal rule x2, vertical accent line,
 *   concentric circle badge, hub-spoke network (12 icons)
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

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const DK = "#0d1400";
const PRI = "#e8a012";
const SEC = "#ffffff";
const CYN = "#3dd8d8";
const GRN = "#5cb338";
const BLU = "#4a9edb";
const TS = "2px 3px 6px rgba(0,0,0,0.5)";
const OS = { stiffness: 120, damping: 18, mass: 0.8 };
const AG = `0 0 60px ${PRI}50, 0 0 120px ${PRI}25`;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}cX`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}cY`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}cR`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
const pxT = (z: number, c: { wX: number; wY: number }) => {
  const factor = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * factor}px, ${c.wY * factor}px)`;
};

// ─── Z1 GRID (shared) ──────────────────────────────────────────────────────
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

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Hero-center: DK Curve SVG 550px + text overlay below
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0, END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");

  // Camera open — enters from bottom
  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — up-left
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -200, eYv = eP * -300, eSv = 1 + eP * 0.1, eRv = eP * -1.5, eBv = eP * 18;

  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + eXv + skX;
  const camY = cam.wY + oY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // DK Curve draw animation
  const curveP = sp(fl, 3, fps, SPRINGS.heavy);
  const totalLen = 800;
  const dashOff = totalLen * (1 - curveP);

  // Accent "CONFIANCE"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const supP = sp(fl, 15, fps, SPRINGS.snappy);
  const ruleP = sp(fl, 8, fps, SPRINGS.snappy);
  const dotsP = sp(fl, 22, fps, SPRINGS.gentle);
  const labelP = sp(fl, 28, fps, SPRINGS.snappy);

  // DK curve path: confidence (Y inverted) vs competence (X)
  // Peak (Mt Stupid) at ~x=110, valley (Despair) at ~x=330, plateau (Mastery) at ~x=495
  const DK_PATH =
    "M 0,220 C 40,150 80,10 110,5 C 140,0 180,80 200,160 C 220,230 280,320 330,310 C 380,300 440,260 495,240 C 530,228 550,230 550,230";

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="DK" f={fl} s="g1i4" fs={500} x={200} y={300} r={-5} c={PRI} fontFamily={mont} />
          <div style={{
            position: "absolute", left: 540 - 280, top: 400, width: 560, height: 560,
            background: `radial-gradient(circle, ${PRI}10 0%, transparent 60%)`, borderRadius: "50%",
          }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
          {/* Axis lines for DK curve */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={245} y1={818} x2={815} y2={818} stroke={SEC} strokeWidth={1} opacity={0.25 * curveP} />
            <line x1={245} y1={555} x2={245} y2={818} stroke={SEC} strokeWidth={1} opacity={0.25 * curveP} />
          </svg>
        </div>

        {/* Z2 — DK Curve SVG hero */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d4" />

          {/* DK Curve SVG — 550px wide, centered */}
          <svg
            viewBox="0 0 550 340"
            width={550}
            height={340}
            style={{
              position: "absolute",
              left: 540 - 275,
              top: 478,
              overflow: "visible",
              opacity: interpolate(curveP, [0, 0.1], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <defs>
              <filter id="curve-glow-i4">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={CYN} floodOpacity="0.5" />
              </filter>
            </defs>
            {/* Background fill */}
            <path
              d={`${DK_PATH} L 550,340 L 0,340 Z`}
              fill={`${GRN}12`}
            />
            {/* Main curve */}
            <path
              d={DK_PATH}
              fill="none"
              stroke={CYN}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeDasharray={totalLen}
              strokeDashoffset={dashOff}
              filter="url(#curve-glow-i4)"
            />
            {/* Key point markers — appear as curve draws */}
            {curveP > 0.35 && (
              <circle cx={110} cy={5} r={6} fill={PRI}
                opacity={0.9 * Math.min(1, (curveP - 0.35) / 0.3)} />
            )}
            {curveP > 0.6 && (
              <circle cx={330} cy={310} r={6} fill={BLU}
                opacity={0.9 * Math.min(1, (curveP - 0.6) / 0.3)} />
            )}
            {/* Axis labels */}
            <text x={548} y={350} fill={SEC} fontSize={16} fontFamily={mont} fontWeight={500}
              opacity={0.5 * labelP} textAnchor="end">compétence →</text>
            <text x={-15} y={5} fill={SEC} fontSize={16} fontFamily={mont} fontWeight={500}
              opacity={0.5 * labelP} textAnchor="end"
              transform="rotate(-90 -15 5)">confiance ↑</text>
            {/* Point labels */}
            {labelP > 0.3 && (
              <>
                <text x={110} y={-12} fill={PRI} fontSize={15} fontFamily={mont} fontWeight={700}
                  opacity={Math.min(1, labelP)} textAnchor="middle">Mt Stupid</text>
                <text x={330} y={328} fill={BLU} fontSize={13} fontFamily={mont} fontWeight={700}
                  opacity={Math.min(1, labelP)} textAnchor="middle">Vallée du désespoir</text>
                <text x={495} y={226} fill={GRN} fontSize={14} fontFamily={mont} fontWeight={700}
                  opacity={Math.min(1, labelP)} textAnchor="middle">Maîtrise</text>
              </>
            )}
          </svg>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal rule */}
          <div style={{
            position: "absolute", top: 858, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`, opacity: 0.6,
          }} />

          {/* Accent "CONFIANCE" */}
          <div style={{ position: "absolute", top: 882, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 80,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>
                  CONFIANCE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "vs compétence" */}
          <div style={{
            position: "absolute", top: 985, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [25, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 44, color: SEC, textShadow: TS }}>
              vs <span style={{ color: PRI }}>compétence</span>
            </span>
          </div>

          {/* Lower filler — progress bar "débutant → expert" */}
          <div style={{
            position: "absolute", top: 1555, left: 200, right: 200,
            display: "flex", alignItems: "center", gap: 12,
            opacity: interpolate(dotsP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 18, color: PRI, opacity: 0.8, whiteSpace: "nowrap" }}>débutant</span>
            <div style={{ flex: 1, height: 3, borderRadius: 2, background: `${SEC}15`, position: "relative" }}>
              <div style={{
                position: "absolute", inset: 0, borderRadius: 2,
                background: `linear-gradient(90deg, ${PRI}, ${CYN})`,
                transform: `scaleX(${dotsP})`, transformOrigin: "left",
              }} />
            </div>
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 18, color: CYN, opacity: 0.8, whiteSpace: "nowrap" }}>expert</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk1i4" />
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
// SCENE 2 — Split vertical: Two ProgressRings (débutant 95% vs expert 35%)
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2");

  // Camera open — enters from left
  const oP = sp(fl, 0, fps, { stiffness: 110, damping: 16, mass: 0.9 });
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — right-down
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 280, eYv = eP * 200, eSv = 1 + eP * 0.1, eRv = eP * 1.5, eBv = eP * 18;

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

  // Rings spring
  const ringL = sp(fl, 4, fps, SPRINGS.elastic);
  const ringR = sp(fl, 8, fps, SPRINGS.elastic);

  const R_RING = 180;
  const RCY = 870;
  const LCX = 285, RCX = 795;
  const ringCirc = 2 * Math.PI * R_RING;

  // Accent "PARADOXE"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const supP = sp(fl, 18, fps, SPRINGS.snappy);
  const divP = sp(fl, 2, fps, SPRINGS.gentle);
  const pillPs = [
    sp(fl, 22, fps, SPRINGS.snappy),
    sp(fl, 26, fps, SPRINGS.snappy),
    sp(fl, 30, fps, SPRINGS.snappy),
  ];
  const pctLabelLOp = interpolate(ringL, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pctLabelROp = interpolate(ringR, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capLOp = interpolate(ringL, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capROp = interpolate(ringR, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="EGO" f={fl} s="g2i4" fs={380} x={-50} y={500} r={5} c={CYN} fontFamily={mont} />
          <div style={{
            position: "absolute", left: 540 - 300, top: 600, width: 600, height: 600,
            background: `radial-gradient(circle, ${CYN}08 0%, transparent 60%)`, borderRadius: "50%",
          }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>

        {/* Z2 — ProgressRings */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d4" />

          {/* Vertical accent divider */}
          <div style={{
            position: "absolute", left: 539, top: 660, width: 2, height: 440,
            background: SEC, transformOrigin: "top", transform: `scaleY(${divP})`, opacity: 0.3,
          }} />

          {/* SVG rings */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="ring-glow-l-i4">
                <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={CYN} floodOpacity="0.4" />
              </filter>
              <filter id="ring-glow-r-i4">
                <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={PRI} floodOpacity="0.4" />
              </filter>
            </defs>
            {/* Left ring bg */}
            <circle cx={LCX} cy={RCY} r={R_RING} fill="none" stroke={SEC} strokeWidth={3} opacity={0.08} />
            {/* Left ring — 95% cyan */}
            <circle cx={LCX} cy={RCY} r={R_RING} fill="none"
              stroke={CYN} strokeWidth={8}
              strokeDasharray={ringCirc}
              strokeDashoffset={ringCirc * (1 - 0.95 * ringL)}
              strokeLinecap="round"
              transform={`rotate(-90 ${LCX} ${RCY})`}
              filter="url(#ring-glow-l-i4)"
            />
            <circle cx={LCX} cy={RCY} r={R_RING - 30} fill={`${CYN}08`} opacity={ringL} />

            {/* Right ring bg */}
            <circle cx={RCX} cy={RCY} r={R_RING} fill="none" stroke={SEC} strokeWidth={3} opacity={0.08} />
            {/* Right ring — 35% orange */}
            <circle cx={RCX} cy={RCY} r={R_RING} fill="none"
              stroke={PRI} strokeWidth={8}
              strokeDasharray={ringCirc}
              strokeDashoffset={ringCirc * (1 - 0.35 * ringR)}
              strokeLinecap="round"
              transform={`rotate(-90 ${RCX} ${RCY})`}
              filter="url(#ring-glow-r-i4)"
            />
            <circle cx={RCX} cy={RCY} r={R_RING - 30} fill={`${PRI}06`} opacity={ringR} />
          </svg>

          {/* Pct labels inside rings */}
          <div style={{
            position: "absolute", left: LCX - 70, top: RCY - 44,
            width: 140, textAlign: "center", opacity: pctLabelLOp,
          }}>
            <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 64, color: CYN, textShadow: `0 0 30px ${CYN}50`, lineHeight: 1 }}>95%</div>
          </div>
          <div style={{
            position: "absolute", left: RCX - 70, top: RCY - 44,
            width: 140, textAlign: "center", opacity: pctLabelROp,
          }}>
            <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 64, color: PRI, textShadow: `0 0 30px ${PRI}50`, lineHeight: 1 }}>35%</div>
          </div>

          {/* Ring captions */}
          <div style={{
            position: "absolute", left: LCX - 100, top: RCY + R_RING + 18,
            width: 200, textAlign: "center", opacity: capLOp,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 28, color: CYN, textShadow: TS }}>débutant</span>
          </div>
          <div style={{
            position: "absolute", left: RCX - 100, top: RCY + R_RING + 18,
            width: 200, textAlign: "center", opacity: capROp,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 28, color: PRI, textShadow: TS }}>expert</span>
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Accent "PARADOXE" */}
          <div style={{ position: "absolute", top: 1130, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 80,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>
                  PARADOXE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support */}
          <div style={{
            position: "absolute", top: 1248, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [25, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, color: SEC, textShadow: TS }}>
              plus tu <span style={{ color: PRI }}>sais</span>, moins tu <span style={{ color: PRI }}>crois</span>
            </span>
          </div>

          {/* Pills */}
          <div style={{
            position: "absolute", top: 1430, left: 80, right: 80,
            display: "flex", justifyContent: "center", gap: 14,
          }}>
            {["débutant", "vs", "expert"].map((p, i) => (
              <div key={`pl${i}`} style={{
                background: i === 1 ? "transparent" : SEC,
                borderRadius: 4, padding: "5px 16px",
                border: i === 1 ? `1px solid ${SEC}40` : "1px solid rgba(0,0,0,0.15)",
                transform: `scale(${pillPs[i]})`,
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 500, fontSize: 22,
                  color: i === 1 ? `${SEC}80` : "#1a2600",
                }}>{p}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={CYN} sd="bk2i4" />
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
// SCENE 3 — Concentric badge center + network ring (12 icons, connectors)
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3");

  // Camera open — enters from right
  const oP = sp(fl, 0, fps, { stiffness: 100, damping: 20, mass: 1.0 });
  const oS = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });

  // Camera exit — gentle fade
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eSv = 1 - eP * 0.04;
  const eBv = eP * 6;
  const exitOp = 1 - eP;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + skX;
  const camY = cam.wY + oY + skY;
  const camR = cam.wR + oR;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const HUB_CX = 540, HUB_CY = 580;
  // Hub r=130 >= 100px (HARDCODED as required)
  const HUB_R = 130;
  const BADGE_R = 150;
  const ICON_R = 280;

  const hubP = sp(fl, 0, fps, SPRINGS.elastic);
  const outerP = sp(fl, 2, fps, SPRINGS.elastic);
  const hubScale = interpolate(hubP, [0, 1], [0, 1]);
  const outerScale = interpolate(outerP, [0, 1], [0, 1.05], { extrapolateRight: "clamp" });

  const icons = ["💡", "🎓", "🔍", "🧠", "❓", "📚", "🔬", "⚗️", "🎯", "🧩", "⚡", "🌱"];

  // Accent "DOUTE"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const supP = sp(fl, 20, fps, SPRINGS.snappy);
  const ruleP = sp(fl, 16, fps, SPRINGS.snappy);
  const barP = sp(fl, 24, fps, SPRINGS.gentle);

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="SAVOIR" f={fl} s="g3i4" fs={350} x={-100} y={600} r={-6} c={BLU} fontFamily={mont} />
          <div style={{
            position: "absolute", left: HUB_CX - 350, top: HUB_CY - 350, width: 700, height: 700,
            background: `radial-gradient(circle, ${BLU}12 0%, transparent 55%)`, borderRadius: "50%",
          }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>

        {/* Z2 — Badge + Network */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d4" />

          {/* SVG: outer ring + hub + connectors + icon circles */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="hub-glow-i4">
                <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor={BLU} floodOpacity="0.5" />
              </filter>
              <filter id="outer-glow-i4">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={SEC} floodOpacity="0.2" />
              </filter>
            </defs>

            {/* Outer concentric ring — white stroke, r=150 */}
            <circle
              cx={HUB_CX} cy={HUB_CY} r={BADGE_R}
              fill="none" stroke={SEC} strokeWidth={3}
              opacity={0.75 * outerScale}
              transform={`scale(${outerScale})`}
              style={{ transformOrigin: `${HUB_CX}px ${HUB_CY}px` }}
              filter="url(#outer-glow-i4)"
            />

            {/* Hub circle — blue, r=130 (HARDCODED >= 100px) */}
            <circle
              cx={HUB_CX} cy={HUB_CY} r={HUB_R}
              fill={BLU} fillOpacity={0.8}
              transform={`scale(${hubScale})`}
              style={{ transformOrigin: `${HUB_CX}px ${HUB_CY}px` }}
              filter="url(#hub-glow-i4)"
            />

            {/* 12 orthogonal connectors + icon circles */}
            {icons.map((_, i) => {
              const iP = sp(fl, 2 + i * 1.5, fps, SPRINGS.wobbly);
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * ICON_R;
              const ty = HUB_CY + Math.sin(angle) * ICON_R;

              // Orthogonal connector with 90° bend
              const connP = sp(fl, 6 + i * 1.8, fps, SPRINGS.gentle);
              const midX = HUB_CX + (tx - HUB_CX) * connP;
              const p2y = HUB_CY + (ty - HUB_CY) * connP;

              // Icon position (burst outward)
              const cx = HUB_CX + (tx - HUB_CX) * iP;
              const cy = HUB_CY + (ty - HUB_CY) * iP;

              return (
                <g key={`ic${i}`}>
                  {/* Connector with right-angle bend */}
                  <polyline
                    points={`${HUB_CX},${HUB_CY} ${midX},${HUB_CY} ${midX},${p2y}`}
                    fill="none" stroke={GRN} strokeWidth={1.5} opacity={0.45 * connP}
                  />
                  {/* Icon circle */}
                  <circle cx={cx} cy={cy} r={28 * iP} fill={SEC} opacity={0.9 * iP} />
                  <circle cx={cx} cy={cy} r={30 * iP} fill="none" stroke={GRN} strokeWidth={1} opacity={0.4 * iP} />
                </g>
              );
            })}
          </svg>

          {/* Hub "?" label */}
          <div style={{
            position: "absolute",
            left: HUB_CX - 30, top: HUB_CY - 46,
            width: 60, textAlign: "center",
            opacity: interpolate(hubP, [0.4, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `scale(${hubScale})`,
            transformOrigin: "center center",
          }}>
            <span style={{
              fontFamily: mont, fontWeight: 800, fontSize: 72, color: SEC,
              textShadow: `0 0 20px ${SEC}60`,
            }}>?</span>
          </div>

          {/* Icon emoji labels (floated on top) */}
          {icons.map((emoji, i) => {
            const iP = sp(fl, 2 + i * 1.5, fps, SPRINGS.wobbly);
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * ICON_R;
            const ty = HUB_CY + Math.sin(angle) * ICON_R;
            const flt = noise2D(`n3i4${i}`, fl * 0.03, i) * 3;
            return (
              <div key={`el${i}`} style={{
                position: "absolute",
                left: HUB_CX + (tx - HUB_CX) * iP - 14,
                top: HUB_CY + (ty - HUB_CY) * iP - 14 + flt,
                fontSize: 20,
                opacity: iP > 0.6 ? 1 : 0,
                transform: `scale(${iP})`,
              }}>
                {emoji}
              </div>
            );
          })}
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal rule */}
          <div style={{
            position: "absolute", top: 1060, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />

          {/* Accent "DOUTE" */}
          <div style={{ position: "absolute", top: 1085, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 88,
                  color: cFlash < 1 ? SEC : PRI,
                  textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>
                  DOUTE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* Support "engendre la connaissance" */}
          <div style={{
            position: "absolute", top: 1202, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [25, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, color: SEC, textShadow: TS }}>
              engendre la <span style={{ color: PRI }}>connaissance</span>
            </span>
          </div>

          {/* Lower filler — progress bar "ignorance → sagesse" */}
          <div style={{
            position: "absolute", top: 1540, left: 200, right: 200,
            opacity: interpolate(barP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.5, whiteSpace: "nowrap" }}>ignorance</span>
              <div style={{ flex: 1, height: 3, borderRadius: 2, background: `${SEC}15`, position: "relative" }}>
                <div style={{
                  position: "absolute", inset: 0, borderRadius: 2,
                  background: `linear-gradient(90deg, ${BLU}, ${GRN}, ${PRI})`,
                  transform: `scaleX(${barP})`, transformOrigin: "left",
                }} />
              </div>
              <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: PRI, opacity: 0.8, whiteSpace: "nowrap" }}>sagesse</span>
            </div>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i4" />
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
export const OliveNetworkIter4: React.FC = () => {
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
