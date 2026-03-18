/**
 * PluginPromo v11 — "Productivity" Premiere Pro plugin promo
 * 1920×1080 @ 24fps — 8 scenes with overlap-crossfade (no TransitionSeries)
 *
 * Based on real workflow: stacked scenes with exitP + openP + overlapGuard
 * Camera: noise2D 4-axis + macro zoom 1.50× tracking cursor
 * Transitions: smooth crossfade with blur (10 frame overlap)
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Sequence,
  Audio,
  staticFile,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette, EdgeBlur } from "../lib/effects";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const W = 1920, H = 1080, FPS = 24;
const BG = "#f5f5f5";
const CARD = "#262626";
const HDR = "#1E1E1E";
const ACC = "#0D66D0";
const TW = "#ffffff";
const TD = "rgba(255,255,255,0.50)";
const TB = "#1d1d1f";
const TM = "#6e6e73";
const eO = Easing.bezier(0.16, 1, 0.3, 1);
const eAcc = Easing.bezier(0.4, 0, 1, 1);

// ─── SPRING SHORTHAND ───────────────────────────────────────────────────────
const sp = (f: number, delay: number, cfg = { stiffness: 120, damping: 18, mass: 0.8 }) =>
  spring({ frame: Math.max(0, f - delay), fps: FPS, config: cfg });

// ─── CAMERA SHOT SYSTEM — multiple angles per scene ─────────────────────────
interface KF { x: number; y: number; f: number }

/** A single camera shot (angle/position/zoom) */
interface Shot {
  /** Frame (scene-local) where this shot starts */
  f: number;
  /** Camera offset from center */
  x: number;
  y: number;
  /** Zoom level (1 = normal, 1.5 = close-up) */
  z: number;
  /** Rotation in degrees */
  r: number;
}

/** Default 2-shot pattern (~2s each): wide → close-up */
const DEFAULT_SHOTS: Shot[] = [
  { f: 0, x: 0, y: 0, z: 1, r: 0 },
  { f: 36, x: -40, y: -20, z: 1.35, r: -0.3 },
];

const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(seed + "x", frame * 0.012, 0) * 4,
  wY: noise2D(seed + "y", frame * 0.009, 0.5) * 3,
  wR: noise2D(seed + "r", frame * 0.007, 0.2) * 0.15,
  wZ: 1 + noise2D(seed + "z", frame * 0.005, 0.8) * 0.002,
});

/** Smooth continuous camera movement between shots (bezier interpolation, NO cuts) */
const useShotList = (fl: number, shots: Shot[]) => {
  // Build a continuous interpolation across all shot keyframes
  const frames = shots.map((s) => s.f);
  const xs = shots.map((s) => s.x);
  const ys = shots.map((s) => s.y);
  const zs = shots.map((s) => s.z);
  const rs = shots.map((s) => s.r);

  // Smooth bezier interpolation between all keyframes
  const sx = frames.length >= 2
    ? interpolate(fl, frames, xs, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })
    : xs[0];
  const sy = frames.length >= 2
    ? interpolate(fl, frames, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })
    : ys[0];
  const sz = frames.length >= 2
    ? interpolate(fl, frames, zs, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })
    : zs[0];
  const sr = frames.length >= 2
    ? interpolate(fl, frames, rs, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })
    : rs[0];

  return { sx, sy, sz, sr, cutBlur: 0 };
};

