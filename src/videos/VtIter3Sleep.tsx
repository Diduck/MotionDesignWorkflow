/**
 * VtIter3Sleep — "You sleep 5 hours" (velvet-throne)
 * Iteration 3: VT-ITER1+ITER2 lessons — separated body parts, large figures,
 * figure-to-frame ratio y≥1580, better contrast, top-quarter text
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ScanLineFlash, ChromaticAberration } from "../lib/effects";
import { CharStagger, sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });

// ─── PALETTE ────────────────────────────────────────────────────────────────
const BG = "#0d0520";
const BG_MID = "#4a1a6b";
const BG_LIGHT = "#6b3fa0";
const SIL = "#0d0d1a";
const SIL_MID = "#201540";   // 30% lighter for lit faces
const SIL_LIGHT = "#2d1e55"; // for highlights on 3D surfaces
const HL = "#b8a0d4";
const ACCENT = "#5c2d91";
const ACCENT_DK = "#3d1566";
const FG = "#ffffff";
const SEC = "#e8e0f0";

const FPS = 24;

// ─── CAMERA ─────────────────────────────────────────────────────────────────
const useCam = (f: number, s: string) => ({
  wX: noise2D(`${s}X`, f * 0.012, 0) * 10,
  wY: noise2D(`${s}Y`, f * 0.01, 0.5) * 7,
  wR: noise2D(`${s}R`, f * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(f * 0.05) * 0.003,
});

const px = (z: number, c: { wX: number; wY: number }, ex = "") => {
  const fac = [0.15, 0.3, 0.55, 0, -0.3];
  return `translate(${c.wX * (fac[z] ?? 0)}px, ${c.wY * (fac[z] ?? 0)}px) ${ex}`;
};

// ─── S1 HERO: Throne figure with SEPARATED body parts ──────────────────────
const ThroneKing: React.FC<{ f: number }> = ({ f }) => {
  const eg = 0.45 + Math.sin(f * 0.06) * 0.05;
  const floatY = Math.sin(f * 0.13) * 2;

  return (
    <svg viewBox="0 0 620 1200" width={620} height={1200} style={{ transform: `translateY(${floatY}px)` }}>
      <defs>
        <linearGradient id="vt3-thr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.8" />
          <stop offset="100%" stopColor={ACCENT_DK} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="vt3-stp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SEC} />
          <stop offset="100%" stopColor="#c8c0d8" />
        </linearGradient>
        <filter id="vt3-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={HL} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="0" stdDeviation="24" floodColor={HL} floodOpacity="0.2" />
        </filter>
      </defs>

      {/* ── ISOMETRIC STEPS (4 levels) ── */}
      <polygon points="80,1050 310,1110 540,1050 310,990" fill="url(#vt3-stp)" />
      <polygon points="80,1050 310,1110 310,1140 80,1080" fill={ACCENT_DK} />
      <polygon points="310,1110 540,1050 540,1080 310,1140" fill={ACCENT} opacity="0.5" />

      <polygon points="120,990 310,1045 500,990 310,935" fill="url(#vt3-stp)" />
      <polygon points="120,990 310,1045 310,1070 120,1015" fill={ACCENT_DK} />
      <polygon points="310,1045 500,990 500,1015 310,1070" fill={ACCENT} opacity="0.5" />

      <polygon points="155,935 310,985 465,935 310,885" fill="url(#vt3-stp)" />
      <polygon points="155,935 310,985 310,1005 155,955" fill={ACCENT_DK} />
      <polygon points="310,985 465,935 465,955 310,1005" fill={ACCENT} opacity="0.5" />

      <polygon points="190,885 310,930 430,885 310,840" fill="url(#vt3-stp)" />
      <polygon points="190,885 310,930 310,948 190,903" fill={ACCENT_DK} />

      {/* ── THRONE CHAIR (3D) ── */}
      {/* Back panel */}
      <path d="M210 480 L310 440 L410 480 L410 830 L310 870 L210 830 Z" fill="url(#vt3-thr)" />
      <path d="M210 480 L310 440 L310 870 L210 830 Z" fill={ACCENT_DK} opacity="0.7" />
      {/* Top edge */}
      <path d="M210 480 L310 440 L410 480 L310 520 Z" fill={BG_LIGHT} opacity="0.4" />
      {/* Left armrest */}
      <rect x="175" y="660" width="55" height="18" rx="4" fill={ACCENT_DK} />
      <rect x="175" y="655" width="55" height="8" rx="3" fill={BG_LIGHT} opacity="0.35" />
      {/* Right armrest */}
      <rect x="390" y="660" width="55" height="18" rx="4" fill={ACCENT} opacity="0.6" />
      <rect x="390" y="655" width="55" height="8" rx="3" fill={BG_LIGHT} opacity="0.35" />

      {/* ── FIGURE — SEPARATED BODY PARTS ── */}

      {/* HEAD (separate) */}
      <ellipse cx="310" cy="470" rx="42" ry="48" fill={SIL} />
      <ellipse cx="302" cy="462" rx="18" ry="24" fill={SIL_MID} opacity="0.15" />
      <path d="M268 440 L352 440 L345 425 L275 425 Z" fill={SIL} />

      {/* TORSO (separate, trapezoid) */}
      <path d="M255 530 L245 600 L250 680 L275 740 L310 755 L345 740 L370 680 L375 600 L365 530 Z"
        fill={SIL} />
      <path d="M255 530 L245 600 L250 660 L310 660 L310 530 Z" fill={SIL_MID} opacity="0.18" />
      {/* V-neck collar */}
      <path d="M280 535 L310 580 L340 535" fill="none" stroke={HL} strokeWidth="2" opacity={eg} />
      {/* Lapels */}
      <path d="M280 535 L265 565 L285 590" fill="none" stroke={HL} strokeWidth="1.5" opacity={eg * 0.8} />
      <path d="M340 535 L355 565 L335 590" fill="none" stroke={HL} strokeWidth="1.5" opacity={eg * 0.8} />
      {/* Tie */}
      <path d="M310 545 L305 595 L310 615 L315 595 Z" fill={ACCENT} opacity="0.35" />

      {/* LEFT ARM (separate, resting on armrest) — GAP from torso */}
      <path d="M245 570 L218 620 L195 665 L205 670 L230 630 L250 585"
        fill={SIL} stroke={SIL} strokeWidth="3" strokeLinejoin="round" />
      <path d="M218 620 L195 665" stroke={HL} strokeWidth="1.5" opacity={eg * 0.7} />

      {/* RIGHT ARM (separate) */}
      <path d="M375 570 L402 620 L425 665 L415 670 L390 630 L370 585"
        fill={SIL} stroke={SIL} strokeWidth="3" strokeLinejoin="round" />
      <path d="M402 620 L425 665" stroke={HL} strokeWidth="1.5" opacity={eg * 0.7} />

      {/* LEFT LEG (separate, crossed over) */}
      <path d="M280 750 L310 800 L350 860 L380 900"
        fill="none" stroke={SIL} strokeWidth="28" strokeLinecap="round" />
      <path d="M280 750 L310 800 L350 860"
        fill="none" stroke={HL} strokeWidth="1.2" opacity={eg * 0.5} />

      {/* RIGHT LEG (separate, under) */}
      <path d="M340 750 L310 810 L270 870 L240 910"
        fill="none" stroke={SIL} strokeWidth="28" strokeLinecap="round" />
      <path d="M340 750 L310 810 L270 870"
        fill="none" stroke={HL} strokeWidth="1.2" opacity={eg * 0.5} />

      {/* TORSO edge glow */}
      <path d="M255 530 L245 600 L250 680 L275 740 L310 755 L345 740 L370 680 L375 600 L365 530 Z"
        fill="none" stroke={HL} strokeWidth="1.5" opacity={eg * 0.6} filter="url(#vt3-glow)" />

      {/* Floor shadow */}
      <ellipse cx="310" cy="1130" rx="200" ry="28" fill="#12082a" opacity="0.6" />
    </svg>
  );
};

