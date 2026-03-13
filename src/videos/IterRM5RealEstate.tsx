/**
 * IterRM5RealEstate — "Spaces That Define You" (Rose Mask template)
 * Iteration 5: All RM1-4 lessons applied + variety vs RM4:
 * - Scene 1: Visual top-right DIAGONAL, text bottom full-width (SplitReveal)
 * - Scene 2: Fragment mask FULL-BLEED bg, text CENTER overlaid (TextScramble)
 * - Scene 3: Sphere top-left, text bottom-right diagonal (PerspectiveTilt)
 * - Camera: swing-right, zoom-out, drop-UP (all different from RM4)
 * - RM4 fixes: fast camera entry (stiffness 120+), narrow streaks (100px), profile max 420px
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
  SplitReveal, TextScramble, PerspectiveTilt,
  sp, SPRINGS,
} from "../lib/toolkit";

const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["700", "900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["400", "600"], subsets: ["latin"] });

const ROSE = "#b85070";
const BURGUNDY = "#6b1530";
const CHARCOAL = "#2a2a2a";
const WHITE = "#ffffff";
const FPS = 24;

// ─── CAMERA (RM4: fast entry stiffness 120+) ────────────────────────────────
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

// ─── LIGHT STREAKS (RM4: 80-120px, narrower) ────────────────────────────────
const DiagonalStreaks: React.FC<{ frame: number; seed: string }> = ({ frame, seed }) => (
  <>
    {[0, 1].map((i) => {
      const baseX = -100 + i * 500;
      const drift = noise2D(`${seed}${i}`, frame * 0.005, 0) * 25;
      return (
        <div key={i} style={{
          position: "absolute", left: baseX + drift, top: -200,
          width: 100, height: 2400, transform: "rotate(30deg)",
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.12), transparent)",
          pointerEvents: "none",
        }} />
      );
    })}
  </>
);

// ─── VOLUMETRIC MASK — Anatomical (RM3 rules) ──────────────────────────────
const VolumetricMask: React.FC<{
  width: number; height: number; frame: number; variant: "whole" | "fragment";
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
        <radialGradient id={`mb5-${variant}`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8c0d0" stopOpacity={0.95} />
          <stop offset="50%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0.6} />
        </radialGradient>
        <radialGradient id={`mh5-${variant}`} cx="30%" cy="25%" r="40%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.3} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`ms5-${variant}`} cx="50%" cy="40%" r="35%">
          <stop offset="0%" stopColor={BURGUNDY} stopOpacity={0.3} />
          <stop offset="100%" stopColor={BURGUNDY} stopOpacity={0} />
        </radialGradient>
        <filter id={`ssg5-${variant}`}><feGaussianBlur stdDeviation="20" /></filter>
      </defs>
      <ellipse cx="200" cy="260" rx="150" ry="210"
        fill={ROSE} opacity={0.15} filter={`url(#ssg5-${variant})`} />

      {variant === "whole" && (
        <>
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mb5-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill={`url(#mh5-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 C240 490, 275 465, 300 435 C325 400, 342 360, 350 320 C362 260, 360 200, 340 140 C315 70, 245 25, 200 25Z"
            fill="none" stroke={WHITE} strokeWidth={2.5} opacity={rimPulse} />
          <path d="M130 90 Q200 65, 270 90" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
          <ellipse cx="148" cy="195" rx="38" ry="22" fill={`url(#ms5-${variant})`} />
          <ellipse cx="252" cy="195" rx="38" ry="22" fill={`url(#ms5-${variant})`} />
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
          <path d="M100 435 Q150 460, 200 470 Q250 460, 300 435" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={2} />
        </>
      )}

      {variant === "fragment" && (
        <>
          {/* Left half intact */}
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 L200 25Z"
            fill={`url(#mb5-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 L200 25Z"
            fill={`url(#mh5-${variant})`} />
          <path d="M200 25 C155 25, 85 70, 60 140 C40 200, 38 260, 50 320 C58 360, 75 400, 100 435 C125 465, 160 490, 200 500 L200 25Z"
            fill="none" stroke={WHITE} strokeWidth={2} opacity={rimPulse} />
          {/* Left eye socket */}
          <ellipse cx="148" cy="195" rx="35" ry="20" fill="rgba(0,0,0,0.25)" />
          {/* Right half fragments */}
          {Array.from({ length: 22 }, (_, i) => {
            const bx = 210 + random(`r5fx${i}`) * 180;
            const by = 40 + random(`r5fy${i}`) * 430;
            const sz = 20 + random(`r5fs${i}`) * 30;
            const drift = frame > 3 ? noise2D(`r5fd${i}`, frame * 0.01, i) * 22 * Math.min(1, (frame - 3) / 12) : 0;
            const rot = random(`r5fr${i}`) * 360 + frame * (0.5 + random(`r5frs${i}`) * 1.5);
            return (
              <g key={i} transform={`translate(${bx + drift}, ${by + drift * 0.4}) rotate(${rot})`}>
                <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={2}
                  fill={i % 3 === 0 ? ROSE : i % 3 === 1 ? BURGUNDY : "#d4a0b0"}
                  opacity={0.5 + random(`r5fo${i}`) * 0.3} />
                <rect x={-sz / 2} y={-sz / 2} width={sz * 0.35} height={sz} rx={2}
                  fill="rgba(255,255,255,0.15)" />
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
};

// ─── PORCELAIN SPHERE ───────────────────────────────────────────────────────
const PorcelainSphere: React.FC<{ size: number; frame: number }> = ({ size, frame }) => {
  const glow = 0.3 + Math.sin(frame * 0.06) * 0.1;
  return (
    <svg viewBox="0 0 400 400" width={size} height={size}
      style={{ filter: "drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))" }}>
      <defs>
        <radialGradient id="sp5b" cx="35%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#f0d8e0" stopOpacity={0.95} />
          <stop offset="40%" stopColor={ROSE} stopOpacity={0.85} />
          <stop offset="80%" stopColor={BURGUNDY} stopOpacity={0.7} />
          <stop offset="100%" stopColor="#2a0a15" stopOpacity={0.5} />
        </radialGradient>
        <radialGradient id="sp5h" cx="28%" cy="22%" r="30%">
          <stop offset="0%" stopColor={WHITE} stopOpacity={0.4} />
          <stop offset="100%" stopColor={WHITE} stopOpacity={0} />
        </radialGradient>
        <filter id="sp5g"><feGaussianBlur stdDeviation="15" /></filter>
      </defs>
      <circle cx="200" cy="200" r="180" fill={ROSE} opacity={0.1} filter="url(#sp5g)" />
      <circle cx="200" cy="200" r="170" fill="url(#sp5b)" />
      <circle cx="200" cy="200" r="170" fill="url(#sp5h)" />
      <circle cx="200" cy="200" r="80" fill={ROSE} opacity={glow * 0.3} />
      {["M120 100 Q160 130, 140 180", "M250 80 Q280 130, 260 190", "M100 250 Q140 280, 170 320"].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
      ))}
      <circle cx="200" cy="200" r="170" fill="none" stroke={WHITE} strokeWidth={1.5}
        opacity={0.15 + Math.sin(frame * 0.06) * 0.05} />
      <circle cx="155" cy="140" r="20" fill="rgba(255,255,255,0.25)" />
      <circle cx="130" cy="165" r="8" fill="rgba(255,255,255,0.15)" />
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
//  SCENE 1 — "Your HOME isn't SHELTER." — Visual top-right diagonal, text BOTTOM
//  CAMERA: Swing from RIGHT (RM4: stiffness 120+ for fast entry)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 50;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // RM4 fix: fast camera entry (stiffness 120, not 60)
  const swingP = sp(fl, 0, FPS, { stiffness: 120, damping: 16, mass: 1 });
  const swingX = interpolate(swingP, [0, 1], [60, 0]);
  const swingBlur = interpolate(swingP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "r1");
  const pushIn = interpolate(fl, [0, E - S], [1.0, 1.06], { extrapolateRight: "clamp" });
  const maskP = sp(fl, 2, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${swingBlur + xP * 6}px)`,
      transform: `scale(${pushIn * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX + swingX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "70% 25%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: -40, top: 700,
          fontFamily: playfair, fontSize: 320, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>HOME</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="r1s" />
      </div>

      {/* Z2 VISUAL — top-right diagonal position */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", right: -30, top: 80,
          transform: `rotate(-8deg) scale(${interpolate(maskP, [0, 1], [0.5, 1])})`,
          opacity: interpolate(maskP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={520} height={720} frame={fl} variant="whole" />
        </div>
      </div>

      {/* Z3 TEXT — BOTTOM full-width (SplitReveal) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 80, bottom: 380 }}>
          <div style={{
            fontFamily: inter, fontSize: 42, fontWeight: 400, color: CHARCOAL,
            opacity: interpolate(sp(fl, 5, FPS, SPRINGS.gentle), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>Your</div>
        </div>
        <div style={{ position: "absolute", left: 80, bottom: 260 }}>
          <SplitReveal text="HOME" delay={7} fontSize={110} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} axis="vertical" distance={50}
            springConfig={SPRINGS.snappy}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
        <div style={{ position: "absolute", left: 80, bottom: 160 }}>
          <div style={{
            fontFamily: inter, fontSize: 38, fontWeight: 400, color: CHARCOAL,
            opacity: interpolate(sp(fl, 12, FPS, SPRINGS.gentle), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          }}>{"isn't"}</div>
        </div>
        <div style={{ position: "absolute", left: 80, bottom: 60 }}>
          <SplitReveal text="SHELTER." delay={14} fontSize={95} fontWeight={900}
            fontFamily={playfair} color={BURGUNDY} axis="horizontal"
            springConfig={SPRINGS.elastic}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={4} c={ROSE} sd="bk51" />
        <DriftFragments frame={fl} count={4} seed="r1f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "It's a STATEMENT." — Fragment mask FULL-BLEED bg, text CENTER
//  CAMERA: Zoom-out reveal (1.3→1.0)
// ═══════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 46, E = 100;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // RM4: fast entry
  const zoomP = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 1 });
  const zoomScale = interpolate(zoomP, [0, 1], [1.3, 1]);
  const zoomBlur = interpolate(zoomP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const xP = interpolate(fl, [E - S - 7, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });

  const cam = useCamera(frame, "r2");

  return (
    <AbsoluteFill style={{
      filter: `blur(${zoomBlur + xP * 6}px)`,
      transform: `scale(${zoomScale * (1 + xP * 1.5) * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      transformOrigin: "50% 50%",
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: 50, top: 400,
          fontFamily: playfair, fontSize: 280, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>STATE</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="r2s" />
      </div>

      {/* Z2 — Fragment mask LARGE, fills center (full-bleed feel) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, transform: pxT(2, cam) }}>
        <div style={{
          position: "absolute", left: "50%", top: "50%",
          transform: "translate(-50%, -50%)",
          opacity: interpolate(sp(fl, 1, FPS, SPRINGS.heavy), [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <VolumetricMask width={800} height={1100} frame={fl} variant="fragment" />
        </div>
      </div>

      {/* Z3 TEXT — CENTER overlaid on the fragment mask (TextScramble) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3 }}>
        <div style={{
          position: "absolute", left: 0, right: 0, top: 750, textAlign: "center",
        }}>
          <div style={{
            fontFamily: inter, fontSize: 44, fontWeight: 400, color: CHARCOAL,
            opacity: interpolate(sp(fl, 8, FPS, SPRINGS.gentle), [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            marginBottom: 8,
          }}>{"It's a"}</div>
          <TextScramble text="STATEMENT." delay={10} duration={18}
            fontSize={100} fontWeight={900} fontFamily={playfair}
            color={BURGUNDY} scrambleColor={ROSE}
            style={{ textShadow: "0 2px 12px rgba(107,21,48,0.3)" }} />
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk52" />
        <DriftFragments frame={fl} count={7} seed="r2f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "LIVE beyond WALLS." — Sphere top-left, text bottom-right diagonal
//  CAMERA: Drop UP from bottom
// ═══════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 96, E = 144;
  const fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  // RM4: fast entry — drop UP
  const dropP = sp(fl, 0, FPS, { stiffness: 120, damping: 16, mass: 1 });
  const dropY = interpolate(dropP, [0, 1], [80, 0]);
  const dropBlur = interpolate(dropP, [0, 1], [4, 0], { extrapolateRight: "clamp" });

  const cam = useCamera(frame, "r3");
  const sphereP = sp(fl, 2, FPS, SPRINGS.elastic);

  return (
    <AbsoluteFill style={{
      filter: `blur(${dropBlur}px)`,
      transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY + dropY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Z0 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(0, cam) }}>
        <div style={{
          position: "absolute", left: 200, top: 550,
          fontFamily: playfair, fontSize: 300, fontWeight: 900,
          color: "rgba(107,21,48,0.04)", whiteSpace: "nowrap",
        }}>LIVE</div>
      </div>

      {/* Z1 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(1, cam) }}>
        <DiagonalStreaks frame={fl} seed="r3s" />
      </div>

      {/* Z2 — Sphere TOP-LEFT (diagonal opposite of text) */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(2, cam), zIndex: 3 }}>
        <div style={{
          position: "absolute", left: 40, top: 180,
          transform: `scale(${interpolate(sphereP, [0, 1], [0.3, 1])})`,
          opacity: interpolate(sphereP, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <PorcelainSphere size={500} frame={fl} />
        </div>
      </div>

      {/* Z3 TEXT — BOTTOM-RIGHT diagonal (PerspectiveTilt) */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
        <div style={{ position: "absolute", right: 60, bottom: 350 }}>
          <PerspectiveTilt delay={4} axis="y" fromAngle={45} springConfig={SPRINGS.heavy}>
            <div style={{ textAlign: "right" }}>
              <div style={{
                fontFamily: playfair, fontSize: 105, fontWeight: 900,
                color: BURGUNDY, textShadow: "0 2px 12px rgba(107,21,48,0.3)", lineHeight: 1,
              }}>LIVE</div>
              <div style={{
                fontFamily: inter, fontSize: 40, fontWeight: 400,
                color: CHARCOAL, marginTop: 6,
              }}>beyond</div>
              <div style={{
                fontFamily: playfair, fontSize: 95, fontWeight: 900,
                color: BURGUNDY, textShadow: "0 2px 12px rgba(107,21,48,0.3)", lineHeight: 1, marginTop: 4,
              }}>WALLS.</div>
            </div>
          </PerspectiveTilt>
        </div>
      </div>

      {/* Z4 */}
      <div style={{ position: "absolute", inset: 0, transform: pxT(4, cam), zIndex: 5 }}>
        <Bokeh f={fl} n={5} c={ROSE} sd="bk53" />
        <DriftFragments frame={fl} count={6} seed="r3f" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════════════════════════
export const IterRM5RealEstate: React.FC = () => {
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

      <LightLeak progress={interpolate(frame, [0, 12, 30], [0, 0.25, 0], { extrapolateRight: "clamp" })} color={ROSE} />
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
