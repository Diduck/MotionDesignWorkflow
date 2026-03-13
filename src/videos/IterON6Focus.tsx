/**
 * IterON6Focus — "Multitasking kills productivity" (olive-network)
 * FINAL iteration: ALL rules 17-35 applied
 * KEY FIXES:
 * - Rule 34: 2-frame scene overlap (NO empty frames)
 * - Rule 35: lower filler visible (opacity ≥0.4, dots ≥10px)
 * - Rule 29/33: 3 different layouts:
 *   S1 = text-over-visual (brain bg + overlay band)
 *   S2 = full-bleed-stat (giant 400%)
 *   S3 = split-vertical (flow diagram left + text right)
 * - Rule 31: Ghost/Dots/Bokeh inside contentOp
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, TextScramble, CounterRoll, SplitReveal,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: mont } = loadMontserrat("normal", {
  weights: ["500", "700", "800"], subsets: ["latin"],
});

const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const PRI = "#e8a012";
const SEC = "#ffffff";
const CYN = "#3dd8d8";
const GRN = "#5cb338";
const BLU = "#4a9edb";
const FPS = 24;
const TS = "2px 3px 6px rgba(0,0,0,0.5)";
const OS = { stiffness: 120, damping: 18, mass: 0.8 };

const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}cX`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}cY`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}cR`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});

const pxT = (z: number, c: { wX: number; wY: number }, ex = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px) ${ex}`;
};

// ─── BRAIN SCATTER SVG (scattered neural nodes, "multitasking" chaos) ──────
const BrainScatter: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.heavy);

  const nodes = [
    { x: 200, y: 180, r: 28 }, { x: 380, y: 120, r: 22 }, { x: 520, y: 200, r: 30 },
    { x: 150, y: 340, r: 20 }, { x: 340, y: 300, r: 35 }, { x: 500, y: 360, r: 25 },
    { x: 260, y: 460, r: 18 }, { x: 450, y: 480, r: 28 }, { x: 100, y: 500, r: 22 },
    { x: 580, y: 440, r: 20 },
  ];

  const connections = [
    [0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [4, 1], [6, 3], [7, 5], [8, 6], [9, 7], [2, 9],
  ];

  return (
    <svg viewBox="0 0 680 600" width={700} height={620}
      style={{ position: "absolute", left: 540 - 350, top: 200 }}>
      <defs>
        <filter id="brain-scatter-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={CYN} floodOpacity="0.3" />
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={CYN} floodOpacity="0.1" />
        </filter>
      </defs>

      {/* Connections first */}
      {connections.map(([a, b], i) => {
        const lP = sp(fl, 3 + i * 1.5, FPS, SPRINGS.snappy);
        const n1 = nodes[a];
        const n2 = nodes[b];
        return (
          <line key={`c${i}`} x1={n1.x} y1={n1.y} x2={n1.x + (n2.x - n1.x) * lP} y2={n1.y + (n2.y - n1.y) * lP}
            stroke={GRN} strokeWidth={1.5} opacity={0.25 * lP} />
        );
      })}

      {/* Nodes */}
      {nodes.map((n, i) => {
        const nP = sp(fl, 1 + i * 1.2, FPS, SPRINGS.elastic);
        const scatter = Math.sin(frame * 0.1 + i * 0.7) * 4;
        return (
          <g key={i} transform={`translate(${scatter}, ${scatter * 0.6})`}>
            <circle cx={n.x} cy={n.y} r={n.r * nP} fill={BLU} opacity={0.12 * nP}
              filter="url(#brain-scatter-glow)" />
            <circle cx={n.x} cy={n.y} r={n.r * nP} fill="none" stroke={SEC}
              strokeWidth={1.5} opacity={0.3 * nP} />
            {/* Glitch flicker on some nodes */}
            {i % 3 === 0 && fl > 10 && (
              <circle cx={n.x} cy={n.y} r={n.r * 0.4 * nP}
                fill={i % 2 === 0 ? "#c0392b" : PRI} opacity={0.5 * nP * (Math.sin(frame * 0.4 + i) > 0.3 ? 1 : 0.2)} />
            )}
          </g>
        );
      })}

      {/* "Overload" sparks */}
      {fl > 15 && [
        { x: 280, y: 240 }, { x: 420, y: 380 }, { x: 180, y: 420 },
      ].map((pt, i) => {
        const spk = Math.sin(frame * 0.6 + i * 2) > 0.5 ? 0.7 : 0;
        return (
          <circle key={`sp${i}`} cx={pt.x} cy={pt.y} r={4} fill={PRI} opacity={spk * drawP} />
        );
      })}
    </svg>
  );
};

