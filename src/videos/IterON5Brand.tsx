/**
 * IterON5Brand — "Your brand is invisible" (olive-network template)
 * Iteration 5: ALL cumulative improvements (rules 17-33)
 * KEY: 3 DIFFERENT LAYOUTS per rule 29/33:
 *   S1 = split-horizontal (visual left + text right)
 *   S2 = full-bleed-stat (giant counter center)
 *   S3 = text-over-visual (network bg + overlay band)
 * Rule 31: Ghost/Dots/Bokeh INSIDE contentOp
 * Rule 32: 4-frame transitions max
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

// ─── EYE SVG (invisible metaphor) ──────────────────────────────────────────
const EyeSVG: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.elastic);
  const crossP = interpolate(fl, [10, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <svg viewBox="0 0 300 300" width={400} height={400}>
      <defs>
        <filter id="eye-glow-on5">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={PRI} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={PRI} floodOpacity="0.15" />
        </filter>
      </defs>
      {/* Eye outline */}
      <path
        d="M30 150 Q150 50, 270 150 Q150 250, 30 150Z"
        fill="none" stroke={SEC} strokeWidth={3} opacity={0.6 * drawP}
        filter="url(#eye-glow-on5)"
      />
      {/* Iris */}
      <circle cx={150} cy={150} r={45 * drawP} fill="none" stroke={BLU}
        strokeWidth={3} opacity={0.7 * drawP} />
      {/* Pupil */}
      <circle cx={150} cy={150} r={20 * drawP} fill={PRI} opacity={0.8 * drawP} />
      {/* Cross-out slash */}
      <line
        x1={60} y1={240} x2={60 + 180 * crossP} y2={240 - 180 * crossP}
        stroke="#c0392b" strokeWidth={5} strokeLinecap="round" opacity={crossP * 0.9}
      />
      {/* Second slash */}
      <line
        x1={60} y1={60} x2={60 + 180 * crossP} y2={60 + 180 * crossP}
        stroke="#c0392b" strokeWidth={3} strokeLinecap="round" opacity={crossP * 0.5}
      />
      {/* Scan lines */}
      {[100, 150, 200].map((y, i) => {
        const lP = sp(fl, 4 + i * 3, FPS, SPRINGS.snappy);
        return (
          <line key={i} x1={50} y1={y} x2={50 + 200 * lP} y2={y}
            stroke={CYN} strokeWidth={1} opacity={0.2 * lP} />
        );
      })}
    </svg>
  );
};

