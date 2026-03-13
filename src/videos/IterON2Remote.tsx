/**
 * IterON2Remote — "Remote work is growing" (olive-network template)
 * Iteration 2: Applies iter1 improvements:
 * - Center-aligned layout (rule 18)
 * - No blob transitions, overlap-clean (rule 17)
 * - Visual-text proximity ≤200px (rule 19)
 * - Camera open FAST (rule 12)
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
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import {
  Grain,
  Vignette,
  EdgeBlur,
  Ghost,
  Dots,
  Bokeh,
  LightLeak,
  ScanLineFlash,
  ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger,
  TextScramble,
  CounterRoll,
  SplitReveal,
  sp,
  SPRINGS,
} from "../lib/toolkit";

const { fontFamily: montserrat } = loadMontserrat("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});

// ─── PALETTE (olive-network) ─────────────────────────────────────────────────
const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const PRIMARY = "#e8a012";
const SECONDARY = "#ffffff";
const ACCENT_BLUE = "#4a9edb";
const ACCENT_CYAN = "#3dd8d8";
const ACCENT_GREEN = "#5cb338";
const PILL_BG = "#ffffff";
const PILL_TEXT = "#1a2600";
const FPS = 24;
const TEXT_SHADOW = "2px 3px 6px rgba(0,0,0,0.5)";

// ─── CAMERA (FAST open per rule 12) ──────────────────────────────────────────
const OPEN_SPRING = { stiffness: 120, damping: 18, mass: 0.8 };

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

// ─── GLOBE WITH WIFI SVG ─────────────────────────────────────────────────────
const GlobeWifi: React.FC<{ frame: number; delay: number; size: number }> = ({
  frame,
  delay,
  size,
}) => {
  const fl = Math.max(0, frame - delay);
  const drawP = interpolate(fl, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const pulse = 0.5 + Math.sin(frame * 0.1) * 0.15;

  return (
    <svg viewBox="0 0 300 300" width={size} height={size}>
      <defs>
        <filter id="globe-glow-on2">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ACCENT_CYAN} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={ACCENT_CYAN} floodOpacity="0.15" />
        </filter>
      </defs>
      {/* Globe circle */}
      <circle cx="150" cy="150" r={130 * drawP} fill="none" stroke={SECONDARY} strokeWidth={3} filter="url(#globe-glow-on2)" />
      {/* Horizontal lines */}
      <ellipse cx="150" cy="110" rx={110 * drawP} ry={15} fill="none" stroke={SECONDARY} strokeWidth={1.5} opacity={0.5 * drawP} />
      <ellipse cx="150" cy="190" rx={100 * drawP} ry={15} fill="none" stroke={SECONDARY} strokeWidth={1.5} opacity={0.5 * drawP} />
      {/* Meridians */}
      <ellipse cx="150" cy="150" rx={40 * drawP} ry={125 * drawP} fill="none" stroke={SECONDARY} strokeWidth={1.5} opacity={0.5 * drawP} />
      <line x1="20" y1="150" x2={280 * drawP + 20 * (1 - drawP)} y2="150" stroke={SECONDARY} strokeWidth={1} opacity={0.3 * drawP} />
      {/* Wifi waves on top */}
      {[0.4, 0.6, 0.8].map((r, i) => {
        const wP = interpolate(fl, [8 + i * 3, 14 + i * 3], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <path
            key={i}
            d={`M${150 - 35 * r} ${70 - 20 * r} Q150 ${70 - 50 * r} ${150 + 35 * r} ${70 - 20 * r}`}
            fill="none"
            stroke={ACCENT_GREEN}
            strokeWidth={2.5}
            opacity={wP * pulse}
            strokeLinecap="round"
          />
        );
      })}
      {/* Center dot */}
      <circle cx="150" cy="70" r={5 * drawP} fill={ACCENT_GREEN} opacity={drawP} />
    </svg>
  );
};

