/**
 * DeskGridIter6 — Design = Système de Décision Visuelle
 * desk-grid template — Iteration cycle 2, iter 1
 * Transcription: « Le design n'est pas de la décoration. C'est un système de décision visuelle. Chaque pixel a une intention. »
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, Typewriter, SplitReveal, MaskExpand,
  ArcEntrance, PathFollower, sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (desk-grid template) ───────────────────────────────────────────
const BG = "#f0ede8";
const SURFACE = "#e8e4dc";
const PRIMARY = "#1a1a1a";
const ACCENT = "#d4382c";
const MUTED = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT = "#b0ada8";
const STRING_RED = "#c43a2e";
const CRIMSON = "#8b1a1a";
const CRIMSON_DEEP = "#4a0808";

const FPS = 24;

// ─── CAMERA WANDER (BIBLE: 4 axes always) ───────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ───────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3]; // Z0..Z4
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER BACKGROUND ─────────────────────────────────────────────────
const GridPaper: React.FC = () => {
  const spacing = 40;
  const cols = Math.ceil(1080 / spacing) + 1;
  const rows = Math.ceil(1920 / spacing) + 1;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
        {Array.from({ length: cols }, (_, i) => (
          <line key={`v${i}`} x1={i * spacing} y1={0} x2={i * spacing} y2={1920}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * spacing} x2={1080} y2={i * spacing}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {Array.from({ length: cols }, (_, c) =>
          Array.from({ length: rows }, (_, r) => (
            <circle key={`d${c}_${r}`} cx={c * spacing} cy={r * spacing} r={1.5}
              fill={GRID_DOT} opacity={0.5} />
          ))
        )}
      </svg>
    </div>
  );
};

// ─── TORN NOTE CARD ─────────────────────────────────────────────────────────
const TornNote: React.FC<{
  x: number; y: number; w: number; h: number;
  rotation?: number; frame: number; delay?: number;
}> = ({ x, y, w, h, rotation = 3, frame, delay = 0 }) => {
  const p = sp(frame, delay, FPS, SPRINGS.wobbly);
  const wobble = interpolate(p, [0, 1], [6, 0]);
  const scale = interpolate(p, [0, 1], [0.92, 1]);
  const opacity = interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: x - w / 2, top: y - h / 2,
      width: w, height: h,
      transform: `rotate(${rotation + wobble}deg) scale(${scale})`,
      opacity,
    }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <path
          d={`M8 4 ${Array.from({ length: 22 }, (_, i) => {
            const tx = (i / 22) * w;
            const ty = 3 + Math.sin(i * 1.4) * 4;
            return `L${tx} ${ty}`;
          }).join(" ")} L${w - 4} 4 ${Array.from({ length: 32 }, (_, i) => {
            const ty = (i / 32) * h;
            const tx = w - 3 + Math.sin(i * 0.8) * 3;
            return `L${tx} ${ty}`;
          }).join(" ")} L${w - 4} ${h - 4} ${Array.from({ length: 22 }, (_, i) => {
            const tx = w - (i / 22) * w;
            const ty = h - 3 + Math.sin(i * 1.2) * 4;
            return `L${tx} ${ty}`;
          }).join(" ")} L4 ${h - 4} ${Array.from({ length: 32 }, (_, i) => {
            const ty = h - (i / 32) * h;
            const tx = 3 + Math.sin(i * 0.6) * 3;
            return `L${tx} ${ty}`;
          }).join(" ")} Z`}
          fill={SURFACE}
          filter="drop-shadow(0 8px 15px rgba(0,0,0,0.12))"
        />
      </svg>
      {/* Red thumbtack */}
      <div style={{ position: "absolute", top: -12, left: w / 2 - 10 }}>
        <svg width={20} height={20} viewBox="0 0 20 20">
          <circle cx={10} cy={10} r={8} fill={ACCENT} />
          <circle cx={8} cy={8} r={3} fill="#e85a50" opacity={0.6} />
          <circle cx={10} cy={10} r={2} fill={CRIMSON} />
        </svg>
      </div>
    </div>
  );
};