/** Track cursor position for camera follow */
const useCursorPos = (fl: number, cp?: KF[]) => {
  if (!cp || cp.length < 2) return { cx: 425, cy: 300 };
  let cx = cp[0].x, cy = cp[0].y;
  for (let i = 0; i < cp.length - 1; i++) {
    const a = cp[i], b = cp[i + 1];
    if (fl >= a.f && fl <= b.f) {
      const t = interpolate(fl, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
      cx = interpolate(t, [0, 1], [a.x, b.x]);
      cy = interpolate(t, [0, 1], [a.y, b.y]);
      break;
    }
    if (fl > b.f) { cx = b.x; cy = b.y; }
  }
  return { cx, cy };
};

// ─── SCENE WRAPPER (multi-shot camera + open/exit crossfade) ────────────────
const SceneWrap: React.FC<{
  frame: number; S: number; E: number; seed: string;
  shots?: Shot[]; cp?: KF[]; children: React.ReactNode;
}> = ({ frame, S, E, seed, shots = DEFAULT_SHOTS, cp, children }) => {
  const fl = frame - S;
  const dur = E - S;
  if (fl < -2 || fl > dur + 8) return null;

  const cam = useCamera(frame, seed);
  const { sx, sy, sz, sr, cutBlur } = useShotList(fl, shots);
  const { cx, cy } = useCursorPos(fl, cp);

  // Follow cursor within current shot zoom
  const zf = sz - 1;
  const followX = (425 - cx) * zf * 0.8;
  const followY = (300 - cy) * zf * 0.6;

  // Open: bezier blur(6→0) over 10 frames
  const openP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const openBlur = interpolate(openP, [0, 0.5, 1], [6, 1, 0], { extrapolateRight: "clamp" });
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);

  // Exit: bezier blur + opacity fade over last 12 frames
  const exitP = interpolate(fl, [dur - 12, dur], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAcc,
  });
  const exitBlur = interpolate(exitP, [0, 1], [0, 6]);
  const overlapGuard = interpolate(fl, [dur - 3, dur], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const tX = cam.wX + sx + followX;
  const tY = cam.wY + sy + followY;
  const tR = cam.wR + sr;
  const tZ = openScale * cam.wZ * sz;

  return (
    <AbsoluteFill style={{
      filter: `blur(${openBlur + exitBlur + cutBlur}px)`,
      opacity: overlapGuard,
      transform: `scale(${tZ}) translate(${tX}px, ${tY}px) rotate(${tR}deg)`,
    }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── APPLE CURSOR ───────────────────────────────────────────────────────────
const Cur: React.FC<{ fl: number; path: KF[]; clicks?: number[] }> = ({ fl, path, clicks = [] }) => {
  if (path.length < 2) return null;
  let x = path[0].x, y = path[0].y;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (fl >= a.f && fl <= b.f) {
      const t = interpolate(fl, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
      x = interpolate(t, [0, 1], [a.x, b.x]); y = interpolate(t, [0, 1], [a.y, b.y]); break;
    }
    if (fl > b.f) { x = b.x; y = b.y; }
  }
  let cs = 1;
  for (const cl of clicks) { if (fl >= cl && fl <= cl + 6) cs = interpolate(fl, [cl, cl + 2, cl + 6], [1, 0.78, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); }
  const op = interpolate(fl, [path[0].f, path[0].f + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 200, transform: `scale(${cs})`, transformOrigin: "2px 2px", opacity: op, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))" }}>
      <svg width={20} height={24} viewBox="0 0 17 22" fill="none">
        <path d="M0.5 0.5L0.5 17.2L4.8 13L8.5 20.5L11.5 19L7.8 11.5L13.5 11.5L0.5 0.5Z" fill="white" stroke="black" strokeWidth={0.8} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ─── WORD REVEAL (bezier + blur→sharp) ──────────────────────────────────────
const WordReveal: React.FC<{ text: string; f: number; sz?: number; accent?: string }> = ({ text, f, sz = 78, accent }) => {
  const words = text.split(/(\s+)/);
  const eBez = Easing.bezier(0.16, 1, 0.3, 1);
  let wi = 0;
  return (
    <div style={{ fontFamily: inter, fontSize: sz, fontWeight: 900, fontStyle: "italic", color: TB, lineHeight: 1.15, letterSpacing: -1, whiteSpace: "pre-wrap" }}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        const d = wi * 3;
        wi++;
        const lf = Math.max(0, f - d);
        const p = interpolate(lf, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eBez });
        const ty = interpolate(p, [0, 1], [30, 0]);
        const op = interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
        const bl = interpolate(p, [0, 0.7], [5, 0], { extrapolateRight: "clamp" });
        const isAcc = accent && w.replace(/[^a-zA-ZÀ-ÿ]/g, "") === accent;
        if (isAcc) {
          const ap = interpolate(lf, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
          const aS = interpolate(ap, [0, 0.4, 1], [1.6, 1.08, 1]);
          const sk = lf < 10 ? Math.sin(lf * 4.5) * 5 * Math.max(0, 1 - lf / 10) : 0;
          return <span key={i} style={{ display: "inline-block", transform: `translateY(${ty}px) scale(${aS}) translateX(${sk}px)`, opacity: op, filter: `blur(${interpolate(ap, [0, 0.5], [8, 0], { extrapolateRight: "clamp" })}px)`, backgroundColor: TB, color: TW, padding: "0 16px", borderRadius: 6 }}>{w}</span>;
        }
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${ty}px)`, opacity: op, filter: `blur(${bl}px)` }}>{w}</span>;
      })}
    </div>
  );
};

// ─── UI COMPONENTS (pixel-perfect) ──────────────────────────────────────────
const Tabs: React.FC<{ active: string }> = ({ active }) => (
  <div style={{ display: "flex", padding: "15px 40px", background: HDR, justifyContent: "space-between", alignItems: "center" }}>
    <div style={{ display: "flex", gap: 8 }}>
      {["CRÉATION", "SMART CUT", "MONTAGE", "PROPRIÉTÉ", "EXPORTATION"].map((t) => (
        <div key={t} style={{ padding: "8px 6px", fontSize: 13, fontFamily: inter, fontWeight: t === active ? 700 : 400, color: t === active ? ACC : TW, borderRadius: 10, border: t === active ? `2px solid ${ACC}` : "2px solid transparent", textTransform: "uppercase" as const, whiteSpace: "nowrap" }}>{t}</div>
      ))}
    </div>
    <div style={{ display: "flex", gap: 12 }}>
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={TW} strokeWidth={2} opacity={0.7}><circle cx={8} cy={8} r={3} /><circle cx={16} cy={8} r={3} /><circle cx={12} cy={16} r={3} /></svg>
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={TW} strokeWidth={2} opacity={0.7}><line x1={4} y1={6} x2={20} y2={6} /><line x1={4} y1={12} x2={20} y2={12} /><line x1={4} y1={18} x2={20} y2={18} /></svg>
    </div>
  </div>
);
const Chk: React.FC<{ on: boolean; label: string }> = ({ on, label }) => (
  <div style={{ display: "flex", marginBottom: 10 }}>
    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", fontFamily: inter, fontSize: 16, fontWeight: 400, color: TW }}>
      <span>{label}</span>
      <div style={{ width: 25, height: 25, borderRadius: 5, border: `1px solid ${TW}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{on && <span style={{ color: TW, fontSize: 14 }}>✕</span>}</div>
    </label>
  </div>
);
const Btn: React.FC<{ children: React.ReactNode; dis?: boolean }> = ({ children, dis }) => (
  <div style={{ borderRadius: 15, background: dis ? "#6B6B6B" : ACC, padding: "13px 42px", textAlign: "center" as const, fontFamily: inter, fontSize: 16, color: TW }}>{children}</div>
);
const SB: React.FC = () => <div style={{ padding: "6px 20px", background: "rgba(0,0,0,0.25)", fontFamily: inter, fontSize: 11, color: TD }}>1 séquence active</div>;
const Pan: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ width: 850, background: CARD, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,0.35)" }}>{children}</div>
);
const Col: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ background: HDR, padding: "20px 50px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 1 }}>
    <span style={{ fontFamily: inter, fontSize: 16, color: TW }}>{label}</span>
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none"><path d="M3 1L9 6L3 11" stroke={TW} strokeWidth={2} /></svg>
  </div>
);
const Shapes3D: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[{ x: 140, y: 120, sz: 45, r: 0.8 }, { x: W - 200, y: 160, sz: 60, r: -0.6 }, { x: 180, y: H - 180, sz: 38, r: 1.1 }, { x: W - 240, y: H - 150, sz: 50, r: -0.9 }].map((s, i) => (
      <div key={i} style={{ position: "absolute", left: s.x + Math.sin(f * 0.02 + i) * 12, top: s.y + Math.cos(f * 0.018 + i * 2) * 10, width: s.sz, height: s.sz, perspective: "300px", opacity: 0.35 }}>
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #d4d4d8, #a1a1aa 40%, #71717a)", borderRadius: i % 2 === 0 ? 4 : 0, transform: `rotateX(${f * s.r}deg) rotateY(${f * s.r * 0.7}deg)`, boxShadow: "3px 5px 15px rgba(0,0,0,0.2)", clipPath: i % 3 === 2 ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" : undefined }} />
      </div>
    ))}
  </>
);

