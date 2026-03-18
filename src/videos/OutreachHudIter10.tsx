/**
 * OutreachHudIter10 — "Les champignons communiquent par signaux électriques sous terre"
 * Outreach-HUD template, 6s (144f @ 24fps), 1080×1920 vertical
 *
 * Subject: mushrooms / mycelium / fungal network
 * Recognizable shapes: mushroom cap, network nodes+lines, globe with roots
 *
 * FINAL ITERATION — ALL ACCUMULATED FIXES (iter1-9):
 *  FIX1:  Frame 0 BRIGHT text (fontSize≥80, opacity 0.8+, accent color)
 *  FIX2:  10% margins: left/right CSS ≥248, top CSS ≥330
 *  FIX3:  No TextScramble — CharStagger, SplitReveal, Typewriter only
 *  FIX4:  Scene exit before enter — max 1-2f overlap. S3 circle mask fl=2
 *  FIX5:  SVG strokes ≥5px, solid cores ≥12px
 *  FIX6:  Ghost text opacity ≥0.14 (dark), ≥0.16 (light)
 *  FIX7:  Cursor opacity ≥0.25
 *  FIX8:  Headline overflow: fontSize*0.6*charCount ≤ 840px; accent ≥140px
 *  FIX9:  Exit blur ≤ 15px
 *  FIX10: Camera drift BOUNDED: Math.sin only, NO fl*N
 *  FIX11: Content distributed across 4 vertical zones (A/B/C/D) — NO dead zone >350px
 *  FIX12: Hero centered at viewport x≈540 (CSS cx≈660), size ≥600px
 *  FIX13: Lower-third opacity ≥0.4
 *  FIX14: Bokeh count ≥8 on dark, ≥6 on light
 *  FIX15: HUD code labels inside safe zone (right ≥120 in HudLayer)
 *  FIX16: Ghost text opacity raised to ≥0.14
 *  ITER-OH4: S1 enterOp=1, parent bg sync
 *  ITER-OH3: camera max 1.15/3px, last residual 0.15
 *  ITER-OH2: interpolateColors, varied choreo
 *  ITER-OH1: HUD ≥3px, cursors 80-120px
 *
 * DEAD ZONE FIX: Content spans FULL frame height via 4 zones (A/B/C/D) per scene.
 *
 * Signature: S1=HUD+swoosh+mushroom, S2=cursors+network, S3=inversion+circleMask+globe
 * Layouts: S1=LEFT, S2=CENTER, S3=RIGHT
 * Text reveals: S1=CharStagger, S2=SplitReveal, S3=Typewriter
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
  Easing,
  random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ScanLineFlash, ChromaticAberration,
} from "../lib/effects";
import { sp, SPRINGS } from "../lib/toolkit";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "900"], subsets: ["latin"] });
const { fontFamily: jetbrains } = loadJetBrains("normal", { weights: ["400"], subsets: ["latin"] });

// ─── PALETTE ───────────────────────────────────────────────────────────────
const BG_DARK = "#0a0a0f";
const BG_LIGHT = "#f4f0ea";
const TX_LIGHT = "#f4f0ea";
const TX_DARK = "#1a1a1a";
const RED = "#e04428";
const CYAN = "#00c8ff";
const AMBER = "#cc8833";
const PINK = "#cc4488";
const HUD_GRAY = "#555555";

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const PX = [0.15, 0.3, 0.55, 0, -0.3] as const;

// ─── HUD OVERLAY ───────────────────────────────────────────────────────────
const HudLayer: React.FC<{ frame: number; light?: boolean }> = ({ frame, light = false }) => {
  const pulse = (light ? 0.08 : 0.15) + Math.sin(frame * 0.06) * 0.03;
  const c = light ? "#999999" : HUD_GRAY;
  const ds = "drop-shadow(0 0 3px rgba(85,85,85,0.3))";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: pulse, pointerEvents: "none" }}>
      <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: "absolute", left: 30, top: 30, filter: ds }}>
        <path d="M 5 40 L 5 5 L 40 5" fill="none" stroke={c} strokeWidth={3} />
      </svg>
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: "absolute", right: 120, top: 30, filter: ds }}>
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={i * 18} y1={0} x2={i * 18 + 30} y2={80} stroke={c} strokeWidth={3} opacity={0.6} />
        ))}
      </svg>
      <div style={{ position: "absolute", right: 120, top: 400, fontFamily: jetbrains, fontSize: 24, color: c, transform: "rotate(90deg)", transformOrigin: "right top", whiteSpace: "nowrap", filter: ds }}>
        MYCO / NET / SIG
      </div>
      <div style={{ position: "absolute", left: 15, top: 300, width: 3, height: 200 * (0.3 + Math.sin(frame * 0.04) * 0.2), backgroundColor: c, borderRadius: 2, filter: ds }} />
      {/* Corner + scatter dots */}
      {[[80, 180], [900, 250], [200, 1700], [850, 1620]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 6, height: 6, borderRadius: "50%", backgroundColor: c, filter: ds }} />
      ))}
      {/* Bottom-left HUD bracket */}
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: "absolute", left: 30, bottom: 80, filter: ds }}>
        <path d="M 5 40 L 5 75 L 40 75" fill="none" stroke={c} strokeWidth={3} />
      </svg>
    </div>
  );
};

