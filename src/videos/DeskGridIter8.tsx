/**
 * DeskGridIter8 — Blockchain sans crypto
 * desk-grid template — Iteration cycle 2, iter 3
 * Transcription: « La blockchain n'a pas besoin de crypto. C'est un registre immuable.
 *   Elle peut tracer du fret, des diplômes, des votes. »
 *
 * Layout changes vs iter6/iter7:
 * - S1: hero-right-large + text-left (chain links image), CharStagger from="left"
 * - S2: text-over-visual-bg (ledger bg), TextScramble for "IMMUABLE"
 * - S3: crimson-break enumeration (3 staggered rows), SplitReveal entrance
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
  CharStagger, TextScramble, SplitReveal, MaskExpand,
  sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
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
const WHITE = "#f4f0ea";

const FPS = 24;

// ─── CAMERA WANDER (4 axes — BIBLE) ─────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ────────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER (opacity 0.30) ────────────────────────────────────────────────
const GridPaper: React.FC = () => {
  const spacing = 40;
  const cols = Math.ceil(1080 / spacing) + 1;
  const rows = Math.ceil(1920 / spacing) + 1;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.30 }}>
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
            <circle key={`d${c}_${r}`} cx={c * spacing} cy={r * spacing} r={2}
              fill={GRID_DOT} opacity={0.5} />
          ))
        )}
      </svg>
    </div>
  );
};

// ─── TORN NOTE ──────────────────────────────────────────────────────────────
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
          d={`M8 4 ${Array.from({ length: 22 }, (_, i) => `L${(i / 22) * w} ${3 + Math.sin(i * 1.4) * 4}`).join(" ")} L${w - 4} 4 ${Array.from({ length: 32 }, (_, i) => `L${w - 3 + Math.sin(i * 0.8) * 3} ${(i / 32) * h}`).join(" ")} L${w - 4} ${h - 4} ${Array.from({ length: 22 }, (_, i) => `L${w - (i / 22) * w} ${h - 3 + Math.sin(i * 1.2) * 4}`).join(" ")} L4 ${h - 4} ${Array.from({ length: 32 }, (_, i) => `L${3 + Math.sin(i * 0.6) * 3} ${h - (i / 32) * h}`).join(" ")} Z`}
          fill={SURFACE} filter="drop-shadow(0 8px 15px rgba(0,0,0,0.12))"
        />
      </svg>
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

// ─── RED STRINGS ─────────────────────────────────────────────────────────────
const RedStrings: React.FC<{ frame: number; delay: number; paths?: string[] }> = ({
  frame, delay, paths,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2200;
  const defaultPaths = [
    "M-50 350 C350 300, 680 500, 1130 330",
    "M-30 700 C300 750, 750 600, 1110 730",
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {(paths ?? defaultPaths).map((d, i) => (
        <path key={i} d={d}
          fill="none" stroke={STRING_RED}
          strokeWidth={4 - i} strokeLinecap="round"
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
          opacity={1 - i * 0.15}
        />
      ))}
    </svg>
  );
};

// ─── LEAF SHADOWS ────────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("leaf8", frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M160 260 C210 210, 370 240, 410 330 C360 300, 230 320, 160 260Z" fill="#000" />
        <path d="M740 210 C790 170, 920 200, 940 290 C880 250, 800 270, 740 210Z" fill="#000" />
        <path d="M100 900 C150 850, 340 880, 370 970 C320 930, 190 950, 100 900Z" fill="#000" />
        <path d="M700 1100 C750 1050, 900 1080, 930 1170 C870 1130, 760 1150, 700 1100Z" fill="#000" />
      </svg>
    </div>
  );
};

// ─── FOUNTAIN PEN ────────────────────────────────────────────────────────────
const FountainPen: React.FC<{ x: number; y: number; rotation?: number }> = ({
  x, y, rotation = 42,
}) => (
  <div style={{
    position: "absolute", left: x, top: y,
    width: 180, height: 35,
    background: "linear-gradient(135deg, #333 0%, #1a1a1a 100%)",
    borderRadius: 4,
    transform: `rotate(${rotation}deg)`,
    boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
  }} />
);

// ─── LOCK SVG ICON ────────────────────────────────────────────────────────────
const LockIcon: React.FC<{ frame: number; delay: number; size?: number }> = ({
  frame, delay, size = 120,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute",
      transform: `scale(${scale})`,
      transformOrigin: "center bottom",
      opacity,
    }}>
      <svg width={size} height={size} viewBox="0 0 120 120">
        <rect x={20} y={56} width={80} height={56} rx={8}
          fill={SURFACE} stroke={ACCENT} strokeWidth={3} />
        <path d="M38 56 L38 38 C38 22, 82 22, 82 38 L82 56"
          fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
        <circle cx={60} cy={84} r={10} fill={ACCENT} />
        <rect x={56} y={84} width={8} height={14} rx={2} fill={ACCENT} />
        <circle cx={48} cy={76} r={4} fill="rgba(255,255,255,0.25)" />
      </svg>
    </div>
  );
};

// ─── CHAIN LINK SVG STRIP ─────────────────────────────────────────────────────
const ChainStrip: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 1800;
  const opacity = interpolate(p, [0, 0.4], [0, 0.55], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 80, top: 1220, opacity }}>
      <svg width={920} height={80} viewBox="0 0 920 80">
        {/* Horizontal connector line */}
        <path d="M0 40 L920 40"
          fill="none" stroke={STRING_RED} strokeWidth={2}
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
          strokeLinecap="round"
        />
        {/* 4 chain link ovals */}
        {[80, 280, 510, 740].map((cx, i) => {
          const nodeP = sp(frame, delay + i * 4, FPS, SPRINGS.snappy);
          const s = interpolate(nodeP, [0, 1], [0, 1]);
          return (
            <g key={i} transform={`translate(${cx}, 40) scale(${s})`}>
              <ellipse cx={0} cy={-14} rx={22} ry={13}
                fill="none" stroke={GRID_DOT} strokeWidth={3} />
              <ellipse cx={0} cy={14} rx={22} ry={13}
                fill="none" stroke={GRID_DOT} strokeWidth={3} />
            </g>
          );
        })}
        {/* Label */}
        <text x={0} y={76} fontSize={11} fill={MUTED} fontFamily={inter}
          opacity={p}>
          registre distribué — immuable — vérifiable
        </text>
      </svg>
    </div>
  );
};

