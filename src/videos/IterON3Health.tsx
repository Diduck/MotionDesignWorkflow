/**
 * IterON3Health — "AI detects cancer faster" (olive-network template)
 * Iteration 3: Cumulative improvements from iter1+2:
 * - Center-aligned, no blobs, proximity ≤200px
 * - FAST camera open, scene exit BEFORE enter (no ghosting)
 * - Lower-third decorative filler
 * - Hero visuals ≥400px rendered size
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
const TEXT_SHADOW = "2px 3px 6px rgba(0,0,0,0.5)";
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

// ─── HEARTBEAT MONITOR SVG (≥400px rendered) ─────────────────────────────────
const HeartbeatMonitor: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = interpolate(fl, [0, 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // Heartbeat line animation
  const lineX = interpolate(fl, [0, 40], [0, 500], { extrapolateRight: "clamp" });
  const pulse = Math.sin(frame * 0.15) * 0.15;

  return (
    <svg viewBox="0 0 500 350" width={550} height={400}>
      <defs>
        <filter id="heart-glow-on3">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={ACCENT_CYAN} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={ACCENT_CYAN} floodOpacity="0.2" />
        </filter>
      </defs>
      {/* Monitor frame */}
      <rect x="20" y="20" width="460" height="310" rx="20" fill="none"
        stroke={SECONDARY} strokeWidth={3} opacity={0.3 * drawP} />
      {/* Grid lines */}
      {[80, 140, 200, 260].map((y, i) => (
        <line key={`h${i}`} x1="40" y1={y} x2="460" y2={y} stroke={SECONDARY}
          strokeWidth={0.5} opacity={0.1 * drawP} />
      ))}
      {[100, 180, 260, 340, 420].map((x, i) => (
        <line key={`v${i}`} x1={x} y1="40" x2={x} y2="310" stroke={SECONDARY}
          strokeWidth={0.5} opacity={0.1 * drawP} />
      ))}
      {/* Heartbeat line */}
      <path
        d="M40 175 L120 175 L140 175 L160 100 L180 250 L200 80 L220 200 L240 175 L320 175 L340 175 L360 100 L380 250 L400 80 L420 200 L440 175 L460 175"
        fill="none" stroke={ACCENT_CYAN} strokeWidth={3}
        strokeDasharray={800} strokeDashoffset={800 - lineX * 1.6}
        filter="url(#heart-glow-on3)" strokeLinecap="round"
      />
      {/* Pulse dot */}
      {fl > 8 && (
        <circle cx={Math.min(40 + lineX, 460)} cy={175}
          r={6 + pulse * 4} fill={ACCENT_CYAN} opacity={0.8}>
        </circle>
      )}
      {/* BPM text */}
      <text x="420" y="60" textAnchor="end" fill={ACCENT_GREEN}
        fontSize="28" fontFamily={montserrat} fontWeight="700" opacity={drawP}>
        {fl > 12 ? "AI" : ""}
      </text>
    </svg>
  );
};

// ─── BRAIN SCAN SVG (≥400px) ─────────────────────────────────────────────────
const BrainScan: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.heavy);
  const scanLine = interpolate(fl, [6, 30], [0, 350], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const pulse = 0.5 + Math.sin(frame * 0.1) * 0.15;

  return (
    <svg viewBox="0 0 350 350" width={500} height={500}>
      <defs>
        <filter id="brain-glow-on3">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ACCENT_BLUE} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={ACCENT_BLUE} floodOpacity="0.15" />
        </filter>
        <clipPath id="brain-clip-on3">
          <rect x="0" y="0" width="350" height={scanLine} />
        </clipPath>
      </defs>
      {/* Outer circle */}
      <circle cx="175" cy="175" r={160 * drawP} fill="none" stroke={SECONDARY}
        strokeWidth={2} opacity={0.3} />
      {/* Brain outline — revealed by scan */}
      <g clipPath="url(#brain-clip-on3)" opacity={drawP}>
        <path
          d="M175 40 C120 40, 70 80, 60 130 C50 180, 65 220, 90 250 C80 260, 75 280, 85 300 C95 320, 130 330, 160 320 L175 310 L190 320 C220 330, 255 320, 265 300 C275 280, 270 260, 260 250 C285 220, 300 180, 290 130 C280 80, 230 40, 175 40Z"
          fill="none" stroke={ACCENT_BLUE} strokeWidth={2.5} filter="url(#brain-glow-on3)"
        />
        {/* Brain folds */}
        <path d="M175 70 C155 90, 120 100, 110 140" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
        <path d="M175 70 C195 90, 230 100, 240 140" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
        <path d="M100 170 C130 160, 150 180, 175 170" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
        <path d="M175 170 C200 180, 220 160, 250 170" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
        <path d="M120 210 C140 200, 160 220, 175 210" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
        <path d="M175 210 C190 220, 210 200, 230 210" fill="none" stroke={ACCENT_CYAN} strokeWidth={1.5} opacity={0.5} />
      </g>
      {/* Scan line */}
      {scanLine > 0 && scanLine < 350 && (
        <line x1="30" y1={scanLine} x2="320" y2={scanLine}
          stroke={ACCENT_GREEN} strokeWidth={2} opacity={pulse} />
      )}
      {/* Detection highlight dots */}
      {fl > 18 && [
        { x: 130, y: 140 }, { x: 220, y: 160 }, { x: 160, y: 220 },
      ].map((pt, i) => {
        const dP = sp(fl, 18 + i * 3, FPS, SPRINGS.elastic);
        return (
          <circle key={i} cx={pt.x} cy={pt.y} r={8 * dP} fill={PRIMARY}
            opacity={0.8 * dP} filter="url(#brain-glow-on3)" />
        );
      })}
    </svg>
  );
};