// ─── CURSOR ICON ───────────────────────────────────────────────────────────
const CursorIcon: React.FC<{ x: number; y: number; size: number; rot: number; opacity: number }> = ({ x, y, size, rot, opacity }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, opacity }}>
    <path d="M5 3l14 9-7 2-4 7z" fill="#ffffff" stroke="#ffffff" strokeWidth={0.5} />
  </svg>
);

// ─── MUSHROOM SVG ──────────────────────────────────────────────────────────
const MushroomVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  const breathe = 1 + Math.sin(fl * 0.06) * 0.015;
  const glow = 0.2 + Math.sin(fl * 0.08) * 0.08;
  // Spore particles floating up
  const spores = Array.from({ length: 6 }, (_, i) => ({
    sx: r + Math.sin(i * 1.2 + fl * 0.05) * r * 0.4,
    sy: r * 0.55 - (fl * 1.5 + i * 20) % (r * 0.8),
    op: 0.3 + Math.sin(fl * 0.1 + i) * 0.15,
  }));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", left: cx - r, top: cy - r, opacity, transform: `scale(${breathe})`, transformOrigin: "center" }}>
      <defs>
        <radialGradient id="mushGlow10">
          <stop offset="0%" stopColor={CYAN} stopOpacity={glow} />
          <stop offset="50%" stopColor={CYAN} stopOpacity={glow * 0.3} />
          <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={r} cy={r * 0.6} r={r * 0.7} fill="url(#mushGlow10)" />
      {/* Stem — thick rectangle */}
      <rect x={r - 30} y={r * 0.65} width={60} height={r * 0.7} rx={12}
        fill={CYAN} opacity={0.25} stroke={CYAN} strokeWidth={5} />
      {/* Cap — large dome */}
      <path d={`M ${r - r * 0.55} ${r * 0.65} Q ${r - r * 0.6} ${r * 0.1}, ${r} ${r * 0.08} Q ${r + r * 0.6} ${r * 0.1}, ${r + r * 0.55} ${r * 0.65} Z`}
        fill={CYAN} opacity={0.2} stroke={CYAN} strokeWidth={5} />
      {/* Cap spots */}
      <circle cx={r - r * 0.18} cy={r * 0.35} r={14} fill={CYAN} opacity={0.4} />
      <circle cx={r + r * 0.15} cy={r * 0.28} r={10} fill={CYAN} opacity={0.35} />
      <circle cx={r + r * 0.02} cy={r * 0.42} r={8} fill={CYAN} opacity={0.3} />
      {/* Solid core for blur resistance >=12px */}
      <circle cx={r} cy={r * 0.5} r={16} fill={CYAN} opacity={0.7} />
      {/* Gills under cap */}
      {[-30, -15, 0, 15, 30].map((dx, i) => (
        <line key={i} x1={r + dx} y1={r * 0.65} x2={r + dx * 0.6} y2={r * 0.55}
          stroke={CYAN} strokeWidth={2} opacity={0.3} />
      ))}
      {/* Root filaments going down — mycelium hint */}
      <path d={`M ${r - 15} ${r * 1.35} Q ${r - 60} ${r * 1.55}, ${r - 80} ${r * 1.7}`}
        fill="none" stroke={CYAN} strokeWidth={3} opacity={0.25} />
      <path d={`M ${r + 15} ${r * 1.35} Q ${r + 50} ${r * 1.5}, ${r + 90} ${r * 1.65}`}
        fill="none" stroke={CYAN} strokeWidth={3} opacity={0.25} />
      <path d={`M ${r} ${r * 1.35} Q ${r - 10} ${r * 1.6}, ${r - 30} ${r * 1.8}`}
        fill="none" stroke={CYAN} strokeWidth={2} opacity={0.2} />
      {/* Spore particles */}
      {spores.map((s, i) => (
        <circle key={i} cx={s.sx} cy={s.sy} r={4} fill={CYAN} opacity={s.op} />
      ))}
    </svg>
  );
};