// ─── ROW ICON — Truck ─────────────────────────────────────────────────────────
const TruckIcon: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <rect x={4} y={24} width={44} height={34} rx={4} fill={WHITE} opacity={0.9} />
    <path d="M48 32 L68 32 L76 46 L76 58 L48 58 Z" fill={WHITE} opacity={0.85} />
    <circle cx={18} cy={62} r={7} fill={WHITE} stroke={CRIMSON} strokeWidth={2} />
    <circle cx={62} cy={62} r={7} fill={WHITE} stroke={CRIMSON} strokeWidth={2} />
    <circle cx={18} cy={62} r={3} fill={CRIMSON} />
    <circle cx={62} cy={62} r={3} fill={CRIMSON} />
    <line x1={12} y1={38} x2={36} y2={38} stroke={CRIMSON} strokeWidth={2} opacity={0.5} />
    <line x1={12} y1={44} x2={30} y2={44} stroke={CRIMSON} strokeWidth={2} opacity={0.5} />
  </svg>
);

// ─── ROW ICON — Diploma/Scroll ─────────────────────────────────────────────
const DiplomaIcon: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <rect x={10} y={14} width={60} height={46} rx={3} fill={WHITE} opacity={0.9} />
    <rect x={10} y={14} width={60} height={8} rx={3} fill={WHITE} opacity={0.6} />
    <rect x={10} y={52} width={60} height={8} rx={3} fill={WHITE} opacity={0.6} />
    <circle cx={16} cy={60} r={6} fill={WHITE} stroke={CRIMSON} strokeWidth={2} />
    <circle cx={64} cy={60} r={6} fill={WHITE} stroke={CRIMSON} strokeWidth={2} />
    <line x1={20} y1={30} x2={60} y2={30} stroke={CRIMSON} strokeWidth={1.5} opacity={0.5} />
    <line x1={20} y1={37} x2={55} y2={37} stroke={CRIMSON} strokeWidth={1.5} opacity={0.5} />
    <line x1={20} y1={44} x2={50} y2={44} stroke={CRIMSON} strokeWidth={1.5} opacity={0.5} />
    <path d="M34 60 L40 66 L46 60" fill={CRIMSON} opacity={0.8} />
  </svg>
);