// Panel wrapper — variable scale + perspective for variety
const PanWrap: React.FC<{ children: React.ReactNode; rY?: number; sc?: number; oX?: number; oY?: number }> = ({ children, rY = 5, sc = 0.85, oX = 0, oY = 0 }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ perspective: 1200 }}>
      <div style={{ transform: `translateX(${oX}px) translateY(${oY}px) rotateY(${rY}deg) scale(${sc})`, transformOrigin: "center", position: "relative" }}>
        {children}
      </div>
    </div>
  </AbsoluteFill>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENE TIMINGS — 72f each with 8f overlap
// S1: 0-72, S2: 64-136, S3: 128-200, S4: 192-264, S5: 256-328, S6: 320-392, S7: 384-456, S8: 448-520
// Total: 520 frames (~21.7s)
// ═══════════════════════════════════════════════════════════════════════════

const S1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame;
  // S1: wide on text → at "MAINTENANT" (word 10, stagger 3 = frame ~30) zoom to accent
  // Keep zoom modest so MAINTENANT is never cropped (max 1.15×, centered)
  const shots: Shot[] = [
    { f: 0, x: 0, y: 0, z: 1, r: 0 },
    { f: 28, x: 0, y: 20, z: 1.18, r: 0.15 },
  ];
  return (
    <SceneWrap frame={frame} S={0} E={72} seed="pp1" shots={shots}>
      <AbsoluteFill style={{ backgroundColor: BG }}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 140, textAlign: "center" as const }}>
          <WordReveal text="Monte tes ads en 10 min à partir de MAINTENANT" f={fl} accent="MAINTENANT" />
        </AbsoluteFill>
        <Shapes3D f={fl} />
      </AbsoluteFill>
    </SceneWrap>
  );
};

