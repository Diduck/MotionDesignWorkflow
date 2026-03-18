/**
 * OliveNetworkIter3 — "La statistique est un outil politique" (olive-network)
 * Iteration 3/5 — Subject: données/manipulation/vérité
 * Learnings: hub 120px+, SVG pictogram icons (not emoji), strict orthogonal connectors,
 *   shorter holds with micro-animations
 *
 * Layouts:
 *   S1 = text-over-visual (ascending line graph fullscreen + text overlay)
 *   S2 = split-vertical (dual bar charts — same data, different framing)
 *   S3 = network full-canvas (12 SVG pictogram icons, large hub 120px)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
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
const DK = "#0d1400";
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

// ─── SVG PICTOGRAM ICONS for network ─────────────────────────────────────
const SvgIcon: React.FC<{ type: string; size: number }> = ({ type, size }) => {
  const s = size * 0.5; // icon path area within circle
  const icons: Record<string, React.ReactNode> = {
    chart: <><path d="M6 18 L6 10 L10 10 L10 18" /><path d="M12 18 L12 6 L16 6 L16 18" /><path d="M18 18 L18 12 L22 12 L22 18" /></>,
    eye: <><ellipse cx="14" cy="14" rx="8" ry="5" /><circle cx="14" cy="14" r="3" /></>,
    filter: <><path d="M4 6 L24 6 L16 14 L16 22 L12 20 L12 14 Z" /></>,
    scale: <><path d="M14 4 L14 24" /><path d="M6 10 L14 6 L22 10" /><path d="M4 10 L4 14 Q4 16 6 16 L8 16" /><path d="M24 10 L24 14 Q24 16 22 16 L20 16" /></>,
    target: <><circle cx="14" cy="14" r="10" /><circle cx="14" cy="14" r="6" /><circle cx="14" cy="14" r="2" /></>,
    graph: <><polyline points="4,20 8,14 12,16 16,8 20,10 24,4" /></>,
    lock: <><rect x="8" y="12" width="12" height="10" rx="2" /><path d="M10 12 L10 8 Q10 4 14 4 Q18 4 18 8 L18 12" /></>,
    question: <><path d="M10 10 Q10 6 14 6 Q18 6 18 10 Q18 13 14 14 L14 16" /><circle cx="14" cy="20" r="1.5" /></>,
    megaphone: <><path d="M4 12 L4 16 L8 16 L16 22 L16 6 L8 12 Z" /><path d="M18 10 Q22 14 18 18" /></>,
    pie: <><circle cx="14" cy="14" r="10" /><path d="M14 14 L14 4 A10 10 0 0 1 23 18 Z" /></>,
    arrow: <><path d="M4 20 L20 4" /><path d="M12 4 L20 4 L20 12" /></>,
    brain: <><path d="M14 22 L14 14 Q8 14 8 10 Q8 6 12 5 Q10 4 10 2 Q14 0 16 2 Q18 4 16 5 Q20 6 20 10 Q20 14 14 14" /></>,
  };
  return (
    <svg viewBox="0 0 28 28" width={s} height={s}
      style={{ fill: "none", stroke: DK, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }}>
      {icons[type] ?? icons.chart}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Hook: Ascending line graph + text overlay
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp", easing: eOut });
  const oY = interpolate(oP, [0, 1], [40, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [1.2, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 300, eYv = eP * -200, eSv = 1 + eP * 0.1, eRv = eP * 1.5, eBv = eP * 18;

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

  // Line graph draw
  const graphP = sp(fl, 2, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const pts = [
    [80, 700], [200, 650], [320, 620], [440, 500], [560, 480],
    [680, 350], [800, 300], [920, 200], [1000, 180],
  ];
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const totalLen = 1400;

  // Horizontal rule
  const ruleP = sp(fl, 8, fps, SPRINGS.snappy);
  // Accent "DONNÉES"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Support
  const supP = sp(fl, 14, fps, SPRINGS.snappy);
  // Micro-events during hold: data points appearing
  const dotStarts = [26, 30, 34, 38, 42];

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
          <Ghost t="DATA" f={fl} s="g1i3" fs={400} x={-60} y={300} r={-4} c={CYN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s1d3" />
          {/* Line graph — fullscreen hero */}
          <svg width={1080} height={800} style={{ position: "absolute", left: 0, top: 250 }}>
            <defs>
              <linearGradient id="graphFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CYN} stopOpacity="0.2" />
                <stop offset="100%" stopColor={CYN} stopOpacity="0" />
              </linearGradient>
              <filter id="graphGlow">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={CYN} floodOpacity="0.4" />
              </filter>
            </defs>
            {/* Fill area */}
            <path d={`${pathD} L1000,750 L80,750 Z`} fill="url(#graphFill)"
              opacity={interpolate(graphP, [0, 0.5], [0, 0.6], { extrapolateRight: "clamp" })} />
            {/* Line */}
            <path d={pathD} fill="none" stroke={CYN} strokeWidth={3}
              strokeDasharray={totalLen} strokeDashoffset={totalLen * (1 - graphP)}
              strokeLinecap="round" filter="url(#graphGlow)" />
            {/* Axes */}
            <line x1={80} y1={750} x2={1000} y2={750} stroke={SEC} strokeWidth={1} opacity={0.2} />
            <line x1={80} y1={150} x2={80} y2={750} stroke={SEC} strokeWidth={1} opacity={0.2} />
            {/* Data point dots appearing progressively during hold */}
            {pts.map((p, i) => {
              const dotP = sp(fl, dotStarts[Math.min(i, dotStarts.length - 1)] ?? 42, fps, SPRINGS.snappy);
              return (
                <circle key={`dp${i}`} cx={p[0]} cy={p[1]} r={5 * dotP}
                  fill={i === pts.length - 1 ? PRI : CYN} opacity={0.8 * dotP} />
              );
            })}
          </svg>
        </div>
        {/* Z3 — Text overlay (on scrim) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Scrim for text contrast */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 900, height: 500,
            background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 30%, rgba(0,0,0,0.55) 100%)",
          }} />
          <div style={{
            position: "absolute", top: 950, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`,
          }} />
          <div style={{ position: "absolute", top: 980, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 78,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>DONNÉES</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1090, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [25, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 40, color: SEC, textShadow: TS }}>
              ne <span style={{ color: PRI }}>mentent</span> pas
            </span>
          </div>
          {/* Lower filler — axis labels */}
          <div style={{
            position: "absolute", top: 1500, left: 150, right: 150,
            display: "flex", justifyContent: "space-between", opacity: 0.4,
          }}>
            {["Q1", "Q2", "Q3", "Q4"].map((q, i) => {
              const qP = sp(fl, 32 + i * 3, fps, SPRINGS.snappy);
              return (
                <span key={q} style={{
                  fontFamily: mont, fontWeight: 500, fontSize: 18, color: SEC,
                  opacity: qP, transform: `translateY(${interpolate(qP, [0, 1], [10, 0])}px)`,
                }}>{q}</span>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={CYN} sd="bk1i3" />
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
// SCENE 2 — Split: Same data, two bar charts with different framing
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [70, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [-1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -350, eYv = eP * 200, eSv = 1 - eP * 0.05, eRv = eP * -2, eBv = eP * 16;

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

  // Two charts with same data but different Y-axis ranges
  const data = [42, 44, 43, 45, 46]; // actual values
  const chart1Max = 50; // truncated axis: looks like big growth
  const chart2Max = 100; // full axis: looks flat

  const vlP = sp(fl, 2, fps, SPRINGS.gentle);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 16, fps, SPRINGS.snappy);

  // Labels appearing progressively
  const labelStarts = [24, 28, 32, 36];

  const renderChart = (
    left: number, maxVal: number, label: string, color: string, startDelay: number,
  ) => {
    const chartH = 350;
    const barW = 50;
    return (
      <div style={{ position: "absolute", left, top: 300, width: 420, height: chartH + 60 }}>
        {/* Title */}
        <div style={{
          fontFamily: mont, fontWeight: 700, fontSize: 24, color: SEC,
          textAlign: "center", marginBottom: 8, textShadow: TS,
          opacity: sp(fl, startDelay, fps, SPRINGS.snappy),
        }}>
          {label}
        </div>
        {/* Chart area */}
        <div style={{ position: "relative", width: 420, height: chartH }}>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 1, background: SEC, opacity: 0.2 }} />
          <div style={{ position: "absolute", left: 0, bottom: 0, width: 1, height: "100%", background: SEC, opacity: 0.2 }} />
          {data.map((v, i) => {
            const bP = sp(fl, startDelay + 4 + i * 3, fps, SPRINGS.elastic);
            const h = (v / maxVal) * chartH;
            return (
              <div key={`b${i}`} style={{
                position: "absolute", bottom: 2, left: 30 + i * 80, width: barW,
                height: h * bP, background: color,
                borderRadius: "3px 3px 0 0", transformOrigin: "bottom",
              }} />
            );
          })}
          {/* Y-axis labels */}
          <div style={{
            position: "absolute", left: -30, top: 0,
            fontFamily: mont, fontSize: 14, color: SEC, opacity: 0.3,
          }}>{maxVal}</div>
          <div style={{
            position: "absolute", left: -30, bottom: -5,
            fontFamily: mont, fontSize: 14, color: SEC, opacity: 0.3,
          }}>0</div>
        </div>
      </div>
    );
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
          <Ghost t="STATS" f={fl} s="g2i3" fs={350} x={700} y={200} r={5} c={PRI} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s2d3" />
          {/* Left chart: truncated axis (deceptive) */}
          {renderChart(60, chart1Max, "↑ Croissance!", CYN, 2)}
          {/* Right chart: full axis (honest) */}
          {renderChart(560, chart2Max, "→ Stagnation.", `${PRI}80`, 6)}
          {/* VS divider */}
          <div style={{
            position: "absolute", left: 490, top: 420, width: 60, textAlign: "center",
            fontFamily: mont, fontWeight: 800, fontSize: 32, color: PRI, textShadow: TS,
            opacity: sp(fl, 10, fps, SPRINGS.snappy),
          }}>vs</div>
          {/* Vertical line between charts */}
          <div style={{
            position: "absolute", left: 518, top: 280, width: 2, height: 420,
            background: SEC, transformOrigin: "top", transform: `scaleY(${vlP})`, opacity: 0.2,
          }} />
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 820, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 60,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>MANIPULÉES</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 910, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 36, color: SEC, textShadow: TS }}>
              mêmes <span style={{ color: PRI }}>données</span>, deux histoires
            </span>
          </div>
          {/* Horizontal rule */}
          <div style={{
            position: "absolute", top: 975, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "center", transform: `scaleX(${sp(fl, 14, fps, SPRINGS.snappy)})`, opacity: 0.5,
          }} />
          {/* Lower labels appearing progressively */}
          <div style={{
            position: "absolute", top: 1500, left: 100, right: 100,
            display: "flex", justifyContent: "space-between",
          }}>
            {["axe tronqué", "échelle complète", "même donnée", "2 vérités"].map((t, i) => {
              const lP = sp(fl, labelStarts[i], fps, SPRINGS.snappy);
              return (
                <span key={t} style={{
                  fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC,
                  opacity: 0.45 * lP, background: `${SEC}10`, borderRadius: 3, padding: "2px 8px",
                }}>{t}</span>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk2i3" />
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
// SCENE 3 — Network: "POLITIQUE" + 12 SVG pictogram icons, large hub
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [80, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eSv = 1 - eP * 0.04;
  const eBv = eP * 6;
  const exitOp = 1 - eP;

  const IMPACT = 16;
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

  // Large hub (120px radius)
  const hubP = sp(fl, 0, fps, SPRINGS.elastic);
  const badgeP = sp(fl, 26, fps, SPRINGS.elastic);
  const HUB_CX = 540, HUB_CY = 520, HUB_R = 120, RADIUS = 300;

  const iconTypes = ["chart", "eye", "filter", "scale", "target", "graph", "lock", "question", "megaphone", "pie", "arrow", "brain"];

  const ruleP = sp(fl, 10, fps, SPRINGS.snappy);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supP = sp(fl, 20, fps, SPRINGS.snappy);

  // Icon pulse wave during hold (micro-animation)
  const pulseWave = (i: number) => {
    const waveFrame = fl - 30;
    if (waveFrame < 0) return 1;
    const dist = ((waveFrame * 0.8) - i) % 12;
    return 1 + (dist >= 0 && dist < 3 ? Math.sin(dist * Math.PI / 3) * 0.08 : 0);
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
          <Ghost t="OUTIL" f={fl} s="g3i3" fs={350} x={200} y={900} r={6} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={10} c={SEC} sp={0.3} sd="s3d3" />

          {/* Concentric badge outer ring (signature — now LARGE) */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R - 30, top: HUB_CY - HUB_R - 30,
            width: (HUB_R + 30) * 2, height: (HUB_R + 30) * 2, borderRadius: "50%",
            border: `2.5px solid ${SEC}`,
            transform: `scale(${interpolate(badgeP, [0, 1], [0, 1.06])})`,
            opacity: 0.6 * badgeP,
          }} />

          {/* Hub — LARGE 120px radius, opaque blue */}
          <div style={{
            position: "absolute", left: HUB_CX - HUB_R, top: HUB_CY - HUB_R,
            width: HUB_R * 2, height: HUB_R * 2, borderRadius: "50%",
            background: BLU, opacity: interpolate(hubP, [0, 1], [0, 0.8]),
            transform: `scale(${hubP})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 60px ${BLU}50, 0 0 120px ${BLU}25`,
          }}>
            <SvgIcon type="filter" size={80} />
          </div>

          {/* 12 SVG pictogram icons + orthogonal connectors */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {iconTypes.map((_, i) => {
              const iP = sp(fl, 3 + i * 1.2, fps, SPRINGS.wobbly);
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * RADIUS;
              const ty = HUB_CY + Math.sin(angle) * RADIUS;
              // Strict orthogonal: horizontal then vertical
              const connP = sp(fl, 6 + i * 1.5, fps, SPRINGS.gentle);
              return (
                <g key={`c${i}`}>
                  <polyline
                    points={`${HUB_CX},${HUB_CY} ${HUB_CX + (tx - HUB_CX) * connP},${HUB_CY} ${tx},${HUB_CY + (ty - HUB_CY) * connP}`}
                    fill="none" stroke={GRN} strokeWidth={1.5} opacity={0.45 * connP}
                    strokeLinecap="round" strokeLinejoin="round"
                  />
                  <circle cx={HUB_CX + (tx - HUB_CX) * iP} cy={HUB_CY + (ty - HUB_CY) * iP}
                    r={26 * iP} fill={SEC} opacity={0.92 * iP} />
                </g>
              );
            })}
          </svg>
          {/* Icon SVG pictograms rendered on top */}
          {iconTypes.map((type, i) => {
            const iP = sp(fl, 3 + i * 1.2, fps, SPRINGS.wobbly);
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * RADIUS;
            const ty = HUB_CY + Math.sin(angle) * RADIUS;
            const flt = noise2D(`n3i${i}`, fl * 0.03, i) * 3;
            const pw = pulseWave(i);
            return (
              <div key={`ei${i}`} style={{
                position: "absolute",
                left: (HUB_CX + (tx - HUB_CX) * iP) - 15,
                top: (HUB_CY + (ty - HUB_CY) * iP) - 15 + flt,
                opacity: iP > 0.6 ? 1 : 0,
                transform: `scale(${iP * pw})`,
              }}>
                <SvgIcon type={type} size={30} />
              </div>
            );
          })}
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1020, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 1050, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 72,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>POLITIQUE</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1160, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [20, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 38, color: SEC, textShadow: TS }}>
              un <span style={{ color: PRI }}>outil</span> politique
            </span>
          </div>
          {/* Lower filler */}
          <div style={{
            position: "absolute", top: 1550, left: 200, right: 200,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>data</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={GRN} sd="bk3i3" />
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
export const OliveNetworkIter3: React.FC = () => {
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