// ─── S2 HERO: Thinker on broken pillow/bed (sleep deprivation) ──────────────
const SleeplessThinker: React.FC<{ f: number }> = ({ f }) => {
  const eg = 0.4 + Math.sin(f * 0.07) * 0.05;

  return (
    <svg viewBox="0 0 560 1100" width={560} height={1100}>
      <defs>
        <filter id="vt3-th-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HL} floodOpacity="0.45" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HL} floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Broken bed/pillow shape */}
      <ellipse cx="280" cy="780" rx="180" ry="60" fill={ACCENT_DK} opacity="0.5" />
      <path d="M120 750 Q200 700, 280 750 Q360 800, 440 750 L460 790 Q360 840, 280 790 Q200 740, 100 790 Z"
        fill={ACCENT} opacity="0.35" />

      {/* ── FIGURE — SEPARATED PARTS (sitting hunched, head on hand) ── */}

      {/* HEAD */}
      <ellipse cx="290" cy="370" rx="40" ry="45" fill={SIL} />
      <ellipse cx="283" cy="363" rx="17" ry="22" fill={SIL_MID} opacity="0.15" />

      {/* TORSO (hunched forward) */}
      <path d="M250 430 L240 510 L245 580 L260 640 L290 665 L320 640 L335 580 L340 510 L330 430 Z"
        fill={SIL} />
      <path d="M250 430 L240 510 L245 560 L290 560 L290 430 Z" fill={SIL_MID} opacity="0.18" />
      {/* Collar */}
      <path d="M265 435 L290 475 L315 435" fill="none" stroke={HL} strokeWidth="1.8" opacity={eg} />

      {/* RIGHT ARM (chin on hand — Thinker pose) */}
      <path d="M330 480 L355 530 L365 580 L360 620"
        fill="none" stroke={SIL} strokeWidth="22" strokeLinecap="round" />
      {/* Hand under chin */}
      <path d="M310 395 L340 415 L355 430 L350 445 L330 435"
        fill={SIL} />
      <path d="M340 415 L355 430" stroke={HL} strokeWidth="1.5" opacity={eg} />

      {/* LEFT ARM (hanging down) */}
      <path d="M250 480 L225 550 L215 630 L220 680"
        fill="none" stroke={SIL} strokeWidth="20" strokeLinecap="round" />
      <path d="M225 550 L215 630" stroke={HL} strokeWidth="1" opacity={eg * 0.5} />

      {/* LEFT LEG (seated on bed) */}
      <path d="M270 660 L250 740 L240 820 L235 870"
        fill="none" stroke={SIL} strokeWidth="26" strokeLinecap="round" />
      <path d="M250 740 L240 820" stroke={HL} strokeWidth="1" opacity={eg * 0.4} />

      {/* RIGHT LEG */}
      <path d="M310 660 L335 740 L345 820 L350 870"
        fill="none" stroke={SIL} strokeWidth="26" strokeLinecap="round" />

      {/* Z's floating (sleep deprivation) */}
      {[0, 1, 2].map((i) => {
        const zDelay = i * 12;
        const zProgress = Math.max(0, Math.min(1, (f - zDelay) / 20));
        const zY = 350 - i * 40 - zProgress * 30;
        const zX = 350 + i * 25;
        const zOp = zProgress > 0 ? Math.sin(zProgress * Math.PI) * 0.4 : 0;
        const zSize = 18 + i * 6;
        return (
          <text key={i} x={zX} y={zY} fontSize={zSize} fontFamily={inter} fontWeight="700"
            fill={HL} opacity={zOp}>Z</text>
        );
      })}

      {/* Edge glow */}
      <path d="M250 430 L240 510 L245 580 L260 640 L290 665 L320 640 L335 580 L340 510 L330 430 Z"
        fill="none" stroke={HL} strokeWidth="1.5" opacity={eg * 0.6} filter="url(#vt3-th-glow)" />

      {/* Floor shadow */}
      <ellipse cx="280" cy="900" rx="170" ry="22" fill="#12082a" opacity="0.5" />
    </svg>
  );
};

