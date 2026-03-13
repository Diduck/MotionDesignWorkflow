/**
 * IterRM4Wine — "Taste That Appreciates" (Rose Mask template)
 * Iteration 4: Maximum VARIETY vs RM1-3:
 * - Scene 1: Visual CENTER (not right), text TOP overlay
 * - Scene 2: Text RIGHT, visual LEFT (reversed from all previous)
 * - Scene 3: Abstract sphere (not eye), text center-bottom
 * - Text reveals: MaskExpand, Typewriter, KineticLine (all NEW)
 * - Camera: drop-in, swing-left, scale-center (all DIFFERENT)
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
  MaskExpand, Typewriter, CharStagger, KineticLine,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";
const FPS = 24;

// ─── CAMERA (unique seeds per scene via prefix) ─────────────────────────────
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

// ─── DIAGONAL LIGHT STREAKS (opacity 0.15, per RM3 lesson) ─────────────────
const DiagonalStreaks: React.FC<{ frame: number; seed: string }> = ({ frame, seed }) => (
  <>
    {[0, 1, 2].map((i) => {
      const baseX = -200 + i * 400;
      const drift = noise2D(`${seed}${i}`, frame * 0.005, 0) * 30;
      return (
        <div key={i} style={{
          position: "absolute", left: baseX + drift, top: -200,
          width: 200, height: 2400, transform: "rotate(32deg)",
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.15), transparent)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ─── VOLUMETRIC MASK — Anatomical (RM3: forehead, eye sockets, nose, lips, jaw)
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
        <radialGradient id={`mb4-${variant}`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8c0d0" stopOpacity={0.95} />
          <stop offset="50%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.6} />
        </radialGradient>
        <radialGradient id={`mh4-${variant}`} cx="30%" cy="25%" r="40%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.3} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`ms4-${variant}`} cx="50%" cy="40%" r="35%">
          <stop offset="0%" stopColor={BURGUNDY} stopOpacity={0.3} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0} />
        </radialGradient>
        <filter id={`ssg4-${variant}`}><feGaussianBlur stdDeviation="20" /></filter>
      </defs>

      {/* Subsurface glow */}
      <ellipse cx="200" cy="260" rx="150" ry="210"
        fill={ROSE} opacity={0.15} filter={`url(#ssg4-${variant})`} />

      {variant === "whole" && (
        <>
          {/* Main face path */}
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mb4-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mh4-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse} />
          {/* Forehead ridge */}
          <path d="M130 90 Q200 65, 270 90" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
          {/* Eye sockets */}
          <ellipse cx="148" cy="195" rx="38" ry="22" fill={`url(#ms4-${variant})`} />
          <ellipse cx="252" cy="195" rx="38" ry="22" fill={`url(#ms4-${variant})`} />
          <path d="M110 190 Q148 170, 186 190 Q148 200, 110 190Z" fill="rgba(0,0,0,0.15)" />
          <path d="M214 190 Q252 170, 290 190 Q252 200, 214 190Z" fill="rgba(0,0,0,0.15)" />
          {/* Nose */}
          <path d="M200 175 L196 260 Q188 285, 195 290 L200 292 L205 290 Q212 285, 204 260 Z" fill="rgba(0,0,0,0.06)" />
          <ellipse cx="188" cy="290" rx="8" ry="5" fill="rgba(0,0,0,0.12)" />
          <ellipse cx="212" cy="290" rx="8" ry="5" fill="rgba(0,0,0,0.12)" />
          {/* Cheekbones */}
          <path d="M85 230 Q120 215, 140 240" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
          <path d="M315 230 Q280 215, 260 240" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
          {/* Lips */}
          <path d="M165 345 Q182 335, 200 342 Q218 335, 235 345" fill="rgba(184,80,112,0.2)" />
          <path d="M165 345 Q200 370, 235 345" fill="rgba(107,21,48,0.12)" />
          {/* Chin + jaw */}
          <ellipse cx="200" cy="465" rx="35" ry="20" fill="rgba(255,255,255,0.06)" />
          <path d="M100 435 Q150 460, 200 470 Q250 460, 300 435" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={2} />
        </>
      )}

      {variant === "profile" && (
        <>
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485 L225 485 C205 445, 190 395, 185 335 C180 275, 185 215, 205 160 C225 115, 255 95, 300 80 Z"
            fill={`url(#mb4-${variant})`} />
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485 L225 485 C205 445, 190 395, 185 335 C180 275, 185 215, 205 160 C225 115, 255 95, 300 80 Z"
            fill={`url(#mh4-${variant})`} />
          <path d="M300 50 C275 30, 230 20, 200 40 C175 60, 155 95, 145 140 C130 200, 125 270, 135 340 C145 400, 175 450, 215 485"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse} />
          <ellipse cx="225" cy="175" rx="25" ry="15" fill="rgba(0,0,0,0.2)" />
          <path d="M145 220 L125 265 L145 275" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth={2} />
          <path d="M145 320 Q170 330, 195 325" fill="none" stroke="rgba(184,80,112,0.2)" strokeWidth={2} />
          {Array.from({ length: 25 }, (_, i) => {
            const vx = 155 + random(`v4x${i}`) * 130;
            const vy = 60 + random(`v4y${i}`) * 400;
            const vs = 6 + random(`v4s${i}`) * 12;
            return (
              <rect key={i} x={vx} y={vy} width={vs} height={vs} rx={1}
                fill={BURGUNDY} opacity={0.15 + random(`v4o${i}`) * 0.25} />
            );
          })}
        </>
      )}
    </svg>
  );
};

