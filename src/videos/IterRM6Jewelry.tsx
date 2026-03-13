/**
 * IterRM6Jewelry — "Time You Can Touch" (Rose Mask template)
 * Iteration 6 (FINAL): All RM1-5 lessons + max variety:
 * - Scene 1: Visual BOTTOM-LEFT, text RIGHT-CENTER (CharStagger from=right)
 * - Scene 2: HORIZONTAL SPLIT — profile top, text bottom (GlitchSlice)
 * - Scene 3: Eye CENTER-RIGHT, text LEFT (Typewriter)
 * - Camera: zoom-in, drop-down, swing-right (all different from RM4+5)
 * - RM4: fast entry stiffness 120+, narrow streaks 100px
 * - RM5: frame 0 spring start is fine, diagonal/full-bleed patterns
 * 6 seconds, 144 frames @ 24fps
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import {
  Grain, Vignette, Bokeh,
  LightLeak, ScanLineFlash,
} from "../lib/effects";
import {
  CharStagger, GlitchSlice, Typewriter,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600"], subsets: ["latin"] });

const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";
const FPS = 24;

const useCamera = (frame: number, prefix: string) => ({
  wX: noise2D(`${prefix}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${prefix}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${prefix}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxT = (z: number, cam: { wX: number; wY: number }) => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px)`;
};

// ─── LIGHT STREAKS (RM4+5: 80-120px, 2 only, opacity 0.12) ─────────────────
const DiagonalStreaks: React.FC<{ frame: number; seed: string }> = ({ frame, seed }) => (
  <>
    {[0, 1].map((i) => {
      const baseX = -50 + i * 550;
      const drift = noise2D(`${seed}${i}`, frame * 0.005, 0) * 25;
      return (
        <div key={i} style={{
          position: "absolute", left: baseX + drift, top: -200,
          width: 90, height: 2400, transform: "rotate(28deg)",
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.12), transparent)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ─── VOLUMETRIC MASK (anatomical, RM3 rules) ────────────────────────────────
const VolumetricMask: React.FC<{
  width: number; height: number; frame: number; variant: "whole" | "profile";
}> = ({ width, height, frame, variant }) => {
  const breathe = Math.sin(frame * 0.05) * 2;
  const rimPulse = 0.4 + Math.sin(frame * 0.08) * 0.1;

  return (
    <svg viewBox="0 0 400 550" width={width} height={height}
      style={{
        transform: `translateY(${breathe}px)`,
        filter: "drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))",
      }}>
      <defs>
        <radialGradient id={`mb6-${variant}`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8c0d0" stopOpacity={0.95} />
          <stop offset="50%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.6} />
        </radialGradient>
        <radialGradient id={`mh6-${variant}`} cx="30%" cy="25%" r="40%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.3} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`ms6-${variant}`} cx="50%" cy="40%" r="35%">
          <stop offset="0%" stopColor={BURGUNDY} stopOpacity={0.3} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0} />
        </radialGradient>
        <filter id={`ssg6-${variant}`}><feGaussianBlur stdDeviation="20" /></filter>
      </defs>
      <ellipse cx="200" cy="260" rx="150" ry="210" fill={ROSE} opacity={0.15} filter={`url(#ssg6-${variant})`} />

      {variant === "whole" && (
        <>
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mb6-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mh6-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse} />
          <path d="M130 90 Q200 65, 270 90" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
          <ellipse cx="148" cy="195" rx="38" ry="22" fill={`url(#ms6-${variant})`} />
          <ellipse cx="252" cy="195" rx="38" ry="22" fill={`url(#ms6-${variant})`} />
          <path d="M110 190 Q148 170, 186 190 Q148 200, 110 190Z" fill="rgba(0,0,0,0.15)" />
          <path d="M214 190 Q252 170, 290 190 Q252 200, 214 190Z" fill="rgba(0,0,0,0.15)" />
          <path d="M200 175 L196 260 Q188 285, 195 290 L200 292 L205 290 Q212 285, 204 260 Z" fill="rgba(0,0,0,0.06)" />
          <ellipse cx="188" cy="290" rx="8" ry="5" fill="rgba(0,0,0,0.12)" />
          <ellipse cx="212" cy="290" rx="8" ry="5" fill="rgba(0,0,0,0.12)" />
          <path d="M85 230 Q120 215, 140 240" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
          <path d="M315 230 Q280 215, 260 240" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
          <path d="M165 345 Q182 335, 200 342 Q218 335, 235 345" fill="rgba(184,80,112,0.2)" />
          <path d="M165 345 Q200 370, 235 345" fill="rgba(107,21,48,0.12)" />
          <ellipse cx="200" cy="465" rx="35" ry="20" fill="rgba(255,255,255,0.06)" />
        </>
      )}

      {variant === "profile" && (
        <>
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485 L225 485 C205 445, 190 395, 185 335 C180 275, 185 215, 205 160 C225 115, 255 95, 300 80 Z"
            fill={`url(#mb6-${variant})`} />
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485 L225 485 C205 445, 190 395, 185 335 C180 275, 185 215, 205 160 C225 115, 255 95, 300 80 Z"
            fill={`url(#mh6-${variant})`} />
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse} />
          <ellipse cx="225" cy="175" rx="25" ry="15" fill="rgba(0,0,0,0.2)" />
          <path d="M145 220 L125 265 L145 275" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth={2} />
          <path d="M145 320 Q170 330, 195 325" fill="none" stroke="rgba(184,80,112,0.2)" strokeWidth={2} />
          {Array.from({ length: 20 }, (_, i) => (
            <rect key={i} x={155 + random(`v6x${i}`) * 130} y={60 + random(`v6y${i}`) * 400}
              width={6 + random(`v6s${i}`) * 10} height={6 + random(`v6s${i}`) * 10} rx={1}
              fill={BURGUNDY} opacity={0.15 + random(`v6o${i}`) * 0.25} />
          ))}
        </>
      )}
    </svg>
  );
};

// ─── VOLUMETRIC EYE ─────────────────────────────────────────────────────────
const VolumetricEye: React.FC<{ size: number; frame: number }> = ({ size, frame }) => {
  const irisShift = Math.sin(frame * 0.04) * 3;
  return (
    <svg viewBox="0 0 240 240" width={size} height={size}
      style={{ filter: "drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))" }}>
      <defs>
        <radialGradient id="ei6" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a0510" />
          <stop offset="30%" stopColor={ROSE} />
          <stop offset="60%" stopColor={BURGUNDY} />
          <stop offset="100%" stopColor="#d0a0b0" />
        </radialGradient>
        <radialGradient id="es6" cx="40%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#f0e8e8" />
          <stop offset="100%" stopColor="#d8c8c8" />
        </radialGradient>
        <filter id="eg6">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ROSE} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="25" floodColor={ROSE} floodOpacity="0.15" />
        </filter>
      </defs>
      <circle cx="120" cy="120" r="110" fill={ROSE} opacity={0.08} filter="url(#eg6)" />
      <circle cx="120" cy="120" r="100" fill="url(#es6)" filter="url(#eg6)" />
      {[20, 65, 110, 160, 220, 290, 340].map((angle, i) => {
        const a = (angle * Math.PI) / 180;
        return (
          <line key={i} x1={120 + Math.cos(a) * 50} y1={120 + Math.sin(a) * 50}
            x2={120 + Math.cos(a) * 95} y2={120 + Math.sin(a) * 95}
            stroke={ROSE} strokeWidth={0.8} opacity={0.35} />
        );
      })}
      <circle cx={120 + irisShift} cy={120} r="55" fill="url(#ei6)" />
      <circle cx={120 + irisShift} cy={120} r="22" fill="#0a0508" />
      <circle cx={133 + irisShift} cy={108} r="12" fill="rgba(255,255,255,0.55)" />
      <circle cx={108 + irisShift} cy={128} r="6" fill="rgba(255,255,255,0.3)" />
      <circle cx="120" cy="120" r="100" fill="none" stroke={WHITE} strokeWidth={1.5}
        opacity={0.2 + Math.sin(frame * 0.06) * 0.08} />
    </svg>
  );
};

// ─── THREAD FRAGMENTS ───────────────────────────────────────────────────────
const DriftFragments: React.FC<{ frame: number; count: number; seed: string }> = ({ frame, count, seed }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const baseX = random(`${seed}fx${i}`) * 1080;
      const baseY = random(`${seed}fy${i}`) * 1920;
      const sz = 20 + random(`${seed}fs${i}`) * 30;
      const dx = noise2D(`${seed}dx${i}`, frame * 0.008, i) * 40;
      const dy = noise2D(`${seed}dy${i}`, frame * 0.006, i + 5) * 30;
      const rot = frame * (0.5 + random(`${seed}fr${i}`) * 1.5);
      return (
        <div key={i} style={{
          position: "absolute", left: baseX + dx, top: baseY + dy,
          width: sz, height: sz, borderRadius: 2,
          background: `radial-gradient(circle at 30% 30%, ${i % 2 === 0 ? ROSE : BURGUNDY}, ${BURGUNDY})`,
          transform: `rotate(${rot}deg)`, opacity: 0.5 + random(`${seed}fo${i}`) * 0.3,
          boxShadow: "0 0 8px rgba(184,80,112,0.3), 0 0 16px rgba(184,80,112,0.15)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "TIME doesn't WAIT." — Visual BOTTOM-LEFT, text RIGHT-CENTER
//  CAMERA: Zoom-in subtle (1.08→1.0)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const zoomP = sp(fl, 0, FPS, { stiffness: 130, damping: 18, mass: 1 });
  const zoomScale = interpolate(zoomP, [0, 1], [1.08, 1]);
  const zoomBlur = interpolate(zoomP, [0, 1], [3, 0], { extrapolateRight: "clamp" });

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "j1");
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.05], { extrapolateRight: "clamp" });
  const maskP = sp(fl, 2, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${zoomBlur + xP * 6}px)`,
      transform: `scale(${zoomScale * pushIn * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "30% 70%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: 200, top: 500,
          fontFamily: playfair, fontSize: 320, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>TIME</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="j1s" />
      </div>

      {/* Z2 VISUAL — BOTTOM-LEFT */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: -40, bottom: 200,
          transform: `scale(${interpolate(maskP, [0, 1], [0.4, 1])})`,
          opacity: interpolate(maskP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={480} height={660} frame={fl} variant="whole" />
        </div>
      </div>

      {/* Z3 TEXT — RIGHT-CENTER (CharStagger from=right) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", right: 60, top: 550 }}>
          <CharStagger text="TIME" delay={4} fontSize={115} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} from="right"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
        <div style={{ position: "absolute", right: 60, top: 680 }}>
          <div style={{
            fontFamily: inter, fontSize: 42, fontWeight: 400, color: CHARCOAL, textAlign: "right",
            opacity: interpolate(sp(fl, 10, FPS, SPRINGS.gentle), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>{"doesn't"}</div>
        </div>
        <div style={{ position: "absolute", right: 60, top: 740 }}>
          <CharStagger text="WAIT." delay={13} fontSize={100} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} from="right"
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk61" />
        <DriftFragments frame={fl} count={4} seed="j1f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Neither should your WRIST." — HORIZONTAL SPLIT
//  Profile top half, text bottom half. GlitchSlice on keyword.
//  CAMERA: Drop-down from top
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const dropP = sp(fl, 0, FPS, { stiffness: 120, damping: 16, mass: 1 });
  const dropY = interpolate(dropP, [0, 1], [-60, 0]);
  const dropBlur = interpolate(dropP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "j2");
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.06], { extrapolateRight: "clamp" });
  const profileP = sp(fl, 2, FPS, SPRINGS.heavy);

  // GlitchSlice intensity: ramps up then down
  const glitchI = interpolate(fl, [12, 16, 22, 28], [0, 0.6, 0.6, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      filter: `blur(${dropBlur + xP * 6}px)`,
      transform: `scale(${pushIn * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX}px, ${cam.wY + dropY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "50% 30%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: -20, top: 300,
          fontFamily: playfair, fontSize: 280, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>WRIST</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="j2s" />
      </div>

      {/* Z2 VISUAL — Profile TOP HALF (max 420px wide per RM4) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: "50%", top: 60,
          transform: `translateX(-50%) scale(${interpolate(profileP, [0, 1], [0.6, 1])})`,
          opacity: interpolate(profileP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={400} height={560} frame={fl} variant="profile" />
        </div>
      </div>

      {/* Z3 TEXT — BOTTOM HALF */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1050, textAlign: "center" }}>
          <div style={{
            fontFamily: inter, fontSize: 40, fontWeight: 400, color: CHARCOAL,
            opacity: interpolate(sp(fl, 8, FPS, SPRINGS.gentle), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            marginBottom: 12,
          }}>Neither should your</div>
          <GlitchSlice intensity={glitchI} slices={6}>
            <div style={{
              fontFamily: playfair, fontSize: 110, fontWeight: 900,
              color: BURGUNDY, textShadow: "0 2px 12px rgba(107,21,48,0.3)",
              opacity: interpolate(sp(fl, 12, FPS, SPRINGS.snappy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
            }}>WRIST.</div>
          </GlitchSlice>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk62" />
        <DriftFragments frame={fl} count={5} seed="j2f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "PRECISION, WORN." — Eye CENTER-RIGHT, text LEFT
//  CAMERA: Swing from right
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const swingP = sp(fl, 0, FPS, { stiffness: 120, damping: 16, mass: 1 });
  const swingX = interpolate(swingP, [0, 1], [50, 0]);
  const swingBlur = interpolate(swingP, [0, 1], [3, 0], { extrapolateRight: "clamp" });

  const cam = useCamera(frame, "j3");
  const eyeP = sp(fl, 2, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${swingBlur}px)`,
      transform: `scale(${cam.wZ}) translate(${cam.wX + swingX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: -30, top: 450,
          fontFamily: playfair, fontSize: 300, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>WORN</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="j3s" />
      </div>

      {/* Z2 — Eye CENTER-RIGHT */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam), zIndex: 3 }}>
        <div style={{
          position: "absolute", right: 80, top: 450,
          transform: `scale(${interpolate(eyeP, [0, 1], [0.3, 1])})`,
          opacity: interpolate(eyeP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricEye size={450} frame={fl} />
        </div>
      </div>

      {/* Z3 TEXT — LEFT side (Typewriter for variety) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 60, top: 650 }}>
          <Typewriter text="PRECISION," delay={5} speed={1.5} fontSize={85} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} cursorColor={ROSE}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 60, top: 760 }}>
          <Typewriter text="WORN." delay={18} speed={1.5} fontSize={95} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} cursorColor={ROSE}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk63" />
        <DriftFragments frame={fl} count={6} seed="j3f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
export const IterRM6Jewelry: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, #b8b8b8 0%, #a0a0a0 40%, #888888 100%)",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: `rgba(0,0,0,${interpolate(frame, [0, 50, 96, 144], [0, 0.05, 0.1, 0.18], {
          extrapolateRight: "clamp",
        })})`,
        zIndex: 0,
      }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 12, 28], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ROSE} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.2], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.2], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />

      <Grain opacity={0.03} />
      <Vignette i={0.45} />
    </AbsoluteFill>
  );
};
