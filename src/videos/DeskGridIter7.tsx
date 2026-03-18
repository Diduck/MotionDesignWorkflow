/**
 * DeskGridIter7 — Sérotonine: Le bonheur dans ton ventre
 * desk-grid template — Iteration cycle 2, iter 2
 * Transcription: « Ton intestin produit 95% de ta sérotonine. Le bonheur commence dans ton ventre. Pas dans ta tête. »
 *
 * Fixes from iter6 report:
 * - contentOp starts at 0.4 (not 0) for frame 1 visibility
 * - White text on crimson bg (not red on crimson)
 * - Better lower fillers
 * - Grid opacity 0.30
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
  ArcEntrance, CounterRoll, sp, SPRINGS,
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

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER (opacity 0.30 — fix from iter6) ────────────────────────────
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

// ─── RED STRINGS ────────────────────────────────────────────────────────────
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

// ─── LEAF SHADOWS (bezier paths — fix from iter6) ───────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("leaf7", frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M180 280 C230 230, 380 260, 420 340 C380 310, 250 330, 180 280Z" fill="#000" />
        <path d="M720 220 C770 180, 900 210, 920 300 C860 260, 780 280, 720 220Z" fill="#000" />
        <path d="M120 880 C170 830, 350 860, 380 950 C330 910, 200 930, 120 880Z" fill="#000" />
        <path d="M680 1080 C730 1030, 880 1060, 910 1150 C850 1110, 740 1130, 680 1080Z" fill="#000" />
      </svg>
    </div>
  );
};

// ─── BRAIN SVG (S3 hero — crossed out) ──────────────────────────────────────
const BrainCrossed: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const p = sp(frame, delay, FPS, SPRINGS.snappy);
  const xP = sp(frame, delay + 12, FPS, SPRINGS.elastic);
  const scale = interpolate(p, [0, 1], [0.3, 1]);
  const opacity = interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const slideX = interpolate(p, [0, 1], [-300, 0]);
  const dashLen = 1200;
  return (
    <div style={{
      position: "absolute", left: -180, top: 200,
      transform: `translateX(${slideX}px) scale(${scale})`,
      opacity,
    }}>
      <svg width={700} height={700} viewBox="0 0 700 700">
        <defs>
          <radialGradient id="brainGrad7" cx="45%" cy="40%">
            <stop offset="0%" stopColor={SURFACE} />
            <stop offset="50%" stopColor="#d8d4cc" />
            <stop offset="100%" stopColor="#c8c4bc" />
          </radialGradient>
        </defs>
        {/* Brain outline — simplified lobes */}
        <path d="M350 120 C200 120, 120 200, 120 320 C120 400, 160 450, 200 480 C180 520, 170 560, 200 600 C240 650, 340 660, 350 620 C360 660, 460 650, 500 600 C530 560, 520 520, 500 480 C540 450, 580 400, 580 320 C580 200, 500 120, 350 120Z"
          fill="url(#brainGrad7)" stroke={MUTED} strokeWidth={3} />
        {/* Central fissure */}
        <path d="M350 140 C345 250, 355 400, 350 600"
          fill="none" stroke={MUTED} strokeWidth={2} strokeDasharray="8 4" />
        {/* Gyri folds left */}
        <path d="M200 250 C240 230, 280 260, 260 300 C300 280, 320 310, 310 340"
          fill="none" stroke={MUTED} strokeWidth={1.5} opacity={0.5} />
        <path d="M180 380 C220 360, 260 390, 250 420 C280 400, 310 430, 300 460"
          fill="none" stroke={MUTED} strokeWidth={1.5} opacity={0.5} />
        {/* Gyri folds right */}
        <path d="M500 250 C460 230, 420 260, 440 300 C400 280, 380 310, 390 340"
          fill="none" stroke={MUTED} strokeWidth={1.5} opacity={0.5} />
        <path d="M520 380 C480 360, 440 390, 450 420 C420 400, 390 430, 400 460"
          fill="none" stroke={MUTED} strokeWidth={1.5} opacity={0.5} />
        {/* Big red X overlay */}
        <line x1={150} y1={150} x2={550} y2={550}
          stroke={ACCENT} strokeWidth={12} strokeLinecap="round"
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - xP)}
        />
        <line x1={550} y1={150} x2={150} y2={550}
          stroke={ACCENT} strokeWidth={12} strokeLinecap="round"
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - xP)}
        />
      </svg>
    </div>
  );
};

