/**
 * DeskGridIter13 — Storytelling / Cerveau / Mémoire
 * desk-grid template — 144f @ 24fps — 1080×1920
 * Transcription: « Le storytelling active cinq zones du cerveau.
 *   Les faits en activent deux.
 *   Raconte une histoire si tu veux qu'on retienne. »
 *
 * ARCHITECTURAL FIX #1 — Z3 TEXT IS OUTSIDE CAMERA WRAPPER
 *   Camera wrapper (inset:-120) contains ONLY Z0,Z1,Z2,Z4
 *   Z3 text layer sits at root level (inset:0) — TRUE safe margins
 *
 * ARCHITECTURAL FIX #2 — Parallax on ALL camera movements
 * ARCHITECTURAL FIX #3 — 3 distinct accent words: CINQ / DEUX / HISTOIRE
 *
 * S1 (f0-49):  "CINQ zones du cerveau" — brain neural SVG top hero + MaskExpand CINQ
 * S2 (f47-97): "Les faits DEUX" — split big 5 vs 2 + CharStagger DEUX
 * S3 (f95-144): "Raconte une HISTOIRE" — crimson break + SplitReveal HISTOIRE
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
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Grain, Vignette } from "../lib/effects";
import {
  CharStagger, SplitReveal, MaskExpand,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ──────────────────────────────────────────────────────────────────
const BG        = "#f0ede8";
const SURFACE   = "#e8e4dc";
const PRIMARY   = "#1a1a1a";
const ACCENT    = "#d4382c";
const MUTED     = "#666666";
const GRID_LINE = "#d8d5d0";
const GRID_DOT  = "#b0ada8";
const STRING_RED = "#c43a2e";
const CRIMSON    = "#8b1a1a";
const CRIMSON_DEEP = "#4a0808";
const WHITE      = "#f4f0ea";

const FPS = 24;

// ─── CAMERA WANDER (4 axes, unique seeds per scene) ──────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX (5 Z-layers) ────────────────────────────────────────────────────
const PX = [0.15, 0.3, 0.55, 0, -0.3];
const pxStyle = (z: number, cam: { wX: number; wY: number }) => {
  const f = PX[z] ?? 0;
  return { transform: `translate(${cam.wX * f}px, ${cam.wY * f}px)` };
};

// ─── GRID PAPER (opacity 0.30) ─────────────────────────────────────────────
const GridPaper: React.FC = () => {
  const spacing = 40;
  const cols = Math.ceil(1320 / spacing) + 1;
  const rows = Math.ceil(2160 / spacing) + 1;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: BG }}>
      <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, opacity: 0.30 }}>
        {Array.from({ length: cols }, (_, i) => (
          <line key={`v${i}`} x1={i * spacing} y1={0} x2={i * spacing} y2={2160}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * spacing} x2={1320} y2={i * spacing}
            stroke={GRID_LINE} strokeWidth={0.5} />
        ))}
        {Array.from({ length: cols }, (_, c) =>
          Array.from({ length: rows }, (_, r) => (
            <circle key={`d${c}_${r}`} cx={c * spacing} cy={r * spacing} r={1.5}
              fill={GRID_DOT} opacity={0.4} />
          ))
        )}
      </svg>
    </div>
  );
};

// ─── LEAF SHADOWS ─────────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number; seed?: string; white?: boolean }> = ({
  frame, seed = "lf13", white = false,
}) => {
  const drift = noise2D(seed, frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.06, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1320} height={2160} viewBox="0 0 1320 2160">
        <path d="M160 320 C220 260, 410 290, 440 380 C390 350, 240 370, 160 320Z"
          fill={white ? "#fff" : "#000"} />
        <path d="M800 240 C860 195, 1040 225, 1060 315 C1000 285, 900 305, 800 240Z"
          fill={white ? "#fff" : "#000"} />
        <path d="M90 1040 C160 990, 360 1010, 390 1100 C340 1070, 190 1090, 90 1040Z"
          fill={white ? "#fff" : "#000"} />
        <path d="M840 1260 C890 1210, 1040 1225, 1060 1315 C1005 1280, 890 1300, 840 1260Z"
          fill={white ? "#fff" : "#000"} />
      </svg>
    </div>
  );
};

// ─── RED STRINGS ──────────────────────────────────────────────────────────────
const RedStrings: React.FC<{ frame: number; delay: number; paths?: string[] }> = ({
  frame, delay, paths,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2400;
  const defaultPaths = [
    "M-50 1100 C310 1060, 780 1180, 1200 1100",
    "M-30 1350 C340 1310, 800 1420, 1200 1350",
  ];
  return (
    <svg width={1320} height={2160} style={{ position: "absolute", inset: 0 }}>
      {(paths ?? defaultPaths).map((d, i) => (
        <path key={i} d={d}
          fill="none" stroke={STRING_RED}
          strokeWidth={4 - i} strokeLinecap="round"
          strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - p)}
          opacity={1 - i * 0.2}
        />
      ))}
    </svg>
  );
};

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
            left: -200 + p * 1480, top: 300 + i * 540,
            width: 1480, height: 7, backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.92, 0.92, 0]),
            transform: `rotate(${-3 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ─── BRAIN SVG VISUAL ─────────────────────────────────────────────────────────
// 5 glowing zones in a brain silhouette
const BrainNeural: React.FC<{ frame: number; delay?: number }> = ({
  frame, delay = 2,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const zones = [
    { cx: 260, cy: 160, r: 52, label: "émotions", color: "#d4382c" },
    { cx: 390, cy: 100, r: 44, label: "vision",   color: "#c43a2e" },
    { cx: 490, cy: 155, r: 46, label: "langage",  color: "#b83228" },
    { cx: 420, cy: 230, r: 42, label: "mémoire",  color: "#a82820" },
    { cx: 310, cy: 260, r: 40, label: "moteur",   color: "#981e1e" },
  ];
  return (
    <div style={{
      position: "absolute", left: 120, top: 220,
      width: 840, height: 480, opacity: op,
      transform: `scale(${interpolate(p, [0, 1], [0.94, 1])})`,
    }}>
      <svg width={840} height={480} viewBox="0 0 700 380">
        {/* Brain outline — simplified silhouette */}
        <ellipse cx={350} cy={185} rx={220} ry={155}
          fill={SURFACE} stroke={GRID_LINE} strokeWidth={2}
          filter="drop-shadow(0 8px 24px rgba(0,0,0,0.12))"
        />
        {/* Brain stem */}
        <rect x={330} y={330} width={40} height={40} rx={4}
          fill={SURFACE} stroke={GRID_LINE} strokeWidth={1.5}
        />
        {/* Central fissure */}
        <path d="M350 40 C345 120, 355 200, 350 330"
          fill="none" stroke={GRID_LINE} strokeWidth={1.5} strokeDasharray="6,4"
        />
        {/* Gyri lines */}
        <path d="M140 160 C180 140, 240 150, 280 170 C320 190, 360 185, 400 175"
          fill="none" stroke={GRID_LINE} strokeWidth={1} opacity={0.6}
        />
        <path d="M160 220 C200 200, 280 215, 340 210 C400 205, 450 215, 500 200"
          fill="none" stroke={GRID_LINE} strokeWidth={1} opacity={0.5}
        />
        <path d="M430 140 C470 120, 530 130, 550 160"
          fill="none" stroke={GRID_LINE} strokeWidth={1} opacity={0.5}
        />
        {/* Glowing neural zones */}
        {zones.map((z, i) => {
          const zoneP = sp(frame, delay + 3 + i * 2, FPS, SPRINGS.snappy);
          const zoneOp = interpolate(zoneP, [0, 0.6], [0, 0.85], { extrapolateRight: "clamp" });
          const pulse = 1 + Math.sin(frame * 0.08 + i * 1.3) * 0.06;
          return (
            <g key={i}>
              <circle cx={z.cx} cy={z.cy} r={z.r * pulse * 1.4}
                fill={z.color} opacity={zoneOp * 0.18}
                filter="blur(6px)"
              />
              <circle cx={z.cx} cy={z.cy} r={z.r * pulse}
                fill={z.color} opacity={zoneOp * 0.65}
              />
              <circle cx={z.cx} cy={z.cy} r={8}
                fill="#fff" opacity={zoneOp * 0.85}
              />
              {/* Label line */}
              <line x1={z.cx} y1={z.cy - z.r - 4} x2={z.cx} y2={z.cy - z.r - 18}
                stroke={z.color} strokeWidth={1.5} opacity={zoneOp}
              />
            </g>
          );
        })}
        {/* "5 zones" label */}
        <text x={350} y={375} textAnchor="middle"
          fontFamily="Inter, sans-serif" fontWeight={300} fontSize={18}
          fill={MUTED} opacity={0.8}
          style={{ fontStyle: "italic" }}
        >Le storytelling active 5 zones</text>
      </svg>
    </div>
  );
};