// ─── BRAND NETWORK (full-bleed background for S3) ──────────────────────────
const BrandNetwork: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const hubP = sp(fl, 0, FPS, SPRINGS.elastic);
  const nodes = [
    { a: -90, d: 280, label: "Logo" },
    { a: -30, d: 320, label: "Voice" },
    { a: 30, d: 260, label: "Color" },
    { a: 90, d: 300, label: "Font" },
    { a: 150, d: 340, label: "Story" },
    { a: 210, d: 280, label: "Trust" },
    { a: -60, d: 200, label: "Style" },
    { a: 120, d: 220, label: "Value" },
  ];

  return (
    <svg width={900} height={900} style={{ position: "absolute", left: 540 - 450, top: 300 }}>
      {/* Hub */}
      <circle cx={450} cy={450} r={70 * hubP} fill={BLU} opacity={0.12} />
      <circle cx={450} cy={450} r={75 * hubP} fill="none" stroke={SEC} strokeWidth={1.5} opacity={0.2} />
      {/* Sun icon */}
      <circle cx={450} cy={450} r={22 * hubP} fill={PRI} opacity={hubP * 0.3} />

      {nodes.map((n, i) => {
        const nP = sp(fl, 6 + i * 2, FPS, SPRINGS.snappy);
        const rad = (n.a * Math.PI) / 180;
        const nx = 450 + Math.cos(rad) * n.d;
        const ny = 450 + Math.sin(rad) * n.d;
        const mx = 450 + (nx - 450) * 0.4;
        const path = `M450,450 L${mx},450 L${mx},${ny} L${nx},${ny}`;
        const pLen = Math.abs(mx - 450) + Math.abs(ny - 450) + Math.abs(nx - mx);
        const lineP = interpolate(nP, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

        return (
          <g key={i} opacity={0.3}>
            <path d={path} fill="none" stroke={GRN} strokeWidth={1}
              strokeDasharray={pLen} strokeDashoffset={pLen * (1 - lineP)} opacity={nP} />
            <circle cx={nx} cy={ny} r={18 * nP} fill={SEC} opacity={nP * 0.7} />
            <text x={nx} y={ny + 4} textAnchor="middle" fill="#1a2600"
              fontSize="10" fontFamily={mont} fontWeight="700" opacity={nP * 0.5}>
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── UNDERLINE RULE (signature) ────────────────────────────────────────────
const Underline: React.FC<{ f: number; d: number; y: number; x?: number; w?: number; c?: string }> = ({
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
const VAccent: React.FC<{ f: number; d: number; x: number; y: number; h?: number }> = ({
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

// ─── LOWER FILLER (rule 21) ────────────────────────────────────────────────
const LFill: React.FC<{ f: number; d: number; v?: "line" | "dots" | "pills"; labels?: string[] }> = ({
  f, d, v = "line", labels = [],
}) => {
  const p = interpolate(f, [d, d + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (p < 0.01) return null;

  return (
    <div style={{ position: "absolute", left: 200, right: 200, top: 1500, opacity: p }}>
      {v === "line" && (
        <>
          <div style={{ width: "100%", height: 1, backgroundColor: SEC, opacity: 0.15 }}>
            <div style={{ width: `${p * 50}%`, height: "100%", backgroundColor: PRI, opacity: 0.5 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: SEC,
                opacity: i <= Math.ceil(p * 3) ? 0.3 : 0.08 }} />
            ))}
          </div>
        </>
      )}
      {v === "dots" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: CYN,
              opacity: i <= Math.ceil(p * 5) ? 0.4 : 0.1 }} />
          ))}
        </div>
      )}
      {v === "pills" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          {(labels.length > 0 ? labels : ["A", "B", "C"]).map((l, i) => {
            const pp = sp(f, d + i * 4, FPS, SPRINGS.snappy);
            return (
              <div key={i} style={{
                backgroundColor: SEC, color: "#1a2600", fontFamily: mont,
                fontWeight: 500, fontSize: 16, padding: "2px 10px", borderRadius: 4,
                transform: `scale(${pp})`, opacity: pp,
              }}>{l}</div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S1 — SPLIT HORIZONTAL: Eye left + text right
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OS);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  // Rule 26: content fades in from frame 2
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Rule 32: 4-frame exit
  const xP = interpolate(fl, [E - S - 4, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xOp = interpolate(xP, [0, 1], [1, 0]);
  const xBlur = interpolate(xP, [0, 1], [0, 6]);

  const cam = useCam(frame, "on5s1");

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur + xBlur}px)`,
      transform: `scale(${oScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xOp,
    }}>
      {/* Rule 31: ALL layers inside contentOp */}
      <div style={{ opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="BRAND" f={fl} s="gON5a" fs={300} x={-60} y={400} c="rgba(232,160,18,0.04)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(61,216,216,0.06)" sd="dtON5a" />
        </div>

        {/* Z2 — Eye SVG LEFT half (x=40-440, centered at x=240) */}
        <div style={{
          position: "absolute", left: 40, top: 500,
          transform: pxT(2, cam, `scale(${interpolate(sp(fl, 2, FPS, SPRINGS.elastic), [0, 1], [0.8, 1])})`),
        }}>
          <EyeSVG frame={fl} delay={2} />
        </div>

        {/* Z3 — Text RIGHT half (x=520+) — LEFT-ALIGNED within right zone */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 520, right: 60, top: 580 }}>
            <SplitReveal text="Your brand is" delay={8} fontSize={48} fontWeight={700}
              fontFamily={mont} color={SEC} springConfig={SPRINGS.snappy}
              style={{ textShadow: TS }} />
          </div>
          <div style={{ position: "absolute", left: 520, right: 60, top: 660 }}>
            <ChromaticAberration intensity={interpolate(fl, [12, 16, 22], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="INVISIBLE" delay={12} duration={8}
                fontSize={72} fontWeight={800} fontFamily={mont}
                color={PRI} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TS }} />
            </ChromaticAberration>
          </div>
          {/* Signature underline (rule 27) — right half only */}
          <Underline f={fl} d={16} y={760} x={520} w={440} />
        </div>

        <LFill f={fl} d={18} v="line" />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(232,160,18,0.04)" sd="bkON5a" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S2 — FULL-BLEED STAT: Giant 82% center screen
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 48, E = 96;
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

  const cam = useCam(frame, "on5s2");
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
          <Ghost t="82" f={fl} s="gON5b" fs={500} x={-20} y={300} c="rgba(74,158,219,0.03)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(74,158,219,0.06)" sd="dtON5b" />
        </div>

        {/* Z2 — Large concentric badge BEHIND counter */}
        <div style={{
          position: "absolute", left: 540 - 200, top: 550,
          transform: pxT(2, cam, `scale(${badgeP})`), transformOrigin: "center",
        }}>
          <svg viewBox="0 0 400 400" width={400} height={400}>
            <circle cx={200} cy={200} r={190} fill="none" stroke={SEC} strokeWidth={2} opacity={0.15} />
            <circle cx={200} cy={200} r={160} fill="none" stroke={BLU} strokeWidth={3} opacity={0.2} />
            <circle cx={200} cy={200} r={130} fill={BLU} opacity={0.06} />
          </svg>
        </div>

        {/* Signature: vertical accent flanking stat (rule 27) */}
        <VAccent f={fl} d={6} x={280} y={480} h={500} />
        <VAccent f={fl} d={8} x={800} y={480} h={500} />

        {/* Z3 — FULL-BLEED STAT layout */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Small label above */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 520, textAlign: "center" }}>
            <CharStagger text="judge by first impression" delay={8} fontSize={40} fontWeight={700}
              fontFamily={mont} color={SEC} from="bottom" springConfig={SPRINGS.snappy}
              style={{ textShadow: TS, display: "inline-flex", justifyContent: "center" }} />
          </div>
          {/* GIANT COUNTER */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 620, textAlign: "center" }}>
            <CounterRoll from={0} to={82} delay={12} duration={18}
              fontSize={200} fontWeight={800} fontFamily={mont}
              color={PRI} suffix="%"
              style={{ textShadow: TS, textAlign: "center" }} />
          </div>
        </div>

        <LFill f={fl} d={20} v="pills" labels={["Design", "Trust", "Impact"]} />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(74,158,219,0.04)" sd="bkON5b" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  S3 — TEXT-OVER-VISUAL: Network bg + overlay band + text
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S) return null;

  const op = sp(fl, 0, FPS, OS);
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);
  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(fl, [10, E - S], [1, 1.10], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cam = useCam(frame, "on5s3");

  // Overlay band wipe-in
  const bandP = interpolate(fl, [10, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oBlur}px)`,
      transform: `scale(${oScale * zoom * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ opacity: cOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
          <Ghost t="NOW" f={fl} s="gON5c" fs={400} x={-30} y={350} c="rgba(92,179,56,0.04)" fontFamily={mont} />
        </div>
        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(92,179,56,0.06)" sd="dtON5c" />
        </div>

        {/* Z2 — Full-bleed network as BACKGROUND (low opacity) */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <BrandNetwork frame={fl} delay={2} />
        </div>

        {/* Dark overlay band for text readability */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: 780, height: 340,
          background: "linear-gradient(180deg, transparent 0%, rgba(13,20,0,0.7) 15%, rgba(13,20,0,0.7) 85%, transparent 100%)",
          transform: `scaleX(${bandP})`, transformOrigin: "left",
        }} />

        {/* Z3 — Text OVER visual */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 830, textAlign: "center" }}>
            <SplitReveal text="Stand out" delay={14} fontSize={58} fontWeight={700}
              fontFamily={mont} color={SEC} springConfig={SPRINGS.snappy}
              style={{ textShadow: TS, display: "inline-block" }} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 920, textAlign: "center" }}>
            <ChromaticAberration intensity={interpolate(fl, [18, 22, 28], [0, 1.2, 0], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            })}>
              <TextScramble text="NOW" delay={18} duration={10}
                fontSize={140} fontWeight={800} fontFamily={mont}
                color={PRI} scrambleColor="rgba(232,160,18,0.6)"
                style={{ textShadow: TS, textAlign: "center" }} />
            </ChromaticAberration>
          </div>
          {/* Signature underline (rule 27) */}
          <Underline f={fl} d={22} y={1080} c={PRI} />
        </div>

        <LFill f={fl} d={24} v="dots" />

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(92,179,56,0.04)" sd="bkON5c" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
export const IterON5Brand: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs><filter id="noise-on5"><feTurbulence baseFrequency={0.65} numOctaves={4} type="fractalNoise" /></filter></defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: "url(#noise-on5)", opacity: 0.04, pointerEvents: "none" }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.3, 0], { extrapolateRight: "clamp" })} color="rgba(61,216,216,0.3)" />
      <ScanLineFlash progress={interpolate(frame, [46, 50], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [94, 98], [0, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.5} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
    </AbsoluteFill>
  );
};
