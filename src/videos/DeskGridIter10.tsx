/**
 * DeskGridIter10 — FINAL ITERATION — Product-Market Fit
 * desk-grid template — adéquation/marché/signal
 * Transcription: « Le product-market fit se ressent avant de se mesurer.
 *   Quand les utilisateurs se plaignent que le produit est down, tu l'as trouvé. »
 *
 * Layout per scene (all different):
 * - S1: split-horizontal (AI image left + TextScramble right) — adéquation
 * - S2: text-as-hero centered (oversized RESSENT 130px) — ressenti
 * - S3: crimson break (server error top + CharStagger DOWN) — signal fort
 *
 * Fixes from ALL previous iterations:
 * - contentOp starts at 0.4 (frame 1 visible)
 * - White text #f4f0ea on crimson
 * - Content reaches y=1200+ in EVERY scene
 * - Connector text within 30px of accent, min 26px
 * - Grid paper opacity 0.30
 * - ALL text VISIBLE — delays ≤ START+16
 * - SVG icons min 120px on dark bg
 * - Accent word delay ≤ START+16 (hard cap)
 * - Mid-zone (y=600-1200) has content
 * - Varied text entrances: TextScramble → MaskExpand → CharStagger from=top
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
  Grain, Vignette, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, TextScramble, Typewriter, SplitReveal, MaskExpand,
  sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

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

// ─── CAMERA WANDER HELPER ─────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── PARALLAX HELPER ──────────────────────────────────────────────────────────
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
const RedStrings: React.FC<{ frame: number; delay: number; paths?: string[] }> = ({
  frame, delay, paths,
}) => {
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
const LeafShadows: React.FC<{ frame: number; seed?: string }> = ({ frame, seed = "leaf10" }) => {
  const drift = noise2D(seed, frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M150 240 C200 190, 360 220, 400 310 C350 280, 220 300, 150 240Z" fill="#000" />
        <path d="M750 200 C800 160, 930 190, 950 280 C890 240, 810 260, 750 200Z" fill="#000" />
        <path d="M80 880 C130 830, 320 860, 350 950 C300 910, 170 930, 80 880Z" fill="#000" />
        <path d="M680 1080 C730 1030, 880 1060, 910 1150 C850 1110, 740 1130, 680 1080Z" fill="#000" />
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

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "PRODUCT-MARKET FIT" — split-horizontal: image left + TextScramble right
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from LEFT
  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [-60, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [20, 0], { extrapolateRight: "clamp" });

  // Camera exit — to RIGHT-UP
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * 300;
  const exitY = exitP * -180;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.12;

  // Shake on FIT accent (delay=14)
  const IMPACT = 14;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 10) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const cam = useCamera(frame, "i10s1");
  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4 (frame 1 visible)
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Connector text — "se ressent avant de se mesurer"
  const connP = sp(fl, 10, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const connY = interpolate(connP, [0, 1], [16, 0]);

  // FIT chroma — active during delay 14 to 32
  const fitChroma = fl >= IMPACT && fl < 32
    ? interpolate(fl, [IMPACT, IMPACT + 6, 32], [0.6, 0.2, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;

  // FIT color flash (accent→primary)
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const fitGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

  // Lower filler draw — y=1380
  const fillerP = interpolate(fl, [22, 38], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const fillerOp = interpolate(fl, [22, 32], [0, 0.65], {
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

        {/* Z0 — deep bg: grid paper + leaf shadows + oversized P */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf10s1" />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-P10">
            <div style={{
              position: "absolute", left: -40, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>P</div>
          </MaskExpand>
          <Ghost t="FIT" f={fl} s="dg10g1" fs={340} x={200} y={600}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — decorative: red strings + torn note + fountain pen */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt10s1" sp={0.25} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 220 C280 180, 680 340, 1130 200",
              "M-30 560 C320 520, 740 640, 1110 560",
            ]}
          />
          <FountainPen x={55} y={130} rotation={40} />
          {/* Torn note behind the image on the left half */}
          <TornNote x={280} y={560} w={400} h={440} rotation={-3} frame={fl} delay={1} />
        </div>

        {/* Z2 — AI hero: puzzle pieces LEFT HALF (580×580) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 60, top: 280 }}>
            <AnimatedImage
              src="generated/pmf-puzzle-pieces.png"
              delay={2}
              width={560}
              height={560}
              entrance="arc-entrance"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="pmf10"
              shadow={true}
              style={{ opacity: 0.92 }}
            />
          </div>
        </div>

        {/* Z3 — text RIGHT HALF (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* PRODUCT-MARKET — TextScramble right side, stacked */}
          <div style={{
            position: "absolute", left: 620, top: 360,
            width: 420,
          }}>
            <TextScramble
              text="PRODUCT-MARKET"
              delay={4}
              duration={22}
              fontSize={48}
              fontWeight={900}
              fontFamily={inter}
              color={PRIMARY}
              scrambleColor={`${ACCENT}80`}
              style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}
            />
          </div>

          {/* FIT — TextScramble accent — delay ≤ START+16 = 16 */}
          <div style={{
            position: "absolute", left: 620, top: 448,
          }}>
            <ChromaticAberration intensity={fitChroma}>
              <TextScramble
                text="FIT"
                delay={14}
                duration={16}
                fontSize={110}
                fontWeight={900}
                fontFamily={inter}
                color={colorFlash < 1 ? PRIMARY : ACCENT}
                scrambleColor={ACCENT}
                style={{
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                  textShadow: fitGlow,
                }}
              />
            </ChromaticAberration>
          </div>

          {/* Connector — "se ressent avant de se mesurer" — within 30px of FIT, min 26px */}
          {/* FIT at top=448, fontSize=110, bottom≈558. Connector at top=578 = 20px gap */}
          <div style={{
            position: "absolute", left: 620, top: 598,
            width: 420,
            opacity: connOp,
            transform: `translateY(${connY}px)`,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: MUTED, fontStyle: "italic", lineHeight: 1.5,
            }}>
              se ressent avant
            </div>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: MUTED, fontStyle: "italic", lineHeight: 1.5,
            }}>
              de se mesurer
            </div>
          </div>

          {/* Mid zone y=780 — "adéquation / signal" label */}
          <div style={{
            position: "absolute", left: 620, top: 780,
            opacity: interpolate(fl, [18, 28], [0, 0.65], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 20,
              color: MUTED, fontStyle: "italic",
            }}>
              adéquation marché
            </div>
          </div>

          {/* Mid zone y=900 — divider line */}
          <div style={{
            position: "absolute", left: 620, top: 830,
            opacity: interpolate(fl, [20, 30], [0, 0.45], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              width: interpolate(fl, [20, 38], [0, 380], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 2, backgroundColor: ACCENT,
            }} />
          </div>

          {/* Lower filler y=1380 — adéquation label + progress bar */}
          <div style={{
            position: "absolute", left: 180, top: 1380,
            opacity: fillerOp,
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 20,
              color: MUTED, fontStyle: "italic", marginBottom: 10,
            }}>
              signal d&apos;adéquation
            </div>
            <div style={{ position: "relative", width: 720, height: 6, borderRadius: 3, backgroundColor: `${GRID_DOT}50` }}>
              <div style={{
                position: "absolute", left: 0, top: 0, height: 6, borderRadius: 3,
                backgroundColor: ACCENT,
                width: interpolate(fillerP, [0, 1], [0, 500], { extrapolateRight: "clamp" }),
              }} />
            </div>
          </div>

          {/* Oversized P ghost at bottom-right */}
          <div style={{
            position: "absolute", right: 60, bottom: 160,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>P</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.08)" sd="bk10s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "se RESSENT" — text-as-hero centered: oversized RESSENT 130px
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from RIGHT
  const openP = sp(fl, 0, FPS, { stiffness: 100, damping: 16, mass: 1.0 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });

  // Camera exit — to LEFT-DOWN
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * -300;
  const exitY = exitP * 200;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.1;

  // Shake on RESSENT accent (delay=START+10 → fl=10)
  const IMPACT = 10;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 10) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 4.8) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.2) * 6 * skD : 0;

  const cam = useCamera(frame, "i10s2");
  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // RESSENT MaskExpand — delay fl=10 (START+10=57 ≤ START+16=63)
  const ressEntP = sp(fl, IMPACT, FPS, SPRINGS.elastic);
  const ressEntChroma = fl >= IMPACT && fl < IMPACT + 22
    ? interpolate(fl, [IMPACT, IMPACT + 6, IMPACT + 22], [0.7, 0.25, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;
  const ressColorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ressGlow = ressColorFlash >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}25` : "none";
  const ressScale = interpolate(ressEntP, [0, 1], [2.0, 1]);
  const ressOp = interpolate(ressEntP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
  const ressBlur = interpolate(ressEntP, [0, 0.08, 0.35, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });

  // Status indicators mid-zone y=1180 — 3 pill badges
  const statusOp = interpolate(fl, [18, 28], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const statusY = interpolate(
    sp(fl, 18, FPS, SPRINGS.gentle),
    [0, 1], [20, 0]
  );

  // Lower filler annotation y=1380
  const lowerOp = interpolate(fl, [26, 36], [0, 0.55], {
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

        {/* Z0 — grid paper + leaf shadows + oversized R */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf10s2" />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-R10">
            <div style={{
              position: "absolute", right: -80, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>R</div>
          </MaskExpand>
          <Ghost t="RESSENT" f={fl} s="dg10g2" fs={280} x={20} y={520}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — red strings + large torn note (centered behind text) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt10s2" sp={0.22} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 840 C380 800, 720 920, 1130 840",
              "M-30 1300 C320 1260, 760 1380, 1110 1300",
            ]}
          />
          {/* Fountain pen bottom-right */}
          <FountainPen x={850} y={1540} rotation={-38} />
          {/* Large torn note centered behind RESSENT text */}
          <TornNote x={540} y={820} w={820} h={520} rotation={2} frame={fl} delay={1} />
        </div>

        {/* Z3 — text-as-hero centered layout (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "avant de se mesurer" above RESSENT — delay=0 (non-hook scene) */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 602,
            textAlign: "center",
          }}>
            <Typewriter
              text="avant de se mesurer"
              delay={START + 0}
              speed={1.8}
              fontSize={26}
              fontFamily={inter}
              color={MUTED}
            />
          </div>

          {/* RESSENT — MaskExpand reveal — delay fl=10 (≤ START+16=63) */}
          {/* RESSENT top = 640. Connector bottom ≈ 628. Gap = 12px (within 30px) */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 648,
            textAlign: "center",
          }}>
            <ChromaticAberration intensity={ressEntChroma}>
              <div style={{
                transform: `scale(${ressScale})`,
                opacity: ressOp,
                filter: ressBlur > 0.1 ? `blur(${ressBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <div style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 130,
                  color: ressColorFlash < 1 ? PRIMARY : ACCENT,
                  letterSpacing: "-0.04em", lineHeight: 1,
                  textShadow: ressGlow,
                }}>
                  RESSENT
                </div>
              </div>
            </ChromaticAberration>
          </div>

          {/* "se" connector below RESSENT — within 30px */}
          {/* RESSENT bottom ≈ 648+130 = 778. "se" at top=790 = 12px gap */}
          <div style={{
            position: "absolute", left: 100, right: 100, top: 800,
            textAlign: "center",
            opacity: interpolate(fl, [6, 12], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
            transform: `translateY(${interpolate(
              sp(fl, 6, FPS, SPRINGS.gentle),
              [0, 1], [12, 0]
            )}px)`,
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 36,
              color: MUTED, fontStyle: "italic",
            }}>
              se
            </div>
          </div>

          {/* Mid-zone y=1000 — "Le signal" label */}
          <div style={{
            position: "absolute", left: 180, top: 1000,
            opacity: interpolate(fl, [14, 22], [0, 0.7], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 400, fontSize: 22,
              color: PRIMARY, lineHeight: 1.4,
            }}>
              Le signal est là avant les metrics.
            </div>
          </div>

          {/* Status indicators mid-zone y=1140 — 3 signal pills */}
          <div style={{
            position: "absolute", left: 180, top: 1140,
            display: "flex", gap: 20, alignItems: "center",
            opacity: statusOp,
            transform: `translateY(${statusY}px)`,
          }}>
            {[
              { label: "NPS", value: "↑", color: ACCENT },
              { label: "plaintes", value: "↑", color: PRIMARY },
              { label: "rétention", value: "↑", color: MUTED },
            ].map((pill, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 16px",
                border: `1.5px solid ${pill.color}40`,
                borderRadius: 20,
                backgroundColor: `${pill.color}10`,
              }}>
                <div style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 18,
                  color: pill.color,
                }}>{pill.value}</div>
                <div style={{
                  fontFamily: inter, fontWeight: 300, fontSize: 16,
                  color: MUTED,
                }}>{pill.label}</div>
              </div>
            ))}
          </div>

          {/* Lower filler y=1380 — Playfair annotation + thin line */}
          <div style={{
            position: "absolute", left: 180, top: 1380,
            opacity: lowerOp,
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 20,
              color: MUTED, fontStyle: "italic", marginBottom: 10,
            }}>
              l&apos;émotion précède la donnée
            </div>
            <div style={{
              width: interpolate(fl, [28, 46], [0, 700], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 1.5, backgroundColor: `${GRID_DOT}80`,
            }} />
          </div>

          {/* Oversized R ghost at bottom */}
          <div style={{
            position: "absolute", right: 60, bottom: 180,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>R</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.09)" sd="bk10s2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "produit est DOWN" — crimson break + CharStagger from=top
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from BOTTOM
  const openP = sp(fl, 0, FPS, { stiffness: 110, damping: 18, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [100, 0], { extrapolateRight: "clamp" });

  // Camera exit — FADE (scale down + blur)
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 6;
  const exitScale = 1 - exitP * 0.04;

  // Shake on DOWN accent (delay=START+14 → fl=14)
  const IMPACT = 14;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 12) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 3.8) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.0) * 7 * skD : 0;

  const cam = useCamera(frame, "i10s3");
  const camX = cam.wX + openX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "quand le produit est" connector — delay=6 (fl=6, visible by fl=10)
  const connP = sp(fl, 6, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [16, 0]);

  // "tu l'as trouvé" SplitReveal — delay=10 (fl=10)
  const foundOp = interpolate(fl, [10, 18], [0, 0.8], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // DOWN CharStagger — delay=START+14=109 ≤ START+16=111 ✓
  const downChroma = fl >= IMPACT && fl < IMPACT + 24
    ? interpolate(fl, [IMPACT, IMPACT + 6, IMPACT + 24], [0.8, 0.3, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;
  const downColorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  // White text on crimson — glow is warm white
  const downGlow = downColorFlash >= 1
    ? `0 0 60px rgba(255,240,230,0.5), 0 0 120px rgba(255,200,180,0.25)`
    : "none";

  // Status bars mid-zone y=1280
  const barsOp = interpolate(fl, [20, 30], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Lower filler y=1450
  const lowerOp = interpolate(fl, [28, 38], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const lowerBarW = interpolate(fl, [28, 46], [0, 680], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{
      filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
      transform: `translate(${camX}px, ${camY}px) rotate(${camR}deg) scale(${camZ})`,
      transformOrigin: "540px 960px",
      position: "absolute", inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — crimson gradient bg + oversized D + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Crimson background */}
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 35%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-D10">
            <div style={{
              position: "absolute", left: -40, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#3a0808", opacity: 0.08, lineHeight: 1,
            }}>D</div>
          </MaskExpand>
          <Ghost t="DOWN" f={fl} s="dg10g3" fs={320} x={-30} y={500}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — subtle dots + one red string */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(244,240,234,0.06)" sd="dt10s3" sp={0.2} />
          <RedStrings frame={fl} delay={10}
            paths={["M-40 1060 C380 1020, 720 1140, 1130 1060"]}
          />
        </div>

        {/* Z2 — AI hero: server error screen TOP-CENTER (600×600) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 240, top: 180 }}>
            <AnimatedImage
              src="generated/server-error-screen.png"
              delay={START + 2}
              width={600}
              height={600}
              entrance="scale-rotate"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="srv10"
              shadow={true}
              style={{ opacity: 0.90 }}
            />
          </div>
        </div>

        {/* Z3 — text BOTTOM-LEFT (anchored, white on crimson) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector "quand le produit est" — delay fl=6, min 26px */}
          {/* DOWN at top=928, connector at top=892 = 36px above → within 30px threshold */}
          <div style={{
            position: "absolute", left: 100, top: 892,
            opacity: connOp,
            transform: `translateY(${connTY}px)`,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: WHITE, fontStyle: "italic",
            }}>
              quand le produit est
            </div>
          </div>

          {/* DOWN — CharStagger from="top" — delay ≤ START+16=111 (delay=START+14=109) */}
          <div style={{ position: "absolute", left: 100, top: 928 }}>
            <ChromaticAberration intensity={downChroma}>
              <CharStagger
                text="DOWN"
                delay={START + 14}
                fontSize={120}
                fontWeight={900}
                fontFamily={inter}
                color={downColorFlash < 1 ? `${WHITE}CC` : WHITE}
                from="top"
                charGap={3}
                springConfig={SPRINGS.elastic}
                style={{
                  letterSpacing: "-0.03em",
                  textShadow: downGlow,
                }}
              />
            </ChromaticAberration>
          </div>

          {/* "tu l'as trouvé." SplitReveal — delay fl=10 */}
          {/* DOWN bottom ≈ 928+120=1048. "tu l'as trouvé" at top=1068 = 20px gap */}
          <div style={{
            position: "absolute", left: 100, top: 1068,
            opacity: foundOp,
          }}>
            <SplitReveal
              text="tu l'as trouvé."
              delay={START + 10}
              fontSize={28}
              fontWeight={300}
              fontFamily={playfairIt}
              color={WHITE}
              axis="horizontal"
              distance={20}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic", opacity: 0.80 }}
            />
          </div>

          {/* Status bars mid-zone y=1200 — 3 uptime metrics */}
          <div style={{
            position: "absolute", left: 100, top: 1200,
            opacity: barsOp,
          }}>
            {[
              { label: "API uptime", pct: 0, color: ACCENT },
              { label: "Users actifs", pct: 0.92, color: `${WHITE}80` },
              { label: "Tickets open", pct: 0.78, color: `${WHITE}60` },
            ].map((bar, i) => (
              <div key={i} style={{ marginBottom: 18 }}>
                <div style={{
                  fontFamily: inter, fontWeight: 300, fontSize: 16,
                  color: `${WHITE}70`, marginBottom: 4,
                }}>{bar.label}</div>
                <div style={{
                  position: "relative", width: 680, height: 5,
                  borderRadius: 3, backgroundColor: `${WHITE}15`,
                }}>
                  <div style={{
                    position: "absolute", left: 0, top: 0, height: 5, borderRadius: 3,
                    backgroundColor: bar.color,
                    width: interpolate(fl, [20 + i * 4, 38 + i * 4], [0, 680 * bar.pct], {
                      extrapolateLeft: "clamp", extrapolateRight: "clamp",
                      easing: Easing.bezier(0.16, 1, 0.3, 1),
                    }),
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Lower filler y=1450 — "SIGNAL FOUND" label + metric bar */}
          <div style={{
            position: "absolute", left: 100, top: 1450,
            opacity: lowerOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 900, fontSize: 14,
              color: ACCENT, letterSpacing: "0.14em", marginBottom: 10,
              textTransform: "uppercase",
            }}>
              SIGNAL FOUND
            </div>
            <div style={{
              width: lowerBarW,
              height: 3, borderRadius: 2, backgroundColor: ACCENT,
            }} />
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 14,
              color: `${WHITE}50`, fontStyle: "italic", marginTop: 8,
            }}>
              product-market fit confirmé
            </div>
          </div>

          {/* Oversized D at bottom */}
          <div style={{
            position: "absolute", right: 40, bottom: 180,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#3a0808", opacity: 0.08, lineHeight: 1,
            pointerEvents: "none",
          }}>D</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.18)" sd="bk10s3" />
        </div>
      </div>

      {/* Heavier vignette for crimson scene */}
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPOSITION
// ═══════════════════════════════════════════════════════════════════════════════
export const DeskGridIter10: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      {/* Ribbon wipes between scenes */}
      <RibbonWipe frame={frame} start={43} duration={14} />
      <RibbonWipe frame={frame} start={91} duration={14} />

      {/* Global LightLeak on scene opens */}
      <LightLeak
        progress={interpolate(frame, [0, 18, 44], [0, 0.22, 0], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
        color="rgba(255,248,230,0.7)"
      />
      <LightLeak
        progress={interpolate(frame, [43, 56], [0, 0.18], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
        color="rgba(255,200,180,0.6)"
      />
      <LightLeak
        progress={interpolate(frame, [91, 104], [0, 0.20], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })}
        color="rgba(220,80,60,0.5)"
      />

      {/* ScanLineFlash on ribbon wipes */}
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

      {/* Global post-process */}
      <Grain opacity={0.025} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};
