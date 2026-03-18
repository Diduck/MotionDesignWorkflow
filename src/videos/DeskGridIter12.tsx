/**
 * DeskGridIter12 — Clarté / Concision / Mots
 * desk-grid template — copywriting/clarté/8mots
 * Transcription: « Le copywriting tue le bruit. Une phrase claire bat dix slides.
 *   Si tu ne peux pas le dire en huit mots, tu ne le comprends pas. »
 *
 * Layout per scene (ALL different from iter1-11):
 * - S1: text-as-hero centered — giant "CLAIRE" (MaskExpand) + "une phrase" connector above + pen SVG + 8mots pill + progress bar
 * - S2: split-comparison — slides stack (crossed) left / clean rect right + Typewriter "dix slides" + CharStagger "CLAIRE"
 * - S3: crimson break — noise bg + SplitReveal "COMPRENDS" white + si-tu connector + status bars
 *
 * Fixes applied (iter12):
 * - contentOp starts at 0.4 (frame 1 visible)
 * - White text #f4f0ea on crimson (S3)
 * - 3-zone fill: top y=200-600, mid y=600-1200, bottom y=1200-1720
 * - Accent delay ≤ START+14 (tighter cap)
 * - Ribbon wipe opacity 0.92
 * - Grid paper 0.30
 * - Camera wander 4 axes, 5 Z-layers, parallax [0.15,0.3,0.55,0,-0.3]
 * - inset:-120 on camera wrapper
 * - SAFE MARGINS: left≥120, right≤960, top≥200, bottom≤1720 on ALL text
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
import {
  Grain, Vignette,
} from "../lib/effects";
import {
  CharStagger, Typewriter, SplitReveal, MaskExpand,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (desk-grid) ──────────────────────────────────────────────────────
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

// ─── CAMERA WANDER HELPER (4 axes) ────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX HELPER (5 Z-layers) ─────────────────────────────────────────────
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

// ─── TORN NOTE ────────────────────────────────────────────────────────────────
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

// ─── RED STRINGS ──────────────────────────────────────────────────────────────
const RedStrings: React.FC<{
  frame: number; delay: number; paths?: string[];
}> = ({ frame, delay, paths }) => {
  const p = sp(frame, delay, FPS, SPRINGS.elastic);
  const dashLen = 2200;
  const defaultPaths = [
    "M-50 400 C280 350, 720 480, 1130 380",
    "M-30 700 C320 660, 760 780, 1110 700",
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

// ─── LEAF SHADOWS ─────────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number; seed?: string }> = ({ frame, seed = "lf12" }) => {
  const drift = noise2D(seed, frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M140 280 C200 220, 380 250, 410 340 C360 310, 220 330, 140 280Z" fill="#000" />
        <path d="M700 210 C760 165, 920 195, 940 285 C880 255, 790 275, 700 210Z" fill="#000" />
        <path d="M80 920 C140 868, 330 890, 360 980 C310 950, 170 970, 80 920Z" fill="#000" />
        <path d="M720 1120 C770 1065, 920 1085, 940 1175 C885 1140, 770 1160, 720 1120Z" fill="#000" />
      </svg>
    </div>
  );
};

// ─── FOUNTAIN PEN ─────────────────────────────────────────────────────────────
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
            left: -200 + p * 1480, top: 300 + i * 520,
            width: 1480, height: 7, backgroundColor: STRING_RED,
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.92, 0.92, 0]),
            transform: `rotate(${-3 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "UNE PHRASE CLAIRE" — text-as-hero centered
//  Frames: 0–49
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from top
  const openP = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openY = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp" });

  // Camera exit — to right
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * 200;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.1;

  const cam = useCamera(frame, "i12s1");
  const camX = cam.wX + exitX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "une phrase" connector — delay 4, above CLAIRE
  const connP = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [14, 0]);

  // Pen SVG fade — delay 2
  const penOp = interpolate(fl, [2, 10], [0, 0.88], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const penTX = interpolate(
    sp(fl, 2, FPS, SPRINGS.snappy),
    [0, 1], [80, 0]
  );

  // "8 MOTS MAX" pill — delay 10
  const pillOp = interpolate(fl, [10, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pillP = sp(fl, 10, FPS, SPRINGS.snappy);
  const pillTY = interpolate(pillP, [0, 1], [20, 0]);

  // Progress bar — delay 12
  const barP = interpolate(fl, [12, 36], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Lower tag — y=1440
  const lowerOp = interpolate(fl, [18, 28], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
      transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
      transformOrigin: "540px 960px",
      position: "absolute", inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — deep bg: grid paper + leaf shadows + oversized "C" */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf12s1" />
          {/* Oversized "C" — Z0, decorative, color near bg, opacity < 0.06 — EXEMPT from safe margins */}
          <div style={{
            position: "absolute", left: 60, top: 500,
            fontFamily: inter, fontWeight: 900, fontSize: 420,
            color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
            pointerEvents: "none", userSelect: "none",
          }}>C</div>
        </div>

        {/* Z1 — decorative: red strings + torn note bg + fountain pen */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 980 C260 940, 680 1060, 1130 980",
              "M-30 1200 C300 1160, 720 1280, 1110 1200",
            ]}
          />
          {/* Fountain pen — top-left corner, prop EXEMPT from safe margins */}
          <FountainPen x={52} y={220} rotation={40} />
          {/* Torn note behind central text */}
          <TornNote x={540} y={900} w={740} h={400} rotation={-2} frame={fl} delay={1} />
        </div>

        {/* Z2 — mid: pen SVG hero (top-right), pill, progress bar */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

          {/* Pen SVG hero — top-right, partially offscreen (prop EXEMPT) */}
          <div style={{
            position: "absolute", right: -20, top: 200,
            width: 320, height: 360,
            opacity: penOp,
            transform: `translateX(${penTX}px)`,
          }}>
            <svg width={320} height={360} viewBox="0 0 320 360">
              {/* Pen barrel */}
              <rect x={60} y={20} width={30} height={280} rx={6} fill="#1a1a1a" />
              <rect x={64} y={22} width={8} height={276} rx={3}
                fill="rgba(255,255,255,0.12)" />
              {/* Grip */}
              <rect x={58} y={260} width={34} height={40} rx={4} fill="#2a2a2a" />
              {/* Nib */}
              <polygon points="75,300 85,300 80,330" fill="#c0b080" />
              <polygon points="78,300 82,300 80,320" fill="#a09060" />
              {/* Clip */}
              <rect x={90} y={25} width={5} height={220} rx={2} fill="#444" />
              <circle cx={92} cy={248} r={8} fill="#555" />
              {/* Cap ring */}
              <rect x={57} y={75} width={36} height={6} rx={2} fill="#888" />
              {/* Paper */}
              <rect x={20} y={280} width={280} height={60} rx={4} fill={SURFACE}
                filter="drop-shadow(0 4px 12px rgba(0,0,0,0.12))" opacity={0.9} />
              <line x1={40} y1={300} x2={200} y2={300} stroke={GRID_LINE} strokeWidth={1} />
              <line x1={40} y1={314} x2={180} y2={314} stroke={GRID_LINE} strokeWidth={1} />
              <line x1={40} y1={328} x2={220} y2={328} stroke={GRID_LINE} strokeWidth={1} />
            </svg>
          </div>

          {/* "8 MOTS MAX" pill — left=300, top=1260 → right edge~500, SAFE */}
          <div style={{
            position: "absolute",
            left: 300, top: 1260,
            opacity: pillOp,
            transform: `translateY(${pillTY}px)`,
          }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              padding: "10px 24px",
              backgroundColor: ACCENT,
              borderRadius: 4,
            }}>
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 18,
                color: WHITE, letterSpacing: "0.12em",
              }}>8 MOTS MAX</span>
            </div>
          </div>

          {/* Progress bar — left=300, width=480 → right edge=780, SAFE */}
          <div style={{
            position: "absolute", left: 300, top: 1340,
            width: 480, height: 6,
            backgroundColor: "rgba(180,170,160,0.3)",
            borderRadius: 3,
          }}>
            <div style={{
              position: "absolute", left: 0, top: 0,
              width: 480 * barP, height: 6,
              backgroundColor: ACCENT,
              borderRadius: 3,
            }} />
          </div>

          {/* Bottom zone — "LE COPYWRITING TUE LE BRUIT" y=1450 — SAFE */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 1450,
            textAlign: "center",
            opacity: lowerOp,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontStyle: "italic",
              fontSize: 20, color: MUTED, letterSpacing: "0.06em",
            }}>le copywriting tue le bruit.</span>
          </div>

          {/* Dots row — decorative, bottom zone y=1560 */}
          <div style={{
            position: "absolute", left: 140, top: 1560,
            display: "flex", gap: 12,
            opacity: lowerOp * 0.7,
          }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: "50%",
                backgroundColor: i < 1 ? ACCENT : "rgba(180,170,160,0.5)",
              }} />
            ))}
          </div>
        </div>

        {/* Z3 — TEXT (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* "une phrase" connector — top:790, left:120, right:120, centered — SAFE ✓ */}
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
            }}>une phrase</span>
          </div>

          {/* "CLAIRE" hero — MaskExpand, top:840, centered — SAFE ✓ */}
          {/* top=840 ≥ 200 ✓ — left:120,right:120 ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 840,
            textAlign: "center",
          }}>
            <MaskExpand delay={6} shape="circle" springConfig={SPRINGS.heavy} id="mask-claire-s1">
              <span style={{
                fontFamily: inter, fontWeight: 900, fontSize: 128,
                color: ACCENT, lineHeight: 1, letterSpacing: "-0.02em",
                display: "block",
              }}>CLAIRE</span>
            </MaskExpand>
          </div>
        </div>

        {/* Z4 — foreground bokeh (inverse parallax) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
          <div style={{
            position: "absolute", left: -60, top: 1600,
            width: 220, height: 220, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(212,56,44,0.06) 0%, transparent 70%)",
            filter: "blur(30px)",
          }} />
        </div>

      </div>

      {/* Effects — Grain: opacity prop; Vignette: i prop */}
      <Grain opacity={0.025} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "bat DIX SLIDES" — split comparison