// ─── NETWORK DIAGRAM SVG ──────────────────────────────────────────────────
const NetworkVisual: React.FC<{ fl: number; size: number; cx: number; cy: number; opacity: number }> = ({ fl, size, cx, cy, opacity }) => {
  const r = size / 2;
  // 8 nodes in organic positions (tree root pattern)
  const nodes = [
    { x: r * 0.3, y: r * 0.2 }, // top-left
    { x: r * 1.0, y: r * 0.15 }, // top-center
    { x: r * 1.65, y: r * 0.3 }, // top-right
    { x: r * 0.15, y: r * 0.85 }, // mid-left
    { x: r * 1.0, y: r * 0.7 }, // center (hub)
    { x: r * 1.8, y: r * 0.9 }, // mid-right
    { x: r * 0.5, y: r * 1.4 }, // bottom-left
    { x: r * 1.5, y: r * 1.5 }, // bottom-right
  ];
  // Connections (index pairs)
  const edges = [
    [0, 1], [1, 2], [0, 3], [1, 4], [2, 5],
    [3, 4], [4, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7],
  ];
  const drawP = interpolate(fl, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulsePhase = fl * 0.08;

  return (
    <svg width={size} height={size * 0.85} viewBox={`0 0 ${size} ${size * 0.85}`}
      style={{ position: "absolute", left: cx - r, top: cy - r * 0.425, opacity }}>
      <defs>
        <radialGradient id="netGlow10">
          <stop offset="0%" stopColor={RED} stopOpacity={0.15} />
          <stop offset="100%" stopColor={RED} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Central glow */}
      <circle cx={r} cy={r * 0.7} r={r * 0.6} fill="url(#netGlow10)" />
      {/* Connections — drawn progressively */}
      {edges.map(([a, b], i) => {
        const edgeProgress = interpolate(drawP, [i / edges.length, Math.min((i + 1) / edges.length, 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const na = nodes[a];
        const nb = nodes[b];
        // Midpoint curve for organic feel
        const mx = (na.x + nb.x) / 2 + Math.sin(i * 2.1) * 15;
        const my = (na.y + nb.y) / 2 + Math.cos(i * 1.7) * 12;
        return (
          <path key={i}
            d={`M ${na.x} ${na.y} Q ${mx} ${my}, ${nb.x} ${nb.y}`}
            fill="none" stroke={RED} strokeWidth={5} opacity={0.5 * edgeProgress}
            strokeLinecap="round" />
        );
      })}
      {/* Nodes — pulse */}
      {nodes.map((n, i) => {
        const nodeP = interpolate(drawP, [Math.max(0, (i - 1) / 8), Math.min(i / 8 + 0.2, 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const pulse = 1 + Math.sin(pulsePhase + i * 0.8) * 0.15;
        return (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r={18 * pulse} fill={RED} opacity={0.15 * nodeP} />
            <circle cx={n.x} cy={n.y} r={12} fill={RED} opacity={0.6 * nodeP} />
            <circle cx={n.x} cy={n.y} r={6} fill="#ffffff" opacity={0.8 * nodeP} />
          </g>
        );
      })}
      {/* Solid core for blur resistance */}
      <circle cx={r} cy={r * 0.7} r={14} fill={RED} opacity={0.7} />
    </svg>
  );
};

// ─── GLOBE WITH NETWORK SVG ──────────────────────────────────────────────
const GlobeVisual: React.FC<{ fl: number; size: number; opacity: number }> = ({ fl, size, opacity }) => {
  const r = size / 2;
  const rot = fl * 0.8;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ opacity }}>
      <defs>
        <radialGradient id="globeGlow10">
          <stop offset="0%" stopColor={AMBER} stopOpacity={0.2} />
          <stop offset="60%" stopColor={AMBER} stopOpacity={0.08} />
          <stop offset="100%" stopColor={AMBER} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Glow */}
      <circle cx={r} cy={r} r={r * 0.85} fill="url(#globeGlow10)" />
      {/* Globe outline */}
      <circle cx={r} cy={r} r={r * 0.7} fill="none" stroke={AMBER} strokeWidth={5} opacity={0.6} />
      {/* Latitude lines */}
      {[-0.4, -0.15, 0.15, 0.4].map((yOff, i) => {
        const ly = r + yOff * r * 0.7 * 2;
        const lrx = Math.sqrt(Math.max(0, (r * 0.7) ** 2 - (yOff * r * 0.7 * 2) ** 2));
        return (
          <ellipse key={i} cx={r} cy={ly} rx={lrx} ry={lrx * 0.15}
            fill="none" stroke={AMBER} strokeWidth={2} opacity={0.3} />
        );
      })}
      {/* Longitude meridians */}
      {[0, 45, 90].map((tilt, i) => (
        <ellipse key={i} cx={r} cy={r} rx={r * 0.7 * Math.cos((tilt + rot) * Math.PI / 180)} ry={r * 0.7}
          fill="none" stroke={AMBER} strokeWidth={2} opacity={0.25} />
      ))}
      {/* Network nodes on globe */}
      {[
        { a: 30, d: 0.5 }, { a: 120, d: 0.6 }, { a: 200, d: 0.45 },
        { a: 280, d: 0.55 }, { a: 60, d: 0.3 }, { a: 340, d: 0.65 },
      ].map((p, i) => {
        const angle = (p.a + rot) * Math.PI / 180;
        const nx = r + Math.cos(angle) * r * p.d;
        const ny = r + Math.sin(angle) * r * p.d * 0.8;
        return (
          <g key={i}>
            <circle cx={nx} cy={ny} r={8} fill={AMBER} opacity={0.5 + Math.sin(fl * 0.1 + i) * 0.2} />
            <circle cx={nx} cy={ny} r={4} fill="#ffffff" opacity={0.7} />
          </g>
        );
      })}
      {/* Connecting lines between some nodes */}
      {[[0, 1], [1, 3], [2, 4], [3, 5], [0, 4]].map(([a, b], i) => {
        const pts = [
          { a: 30, d: 0.5 }, { a: 120, d: 0.6 }, { a: 200, d: 0.45 },
          { a: 280, d: 0.55 }, { a: 60, d: 0.3 }, { a: 340, d: 0.65 },
        ];
        const na = pts[a];
        const nb = pts[b];
        const ax = r + Math.cos((na.a + rot) * Math.PI / 180) * r * na.d;
        const ay = r + Math.sin((na.a + rot) * Math.PI / 180) * r * na.d * 0.8;
        const bx = r + Math.cos((nb.a + rot) * Math.PI / 180) * r * nb.d;
        const by = r + Math.sin((nb.a + rot) * Math.PI / 180) * r * nb.d * 0.8;
        return (
          <line key={i} x1={ax} y1={ay} x2={bx} y2={by}
            stroke={AMBER} strokeWidth={2} opacity={0.3} strokeDasharray="6 4" />
        );
      })}
      {/* Solid core */}
      <circle cx={r} cy={r} r={14} fill={AMBER} opacity={0.7} />
    </svg>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 1 — HOOK: "signaux ÉLECTRIQUES" + mushroom hero left
// Layout: LEFT-aligned. 4 zones A/B/C/D
// Signature: HUD + swoosh + mushroom
// ═════════════════════════════════════════════════════════════════════════════
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const END = 50;
  if (frame > END) return null;
  const fl = frame;

  // Wander — unique seeds
  const wX = noise2D("s10_1cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s10_1cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s10_1cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Camera open — zoom-out reveal
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [0.8, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit RIGHT-DOWN — FIX9: blur ≤ 15
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * 280;
  const eY = eP * 180;
  const eS = 1 + eP * 0.1;
  const eRot = eP * -1.5;
  const eB = eP * 14;

  // Screen shake on accent
  const IMPACT = 10;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 7 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 5 * skD : 0;

  // FIX10: BOUNDED camera drift — NO fl * N
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = 1; // ITER-OH4: S1 always visible
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // FIX1: Bright accent text at frame 0
  const brightTextOp = interpolate(fl, [0, 3], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Mushroom hero — visible from frame 0 at 60%
  const mushOp = interpolate(fl, [0, 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mushScale = interpolate(sp(fl, 0, fps, SPRINGS.snappy), [0, 1], [0.7, 1]);

  // "Les champignons" subtitle — CharStagger (Zone A)
  const setupP = sp(fl, 3, fps, { stiffness: 100, damping: 22, mass: 0.9 });
  const setupOp = interpolate(setupP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const setupY = interpolate(setupP, [0, 1], [25, 0]);

  // "ÉLECTRIQUES" accent (Zone C) — FIX8: 12*0.6*140=1008 > 840 → use 110: 12*0.6*110=792 OK
  // Wait, need >=140 per FIX8 for accent. 12 chars, max = 840/(12*0.6)=116. Use "ÉLECTRI-" split or scale.
  // Better: show "ÉLECTRIQUES" at 140px with scale(0.85) to fit: 140*0.85*0.6*12=856 ~OK
  // Actually just use transform scaleX to fit. Keep 140px fontSize.
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.2, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${CYAN}50, 0 0 120px ${CYAN}25` : "none";

  // Red swoosh — diagonal across mushroom
  const swooshP = sp(fl, 1, fps, { stiffness: 40, damping: 16, mass: 1.5 });
  const swooshLen = 2400;
  const swooshOff = swooshLen * (1 - Math.min(swooshP, 1));

  // "signaux" text (Zone C, above accent)
  const sigP = sp(fl, 7, fps, SPRINGS.snappy);
  const sigOp = interpolate(sigP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const sigY = interpolate(sigP, [0, 1], [20, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 — Deep bg */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="MYCO" f={fl} s="g10_1" fs={500} x={-40} y={80} r={-5} c="rgba(0,200,255,0.14)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 300, top: 250, width: 500, height: 500, background: `radial-gradient(circle, ${CYAN}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Mushroom hero (Zone B: CSS 670-1120) + Swoosh + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s10_1d" />
          {/* Red swoosh diagonal */}
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d="M -50 400 C 200 600, 500 800, 660 900 S 900 1200, 1130 1500" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={swooshLen} strokeDashoffset={swooshOff} opacity={0.7} />
          </svg>
          {/* Mushroom hero — Zone B, centered viewport x≈540 → CSS cx≈660 */}
          <div style={{ transform: `scale(${mushScale})`, transformOrigin: "660px 880px" }}>
            <MushroomVisual fl={fl} size={600} cx={660} cy={880} opacity={mushOp} />
          </div>
          {/* Zone D: Lower-third decorative filler (CSS 1570-1840) */}
          <div style={{ position: "absolute", left: 248, top: 1620, width: interpolate(sp(fl, 6, fps, SPRINGS.gentle), [0, 1], [0, 580]), height: 3, backgroundColor: `${CYAN}50`, borderRadius: 1 }} />
          <div style={{ position: "absolute", left: 248, top: 1660, fontFamily: jetbrains, fontSize: 18, color: `${HUD_GRAY}`, opacity: 0.5 }}>
            signal.electric / fungi_01
          </div>
          {/* Dot separator */}
          <div style={{ position: "absolute", left: 248, top: 1700, width: 6, height: 6, borderRadius: "50%", backgroundColor: CYAN, opacity: 0.4 }} />
          <div style={{ position: "absolute", left: 268, top: 1695, fontFamily: jetbrains, fontSize: 14, color: `${HUD_GRAY}`, opacity: 0.4 }}>
            0.001Hz — underground
          </div>
        </div>

        {/* Z3 — Text (Zone A + Zone C), LEFT-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Zone A (CSS 320-670): FIX1 bright text + subtitle */}
          <div style={{ position: "absolute", top: 380, left: 248, right: 248, opacity: brightTextOp }}>
            <span style={{ fontFamily: inter, fontSize: 82, fontWeight: 900, color: CYAN,
              textShadow: `0 0 30px ${CYAN}60, 0 0 60px ${CYAN}30` }}>
              champignons
            </span>
          </div>
          <div style={{ position: "absolute", top: 490, left: 248, right: 248, transform: `translateY(${setupY}px)`, opacity: setupOp }}>
            <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              Les champignons
            </span>
          </div>
          {/* HUD corner brackets in Zone A */}
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", left: 248, top: 340, opacity: 0.2 }}>
            <path d="M 5 30 L 5 5 L 30 5" fill="none" stroke={CYAN} strokeWidth={3} />
          </svg>
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", right: 248, top: 340, opacity: 0.2 }}>
            <path d="M 30 5 L 55 5 L 55 30" fill="none" stroke={CYAN} strokeWidth={3} />
          </svg>

          {/* Zone C (CSS 1120-1570): "signaux" + accent "ÉLECTRIQUES" + progress bar */}
          <div style={{ position: "absolute", top: 1180, left: 248, right: 248, transform: `translateY(${sigY}px)`, opacity: sigOp }}>
            <span style={{ fontFamily: inter, fontSize: 44, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              signaux
            </span>
          </div>
          <div style={{ position: "absolute", top: 1260, left: 248, right: 248 }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "left center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : CYAN,
                  textShadow: accentGlow, letterSpacing: "-0.03em", textTransform: "uppercase" as const,
                  display: "inline-block", transform: "scaleX(0.82)" as never, transformOrigin: "left" }}>
                  ÉLECTRIQUES
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Progress bar decoration spanning width (Zone C bottom) */}
          <div style={{ position: "absolute", top: 1450, left: 248, width: interpolate(fl, [0, 45], [200, 584], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 4, background: `linear-gradient(90deg, ${CYAN}80, ${RED}60)`, borderRadius: 2 }} />
        </div>

        {/* Z4 — Bokeh FIX14: ≥8 on dark */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={8} c={AMBER} sd="bk10_1" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={CYAN} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 2 — BUILD: "réseau FONGIQUE" + network diagram center
// Layout: CENTER-aligned. 4 zones A/B/C/D
// Signature: cursors + network + bokeh
// ═════════════════════════════════════════════════════════════════════════════
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 48;
  const END = 98;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s10_2cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s10_2cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s10_2cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from RIGHT
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [-25, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [-1.2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Exit DOWN-LEFT — FIX9: blur ≤ 15
  const eP = interpolate(frame, [END - 4, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eX = eP * -260;
  const eY = eP * 230;
  const eS = 1 + eP * 0.1;
  const eRot = eP * 1.5;
  const eB = eP * 14;

  const IMPACT = 8;
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  // FIX10: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8 + openX + eX + skX;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = interpolate(frame, [END - 4, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Network hero
  const netP = sp(fl, 2, fps, SPRINGS.snappy);
  const netOp = interpolate(netP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const netScale = interpolate(netP, [0, 1], [0.5, 1]);

  // "un réseau" headline — Zone A — SplitReveal
  const splitP = sp(fl, 3, fps, SPRINGS.snappy);
  const splitOffset = interpolate(splitP, [0, 1], [35, 0]);
  const splitOp = interpolate(splitP, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });

  // "FONGIQUE" accent — Zone C — FIX8: 8*0.6*140=672 ≤ 840 ✓
  const accentP = sp(fl, IMPACT, fps, { stiffness: 220, damping: 13, mass: 1.1 });
  const accentScale = interpolate(accentP, [0, 1], [2.0, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [10, 4, 0, 0], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.6, 0.25, 0, 0], { extrapolateRight: "clamp" });
  const colorFlash = interpolate(fl, [IMPACT + 2, IMPACT + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentGlow = colorFlash >= 1 ? `0 0 60px ${RED}50, 0 0 120px ${RED}25` : "none";

  // "relie les ARBRES" text in Zone C
  const arbresP = sp(fl, 6, fps, SPRINGS.snappy);
  const arbresOp = interpolate(arbresP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
  const arbresY = interpolate(arbresP, [0, 1], [20, 0]);

  // Cursor rain — FIX7: opacity ≥ 0.25
  const cursors = Array.from({ length: 4 }, (_, i) => ({
    baseX: 150 + random(`c10_2x${i}`) * 780,
    baseY: -100 - random(`c10_2y${i}`) * 200,
    size: 80 + random(`c10_2s${i}`) * 40,
    rot: -25 + random(`c10_2r${i}`) * 50,
    speed: 4 + random(`c10_2sp${i}`) * 3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="MYCELIUM" f={fl} s="g10_2" fs={350} x={100} y={200} r={3} c="rgba(228,66,40,0.14)" fontFamily={inter} />
          <div style={{ position: "absolute", left: 500, top: 500, width: 400, height: 400, background: `radial-gradient(circle, ${RED}15 0%, transparent 60%)`, borderRadius: "50%" }} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Network hero (Zone B: CSS 670-1120) + Dots + Cursors */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={TX_LIGHT} sp={0.3} sd="s10_2d" />
          {/* Network diagram hero — Zone B, centered */}
          <div style={{ transform: `scale(${netScale})`, transformOrigin: "660px 880px" }}>
            <NetworkVisual fl={fl} size={620} cx={660} cy={880} opacity={netOp} />
          </div>
          {/* Cursor rain — Zone D */}
          {cursors.map((cur, i) => {
            const curY = cur.baseY + fl * cur.speed + Math.sin(fl * 0.1 + i) * 15;
            const wrappedY = ((curY + 200) % 2200) - 200;
            return <CursorIcon key={i} x={cur.baseX + noise2D(`cx10_2${i}`, fl * 0.01, 0) * 12} y={wrappedY} size={cur.size} rot={cur.rot + Math.sin(fl * 0.05 + i) * 8} opacity={0.25 + random(`co10_2${i}`) * 0.20} />;
          })}
          {/* Zone D: Lower-third filler (CSS 1570-1840) */}
          <div style={{ position: "absolute", left: 248, top: 1620, fontFamily: jetbrains, fontSize: 16, color: HUD_GRAY, opacity: 0.5 }}>
            fungi.network / node_count: 8
          </div>
          {/* Comparison bar */}
          <div style={{ position: "absolute", left: 248, top: 1660, display: "flex", gap: 4, alignItems: "center" }}>
            <div style={{ width: 160, height: 6, background: `linear-gradient(90deg, ${RED}80, ${RED}40)`, borderRadius: 3 }} />
            <span style={{ fontFamily: jetbrains, fontSize: 12, color: `${HUD_GRAY}`, opacity: 0.4 }}>fungi</span>
            <div style={{ width: 2, height: 12, backgroundColor: `${HUD_GRAY}40`, marginLeft: 8, marginRight: 8 }} />
            <div style={{ width: 120, height: 6, background: `linear-gradient(90deg, ${CYAN}60, ${CYAN}30)`, borderRadius: 3 }} />
            <span style={{ fontFamily: jetbrains, fontSize: 12, color: `${HUD_GRAY}`, opacity: 0.4 }}>human</span>
          </div>
        </div>

        {/* Z3 — Text (Zone A + Zone C), CENTER-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Zone A (CSS 320-670): "un réseau" headline + ghost "MYCELIUM" */}
          <div style={{ position: "absolute", top: 420, left: 248, right: 248, textAlign: "center", overflow: "hidden", height: 65 }}>
            <div style={{ transform: `translateY(${-splitOffset}px)`, opacity: splitOp }}>
              <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: `${TX_LIGHT}bb` }}>un réseau</span>
            </div>
          </div>
          {/* Ghost "MYCELIUM" behind — FIX6: opacity ≥0.14 */}
          <div style={{ position: "absolute", top: 340, left: 248, right: 248, textAlign: "center", opacity: 0.14, pointerEvents: "none" }}>
            <span style={{ fontFamily: inter, fontSize: 120, fontWeight: 900, color: TX_LIGHT, letterSpacing: "0.1em" }}>
              MYCELIUM
            </span>
          </div>

          {/* Zone C (CSS 1120-1570): "relie les ARBRES" + accent "FONGIQUE" + comparison bar */}
          <div style={{ position: "absolute", top: 1180, left: 248, right: 248, textAlign: "center", transform: `translateY(${arbresY}px)`, opacity: arbresOp }}>
            <span style={{ fontFamily: inter, fontSize: 42, fontWeight: 400, color: `${TX_LIGHT}bb` }}>
              relie les arbres
            </span>
          </div>
          <div style={{ position: "absolute", top: 1280, left: 248, right: 248, textAlign: "center" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp,
                filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined, transformOrigin: "center center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: colorFlash < 1 ? "#ffffff" : RED,
                  textShadow: accentGlow, letterSpacing: "-0.02em", textTransform: "uppercase" as const }}>
                  FONGIQUE
                </span>
              </div>
            </ChromaticAberration>
          </div>
          {/* Gradient comparison bar (Zone C bottom) */}
          <div style={{ position: "absolute", top: 1470, left: 248, right: 248, display: "flex", justifyContent: "center", gap: 8, alignItems: "center" }}>
            <div style={{ width: 200, height: 4, background: `linear-gradient(90deg, ${RED}60, transparent)`, borderRadius: 2 }} />
            <span style={{ fontFamily: jetbrains, fontSize: 14, color: `${HUD_GRAY}`, opacity: 0.5 }}>|</span>
            <div style={{ width: 200, height: 4, background: `linear-gradient(90deg, transparent, ${CYAN}60)`, borderRadius: 2 }} />
          </div>
        </div>

        {/* Z4 — Bokeh FIX14: ≥8 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={8} c={RED} sd="bk10_2" />
        </div>
      </div>

      <HudLayer frame={fl} />
      <LightLeak progress={llP} color={RED} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// SCENE 3 — PAYOFF: "Internet AVANT nous" + palette inversion + circle mask + globe
// Layout: RIGHT-aligned. 4 zones A/B/C/D
// Signature: palette inversion, circle mask, HUD, globe
// ═════════════════════════════════════════════════════════════════════════════
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 95;
  const END = 144;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  const wX = noise2D("s10_3cx", fl * 0.012, 0) * 10;
  const wY = noise2D("s10_3cy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("s10_3cr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;

  // Open from BOTTOM
  const openP = sp(fl, 0, fps, { stiffness: 120, damping: 18, mass: 0.8 });
  const openScale = interpolate(openP, [0, 1], [1.1, 1], { extrapolateRight: "clamp" });
  const openY = interpolate(openP, [0, 1], [50, 0], { extrapolateRight: "clamp", easing: eOut });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });

  // Gentle exit (last scene) — ITER-OH3: last residual 0.15
  const eP = interpolate(frame, [END - 6, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  const eS = 1 - eP * 0.04;
  const eB = eP * 5;

  // FIX10: BOUNDED camera drift
  const camX = wX + Math.sin(fl * 0.02) * 8;
  const camY = wY + Math.sin(fl * 0.015) * 6 + openY;
  const camR = wR;
  const camZ = Math.min(wZ * openScale * eS, 1.15);
  const camB = Math.max(openBlur, eB);

  const enterOp = interpolate(frame, [START, START + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOp = Math.max(interpolate(frame, [END - 6, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.15);
  const llP = interpolate(fl, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Palette inversion — ITER-OH2: interpolateColors
  const INV_START = 8;
  const INV_DUR = 12;
  const bgColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [BG_DARK, BG_LIGHT]);
  const txtColor = interpolateColors(fl, [INV_START, INV_START + INV_DUR], [TX_LIGHT, TX_DARK]);

  // Circle mask — FIX4: fl=2
  const maskP = sp(fl, 2, fps, SPRINGS.elastic);
  const maskScale = interpolate(maskP, [0, 1], [0, 1]);

  const isLight = fl >= INV_START + INV_DUR;

  // "Internet existait" — Zone A, Typewriter
  const typeText = "Internet existait";
  const typeStart = 3;
  const typeElapsed = Math.max(0, fl - typeStart);
  const typeChars = Math.min(Math.floor(typeElapsed / 1.2), typeText.length);

  // Typewriter labels inside globe circle
  const typeInner1 = "réseau";
  const typeInner2 = "ancien";
  const ti1Start = INV_START + 6;
  const ti2Start = INV_START + 12;
  const ti1Elapsed = Math.max(0, fl - ti1Start);
  const ti2Elapsed = Math.max(0, fl - ti2Start);
  const ti1Chars = Math.min(Math.floor(ti1Elapsed / 1.5), typeInner1.length);
  const ti2Chars = Math.min(Math.floor(ti2Elapsed / 1.5), typeInner2.length);

  // "AVANT nous." accent — Zone C — FIX8: 11*0.6*140=924 > 840. Split: "AVANT" = 5*0.6*140=420 OK
  // Show "AVANT" at 140 + "nous." at 80
  const accentP = sp(fl, 18, fps, { stiffness: 200, damping: 14, mass: 1 });
  const accentScale = interpolate(accentP, [0, 1], [1.8, 1]);
  const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
  const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.4, 0.15, 0, 0], { extrapolateRight: "clamp" });

  // Dashed circle geometric accent — Zone A
  const dashCircleOp = interpolate(fl, [1, 6], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Spectrum bar — Zone C
  const specP = interpolate(fl, [20, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden", opacity: enterOp * exitOp }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined, transformOrigin: "540px 960px" }}>

        {/* Z0 */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[0]}px, ${camY * PX[0]}px)`, filter: "blur(4px)" }}>
          <Ghost t="NET" f={fl} s="g10_3" fs={500} x={-60} y={200} r={-3} c={isLight ? "rgba(26,26,26,0.16)" : "rgba(244,240,234,0.14)"} fontFamily={inter} />
        </div>

        {/* Z1 — Grid */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[1]}px, ${camY * PX[1]}px)`, filter: "blur(1.5px)" }}>
          <svg width={1320} height={2160} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={2160} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1320} y2={i * 89} stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
        </div>

        {/* Z2 — Circle mask + Globe (Zone B: CSS 670-1120) + Dots */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[2]}px, ${camY * PX[2]}px)` }}>
          <Dots f={fl} n={18} c={isLight ? TX_DARK : TX_LIGHT} sp={0.3} sd="s10_3d" />
          {/* Circle mask portal — Zone B centered */}
          <div style={{
            position: "absolute", left: 660 - 297, top: 700, width: 594, height: 594,
            borderRadius: "50%", overflow: "hidden",
            backgroundColor: isLight ? BG_DARK : BG_LIGHT,
            transform: `scale(${maskScale})`, transformOrigin: "center center",
          }}>
            {/* Globe with network inside circle */}
            <div style={{ position: "absolute", left: 97, top: 47, transform: `rotate(${Math.sin(fl * 0.04) * 3}deg)`, transformOrigin: "center" }}>
              <GlobeVisual fl={fl} size={400} opacity={0.9} />
            </div>
            {/* Typed labels inside circle */}
            <div style={{ position: "absolute", left: 50, top: 510, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK }}>
              {typeInner1.slice(0, ti1Chars)}{ti1Chars < typeInner1.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            <div style={{ position: "absolute", right: 50, top: 510, fontFamily: jetbrains, fontSize: 20, color: isLight ? BG_LIGHT : BG_DARK, textAlign: "right" }}>
              {typeInner2.slice(0, ti2Chars)}{ti2Chars < typeInner2.length && ti2Chars > 0 && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0 }}>|</span>}
            </div>
            {/* Mycelium echo inside circle for thematic continuity */}
            <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 30, top: 30, opacity: 0.3 }}>
              <path d="M 20 10 Q 15 20, 10 30" fill="none" stroke={CYAN} strokeWidth={2} />
              <path d="M 20 10 Q 25 20, 30 30" fill="none" stroke={CYAN} strokeWidth={2} />
              <circle cx={20} cy={10} r={4} fill={CYAN} opacity={0.6} />
            </svg>
          </div>
          {/* Zone D: Lower-third filler (CSS 1570-1840) — maintained during inversion */}
          <div style={{ position: "absolute", left: 248, top: 1620, width: interpolate(sp(fl, 4, fps, SPRINGS.gentle), [0, 1], [0, 500]), height: 2, backgroundColor: isLight ? `${TX_DARK}30` : `${AMBER}40`, borderRadius: 1 }} />
          <div style={{ position: "absolute", right: 248, top: 1660, fontFamily: jetbrains, fontSize: 16, color: isLight ? `${TX_DARK}60` : `${HUD_GRAY}`, opacity: 0.5, textAlign: "right" }}>
            proto.network / epoch: -450M
          </div>
          {/* HUD brackets bottom — Zone D */}
          <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", right: 248, bottom: 200, opacity: 0.15 }}>
            <path d="M 30 55 L 55 55 L 55 30" fill="none" stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={3} />
          </svg>
        </div>

        {/* Z3 — Text (Zone A + Zone C), RIGHT-aligned */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Zone A (CSS 320-670): "Internet existait" right-aligned + dashed circle accent */}
          <div style={{ position: "absolute", top: 400, left: 248, right: 248, textAlign: "right" }}>
            <span style={{ fontFamily: inter, fontSize: 48, fontWeight: 400, color: txtColor }}>
              {typeText.slice(0, typeChars)}{typeChars < typeText.length && <span style={{ opacity: Math.sin(fl * 0.4) > 0 ? 0.8 : 0, color: txtColor }}>|</span>}
            </span>
          </div>
          {/* Dashed circle geometric accent overlay — Zone A */}
          <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: "absolute", right: 248, top: 440, opacity: dashCircleOp }}>
            <circle cx={100} cy={100} r={80} fill="none" stroke={isLight ? TX_DARK : TX_LIGHT} strokeWidth={2} strokeDasharray="12 8" />
            <circle cx={100} cy={100} r={50} fill="none" stroke={AMBER} strokeWidth={2} strokeDasharray="8 6" opacity={0.5} />
          </svg>

          {/* Zone C (CSS 1120-1570): accent "AVANT" + "nous." + spectrum bar */}
          <div style={{ position: "absolute", top: 1200, left: 248, right: 248, textAlign: "right" }}>
            <ChromaticAberration intensity={accentChroma}>
              <div style={{ transform: `scale(${accentScale})`, opacity: accentOp, transformOrigin: "right center" }}>
                <span style={{ fontFamily: inter, fontSize: 140, fontWeight: 900, color: isLight ? AMBER : txtColor,
                  textShadow: isLight ? `0 0 40px ${AMBER}40` : `0 0 40px ${TX_LIGHT}30`, letterSpacing: "-0.02em", textTransform: "lowercase" as const }}>
                  avant
                </span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position: "absolute", top: 1370, left: 248, right: 248, textAlign: "right", opacity: interpolate(accentP, [0.3, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <span style={{ fontFamily: inter, fontSize: 80, fontWeight: 900, color: isLight ? TX_DARK : txtColor,
              letterSpacing: "-0.01em" }}>
              nous.
            </span>
          </div>
          {/* Spectrum bar — Zone C bottom */}
          <div style={{ position: "absolute", top: 1490, left: 400, right: 248, height: 6,
            background: `linear-gradient(90deg, ${RED}${Math.round(specP * 80).toString(16).padStart(2, "0")}, ${AMBER}${Math.round(specP * 80).toString(16).padStart(2, "0")}, ${CYAN}${Math.round(specP * 60).toString(16).padStart(2, "0")})`,
            borderRadius: 3, opacity: specP }} />
        </div>

        {/* Z4 — Bokeh FIX14: ≥6 on light */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX * PX[4]}px, ${camY * PX[4]}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={isLight ? 6 : 8} c={isLight ? AMBER : TX_LIGHT} sd="bk10_3" />
        </div>
      </div>

      <HudLayer frame={fl} light={isLight} />
      <LightLeak progress={llP} color={PINK} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={isLight ? 0.3 : 0.6} />
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═════════════════════════════════════════════════════════════════════════════
export const OutreachHudIter10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ITER-OH4: parent bg syncs with S3 inversion
  const INV_GLOBAL = 95 + 8;
  const mainBg = frame >= INV_GLOBAL
    ? interpolateColors(frame, [INV_GLOBAL, INV_GLOBAL + 12], [BG_DARK, BG_LIGHT])
    : BG_DARK;

  return (
    <AbsoluteFill style={{ backgroundColor: mainBg }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