// ─── RED STRINGS ────────────────────────────────────────────────────────────
const RedStrings: React.FC<{
  frame: number; delay: number;
  paths?: string[];
}> = ({ frame, delay, paths }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2200;
  const defaultPaths = [
    "M-50 380 C300 330, 650 480, 1130 360",
    "M-30 680 C280 730, 720 570, 1110 720",
  ];
  const usePaths = paths ?? defaultPaths;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {usePaths.map((d, i) => (
        <path key={i} d={d}
          fill="none" stroke={STRING_RED}
          strokeWidth={4 - i} strokeLinecap="round"
          strokeDasharray={dashLen}
          strokeDashoffset={dashLen * (1 - p)}
          opacity={1 - i * 0.15}
        />
      ))}
    </svg>
  );
};

// ─── LEAF SHADOWS ───────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("leaf6", frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07,
      filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M200 300 C250 250, 350 280, 400 350 C450 280, 350 220, 200 300Z" fill="#000" />
        <path d="M700 250 C750 200, 880 230, 900 320 C830 280, 760 300, 700 250Z" fill="#000" />
        <path d="M150 850 C200 800, 380 830, 400 920 C350 880, 220 900, 150 850Z" fill="#000" />
        <path d="M650 1050 C700 1000, 850 1030, 880 1120 C820 1080, 720 1100, 650 1050Z" fill="#000" />
        <path d="M350 1450 C400 1400, 550 1430, 570 1520 C510 1480, 420 1500, 350 1450Z" fill="#000" />
      </svg>
    </div>
  );
};

// ─── BARCODE ────────────────────────────────────────────────────────────────
const Barcode: React.FC<{ x: number; y: number; frame: number; delay: number }> = ({ x, y, frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const opacity = interpolate(p, [0, 0.3], [0, 0.55], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      <svg width={60} height={30} viewBox="0 0 60 30">
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 3} y={0} width={i % 3 === 0 ? 2 : 1} height={25}
            fill={PRIMARY} opacity={0.65} />
        ))}
        <text x={0} y={30} fontSize={6} fill={MUTED} fontFamily={inter}>9180245</text>
      </svg>
    </div>
  );
};