// ─── PIE CHART SVG ───────────────────────────────────────────────────────────
const PieChart: React.FC<{ frame: number; delay: number; size: number; percent: number }> = ({
  frame,
  delay,
  size,
  percent,
}) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.elastic);
  const angle = (percent / 100) * 360 * drawP;
  const rad = (angle * Math.PI) / 180;
  const x = 150 + 120 * Math.sin(rad);
  const y = 150 - 120 * Math.cos(rad);
  const largeArc = angle > 180 ? 1 : 0;

  return (
    <svg viewBox="0 0 300 300" width={size} height={size}>
      <defs>
        <filter id="pie-glow-on2">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={ACCENT_CYAN} floodOpacity="0.35" />
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={ACCENT_CYAN} floodOpacity="0.12" />
        </filter>
      </defs>
      {/* Background circle */}
      <circle cx="150" cy="150" r="120" fill="none" stroke={SECONDARY} strokeWidth={3} opacity={0.2 * drawP} />
      {/* Filled arc */}
      {angle > 0.1 && (
        <path
          d={`M150 30 A120 120 0 ${largeArc} 1 ${x} ${y} L150 150 Z`}
          fill={ACCENT_CYAN}
          opacity={0.6 * drawP}
          filter="url(#pie-glow-on2)"
        />
      )}
      {/* Border */}
      <circle cx="150" cy="150" r="120" fill="none" stroke={SECONDARY} strokeWidth={2} opacity={0.6 * drawP} />
    </svg>
  );
};

