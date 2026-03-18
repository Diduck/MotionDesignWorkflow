/**
 * DeskGridIter9 — Ton cerveau consomme 20% de ton énergie
 * desk-grid template — énergie/consommation/métabolisme
 * Transcription: « Ton cerveau consomme 20% de ton énergie totale. Pour 2% de ta masse corporelle.
 *   C'est l'organe le plus gourmand. »
 *
 * Layout changes vs iter6/7/8:
 * - S1: ProgressRing(20%) as hero-center + brain image bg texture — CounterRoll "20%", CharStagger "ÉNERGIE"
 * - S2: crimson-break COMPARISON (big "20%" left vs small "2%" right) — Typewriter connector
 * - S3: hero-top AI image (cells) + grid paper + SplitReveal "GOURMAND"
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
  Grain, Vignette, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import {
  CharStagger, Typewriter, SplitReveal, MaskExpand,
  CounterRoll, sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage, ProgressRing, IconBrain } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["300", "400", "900"], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ─────────────────────────────────────────────────────────────────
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

// ─── CAMERA WANDER ────────────────────────────────────────────────────────────
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}cX`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}cY`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}cR`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

// ─── Z-LAYER PARALLAX ─────────────────────────────────────────────────────────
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

// ─── LEAF SHADOWS ─────────────────────────────────────────────────────────────
const LeafShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = noise2D("leaf9", frame * 0.003, 0) * 12;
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

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "20% de ton ÉNERGIE" (ProgressRing hero-center)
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

  const cam = useCamera(frame, "i9s1");
  // contentOp starts at 0.4 (frame 1 visible)
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — deep bg: grid paper + brain image at low opacity + oversized É */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          {/* Brain-energy image as background texture at 15% */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.15 }}>
            <Img src={staticFile("generated/brain-energy-glow.png")}
              style={{
                width: 700, height: 700, objectFit: "contain",
                position: "absolute", left: 190, top: 80,
                filter: "blur(3px) saturate(1.2)",
              }}
            />
          </div>
          <LeafShadows frame={fl} />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-E9">
            <div style={{
              position: "absolute", left: -60, top: 100,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>É</div>
          </MaskExpand>
          <Ghost t="ENERGY" f={fl} s="dg9g1" fs={320} x={40} y={480}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — decorative: red strings + torn note behind text */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt9s1" sp={0.25} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 460 C280 380, 720 520, 1130 420",
              "M-30 860 C320 800, 750 920, 1110 840",
            ]}
          />
          <FountainPen x={60} y={140} rotation={38} />
          {/* Torn note behind text zone */}
          <TornNote x={310} y={880} w={420} h={340} rotation={-2} frame={fl} delay={1} />
        </div>

        {/* Z2 — ProgressRing as dominant hero (600px) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 240, top: 280 }}>
            <ProgressRing
              percent={20}
              delay={4}
              size={600}
              strokeWidth={22}
              color={ACCENT}
              trackColor="rgba(180,160,150,0.25)"
              showValue={false}
              fontFamily={inter}
            />
          </div>
          {/* CounterRoll "20%" inside ring — centered */}
          <div style={{
            position: "absolute", left: 390, top: 510,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <CounterRoll
              from={0}
              to={20}
              delay={6}
              duration={22}
              fontSize={130}
              fontWeight={900}
              fontFamily={inter}
              color={ACCENT}
              suffix="%"
              style={{
                textShadow: `0 0 80px ${ACCENT}50, 0 0 160px ${ACCENT}20`,
                letterSpacing: "-0.04em",
              }}
            />
          </div>
        </div>

        {/* Z3 — text STACKED BOTTOM (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector — "ton cerveau consomme" small italic, right above accent */}
          <div style={{ position: "absolute", left: 200, top: 1000 }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 22,
              color: MUTED, fontStyle: "italic",
              opacity: interpolate(fl, [8, 16], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
              transform: `translateY(${interpolate(
                sp(fl, 8, FPS, SPRINGS.gentle),
                [0, 1], [16, 0]
              )}px)`,
            }}>
              ton cerveau consomme
            </div>
          </div>

          {/* ÉNERGIE — CharStagger from="bottom" (different from CounterRoll "20%") */}
          <div style={{ position: "absolute", left: 110, top: 1040 }}>
            <ChromaticAberration intensity={fl > 14 && fl < 32 ? 0.4 : 0}>
              <CharStagger
                text="ÉNERGIE"
                delay={14}
                fontSize={90}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                from="bottom"
                charGap={2}
                springConfig={SPRINGS.elastic}
                style={{
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                  letterSpacing: "-0.03em",
                }}
              />
            </ChromaticAberration>
          </div>

          {/* Lower filler y=1220 — "totale" label + progress bar */}
          <div style={{
            position: "absolute", left: 180, top: 1230,
            opacity: interpolate(fl, [22, 32], [0, 0.75], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 20,
              color: MUTED, fontStyle: "italic", marginBottom: 10,
            }}>
              totale
            </div>
            {/* Animated progress bar — 20% of width = 144px of 720 */}
            <div style={{ position: "relative", width: 720, height: 6, borderRadius: 3, backgroundColor: `${GRID_DOT}50` }}>
              <div style={{
                position: "absolute", left: 0, top: 0, height: 6, borderRadius: 3,
                backgroundColor: ACCENT,
                width: interpolate(fl, [26, 44], [0, 144], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                }),
              }} />
            </div>
          </div>

          {/* Lower oversized É ghost at bottom */}
          <div style={{
            position: "absolute", left: 600, top: 1380,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>É</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk9s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "2% de ta MASSE" (crimson-break COMPARISON layout)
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

  const cam = useCamera(frame, "i9s2");
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Vertical divider line draw-on
  const dividerH = interpolate(fl, [6, 20], [0, 560], {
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

        {/* Z0 — crimson gradient bg + oversized M */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 35%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-M9">
            <div style={{
              position: "absolute", left: 600, top: 120,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#3a0808", opacity: 0.08, lineHeight: 1,
            }}>M</div>
          </MaskExpand>
          <Ghost t="MASSE" f={fl} s="dg9g2" fs={300} x={-30} y={500}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — subtle dots + one red string */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(244,240,234,0.06)" sd="dt9s2" sp={0.2} />
          <RedStrings frame={fl} delay={6}
            paths={["M-40 1050 C380 980, 720 1100, 1130 1020"]}
          />
        </div>

        {/* Z3 — comparison layout (anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector — "pour seulement" above comparison, Playfair italic */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
            <SplitReveal
              text="pour seulement"
              delay={START + 2}
              fontSize={26}
              fontWeight={400}
              fontFamily={playfairIt}
              color={WHITE}
              springConfig={SPRINGS.gentle}
              style={{ fontStyle: "italic", opacity: 0.85 }}
            />
          </div>

          {/* Vertical divider line — center x=540 */}
          <div style={{ position: "absolute", left: 537, top: 360, width: 3 }}>
            <svg width={3} height={560}>
              <line x1={1.5} y1={0} x2={1.5} y2={dividerH}
                stroke={`${WHITE}50`} strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </div>

          {/* LEFT column — big "20%" (energy) */}
          <div style={{ position: "absolute", left: 80, top: 360 }}>
            {/* Big 20% */}
            <div style={{
              transform: `translateY(${interpolate(
                sp(fl, START + 4, FPS, SPRINGS.snappy),
                [0, 1], [40, 0]
              )}px)`,
              opacity: interpolate(
                sp(fl, START + 4, FPS, SPRINGS.snappy),
                [0, 0.3], [0, 1], { extrapolateRight: "clamp" }
              ),
            }}>
              <div style={{
                fontFamily: inter, fontWeight: 900, fontSize: 130,
                color: WHITE, letterSpacing: "-0.04em", lineHeight: 1,
                textShadow: "0 0 60px rgba(255,255,255,0.25), 0 4px 20px rgba(0,0,0,0.4)",
              }}>20%</div>
              <div style={{
                fontFamily: inter, fontWeight: 300, fontSize: 20,
                color: `${WHITE}65`, fontStyle: "italic", marginTop: 8,
              }}>énergie</div>
            </div>
            {/* Energy bar (visual accent) */}
            <div style={{
              marginTop: 24,
              width: interpolate(fl, [18, 34], [0, 400], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 8, borderRadius: 4, backgroundColor: `${WHITE}80`,
            }} />
          </div>

          {/* RIGHT column — small "2%" (masse) — Typewriter entrance */}
          <div style={{ position: "absolute", right: 80, top: 460 }}>
            <div style={{
              transform: `translateY(${interpolate(
                sp(fl, START + 10, FPS, SPRINGS.snappy),
                [0, 1], [40, 0]
              )}px)`,
              opacity: interpolate(
                sp(fl, START + 10, FPS, SPRINGS.snappy),
                [0, 0.3], [0, 1], { extrapolateRight: "clamp" }
              ),
              textAlign: "right",
            }}>
              <div style={{
                fontFamily: inter, fontWeight: 900, fontSize: 60,
                color: `${WHITE}55`, letterSpacing: "-0.03em", lineHeight: 1,
              }}>2%</div>
              <div style={{
                fontFamily: inter, fontWeight: 300, fontSize: 20,
                color: `${WHITE}40`, fontStyle: "italic", marginTop: 6,
              }}>masse</div>
            </div>
            {/* Mass bar (visual accent, smaller) */}
            <div style={{
              marginTop: 24,
              width: interpolate(fl, [24, 38], [0, 62], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 8, borderRadius: 4, backgroundColor: `${WHITE}35`,
              marginLeft: "auto",
            }} />
          </div>

          {/* Typewriter connector below comparison — "de ta masse corporelle" */}
          <div style={{ position: "absolute", left: 80, top: 980 }}>
            <Typewriter
              text="de ta masse corporelle"
              delay={START + 18}
              speed={1.5}
              fontSize={24}
              fontFamily={inter}
              color={`${WHITE}80`}
            />
          </div>

          {/* Lower filler y=1180 — progress line */}
          <div style={{
            position: "absolute", left: 80, top: 1200,
            opacity: interpolate(fl, [28, 38], [0, 0.5], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              width: interpolate(fl, [28, 46], [0, 920], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 2, backgroundColor: STRING_RED, marginBottom: 10,
            }} />
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 14,
              color: `${WHITE}50`, fontStyle: "italic",
            }}>
              rapport énergie/masse — record biologique
            </div>
          </div>

          {/* Oversized M at bottom */}
          <div style={{
            position: "absolute", left: 550, top: 1350,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#3a0808", opacity: 0.08, lineHeight: 1,
            pointerEvents: "none",
          }}>M</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.15)" sd="bk9s2" />
        </div>
      </div>

      {/* Heavier vignette for crimson scene */}
      <Vignette i={0.35} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "L'organe le plus GOURMAND" (hero-top + grid paper back)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 95, END = 144;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  const openP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  const cam = useCamera(frame, "i9s3");
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      inset: -120,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOp }}>

        {/* Z0 — grid paper + oversized G + leaf shadows */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-G9">
            <div style={{
              position: "absolute", left: -40, top: 100,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>G</div>
          </MaskExpand>
          <Ghost t="CERVEAU" f={fl} s="dg9g3" fs={300} x={-20} y={500}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — decorative props + strings */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt9s3" sp={0.22} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 660 C300 600, 720 720, 1130 640",
              "M-30 1200 C280 1230, 780 1170, 1110 1220",
            ]}
          />
          {/* Fountain pen top-right */}
          <FountainPen x={840} y={140} rotation={-38} />
          {/* Torn note behind text zone */}
          <TornNote x={310} y={1020} w={440} h={360} rotation={2} frame={fl} delay={1} />
        </div>

        {/* Z2 — AI hero image top-center (cells/metabolism) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 230, top: 160 }}>
            <AnimatedImage
              src="generated/metabolism-cells.png"
              delay={2}
              width={620} height={620}
              entrance="arc-entrance"
              springConfig={SPRINGS.snappy}
              float={true} seed="met9"
              shadow={true}
              style={{ opacity: 0.88 }}
            />
          </div>
        </div>

        {/* Z3 — text BOTTOM LEFT (anchored) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Connector — "l'organe le plus" small italic, 30px above accent */}
          <div style={{ position: "absolute", left: 200, top: 916 }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: MUTED, fontStyle: "italic",
              opacity: interpolate(fl, [8, 16], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              }),
              transform: `translateY(${interpolate(
                sp(fl, 8, FPS, SPRINGS.gentle),
                [0, 1], [16, 0]
              )}px)`,
            }}>
              l&apos;organe le plus
            </div>
          </div>

          {/* GOURMAND — SplitReveal horizontal (different entrance from previous scenes) */}
          <div style={{ position: "absolute", left: 80, top: 958 }}>
            <ChromaticAberration intensity={fl > 12 && fl < 30 ? 0.4 : 0}>
              <SplitReveal
                text="GOURMAND"
                delay={START + 12}
                fontSize={96}
                fontWeight={900}
                fontFamily={inter}
                color={ACCENT}
                axis="horizontal"
                distance={35}
                springConfig={SPRINGS.elastic}
                style={{
                  letterSpacing: "-0.03em",
                  textShadow: `0 0 60px ${ACCENT}40, 0 0 120px ${ACCENT}20`,
                }}
              />
            </ChromaticAberration>
          </div>

          {/* Lower filler y=1300 — brain icon + label */}
          <div style={{
            position: "absolute", left: 180, top: 1280,
            display: "flex", alignItems: "center", gap: 20,
            opacity: interpolate(fl, [24, 34], [0, 0.85], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <IconBrain
              delay={START + 22}
              size={140}
              color={ACCENT}
              breathe={true}
            />
            <div>
              <div style={{
                fontFamily: inter, fontWeight: 300, fontSize: 16,
                color: MUTED, fontStyle: "italic", lineHeight: 1.5,
              }}>
                cerveau humain
              </div>
              <div style={{
                fontFamily: inter, fontWeight: 400, fontSize: 22,
                color: PRIMARY, lineHeight: 1.4,
              }}>
                ~20W constant
              </div>
            </div>
          </div>

          {/* Progress line at y=1480 */}
          <div style={{
            position: "absolute", left: 180, top: 1470,
            opacity: interpolate(fl, [30, 40], [0, 0.45], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              width: interpolate(fl, [30, 47], [0, 720], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 2, backgroundColor: GRID_DOT,
            }} />
          </div>

          {/* Oversized G at bottom */}
          <div style={{
            position: "absolute", left: 600, top: 1380,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>G</div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={4} c="rgba(212,56,44,0.1)" sd="bk9s3" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═════════════════════════════════════════════════════════════════════════════
export const DeskGridIter9: React.FC = () => {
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
    </AbsoluteFill>
  );
};