//  Frames: 47–97
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera — slide in from left
  const openP = sp(fl, 0, FPS, { stiffness: 140, damping: 22, mass: 0.6 });
  const openX = interpolate(openP, [0, 1], [-120, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);

  // Camera exit — scale punch
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.12;

  const cam = useCamera(frame, "i12s2");
  const camX = cam.wX + openX;
  const camY = cam.wY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Slides stack (left) — delay 3
  const slidesP = sp(fl, 3, FPS, SPRINGS.snappy);
  const slidesOp = interpolate(slidesP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const slidesTY = interpolate(slidesP, [0, 1], [-40, 0]);

  // Clean rect (right) — delay 7
  const cleanP = sp(fl, 7, FPS, SPRINGS.snappy);
  const cleanOp = interpolate(cleanP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const cleanTY = interpolate(cleanP, [0, 1], [-40, 0]);

  // "CLAIRE" CharStagger — delay 10 ≤ 14 ✓
  const ACCENT_DELAY = 10;

  // Red string connecting — delay 6
  const stringP = sp(fl, 6, FPS, SPRINGS.elastic);
  const dashLen = 1200;

  // Barcode — delay 8
  const barcodeOp = interpolate(fl, [8, 16], [0, 0.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Dots row — delay 10
  const dotsOp = interpolate(fl, [10, 20], [0, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Top zone label — delay 2
  const topOp = interpolate(fl, [2, 10], [0, 0.65], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "bat toujours" connector — delay 8
  const connOp = interpolate(fl, [8, 16], [0, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
      transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
      transformOrigin: "540px 960px",
      position: "absolute", inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — deep bg */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf12s2" />
          {/* Oversized "X" — Z0 decorative, EXEMPT from safe margins */}
          <div style={{
            position: "absolute", left: 300, top: 600,
            fontFamily: inter, fontWeight: 900, fontSize: 380,
            color: "#d0ccc4", opacity: 0.05, lineHeight: 1,
            pointerEvents: "none", userSelect: "none",
          }}>X</div>
        </div>

        {/* Z1 — decorative: red strings */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path
              d="M120 1000 C350 960, 720 1040, 960 1000"
              fill="none" stroke={STRING_RED}
              strokeWidth={3} strokeLinecap="round"
              strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - stringP)}
              opacity={0.85}
            />
            <path
              d="M200 800 C400 760, 680 840, 880 800"
              fill="none" stroke={STRING_RED}
              strokeWidth={2} strokeLinecap="round"
              strokeDasharray={1000} strokeDashoffset={1000 * (1 - stringP)}
              opacity={0.55}
            />
          </svg>
        </div>

        {/* Z2 — visual elements */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

          {/* TOP zone label — left:120, right:120, top:210 — SAFE ✓ */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 210,
            textAlign: "center", opacity: topOp,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontStyle: "italic",
              fontSize: 22, color: MUTED, letterSpacing: "0.05em",
            }}>une phrase claire bat</span>
          </div>

          {/* SLIDES STACK — left:140, top:380, width~200 → right edge~340. SAFE ✓ */}
          <div style={{
            position: "absolute", left: 140, top: 380,
            opacity: slidesOp,
            transform: `translateY(${slidesTY}px)`,
          }}>
            <svg width={200} height={380} viewBox="0 0 200 380">
              {Array.from({ length: 10 }, (_, i) => (
                <rect key={i}
                  x={4 + i * 2} y={4 + i * 4} width={180} height={110}
                  rx={3}
                  fill={i === 0 ? "#e8e4dc" : "rgba(232,228,220,0.85)"}
                  stroke={GRID_LINE} strokeWidth={1}
                />
              ))}
              {/* X cross-out */}
              <line x1={10} y1={10} x2={190} y2={170}
                stroke={ACCENT} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
              <line x1={190} y1={10} x2={10} y2={170}
                stroke={ACCENT} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
              <text x={100} y={220} textAnchor="middle"
                fontFamily="Inter, sans-serif" fontSize={14}
                fill={MUTED} opacity={0.8}
              >10 slides</text>
            </svg>
          </div>

          {/* CLEAN RECT — right:140, top:380, width~192 → left edge=748, right edge=940. SAFE ✓ */}
          <div style={{
            position: "absolute", right: 140, top: 380,
            opacity: cleanOp,
            transform: `translateY(${cleanTY}px)`,
          }}>
            <svg width={192} height={200} viewBox="0 0 192 200">
              <rect x={8} y={8} width={176} height={150} rx={4}
                fill={SURFACE}
                stroke={ACCENT} strokeWidth={3}
                filter="drop-shadow(0 6px 14px rgba(212,56,44,0.15))"
              />
              <line x1={24} y1={45} x2={168} y2={45} stroke={GRID_LINE} strokeWidth={1} />
              <line x1={24} y1={65} x2={148} y2={65} stroke={GRID_LINE} strokeWidth={1} />
              <line x1={24} y1={85} x2={160} y2={85} stroke={GRID_LINE} strokeWidth={1} />
              <line x1={24} y1={105} x2={134} y2={105} stroke={GRID_LINE} strokeWidth={1} />
              <rect x={24} y={120} width={60} height={14} rx={2} fill={ACCENT} opacity={0.9} />
              <polyline points="30,70 50,90 85,55"
                fill="none" stroke={ACCENT} strokeWidth={6}
                strokeLinecap="round" strokeLinejoin="round"
              />
              <text x={96} y={185} textAnchor="middle"
                fontFamily="Inter, sans-serif" fontSize={14}
                fill={MUTED} opacity={0.8}
              >1 phrase</text>
            </svg>
          </div>

          {/* Barcode — right:140, top:1400 → left~874, right~994 — OK for decoration */}
          <div style={{
            position: "absolute", right: 140, top: 1400,
            opacity: barcodeOp,
          }}>
            <svg width={120} height={50} viewBox="0 0 120 50">
              {Array.from({ length: 24 }, (_, i) => {
                const barW = i % 3 === 0 ? 3 : 2;
                const x = i * 4.5 + 8;
                return (
                  <rect key={i} x={x} y={4} width={barW} height={36}
                    fill={PRIMARY} opacity={0.7} />
                );
              })}
              <text x={60} y={48} textAnchor="middle"
                fontFamily="Inter, sans-serif" fontSize={8}
                fill={MUTED} opacity={0.6}
              >0 8 MOTS 0</text>
            </svg>
          </div>

          {/* Dots row — left:140, top:1400 */}
          <div style={{
            position: "absolute", left: 140, top: 1400,
            display: "flex", gap: 14, alignItems: "center",
            opacity: dotsOp,
          }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{
                width: i === 0 ? 12 : 8, height: i === 0 ? 12 : 8,
                borderRadius: "50%",
                backgroundColor: i === 0 ? ACCENT : "rgba(180,170,160,0.5)",
              }} />
            ))}
          </div>
        </div>

        {/* Z3 — TEXT (anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* "dix slides" Typewriter — left:140, top:850 — SAFE ✓ (left≥120, top≥200) */}
          <div style={{ position: "absolute", left: 140, top: 850 }}>
            <Typewriter
              text="dix slides"
              delay={4}
              fontSize={32}
              fontWeight={400}
              fontFamily={inter}
              color={MUTED}
              style={{ textDecoration: "line-through", textDecorationColor: ACCENT, letterSpacing: "0.04em" }}
            />
          </div>

          {/* "CLAIRE" CharStagger — left:120, right:120, top:900, centered — SAFE ✓ */}
          {/* delay=10 ≤ START+14=14 ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 900,
            textAlign: "center",
          }}>
            <CharStagger
              text="CLAIRE"
              delay={ACCENT_DELAY}
              charGap={2}
              fontSize={96}
              fontWeight={900}
              fontFamily={inter}
              color={ACCENT}
              from="scale"
              style={{ letterSpacing: "-0.02em", lineHeight: 1 }}
            />
          </div>

          {/* "bat toujours" connector — left:120, right:120, top:1065 — SAFE ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 1065,
            textAlign: "center",
            opacity: connOp,
          }}>
            <span style={{
              fontFamily: playfairIt, fontSize: 24,
              color: PRIMARY, letterSpacing: "0.04em",
            }}>bat toujours</span>
          </div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
          <div style={{
            position: "absolute", right: -60, top: 1580,
            width: 200, height: 200, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(212,56,44,0.07) 0%, transparent 70%)",
            filter: "blur(30px)",
          }} />
        </div>

      </div>

      <Grain opacity={0.025} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Tu ne le COMPRENDS pas" — crimson break
//  Frames: 95–144
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0) return null;

  // Camera — drop in from top
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [5, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.1, 1]);

  // Slow dolly right
  const dollyX = interpolate(fl, [0, END - START], [0, 8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.linear,
  });

  const cam = useCamera(frame, "i12s3");
  const camX = cam.wX + dollyX;
  const camY = cam.wY + openY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale;
  const camB = openBlur;

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Noise visual — fade in delay 0
  const noiseOp = interpolate(fl, [0, 12], [0, 0.18], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const noiseDrift = noise2D("i12n1", fl * 0.008, 0.3) * 15;

  // "si tu ne peux pas" connector — delay 4
  const connP = sp(fl, 4, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [14, 0]);

  // "COMPRENDS" SplitReveal — delay 8 ≤ 14 ✓
  const ACCENT_DELAY = 8;

  // Playfair connector "tu ne le comprends pas." — delay 13
  const conn2Op = interpolate(fl, [13, 22], [0, 0.6], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const conn2P = sp(fl, 13, FPS, SPRINGS.gentle);
  const conn2TY = interpolate(conn2P, [0, 1], [12, 0]);

  // Status bars — delay 10
  const statusBarItems = ["CLARTÉ", "CONCISION", "IMPACT"];
  const statusWidths = [0.95, 0.80, 1.0];

  // Top zone label y=220
  const topOp = interpolate(fl, [2, 10], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
      transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
      transformOrigin: "540px 960px",
      position: "absolute", inset: -120,
    }}>
      {/* Crimson background */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 50% 40%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
      }} />

      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — deep bg: oversized "O" white ghost — EXEMPT from safe margins */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", left: 80, top: 500,
            fontFamily: inter, fontWeight: 900, fontSize: 420,
            color: "rgba(255,255,255,0.06)", lineHeight: 1,
            pointerEvents: "none", userSelect: "none",
          }}>O</div>
        </div>

        {/* Z1 — mid: noise visual */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          {/* Static noise pattern — top zone y=200-600 */}
          <div style={{
            position: "absolute", left: 0, top: 200,
            width: 1080, height: 480,
            opacity: noiseOp,
            transform: `translateX(${noiseDrift}px)`,
            overflow: "hidden",
          }}>
            <svg width={1080} height={480} viewBox="0 0 1080 480">
              {Array.from({ length: 60 }, (_, row) =>
                Array.from({ length: 30 }, (_, col) => {
                  const x = col * 36 + Math.sin(row * 2.3) * 8;
                  const y = row * 8;
                  const w = 2 + (row * col) % 5;
                  const op = 0.3 + ((row * 7 + col * 3) % 10) * 0.07;
                  return (
                    <rect key={`${row}_${col}`} x={x} y={y} width={w} height={4}
                      fill="rgba(255,255,255,0.6)" opacity={op} />
                  );
                })
              )}
              {Array.from({ length: 30 }, (_, i) => (
                <line key={`sl${i}`} x1={0} y1={i * 16} x2={1080} y2={i * 16}
                  stroke="rgba(0,0,0,0.12)" strokeWidth={1} />
              ))}
            </svg>
          </div>

          {/* Leaf shadows (white, adapted for crimson) */}
          <div style={{
            position: "absolute", inset: 0, opacity: 0.05, filter: "blur(10px)",
            transform: `translate(${noise2D("i12cs", fl * 0.003, 0) * 12}px, 0)`,
            pointerEvents: "none",
          }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920">
              <path d="M100 260 C160 200, 360 230, 390 320 C340 290, 200 310, 100 260Z" fill="#fff" />
              <path d="M700 200 C760 155, 940 185, 960 275 C900 245, 810 265, 700 200Z" fill="#fff" />
            </svg>
          </div>
        </div>

        {/* Z2 — status bars + top label */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>

          {/* Top label — left:120, right:120, top:220 — SAFE ✓ */}
          <div style={{
            position: "absolute", left: 120, right: 120, top: 220,
            textAlign: "center", opacity: topOp,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontStyle: "italic",
              fontSize: 20, color: "rgba(244,240,234,0.6)",
              letterSpacing: "0.06em",
            }}>le copywriting tue le bruit.</span>
          </div>

          {/* Status bars — left:140, top:1260+, width:720 → right edge=860. SAFE ✓ */}
          {statusBarItems.map((label, i) => {
            const barOp = interpolate(fl, [10 + i * 4, 22 + i * 4], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });
            const barW = interpolate(fl, [14 + i * 4, 38 + i * 4], [0, statusWidths[i] * 720], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <div key={label} style={{
                position: "absolute", left: 140, top: 1260 + i * 120,
                opacity: barOp,
              }}>
                <div style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 14,
                  color: "rgba(244,240,234,0.5)", letterSpacing: "0.12em",
                  marginBottom: 8,
                }}>{label}</div>
                <div style={{
                  width: 720, height: 4,
                  backgroundColor: "rgba(244,240,234,0.12)",
                  borderRadius: 2,
                }}>
                  <div style={{
                    width: barW, height: 4,
                    backgroundColor: ACCENT,
                    borderRadius: 2,
                  }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Z3 — TEXT (anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* "si tu ne peux pas le dire" — left:120, right:120, top:790, centered — SAFE ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 790,
            textAlign: "center",
            opacity: connOp,
            transform: `translateY(${connTY}px)`,
          }}>
            <span style={{
              fontFamily: inter, fontWeight: 300, fontStyle: "italic",
              fontSize: 24, color: "rgba(244,240,234,0.75)", letterSpacing: "0.04em",
            }}>si tu ne peux pas le dire</span>
          </div>

          {/* "COMPRENDS" SplitReveal — left:120, right:120, top:840, centered — SAFE ✓ */}
          {/* top=840 ≥ 200 ✓ — delay=8 ≤ 14 ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 840,
            textAlign: "center",
          }}>
            <SplitReveal
              text="COMPRENDS"
              delay={ACCENT_DELAY}
              fontSize={104}
              fontWeight={900}
              fontFamily={inter}
              color={WHITE}
              axis="horizontal"
              distance={40}
              style={{ letterSpacing: "-0.02em", lineHeight: 1 }}
            />
          </div>

          {/* Playfair "tu ne le comprends pas." — left:120, right:120, top:970 — SAFE ✓ */}
          <div style={{
            position: "absolute",
            left: 120, right: 120, top: 970,
            textAlign: "center",
            opacity: conn2Op,
            transform: `translateY(${conn2TY}px)`,
          }}>
            <span style={{
              fontFamily: playfairIt, fontSize: 28,
              color: "rgba(244,240,234,0.6)",
              letterSpacing: "0.02em",
            }}>tu ne le comprends pas.</span>
          </div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam), pointerEvents: "none" }}>
          <div style={{
            position: "absolute", left: -80, top: 1600,
            width: 280, height: 280, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,26,26,0.35) 0%, transparent 70%)",
            filter: "blur(40px)",
          }} />
          <div style={{
            position: "absolute", right: -60, top: 400,
            width: 200, height: 200, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(212,56,44,0.15) 0%, transparent 70%)",
            filter: "blur(30px)",
          }} />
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
export const DeskGridIter12: React.FC = () => {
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