// ─── ROW ICON — Ballot ────────────────────────────────────────────────────────
const BallotIcon: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <rect x={12} y={10} width={56} height={60} rx={4} fill={WHITE} opacity={0.9} />
    {/* Checkbox rows */}
    <rect x={22} y={24} width={12} height={12} rx={2} fill="none" stroke={CRIMSON} strokeWidth={2} />
    <path d="M24 30 L28 34 L36 26" fill="none" stroke={CRIMSON} strokeWidth={2.5} strokeLinecap="round" />
    <rect x={22} y={42} width={12} height={12} rx={2} fill="none" stroke={CRIMSON} strokeWidth={2} />
    <rect x={22} y={56} width={12} height={8} rx={2} fill="none" stroke="#888" strokeWidth={1.5} opacity={0.5} />
    <line x1={40} y1={30} x2={60} y2={30} stroke={WHITE} strokeWidth={2} opacity={0.7} />
    <line x1={40} y1={48} x2={60} y2={48} stroke={WHITE} strokeWidth={2} opacity={0.7} />
  </svg>
);

// ─── RIBBON WIPE ──────────────────────────────────────────────────────────────
const RibbonWipe: React.FC<{ frame: number; start: number; duration?: number }> = ({
  frame, start, duration = 14,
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
        return (
          <div key={i} style={{
            position: "absolute",
            left: -200 + p * 1480, top: 280 + i * 520,
            width: 1480, height: 7, backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.85, 0.85, 0]),
            transform: `rotate(${-3 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Pas besoin de CRYPTO" (hero-right-large + text-left)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "i8s1");
  // Content visible from frame 0 — starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Strikethrough animation on CRYPTO
  const strikeW = interpolate(fl, [22, 32], [0, 540], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-B8">
            <div style={{
              position: "absolute", left: -30, top: 200,
              fontFamily: inter, fontWeight: 900, fontSize: 400,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>B</div>
          </MaskExpand>
          <Ghost t="CHAIN" f={fl} s="dg8g1" fs={300} x={60} y={520}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — decorative props + diagonal red strings */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt8s1" sp={0.25} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 180 C250 280, 750 120, 1130 200",
              "M-30 900 C350 820, 700 1000, 1110 880",
            ]}
          />
          {/* Fountain pen top-left */}
          <FountainPen x={60} y={140} rotation={38} />
          {/* Torn note behind text area */}
          <TornNote x={280} y={730} w={400} h={340} rotation={-2} frame={fl} delay={1} />
        </div>

        {/* Z2 — hero: chain links (right side, partially offscreen) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 430, top: 160 }}>
            <AnimatedImage
              src="generated/chain-links-3d.png"
              delay={2}
              width={650} height={650}
              entrance="arc-entrance"
              springConfig={SPRINGS.snappy}
              float={true} seed="chn8"
              shadow={true}
              style={{ opacity: 0.9 }}
            />
          </div>
        </div>

        {/* Z3 — text LEFT (anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector — "pas besoin de" */}
          <div style={{ position: "absolute", left: 200, top: 610 }}>
            <SplitReveal
              text="pas besoin de"
              delay={6}
              fontSize={22}
              fontWeight={300}
              fontFamily={inter}
              color={MUTED}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* CRYPTO — big accent, CharStagger from="left" (new vs iter6 "scale", iter7 "bottom") */}
          <div style={{ position: "absolute", left: 200, top: 642 }}>
            <ChromaticAberration intensity={fl > 8 && fl < 26 ? 0.4 : 0}>
              <CharStagger
                text="CRYPTO"
                delay={10}
                fontSize={100}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="left"
                charGap={2}
                springConfig={SPRINGS.elastic}
                style={{
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                  letterSpacing: "-0.03em",
                }}
              />
            </ChromaticAberration>
            {/* Animated strikethrough */}
            {fl > 22 && (
              <div style={{
                position: "absolute", top: 55, left: 0,
                width: strikeW, height: 6,
                backgroundColor: PRIMARY,
                transformOrigin: "left center",
              }} />
            )}
          </div>

          {/* Lower filler y=1200-1450 — pill labels + progress line */}
          <div style={{
            position: "absolute", left: 180, top: 1220,
            display: "flex", gap: 16, alignItems: "center",
            opacity: interpolate(fl, [20, 30], [0, 0.75], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            {["fret", "diplômes", "votes"].map((label, i) => {
              const pillP = sp(fl, 20 + i * 5, FPS, SPRINGS.snappy);
              return (
                <div key={label} style={{
                  paddingInline: 16, paddingBlock: 6,
                  border: `1.5px solid ${ACCENT}`,
                  borderRadius: 20,
                  fontFamily: inter, fontWeight: 400, fontSize: 16,
                  color: ACCENT,
                  transform: `translateY(${interpolate(pillP, [0, 1], [12, 0])}px)`,
                  opacity: interpolate(pillP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
                }}>
                  {label}
                </div>
              );
            })}
          </div>
          {/* Progress line below pills */}
          <div style={{
            position: "absolute", left: 180, top: 1310,
            width: interpolate(fl, [28, 46], [0, 660], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            height: 2, backgroundColor: GRID_DOT, opacity: 0.55,
          }} />
          {/* Oversized letter B behind filler */}
          <div style={{
            position: "absolute", left: 180, top: 1360,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
            pointerEvents: "none",
          }}>B</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk8s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Un registre IMMUABLE" (text-over-visual bg)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);

  const cam = useCamera(frame, "i8s2");
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — grid paper + ledger book bg at 20% opacity */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <div style={{ position: "absolute", inset: 0, opacity: 0.20 }}>
            <Img src={staticFile("generated/ledger-book.png")}
              style={{
                width: 1080, height: 1920, objectFit: "cover",
                position: "absolute", inset: 0,
                filter: "blur(2px) saturate(0.4)",
              }}
            />
          </div>
          <LeafShadows frame={fl} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-R8">
            <div style={{
              position: "absolute", left: 50, top: 140,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>R</div>
          </MaskExpand>
          <Ghost t="LEDGER" f={fl} s="dg8g2" fs={280} x={-20} y={440}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — props + red string */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(180,170,160,0.1)" sd="dt8s2" sp={0.2} />
          <RedStrings frame={fl} delay={8}
            paths={["M-40 450 C320 400, 720 540, 1120 430"]}
          />
          {/* Torn note mid-left */}
          <TornNote x={340} y={680} w={360} h={300} rotation={1.5} frame={fl} delay={2} />
        </div>

        {/* Z2 — empty (ledger is in Z0, lock in Z3) */}

        {/* Z3 — centered text + lock icon */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector — "un registre" centered, Playfair italic */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 622, textAlign: "center" }}>
            <SplitReveal
              text="un registre"
              delay={START}
              fontSize={28}
              fontWeight={400}
              fontFamily={playfairIt}
              color={PRIMARY}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* IMMUABLE — TextScramble entrance (different from CharStagger in iter6/7) */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 662, textAlign: "center",
            display: "flex", justifyContent: "center",
          }}>
            <ChromaticAberration intensity={fl > 8 && fl < 28 ? 0.4 : 0}>
              <TextScramble
                text="IMMUABLE"
                delay={START + 6}
                duration={22}
                fontSize={100}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                scrambleColor={`${ACCENT}80`}
                style={{
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                  letterSpacing: "-0.03em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Lock icon to the right of text */}
          <div style={{ position: "absolute", left: 730, top: 652 }}>
            <LockIcon frame={fl} delay={START + 10} size={120} />
          </div>

          {/* Chain-link SVG strip at y=1200+ */}
          <ChainStrip frame={fl} delay={START + 18} />

          {/* Lower filler — single red string at y=1420 */}
          <div style={{
            position: "absolute", left: 80, top: 1380,
            opacity: interpolate(fl, [22, 32], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <svg width={920} height={6}>
              <line x1={0} y1={3} x2={interpolate(fl, [22, 40], [0, 920], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              })} y2={3}
                stroke={STRING_RED} strokeWidth={2} strokeLinecap="round"
              />
            </svg>
          </div>
          {/* Oversized R */}
          <div style={{
            position: "absolute", left: 600, top: 1380,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.045, lineHeight: 1,
            pointerEvents: "none",
          }}>R</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.1)" sd="bk8s2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Tracer FRET / DIPLÔMES / VOTES" (crimson-break enumeration)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const cam = useCamera(frame, "i8s3");
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const rows: Array<{
    y: number; label: string; iconEl: React.ReactElement; delay: number;
  }> = [
    { y: 350, label: "FRET",     iconEl: <TruckIcon size={80} />,   delay: START + 4 },
    { y: 600, label: "DIPLÔMES", iconEl: <DiplomaIcon size={80} />, delay: START + 10 },
    { y: 850, label: "VOTES",    iconEl: <BallotIcon size={80} />,  delay: START + 16 },
  ];

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — crimson gradient bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 35%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-T8">
            <div style={{
              position: "absolute", left: 700, top: 160,
              fontFamily: inter, fontWeight: 900, fontSize: 400,
              color: "#3a0808", opacity: 0.08, lineHeight: 1,
            }}>T</div>
          </MaskExpand>
          <Ghost t="TRACER" f={fl} s="dg8g3" fs={280} x={-30} y={460}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — subtle dots */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={7} c="rgba(244,240,234,0.06)" sd="dt8s3" sp={0.22} />
          <RedStrings frame={fl} delay={START + 6}
            paths={["M-40 200 C350 170, 720 260, 1130 180"]}
          />
        </div>

        {/* Z3 — connector + 3 enumeration rows */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "tracer" above row 1 */}
          <div style={{ position: "absolute", left: 180, top: 296 }}>
            <SplitReveal
              text="tracer"
              delay={START}
              fontSize={24}
              fontWeight={300}
              fontFamily={playfairIt}
              color={WHITE}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic", opacity: 0.75 }}
            />
          </div>

          {/* Three staggered rows — SplitReveal for words (different from CharStagger in S1) */}
          {rows.map(({ y, label, iconEl, delay }, i) => {
            const rowP = sp(fl, delay - START, FPS, SPRINGS.snappy);
            const slideY = interpolate(rowP, [0, 1], [40, 0]);
            const rowOp = interpolate(rowP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
            return (
              <div key={label} style={{
                position: "absolute", left: 180, top: y,
                display: "flex", alignItems: "center", gap: 24,
                transform: `translateY(${slideY}px)`,
                opacity: rowOp,
              }}>
                {/* Icon */}
                <div style={{ flexShrink: 0 }}>
                  {iconEl}
                </div>
                {/* Word — SplitReveal */}
                <ChromaticAberration intensity={fl > (i * 6 + 12) && fl < (i * 6 + 30) ? 0.35 : 0}>
                  <SplitReveal
                    text={label}
                    delay={delay}
                    fontSize={72}
                    fontWeight={900}
                    fontFamily={inter}
                    color={WHITE}
                    axis="horizontal"
                    distance={30}
                    springConfig={SPRINGS.elastic}
                    style={{
                      letterSpacing: "-0.02em",
                      textShadow: "0 0 40px rgba(255,255,255,0.25), 0 4px 20px rgba(0,0,0,0.4)",
                    }}
                  />
                </ChromaticAberration>
              </div>
            );
          })}

          {/* Lower filler at y=1200 — thin progress line + bottom label */}
          <div style={{
            position: "absolute", left: 180, top: 1220,
            opacity: interpolate(fl, [28, 38], [0, 0.55], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              width: interpolate(fl, [28, 46], [0, 720], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 2, backgroundColor: STRING_RED, marginBottom: 10,
            }} />
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 14,
              color: `${WHITE}60`, fontStyle: "italic",
            }}>
              applications réelles — zéro spéculation
            </div>
          </div>

          {/* Oversized T letter at bottom */}
          <div style={{
            position: "absolute", left: 600, top: 1350,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#3a0808", opacity: 0.08, lineHeight: 1,
            pointerEvents: "none",
          }}>T</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.15)" sd="bk8s3" />
        </div>
      </div>

      {/* Heavier vignette for crimson scene */}
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter8: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <RibbonWipe frame={frame} start={43} duration={14} />
      <RibbonWipe frame={frame} start={91} duration={14} />

      <LightLeak
        progress={interpolate(frame, [0, 18, 45], [0, 0.25, 0], { extrapolateRight: "clamp" })}
        color="rgba(255,248,230,0.7)"
      />
      <ScanLineFlash
        progress={interpolate(frame, [43, 50], [0, 0.25], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
      />
      <ScanLineFlash
        progress={interpolate(frame, [91, 98], [0, 0.25], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
      />
      <Grain opacity={0.025} />
      <Vignette i={0.08} />
      <EdgeBlur intensity={25} color="rgba(0,0,0,0.08)" />
    </AbsoluteFill>
  );
};