// ─── BOOK SVG VISUAL ──────────────────────────────────────────────────────────
const BookVisual: React.FC<{ frame: number; delay?: number }> = ({
  frame, delay = 0,
}) => {
  const p = sp(frame, delay, FPS, SPRINGS.gentle);
  const op = interpolate(p, [0, 0.5], [0, 0.88], { extrapolateRight: "clamp" });
  const glow = 1 + Math.sin(frame * 0.06) * 0.08;
  return (
    <div style={{
      position: "absolute", left: 120, top: 240,
      width: 840, height: 460, opacity: op,
    }}>
      <svg width={840} height={460} viewBox="0 0 700 380">
        {/* Warm glow behind book */}
        <ellipse cx={350} cy={200} rx={200 * glow} ry={120 * glow}
          fill="rgba(212,180,80,0.18)" filter="blur(30px)"
        />
        {/* Book left page */}
        <rect x={100} y={60} width={210} height={260} rx={4}
          fill={SURFACE}
          filter="drop-shadow(-4px 4px 16px rgba(0,0,0,0.2))"
        />
        <line x1={120} y1={100} x2={290} y2={100} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={120} x2={280} y2={120} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={140} x2={285} y2={140} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={160} x2={270} y2={160} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={180} x2={280} y2={180} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={200} x2={290} y2={200} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={120} y1={220} x2={275} y2={220} stroke={GRID_LINE} strokeWidth={1} />
        {/* Book right page */}
        <rect x={310} y={60} width={210} height={260} rx={4}
          fill={SURFACE}
          filter="drop-shadow(4px 4px 16px rgba(0,0,0,0.2))"
        />
        <line x1={330} y1={100} x2={500} y2={100} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={120} x2={495} y2={120} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={140} x2={490} y2={140} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={160} x2={500} y2={160} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={180} x2={485} y2={180} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={200} x2={498} y2={200} stroke={GRID_LINE} strokeWidth={1} />
        <line x1={330} y1={220} x2={490} y2={220} stroke={GRID_LINE} strokeWidth={1} />
        {/* Spine */}
        <rect x={305} y={55} width={10} height={270} rx={2}
          fill="rgba(255,255,255,0.15)"
        />
        {/* Golden light rays from pages */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i}
            x1={310} y1={190 + (i - 2) * 20}
            x2={310 + 80 * glow} y2={190 + (i - 2) * 35}
            stroke="rgba(212,180,80,0.3)" strokeWidth={8 - i}
            strokeLinecap="round"
          />
        ))}
        {/* Bottom label */}
        <text x={350} y={360} textAnchor="middle"
          fontFamily="Inter, sans-serif" fontWeight={300} fontSize={18}
          fill="rgba(244,240,234,0.65)"
          style={{ fontStyle: "italic" }}
        >l&apos;histoire encode en mémoire</text>
      </svg>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "CINQ zones du cerveau"