// ─── ABSTRACT PORCELAIN SPHERE (scene 3 — NOT eye, for variety) ─────────────
const PorcelainSphere: React.FC<{ size: number; frame: number }> = ({ size, frame }) => {
  const glow = 0.3 + Math.sin(frame * 0.06) * 0.1;
  return (
    <svg viewBox="0 0 400 400" width={size} height={size}
      style={{ filter: "drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))" }}>
      <defs>
        <radialGradient id="sp4-base" cx="35%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#f0d8e0" stopOpacity={0.95} />
          <stop offset="40%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="80%" stopColor={BURGUNDY} stopOpacity={0.7} />
          <stop offset="100%" stopColor="#2a0a15" stopOpacity={0.5} />
        </radialGradient>
        <radialGradient id="sp4-hl" cx="28%" cy="22%" r="30%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.4} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sp4-inner" cx="50%" cy="50%" r="25%">
          <stop offset="0%" stopColor={ROSE} stopOpacity={0.6} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0} />
        </radialGradient>
        <filter id="sp4-glow"><feGaussianBlur stdDeviation="15" /></filter>
      </defs>
      <circle cx="200" cy="200" r="180" fill={ROSE} opacity={0.1} filter="url(#sp4-glow)" />
      <circle cx="200" cy="200" r="170" fill="url(#sp4-base)" />
      <circle cx="200" cy="200" r="170" fill="url(#sp4-hl)" />
      <circle cx="200" cy="200" r="80" fill="url(#sp4-inner)" opacity={glow} />
      {["M120 100 Q160 130, 140 180", "M250 80 Q280 130, 260 190",
        "M100 250 Q140 280, 170 320", "M280 240 Q310 270, 290 310",
        "M180 60 Q200 100, 220 70"].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
      ))}
      <circle cx="200" cy="200" r="170" fill="none" stroke={WHITE} strokeWidth={1.5}
        opacity={0.15 + Math.sin(frame * 0.06) * 0.05} />
      <circle cx="155" cy="140" r="20" fill="rgba(255,255,255,0.25)" />
      <circle cx="130" cy="165" r="8" fill="rgba(255,255,255,0.15)" />
    </svg>
  );
};

// ─── RADIAL LINES ───────────────────────────────────────────────────────────
const RadialLines: React.FC<{ cx: number; cy: number; frame: number; delay: number }> = ({ cx, cy, frame, delay }) => {
  const fl = frame - delay;
  if (fl < 0) return null;
  const drawP = interpolate(fl, [0, 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <svg width={700} height={700} style={{ position: "absolute", left: cx - 350, top: cy - 350, pointerEvents: "none" }}>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const len = 300 * drawP;
        return (
          <line key={i} x1={350} y1={350} x2={350 + Math.cos(angle) * len} y2={350 + Math.sin(angle) * len}
            stroke={CHARCOAL} strokeWidth={1} opacity={0.3 * drawP} />
        );
      })}
    </svg>
  );
};