// ─── RIBBON WIPE ────────────────────────────────────────────────────────────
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
            left: -200 + p * 1480, top: 300 + i * 500,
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
//  SCENE 1 — "95% de ta sérotonine" (full-bleed stat layout)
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

  const cam = useCamera(frame, "i7s1");
  // FIX: content visible from frame 0 (opacity starts at 0.4)
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-S7">
            <div style={{
              position: "absolute", left: 60, top: 100,
              fontFamily: inter, fontWeight: 900, fontSize: 380,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
            }}>S</div>
          </MaskExpand>
          <Ghost t="GUT" f={fl} s="dg7g1" fs={300} x={-40} y={550}
            c="rgba(26,26,26,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — props + red strings */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt7s1" sp={0.25} />
          <RedStrings frame={fl} delay={8}
            paths={["M-30 250 C400 200, 700 380, 1120 250", "M-20 550 C350 600, 650 450, 1100 580"]}
          />
          {/* Paperclip bottom-left */}
          <svg width={40} height={80} style={{ position: "absolute", left: 100, top: 1550, transform: "rotate(12deg)" }}>
            <path d="M20 5 L20 60 C20 70, 30 70, 30 60 L30 15 C30 10, 20 10, 20 15 L20 50"
              fill="none" stroke="#b0b0b0" strokeWidth={3} />
          </svg>
          {/* Torn note behind stat */}
          <TornNote x={540} y={750} w={380} h={320} rotation={-1.5} frame={fl} delay={1} />
        </div>

        {/* Z2 — hero: serotonin molecule (top-right, partially offscreen) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 520, top: 80 }}>
            <AnimatedImage
              src="generated/serotonin-molecule.png"
              delay={2}
              width={600} height={600}
              entrance="arc-entrance"
              springConfig={SPRINGS.snappy}
              float={true} seed="srt7"
              shadow={true}
              style={{ opacity: 0.85 }}
            />
          </div>
        </div>

        {/* Z3 — text: GIANT stat centered */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* 95% — giant counter */}
          <div style={{ position: "absolute", left: 180, top: 620 }}>
            <ChromaticAberration intensity={fl > 6 && fl < 24 ? 0.4 : 0}>
              <CounterRoll
                from={0} to={95}
                delay={4}
                suffix="%"
                fontSize={200}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                springConfig={SPRINGS.snappy}
                style={{
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                  letterSpacing: "-0.04em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* sérotonine — italic connector */}
          <div style={{ position: "absolute", left: 200, top: 850 }}>
            <SplitReveal
              text="sérotonine"
              delay={14}
              fontSize={36}
              fontWeight={400}
              fontFamily={playfairIt}
              color={MUTED}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* Lower filler — animated progress bar */}
          <div style={{
            position: "absolute", left: 180, top: 1450,
            width: interpolate(fl, [20, 44], [0, 720], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            height: 3, backgroundColor: ACCENT, opacity: 0.4,
          }} />
          {/* Lower filler — small label */}
          <div style={{
            position: "absolute", left: 180, top: 1470,
            fontFamily: inter, fontWeight: 300, fontSize: 14,
            color: MUTED,
            opacity: interpolate(fl, [28, 36], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
            fontStyle: "italic",
          }}>
            intestin — premier producteur
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk7s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Le bonheur dans ton ventre" (crimson + text-over-visual)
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

  const cam = useCamera(frame, "i7s2");
  const zoomIn = interpolate(fl, [0, END - START], [1, 1.03], {
    extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * zoomIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 — crimson bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          {/* Gut biology image as background texture */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.15 }}>
            <Img src={staticFile("generated/gut-biology.png")}
              style={{
                width: 1200, height: 1200, objectFit: "cover",
                position: "absolute", left: -60, top: 300,
                filter: "blur(4px) saturate(0.3)",
              }}
            />
          </div>
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-V7">
            <div style={{
              position: "absolute", left: 500, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#4a2020", opacity: 0.06, lineHeight: 1,
            }}>V</div>
          </MaskExpand>
          <Ghost t="HAPPY" f={fl} s="dg7g2" fs={260} x={-20} y={420}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(244,240,234,0.06)" sd="dt7s2" sp={0.2} />
        </div>

        {/* Z2 — empty (bg image is Z0) */}

        {/* Z3 — text centered, WHITE on crimson (FIX from iter6) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center" }}>
            <SplitReveal
              text="le bonheur"
              delay={START}
              fontSize={28}
              fontWeight={300}
              fontFamily={inter}
              color={WHITE}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic" }}
            />
          </div>
          {/* VENTRE — big accent WHITE */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center" }}>
            <ChromaticAberration intensity={fl > 10 && fl < 28 ? 0.35 : 0}>
              <CharStagger
                text="VENTRE"
                delay={START + 6}
                fontSize={120}
                fontWeight={900}
                fontFamily={inter}
                color={WHITE}
                from="bottom"
                charGap={2}
                springConfig={SPRINGS.slam}
                style={{
                  textShadow: `0 0 80px rgba(255,255,255,0.3), 0 4px 24px rgba(0,0,0,0.5)`,
                  letterSpacing: "-0.02em",
                }}
              />
            </ChromaticAberration>
          </div>
          {/* Lower filler — thin accent line + label */}
          <div style={{
            position: "absolute", left: 0, right: 0, bottom: 380,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            opacity: interpolate(fl, [18, 28], [0, 0.4], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{ width: 200, height: 2, backgroundColor: STRING_RED }} />
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 14,
              color: "rgba(244,240,234,0.5)", fontStyle: "italic",
            }}>
              pas dans ta tête
            </div>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.12)" sd="bk7s2" />
        </div>
      </div>

      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Pas dans ta tête" (hero-left-peek + text-right)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const cam = useCamera(frame, "i7s3");
  const driftR = interpolate(fl, [0, END - START], [0, 5], { extrapolateRight: "clamp" });
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX + driftR}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-T7">
            <div style={{
              position: "absolute", left: 650, top: 150,
              fontFamily: inter, fontWeight: 900, fontSize: 380,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>T</div>
          </MaskExpand>
          <Ghost t="BRAIN" f={fl} s="dg7g3" fs={260} x={50} y={480}
            c="rgba(26,26,26,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — props */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={10} c="rgba(180,170,160,0.1)" sd="dt7s3" sp={0.3} />
          <RedStrings frame={frame} delay={START + 6}
            paths={["M-40 400 C300 350, 600 500, 1130 380"]}
          />
          {/* Fountain pen top-right */}
          <div style={{
            position: "absolute", right: 80, top: 130,
            width: 180, height: 35,
            background: "linear-gradient(135deg, #333 0%, #1a1a1a 100%)",
            borderRadius: 4, transform: "rotate(-45deg)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }} />
          {/* Tape strip bottom-left */}
          <div style={{
            position: "absolute", left: 80, bottom: 380,
            width: 120, height: 30,
            background: "rgba(240,230,210,0.6)",
            transform: "rotate(8deg)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }} />
        </div>

        {/* Z2 — brain SVG peeking from left */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <BrainCrossed frame={frame} delay={START + 2} />
        </div>

        {/* Z3 — text right side */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", right: 100, top: 480 }}>
            <Typewriter
              text="pas dans"
              delay={START}
              speed={1.5}
              fontSize={26}
              fontWeight={400}
              fontFamily={inter}
              color={PRIMARY}
            />
          </div>
          <div style={{ position: "absolute", right: 100, top: 520 }}>
            <ChromaticAberration intensity={fl > 12 && fl < 30 ? 0.4 : 0}>
              <CharStagger
                text="TA TÊTE"
                delay={START + 8}
                fontSize={95}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="top"
                charGap={2}
                springConfig={SPRINGS.elastic}
                style={{
                  textShadow: `0 0 60px ${ACCENT}40`,
                  letterSpacing: "-0.02em",
                }}
              />
            </ChromaticAberration>
            {/* Strikethrough */}
            {fl > 18 && (
              <div style={{
                position: "absolute", top: 50, left: 0,
                width: interpolate(fl, [18, 26], [0, 620], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                }),
                height: 6, backgroundColor: PRIMARY,
              }} />
            )}
          </div>
          {/* Lower filler — barcode + dots */}
          <div style={{
            position: "absolute", right: 100, top: 1480,
            display: "flex", alignItems: "center", gap: 20,
            opacity: interpolate(fl, [16, 24], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <svg width={60} height={30} viewBox="0 0 60 30">
              {Array.from({ length: 20 }, (_, i) => (
                <rect key={i} x={i * 3} y={0} width={i % 3 === 0 ? 2 : 1} height={25}
                  fill={PRIMARY} opacity={0.6} />
              ))}
              <text x={0} y={30} fontSize={6} fill={MUTED} fontFamily={inter}>7290183</text>
            </svg>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: "50%",
                backgroundColor: i === 1 ? ACCENT : GRID_DOT,
              }} />
            ))}
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.1)" sd="bk7s3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter7: React.FC = () => {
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