//  Frames: 0–49
//  Layout: top hero brain SVG + MaskExpand "CINQ"
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0;
  const END   = 49;
  const fl    = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open — from top
  const openP    = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openY    = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp" });
  const openSc   = interpolate(openP, [0, 1], [1.06, 1]);

  // Camera exit — slide right
  const exitP  = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX  = exitP * 180;
  const exitB  = exitP * 4;
  const exitSc = 1 + exitP * 0.08;

  const cam  = useCamera(frame, "i13s1");
  const camX = (cam.wX + exitX) * PX[2];
  const camY = (cam.wY + openY) * PX[2];
  const camB = Math.max(openBlur, exitB);
  const camZ = cam.wZ * openSc * exitSc;

  // contentOp starts at 0.6
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Connector "zones du cerveau" — delay 4
  const connP  = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [14, 0]);

  // Brain dot labels — delay 10
  const dotsOp = interpolate(fl, [10, 22], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Lower zone tag
  const lowerOp = interpolate(fl, [18, 30], [0, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const brainZones = ["émotions", "vision", "langage", "mémoire", "moteur"];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ─── CAMERA WRAPPER: Z0, Z1, Z2, Z4 ONLY ─── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${cam.wR * PX[1]}deg) scale(${camZ})`,
        transformOrigin: "660px 1080px",
        filter: camB > 0.05 ? `blur(${camB}px)` : undefined,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — deep bg */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf13s1" />
            {/* Oversized "S" ghost — Z0, EXEMPT from safe margins */}
            <div style={{
              position: "absolute", left: 80, top: 460,
              fontFamily: inter, fontWeight: 900, fontSize: 440,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>S</div>
          </div>

          {/* Z1 — red strings */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <RedStrings frame={fl} delay={8}
              paths={[
                "M-60 1080 C290 1040, 760 1150, 1250 1080",
                "M-40 1300 C320 1260, 800 1380, 1240 1300",
              ]}
            />
          </div>

          {/* Z2 — brain SVG hero + dots */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
            <BrainNeural frame={fl} delay={2} />

            {/* 5 brain zone dots — left:140, top:1310+ — SAFE */}
            <div style={{
              position: "absolute", left: 140, top: 1310,
              display: "flex", gap: 0, flexDirection: "column",
              opacity: dotsOp,
            }}>
              {brainZones.map((label, i) => {
                const dotP = sp(fl, 10 + i * 2, FPS, SPRINGS.snappy);
                const dotX = interpolate(dotP, [0, 1], [-20, 0]);
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    marginBottom: 14,
                    transform: `translateX(${dotX}px)`,
                    opacity: interpolate(dotP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                  }}>
                    <div style={{
                      width: 12, height: 12, borderRadius: "50%",
                      backgroundColor: ACCENT,
                      boxShadow: `0 0 6px ${ACCENT}`,
                    }} />
                    <span style={{
                      fontFamily: inter, fontWeight: 400, fontSize: 20,
                      color: PRIMARY, letterSpacing: "0.04em",
                    }}>{label}</span>
                  </div>
                );
              })}
            </div>

            {/* Bottom tag y=1620 */}
            <div style={{
              position: "absolute", left: 140, top: 1620,
              opacity: lowerOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: MUTED, letterSpacing: "0.05em",
              }}>le storytelling encode en mémoire.</span>
            </div>
          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -60, top: 1680,
              width: 240, height: 240, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.07) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
          </div>

        </div>
      </div>

      {/* ─── Z3 TEXT — OUTSIDE camera wrapper, inset:0 ─── */}
      {/* TRUE safe margins: left≥120, right≤960, top≥200 */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* "zones du cerveau" connector — left:120, right:120, top:790 — SAFE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 790,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 26, color: MUTED, letterSpacing: "0.04em",
          }}>zones du cerveau</span>
        </div>

        {/* "CINQ" MaskExpand — left:120, right:120, top:835 — SAFE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 835,
          textAlign: "center",
        }}>
          <MaskExpand delay={6} shape="circle" springConfig={SPRINGS.heavy} id="mask-cinq-s1">
            <span style={{
              fontFamily: inter, fontWeight: 900, fontSize: 160,
              color: ACCENT, lineHeight: 1, letterSpacing: "-0.03em",
              display: "block",
            }}>CINQ</span>
          </MaskExpand>
        </div>

      </div>

      {/* Effects */}
      <Grain opacity={0.025} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Les faits DEUX"
//  Frames: 47–97
//  Layout: split comparison — big 5 (red) vs big 2 (muted) + CharStagger "DEUX"
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47;
  const END   = 97;
  const fl    = frame - START;
  if (fl < 0 || fl > END - START + 8) return null;

  // Camera open — from left
  const openP  = sp(fl, 0, FPS, { stiffness: 140, damping: 22, mass: 0.6 });
  const openX  = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp" });
  const openB  = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openSc = interpolate(openP, [0, 1], [1.05, 1]);

  // Camera exit — scale punch
  const exitP  = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitB  = exitP * 4;
  const exitSc = 1 + exitP * 0.1;

  const cam  = useCamera(frame, "i13s2");
  const camX = (cam.wX + openX) * PX[2];
  const camY = cam.wY * PX[2];
  const camB = Math.max(openB, exitB);
  const camZ = cam.wZ * openSc * exitSc;

  // contentOp starts at 0.6
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "5" left — delay 2
  const fiveP  = sp(fl, 2, FPS, SPRINGS.snappy);
  const fiveOp = interpolate(fiveP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const fiveY  = interpolate(fiveP, [0, 1], [-50, 0]);

  // "2" right — delay 4
  const twoP  = sp(fl, 4, FPS, SPRINGS.snappy);
  const twoOp = interpolate(twoP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const twoY  = interpolate(twoP, [0, 1], [-50, 0]);

  // Red string — delay 6
  const stringP = sp(fl, 6, FPS, SPRINGS.elastic);
  const dashLen = 1400;

  // "storytelling" + "faits" labels — delay 3
  const labelOp = interpolate(fl, [3, 12], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "zones activées" connector — delay 5
  const connOp = interpolate(fl, [5, 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const connP  = sp(fl, 5, FPS, SPRINGS.gentle);
  const connTY = interpolate(connP, [0, 1], [14, 0]);

  // "DEUX" CharStagger — delay 8 ≤ 14 ✓
  const ACCENT_DELAY = 8;

  // Progress bars — delay 10
  const bars = [
    { label: "storytelling", fill: 5 / 5, color: ACCENT },
    { label: "faits",        fill: 2 / 5, color: MUTED  },
  ];

  // Top zone label
  const topOp = interpolate(fl, [2, 10], [0, 0.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ─── CAMERA WRAPPER: Z0, Z1, Z2, Z4 ─── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${cam.wR * PX[1]}deg) scale(${camZ})`,
        transformOrigin: "660px 1080px",
        filter: camB > 0.05 ? `blur(${camB}px)` : undefined,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <GridPaper />
            <LeafShadows frame={fl} seed="lf13s2" />
            <div style={{
              position: "absolute", left: 250, top: 500,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>F</div>
          </div>

          {/* Z1 — strings */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <svg width={1320} height={2160} style={{ position: "absolute", inset: 0 }}>
              <path
                d="M140 1100 C440 1060, 840 1140, 1160 1100"
                fill="none" stroke={STRING_RED}
                strokeWidth={3} strokeLinecap="round"
                strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - stringP)}
                opacity={0.8}
              />
              <path
                d="M200 920 C480 880, 820 960, 1060 920"
                fill="none" stroke={STRING_RED}
                strokeWidth={2} strokeLinecap="round"
                strokeDasharray={1200} strokeDashoffset={1200 * (1 - stringP)}
                opacity={0.5}
              />
            </svg>
          </div>

          {/* Z2 — visuals */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* TOP ZONE label — left:120, right:120, top:220 — SAFE ✓ */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 220,
              textAlign: "center", opacity: topOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 22, color: MUTED, letterSpacing: "0.05em",
              }}>les faits en activent seulement</span>
            </div>

            {/* "storytelling" label — left:140, top:370 — SAFE ✓ */}
            <div style={{
              position: "absolute", left: 140, top: 370,
              opacity: labelOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 400, fontSize: 24,
                color: ACCENT, letterSpacing: "0.06em",
                textTransform: "lowercase" as const,
              }}>storytelling</span>
            </div>

            {/* "faits" label — right:200, top:370 — left edge ~820 — SAFE ✓ */}
            <div style={{
              position: "absolute", right: 200, top: 370,
              opacity: labelOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 400, fontSize: 24,
                color: MUTED, letterSpacing: "0.06em",
                textDecoration: "line-through",
              }}>faits</span>
            </div>

            {/* Big "5" — left:120, top:430 */}
            <div style={{
              position: "absolute", left: 120, top: 430,
              opacity: fiveOp,
              transform: `translateY(${fiveY}px)`,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 260,
                color: ACCENT, lineHeight: 1, letterSpacing: "-0.04em",
              }}>5</span>
            </div>

            {/* Big "2" — right:120, top:430 → left ~660 (1080-300=780, 780-120=660) */}
            <div style={{
              position: "absolute", right: 120, top: 430,
              opacity: twoOp,
              transform: `translateY(${twoY}px)`,
              textAlign: "right" as const,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 260,
                color: "#999999", lineHeight: 1, letterSpacing: "-0.04em",
              }}>2</span>
              {/* Cross-out */}
              <div style={{
                position: "absolute", top: 100, left: -10, right: -10,
                height: 8, backgroundColor: "#888", opacity: 0.6,
                transform: "rotate(-8deg)",
              }} />
            </div>

            {/* Progress bars — left:140, top:1260 */}
            {bars.map((bar, i) => {
              const barOp = interpolate(fl, [10 + i * 4, 20 + i * 4], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const barW = interpolate(fl, [14 + i * 4, 40 + i * 4], [0, bar.fill * 720], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });
              return (
                <div key={bar.label} style={{
                  position: "absolute", left: 140, top: 1260 + i * 110,
                  opacity: barOp,
                }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 14,
                    marginBottom: 10,
                  }}>
                    <span style={{
                      fontFamily: inter, fontWeight: 900, fontSize: 18,
                      color: bar.color, letterSpacing: "0.10em",
                      opacity: 0.9,
                    }}>{bar.label.toUpperCase()}</span>
                    <span style={{
                      fontFamily: inter, fontWeight: 400, fontSize: 18,
                      color: PRIMARY, opacity: 0.7,
                    }}>{bar.fill === 1 ? "5 zones" : "2 zones"}</span>
                  </div>
                  <div style={{
                    width: 720, height: 6,
                    backgroundColor: "rgba(180,170,160,0.25)",
                    borderRadius: 3,
                  }}>
                    <div style={{
                      width: barW, height: 6,
                      backgroundColor: bar.color,
                      borderRadius: 3,
                    }} />
                  </div>
                </div>
              );
            })}

            {/* Bottom dots row — left:140, top:1510 */}
            <div style={{
              position: "absolute", left: 140, top: 1510,
              display: "flex", gap: 14,
              opacity: interpolate(fl, [16, 26], [0, 0.7], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
            }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  backgroundColor: i < 2 ? ACCENT : "rgba(180,170,160,0.4)",
                }} />
              ))}
            </div>
          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", right: -50, top: 1620,
              width: 220, height: 220, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.08) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
          </div>

        </div>
      </div>

      {/* ─── Z3 TEXT — OUTSIDE camera wrapper ─── */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* "zones activées" connector — left:120, right:120, top:785 — SAFE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 785,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 26, color: MUTED, letterSpacing: "0.04em",
          }}>zones activées</span>
        </div>

        {/* "DEUX" CharStagger — left:120, right:120, top:830 — SAFE ✓ */}
        {/* Accent word: DEUX ≠ CINQ ≠ HISTOIRE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 830,
          textAlign: "center",
        }}>
          <CharStagger
            text="DEUX"
            delay={ACCENT_DELAY}
            charGap={4}
            fontSize={148}
            fontWeight={900}
            fontFamily={inter}
            color={"#888888"}
            from="left"
            style={{ letterSpacing: "-0.03em", lineHeight: 1 }}
          />
        </div>

      </div>

      <Grain opacity={0.025} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Raconte une HISTOIRE"
//  Frames: 95–144
//  Layout: crimson break — book SVG + SplitReveal "HISTOIRE"
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95;
  const END   = 144;
  const fl    = frame - START;
  if (fl < 0) return null;

  // Camera — drop in from top
  const openP  = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openB  = interpolate(openP, [0, 1], [1.5, 0], { extrapolateRight: "clamp" });
  const openY  = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp" });
  const openSc = interpolate(openP, [0, 1], [1.08, 1]);

  // Slow dolly right
  const dollyX = interpolate(fl, [0, END - START], [0, 6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const cam  = useCamera(frame, "i13s3");
  const camX = (cam.wX + dollyX) * PX[1];
  const camY = (cam.wY + openY) * PX[1];
  const camB = openB;
  const camZ = cam.wZ * openSc;

  // contentOp starts at 0.6
  const contentOp = interpolate(fl, [0, 4], [0.6, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "raconte une histoire" connector — delay 4
  const connP  = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [14, 0]);

  // "HISTOIRE" SplitReveal — delay 8 ≤ 14 ✓
  const ACCENT_DELAY = 8;

  // "si tu veux qu'on retienne." — delay 12
  const conn2Op = interpolate(fl, [12, 22], [0, 0.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const conn2P  = sp(fl, 12, FPS, SPRINGS.gentle);
  const conn2TY = interpolate(conn2P, [0, 1], [12, 0]);

  // Status bars
  const statusItems  = ["ÉMOTIONS", "MÉMOIRE", "SENS"];
  const statusWidths = [0.92, 0.97, 0.85];

  // Top zone label
  const topOp = interpolate(fl, [2, 10], [0, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Crimson background — at root, not inside camera wrapper */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
      }} />

      {/* ─── CAMERA WRAPPER: Z0, Z1, Z2, Z4 ─── */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${camX}px, ${camY}px) rotate(${cam.wR * PX[1]}deg) scale(${camZ})`,
        transformOrigin: "660px 1080px",
        filter: camB > 0.05 ? `blur(${camB}px)` : undefined,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

          {/* Z0 — ghost letter "H" */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
            <LeafShadows frame={fl} seed="lf13s3" white={true} />
            <div style={{
              position: "absolute", left: 60, top: 480,
              fontFamily: inter, fontWeight: 900, fontSize: 440,
              color: "rgba(255,255,255,0.06)", lineHeight: 1,
              pointerEvents: "none", userSelect: "none",
            }}>H</div>
          </div>

          {/* Z1 — book visual */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
            <BookVisual frame={fl} delay={0} />
          </div>

          {/* Z2 — status bars + top label */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

            {/* TOP label — left:120, right:120, top:220 — SAFE ✓ */}
            <div style={{
              position: "absolute", left: 120, right: 120, top: 220,
              textAlign: "center", opacity: topOp,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 300, fontStyle: "italic",
                fontSize: 20, color: "rgba(244,240,234,0.65)",
                letterSpacing: "0.06em",
              }}>le storytelling active 5 zones du cerveau</span>
            </div>

            {/* Status bars — left:140, top:1270 */}
            {statusItems.map((label, i) => {
              const barOp = interpolate(fl, [10 + i * 4, 22 + i * 4], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              });
              const barW = interpolate(fl, [14 + i * 4, 40 + i * 4], [0, statusWidths[i] * 720], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });
              return (
                <div key={label} style={{
                  position: "absolute", left: 140, top: 1270 + i * 118,
                  opacity: barOp,
                }}>
                  <div style={{
                    fontFamily: inter, fontWeight: 900, fontSize: 18,
                    color: "rgba(244,240,234,0.85)", letterSpacing: "0.12em",
                    marginBottom: 10,
                  }}>{label}</div>
                  <div style={{
                    width: 720, height: 5,
                    backgroundColor: "rgba(244,240,234,0.12)",
                    borderRadius: 2.5,
                  }}>
                    <div style={{
                      width: barW, height: 5,
                      backgroundColor: ACCENT,
                      borderRadius: 2.5,
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Z4 — foreground bokeh */}
          <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
            <div style={{
              position: "absolute", left: -80, top: 1650,
              width: 300, height: 300, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(139,26,26,0.4) 0%, transparent 70%)",
              filter: "blur(40px)",
            }} />
            <div style={{
              position: "absolute", right: -60, top: 420,
              width: 220, height: 220, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(212,56,44,0.18) 0%, transparent 70%)",
              filter: "blur(30px)",
            }} />
          </div>

        </div>
      </div>

      {/* ─── Z3 TEXT — OUTSIDE camera wrapper ─── */}
      {/* TRUE safe margins on crimson bg */}
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* "raconte une histoire" connector — left:120, right:120, top:785 — SAFE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 785,
          textAlign: "center",
          opacity: connOp,
          transform: `translateY(${connTY}px)`,
        }}>
          <span style={{
            fontFamily: inter, fontWeight: 300, fontStyle: "italic",
            fontSize: 26, color: "rgba(244,240,234,0.80)", letterSpacing: "0.04em",
          }}>raconte une histoire</span>
        </div>

        {/* "HISTOIRE" SplitReveal — left:120, right:120, top:830 — SAFE ✓ */}
        {/* Accent word: HISTOIRE ≠ CINQ ≠ DEUX ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 830,
          textAlign: "center",
        }}>
          <SplitReveal
            text="HISTOIRE"
            delay={ACCENT_DELAY}
            fontSize={112}
            fontWeight={900}
            fontFamily={inter}
            color={WHITE}
            axis="horizontal"
            distance={40}
            style={{ letterSpacing: "-0.02em", lineHeight: 1 }}
          />
        </div>

        {/* "si tu veux qu'on retienne." Playfair — left:120, right:120, top:970 — SAFE ✓ */}
        <div style={{
          position: "absolute",
          left: 120, right: 120, top: 975,
          textAlign: "center",
          opacity: conn2Op,
          transform: `translateY(${conn2TY}px)`,
        }}>
          <span style={{
            fontFamily: playfairIt, fontSize: 28,
            color: "rgba(244,240,234,0.65)", letterSpacing: "0.02em",
          }}>si tu veux qu&apos;on retienne.</span>
        </div>

      </div>

      <Grain opacity={0.025} />
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export const DeskGridIter13: React.FC = () => {
  const frame = useCurrentFrame();
  useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <RibbonWipe frame={frame} start={45} duration={14} />
      <Scene2 frame={frame} />
      <RibbonWipe frame={frame} start={93} duration={14} />
      <Scene3 frame={frame} />
    </AbsoluteFill>
  );
};
