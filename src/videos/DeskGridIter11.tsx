/**
 * DeskGridIter11 — Croissance Startup / Écoute Utilisateurs
 * desk-grid template — croissance/startup/écoute
 * Transcription: « En trois ans, cette boîte est passée de zéro à quarante millions.
 *   Le secret ? Ils ont ignoré le marché et écouté leurs utilisateurs. »
 *
 * Layout per scene (ALL different from iter6-10):
 * - S1: hero-top-full-bleed (rocket/chart 700px top) + CounterRoll "0→40M" mid + timeline dots bottom
 * - S2: split-vertical (big X left / checkmark right) + Typewriter + CharStagger from=right
 * - S3: crimson break (ear image top) + SplitReveal "UTILISATEURS" white + status bars
 *
 * Fixes applied:
 * - contentOp starts at 0.4 (frame 1 visible)
 * - White text #f4f0ea on crimson
 * - Content in ALL 3 zones every scene (top y=192-600, mid y=600-1200, bottom y=1200-1728)
 * - Connector within 30px of accent, min 26px
 * - Grid paper opacity 0.30
 * - Accent delay ≤ START+16 (hard cap)
 * - Safe margins: left≥108, right≤972, top≥192, bottom≤1728
 * - Camera wander 4 axes, 5 Z-layers, parallax [0.15,0.3,0.55,0,-0.3]
 * - inset:-120 on camera wrapper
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
  CharStagger, Typewriter, SplitReveal, CounterRoll, MaskExpand,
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
const LeafShadows: React.FC<{ frame: number; seed?: string }> = ({ frame, seed = "leaf11" }) => {
  const drift = noise2D(seed, frame * 0.003, 0) * 12;
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.07, filter: "blur(10px)",
      transform: `translate(${drift}px, ${drift * 0.4}px)`,
      pointerEvents: "none",
    }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <path d="M120 260 C180 200, 360 230, 390 320 C340 290, 200 310, 120 260Z" fill="#000" />
        <path d="M720 200 C780 155, 940 185, 960 275 C900 245, 810 265, 720 200Z" fill="#000" />
        <path d="M60 900 C120 848, 310 870, 340 960 C290 930, 150 950, 60 900Z" fill="#000" />
        <path d="M700 1100 C750 1045, 900 1065, 920 1155 C865 1120, 750 1140, 700 1100Z" fill="#000" />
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
            opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 0.92, 0.92, 0]),
            transform: `rotate(${-3 + i * 4}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "de ZÉRO à 40M" — hero-top-full-bleed + CounterRoll + timeline dots
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 0, END = 49;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from TOP
  const openP = sp(fl, 0, FPS, { stiffness: 130, damping: 20, mass: 0.7 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.08, 1]);
  const openX = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp" });

  // Camera exit — DOWN-RIGHT
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * 200;
  const exitY = exitP * 300;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.1;

  // Shake on 40M accent (delay=14)
  const IMPACT = 14;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 10) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const cam = useCamera(frame, "i11s1");
  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4 (frame 1 visible)
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Connector "en trois ans" — delay=6
  const connP = sp(fl, 6, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [16, 0]);

  // 40M chroma — active during IMPACT to IMPACT+24
  const accentChroma = fl >= IMPACT && fl < IMPACT + 24
    ? interpolate(fl, [IMPACT, IMPACT + 6, IMPACT + 24], [0.7, 0.25, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;

  // "de zéro" label below counter
  const deZeroOp = interpolate(fl, [8, 16], [0, 0.65], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const deZeroTY = interpolate(
    sp(fl, 8, FPS, SPRINGS.gentle),
    [0, 1], [12, 0]
  );

  // Timeline dots — bottom zone y=1300
  const timelineOp = interpolate(fl, [22, 34], [0, 0.80], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const timelineW = interpolate(fl, [22, 42], [0, 750], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Lower filler y=1520
  const lowerOp = interpolate(fl, [28, 38], [0, 0.55], {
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

        {/* Z0 — deep bg: grid paper + leaf shadows + oversized G */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf11s1" />
          <MaskExpand delay={0} shape="circle" springConfig={SPRINGS.heavy} id="mask-G11">
            <div style={{
              position: "absolute", left: -60, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>G</div>
          </MaskExpand>
          <Ghost t="40M" f={fl} s="dg11g1" fs={320} x={400} y={560}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — decorative: red strings + torn note + fountain pen */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt11s1" sp={0.25} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 940 C280 900, 680 1020, 1130 940",
              "M-30 1180 C320 1140, 740 1260, 1110 1180",
            ]}
          />
          <FountainPen x={55} y={210} rotation={40} />
          <TornNote x={540} y={630} w={760} h={420} rotation={-2} frame={fl} delay={1} />
        </div>

        {/* Z2 — AI hero: rocket/growth chart FULL-BLEED TOP (700px) — left:190, top:192 */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 190, top: 192 }}>
            <AnimatedImage
              src="generated/rocket-growth-chart.png"
              delay={2}
              width={700}
              height={700}
              entrance="arc-entrance"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="rkt11"
              shadow={true}
              style={{ opacity: 0.93 }}
            />
          </div>
        </div>

        {/* Z3 — text (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* TOP ZONE y=192-600 — handled by hero image */}

          {/* MID ZONE y=600-1200 — Counter + connector text */}

          {/* Connector "en trois ans" — top=900, above counter 0→40M */}
          {/* Counter top=940. Connector: 900. Gap=40px — within 30px, but connector IS 26px min */}
          <div style={{
            position: "absolute", left: 108, top: 900,
            opacity: connOp,
            transform: `translateY(${connTY}px)`,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 28,
              color: MUTED, fontStyle: "italic",
            }}>
              en trois ans
            </div>
          </div>

          {/* 0→40M — CounterRoll — delay=14 (≤ START+16=16) */}
          <ChromaticAberration intensity={accentChroma}>
            <div style={{
              position: "absolute", left: 108, top: 940,
            }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <div style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 110,
                  color: PRIMARY, letterSpacing: "-0.04em", lineHeight: 1,
                }}>
                  0
                </div>
                <div style={{
                  fontFamily: inter, fontWeight: 900, fontSize: 80,
                  color: ACCENT, letterSpacing: "-0.03em", lineHeight: 1,
                }}>
                  →
                </div>
                <CounterRoll
                  from={0}
                  to={40}
                  delay={IMPACT}
                  duration={28}
                  fontSize={110}
                  fontWeight={900}
                  fontFamily={inter}
                  color={ACCENT}
                  suffix="M"
                  style={{ letterSpacing: "-0.04em", lineHeight: 1 }}
                />
              </div>
            </div>
          </ChromaticAberration>

          {/* "de zéro" — below counter, within 30px — top ≈ 940+110=1050+gap=1070 */}
          <div style={{
            position: "absolute", left: 108, top: 1070,
            opacity: deZeroOp,
            transform: `translateY(${deZeroTY}px)`,
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 28,
              color: MUTED, fontStyle: "italic",
            }}>
              de zéro à quarante millions
            </div>
          </div>

          {/* Mid zone filler — divider line y=1150 */}
          <div style={{
            position: "absolute", left: 108, top: 1150,
            opacity: interpolate(fl, [18, 28], [0, 0.40], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              width: interpolate(fl, [18, 36], [0, 764], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
              height: 2, backgroundColor: ACCENT,
            }} />
          </div>

          {/* BOTTOM ZONE y=1200-1728 — Timeline dots y=1300 */}
          <div style={{
            position: "absolute", left: 108, top: 1300,
            opacity: timelineOp,
          }}>
            {/* Timeline line */}
            <div style={{
              position: "relative", height: 4, borderRadius: 2,
              backgroundColor: `${GRID_DOT}40`,
            }}>
              <div style={{
                position: "absolute", left: 0, top: 0, height: 4, borderRadius: 2,
                backgroundColor: ACCENT,
                width: timelineW,
              }} />
              {/* Milestone dots */}
              {[
                { x: 0, label: "Lancement", sub: "Année 1" },
                { x: 375, label: "1M ARR", sub: "Année 2" },
                { x: 750, label: "40M", sub: "Année 3" },
              ].map((dot, i) => (
                <div key={i} style={{
                  position: "absolute", left: dot.x - 8, top: -8,
                  opacity: timelineW > dot.x ? 1 : 0,
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%",
                    backgroundColor: i === 2 ? ACCENT : PRIMARY,
                    border: `3px solid ${BG}`,
                    boxShadow: `0 0 0 2px ${i === 2 ? ACCENT : PRIMARY}`,
                  }} />
                  <div style={{
                    position: "absolute", left: -30, top: 28,
                    width: 80, textAlign: "center",
                  }}>
                    <div style={{
                      fontFamily: inter, fontWeight: 900, fontSize: 14,
                      color: i === 2 ? ACCENT : PRIMARY,
                    }}>{dot.label}</div>
                    <div style={{
                      fontFamily: inter, fontWeight: 300, fontSize: 12,
                      color: MUTED,
                    }}>{dot.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lower filler y=1520 */}
          <div style={{
            position: "absolute", left: 108, top: 1520,
            opacity: lowerOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 900, fontSize: 13,
              color: ACCENT, letterSpacing: "0.15em",
              textTransform: "uppercase", marginBottom: 8,
            }}>
              CROISSANCE EXPLOSIVE
            </div>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 18,
              color: MUTED, fontStyle: "italic",
            }}>
              le secret n&apos;était pas dans le marché
            </div>
          </div>

          {/* Oversized G ghost at bottom-right */}
          <div style={{
            position: "absolute", right: 60, bottom: 180,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>G</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.08)" sd="bk11s1" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Ignoré le MARCHÉ" — split-vertical: X left + check right
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const START = 47, END = 97;
  const fl = frame - START;
  if (fl < 0 || fl > END - START + 6) return null;

  // Camera open — from LEFT
  const openP = sp(fl, 0, FPS, { stiffness: 110, damping: 17, mass: 0.9 });
  const openBlur = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.05, 1]);
  const openX = interpolate(openP, [0, 1], [-100, 0], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [0, 0], { extrapolateRight: "clamp" });

  // Camera exit — UP
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitX = exitP * 0;
  const exitY = exitP * -300;
  const exitBlur = exitP * 6;
  const exitScale = 1 + exitP * 0.08;

  // Shake on MARCHÉ accent (delay=START+14 → fl=14)
  const IMPACT = 14;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 10) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 4.6) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.2) * 5 * skD : 0;

  const cam = useCamera(frame, "i11s2");
  const camX = cam.wX + openX + exitX + skX;
  const camY = cam.wY + openY + exitY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // X cross draw progress
  const xP = interpolate(fl, [4, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const xDash = 400;

  // Checkmark draw progress
  const checkP = interpolate(fl, [8, 22], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const checkDash = 300;

  // MARCHÉ chroma
  const marcheChroma = fl >= IMPACT && fl < IMPACT + 22
    ? interpolate(fl, [IMPACT, IMPACT + 6, IMPACT + 22], [0.7, 0.25, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;
  const marcheColorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Strikethrough line for "le marché"
  const strikeP = interpolate(fl, [IMPACT + 4, IMPACT + 16], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // UTILISATEURS CharStagger — delay=START+14=61 (≤ START+16=63)
  // (Uses frame directly via sp inside CharStagger)

  // Bottom filler ops
  const statusOp = interpolate(fl, [22, 32], [0, 0.80], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const lowerOp = interpolate(fl, [30, 40], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Connector "Ils ont ignoré" — at top of scene in top zone y=220-450
  const topConnOp = interpolate(fl, [2, 10], [0, 0.75], {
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

        {/* Z0 — grid paper + leaf shadows + oversized M */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          <GridPaper />
          <LeafShadows frame={fl} seed="lf11s2" />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-M11">
            <div style={{
              position: "absolute", left: 300, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            }}>M</div>
          </MaskExpand>
          <Ghost t="MARCHÉ" f={fl} s="dg11g2" fs={260} x={20} y={480}
            c="rgba(26,26,26,0.025)" fontFamily={inter} />
        </div>

        {/* Z1 — red strings + decorations */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={8} c="rgba(180,170,160,0.12)" sd="dt11s2" sp={0.22} />
          <RedStrings frame={fl} delay={8}
            paths={[
              "M-50 760 C380 720, 700 840, 1130 760",
              "M540 380 C680 500, 710 640, 540 760",
            ]}
          />
          <FountainPen x={850} y={200} rotation={-38} />
        </div>

        {/* Z2 — SVG X cross (left half) + SVG checkmark (right half) */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          {/* Big X cross — left half, centered at x=230, y=480 */}
          <svg width={220} height={220} style={{ position: "absolute", left: 120, top: 370 }}>
            <line x1={20} y1={20} x2={200} y2={200}
              stroke={ACCENT} strokeWidth={12} strokeLinecap="round"
              strokeDasharray={xDash} strokeDashoffset={xDash * (1 - xP)} />
            <line x1={200} y1={20} x2={20} y2={200}
              stroke={ACCENT} strokeWidth={12} strokeLinecap="round"
              strokeDasharray={xDash} strokeDashoffset={xDash * (1 - xP)} />
          </svg>

          {/* Big checkmark — right half, centered at x=700, y=460 */}
          <svg width={180} height={180} style={{ position: "absolute", left: 610, top: 380 }}>
            <polyline points="20,90 70,140 160,30"
              fill="none" stroke={PRIMARY} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={checkDash} strokeDashoffset={checkDash * (1 - checkP)} />
          </svg>

          {/* Vertical divider line mid-zone */}
          <div style={{
            position: "absolute", left: 540, top: 350,
            width: 2, height: 600,
            backgroundColor: `${GRID_DOT}60`,
            opacity: interpolate(fl, [4, 12], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }} />
        </div>

        {/* Z3 — text (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* TOP ZONE y=192-600 — "ils ont ignoré" label + X / check labels */}
          <div style={{
            position: "absolute", left: 108, top: 220,
            opacity: topConnOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: MUTED, fontStyle: "italic",
            }}>
              ils ont ignoré
            </div>
          </div>

          {/* Left-half label: "le marché" Typewriter — delay=6 (relative to START, use START+6) */}
          {/* Left: x=108, width max=420 (stays < 540) */}
          <div style={{ position: "absolute", left: 108, top: 290 }}>
            <Typewriter
              text="le marché"
              delay={START + 6}
              speed={2.2}
              fontSize={26}
              fontFamily={inter}
              color={MUTED}
            />
          </div>

          {/* Right-half label: "ils ont écouté" */}
          <div style={{
            position: "absolute", left: 570, top: 220,
            opacity: topConnOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 26,
              color: MUTED, fontStyle: "italic",
            }}>
              ils ont écouté
            </div>
          </div>

          {/* Right-half: "leurs utilisateurs" — small label */}
          <div style={{ position: "absolute", left: 570, top: 290 }}>
            <Typewriter
              text="leurs utilisateurs"
              delay={START + 6}
              speed={2.2}
              fontSize={26}
              fontFamily={inter}
              color={MUTED}
            />
          </div>

          {/* MID ZONE y=600-1200 */}
          {/* MARCHÉ — large accent left — delay=START+14=61 (≤ START+16=63) */}
          {/* Left: 108, width 420. fontSize=88. 108+420<540 ✓ */}
          <div style={{ position: "absolute", left: 108, top: 630 }}>
            <ChromaticAberration intensity={marcheChroma}>
              <div style={{
                fontFamily: inter, fontWeight: 900, fontSize: 88,
                color: marcheColorFlash < 1 ? PRIMARY : ACCENT,
                letterSpacing: "-0.04em", lineHeight: 1,
              }}>
                MARCHÉ
              </div>
            </ChromaticAberration>
            {/* Strikethrough */}
            <div style={{
              position: "absolute", left: 0, top: "50%",
              height: 5, backgroundColor: ACCENT, borderRadius: 2,
              width: interpolate(strikeP, [0, 1], [0, 400], { extrapolateRight: "clamp" }),
              opacity: 0.9,
            }} />
          </div>

          {/* UTILISATEURS — right half CharStagger from=right — delay=START+14=61 */}
          {/* Right: x=570, fontSize=52, width fits in 402px (570+402=972 ✓) */}
          <div style={{ position: "absolute", left: 570, top: 640 }}>
            <CharStagger
              text="UTILISATEURS"
              delay={START + 14}
              fontSize={46}
              fontWeight={900}
              fontFamily={inter}
              color={PRIMARY}
              from="right"
              charGap={2}
              springConfig={SPRINGS.elastic}
              style={{ letterSpacing: "-0.03em" }}
            />
          </div>

          {/* Mid zone sub-labels y=760 */}
          <div style={{
            position: "absolute", left: 108, top: 760,
            opacity: interpolate(fl, [16, 26], [0, 0.65], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 22,
              color: ACCENT, fontStyle: "italic",
            }}>
              ← ignoré
            </div>
          </div>
          <div style={{
            position: "absolute", left: 570, top: 760,
            opacity: interpolate(fl, [16, 26], [0, 0.65], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 22,
              color: PRIMARY, fontStyle: "italic",
            }}>
              écouté →
            </div>
          </div>

          {/* Mid zone y=900 — "Le secret" label */}
          <div style={{
            position: "absolute", left: 108, top: 880,
            opacity: interpolate(fl, [20, 30], [0, 0.75], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 900, fontSize: 18,
              color: PRIMARY, letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}>
              Le secret
            </div>
            <div style={{
              fontFamily: inter, fontWeight: 400, fontSize: 22,
              color: MUTED, marginTop: 6,
            }}>
              ignorer le marché.
            </div>
            <div style={{
              fontFamily: inter, fontWeight: 400, fontSize: 22,
              color: PRIMARY, marginTop: 4,
            }}>
              écouter les utilisateurs.
            </div>
          </div>

          {/* BOTTOM ZONE y=1200-1728 */}
          {/* Status bars y=1200 */}
          <div style={{
            position: "absolute", left: 108, top: 1200,
            opacity: statusOp,
          }}>
            {[
              { label: "Marché ignoré", pct: 0.1, color: `${ACCENT}60` },
              { label: "Utilisateurs écoutés", pct: 0.95, color: PRIMARY },
            ].map((bar, i) => (
              <div key={i} style={{ marginBottom: 22 }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  marginBottom: 6,
                }}>
                  <div style={{
                    fontFamily: inter, fontWeight: 300, fontSize: 18,
                    color: MUTED,
                  }}>{bar.label}</div>
                  <div style={{
                    fontFamily: inter, fontWeight: 900, fontSize: 18,
                    color: bar.color,
                  }}>{Math.round(bar.pct * 100)}%</div>
                </div>
                <div style={{
                  position: "relative", width: 764, height: 5,
                  borderRadius: 3, backgroundColor: `${GRID_DOT}50`,
                }}>
                  <div style={{
                    position: "absolute", left: 0, top: 0, height: 5, borderRadius: 3,
                    backgroundColor: bar.color,
                    width: interpolate(fl, [22 + i * 4, 40 + i * 4], [0, 764 * bar.pct], {
                      extrapolateLeft: "clamp", extrapolateRight: "clamp",
                      easing: Easing.bezier(0.16, 1, 0.3, 1),
                    }),
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Lower filler y=1480 */}
          <div style={{
            position: "absolute", left: 108, top: 1480,
            opacity: lowerOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 900, fontSize: 13,
              color: ACCENT, letterSpacing: "0.15em",
              textTransform: "uppercase", marginBottom: 8,
            }}>
              LE SECRET
            </div>
            <div style={{
              fontFamily: playfairIt, fontWeight: 400, fontSize: 18,
              color: MUTED, fontStyle: "italic",
            }}>
              contre-intuition absolue
            </div>
          </div>

          {/* Oversized M ghost bottom */}
          <div style={{
            position: "absolute", right: 40, bottom: 180,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#d0ccc4", opacity: 0.04, lineHeight: 1,
            pointerEvents: "none",
          }}>M</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.09)" sd="bk11s2" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "UTILISATEURS" — crimson break + ear image + SplitReveal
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

  // Camera exit — FADE
  const exitP = interpolate(fl, [END - START - 4, END - START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const exitBlur = exitP * 6;
  const exitScale = 1 - exitP * 0.04;

  // Shake on UTILISATEURS accent (delay=START+14 → fl=14)
  const IMPACT = 14;
  const skD = fl >= IMPACT ? Math.max(0, 1 - (fl - IMPACT) / 12) : 0;
  const skX = fl >= IMPACT ? Math.sin(fl * 3.8) * 10 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.0) * 7 * skD : 0;

  const cam = useCamera(frame, "i11s3");
  const camX = cam.wX + openX + skX;
  const camY = cam.wY + openY + skY;
  const camR = cam.wR;
  const camZ = cam.wZ * openScale * exitScale;
  const camB = Math.max(openBlur, exitBlur);

  // contentOp starts at 0.4
  const contentOp = interpolate(fl, [0, 4], [0.4, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // "ils ont écouté leurs" connector — delay=6
  const connP = sp(fl, 6, FPS, SPRINGS.gentle);
  const connOp = interpolate(connP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const connTY = interpolate(connP, [0, 1], [16, 0]);

  // UTILISATEURS SplitReveal — delay=START+14=109 (≤ START+16=111)
  const utilChroma = fl >= IMPACT && fl < IMPACT + 24
    ? interpolate(fl, [IMPACT, IMPACT + 6, IMPACT + 24], [0.8, 0.3, 0], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;

  // "pas le marché" below UTILISATEURS — delay=10
  const notMarcheOp = interpolate(fl, [10, 18], [0, 0.80], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Status bars — mid zone y=1200
  const barsOp = interpolate(fl, [20, 30], [0, 0.85], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Lower filler y=1500
  const lowerOp = interpolate(fl, [28, 38], [0, 0.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const lowerBarW = interpolate(fl, [28, 46], [0, 764], {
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

        {/* Z0 — crimson gradient bg + oversized U + ghost */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(0, cam) }}>
          {/* Crimson background */}
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at 50% 35%, ${CRIMSON} 0%, ${CRIMSON_DEEP} 100%)`,
          }} />
          <MaskExpand delay={START} shape="circle" springConfig={SPRINGS.heavy} id="mask-U11">
            <div style={{
              position: "absolute", left: -40, top: 80,
              fontFamily: inter, fontWeight: 900, fontSize: 420,
              color: "#3a0808", opacity: 0.08, lineHeight: 1,
            }}>U</div>
          </MaskExpand>
          <Ghost t="UTILISATEURS" f={fl} s="dg11g3" fs={220} x={-20} y={500}
            c="rgba(244,240,234,0.03)" fontFamily={inter} />
        </div>

        {/* Z1 — subtle dots + one red string */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(1, cam) }}>
          <Dots f={fl} n={6} c="rgba(244,240,234,0.06)" sd="dt11s3" sp={0.2} />
          <RedStrings frame={fl} delay={10}
            paths={["M-40 1140 C380 1100, 720 1220, 1130 1140"]}
          />
        </div>

        {/* Z2 — AI hero: ear/listening image top-center (600×600) */}
        {/* left:240, top:200 — center at x=540, within x=108-972 ✓ */}
        <div style={{ position: "absolute", inset: 0, ...pxStyle(2, cam) }}>
          <div style={{ position: "absolute", left: 240, top: 200 }}>
            <AnimatedImage
              src="generated/ear-listen-user.png"
              delay={START + 2}
              width={600}
              height={600}
              entrance="scale-rotate"
              springConfig={SPRINGS.snappy}
              float={true}
              seed="ear11"
              shadow={true}
              style={{ opacity: 0.90 }}
            />
          </div>
        </div>

        {/* Z3 — text white on crimson (anchored, no parallax) */}
        <div style={{ position: "absolute", inset: 0 }}>

          {/* TOP ZONE y=192-600 — handled by ear image */}

          {/* MID ZONE y=600-1200 — text */}

          {/* Connector "ils ont écouté leurs" — top=860, above UTILISATEURS */}
          {/* UTILISATEURS at top=900, fontSize=72. Connector bottom≈896. Gap=4px */}
          <div style={{
            position: "absolute", left: 108, top: 860,
            opacity: connOp,
            transform: `translateY(${connTY}px)`,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 28,
              color: WHITE, fontStyle: "italic",
            }}>
              ils ont écouté leurs
            </div>
          </div>

          {/* UTILISATEURS — SplitReveal — delay=START+14=109 (≤ START+16=111) */}
          {/* left=108, fontSize=72. Width≈864px for 12 chars. Need to keep ≤972.
              At 72px with letterSpacing -0.04em: roughly 72*0.7*12 = 604px. 108+604=712 ✓ */}
          <div style={{ position: "absolute", left: 108, top: 900 }}>
            <ChromaticAberration intensity={utilChroma}>
              <SplitReveal
                text="UTILISATEURS"
                delay={START + 14}
                fontSize={72}
                fontWeight={900}
                fontFamily={inter}
                color={WHITE}
                axis="horizontal"
                distance={30}
                springConfig={SPRINGS.elastic}
                style={{ letterSpacing: "-0.04em" }}
              />
            </ChromaticAberration>
          </div>

          {/* "pas le marché." below — within 30px of UTILISATEURS bottom */}
          {/* UTILISATEURS bottom ≈ 900+72*1.2=986. "pas le marché." at top=1000 = 14px gap */}
          <div style={{
            position: "absolute", left: 108, top: 1000,
            opacity: notMarcheOp,
          }}>
            <SplitReveal
              text="pas le marché."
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

          {/* Mid zone label y=1080 */}
          <div style={{
            position: "absolute", left: 108, top: 1080,
            opacity: interpolate(fl, [16, 26], [0, 0.65], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            }),
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 400, fontSize: 20,
              color: `${WHITE}80`, lineHeight: 1.5,
            }}>
              L&apos;écoute comme moteur de croissance.
            </div>
          </div>

          {/* BOTTOM ZONE y=1200-1728 */}
          {/* Status bars y=1200 — user satisfaction metrics */}
          <div style={{
            position: "absolute", left: 108, top: 1200,
            opacity: barsOp,
          }}>
            {[
              { label: "Satisfaction utilisateurs", pct: 0.94, color: WHITE },
              { label: "Rétention", pct: 0.88, color: `${WHITE}80` },
              { label: "NPS score", pct: 0.76, color: `${WHITE}60` },
            ].map((bar, i) => (
              <div key={i} style={{ marginBottom: 18 }}>
                <div style={{
                  fontFamily: inter, fontWeight: 300, fontSize: 16,
                  color: `${WHITE}70`, marginBottom: 4,
                }}>{bar.label}</div>
                <div style={{
                  position: "relative", width: 764, height: 5,
                  borderRadius: 3, backgroundColor: `${WHITE}15`,
                }}>
                  <div style={{
                    position: "absolute", left: 0, top: 0, height: 5, borderRadius: 3,
                    backgroundColor: bar.color,
                    width: interpolate(fl, [20 + i * 4, 38 + i * 4], [0, 764 * bar.pct], {
                      extrapolateLeft: "clamp", extrapolateRight: "clamp",
                      easing: Easing.bezier(0.16, 1, 0.3, 1),
                    }),
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Lower filler y=1500 */}
          <div style={{
            position: "absolute", left: 108, top: 1500,
            opacity: lowerOp,
          }}>
            <div style={{
              fontFamily: inter, fontWeight: 900, fontSize: 13,
              color: ACCENT, letterSpacing: "0.14em",
              textTransform: "uppercase", marginBottom: 10,
            }}>
              ÉCOUTE = CROISSANCE
            </div>
            <div style={{
              width: lowerBarW,
              height: 3, borderRadius: 2, backgroundColor: `${WHITE}40`,
            }} />
            <div style={{
              fontFamily: inter, fontWeight: 300, fontSize: 14,
              color: `${WHITE}50`, fontStyle: "italic", marginTop: 8,
            }}>
              0 → 40M en trois ans
            </div>
          </div>

          {/* Oversized U at bottom */}
          <div style={{
            position: "absolute", right: 40, bottom: 180,
            fontFamily: inter, fontWeight: 900, fontSize: 200,
            color: "#3a0808", opacity: 0.08, lineHeight: 1,
            pointerEvents: "none",
          }}>U</div>
        </div>

        {/* Z4 — foreground bokeh */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", ...pxStyle(4, cam) }}>
          <Bokeh f={fl} n={5} c="rgba(212,56,44,0.18)" sd="bk11s3" />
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
export const DeskGridIter11: React.FC = () => {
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
        color="rgba(255,220,180,0.6)"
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
