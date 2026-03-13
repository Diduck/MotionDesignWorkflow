/**
 * IterON4Green — "Solar energy is booming" (olive-network template)
 * Iteration 4: Cumulative improvements from iter1-3:
 * - Center-aligned, no blobs, proximity ≤200px (rules 17-19)
 * - Scene exit BEFORE enter, lower filler, hero ≥500px (rules 20-22,25)
 * - Camera open gradient-first (rule 26)
 * - Signature decorations: underline rule, vertical accent, concentric badge (rule 27)
 * - Text shadow exact from template (rule 28)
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

const { fontFamily: montserrat } = loadMontserrat("normal", {
  weights: ["500", "700", "800"], subsets: ["latin"],
});

const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const PRIMARY = "#e8a012";
const SECONDARY = "#ffffff";
const ACCENT_CYAN = "#3dd8d8";
const ACCENT_GREEN = "#5cb338";
const ACCENT_BLUE = "#4a9edb";
const FPS = 24;
const TEXT_SHADOW = "2px 3px 6px rgba(0,0,0,0.5)"; // rule 28: exact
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

// ─── SUN SVG (600px, radial rays) ──────────────────────────────────────────
const SunSVG: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const coreP = sp(fl, 0, FPS, SPRINGS.elastic);
  const pulse = Math.sin(frame * 0.08) * 0.03;

  return (
    <svg viewBox="0 0 400 400" width={600} height={600}>
      <defs>
        <radialGradient id="sun-grad-on4" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5c842" />
          <stop offset="50%" stopColor={PRIMARY} />
          <stop offset="100%" stopColor="#c47a00" />
        </radialGradient>
        <filter id="sun-glow-on4">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={PRIMARY} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={PRIMARY} floodOpacity="0.2" />
        </filter>
      </defs>
      {/* Core circle */}
      <circle cx={200} cy={200} r={60 * coreP} fill="url(#sun-grad-on4)"
        filter="url(#sun-glow-on4)" opacity={coreP} />
      <circle cx={200} cy={200} r={70 * coreP} fill="none" stroke={SECONDARY}
        strokeWidth={2} opacity={0.3 * coreP} />
      {/* 12 Rays */}
      {Array.from({ length: 12 }).map((_, i) => {
        const rayP = sp(fl, 2 + i * 1.5, FPS, SPRINGS.snappy);
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x1 = 200 + Math.cos(angle) * 80;
        const y1 = 200 + Math.sin(angle) * 80;
        const x2 = 200 + Math.cos(angle) * (130 + (i % 2) * 30);
        const y2 = 200 + Math.sin(angle) * (130 + (i % 2) * 30);
        return (
          <line key={i} x1={x1} y1={y1}
            x2={x1 + (x2 - x1) * rayP} y2={y1 + (y2 - y1) * rayP}
            stroke={PRIMARY} strokeWidth={i % 3 === 0 ? 4 : 2.5}
            strokeLinecap="round" opacity={0.7 * rayP} />
        );
      })}
      {/* Breathing pulse ring */}
      <circle cx={200} cy={200} r={90 + pulse * 400} fill="none"
        stroke={PRIMARY} strokeWidth={1} opacity={0.15 * coreP} />
    </svg>
  );
};