const S2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 64, fl = frame - S;
  const cp: KF[] = [{ x: 700, y: 400, f: 0 }, { x: 390, y: 252, f: 22 }, { x: 390, y: 252, f: 35 }, { x: 220, y: 370, f: 50 }];
  const shots: Shot[] = [
    { f: 0, x: 30, y: -10, z: 1, r: 0.2 },
    { f: 34, x: -80, y: -40, z: 1.4, r: -0.3 },
  ];
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp2" cp={cp} shots={shots}>
      <AbsoluteFill style={{ backgroundColor: BG }}>
        <PanWrap rY={7} sc={0.82} oX={-30}>
          <Pan><Tabs active="CRÉATION" />
            <div style={{ padding: "60px 60px", display: "flex", gap: 50 }}>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ fontFamily: inter, fontSize: 22, fontWeight: 700, color: TW }}>Création des séquences rushs</div>
                <div style={{ fontFamily: inter, fontSize: 12, color: TD, marginBottom: 30 }}>(Facultatif)</div>
                <div style={{ fontFamily: inter, fontSize: 16, fontWeight: 700, color: TW, textDecoration: "underline", marginBottom: 15 }}>Option</div>
                <Chk on={fl >= 22} label="Création de fichiers audio" />
                <div style={{ marginTop: 30 }}><Btn>Exécuter</Btn></div>
              </div>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ background: HDR, padding: "20px 50px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: inter, fontSize: 16, color: TW }}>Format</span>
                  <div style={{ padding: "5px 10px", border: `1px solid ${TW}`, borderRadius: 5, fontFamily: inter, fontSize: 16, color: TW }}>9:16 (Phone) ▾</div>
                </div>
                <div style={{ marginTop: 20 }}><Btn>Créer les chutiers (nécessaires)</Btn></div>
              </div>
            </div><SB />
          </Pan>
          <Cur fl={fl} path={cp} clicks={[22, 50]} />
        </PanWrap>
      </AbsoluteFill>
    </SceneWrap>
  );
};