// ─── THREAD: Drifting fragments ─────────────────────────────────────────────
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
          transform: `rotate(${rot}deg)`,
          opacity: 0.5 + random(`${seed}fo${i}`) * 0.3,
          boxShadow: "0 0 8px rgba(184,80,112,0.3), 0 0 16px rgba(184,80,112,0.15)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "WINE isn't a DRINK." — Visual CENTER, text TOP overlay
//  CAMERA: Drop-in from top (NOT swing-right like RM2/3)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const dropP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const dropY = interpolate(dropP, [0, 1], [-120, 0]);
  const dropBlur = interpolate(dropP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const dropScale = interpolate(dropP, [0, 1], [1.15, 1]);

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "c1");
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.06], { extrapolateRight: "clamp" });
  const maskP = sp(fl, 3, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${dropBlur + xP * 6}px)`,
      transform: `scale(${dropScale * pushIn * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX}px, ${cam.wY + dropY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "50% 30%",
    }}>
      {/* Z0 — Ghost */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: -60, top: 600,
          fontFamily: playfair, fontSize: 350, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>WINE</div>
      </div>

      {/* Z1 — Streaks */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="w1s" />
      </div>

      {/* Z3 TEXT — TOP, behind mask (zIndex 2) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <MaskExpand delay={5} shape="diamond" springConfig={SPRINGS.heavy} id="s1me">
          <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
            <div style={{
              fontFamily: playfair, fontSize: 110, fontWeight: 900,
              color: BURGUNDY, textShadow: "0 2px 12px rgba(107,21,48,0.3)", lineHeight: 1,
            }}>WINE</div>
            <div style={{
              fontFamily: inter, fontSize: 42, fontWeight: 400, color: CHARCOAL, marginTop: 8,
            }}>{"isn't a"}</div>
            <div style={{
              fontFamily: playfair, fontSize: 100, fontWeight: 900,
              color: BURGUNDY, textShadow: "0 2px 12px rgba(107,21,48,0.3)", lineHeight: 1, marginTop: 4,
            }}>DRINK.</div>
          </div>
        </MaskExpand>
      </div>

      {/* Z2 VISUAL — CENTERED mask (zIndex 3) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: "50%", top: 350,
          transform: `translateX(-50%) scale(${interpolate(maskP, [0, 1], [0.5, 1])})`,
          opacity: interpolate(maskP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={560} height={770} frame={fl} variant="whole" />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk41" />
        <DriftFragments frame={fl} count={5} seed="df1" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "IT'S a LEGACY." — Text RIGHT, Visual LEFT (REVERSED)
//  CAMERA: Swing from LEFT
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const swingP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const swingX = interpolate(swingP, [0, 1], [-80, 0]);
  const swingBlur = interpolate(swingP, [0, 1], [6, 0], { extrapolateRight: "clamp" });

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "c2");
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.08], { extrapolateRight: "clamp" });
  const profileP = sp(fl, 2, FPS, SPRINGS.heavy);
  const profileX = interpolate(profileP, [0, 1], [-300, 0]);

  return (
    <AbsoluteFill style={{
      filter: `blur(${swingBlur + xP * 6}px)`,
      transform: `scale(${pushIn * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX + swingX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "40% 45%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: 300, top: 380,
          fontFamily: playfair, fontSize: 320, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>LEGACY</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="w2s" />
      </div>

      {/* Z2 VISUAL — LEFT side (REVERSED) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: -50 + profileX, top: 120,
          opacity: interpolate(profileP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={550} height={770} frame={fl} variant="profile" />
        </div>
        {/* Fragments */}
        {Array.from({ length: 18 }, (_, i) => {
          const bx = 350 + random(`f4x${i}`) * 200;
          const by = 150 + random(`f4y${i}`) * 500;
          const sz = 20 + random(`f4s${i}`) * 30;
          const drift = fl > 4 ? noise2D(`f4d${i}`, fl * 0.01, i) * 20 * Math.min(1, (fl - 4) / 10) : 0;
          const rot = random(`f4r${i}`) * 360 + fl * (0.5 + random(`f4rs${i}`) * 1.5);
          return (
            <div key={i} style={{
              position: "absolute", left: bx + drift, top: by + drift * 0.5,
              width: sz, height: sz, borderRadius: 2,
              background: `radial-gradient(circle at 30% 30%, ${i % 3 === 0 ? ROSE : i % 3 === 1 ? BURGUNDY : "#d4a0b0"}, ${BURGUNDY})`,
              transform: `rotate(${rot}deg)`,
              opacity: 0.5 + random(`f4o${i}`) * 0.3,
              boxShadow: "0 0 6px rgba(184,80,112,0.3), 0 0 14px rgba(184,80,112,0.15)",
            }} />
          );
        })}
      </div>

      {/* Z3 TEXT — RIGHT side (REVERSED!) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", right: 60, top: 480, textAlign: "right" }}>
          <Typewriter text={"IT'S a"} delay={6} speed={2} fontSize={44} fontWeight={400}
            fontFamily={inter} color={CHARCOAL} cursorColor={ROSE} />
        </div>
        <div style={{ position: "absolute", right: 60, top: 540 }}>
          <CharStagger text="LEGACY." delay={14} fontSize={105} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} from="left"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk42" />
        <DriftFragments frame={fl} count={6} seed="df2" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "INVEST in FLAVOR." — Abstract sphere, text center-bottom
//  CAMERA: Scale from center
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const scaleP = sp(fl, 0, FPS, { stiffness: 50, damping: 16, mass: 1.8 });
  const entryScale = interpolate(scaleP, [0, 1], [0.85, 1]);
  const entryBlur = interpolate(scaleP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const cam = useCamera(frame, "c3");
  const sphereP = sp(fl, 2, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${entryBlur}px)`,
      transform: `scale(${entryScale * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: -20, top: 500,
          fontFamily: playfair, fontSize: 300, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>INVEST</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="w3s" />
      </div>

      {/* Z2 — Sphere center-top + radial lines */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam), zIndex: 3 }}>
        <div style={{
          position: "absolute", left: "50%", top: 280,
          transform: `translateX(-50%) scale(${interpolate(sphereP, [0, 1], [0.3, 1])})`,
          opacity: interpolate(sphereP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <PorcelainSphere size={550} frame={fl} />
        </div>
        <RadialLines cx={540} cy={555} frame={fl} delay={5} />
      </div>

      {/* Z3 TEXT — CENTER-BOTTOM (KineticLine) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{
          position: "absolute", left: 0, right: 0, top: 1050,
          display: "flex", flexDirection: "column", alignItems: "center",
        }}>
          <KineticLine
            words={[
              { text: "INVEST", speed: 1.2, color: BURGUNDY, bold: true },
              { text: "in", speed: 0.6, color: CHARCOAL },
              { text: "FLAVOR.", speed: 1.5, color: BURGUNDY, bold: true },
            ]}
            delay={6}
            fontSize={85}
            fontFamily={playfair}
            baseColor={CHARCOAL}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }}
          />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk43" />
        <DriftFragments frame={fl} count={8} seed="df3" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════════════════════════
export const IterRM4Wine: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, #b8b8b8 0%, #a0a0a0 40%, #888888 100%)",
      overflow: "hidden",
    }}>
      {/* Per-scene darkening overlay */}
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

      {/* Transition FX */}
      <LightLeak progress={interpolate(frame, [0, 15, 35], [0, 0.3, 0], { extrapolateRight: "clamp" })} color={ROSE} />
      <ScanLineFlash progress={interpolate(frame, [44, 50], [0, 0.25], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />
      <ScanLineFlash progress={interpolate(frame, [94, 100], [0, 0.25], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })} />

      <Grain opacity={0.03} />
      <Vignette i={0.45} />
    </AbsoluteFill>
  );
};
