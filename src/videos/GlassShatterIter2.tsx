/**
 * GlassShatterIter2 — "Nuance Fondamentale" (glass-shatter template)
 * Transcription: L'inflation n'est pas la hausse des prix. C'est la baisse
 * de la valeur de ta monnaie. Nuance fondamentale.
 *
 * Visual subject: eroding currency, falling coins, tilting balance
 * ITER1 FIXES: hero images 500px+, lower-third fill, center transformOrigin,
 *              proper triangle clipPath, mixBlendMode multiply
 * Layout: S1=hero-bottom-large, S2=beam+hero-right, S3=triangle+hero-left,
 *         S4=circle+shatter, S5=clean
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import { CharStagger, SplitReveal, Typewriter, TextScramble, sp, SPRINGS } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

// ─── FONTS ──────────────────────────────────────────────────────────────────
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE (glass-shatter) ────────────────────────────────────────────────
const BG_CENTER = "#eae7e2";
const BG_EDGE = "#b0ada8";
const PRIMARY = "#1a1a1a";
const ACCENT = "#1B8C4E";
const PINK = "#F2A0B7";
const WHITE = "#ffffff";
const SUBTLE = "#888888";
const SUBTLE_MID = "#555555";

const FPS = 24;

// ─── SCENE BOUNDARIES ──────────────────────────────────────────────────────
const S1_START = 0;
const S1_END = 36;
const S2_START = 32;
const S2_END = 60;
const S3_START = 56;
const S3_END = 80;
const S4_START = 76;
const S4_END = 124;
const S5_START = 116;
const S5_END = 144;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const cam = (fl: number, s: string) => ({
  wX: noise2D(`c${s}x`, fl * 0.012, 0) * 10,
  wY: noise2D(`c${s}y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`c${s}r`, fl * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

// ─── REGISTRATION MARKS ─────────────────────────────────────────────────────
const RegMarks: React.FC = () => (
  <>
    {[[40, 40, "tl"], [1030, 40, "tr"], [40, 1870, "bl"]].map(([x, y, k]) => (
      <div key={k as string} style={{ position: "absolute", left: x as number, top: y as number }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.3 }} />
        <div style={{ width: 1, height: 30, backgroundColor: PRIMARY, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} />
      </div>
    ))}
  </>
);

// ─── BODY FILLER ────────────────────────────────────────────────────────────
const Filler: React.FC<{ x: number; y: number; w: number; op: number; c?: string }> = ({
  x, y, w, op, c = SUBTLE_MID,
}) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w,
    fontFamily: playfair, fontSize: 16, fontStyle: "italic",
    color: c, opacity: op, lineHeight: 1.5,
  }}>
    L'inflation silencieuse grignote le pouvoir d'achat. Ce que tu achetes aujourd'hui coutera plus demain,
    non pas parce que les objets changent, mais parce que la monnaie qui les mesure se dilue.
  </div>
);

// ─── PENDULUM LINES ─────────────────────────────────────────────────────────
const Pendulums: React.FC<{ fl: number; delay: number }> = ({ fl, delay }) => {
  const p = sp(fl, delay, FPS, { stiffness: 80, damping: 12, mass: 1 });
  const yOff = interpolate(p, [0, 1], [-100, 0]);
  const sw = Math.sin(fl * 0.04) * 3;
  return (
    <>
      <div style={{
        position: "absolute", left: "15%", top: 0, width: 1, height: 180 + yOff,
        backgroundColor: PRIMARY, opacity: 0.15, transform: `rotate(${sw}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.4 }} />
      </div>
      <div style={{
        position: "absolute", right: "15%", top: 0, width: 1, height: 150 + yOff,
        backgroundColor: PRIMARY, opacity: 0.12, transform: `rotate(${-sw * 0.7}deg)`, transformOrigin: "top center",
      }}>
        <div style={{ position: "absolute", bottom: -5, left: -4, width: 9, height: 9, borderRadius: "50%", backgroundColor: PRIMARY, opacity: 0.35 }} />
      </div>
    </>
  );
};

// ─── MAGNIFYING GLASS ───────────────────────────────────────────────────────
const Mag: React.FC<{ x: number; y: number; sz: number; frame: number; d: number }> = ({
  x, y, sz, frame, d,
}) => {
  if (frame >= S5_START) return null;
  const p = sp(frame, d, FPS, SPRINGS.gentle);
  const a = frame * 0.5;
  const oX = Math.cos(a * Math.PI / 180) * 10;
  const oY = Math.sin(a * Math.PI / 180) * 10;
  return (
    <div style={{ position: "absolute", left: x + oX, top: y + oY, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
      <svg width={sz} height={sz} viewBox="0 0 100 100">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" />
        <circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" />
        <line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" />
        <path d="M25 28 C28 22, 35 20, 38 22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// ─── SHATTER FRAGMENTS ──────────────────────────────────────────────────────
const Shatter: React.FC<{
  frame: number; trigger: number; cx: number; cy: number; r: number; n?: number;
}> = ({ frame, trigger, cx, cy, r, n = 55 }) => {
  if (frame >= S5_START) return null;
  const el = frame - trigger;
  if (el < 0) return null;
  const CLEAN = S5_START - 6;

  if (el < 3) {
    const cp = el / 3;
    return (
      <svg style={{ position: "absolute", left: cx - r, top: cy - r }} width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`}>
        {Array.from({ length: 10 }, (_, i) => {
          const ang = (i / 10) * Math.PI * 2;
          return <line key={i} x1={r} y1={r} x2={r + Math.cos(ang) * r * cp} y2={r + Math.sin(ang) * r * cp} stroke={WHITE} strokeWidth={1.5} opacity={0.9} />;
        })}
      </svg>
    );
  }
  if (el < 35) {
    const t = (el - 3) / 32;
    return (
      <>
        {Array.from({ length: n }, (_, i) => {
          const ang = random(`s2a${i}`) * Math.PI * 2;
          const spd = 400 + random(`s2sp${i}`) * 800;
          const rs = (random(`s2r${i}`) - 0.5) * 720;
          const x = cx + Math.cos(ang) * spd * t;
          const y = cy + Math.sin(ang) * spd * t + 400 * t * t;
          const bOp = interpolate(t, [0, 0.7, 1], [1, 0.8, 0], { extrapolateRight: "clamp" });
          const fOp = frame >= CLEAN ? Math.max(0, bOp * (1 - (frame - CLEAN) / 6)) : bOp;
          const w = 15 + random(`s2w${i}`) * 35;
          const h = 12 + random(`s2h${i}`) * 25;
          return (
            <div key={i} style={{
              position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h,
              backgroundColor: random(`s2c${i}`) > 0.35 ? ACCENT : (random(`s2c2${i}`) > 0.5 ? PRIMARY : PINK),
              transform: `rotate(${rs * t}deg)`, opacity: fOp,
              clipPath: `polygon(${random(`p1${i}`) * 30}% 0%, 100% ${random(`p2${i}`) * 40}%, ${60 + random(`p3${i}`) * 40}% 100%, 0% ${60 + random(`p4${i}`) * 40}%)`,
            }} />
          );
        })}
      </>
    );
  }
  return null;
};

// ─── SWOOSH ─────────────────────────────────────────────────────────────────
const Swoosh: React.FC<{ x: number; y: number; w: number; fl: number; d: number }> = ({
  x, y, w, fl, d,
}) => {
  const p = interpolate(fl, [d, d + 10], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={w} height={20} viewBox={`0 0 ${w} 20`}>
      <path d={`M0 10 C${w * 0.2} 2, ${w * 0.5} 18, ${w} 8`} fill="none" stroke={PRIMARY} strokeWidth={2.5}
        strokeDasharray={w * 1.5} strokeDashoffset={w * 1.5 * (1 - p)} opacity={0.8} />
    </svg>
  );
};

// ─── GRID SVG (shared) ──────────────────────────────────────────────────────
const GridLines: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => (
      <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
    ))}
    {Array.from({ length: 22 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={PRIMARY} strokeWidth={0.5} opacity={0.04} />
    ))}
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "INFLATION" (hero-bottom-large + text-top — DIFFERENT from iter1)
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1_START;
  if (fl < 0 || frame > S1_END + 2) return null;

  const c = cam(fl, "1a");
  const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.1, 1]);
  const oX = interpolate(op, [0, 1], [50, 0]);
  const oY = interpolate(op, [0, 1], [-30, 0]);

  const eP = interpolate(fl, [S1_END - S1_START - 4, S1_END - S1_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const IMPACT = 4;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = c.wX + oX + eP * -350 + skX;
  const camY = c.wY + oY + eP * 200 + skY;
  const camZ = c.wZ * oScale * (1 + eP * 0.15);
  const camB = Math.max(oBlur, eP * 12);

  const cOp = interpolate(fl, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Green band at top
  const bandP = sp(fl, 0, FPS, { stiffness: 180, damping: 16, mass: 0.6 });

  // "INFLATION" accent — TextScramble (varied from iter1's CharStagger)
  const accentP = sp(fl, 2, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [4, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="$€£" f={fl} s="g1b" fs={400} x={-80} y={180} r={-4} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{ position: "absolute", left: 300, top: 800, width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT}12 0%, transparent 70%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <GridLines />
          <Pendulums fl={fl} delay={6} />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={18} c={PRIMARY} sp={0.3} sd="s1i" />

          {/* Green band at top — different position from iter1 */}
          <div style={{
            position: "absolute", left: 0, top: 200, width: 1080, height: 180,
            backgroundColor: ACCENT,
            clipPath: `inset(0 ${100 - bandP * 100}% 0 0)`,
          }} />

          {/* HERO: Eroding coins — LARGE 550px — positioned bottom-center (different from iter1) */}
          <div style={{
            position: "absolute", left: 540 - 275, top: 750,
            filter: "grayscale(100%) contrast(1.1)",
            mixBlendMode: "multiply" as const,
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter2-coins.png"
              width={550} height={700}
              entrance="parallax-rise"
              delay={S1_START + 1}
              exitFrame={S1_END - 2}
              seed="coin1"
              shadow
            />
          </div>

          {/* Body filler on the band */}
          <Filler x={100} y={230} w={380} op={0.5} c={WHITE} />
          {/* Lower-third filler (ITER1 FIX) */}
          <Filler x={600} y={1500} w={350} op={0.3} c={SUBTLE_MID} />
          {/* Decorative line lower-third */}
          <div style={{ position: "absolute", left: 100, top: 1450, width: 400, height: 1, backgroundColor: PRIMARY, opacity: 0.15 }} />

          <RegMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "INFLATION" accent — centered transformOrigin (ITER1 FIX) */}
          <div style={{ position: "absolute", top: 480, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{
                transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 110, fontWeight: 900,
                  color: cFlash < 1 ? WHITE : PRIMARY,
                  textShadow: cFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none",
                  letterSpacing: -2,
                }}>
                  INFLATION
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "pas la hausse" — small support text on band */}
          <div style={{ position: "absolute", top: 250, left: 550, opacity: interpolate(sp(fl, 6, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 700, color: PINK }}>
              pas la hausse
            </span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="bk1b" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "BAISSE" (diagonal beam + hero-right — large bill)
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2_START;
  if (fl < 0 || frame > S2_END + 2) return null;

  const c = cam(fl, "2c");
  const op = sp(fl, 0, FPS, { stiffness: 100, damping: 16, mass: 0.9 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.12, 1]);

  const eP = interpolate(fl, [S2_END - S2_START - 4, S2_END - S2_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const IMPACT = 6;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = c.wX + interpolate(op, [0, 1], [-60, 0]) + eP * 350 + skX;
  const camY = c.wY + interpolate(op, [0, 1], [40, 0]) + eP * -200 + skY;
  const camZ = c.wZ * oScale * (1 + eP * 0.15);
  const camB = Math.max(oBlur, eP * 12);

  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Diagonal beam
  const beamP = sp(fl, 0, FPS, { stiffness: 120, damping: 15, mass: 0.8 });

  // "BAISSE" SplitReveal (different from iter1's scale-explode)
  const baisseP = sp(fl, 4, FPS, SPRINGS.snappy);
  const baisseOp = interpolate(baisseP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "de la valeur"
  const valP = sp(fl, 10, FPS, SPRINGS.snappy);
  const valOp = interpolate(valP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="↓" f={fl} s="g2c" fs={500} x={700} y={400} r={5} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <GridLines />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={14} c={PRIMARY} sp={0.25} sd="s2i" />

          {/* Diagonal beam */}
          <div style={{
            position: "absolute", left: -50, top: 200, width: 500, height: 1200,
            backgroundColor: ACCENT, opacity: 0.8,
            transform: `rotate(-15deg) scale(${interpolate(beamP, [0, 1], [0, 1])})`,
            transformOrigin: "top left",
          }} />

          {/* HERO: Disintegrating bill — LARGE 500px — right side */}
          <div style={{
            position: "absolute", left: 500, top: 350,
            filter: "grayscale(100%) contrast(1.2)",
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter2-bill.png"
              width={520} height={420}
              entrance="scale-rotate"
              delay={S2_START + 2}
              exitFrame={S2_END - 2}
              seed="bill2"
              shadow
            />
          </div>

          {/* Lower-third filler (ITER1 FIX) */}
          <Filler x={100} y={1400} w={400} op={0.3} c={SUBTLE_MID} />
          <div style={{ position: "absolute", left: 550, top: 1350, width: 350, height: 1, backgroundColor: PRIMARY, opacity: 0.12 }} />

          <RegMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "BAISSE" — SplitReveal (different technique from iter1) */}
          <div style={{ position: "absolute", top: 500, left: 100, opacity: baisseOp }}>
            <SplitReveal
              text="BAISSE"
              delay={S2_START + 4}
              fontSize={100} fontWeight={900} fontFamily={inter}
              color={PINK} springConfig={SPRINGS.snappy}
            />
          </div>

          {/* "de la valeur" */}
          <div style={{ position: "absolute", top: 630, left: 120, opacity: valOp }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 700, color: WHITE }}>
              de la valeur
            </span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PINK} sd="bk2c" />
        </div>
      </div>

      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "MONNAIE" (speech triangle + hero-left-large — scale)
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3_START;
  if (fl < 0 || frame > S3_END + 2) return null;

  const c = cam(fl, "3d");
  const op = sp(fl, 0, FPS, { stiffness: 90, damping: 17, mass: 1.0 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.08, 1]);

  const eP = interpolate(fl, [S3_END - S3_START - 4, S3_END - S3_START], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const camX = c.wX + interpolate(op, [0, 1], [0, 0]) + eP * -300;
  const camY = c.wY + interpolate(op, [0, 1], [50, 0]) + eP * -250;
  const camZ = c.wZ * oScale * (1 + eP * 0.15);
  const camB = Math.max(oBlur, eP * 10);

  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Speech triangle — PROPER clipPath polygon (ITER1 FIX)
  const triP = sp(fl, 0, FPS, { stiffness: 140, damping: 14, mass: 0.7 });

  // "MONNAIE" — KineticLine variant (different from iter1)
  const monP = sp(fl, 3, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const monScale = interpolate(monP, [0, 1], [2.2, 1]);
  const monOp = interpolate(monP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const monBlur = interpolate(monP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const monChroma = interpolate(monP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const monFlash = interpolate(fl, [5, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="¥€$" f={fl} s="g3d" fs={380} x={-50} y={600} r={-3} fontFamily={inter} c="rgba(0,0,0,0.04)" />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <GridLines />
          <Pendulums fl={fl} delay={4} />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={16} c={PRIMARY} sp={0.3} sd="s3i" />

          {/* Speech triangle — proper polygon clipPath (ITER1 FIX) */}
          <div style={{
            position: "absolute", left: 350, top: 300, width: 700, height: 500,
            backgroundColor: ACCENT,
            clipPath: `polygon(0% 20%, 100% 0%, 100% 100%, 0% 80%)`,
            transform: `scaleX(${interpolate(triP, [0, 1], [0, 1])})`,
            transformOrigin: "left center",
          }} />

          {/* HERO: Tilting scale — LARGE 500px — left side */}
          <div style={{
            position: "absolute", left: 40, top: 350,
            filter: "grayscale(100%) contrast(1.1)",
            mixBlendMode: "multiply" as const,
          }}>
            <AnimatedImage
              src="generated/glass-shatter-iter2-scale.png"
              width={480} height={480}
              entrance="slide-up"
              delay={S3_START + 1}
              exitFrame={S3_END - 2}
              seed="sc3"
              shadow
            />
          </div>

          {/* Lower-third filler */}
          <Filler x={100} y={1350} w={380} op={0.35} c={SUBTLE_MID} />
          <Filler x={550} y={1500} w={350} op={0.25} c={WHITE} />

          <RegMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* "MONNAIE" accent on triangle — center transformOrigin */}
          <div style={{ position: "absolute", top: 480, left: 400, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={monChroma}>
              <div style={{
                transform: `scale(${monScale})`, opacity: monOp,
                filter: monBlur > 0.1 ? `blur(${monBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: inter, fontSize: 90, fontWeight: 900,
                  color: monFlash < 1 ? WHITE : PINK,
                  textShadow: monFlash >= 1 ? `0 0 60px ${PINK}60, 0 0 120px ${PINK}30` : "none",
                }}>
                  MONNAIE
                </span>
              </div>
            </ChromaticAberration>
          </div>

          {/* "ta" small support */}
          <div style={{ position: "absolute", top: 420, left: 450, opacity: interpolate(sp(fl, 8, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: WHITE }}>ta</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={ACCENT} sd="bk3d" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 4 — "NUANCE" + SHATTER (green circle + cascade + explosion)
// ═════════════════════════════════════════════════════════════════════════════
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4_START;
  if (fl < 0 || frame > S4_END + 2) return null;
  const s5Kill = frame >= S5_START;

  const c = cam(fl, "4e");
  const op = sp(fl, 0, FPS, { stiffness: 80, damping: 15, mass: 1.1 });
  const oBlur = interpolate(op, [0, 1], [4, 0], { extrapolateRight: "clamp" });
  const oScale = interpolate(op, [0, 1], [1.06, 1]);

  const SHATTER_TRIGGER = S4_START + 36;
  const shatterOn = frame >= SHATTER_TRIGGER;

  const skD = shatterOn ? Math.max(0, 1 - (frame - SHATTER_TRIGGER) / 12) : 0;
  const skX = shatterOn ? Math.sin(frame * 4.2) * 10 * skD : 0;
  const skY = shatterOn ? Math.cos(frame * 5.5) * 8 * skD : 0;

  const camX = c.wX + interpolate(op, [0, 1], [30, 0]) + skX;
  const camY = c.wY + interpolate(op, [0, 1], [20, 0]) + skY;
  const camZ = c.wZ * oScale;
  const camB = oBlur;

  const cOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Circle
  const circP = sp(fl, 0, FPS, SPRINGS.elastic);
  const circScale = interpolate(circP, [0, 1], [0, 1]);
  const circOp = s5Kill ? 0 : (shatterOn ? interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1);

  // Words on circle
  const ws = [
    { t: "c'est", d: 4, sz: 42, c: PINK, w: 700 },
    { t: "la", d: 8, sz: 42, c: PINK, w: 700 },
    { t: "NUANCE", d: 14, sz: 64, c: WHITE, w: 900 },
  ];

  const CX = 540;
  const CY = 680;
  const CR = 275;

  // "NUANCE" accent
  const nuP = sp(fl, 18, FPS, { stiffness: 220, damping: 13, mass: 1.1 });
  const nuChroma = interpolate(nuP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #eae7e2 0%, #b8b5b0 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="≠" f={fl} s="g4e" fs={500} x={250} y={350} r={3} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <GridLines />
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={12} c={PRIMARY} sp={0.2} sd="s4i" />

          {/* Green circle */}
          <div style={{
            position: "absolute", left: CX - CR, top: CY - CR,
            width: CR * 2, height: CR * 2, borderRadius: "50%",
            backgroundColor: ACCENT, transform: `scale(${circScale})`,
            opacity: circOp, boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
          }} />

          {/* Magnifying glasses */}
          <Mag x={720} y={360} sz={120} frame={frame} d={S4_START} />
          <Mag x={40} y={880} sz={140} frame={frame} d={S4_START + 3} />
          <Mag x={740} y={920} sz={100} frame={frame} d={S4_START + 6} />

          <Shatter frame={frame} trigger={SHATTER_TRIGGER} cx={CX} cy={CY} r={CR} />

          {/* Lower filler */}
          <Filler x={100} y={1400} w={380} op={0.25} c={SUBTLE_MID} />
          <RegMarks />
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {!s5Kill && ws.map((w, i) => {
            const wP = sp(fl, w.d, FPS, SPRINGS.snappy);
            const wOp = interpolate(wP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
            const wY = interpolate(wP, [0, 1], [20, 0]);
            const sFade = shatterOn ? interpolate(frame, [SHATTER_TRIGGER, SHATTER_TRIGGER + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            return (
              <div key={i} style={{
                position: "absolute", top: CY - 60 + i * 50,
                left: CX - 120, width: 240, textAlign: "center",
                opacity: wOp * sFade, transform: `translateY(${wY}px)`,
              }}>
                {w.t === "NUANCE" ? (
                  <ChromaticAberration intensity={nuChroma}>
                    <span style={{ fontFamily: inter, fontSize: w.sz, fontWeight: w.w, color: w.c, textShadow: `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` }}>{w.t}</span>
                  </ChromaticAberration>
                ) : (
                  <span style={{ fontFamily: inter, fontSize: w.sz, fontWeight: w.w, color: w.c }}>{w.t}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={ACCENT} sd="bk4e" />
        </div>
      </div>

      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  SCENE 5 — "fondamentale" (clean resolution)
// ═════════════════════════════════════════════════════════════════════════════
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5_START;
  if (fl < 0 || frame > S5_END) return null;

  const c = cam(fl, "5f");
  const op = sp(fl, 0, FPS, { stiffness: 100, damping: 20, mass: 0.7 });
  const oBlur = interpolate(op, [0, 1], [3, 0], { extrapolateRight: "clamp" });

  const camX = c.wX;
  const camY = c.wY + interpolate(op, [0, 1], [-15, 0]);
  const camZ = c.wZ * interpolate(op, [0, 1], [1.04, 1]);

  const cOp = interpolate(fl, [2, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "Nuance" typewriter
  const typeP = interpolate(fl, [2, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const typeChars = Math.floor(typeP * 6);

  // "fondamentale" bold
  const fondP = sp(fl, 8, FPS, SPRINGS.snappy);
  const fondOp = interpolate(fondP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
  const fondY = interpolate(fondP, [0, 1], [20, 0]);

  // Attribution
  const attrOp = interpolate(fl, [14, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #f5f2ed 0%, ${BG_EDGE} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,
        filter: oBlur > 0.1 ? `blur(${oBlur}px)` : undefined,
        transformOrigin: "540px 960px", opacity: cOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <div style={{ position: "absolute", left: 340, top: 750, width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${ACCENT}08 0%, transparent 70%)` }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRIMARY} strokeWidth={0.5} opacity={0.03} />
            ))}
          </svg>
        </div>

        {/* Z2 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={8} c={PRIMARY} sp={0.15} sd="s5i" />
        </div>

        {/* Z3 — Clean centered text */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", top: 840, left: 0, width: 1080, textAlign: "center", padding: "0 60px" }}>
            {/* "Nuance" typewriter */}
            <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 400, color: SUBTLE_MID }}>
              {"Nuance".slice(0, typeChars)}
              {typeChars < 6 && <span style={{ opacity: Math.sin(fl * 0.5) > 0 ? 0.8 : 0 }}>|</span>}
            </span>

            {/* "fondamentale" bold */}
            <div style={{ marginTop: 10, opacity: fondOp, transform: `translateY(${fondY}px)` }}>
              <span style={{ fontFamily: inter, fontSize: 52, fontWeight: 900, color: PRIMARY }}>fondamentale</span>
            </div>
          </div>

          {/* Swoosh */}
          <Swoosh x={320} y={940} w={440} fl={fl} d={10} />

          {/* Attribution */}
          <div style={{ position: "absolute", top: 970, left: 0, width: 1080, textAlign: "center", opacity: attrOp }}>
            <span style={{ fontFamily: playfair, fontSize: 28, fontStyle: "italic", color: SUBTLE_MID }}>—nuance loop</span>
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={4} c={PRIMARY} sd="bk5f" />
        </div>
      </div>

      <LightLeak progress={llP} color={WHITE} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain opacity={0.04} />
      <Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const GlassShatterIter2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${BG_CENTER} 0%, ${BG_EDGE} 100%)` }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