const S3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 128, fl = frame - S;
  const cp: KF[] = [{ x: 50, y: 450, f: 0 }, { x: 170, y: 235, f: 20 }, { x: 170, y: 235, f: 32 }, { x: 250, y: 400, f: 48 }];
  const sel = fl >= 22 ? 0 : -1; // card selects ON click frame, not after
  const its = [{ t: "Shorts viraux", s: "Identifier les moments les plus percutants" }, { t: "Punchlines", s: "Extraire les phrases marquantes" }, { t: "Moments clés", s: "Repérer les temps forts" }, { t: "Tutoriels", s: "Découper les passages pédagogiques" }];
  const shots: Shot[] = [
    { f: 0, x: -40, y: 15, z: 1.05, r: -0.2 },
    { f: 32, x: -90, y: -50, z: 1.5, r: -0.35 },
  ];
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp3" cp={cp} shots={shots}>
      <AbsoluteFill style={{ backgroundColor: "#0a1628" }}>
        <PanWrap rY={-6} sc={0.9} oX={40}>
          <Pan><Tabs active="SMART CUT" />
            <div style={{ padding: "60px 60px", display: "flex", gap: 50 }}>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ fontFamily: inter, fontSize: 22, fontWeight: 700, color: TW }}>Smart Cut</div>
                <div style={{ fontFamily: inter, fontSize: 12, color: TD, marginBottom: 20 }}>Choisissez une intention d'analyse</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {its.map((it, i) => (
                    <div key={it.t} style={{ background: i === sel ? "rgba(13,102,208,0.15)" : "#1a1d2e", borderRadius: 8, padding: 14, border: i === sel ? `2px solid ${ACC}` : "1px solid rgba(255,255,255,0.08)" }}>
                      <div style={{ fontFamily: inter, fontSize: 13, fontWeight: 700, color: TW }}>{it.t}</div>
                      <div style={{ fontFamily: inter, fontSize: 10, color: TD, marginTop: 4, lineHeight: 1.3 }}>{it.s}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 18 }}><Btn dis={sel < 0}>Lancer</Btn></div>
              </div>
              <div style={{ width: "50%" }}><Col label="Options avancées" /></div>
            </div><SB />
          </Pan>
          <Cur fl={fl} path={cp} clicks={[25, 50]} />
        </PanWrap>
      </AbsoluteFill>
    </SceneWrap>
  );
};

const S4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 192, fl = frame - S;
  const opts = ["Auto-cuts", "Ajout d'effets de zoom", "Ajout de sous-titres", "Ajout de titres", "Ajout de B-rolls", "Ajout de Motion"];
  // Checkboxes check exactly when cursor arrives (click frame = check frame)
  const clickFrames = [18, 26, 34, 42, 50, 58];
  const ckN = Math.min(6, clickFrames.filter((cf) => fl >= cf).length);
  const cp: KF[] = [{ x: 500, y: 150, f: 0 }, ...clickFrames.map((cf, i) => ({ x: 392, y: 240 + i * 36, f: cf - 2 }))];
  const shots: Shot[] = [
    { f: 0, x: 20, y: -20, z: 1, r: 0.15 },
    { f: 30, x: -70, y: 30, z: 1.45, r: -0.25 },
  ];
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp4" cp={cp} shots={shots}>
      <AbsoluteFill style={{ backgroundColor: BG }}>
        <PanWrap rY={5} sc={0.88} oX={50} oY={-10}>
          <Pan><Tabs active="MONTAGE" />
            <div style={{ padding: "60px 60px", display: "flex", gap: 50 }}>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ fontFamily: inter, fontSize: 22, fontWeight: 700, color: TW }}>Montage vidéo</div>
                <div style={{ fontFamily: inter, fontSize: 16, fontWeight: 700, color: TW, textDecoration: "underline", marginTop: 20, marginBottom: 15 }}>Options</div>
                {opts.map((o, i) => <Chk key={o} on={i < ckN} label={o} />)}
                <div style={{ marginTop: 20 }}><Btn>Exécuter</Btn></div>
              </div>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 1 }}>
                {["Options B-rolls", "Options Sous-titres", "Options Auto-Cuts", "Options Titres", "Options Motion Design"].map((l) => <Col key={l} label={l} />)}
              </div>
            </div><SB />
          </Pan>
          <Cur fl={fl} path={cp} clicks={clickFrames} />
        </PanWrap>
      </AbsoluteFill>
    </SceneWrap>
  );
};