// ─── SMALL WORK ICONS ────────────────────────────────────────────────────────
const WorkIcon: React.FC<{
  type: string; x: number; y: number; frame: number; delay: number;
}> = ({ type, x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const icons: Record<string, string> = {
    laptop: "M12 6v8h16v-8H12zm-2 10v2h20v-2H10z",
    coffee: "M6 8h12v10c0 2-2 4-6 4s-6-2-6-4V8zm14 2h2c2 0 3 1 3 3s-1 3-3 3h-2",
    office: "M4 4h16v20H4V4zm4 4h2v2H8V8zm6 0h2v2h-2V8zm-6 6h2v2H8v-2zm6 0h2v2h-2v-2z",
    home: "M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3z",
  };
  return (
    <div
      style={{
        position: "absolute",
        left: x - 25,
        top: y - 25,
        width: 50,
        height: 50,
        borderRadius: "50%",
        backgroundColor: SECONDARY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${interpolate(p, [0, 1], [0, 1])})`,
        opacity: p,
        boxShadow: `0 0 12px rgba(255,255,255,0.15)`,
      }}
    >
      <svg viewBox="0 0 24 24" width={24} height={24}>
        <path d={icons[type] || icons.laptop} fill={PILL_TEXT} />
      </svg>
    </div>
  );
};

// ─── NETWORK HUB WITH PEOPLE ─────────────────────────────────────────────────
const NetworkHub: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({
  frame,
  delay,
  cx,
  cy,
}) => {
  const fl = Math.max(0, frame - delay);
  const hubP = sp(fl, 0, FPS, SPRINGS.elastic);
  const nodes = [
    { angle: 0, label: "NYC", dist: 200 },
    { angle: 72, label: "London", dist: 220 },
    { angle: 144, label: "Tokyo", dist: 200 },
    { angle: 216, label: "Remote", dist: 210 },
    { angle: 288, label: "Berlin", dist: 190 },
  ];

  return (
    <div style={{ position: "absolute", left: cx - 260, top: cy - 260, width: 520, height: 520 }}>
      {/* Hub circle */}
      <svg width={520} height={520} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="hub-glow-on2">
            <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={ACCENT_BLUE} floodOpacity="0.5" />
            <feDropShadow dx="0" dy="0" stdDeviation="25" floodColor={ACCENT_BLUE} floodOpacity="0.2" />
          </filter>
        </defs>
        <circle cx={260} cy={260} r={50 * hubP} fill={ACCENT_BLUE} opacity={0.3} filter="url(#hub-glow-on2)" />
        <circle cx={260} cy={260} r={55 * hubP} fill="none" stroke={SECONDARY} strokeWidth={2} opacity={0.5} />

        {/* Connector lines + nodes */}
        {nodes.map((node, i) => {
          const nodeP = sp(fl, 6 + i * 3, FPS, SPRINGS.snappy);
          const rad = (node.angle * Math.PI) / 180;
          const nx = 260 + Math.cos(rad) * node.dist * nodeP;
          const ny = 260 + Math.sin(rad) * node.dist * nodeP;
          const lineP = interpolate(nodeP, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
          return (
            <g key={i}>
              <line
                x1={260}
                y1={260}
                x2={260 + (nx - 260) * lineP}
                y2={260 + (ny - 260) * lineP}
                stroke={ACCENT_GREEN}
                strokeWidth={1.5}
                opacity={0.5 * nodeP}
              />
              <circle cx={nx} cy={ny} r={18 * nodeP} fill={SECONDARY} opacity={nodeP} />
              {/* Person icon inside */}
              <circle cx={nx} cy={ny - 4} r={5 * nodeP} fill={PILL_TEXT} opacity={nodeP * 0.6} />
              <path
                d={`M${nx - 8 * nodeP} ${ny + 8 * nodeP} Q${nx} ${ny + 2 * nodeP} ${nx + 8 * nodeP} ${ny + 8 * nodeP}`}
                fill={PILL_TEXT}
                opacity={nodeP * 0.6}
              />
            </g>
          );
        })}
      </svg>

      {/* City labels as pills */}
      {nodes.map((node, i) => {
        const nodeP = sp(fl, 12 + i * 3, FPS, SPRINGS.snappy);
        const rad = (node.angle * Math.PI) / 180;
        const nx = 260 + Math.cos(rad) * (node.dist + 40);
        const ny = 260 + Math.sin(rad) * (node.dist + 40);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: nx - 40,
              top: ny - 14,
              backgroundColor: PILL_BG,
              color: PILL_TEXT,
              fontFamily: montserrat,
              fontWeight: 500,
              fontSize: 18,
              padding: "2px 10px",
              borderRadius: 4,
              border: "1px solid rgba(0,0,0,0.15)",
              transform: `scale(${nodeP})`,
              opacity: nodeP,
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            {node.label}
          </div>
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES — CENTER-ALIGNED, visual+text ≤200px gap, NO blobs
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  // FAST camera open (rule 12)
  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  // Camera exit (4 frames only — overlap-clean)
  const xP = interpolate(fl, [E - S - 4, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);
  const xScale = interpolate(xP, [0, 1], [1, 0.97]);

  const cam = useCamera(frame, "on2s1");

  // Accent
  const acP = sp(fl, 16, FPS, SPRINGS.elastic);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * xScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="REMOTE" f={fl} s="gON2a" fs={320} x={-50} y={380} c="rgba(232,160,18,0.04)" fontFamily={montserrat} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(61,216,216,0.06)" sd="dtON2a" />
      </div>

      {/* Z2 — Globe hero CENTERED at y=350 (rule 18: center-aligned) */}
      <div style={{
        position: "absolute",
        left: 540 - 225,
        top: 350,
        transform: pxT(2, cam, `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 1], [0.8, 1])})`),
        opacity: interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <GlobeWifi frame={fl} delay={3} size={450} />
      </div>

      {/* Z3 — text CENTERED, gap ≤200px from hero bottom (350+450=800, text at 900) */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* Horizontal rule */}
        {(() => {
          const rP = interpolate(fl, [10, 16], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div style={{
              position: "absolute", left: 200, top: 880, width: 680, height: 2,
              backgroundColor: SECONDARY, transform: `scaleX(${rP})`,
              transformOrigin: "center", opacity: 0.5,
            }} />
          );
        })()}

        {/* "Remote work is" — centered */}
        <div style={{ position: "absolute", left: 100, right: 100, top: 900, textAlign: "center" }}>
          <SplitReveal
            text="Remote work is"
            delay={10}
            fontSize={58}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-block" }}
          />
        </div>

        {/* "GROWING" — accent centered */}
        <div style={{ position: "absolute", left: 100, right: 100, top: 990, textAlign: "center" }}>
          <ChromaticAberration intensity={interpolate(acP, [0, 0.3, 1], [0, 1.2, 0], { extrapolateRight: "clamp" })}>
            <div style={{
              fontFamily: montserrat, fontSize: 100, fontWeight: 800, color: PRIMARY,
              transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${interpolate(acP, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
              textShadow: TEXT_SHADOW,
            }}>
              GROWING
            </div>
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(232,160,18,0.05)" sd="bkON2a" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 98;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const xP = interpolate(fl, [E - S - 4, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 5]);

  const zoom = interpolate(fl, [0, E - S], [1, 1.08], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on2s2");

  // Counter scale
  const cP = sp(fl, 18, FPS, SPRINGS.elastic);
  const cScale = interpolate(cP, [0, 1], [2.0, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="HYBRID" f={fl} s="gON2b" fs={300} x={20} y={420} c="rgba(232,160,18,0.04)" fontFamily={montserrat} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(232,160,18,0.06)" sd="dtON2b" />
      </div>

      {/* Z2 — Pie chart CENTERED at y=350, icons around it */}
      <div style={{
        position: "absolute",
        left: 540 - 200,
        top: 350,
        transform: pxT(2, cam, `scale(${interpolate(sp(fl, 4, FPS, SPRINGS.heavy), [0, 1], [0.85, 1])})`),
        opacity: interpolate(sp(fl, 4, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <PieChart frame={fl} delay={4} size={400} percent={70} />
      </div>

      {/* Z2 — Work icons around pie */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <WorkIcon type="laptop" x={300} y={420} frame={fl} delay={12} />
        <WorkIcon type="coffee" x={780} y={420} frame={fl} delay={14} />
        <WorkIcon type="office" x={300} y={680} frame={fl} delay={16} />
        <WorkIcon type="home" x={780} y={680} frame={fl} delay={18} />
      </div>

      {/* Z3 — text centered, gap from pie: 350+400=750, text at 850 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 850, textAlign: "center" }}>
          <CharStagger
            text="prefer hybrid"
            delay={12}
            fontSize={54}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            from="bottom"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-flex", justifyContent: "center" }}
          />
        </div>

        <div style={{ position: "absolute", left: 100, right: 100, top: 940, textAlign: "center" }}>
          <div style={{
            transform: `scale(${cScale})`, transformOrigin: "center center",
            filter: `blur(${interpolate(cP, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
            opacity: interpolate(cP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <CounterRoll
              from={0} to={70} delay={18} duration={18}
              fontSize={110} fontWeight={800} fontFamily={montserrat}
              color={PRIMARY} suffix="%"
              style={{ textShadow: TEXT_SHADOW, textAlign: "center" }}
            />
          </div>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(61,216,216,0.04)" sd="bkON2b" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 94, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 6) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const zoom = interpolate(fl, [10, E - S], [1, 1.12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on2s3");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="GLOBAL" f={fl} s="gON2c" fs={320} x={-40} y={380} c="rgba(92,179,56,0.04)" fontFamily={montserrat} />
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(92,179,56,0.06)" sd="dtON2c" />
      </div>

      {/* Z2 — Network hub CENTERED at y=300 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <NetworkHub frame={fl} delay={3} cx={540} cy={500} />
      </div>

      {/* Z3 — text centered, gap from hub: hub center at 500 + radius ~260 = 760, text at 900 */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 900, textAlign: "center" }}>
          <SplitReveal
            text="Build your team"
            delay={16}
            fontSize={54}
            fontWeight={700}
            fontFamily={montserrat}
            color={SECONDARY}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-block" }}
          />
        </div>

        <div style={{ position: "absolute", left: 100, right: 100, top: 990, textAlign: "center" }}>
          <ChromaticAberration intensity={interpolate(fl, [22, 26, 32], [0, 1.2, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
            <TextScramble
              text="ANYWHERE"
              delay={22}
              duration={12}
              fontSize={100}
              fontWeight={800}
              fontFamily={montserrat}
              color={PRIMARY}
              scrambleColor="rgba(232,160,18,0.6)"
              style={{ textShadow: TEXT_SHADOW, textAlign: "center" }}
            />
          </ChromaticAberration>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(92,179,56,0.04)" sd="bkON2c" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterON2Remote: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {/* Noise texture */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="noise-on2"><feTurbulence baseFrequency={0.65} numOctaves={4} type="fractalNoise" /></filter>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: "url(#noise-on2)", opacity: 0.04, pointerEvents: "none" }} />

      {/* NO blob transitions — overlap-clean per rule 17 */}
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Thread — connection counter */}
      <div style={{ position: "absolute", right: 80, top: 100, zIndex: 15 }}>
        {(() => {
          const count = frame < 46 ? 1 : frame < 94 ? 12 : 48;
          const p = sp(frame < 46 ? frame : frame < 94 ? frame - 46 : frame - 94, 6, FPS, SPRINGS.snappy);
          return (
            <div style={{
              fontFamily: montserrat, fontWeight: 700, fontSize: 24, color: ACCENT_GREEN,
              opacity: p, textShadow: `0 0 10px ${ACCENT_GREEN}, 0 0 20px ${ACCENT_GREEN}40`,
            }}>
              {count} connected
            </div>
          );
        })()}
      </div>

      {/* BIBLE effects */}
      <LightLeak progress={interpolate(frame, [0, 20, 45], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(232,160,18,0.4)" />
      <ScanLineFlash progress={interpolate(frame, [44, 48], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [92, 96], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
    </AbsoluteFill>
  );
};