// ─── BAR CHART (growth comparison) ─────────────────────────────────────────
const GrowthBars: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const bars = [
    { label: "2022", h: 80, color: ACCENT_GREEN },
    { label: "2023", h: 140, color: ACCENT_GREEN },
    { label: "2024", h: 200, color: PRIMARY },
  ];

  return (
    <svg viewBox="0 0 400 200" width={500} height={200}>
      {/* Axis */}
      <line x1="50" y1="180" x2="370" y2="180" stroke={SECONDARY} strokeWidth={1.5} opacity={0.3} />
      {bars.map((b, i) => {
        const bP = sp(fl, i * 4, FPS, SPRINGS.elastic);
        const bx = 90 + i * 110;
        return (
          <g key={i}>
            <rect x={bx} y={180 - b.h * bP} width={60} height={b.h * bP}
              fill={b.color} rx={4} opacity={0.85 * bP} />
            <text x={bx + 30} y={195} textAnchor="middle" fill={SECONDARY}
              fontSize="16" fontFamily={montserrat} fontWeight="500" opacity={bP}>
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── COST COMPARISON SVG (520px) ───────────────────────────────────────────
const CostComparison: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const coalP = sp(fl, 0, FPS, SPRINGS.elastic);
  const solarP = sp(fl, 8, FPS, SPRINGS.elastic);
  const bracketP = sp(fl, 16, FPS, SPRINGS.snappy);

  return (
    <svg viewBox="0 0 400 400" width={520} height={500}>
      <defs>
        <filter id="cost-glow-on4">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={ACCENT_GREEN} floodOpacity="0.3" />
        </filter>
      </defs>
      {/* Axis */}
      <line x1="60" y1="360" x2="340" y2="360" stroke={SECONDARY} strokeWidth={1.5} opacity={0.3} />
      {/* Coal bar */}
      <rect x={100} y={360 - 280 * coalP} width={80} height={280 * coalP}
        fill="#4a4a4a" rx={6} opacity={0.8 * coalP} />
      <text x={140} y={375} textAnchor="middle" fill={SECONDARY}
        fontSize="18" fontFamily={montserrat} fontWeight="700" opacity={coalP}>COAL</text>
      {/* Solar bar */}
      <rect x={220} y={360 - 196 * solarP} width={80} height={196 * solarP}
        fill={ACCENT_GREEN} rx={6} opacity={0.85 * solarP} filter="url(#cost-glow-on4)" />
      <rect x={220} y={360 - 196 * solarP} width={80} height={16 * solarP}
        fill={PRIMARY} rx={6} opacity={solarP} />
      <text x={260} y={375} textAnchor="middle" fill={SECONDARY}
        fontSize="18" fontFamily={montserrat} fontWeight="700" opacity={solarP}>SOLAR</text>
      {/* Bracket with 30% annotation */}
      {bracketP > 0.01 && (
        <g opacity={bracketP}>
          <line x1={310} y1={360 - 280} x2={330} y2={360 - 280} stroke={PRIMARY} strokeWidth={2} />
          <line x1={330} y1={360 - 280} x2={330} y2={360 - 196} stroke={PRIMARY} strokeWidth={2} />
          <line x1={310} y1={360 - 196} x2={330} y2={360 - 196} stroke={PRIMARY} strokeWidth={2} />
          <text x={345} y={360 - 238 + 6} fill={PRIMARY}
            fontSize="22" fontFamily={montserrat} fontWeight="800" opacity={bracketP}>-30%</text>
        </g>
      )}
    </svg>
  );
};

// ─── CONCENTRIC CIRCLE BADGE (rule 27 signature) ──────────────────────────
const ConcentricBadge: React.FC<{
  frame: number; delay: number; label: string; cx: number; cy: number; size?: number;
}> = ({ frame, delay, label, cx, cy, size = 90 }) => {
  const fl = Math.max(0, frame - delay);
  const p = sp(fl, 0, FPS, SPRINGS.elastic);

  return (
    <div style={{
      position: "absolute", left: cx - size, top: cy - size,
      width: size * 2, height: size * 2,
      transform: `scale(${p})`, transformOrigin: "center",
    }}>
      <svg viewBox="0 0 180 180" width={size * 2} height={size * 2}>
        <circle cx={90} cy={90} r={85} fill="none" stroke={SECONDARY} strokeWidth={2} opacity={0.4} />
        <circle cx={90} cy={90} r={70} fill="none" stroke={ACCENT_BLUE} strokeWidth={2.5} opacity={0.6} />
        <circle cx={90} cy={90} r={55} fill={ACCENT_BLUE} opacity={0.15} />
        <text x={90} y={96} textAnchor="middle" fill={PRIMARY}
          fontSize="40" fontFamily={montserrat} fontWeight="800">{label}</text>
      </svg>
    </div>
  );
};

// ─── HORIZONTAL UNDERLINE RULE (rule 27 signature) ─────────────────────────
const UnderlineRule: React.FC<{
  frame: number; delay: number; y: number; color?: string; width?: number;
}> = ({ frame, delay, y, color = SECONDARY, width = 680 }) => {
  const p = interpolate(frame, [delay, delay + 8], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;

  return (
    <div style={{
      position: "absolute", left: 540 - width / 2, top: y,
      width, height: 2, backgroundColor: color, opacity: 0.4,
      transform: `scaleX(${p})`, transformOrigin: "left",
    }} />
  );
};

// ─── VERTICAL ACCENT LINE (rule 27 signature) ──────────────────────────────
const VerticalAccent: React.FC<{
  frame: number; delay: number; x: number; y: number; height?: number;
}> = ({ frame, delay, x, y, height = 120 }) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;

  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: 2, height, backgroundColor: PRIMARY, opacity: 0.5,
      transform: `scaleY(${p})`, transformOrigin: "top",
    }} />
  );
};

// ─── SOLAR PANEL NETWORK HUB (hub-and-spoke, rule 27 signature) ────────────
const SolarNetwork: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({
  frame, delay, cx, cy,
}) => {
  const fl = Math.max(0, frame - delay);
  const hubP = sp(fl, 0, FPS, SPRINGS.elastic);
  const nodes = ["panel", "turbine", "battery", "grid", "home", "factory"];

  return (
    <svg width={600} height={600} style={{ position: "absolute", left: cx - 300, top: cy - 300 }}>
      <defs>
        <filter id="solar-glow-on4">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={PRIMARY} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={PRIMARY} floodOpacity="0.15" />
        </filter>
      </defs>
      {/* Center hub */}
      <circle cx={300} cy={300} r={60 * hubP} fill={ACCENT_BLUE} opacity={0.2} filter="url(#solar-glow-on4)" />
      <circle cx={300} cy={300} r={65 * hubP} fill="none" stroke={SECONDARY} strokeWidth={2} opacity={0.5} />
      {/* Sun icon in hub */}
      <circle cx={300} cy={300} r={20 * hubP} fill={PRIMARY} opacity={hubP * 0.8} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <line key={`r${i}`}
            x1={300 + Math.cos(a) * 26 * hubP} y1={300 + Math.sin(a) * 26 * hubP}
            x2={300 + Math.cos(a) * 38 * hubP} y2={300 + Math.sin(a) * 38 * hubP}
            stroke={PRIMARY} strokeWidth={2.5} strokeLinecap="round" opacity={hubP * 0.7} />
        );
      })}

      {/* Nodes with orthogonal connectors */}
      {nodes.map((_, i) => {
        const nodeP = sp(fl, 8 + i * 3, FPS, SPRINGS.snappy);
        const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
        const dist = 210;
        const nx = 300 + Math.cos(angle) * dist;
        const ny = 300 + Math.sin(angle) * dist;
        const lineP = interpolate(nodeP, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });

        // Orthogonal connector: hub → elbow → node
        const mx = 300 + (nx - 300) * 0.5;
        const connPath = `M300,300 L${mx},300 L${mx},${ny} L${nx},${ny}`;
        const pathLen = Math.abs(mx - 300) + Math.abs(ny - 300) + Math.abs(nx - mx);

        return (
          <g key={i}>
            <path d={connPath} fill="none" stroke={ACCENT_GREEN} strokeWidth={1.5}
              strokeDasharray={pathLen} strokeDashoffset={pathLen * (1 - lineP)}
              opacity={0.5 * nodeP} />
            <circle cx={nx} cy={ny} r={24 * nodeP} fill={SECONDARY} opacity={nodeP * 0.9} />
            {/* Solar panel icon in node */}
            <rect x={nx - 10 * nodeP} y={ny - 8 * nodeP} width={20 * nodeP} height={16 * nodeP}
              fill="#1a2600" rx={2} opacity={nodeP * 0.5} />
            <line x1={nx - 6 * nodeP} y1={ny - 8 * nodeP} x2={nx - 6 * nodeP} y2={ny + 8 * nodeP}
              stroke={ACCENT_GREEN} strokeWidth={1} opacity={nodeP * 0.4} />
            <line x1={nx + 6 * nodeP} y1={ny - 8 * nodeP} x2={nx + 6 * nodeP} y2={ny + 8 * nodeP}
              stroke={ACCENT_GREEN} strokeWidth={1} opacity={nodeP * 0.4} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── LOWER-THIRD FILLER (rule 21) ────────────────────────────────────────────
const LowerFiller: React.FC<{ frame: number; delay: number; variant?: "line" | "dots" | "pills"; labels?: string[] }> = ({
  frame, delay, variant = "line", labels = [],
}) => {
  const p = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;

  return (
    <div style={{ position: "absolute", left: 200, right: 200, top: 1500, opacity: p }}>
      {variant === "line" && (
        <>
          <div style={{ width: "100%", height: 1, backgroundColor: SECONDARY, opacity: 0.15 }}>
            <div style={{ width: `${p * 50}%`, height: "100%", backgroundColor: PRIMARY, opacity: 0.5 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: SECONDARY,
                opacity: i <= Math.ceil(p * 3) ? 0.3 : 0.08 }} />
            ))}
          </div>
        </>
      )}
      {variant === "dots" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: ACCENT_CYAN,
              opacity: i <= Math.ceil(p * 5) ? 0.4 : 0.1,
              transform: `scale(${i <= Math.ceil(p * 5) ? 1 : 0.5})` }} />
          ))}
        </div>
      )}
      {variant === "pills" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          {(labels.length > 0 ? labels : ["Solar", "Wind", "Hydro"]).map((label, i) => {
            const pp = sp(frame, delay + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={i} style={{
                backgroundColor: SECONDARY, color: "#1a2600", fontFamily: montserrat,
                fontWeight: 500, fontSize: 16, padding: "2px 10px", borderRadius: 4,
                transform: `scale(${pp})`, opacity: pp,
              }}>{label}</div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENES — rule 20: exit complete before next enter
//  rule 26: content fades in from frame 2 (gradient-first)
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  // rule 26: camera open, but CONTENT starts at opacity 0, ramps from frame 2
  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  // Content opacity: 0 at frame 0-1, ramp to 1 by frame 6 (gradient-first)
  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const xP = interpolate(fl, [E - S - 6, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 8]);
  const xOp = interpolate(xP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "on4s1");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SOLAR" f={fl} s="gON4a" fs={320} x={-50} y={380} c="rgba(232,160,18,0.04)" fontFamily={montserrat} />
      </div>
      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(61,216,216,0.06)" sd="dtON4a" />
      </div>

      {/* Content wrapper — fades in from frame 2 (rule 26) */}
      <div style={{ opacity: contentOp }}>
        {/* Z2 — Sun SVG (600px) centered */}
        <div style={{
          position: "absolute", left: 540 - 300, top: 250,
          transform: pxT(2, cam, `scale(${interpolate(sp(fl, 2, FPS, SPRINGS.elastic), [0, 1], [0.85, 1])})`),
        }}>
          <SunSVG frame={fl} delay={2} />
        </div>

        {/* Z2 — Bar chart below sun (sun bottom at 250+600=850, chart at 1080) */}
        <div style={{
          position: "absolute", left: 540 - 250, top: 1080,
          transform: pxT(2, cam),
        }}>
          <GrowthBars frame={fl} delay={12} />
        </div>

        {/* Signature: horizontal underline wipe (rule 27) */}
        <UnderlineRule frame={fl} delay={8} y={930} />

        {/* Z3 — text: sun bottom=850, text at 940 (gap=90px ✓) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 940, textAlign: "center" }}>
            <SplitReveal text="Solar energy is" delay={6} fontSize={54} fontWeight={700}
              fontFamily={montserrat} color={SECONDARY} springConfig={SPRINGS.snappy}
              style={{ textShadow: TEXT_SHADOW, display: "inline-block" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 1010, textAlign: "center" }}>
            <ChromaticAberration intensity={interpolate(fl, [10, 14, 20], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="BOOMING" delay={10} duration={8}
                fontSize={100} fontWeight={800} fontFamily={montserrat}
                color={PRIMARY} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TEXT_SHADOW, textAlign: "center" }} />
            </ChromaticAberration>
          </div>
        </div>

        <LowerFiller frame={fl} delay={16} variant="line" />
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(232,160,18,0.04)" sd="bkON4a" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 96;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const xP = interpolate(fl, [E - S - 6, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 8]);
  const xOp = interpolate(xP, [0, 1], [1, 0]);

  const zoom = interpolate(fl, [0, E - S], [1, 1.08], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on4s2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="COST" f={fl} s="gON4b" fs={300} x={30} y={400} c="rgba(74,158,219,0.04)" fontFamily={montserrat} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(74,158,219,0.06)" sd="dtON4b" />
      </div>

      <div style={{ opacity: contentOp }}>
        {/* Z2 — Cost comparison (520px) centered */}
        <div style={{
          position: "absolute", left: 540 - 260, top: 250,
          transform: pxT(2, cam, `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 1], [0.85, 1])})`),
        }}>
          <CostComparison frame={fl} delay={3} />
        </div>

        {/* Signature: concentric badge (rule 27) at junction */}
        <ConcentricBadge frame={fl} delay={18} label="30%" cx={540} cy={820} size={80} />

        {/* Signature: vertical accent line (rule 27) */}
        <VerticalAccent frame={fl} delay={12} x={230} y={900} height={130} />

        {/* Z3 — text: cost bottom at 250+500=750, badge at 820, text at 920 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 930, textAlign: "center" }}>
            <CharStagger text="cheaper than coal" delay={14} fontSize={50} fontWeight={700}
              fontFamily={montserrat} color={SECONDARY} from="bottom" springConfig={SPRINGS.snappy}
              style={{ textShadow: TEXT_SHADOW, display: "inline-flex", justifyContent: "center" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 1020, textAlign: "center" }}>
            <CounterRoll from={0} to={30} delay={20} duration={14}
              fontSize={110} fontWeight={800} fontFamily={montserrat}
              color={PRIMARY} suffix="%"
              style={{ textShadow: TEXT_SHADOW, textAlign: "center" }} />
          </div>
        </div>

        <LowerFiller frame={fl} delay={22} variant="pills" labels={["Solar", "Coal"]} />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(74,158,219,0.04)" sd="bkON4b" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const contentOp = interpolate(fl, [2, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const zoom = interpolate(fl, [10, E - S], [1, 1.12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on4s3");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="POWER" f={fl} s="gON4c" fs={340} x={-40} y={380} c="rgba(92,179,56,0.04)" fontFamily={montserrat} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(92,179,56,0.06)" sd="dtON4c" />
      </div>

      <div style={{ opacity: contentOp }}>
        {/* Z2 — Solar network hub (600px) centered */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <SolarNetwork frame={fl} delay={2} cx={540} cy={450} />
        </div>

        {/* Signature: horizontal underline (rule 27) */}
        <UnderlineRule frame={fl} delay={10} y={870} color={PRIMARY} />

        {/* Z3 — text: network bottom ~750, text at 880 (gap=130px ✓) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 890, textAlign: "center" }}>
            <SplitReveal text="Power your" delay={14} fontSize={54} fontWeight={700}
              fontFamily={montserrat} color={SECONDARY} springConfig={SPRINGS.snappy}
              style={{ textShadow: TEXT_SHADOW, display: "inline-block" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 970, textAlign: "center" }}>
            <ChromaticAberration intensity={interpolate(fl, [20, 24, 30], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="FUTURE" delay={20} duration={10}
                fontSize={110} fontWeight={800} fontFamily={montserrat}
                color={PRIMARY} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TEXT_SHADOW, textAlign: "center" }} />
            </ChromaticAberration>
          </div>
        </div>

        <LowerFiller frame={fl} delay={22} variant="dots" />
      </div>

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(92,179,56,0.04)" sd="bkON4c" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterON4Green: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs><filter id="noise-on4"><feTurbulence baseFrequency={0.65} numOctaves={4} type="fractalNoise" /></filter></defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: "url(#noise-on4)", opacity: 0.04, pointerEvents: "none" }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(61,216,216,0.3)" />
      <ScanLineFlash progress={interpolate(frame, [46, 50], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 98], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
    </AbsoluteFill>
  );
};