// ─── MEDICAL NETWORK HUB ─────────────────────────────────────────────────────
const MedicalNetwork: React.FC<{ frame: number; delay: number; cx: number; cy: number }> = ({
  frame, delay, cx, cy,
}) => {
  const fl = Math.max(0, frame - delay);
  const hubP = sp(fl, 0, FPS, SPRINGS.elastic);
  const icons = ["heart", "scan", "pill", "dna", "stethoscope", "ambulance"];

  return (
    <svg width={520} height={520} style={{ position: "absolute", left: cx - 260, top: cy - 260 }}>
      <defs>
        <filter id="med-glow-on3">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ACCENT_BLUE} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={ACCENT_BLUE} floodOpacity="0.15" />
        </filter>
      </defs>
      {/* Center hub */}
      <circle cx={260} cy={260} r={55 * hubP} fill={ACCENT_BLUE} opacity={0.25} filter="url(#med-glow-on3)" />
      <circle cx={260} cy={260} r={60 * hubP} fill="none" stroke={SECONDARY} strokeWidth={2} opacity={0.5} />
      {/* Cross icon in hub */}
      <line x1={260} y1={240} x2={260} y2={280} stroke={SECONDARY} strokeWidth={4}
        opacity={hubP} strokeLinecap="round" />
      <line x1={240} y1={260} x2={280} y2={260} stroke={SECONDARY} strokeWidth={4}
        opacity={hubP} strokeLinecap="round" />

      {/* Nodes */}
      {icons.map((icon, i) => {
        const nodeP = sp(fl, 8 + i * 2, FPS, SPRINGS.snappy);
        const angle = (i / icons.length) * Math.PI * 2 - Math.PI / 2;
        const dist = 190;
        const nx = 260 + Math.cos(angle) * dist * nodeP;
        const ny = 260 + Math.sin(angle) * dist * nodeP;
        const lineP = interpolate(nodeP, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
        return (
          <g key={i}>
            {/* Connector line */}
            <line x1={260} y1={260} x2={260 + (nx - 260) * lineP} y2={260 + (ny - 260) * lineP}
              stroke={ACCENT_GREEN} strokeWidth={1.5} opacity={0.5 * nodeP} />
            {/* Node circle */}
            <circle cx={nx} cy={ny} r={22 * nodeP} fill={SECONDARY} opacity={nodeP * 0.9} />
            {/* Simple icon placeholder (dot) */}
            <circle cx={nx} cy={ny} r={8 * nodeP} fill="#1a2600" opacity={nodeP * 0.6} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── LOWER-THIRD FILLER (rule 21) ────────────────────────────────────────────
const LowerFiller: React.FC<{ frame: number; delay: number; variant?: "line" | "dots" | "pills" }> = ({
  frame, delay, variant = "line",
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
          {["Diagnosis", "Treatment", "Recovery"].map((label, i) => {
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
//  SCENES — with scene exit BEFORE next enter (rule 20)
// ═════════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null; // strict end — no +6 buffer (rule 20)

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  // Exit: last 6 frames → fully invisible by end
  const xP = interpolate(fl, [E - S - 6, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 8]);
  const xOp = interpolate(xP, [0, 1], [1, 0]);

  const cam = useCamera(frame, "on3s1");
  const acP = sp(fl, 16, FPS, SPRINGS.elastic);
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="DETECT" f={fl} s="gON3a" fs={320} x={-50} y={380} c="rgba(232,160,18,0.04)" fontFamily={montserrat} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(61,216,216,0.06)" sd="dtON3a" />
      </div>

      {/* Z2 — Heartbeat monitor LARGE (550x400) centered */}
      <div style={{
        position: "absolute", left: 540 - 275, top: 350,
        transform: pxT(2, cam, `scale(${interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 1], [0.85, 1])})`),
        opacity: interpolate(sp(fl, 3, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <HeartbeatMonitor frame={fl} delay={3} />
      </div>

      {/* Z3 — text centered, hero bottom at 350+400=750, text at 850 (gap=100px ✓) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 850, textAlign: "center" }}>
          <SplitReveal text="AI detects cancer" delay={10} fontSize={54} fontWeight={700}
            fontFamily={montserrat} color={SECONDARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-block" }} />
        </div>
        <div style={{ position: "absolute", left: 100, right: 100, top: 940, textAlign: "center" }}>
          <ChromaticAberration intensity={interpolate(acP, [0, 0.3, 1], [0, 1.2, 0], { extrapolateRight: "clamp" })}>
            <div style={{
              fontFamily: montserrat, fontSize: 100, fontWeight: 800, color: PRIMARY,
              transform: `scale(${acScale})`, transformOrigin: "center center",
              filter: `blur(${interpolate(acP, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(acP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
              textShadow: TEXT_SHADOW,
            }}>FASTER</div>
          </ChromaticAberration>
        </div>
      </div>

      <LowerFiller frame={fl} delay={18} variant="line" />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(232,160,18,0.04)" sd="bkON3a" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const xP = interpolate(fl, [E - S - 6, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xBlur = interpolate(xP, [0, 1], [0, 8]);
  const xOp = interpolate(xP, [0, 1], [1, 0]);

  const zoom = interpolate(fl, [0, E - S], [1, 1.08], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on3s2");
  const cP = sp(fl, 18, FPS, SPRINGS.elastic);
  const cScale = interpolate(cP, [0, 1], [2.0, 1]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SCAN" f={fl} s="gON3b" fs={300} x={30} y={400} c="rgba(74,158,219,0.04)" fontFamily={montserrat} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={8} c="rgba(74,158,219,0.06)" sd="dtON3b" />
      </div>

      {/* Z2 — Brain scan LARGE (500x500) centered */}
      <div style={{
        position: "absolute", left: 540 - 250, top: 280,
        transform: pxT(2, cam, `scale(${interpolate(sp(fl, 4, FPS, SPRINGS.heavy), [0, 1], [0.85, 1])})`),
        opacity: interpolate(sp(fl, 4, FPS, SPRINGS.heavy), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <BrainScan frame={fl} delay={4} />
      </div>

      {/* Z3 — text, brain bottom at 280+500=780, text at 880 (gap=100px ✓) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 880, textAlign: "center" }}>
          <CharStagger text="accuracy in scans" delay={12} fontSize={50} fontWeight={700}
            fontFamily={montserrat} color={SECONDARY} from="bottom" springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-flex", justifyContent: "center" }} />
        </div>
        <div style={{ position: "absolute", left: 100, right: 100, top: 970, textAlign: "center" }}>
          <div style={{
            transform: `scale(${cScale})`, transformOrigin: "center center",
            filter: `blur(${interpolate(cP, [0, 1], [8, 0], { extrapolateRight: "clamp" })}px)`,
            opacity: interpolate(cP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            <CounterRoll from={0} to={94} delay={18} duration={16}
              fontSize={120} fontWeight={800} fontFamily={montserrat}
              color={PRIMARY} suffix="%"
              style={{ textShadow: TEXT_SHADOW, textAlign: "center" }} />
          </div>
        </div>
      </div>

      <LowerFiller frame={fl} delay={20} variant="pills" />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={4} c="rgba(74,158,219,0.04)" sd="bkON3b" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 98, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OPEN_SPRING);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const zoom = interpolate(fl, [10, E - S], [1, 1.12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCamera(frame, "on3s3");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <Ghost t="SAVE" f={fl} s="gON3c" fs={340} x={-40} y={380} c="rgba(92,179,56,0.04)" fontFamily={montserrat} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <Dots f={fl} n={10} c="rgba(92,179,56,0.06)" sd="dtON3c" />
      </div>

      {/* Z2 — Medical network hub LARGE centered at y=480 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
        <MedicalNetwork frame={fl} delay={3} cx={540} cy={480} />
      </div>

      {/* Z3 — text, hub extends to ~740, text at 860 (gap=120px ✓) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 860, textAlign: "center" }}>
          <SplitReveal text="Save more" delay={16} fontSize={54} fontWeight={700}
            fontFamily={montserrat} color={SECONDARY} springConfig={SPRINGS.snappy}
            style={{ textShadow: TEXT_SHADOW, display: "inline-block" }} />
        </div>
        <div style={{ position: "absolute", left: 100, right: 100, top: 950, textAlign: "center" }}>
          <ChromaticAberration intensity={interpolate(fl, [22, 26, 32], [0, 1.2, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          })}>
            <TextScramble text="LIVES" delay={22} duration={10}
              fontSize={110} fontWeight={800} fontFamily={montserrat}
              color={PRIMARY} scrambleColor="rgba(232,160,18,0.6)"
              style={{ textShadow: TEXT_SHADOW, textAlign: "center" }} />
          </ChromaticAberration>
        </div>
      </div>

      <LowerFiller frame={fl} delay={24} variant="dots" />

      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
        <Bokeh f={fl} n={5} c="rgba(92,179,56,0.04)" sd="bkON3c" />
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterON3Health: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs><filter id="noise-on3"><feTurbulence baseFrequency={0.65} numOctaves={4} type="fractalNoise" /></filter></defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: "url(#noise-on3)", opacity: 0.04, pointerEvents: "none" }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(61,216,216,0.3)" />
      <ScanLineFlash progress={interpolate(frame, [46, 50], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [96, 100], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
    </AbsoluteFill>
  );
};