// ─── S3 HERO: Worker at desk with clock ─────────────────────────────────────
const ExhaustedWorker: React.FC<{ f: number }> = ({ f }) => {
  const eg = 0.4 + Math.sin(f * 0.06) * 0.05;
  const bob = Math.sin(f * 0.25) * 1;

  return (
    <svg viewBox="0 0 620 1100" width={620} height={1100}>
      <defs>
        <filter id="vt3-dsk-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={HL} floodOpacity="0.4" />
          <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={HL} floodOpacity="0.15" />
        </filter>
      </defs>

      {/* ── DESK (isometric 3D) ── */}
      <polygon points="60,640 310,710 560,640 310,570" fill={SIL_MID} />
      <polygon points="60,640 310,710 310,735 60,665" fill={SIL} />
      <polygon points="310,710 560,640 560,665 310,735" fill={SIL_LIGHT} opacity="0.5" />
      {/* Legs */}
      <rect x="95" y="665" width="12" height="240" fill={SIL} />
      <rect x="515" y="655" width="12" height="250" fill={SIL} />

      {/* Monitor */}
      <rect x="120" y="460" width="150" height="110" rx="6" fill={SIL} />
      <rect x="128" y="468" width="134" height="94" rx="3" fill={SIL_MID} opacity="0.6" />
      <rect x="180" y="570" width="30" height="70" fill={SIL} />
      {/* Screen content (dim graph line) */}
      <path d="M140 520 L170 510 L200 530 L230 490 L250 520"
        fill="none" stroke={HL} strokeWidth="1.5" opacity="0.3" />

      {/* Paper stack (3D, larger) */}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={330 + i * 2} y={540 - i * 10} width={65} height={8} rx={1}
          fill={i % 2 === 0 ? SEC : HL} opacity={0.35 + i * 0.04} />
      ))}

      {/* Coffee mug */}
      <rect x="78" y="605" width="24" height="32" rx="4" fill={SIL} />
      <path d="M102 610 Q115 618, 102 628" fill="none" stroke={SIL} strokeWidth="2.5" />

      {/* ── FIGURE — SEPARATED PARTS (hunched typing) ── */}
      <g transform={`translate(0, ${bob})`}>
        {/* HEAD */}
        <ellipse cx="420" cy="310" rx="38" ry="42" fill={SIL} />
        <ellipse cx="413" cy="304" rx="16" ry="20" fill={SIL_MID} opacity="0.14" />
        <path d="M382 285 L458 285 L452 270 L388 270 Z" fill={SIL} />

        {/* TORSO (hunched) */}
        <path d="M380 370 L370 440 L375 520 L390 570 L420 590 L450 570 L465 520 L470 440 L460 370 Z"
          fill={SIL} />
        <path d="M380 370 L370 440 L375 500 L420 500 L420 370 Z" fill={SIL_MID} opacity="0.16" />
        {/* Collar */}
        <path d="M398 375 L420 415 L442 375" fill="none" stroke={HL} strokeWidth="1.8" opacity={eg} />

        {/* LEFT ARM (reaching keyboard) */}
        <path d="M375 430 L340 520 L310 590 L320 610"
          fill="none" stroke={SIL} strokeWidth="20" strokeLinecap="round" />
        <path d="M340 520 L310 590" stroke={HL} strokeWidth="1" opacity={eg * 0.5} />

        {/* RIGHT ARM */}
        <path d="M465 430 L490 510 L500 580 L490 600"
          fill="none" stroke={SIL} strokeWidth="20" strokeLinecap="round" />

        {/* EDGE GLOW torso */}
        <path d="M380 370 L370 440 L375 520 L390 570 L420 590 L450 570 L465 520 L470 440 L460 370 Z"
          fill="none" stroke={HL} strokeWidth="1.5" opacity={eg * 0.55} filter="url(#vt3-dsk-glow)" />
      </g>

      {/* Chair seat (isometric) */}
      <path d="M370 620 L420 645 L470 620 L420 595 Z" fill={SIL} />
      <rect x="416" y="645" width="8" height="150" fill={SIL} />
      {/* Wheels */}
      <circle cx="395" cy="805" r="10" fill={SIL} />
      <circle cx="445" cy="805" r="10" fill={SIL} />
      <path d="M395 805 L420 795 L445 805" fill="none" stroke={SIL} strokeWidth="3" />

      {/* LEFT LEG (seated) */}
      <path d="M400 590 L380 680 L370 770 L360 830"
        fill="none" stroke={SIL} strokeWidth="24" strokeLinecap="round" />
      {/* RIGHT LEG */}
      <path d="M440 590 L460 680 L470 770 L480 830"
        fill="none" stroke={SIL} strokeWidth="24" strokeLinecap="round" />

      {/* Floor shadow */}
      <ellipse cx="350" cy="920" rx="220" ry="25" fill="#12082a" opacity="0.5" />
    </svg>
  );
};

