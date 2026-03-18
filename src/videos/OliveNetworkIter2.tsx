/**
 * OliveNetworkIter2 — "4 secondes d'attention" (olive-network)
 * Iteration 2/5 — Subject: attention/temps/urgence
 * Learnings iter1: more network icons (12), data-viz, shorter holds
 *
 * Layouts:
 *   S1 = full-bleed-stat (giant countdown counter + ProgressRing)
 *   S2 = hero-top (scroll phone SVG) + bar chart + text-bottom
 *   S3 = network full-canvas (12 icons + orthogonal connectors)
 *
 * Signature: orange/white two-tone, horizontal rule x2, vertical accent line,
 *   concentric badge, hub-spoke network (12 icons)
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
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { sp, eAccel, eOut } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { SPRINGS } from "../lib/toolkit";

const { fontFamily: mont } = loadMontserrat("normal", {
  weights: ["500", "700", "800"], subsets: ["latin"],
});

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)";
const DK = "#0d1400";
const PRI = "#e8a012";
const SEC = "#ffffff";
const CYN = "#3dd8d8";
const GRN = "#5cb338";
const BLU = "#4a9edb";
const FPS = 24;
const TS = "2px 3px 6px rgba(0,0,0,0.5)";
const OS = { stiffness: 120, damping: 18, mass: 0.8 };
const AG = `0 0 60px ${PRI}50, 0 0 120px ${PRI}25`;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}cX`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}cY`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}cR`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});
const pxT = (z: number, c: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${c.wX * f}px, ${c.wY * f}px)`;
};

// ─── Z1 GRID (shared) ──────────────────────────────────────────────────────
const GridZ1: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => (
      <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={SEC} strokeWidth={0.5} opacity={0.04} />
    ))}
    {Array.from({ length: 22 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={SEC} strokeWidth={0.5} opacity={0.04} />
    ))}
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Full-bleed stat: Giant countdown 4→0 + ProgressRing
// ═══════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 49;
  if (frame > END) return null;
  const fl = frame;
  const cam = useCam(fl, "s1");

  // Camera
  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [-50, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * 200, eYv = eP * 350, eSv = 1 + eP * 0.1, eRv = eP * 1.5, eBv = eP * 18;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 9 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + oY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Countdown 4→0 over frames 3-27 (24 frames = 1 second = 4 steps)
  const countVal = Math.max(0, 4 - Math.floor(Math.max(0, fl - 3) / 6));
  const countPulse = sp(Math.max(0, fl - 3) % 6, 0, fps, SPRINGS.elastic);

  // ProgressRing depletion
  const ringP = interpolate(fl, [3, 27], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringCirc = 2 * Math.PI * 220;

  // Rule
  const ruleP = sp(fl, 6, fps, SPRINGS.snappy);

  // Accent "SECONDES"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Support text
  const supP = sp(fl, 12, fps, SPRINGS.snappy);

  // Decorative: tick marks appearing around ring
  const tickStart = 28;

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="TEMPS" f={fl} s="g1i2" fs={400} x={-80} y={200} r={-3} c={PRI} fontFamily={mont} />
          <div style={{
            position: "absolute", left: 540 - 350, top: 500, width: 700, height: 700,
            background: `radial-gradient(circle, ${CYN}12 0%, transparent 50%)`, borderRadius: "50%",
          }} />
        </div>

        {/* Z1 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>

        {/* Z2 — Counter + ProgressRing */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={16} c={SEC} sp={0.3} sd="s1d2" />
          {/* ProgressRing */}
          <svg width={500} height={500} style={{ position: "absolute", left: 540 - 250, top: 350 }}>
            <defs>
              <filter id="ring-glow">
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={CYN} floodOpacity="0.3" />
              </filter>
            </defs>
            {/* bg ring */}
            <circle cx={250} cy={250} r={220} fill="none" stroke={SEC} strokeWidth={3} opacity={0.1} />
            {/* depleting ring */}
            <circle cx={250} cy={250} r={220} fill="none"
              stroke={CYN} strokeWidth={5}
              strokeDasharray={ringCirc}
              strokeDashoffset={ringCirc * (1 - ringP)}
              strokeLinecap="round"
              transform="rotate(-90 250 250)"
              filter="url(#ring-glow)"
              opacity={0.8}
            />
            {/* tick marks */}
            {Array.from({ length: 12 }, (_, i) => {
              const tP = sp(fl, tickStart + i, fps, SPRINGS.snappy);
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const x1 = 250 + Math.cos(angle) * 200;
              const y1 = 250 + Math.sin(angle) * 200;
              const x2 = 250 + Math.cos(angle) * 210;
              const y2 = 250 + Math.sin(angle) * 210;
              return (
                <line key={`tk${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={SEC} strokeWidth={2} opacity={0.3 * tP} />
              );
            })}
          </svg>
          {/* Giant counter number */}
          <div style={{
            position: "absolute", left: 0, right: 0, top: 470, textAlign: "center",
            transform: `scale(${1 + countPulse * 0.08})`,
          }}>
            <span style={{
              fontFamily: mont, fontWeight: 800, fontSize: 280,
              color: countVal <= 1 ? PRI : SEC,
              textShadow: `0 0 40px ${countVal <= 1 ? PRI : CYN}40`,
              transition: "color 0.1s",
            }}>
              {countVal}
            </span>
          </div>
        </div>

        {/* Z3 — Text */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal rule */}
          <div style={{
            position: "absolute", top: 1000, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`,
          }} />
          {/* Accent "SECONDES" */}
          <div style={{ position: "absolute", top: 1030, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 72,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>
                  SECONDES
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Support "pour capter" */}
          <div style={{
            position: "absolute", top: 1140, left: 80, right: 80, textAlign: "center",
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(supP, [0, 1], [30, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 42, color: SEC, textShadow: TS }}>
              pour <span style={{ color: PRI }}>capter</span> l'attention
            </span>
          </div>
          {/* Lower filler — urgency meter */}
          <div style={{ position: "absolute", top: 1500, left: 200, right: 200, height: 6, borderRadius: 3, background: `${SEC}15` }}>
            <div style={{
              height: "100%", borderRadius: 3,
              background: `linear-gradient(90deg, ${CYN}, ${PRI})`,
              width: `${ringP * 100}%`,
              transition: "width 0.25s",
            }} />
          </div>
        </div>

        {/* Z4 */}
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={PRI} sd="bk1i2" />
        </div>
      </div>
      <LightLeak progress={llP} color={PRI} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCROLL PHONE SVG — hero visual S2
// ═══════════════════════════════════════════════════════════════════════════
const ScrollPhoneSVG: React.FC<{ frame: number; delay: number }> = ({ frame, delay }) => {
  const fl = Math.max(0, frame - delay);
  const drawP = sp(fl, 0, FPS, SPRINGS.heavy);
  const scrollY = fl * 3; // scroll speed
  const bY = noise2D("spBy", fl * 0.005, 0) * 4;

  return (
    <svg viewBox="0 0 300 540" width={360} height={648}
      style={{
        position: "absolute", left: 540 - 180, top: 200,
        transform: `translateY(${bY}px) scale(${interpolate(drawP, [0, 1], [0.7, 1])})`,
        opacity: interpolate(drawP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
      }}>
      <defs>
        <clipPath id="phone-clip"><rect x={20} y={40} width={260} height={460} rx={8} /></clipPath>
        <filter id="phone-shadow">
          <feDropShadow dx="0" dy="8" stdDeviation="15" floodColor="#000" floodOpacity="0.25" />
        </filter>
      </defs>
      {/* Phone body */}
      <rect x={10} y={10} width={280} height={520} rx={24} fill="none"
        stroke={SEC} strokeWidth={2} opacity={0.7 * drawP} filter="url(#phone-shadow)" />
      {/* Screen bg */}
      <rect x={20} y={40} width={260} height={460} rx={8} fill={DK} opacity={0.8 * drawP} />
      {/* Content cards scrolling up */}
      <g clipPath="url(#phone-clip)">
        {[0, 1, 2, 3, 4].map((i) => {
          const cardY = 60 + i * 110 - scrollY % 550;
          const wrap = cardY < -100 ? cardY + 550 : cardY;
          const cardOp = wrap > 40 && wrap < 480 ? 0.6 : 0.1;
          return (
            <g key={`card${i}`} opacity={cardOp * drawP}>
              <rect x={35} y={wrap} width={230} height={90} rx={6}
                fill={i % 2 === 0 ? `${GRN}20` : `${BLU}15`} stroke={SEC} strokeWidth={0.5} opacity={0.3} />
              <rect x={50} y={wrap + 15} width={120} height={8} rx={4} fill={SEC} opacity={0.2} />
              <rect x={50} y={wrap + 35} width={180} height={6} rx={3} fill={SEC} opacity={0.12} />
              <rect x={50} y={wrap + 50} width={150} height={6} rx={3} fill={SEC} opacity={0.08} />
            </g>
          );
        })}
      </g>
      {/* Scroll thumb */}
      <rect x={275} y={50 + (scrollY % 400) * 0.5} width={4} height={60} rx={2}
        fill={PRI} opacity={0.5 * drawP} />
      {/* Notch */}
      <rect x={120} y={15} width={60} height={6} rx={3} fill={SEC} opacity={0.15} />
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — Scroll Death: Phone SVG + Bar chart + text
// ═══════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 47, END = 97;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s2");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const oR = interpolate(oP, [0, 1], [-1.5, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eXv = eP * -350, eYv = eP * -150, eSv = 1 + eP * 0.1, eRv = eP * -2, eBv = eP * 16;

  const IMPACT = 14;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  const camX = cam.wX + oX + eXv + skX;
  const camY = cam.wY + eYv + skY;
  const camR = cam.wR + oR + eRv;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Vertical accent line
  const vlP = sp(fl, 4, fps, SPRINGS.gentle);
  // Accent "SCROLL"
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Support
  const supP = sp(fl, 18, fps, SPRINGS.snappy);
  // Bar chart
  const b1 = sp(fl, 22, fps, SPRINGS.elastic);
  const b2 = sp(fl, 26, fps, SPRINGS.elastic);
  const b3 = sp(fl, 30, fps, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="SCROLL" f={fl} s="g2i2" fs={300} x={650} y={400} r={6} c={GRN} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={14} c={SEC} sp={0.3} sd="s2d2" />
          <ScrollPhoneSVG frame={fl} delay={2} />
          {/* Bar chart — Vu/Lu/Cliqué */}
          <div style={{ position: "absolute", left: 120, top: 1150, width: 840, height: 220 }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 2, background: SEC, opacity: 0.2 }} />
            {[
              { h: 1.0, p: b1, label: "Vu", val: "100%", c: CYN },
              { h: 0.23, p: b2, label: "Lu", val: "23%", c: PRI },
              { h: 0.02, p: b3, label: "Cliqué", val: "2%", c: `${PRI}80` },
            ].map((b, i) => (
              <div key={`b${i}`} style={{
                position: "absolute", bottom: 4, left: 60 + i * 260, width: 160,
                height: Math.max(4, 180 * b.h * interpolate(b.p, [0, 1], [0, 1])),
                background: b.c, borderRadius: "4px 4px 0 0", transformOrigin: "bottom",
              }}>
                <div style={{
                  position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)",
                  fontFamily: mont, fontWeight: 700, fontSize: 20, color: SEC, whiteSpace: "nowrap",
                  opacity: interpolate(b.p, [0.6, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                }}>{b.val}</div>
                <div style={{
                  position: "absolute", bottom: -26, left: "50%", transform: "translateX(-50%)",
                  fontFamily: mont, fontWeight: 500, fontSize: 18, color: SEC, whiteSpace: "nowrap", opacity: 0.6,
                }}>{b.label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", left: 100, top: 900, width: 2, height: 400,
            background: SEC, transformOrigin: "top", transform: `scaleY(${vlP})`, opacity: 0.5,
          }} />
          <div style={{ position: "absolute", top: 920, left: 130, width: 500 }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale}) rotate(-5deg)`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "left center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 80,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>SCROLL</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{
            position: "absolute", top: 1040, left: 130,
            opacity: interpolate(supP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(supP, [0, 1], [30, 0])}px)`,
          }}>
            <span style={{ fontFamily: mont, fontWeight: 700, fontSize: 44, color: SEC, textShadow: TS }}>
              continue. <span style={{ color: PRI }}>Sans toi.</span>
            </span>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={GRN} sd="bk2i2" />
        </div>
      </div>
      <LightLeak progress={llP} color={CYN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — Network of attention (12 icons + hub + connectors)
// ═══════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95, END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  const cam = useCam(fl, "s3");

  const oP = sp(fl, 0, fps, OS);
  const oS = interpolate(oP, [0, 1], [1.08, 1], { extrapolateRight: "clamp" });
  const oX = interpolate(oP, [0, 1], [-40, 0], { extrapolateRight: "clamp" });
  const oY = interpolate(oP, [0, 1], [60, 0], { extrapolateRight: "clamp" });
  const oR = interpolate(oP, [0, 1], [1, 0], { extrapolateRight: "clamp" });
  const oB = interpolate(oP, [0, 0.15, 1], [4, 1, 0], { extrapolateRight: "clamp" });
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eSv = 1 - eP * 0.04;
  const eBv = eP * 6;
  const exitOp = 1 - eP;

  const IMPACT = 16;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  const camX = cam.wX + oX + skX;
  const camY = cam.wY + oY + skY;
  const camR = cam.wR + oR;
  const camZ = cam.wZ * oS * eSv;
  const camB = Math.max(oB, eBv);
  const contentOp = interpolate(fl, [1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * exitOp;
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Hub
  const hubP = sp(fl, 0, fps, SPRINGS.elastic);
  const badgeP = sp(fl, 28, fps, SPRINGS.elastic);

  // 12 icons
  const icons = [
    "👁", "🧠", "⏱", "🎯", "👍", "📱",
    "❤", "⭐", "⚡", "📣", "🚩", "💎",
  ];
  const HUB_CX = 540, HUB_CY = 560, RADIUS = 280;

  // Rule + Accent
  const ruleP = sp(fl, 12, fps, SPRINGS.snappy);
  const acP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const acScale = interpolate(acP, [0, 1], [2.2, 1]);
  const acOp = interpolate(acP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const acBlur = interpolate(acP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const acChroma = interpolate(acP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const cFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Pills
  const pills = ["urgence", "impact", "clarté"];
  const pillPs = pills.map((_, i) => sp(fl, 22 + i * 4, fps, SPRINGS.snappy));

  return (
    <AbsoluteFill style={{ backgroundColor: DK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px", opacity: contentOp,
      }}>
        <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam), filter: "blur(4px)" }}>
          <Ghost t="4s" f={fl} s="g3i2" fs={500} x={200} y={800} r={8} c={BLU} fontFamily={mont} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam), filter: "blur(1.5px)" }}>
          <GridZ1 />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam) }}>
          <Dots f={fl} n={12} c={SEC} sp={0.3} sd="s3d2" />

          {/* Concentric badge ring */}
          <div style={{
            position: "absolute", left: HUB_CX - 100, top: HUB_CY - 100,
            width: 200, height: 200, borderRadius: "50%",
            border: `2px solid ${SEC}`, opacity: 0.5 * badgeP,
            transform: `scale(${interpolate(badgeP, [0, 1], [0, 1.08])})`,
          }} />
          {/* Hub */}
          <div style={{
            position: "absolute", left: HUB_CX - 55, top: HUB_CY - 55,
            width: 110, height: 110, borderRadius: "50%", background: BLU,
            transform: `scale(${hubP})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 40px ${BLU}40, 0 0 80px ${BLU}20`,
          }}>
            <span style={{ fontSize: 40 }}>👁</span>
          </div>

          {/* 12 icons + orthogonal connectors */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {icons.map((_, i) => {
              const iP = sp(fl, 4 + i * 1.5, fps, SPRINGS.wobbly);
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const tx = HUB_CX + Math.cos(angle) * RADIUS;
              const ty = HUB_CY + Math.sin(angle) * RADIUS;
              const cx = HUB_CX + (tx - HUB_CX) * iP;
              const cy = HUB_CY + (ty - HUB_CY) * iP;
              // Orthogonal connector
              const connP = sp(fl, 8 + i * 2, fps, SPRINGS.gentle);
              const midX = tx; // horizontal first, then vertical
              const p1x = HUB_CX + (midX - HUB_CX) * connP;
              const p1y = HUB_CY;
              const p2y = HUB_CY + (ty - HUB_CY) * connP;
              return (
                <g key={`ic${i}`}>
                  <polyline points={`${HUB_CX},${HUB_CY} ${p1x},${p1y} ${midX},${p2y}`}
                    fill="none" stroke={GRN} strokeWidth={1.2} opacity={0.4 * connP} />
                  <circle cx={cx} cy={cy} r={24 * iP} fill={SEC} opacity={0.9 * iP} />
                </g>
              );
            })}
          </svg>
          {/* Icon emoji labels */}
          {icons.map((emoji, i) => {
            const iP = sp(fl, 4 + i * 1.5, fps, SPRINGS.wobbly);
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const tx = HUB_CX + Math.cos(angle) * RADIUS;
            const ty = HUB_CY + Math.sin(angle) * RADIUS;
            const flt = noise2D(`n3i${i}`, fl * 0.03, i) * 3;
            return (
              <div key={`el${i}`} style={{
                position: "absolute", left: tx - 16, top: ty - 16 + flt,
                fontSize: 22, opacity: iP > 0.6 ? 1 : 0,
                transform: `scale(${iP})`,
              }}>
                {emoji}
              </div>
            );
          })}
        </div>

        {/* Z3 */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{
            position: "absolute", top: 1050, left: 200, width: 680, height: 2,
            background: SEC, transformOrigin: "left", transform: `scaleX(${ruleP})`,
          }} />
          <div style={{ position: "absolute", top: 1080, left: 80, right: 80, textAlign: "center" }}>
            <ChromaticAberration intensity={acChroma}>
              <div style={{
                transform: `scale(${acScale})`, opacity: acOp,
                filter: acBlur > 0.1 ? `blur(${acBlur}px)` : undefined,
                transformOrigin: "center center",
              }}>
                <span style={{
                  fontFamily: mont, fontWeight: 800, fontSize: 80,
                  color: cFlash < 1 ? SEC : PRI, textShadow: `${TS}, ${cFlash >= 1 ? AG : "none"}`,
                }}>SANS TOI</span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Pills */}
          <div style={{
            position: "absolute", top: 1200, left: 80, right: 80,
            display: "flex", justifyContent: "center", gap: 14,
          }}>
            {pills.map((p, i) => (
              <div key={`pl${i}`} style={{
                background: SEC, borderRadius: 4, padding: "5px 16px",
                transform: `scale(${pillPs[i]})`, border: "1px solid rgba(0,0,0,0.15)",
              }}>
                <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 22, color: "#1a2600" }}>{p}</span>
              </div>
            ))}
          </div>
          {/* Lower filler */}
          <div style={{
            position: "absolute", top: 1550, left: 200, right: 200,
            display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
          }}>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
            <span style={{ fontFamily: mont, fontWeight: 500, fontSize: 16, color: SEC, opacity: 0.4 }}>4s</span>
            <div style={{ flex: 1, height: 2, background: `${GRN}40` }} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), filter: "blur(3px)" }}>
          <Bokeh f={fl} n={5} c={BLU} sd="bk3i2" />
        </div>
      </div>
      <LightLeak progress={llP} color={GRN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur intensity={30} color="rgba(13,20,0,0.5)" />
      <Grain opacity={0.03} />
      <Vignette i={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const OliveNetworkIter2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DK }}>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