const S5: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 256, fl = frame - S;
  const cp: KF[] = [{ x: 700, y: 350, f: 0 }, { x: 400, y: 200, f: 15 }, { x: 170, y: 82, f: 35 }, { x: 170, y: 82, f: 50 }];
  const props = [{ l: "Titre principal", v: "Mon super titre" }, { l: "Sous-titre", v: "Description courte" }, { l: "Couleur accent", v: "#ff4949ff", c: "#ff4949" }];
  const shots: Shot[] = [
    { f: 0, x: 50, y: 10, z: 1, r: 0.25 },
    { f: 30, x: -80, y: -45, z: 1.45, r: -0.3 },
  ];
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp5" cp={cp} shots={shots}>
      <AbsoluteFill style={{ backgroundColor: "#0b1d36" }}>
        <PanWrap rY={-7} sc={0.82} oX={-40}>
          <Pan><Tabs active="PROPRIÉTÉ" />
            <div style={{ padding: "30px 60px" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                <Btn>Sauvegarder</Btn>
                <div style={{ borderRadius: 15, background: "#000", padding: "13px 20px", fontFamily: inter, fontSize: 16, color: TW }}>Annuler</div>
                <div style={{ borderRadius: 15, background: "#000", padding: "13px 20px", fontFamily: inter, fontSize: 16, color: TW }}>Rafraîchir</div>
              </div>
              {props.map((p, i) => (
                <div key={p.l} style={{ marginBottom: 16, opacity: interpolate(fl, [10 + i * 6, 16 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(fl, [10 + i * 6, 16 + i * 6], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })}px)` }}>
                  <div style={{ fontFamily: inter, fontSize: 12, color: TD, marginBottom: 6 }}>{p.l}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 10px", border: `1px solid ${TW}`, borderRadius: 5, fontFamily: inter, fontSize: 16, color: TW }}>
                    {p.c && <div style={{ width: 24, height: 24, borderRadius: 4, background: p.c, flexShrink: 0 }} />}
                    {p.v}
                  </div>
                </div>
              ))}
            </div><SB />
          </Pan>
          <Cur fl={fl} path={cp} clicks={[40]} />
        </PanWrap>
      </AbsoluteFill>
    </SceneWrap>
  );
};

const S6: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 320, fl = frame - S;
  // Fix: cursor lands exactly on 9:16 checkbox (y=258) and 1:1 (y=293)
  const cp: KF[] = [{ x: 50, y: 420, f: 0 }, { x: 378, y: 258, f: 18 }, { x: 378, y: 258, f: 28 }, { x: 378, y: 293, f: 38 }, { x: 378, y: 293, f: 48 }];
  const shots: Shot[] = [
    { f: 0, x: -30, y: 10, z: 1, r: -0.15 },
    { f: 30, x: -70, y: -35, z: 1.4, r: -0.25 },
  ];
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp6" cp={cp} shots={shots}>
      <AbsoluteFill style={{ backgroundColor: BG }}>
        <PanWrap rY={6} sc={0.85} oX={30}>
          <Pan><Tabs active="EXPORTATION" />
            <div style={{ padding: "60px 60px", display: "flex", gap: 50 }}>
              <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ fontFamily: inter, fontSize: 22, fontWeight: 700, color: TW }}>Assemblage - Exportation</div>
                <div style={{ fontFamily: inter, fontSize: 12, color: TD, marginBottom: 20 }}>(Facultatif)</div>
                <div style={{ fontFamily: inter, fontSize: 16, fontWeight: 700, color: TW, textDecoration: "underline", marginBottom: 15 }}>Option</div>
                <Chk on={fl >= 22} label="9:16" /><Chk on={fl >= 40} label="1:1" /><Chk on={false} label="16:9" />
                <div style={{ marginTop: 30 }}><Btn>Exécuter</Btn></div>
              </div>
              <div style={{ width: "50%" }} />
            </div><SB />
          </Pan>
          <Cur fl={fl} path={cp} clicks={[22, 40]} />
        </PanWrap>
      </AbsoluteFill>
    </SceneWrap>
  );
};

// S7 (Settings) REMOVED — CTA now directly after Export

const S8: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 384, fl = frame - S; // was 448, now 384 (S7 removed)
  const tp = sp(fl, 0, { stiffness: 140, damping: 20, mass: 0.8 });
  const blur = interpolate(tp, [0, 0.5, 1], [12, 3, 0], { extrapolateRight: "clamp" });
  const sc = interpolate(tp, [0, 1], [1.12, 1]);
  return (
    <SceneWrap frame={frame} S={S} E={S + 72} seed="pp8">
      <AbsoluteFill style={{ backgroundColor: BG }}>
        <Shapes3D f={fl} />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 10, background: "linear-gradient(135deg, #00005b, #9999ff)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontSize: 26, fontWeight: 900, color: "#c4a1ff", opacity: interpolate(tp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(tp, [0, 1], [0.7, 1])}) rotate(${interpolate(tp, [0, 1], [-10, 0])}deg)` }}>Pr</div>
          <div style={{ filter: `blur(${blur}px)`, transform: `scale(${sc})`, textAlign: "center" as const }}>
            <div style={{ fontFamily: inter, fontSize: 100, fontWeight: 900, fontStyle: "italic", color: TB, letterSpacing: -3 }}>Productivity</div>
          </div>
          <div style={{ fontFamily: inter, fontSize: 20, fontWeight: 600, color: TM, letterSpacing: "0.12em", textTransform: "uppercase" as const, opacity: interpolate(fl, [30, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(fl, [30, 42], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })}px)` }}>
            Plugin Adobe Premiere Pro
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </SceneWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// TIMINGS (S7 removed): S1:0-72, S2:64-136, S3:128-200, S4:192-264, S5:256-328, S6:320-392, S8:384-456
// Total: 456 frames (~19s)
// ═══════════════════════════════════════════════════════════════════════════

// 5 audio variants
const VARIANTS: Record<number, { music: string; vol: number; whooshes: string[]; hit: string; click: string }> = {
  1: { // Fashion minimal (original)
    music: "audio/promo/music-bg.wav", vol: 0.13,
    whooshes: ["audio/promo/whoosh1.mp3", "audio/promo/whoosh2.mp3", "audio/promo/whoosh3.mp3", "audio/promo/whoosh4.mp3", "audio/promo/whoosh5.mp3", "audio/promo/whoosh1.mp3"],
    hit: "audio/promo/digital-hit.wav", click: "audio/promo/click1.wav",
  },
  2: { // Cinematic "Beauty" — orchestral elegant
    music: "audio/promo/music-cine1.wav", vol: 0.15,
    whooshes: ["audio/promo/whoosh-dig1.wav", "audio/promo/whoosh-dig2.wav", "audio/promo/whoosh-dig1.wav", "audio/promo/whoosh-dig2.wav", "audio/promo/whoosh-dig1.wav", "audio/promo/whoosh-dig2.wav"],
    hit: "audio/promo/tech-hit.wav", click: "audio/promo/click2.wav",
  },
  3: { // Cinematic "Intense Intro" — dramatic tension
    music: "audio/promo/music-cine2.mp3", vol: 0.12,
    whooshes: ["audio/promo/whoosh-fut1.mp3", "audio/promo/whoosh-fut2.mp3", "audio/promo/whoosh-fut1.mp3", "audio/promo/whoosh-fut2.mp3", "audio/promo/whoosh-fut1.mp3", "audio/promo/whoosh-fut2.mp3"],
    hit: "audio/promo/interface-hit.wav", click: "audio/promo/click3.wav",
  },
  4: { // Future Bass — energetic modern
    music: "audio/promo/music-cine3.mp3", vol: 0.14,
    whooshes: ["audio/promo/whoosh-fast1.wav", "audio/promo/whoosh-fast2.wav", "audio/promo/whoosh-fast1.wav", "audio/promo/whoosh-fast2.wav", "audio/promo/whoosh-fast1.wav", "audio/promo/whoosh-fast2.wav"],
    hit: "audio/promo/digital-hit.wav", click: "audio/promo/click1.wav",
  },
  5: { // Cinematic "Epic Warrior" — dark epic
    music: "audio/promo/music-cine4.wav", vol: 0.12,
    whooshes: ["audio/promo/whoosh3.mp3", "audio/promo/whoosh-fut1.mp3", "audio/promo/whoosh-dig1.wav", "audio/promo/whoosh-fast1.wav", "audio/promo/whoosh4.mp3", "audio/promo/whoosh-fut2.mp3"],
    hit: "audio/promo/tech-ease.wav", click: "audio/promo/click2.wav",
  },
};

const PluginPromoInner: React.FC<{ variant?: number }> = ({ variant = 1 }) => {
  const frame = useCurrentFrame();
  const v = VARIANTS[variant] || VARIANTS[1];
  const transitions = [64, 128, 192, 256, 320, 384];

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Audio src={staticFile(v.music)} volume={v.vol} />
      <S1 frame={frame} />
      <S2 frame={frame} />
      <S3 frame={frame} />
      <S4 frame={frame} />
      <S5 frame={frame} />
      <S6 frame={frame} />
      <S8 frame={frame} />

      {/* Whooshes at scene transitions */}
      {transitions.map((t, i) => (
        <Sequence key={`w${i}`} from={t}><Audio src={staticFile(v.whooshes[i % v.whooshes.length])} volume={0.25} /></Sequence>
      ))}
      {/* CTA riser + hit */}
      <Sequence from={384}><Audio src={staticFile("audio/promo/riser-court.wav")} volume={0.3} /></Sequence>
      <Sequence from={392}><Audio src={staticFile(v.hit)} volume={0.4} /></Sequence>

      {/* Clicks */}
      <Sequence from={86}><Audio src={staticFile(v.click)} volume={0.35} /></Sequence>
      <Sequence from={150}><Audio src={staticFile(v.click)} volume={0.35} /></Sequence>
      <Sequence from={291}><Audio src={staticFile(v.click)} volume={0.35} /></Sequence>

      {/* Checkbox pops */}
      {[210, 218, 226, 234, 242, 250].map((f, i) => (
        <Sequence key={`p${i}`} from={f}><Audio src={staticFile("audio/promo/pop1.mp3")} volume={0.25} /></Sequence>
      ))}
      <Sequence from={342}><Audio src={staticFile("audio/promo/pop1.mp3")} volume={0.25} /></Sequence>
      <Sequence from={360}><Audio src={staticFile("audio/promo/pop3.mp3")} volume={0.25} /></Sequence>

      <Grain opacity={0.02} />
      <Vignette i={0.08} />
    </AbsoluteFill>
  );
};

// Default export (variant 1)
export const PluginPromo: React.FC = () => <PluginPromoInner variant={1} />;
// Named exports for variants
export const PluginPromoV2: React.FC = () => <PluginPromoInner variant={2} />;
export const PluginPromoV3: React.FC = () => <PluginPromoInner variant={3} />;
export const PluginPromoV4: React.FC = () => <PluginPromoInner variant={4} />;
export const PluginPromoV5: React.FC = () => <PluginPromoInner variant={5} />;