// ─── LARGE CLOCK BG ─────────────────────────────────────────────────────────
const BigClock: React.FC<{ f: number }> = ({ f }) => {
  const hr = f * (2 / FPS) * 6;
  return (
    <svg viewBox="0 0 700 700" width={700} height={700} style={{ opacity: 0.4 }}>
      <circle cx="350" cy="350" r="320" fill="none" stroke={HL} strokeWidth="4" opacity="0.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 - 90) * Math.PI / 180;
        return <line key={i} x1={350 + 280 * Math.cos(a)} y1={350 + 280 * Math.sin(a)}
          x2={350 + 305 * Math.cos(a)} y2={350 + 305 * Math.sin(a)}
          stroke={HL} strokeWidth="3" opacity="0.6" />;
      })}
      <line x1="350" y1="350" x2="350" y2="180" stroke={HL} strokeWidth="4" strokeLinecap="round"
        transform={`rotate(${300 + hr * 0.08} 350 350)`} />
      <line x1="350" y1="350" x2="350" y2="120" stroke={HL} strokeWidth="2.5" strokeLinecap="round"
        transform={`rotate(${60 + hr} 350 350)`} />
      <circle cx="350" cy="350" r="7" fill={HL} />
    </svg>
  );
};

// ─── THREAD: Sleep debt counter (grows across scenes) ───────────────────────
const SleepDebt: React.FC<{ frame: number }> = ({ frame }) => {
  const debt = interpolate(frame, [0, 48, 96, 144], [0, 3, 7, 12], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const op = interpolate(frame, [12, 24, 130, 144], [0, 0.35, 0.35, 0.1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const barW = interpolate(frame, [0, 144], [0, 900], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  if (op < 0.01) return null;

  return (
    <div style={{
      position: "absolute", left: 90, bottom: 180, zIndex: 12, opacity: op,
    }}>
      {/* Bar */}
      <div style={{
        width: barW, height: 4, borderRadius: 2,
        background: `linear-gradient(90deg, ${ACCENT}, ${HL})`,
        filter: `drop-shadow(0 0 6px ${HL}) drop-shadow(0 0 15px rgba(184,160,212,0.3))`,
      }} />
      {/* Label */}
      <div style={{
        fontFamily: inter, fontSize: 18, fontWeight: 700, color: HL,
        marginTop: 8, opacity: 0.6,
      }}>
        sleep debt: {Math.floor(debt)}h
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
//  SCENES
// ═══════════════════════════════════════════════════════════════════════════

const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 0, E = 48, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const oP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oB = interpolate(oP, [0, 1], [10, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.15, 1]);
  const oX = interpolate(oP, [0, 1], [40, 0]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xS = interpolate(xP, [0, 1], [1, 2.5]);
  const xPX = interpolate(xP, [0, 1], [0, -400]);
  const xO = interpolate(xP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCam(frame, "vt3c1");

  const hP = sp(fl, 2, FPS, SPRINGS.heavy);
  const hS = interpolate(hP, [0, 1], [0.85, 1]);
  const hO = interpolate(hP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const cO = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cXO = interpolate(fl, [E - S - 12, E - S - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cXS = interpolate(fl, [E - S - 12, E - S - 4], [1, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      filter: `blur(${oB}px)`,
      transform: `scale(${oS * xS * cam.wZ}) translate(${cam.wX + oX + xPX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xO,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: px(0, cam) }}>
        <Ghost t="SLEEP" f={fl} s="vt3g1" fs={350} x={-40} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z2 — hero (LARGE: top=350, h=1200 → bottom=1550, with steps extending to ~1580+) */}
      <div style={{
        position: "absolute", left: 540 - 310, top: 350,
        transform: px(2, cam, `scale(${hS})`), opacity: hO,
      }}>
        <ThroneKing f={fl} />
      </div>

      {/* Z3 — text TOP QUARTER */}
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 86, top: 280, maxWidth: 800,
          opacity: Math.min(cO, cXO), transform: `scale(${cXS})`, transformOrigin: "center center",
        }}>
          <ChromaticAberration intensity={interpolate(fl, [6, 12, 18], [0, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger text="You sleep 5 hours" delay={4} charGap={1} fontSize={52} fontWeight={700}
              fontFamily={inter} color={FG} from="bottom" springConfig={SPRINGS.snappy} />
          </ChromaticAberration>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: px(4, cam) }}>
        <Bokeh f={fl} n={4} c={HL} sd="vt3bk1" />
        <Dots f={fl} n={8} c={HL} sd="vt3dt1" />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 44, E = 96, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const oP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oB = interpolate(oP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oSc = interpolate(oP, [0, 1], [0.8, 1]);

  const xP = interpolate(fl, [E - S - 10, E - S], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const xS = interpolate(xP, [0, 1], [1, 2.2]);
  const xPX = interpolate(xP, [0, 1], [0, -300]);
  const xO = interpolate(xP, [0, 0.8, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cam = useCam(frame, "vt3c2");

  const fP = sp(fl, 3, FPS, SPRINGS.heavy);
  const fS = interpolate(fP, [0, 1], [0.7, 1]);
  const fO = interpolate(fP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const cO = interpolate(fl, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cXO = interpolate(fl, [E - S - 12, E - S - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 45% 62%, #3d1566, #1a0a3d, #0d0520)",
      filter: `blur(${oB}px)`,
      transform: `scale(${oSc * xS * cam.wZ}) translate(${cam.wX + xPX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      opacity: xO,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: px(0, cam) }}>
        <Ghost t="SCORE" f={fl} s="vt3g2" fs={250} x={-30} y={500} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z2 — thinker (top=380, h=1100 → bottom=1480) */}
      <div style={{
        position: "absolute", left: 540 - 280, top: 380,
        transform: px(2, cam, `scale(${fS})`), opacity: fO,
      }}>
        <SleeplessThinker f={fl} />
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 86, top: 300, maxWidth: 800,
          opacity: Math.min(cO, cXO),
        }}>
          <CharStagger text="Your body keeps score" delay={4} charGap={1} fontSize={50} fontWeight={700}
            fontFamily={inter} color={FG} from="bottom" springConfig={SPRINGS.snappy} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: px(4, cam) }}>
        <Bokeh f={fl} n={4} c={HL} sd="vt3bk2" />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 92, E = 144, fl = frame - S;
  if (fl < 0 || fl > E - S + 8) return null;

  const oP = sp(fl, 0, FPS, { stiffness: 60, damping: 14, mass: 1.5 });
  const oB = interpolate(oP, [0, 1], [8, 0], { extrapolateRight: "clamp" });
  const oSc = interpolate(oP, [0, 1], [0.8, 1]);

  const cam = useCam(frame, "vt3c3");

  const clkP = sp(fl, 2, FPS, SPRINGS.heavy);
  const clkS = interpolate(clkP, [0, 1], [0.8, 1]);
  const clkO = interpolate(clkP, [0, 0.3], [0, 0.4], { extrapolateRight: "clamp" });

  const dP = sp(fl, 4, FPS, SPRINGS.heavy);
  const dY = interpolate(dP, [0, 1], [60, 0]);
  const dO = interpolate(dP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const cO = interpolate(fl, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 55% 48%, #4a1a6b, #2a0845, #1a0530)",
      filter: `blur(${oB}px)`,
      transform: `scale(${oSc * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <div style={{ position: "absolute", inset: 0, transform: px(0, cam) }}>
        <Ghost t="DUE" f={fl} s="vt3g3" fs={300} x={-20} y={480} c="rgba(184,160,212,0.03)" fontFamily={inter} />
      </div>

      {/* Z1 — clock bg (700px, centered on worker) */}
      <div style={{
        position: "absolute", left: 540 - 350, top: 350,
        transform: px(1, cam, `scale(${clkS})`), opacity: clkO,
      }}>
        <BigClock f={fl} />
      </div>

      {/* Z2 — desk worker (top=380, h=1100 → bottom=1480) */}
      <div style={{
        position: "absolute", left: 540 - 310, top: 380,
        transform: px(2, cam, `translateY(${dY}px)`), opacity: dO,
      }}>
        <ExhaustedWorker f={fl} />
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{
          position: "absolute", left: 86, top: 280, maxWidth: 800, opacity: cO,
        }}>
          <ChromaticAberration intensity={interpolate(fl, [10, 16, 22], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <CharStagger text="The bill always comes due" delay={6} charGap={1} fontSize={48} fontWeight={700}
              fontFamily={inter} color={FG} from="bottom" springConfig={SPRINGS.snappy} />
          </ChromaticAberration>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: px(4, cam) }}>
        <Bokeh f={fl} n={4} c={HL} sd="vt3bk3" />
        <Dots f={fl} n={6} c={HL} sd="vt3dt3" />
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
export const VtIter3Sleep: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 58%, ${BG_MID}, #2a0845, ${BG})`,
      overflow: "hidden",
    }}>
      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />

      <SleepDebt frame={frame} />

      <LightLeak progress={interpolate(frame, [0, 20, 40], [0, 0.12, 0], { extrapolateRight: "clamp" })} color={HL} />
      <ScanLineFlash progress={interpolate(frame, [42, 48], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <ScanLineFlash progress={interpolate(frame, [90, 96], [0, 0.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Grain opacity={0.04} />
      <Vignette i={0.6} />
      <EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
    </AbsoluteFill>
  );
};