// ─── PIE CHART (small, for S2 side accent) ─────────────────────────────────
const PieChart: React.FC<{ frame: number; delay: number; x: number; y: number }> = ({
  frame, delay, x, y,
}) => {
  const fl = Math.max(0, frame - delay);
  const p = sp(fl, 0, FPS, SPRINGS.elastic);
  const slices = [
    { pct: 0.4, color: PRI },
    { pct: 0.35, color: GRN },
    { pct: 0.25, color: BLU },
  ];
  let cumAngle = -Math.PI / 2;

  return (
    <svg width={200} height={200} style={{ position: "absolute", left: x - 100, top: y - 100 }}>
      {slices.map((s, i) => {
        const startA = cumAngle;
        cumAngle += s.pct * Math.PI * 2;
        const endA = cumAngle;
        const r = 80 * p;
        const x1 = 100 + Math.cos(startA) * r;
        const y1 = 100 + Math.sin(startA) * r;
        const x2 = 100 + Math.cos(endA) * r;
        const y2 = 100 + Math.sin(endA) * r;
        const large = s.pct > 0.5 ? 1 : 0;
        return (
          <path key={i}
            d={`M100,100 L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
            fill={s.color} opacity={0.5 * p} />
        );
      })}
      <circle cx={100} cy={100} r={30 * p} fill="#0d1400" opacity={p} />
    </svg>
  );
};

// ─── FLOW DIAGRAM (vertical, for S3 left side) ────────────────────────────
const FlowDiagram: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const steps = [
    { label: "PLAN", y: 100, color: BLU },
    { label: "FOCUS", y: 300, color: PRI },
    { label: "EXECUTE", y: 500, color: GRN },
    { label: "FLOW", y: 700, color: PRI },
  ];

  return (
    <svg viewBox="0 0 300 850" width={400} height={850}
      style={{ position: "absolute", left: 40, top: 300 }}>
      {steps.map((step, i) => {
        const sP = sp(fl, 2 + i * 4, FPS, SPRINGS.snappy);
        // Connector line to next step
        const lineP = i < steps.length - 1 ? sp(fl, 6 + i * 4, FPS, SPRINGS.gentle) : 0;

        return (
          <g key={i}>
            {/* Circle node */}
            <circle cx={150} cy={step.y} r={35 * sP} fill={step.color} opacity={0.2 * sP} />
            <circle cx={150} cy={step.y} r={40 * sP} fill="none" stroke={SEC}
              strokeWidth={2} opacity={0.4 * sP} />
            {/* Label */}
            <text x={150} y={step.y + 6} textAnchor="middle" fill={SEC}
              fontSize="20" fontFamily={mont} fontWeight="700" opacity={sP}>
              {step.label}
            </text>
            {/* Arrow down */}
            {i < steps.length - 1 && (
              <line x1={150} y1={step.y + 45} x2={150}
                y2={step.y + 45 + (steps[i + 1].y - step.y - 90) * lineP}
                stroke={GRN} strokeWidth={2} opacity={0.4 * lineP}
                markerEnd="none" />
            )}
            {/* Arrow head */}
            {i < steps.length - 1 && lineP > 0.8 && (
              <polygon
                points={`145,${steps[i + 1].y - 50} 155,${steps[i + 1].y - 50} 150,${steps[i + 1].y - 42}`}
                fill={GRN} opacity={0.4 * lineP} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ─── MINI HUB-SPOKE (for S3 bottom-right accent) ──────────────────────────
const MiniHub: React.FC<{ frame: number; delay: number; x: number; y: number }> = ({
  frame, delay, x, y,
}) => {
  const fl = Math.max(0, frame - delay);
  const hP = sp(fl, 0, FPS, SPRINGS.elastic);
  const spokes = 5;

  return (
    <svg width={200} height={200} style={{ position: "absolute", left: x - 100, top: y - 100 }}>
      <circle cx={100} cy={100} r={25 * hP} fill={BLU} opacity={0.15} />
      <circle cx={100} cy={100} r={28 * hP} fill="none" stroke={SEC} strokeWidth={1.5} opacity={0.3} />
      {Array.from({ length: spokes }).map((_, i) => {
        const nP = sp(fl, 3 + i * 2, FPS, SPRINGS.snappy);
        const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
        const nx = 100 + Math.cos(a) * 75 * nP;
        const ny = 100 + Math.sin(a) * 75 * nP;
        return (
          <g key={i}>
            <line x1={100} y1={100} x2={nx} y2={ny} stroke={GRN} strokeWidth={1} opacity={0.3 * nP} />
            <circle cx={nx} cy={ny} r={12 * nP} fill={SEC} opacity={0.6 * nP} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── UNDERLINE RULE (signature) ────────────────────────────────────────────
const ULine: React.FC<{ f: number; d: number; y: number; x?: number; w?: number; c?: string }> = ({
  f, d, y, x, w = 680, c = SEC,
}) => {
  const p = interpolate(f, [d, d + 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;
  return (
    <div style={{
      position: "absolute", left: x ?? 540 - w / 2, top: y,
      width: w, height: 2, backgroundColor: c, opacity: 0.4,
      transform: `scaleX(${p})`, transformOrigin: "left",
    }} />
  );
};

// ─── VERTICAL ACCENT (signature) ───────────────────────────────────────────
const VAcc: React.FC<{ f: number; d: number; x: number; y: number; h?: number }> = ({
  f, d, x, y, h = 120,
}) => {
  const p = interpolate(f, [d, d + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: 2, height: h, backgroundColor: PRI, opacity: 0.5,
      transform: `scaleY(${p})`, transformOrigin: "top",
    }} />
  );
};

// ─── LOWER FILLER (rule 21+35: visible opacity ≥0.4, dots ≥10px) ──────────
const LFill: React.FC<{ f: number; d: number; v?: "bar" | "dots" | "pills"; labels?: string[] }> = ({
  f, d, v = "dots", labels = [],
}) => {
  const p = interpolate(f, [d, d + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;

  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: 1500, opacity: p }}>
      {v === "bar" && (
        <div style={{ width: "100%", height: 3, backgroundColor: SEC, opacity: 0.2, borderRadius: 2 }}>
          <div style={{ width: `${p * 60}%`, height: "100%", backgroundColor: PRI, opacity: 0.6, borderRadius: 2 }} />
        </div>
      )}
      {v === "dots" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 28 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              width: 12, height: 12, borderRadius: "50%", backgroundColor: CYN,
              opacity: i <= Math.ceil(p * 3) ? 0.5 : 0.15,
              transform: `scale(${i <= Math.ceil(p * 3) ? 1 : 0.6})`,
            }} />
          ))}
        </div>
      )}
      {v === "pills" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 14 }}>
          {(labels.length > 0 ? labels : ["A", "B", "C"]).map((l, i) => {
            const pp = sp(f, d + i * 3, FPS, SPRINGS.snappy);
            return (
              <div key={i} style={{
                backgroundColor: SEC, color: "#1a2600", fontFamily: mont,
                fontWeight: 600, fontSize: 20, padding: "4px 14px", borderRadius: 6,
                transform: `scale(${pp})`, opacity: pp * 0.9,
              }}>{l}</div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S1 — TEXT-OVER-VISUAL: brain scatter bg + dark overlay band
//  Frames 0-49, exit starts at f46 (4 frames), S2 overlaps at f48
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OS);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 4-frame exit
  const xP = interpolate(fl, [E - S - 4, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xOp = interpolate(xP, [0, 1], [1, 0]);
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCam(frame, "on6s1");

  const bandP = interpolate(fl, [8, 16], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      <div style={{ opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="TASK" f={fl} s="gON6a" fs={320} x={-50} y={380} c="rgba(232,160,18,0.04)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(61,216,216,0.06)" sd="dtON6a" />
        </div>

        {/* Z2 — Brain scatter fills upper canvas as BACKGROUND */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <BrainScatter frame={fl} delay={2} />
        </div>

        {/* Dark overlay band for text readability */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 750, height: 380,
          background: "linear-gradient(180deg, transparent 0%, rgba(13,20,0,0.65) 12%, rgba(13,20,0,0.65) 88%, transparent 100%)",
          transform: `scaleX(${bandP})`, transformOrigin: "left",
        }} />

        {/* Z3 — Text OVER visual */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 800, textAlign: "center" }}>
            <SplitReveal text="Multitasking kills" delay={10} fontSize={52} fontWeight={700}
              fontFamily={mont} color={SEC} springConfig={SPRINGS.snappy}
              style={{ textShadow: TS, display: "inline-block" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 880, textAlign: "center" }}>
            <ChromaticAberration intensity={interpolate(fl, [14, 18, 24], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="PRODUCTIVITY" delay={14} duration={8}
                fontSize={78} fontWeight={800} fontFamily={mont}
                color={PRI} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TS, textAlign: "center" }} />
            </ChromaticAberration>
          </div>
          <ULine f={fl} d={18} y={980} c={PRI} />
        </div>

        <LFill f={fl} d={16} v="dots" />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(232,160,18,0.04)" sd="bkON6a" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S2 — FULL-BLEED STAT: Giant 400% + pie chart side
//  Rule 34: starts at f48 (2-frame overlap with S1)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OS);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const xP = interpolate(fl, [E - S - 4, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xOp = interpolate(xP, [0, 1], [1, 0]);
  const xBlur = interpolate(xP, [0, 1], [0, 6]);
  const zoom = interpolate(fl, [0, E - S], [1, 1.06], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCam(frame, "on6s2");
  const badgeP = sp(fl, 4, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      <div style={{ opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="400" f={fl} s="gON6b" fs={500} x={-30} y={280} c="rgba(74,158,219,0.03)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(74,158,219,0.06)" sd="dtON6b" />
        </div>

        {/* Z2 — Large concentric badge behind counter */}
        <div style={{
          position: "absolute", left: 540 - 180, top: 520,
          transform: pxT(2, cam, `scale(${badgeP})`), transformOrigin: "center",
        }}>
          <svg viewBox="0 0 360 360" width={360} height={360}>
            <circle cx={180} cy={180} r={170} fill="none" stroke={SEC} strokeWidth={2} opacity={0.12} />
            <circle cx={180} cy={180} r={140} fill="none" stroke={BLU} strokeWidth={2.5} opacity={0.18} />
            <circle cx={180} cy={180} r={110} fill={BLU} opacity={0.05} />
          </svg>
        </div>

        {/* Pie chart on the right side */}
        <div style={{ transform: pxT(2, cam) }}>
          <PieChart frame={fl} delay={10} x={840} y={650} />
        </div>

        {/* Signature: vertical accent lines flanking (rule 27) */}
        <VAcc f={fl} d={6} x={260} y={450} h={480} />
        <VAcc f={fl} d={8} x={820} y={450} h={480} />

        {/* Z3 — FULL-BLEED STAT */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 500, textAlign: "center" }}>
            <CharStagger text="Deep focus boosts output" delay={8} fontSize={38} fontWeight={700}
              fontFamily={mont} color={SEC} from="bottom" springConfig={SPRINGS.snappy}
              style={{ textShadow: TS, display: "inline-flex", justifyContent: "center" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 580, textAlign: "center" }}>
            <CounterRoll from={0} to={400} delay={12} duration={20}
              fontSize={200} fontWeight={800} fontFamily={mont}
              color={PRI} suffix="%"
              style={{ textShadow: TS, textAlign: "center" }} />
          </div>
        </div>

        <LFill f={fl} d={18} v="pills" labels={["Focus", "Flow", "Output"]} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(74,158,219,0.04)" sd="bkON6b" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S3 — SPLIT-VERTICAL: Flow diagram LEFT + text RIGHT
//  Rule 34: starts at f98 (2-frame overlap with S2)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 98, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OS);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(fl, [8, E - S], [1, 1.10], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCam(frame, "on6s3");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="FLOW" f={fl} s="gON6c" fs={380} x={-40} y={350} c="rgba(92,179,56,0.04)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(92,179,56,0.06)" sd="dtON6c" />
        </div>

        {/* Z2 — Flow diagram LEFT (x=40-440) */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <FlowDiagram frame={fl} delay={2} />
        </div>

        {/* Mini hub-spoke bottom-right */}
        <div style={{ transform: pxT(2, cam) }}>
          <MiniHub frame={fl} delay={16} x={820} y={1200} />
        </div>

        {/* Z3 — Text RIGHT side (x=520+) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 520, right: 60, top: 600 }}>
            <SplitReveal text="Master your" delay={10} fontSize={54} fontWeight={700}
              fontFamily={mont} color={SEC} springConfig={SPRINGS.snappy}
              style={{ textShadow: TS }} />
          </div>
          <div style={{ position: "absolute", left: 520, right: 60, top: 680 }}>
            <ChromaticAberration intensity={interpolate(fl, [14, 18, 24], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="FLOW" delay={14} duration={10}
                fontSize={130} fontWeight={800} fontFamily={mont}
                color={PRI} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TS }} />
            </ChromaticAberration>
          </div>
          <ULine f={fl} d={18} y={830} x={520} w={440} c={PRI} />
        </div>

        <LFill f={fl} d={20} v="bar" />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(92,179,56,0.04)" sd="bkON6c" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterON6Focus: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs><filter id="noise-on6"><feTurbulence baseFrequency={0.65} numOctaves={4} type="fractalNoise" /></filter></defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: "url(#noise-on6)", opacity: 0.04, pointerEvents: "none" }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(61,216,216,0.3)" />
      <ScanLineFlash progress={interpolate(frame, [46, 50], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [96, 100], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
    </AbsoluteFill>
  );
};