// ─── DECISION NETWORK SVG (S2 hero) ────────────────────────────────────────
const DecisionNetwork: React.FC<{ frame: number; delay: number; size?: number }> = ({
  frame, delay, size = 650,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const nodePositions = [
    { cx: 325, cy: 100 },
    { cx: 150, cy: 250 },
    { cx: 500, cy: 230 },
    { cx: 80, cy: 420 },
    { cx: 300, cy: 400 },
    { cx: 520, cy: 420 },
    { cx: 325, cy: 560 },
  ];
  const connections = [
    [0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [5, 6],
  ];
  const dashLen = 800;
  return (
    <svg width={size} height={size} viewBox="0 0 650 650"
      style={{ filter: "drop-shadow(0 8px 30px rgba(139,26,26,0.2))" }}>
      <defs>
        <radialGradient id="nodeGrad6" cx="40%" cy="40%">
          <stop offset="0%" stopColor="#f4f0ea" />
          <stop offset="60%" stopColor={SURFACE} />
          <stop offset="100%" stopColor="#d4cfc4" />
        </radialGradient>
        <radialGradient id="nodeAccent6" cx="40%" cy="40%">
          <stop offset="0%" stopColor="#e85a50" />
          <stop offset="60%" stopColor={ACCENT} />
          <stop offset="100%" stopColor={CRIMSON} />
        </radialGradient>
      </defs>
      {/* Connection lines */}
      {connections.map(([a, b], i) => {
        const stagger = i * 2;
        const lineP = sp(frame, delay + stagger, FPS, SPRINGS.gentle);
        const from = nodePositions[a];
        const to = nodePositions[b];
        const mx = (from.cx + to.cx) / 2 + (i % 2 === 0 ? 30 : -30);
        const my = (from.cy + to.cy) / 2 + (i % 3 === 0 ? -20 : 20);
        return (
          <path key={i}
            d={`M${from.cx} ${from.cy} Q${mx} ${my} ${to.cx} ${to.cy}`}
            fill="none" stroke={STRING_RED} strokeWidth={2.5}
            strokeDasharray={dashLen}
            strokeDashoffset={dashLen * (1 - lineP)}
            strokeLinecap="round" opacity={0.7}
          />
        );
      })}
      {/* Nodes */}
      {nodePositions.map((pos, i) => {
        const stagger = i * 3;
        const nodeP = sp(frame, delay + stagger, FPS, SPRINGS.snappy);
        const s = interpolate(nodeP, [0, 1], [0, 1]);
        const isCenter = i === 4;
        const r = isCenter ? 35 : 25;
        return (
          <g key={i} transform={`translate(${pos.cx}, ${pos.cy}) scale(${s})`}>
            <circle cx={0} cy={0} r={r + 8} fill="none"
              stroke={isCenter ? ACCENT : GRID_DOT} strokeWidth={1} opacity={0.3} />
            <circle cx={0} cy={0} r={r}
              fill={isCenter ? "url(#nodeAccent6)" : "url(#nodeGrad6)"}
              stroke={isCenter ? ACCENT : "#c8c4bc"} strokeWidth={2} />
            <circle cx={-r * 0.2} cy={-r * 0.2} r={r * 0.3}
              fill="rgba(255,255,255,0.3)" />
          </g>
        );
      })}
    </svg>
  );
};

// ─── RIBBON WIPE TRANSITION ─────────────────────────────────────────────────
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 16,
}) => {
  const fl = frame - start;
  if (fl < 0 || fl > duration) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50 }}>
      {[0, 4, 8].map((stagger, i) => {
        const p = interpolate(fl, [stagger, stagger + duration * 0.6], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const y = 280 + i * 520;
        return (
          <div key={i} style={{
            position: "absolute",
            left: -200 + p * 1480,
            top: y, width: 1480, height: 7,
            backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.85, 0.85, 0]),
            transform: `rotate(${-4 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Pas de la décoration" (hero-center + text-bottom-left)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open FAST (BIBLE rule 12)
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [30, 0]);

  // Camera exit
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  const cam = useCamera(frame, "i6s1");
  const driftX = interpolate(fl, [0, END - START], [0, 4], { extrapolateRight: "clamp" });

  // Content fade-in (BIBLE rule 26: no bleed-through)
  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * cam.wZ}) translate(${cam.wX + openX + driftX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-D6">
            <div style={{
              position: "absolute", left: 580, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 380,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
            }}>D</div>
          </MaskExpand>
          <Ghost t="PIXEL" f={fl} s="dg6g1" fs={280} x={-50} y={500}
            c="rgba(26,26,26,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — props + red strings */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt6s1" sp={0.25} />
          <RedStrings frame={fl} delay={10} />
          {/* Fountain pen (top-left) */}
          <div style={{
            position: "absolute", left: 70, top: 150,
            width: 180, height: 35,
            background: "linear-gradient(135deg, #333 0%, #1a1a1a 100%)",
            borderRadius: 4,
            transform: "rotate(42deg)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }} />
          {/* Paperclip (bottom-left) */}
          <svg width={40} height={80} style={{ position: "absolute", left: 90, top: 1580, transform: "rotate(15deg)" }}>
            <path d="M20 5 L20 60 C20 70, 30 70, 30 60 L30 15 C30 10, 20 10, 20 15 L20 50"
              fill="none" stroke="#b0b0b0" strokeWidth={3} />
          </svg>
          {/* Torn note behind hero */}
          <TornNote x={540} y={560} w={420} h={380} rotation={2.5} frame={fl} delay={2} />
          <Barcode x={690} y={700} frame={fl} delay={20} />
        </div>

        {/* Z2 — hero AI image: pixel grid macro */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 540 - 310, top: 280 }}>
            <AnimatedImage
              src="generated/pixel-grid-macro.png"
              delay={3}
              width={620}
              height={620}
              entrance="scale-rotate"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="pxg6"
              borderRadius={12}
              shadow={true}
            />
          </div>
        </div>

        {/* Z3 — text (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Small connector text */}
          <div style={{ position: "absolute", left: 200, top: 1080 }}>
            <SplitReveal
              text="pas de la"
              delay={8}
              fontSize={24}
              fontWeight={300}
              fontFamily={inter}
              color={MUTED}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* DÉCORATION — big accent keyword */}
          <div style={{ position: "absolute", left: 200, top: 1110 }}>
            <ChromaticAberration intensity={fl > 14 && fl < 32 ? 0.35 : 0}>
              <CharStagger
                text="DÉCORATION"
                delay={12}
                fontSize={100}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="scale"
                charGap={2}
                springConfig={SPRINGS.elastic}
                style={{
                  letterSpacing: "-0.03em",
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                }}
              />
            </ChromaticAberration>
            {/* Strikethrough line */}
            {fl > 20 && (
              <div style={{
                position: "absolute", top: 55, left: 0,
                width: interpolate(fl, [20, 28], [0, 850], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                }),
                height: 6, backgroundColor: PRIMARY,
                transformOrigin: "left center",
              }} />
            )}
          </div>
          {/* Lower filler — progress line */}
          <div style={{
            position: "absolute", left: 200, top: 1450,
            width: interpolate(fl, [24, 44], [0, 680], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            height: 3, backgroundColor: GRID_DOT, opacity: 0.5,
          }} />
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk6s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Système de décision" (crimson break + hero-bottom SVG network)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47;
  const END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const exitScale = interpolate(exitP, [0, 1], [1, 0.96]);

  const cam = useCamera(frame, "i6s2");
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * exitScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 — crimson gradient background */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-S6">
            <div style={{
              position: "absolute", left: 60, top: 120,
              fontFamily: inter, fontWeight: 900, fontSize: 400,
              color: "#4a2020", opacity: 0.06, lineHeight: 1,
            }}>S</div>
          </MaskExpand>
          <Ghost t="SYSTEM" f={fl} s="dg6g2" fs={260} x={-30} y={400}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — subtle grid overlay + single red string */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(244,240,234,0.08)" sd="dt6s2" sp={0.2} />
          <RedStrings frame={frame} delay={START + 8}
            paths={["M-40 500 C350 460, 700 550, 1120 480"]}
          />
        </div>

        {/* Z2 — hero: decision network SVG */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 540 - 325, top: 800 }}>
            <DecisionNetwork frame={frame} delay={START + 4} size={650} />
          </div>
        </div>

        {/* Z3 — text (top-right, inverted for crimson bg) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector text */}
          <div style={{ position: "absolute", right: 120, top: 320 }}>
            <SplitReveal
              text="un système de"
              delay={START}
              fontSize={26}
              fontWeight={400}
              fontFamily={playfairIt}
              color="#f4f0ea"
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic", textAlign: "right" }}
            />
          </div>
          {/* DÉCISION — big accent */}
          <div style={{ position: "absolute", right: 120, top: 360 }}>
            <ChromaticAberration intensity={fl > 10 && fl < 28 ? 0.4 : 0}>
              <CharStagger
                text="DÉCISION"
                delay={START + 8}
                fontSize={90}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="bottom"
                charGap={2}
                springConfig={SPRINGS.elastic}
                style={{
                  textShadow: `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30`,
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Sub text */}
          <div style={{ position: "absolute", right: 120, top: 470 }}>
            <Typewriter
              text="visuelle."
              delay={START + 16}
              speed={1.5}
              fontSize={28}
              fontWeight={300}
              fontFamily={inter}
              color="rgba(244,240,234,0.7)"
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* Lower filler — thin accent line */}
          <div style={{
            position: "absolute", right: 120, top: 1550,
            width: 200, height: 2,
            backgroundColor: STRING_RED,
            opacity: interpolate(fl, [20, 30], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }} />
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.15)" sd="bk6s2" />
        </div>
      </div>

      {/* Heavier vignette for crimson scene (template spec) */}
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Chaque pixel a une intention" (split-diagonal layout)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95;
  const END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);

  const cam = useCamera(frame, "i6s3");
  const driftL = interpolate(fl, [0, END - START], [0, -5], { extrapolateRight: "clamp" });
  const microZoom = interpolate(fl, [0, END - START], [1, 1.02], { extrapolateRight: "clamp" });

  const contentOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * microZoom * cam.wZ}) translate(${cam.wX + driftL}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 — grid paper + leaf shadows */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-I6">
            <div style={{
              position: "absolute", left: 700, top: 140,
              fontFamily: inter, fontWeight: 900, fontSize: 380,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>I</div>
          </MaskExpand>
          <Ghost t="INTENT" f={fl} s="dg6g3" fs={260} x={20} y={480}
            c="rgba(26,26,26,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — props */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(180,170,160,0.1)" sd="dt6s3" sp={0.3} />
          {/* Tape strip (bottom-right) */}
          <div style={{
            position: "absolute", right: 80, bottom: 350,
            width: 120, height: 30,
            background: "rgba(240,230,210,0.6)",
            transform: "rotate(-8deg)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }} />
          {/* Aged paper (top-right) */}
          <div style={{
            position: "absolute", right: -30, top: 120,
            width: 180, height: 140,
            background: `linear-gradient(135deg, #e8dcc8 0%, #d8c8a8 100%)`,
            clipPath: "polygon(5% 0%, 95% 3%, 100% 92%, 8% 100%)",
            opacity: 0.7,
            transform: "rotate(5deg)",
          }} />
        </div>

        {/* Z2 — hero AI image: single pixel glow (left-center) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 80, top: 350 }}>
            <AnimatedImage
              src="generated/single-pixel-glow.png"
              delay={START + 3}
              width={550}
              height={550}
              entrance="scale-up"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="spx6"
              borderRadius="50%"
              shadow={true}
              style={{
                filter: "drop-shadow(0 0 40px rgba(212,56,44,0.15))",
              }}
            />
          </div>
          {/* Expanding ring around pixel */}
          {fl > 8 && (
            <svg width={700} height={700} style={{
              position: "absolute", left: 80 - 75, top: 350 - 75,
              opacity: interpolate(fl, [8, 30], [0.4, 0], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              <circle cx={350} cy={350}
                r={interpolate(fl, [8, 30], [200, 350], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                })}
                fill="none" stroke={ACCENT} strokeWidth={2} />
            </svg>
          )}
        </div>

        {/* Z3 — text (right side) */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", right: 100, top: 540 }}>
            <Typewriter
              text="chaque pixel"
              delay={START}
              speed={1.2}
              fontSize={24}
              fontWeight={400}
              fontFamily={inter}
              color={PRIMARY}
            />
          </div>
          <div style={{ position: "absolute", right: 100, top: 580 }}>
            <ChromaticAberration intensity={fl > 10 && fl < 28 ? 0.4 : 0}>
              <CharStagger
                text="INTENTION"
                delay={START + 8}
                fontSize={95}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="rotate"
                charGap={2}
                springConfig={SPRINGS.slam}
                style={{
                  textShadow: `0 0 80px ${ACCENT}40, 0 0 160px ${ACCENT}20`,
                  letterSpacing: "-0.02em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Lower filler — dots separator */}
          <div style={{
            position: "absolute", right: 100, top: 1500,
            display: "flex", gap: 12,
            opacity: interpolate(fl, [15, 25], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} style={{
                width: 10, height: 10, borderRadius: "50%",
                backgroundColor: i === 2 ? ACCENT : GRID_DOT,
              }} />
            ))}
          </div>
        </div>

        {/* Z4 — bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.1)" sd="bk6s3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter6: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Ribbon wipe transitions */}
      <RibbonWipe frame={frame} start={43} duration={14} />
      <RibbonWipe frame={frame} start={91} duration={14} />

      {/* Global effects (desk-grid template values) */}
      <LightLeak
        progress={interpolate(frame, [0, 18, 45], [0, 0.25, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,248,230,0.7)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [43, 50], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [91, 98], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Grain opacity={0.025} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.08)" />
    </AbsoluteFill>
  );
};
