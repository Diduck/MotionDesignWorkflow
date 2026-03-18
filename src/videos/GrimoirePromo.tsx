/**
 * GrimoirePromo v3 — PIXEL-PERFECT with real PNG icons + exact CSS dimensions
 * Expression library for After Effects
 * 1920×1080 @ 24fps — 6 scenes × 72f, 8f overlap = 392f
 *
 * Uses staticFile() for all real Grimoire icons from public/grimoire-icons/
 * CSS values extracted directly from main.css
 */
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  Sequence,
  Audio,
  staticFile,
  Img,
  Easing,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Grain, Vignette } from "../lib/effects";

const { fontFamily: inter } = loadInter("normal", {
  weights: ["400", "600", "700", "900"],
  subsets: ["latin"],
});

const W = 1920, H = 1080, FPS = 24;
// CSS vars from :root
const BG = "#1d1d1d";
const BG_D = "#0e0e0e";
const BG_H = "#303030";
const BG_DLG = "#202020";
const TX = "#d0d0d0";
const TX_D = "#6a6a6a";
const BD = "#343434";
const BD_F = "#5b5b5b";
const AC = "#066CE7";
const ER = "#DD2424";
const SU = "#4CCE51";
const eO = Easing.bezier(0.16, 1, 0.3, 1);
const eAc = Easing.bezier(0.4, 0, 1, 1);

// Icon helper — real PNG from public/grimoire-icons/, size matches CSS
const GI: React.FC<{ name: string; w?: number; p?: number; style?: React.CSSProperties }> = ({ name, w = 25, p = 6, style }) => (
  <div style={{ width: w, height: w, padding: p, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={staticFile(`grimoire-icons/${name}.png`)} style={{ width: w - p * 2, height: w - p * 2, objectFit: "contain" }} />
  </div>
);

// ─── CAMERA + SCENE SYSTEM ──────────────────────────────────────────────────
interface KF { x: number; y: number; f: number }
interface Shot { f: number; x: number; y: number; z: number; r: number }

const useCam = (frame: number, seed: string) => ({
  wX: noise2D(seed + "x", frame * 0.012, 0) * 4,
  wY: noise2D(seed + "y", frame * 0.009, 0.5) * 3,
  wR: noise2D(seed + "r", frame * 0.007, 0.2) * 0.15,
  wZ: 1 + noise2D(seed + "z", frame * 0.005, 0.8) * 0.002,
});

const useShots = (fl: number, shots: Shot[]) => {
  if (shots.length < 2) return shots[0];
  const fs = shots.map(s => s.f);
  return {
    x: interpolate(fl, fs, shots.map(s => s.x), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO }),
    y: interpolate(fl, fs, shots.map(s => s.y), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO }),
    z: interpolate(fl, fs, shots.map(s => s.z), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO }),
    r: interpolate(fl, fs, shots.map(s => s.r), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO }),
  };
};

const useCurPos = (fl: number, cp?: KF[]) => {
  if (!cp || cp.length < 2) return { cx: 140, cy: 260 };
  let cx = cp[0].x, cy = cp[0].y;
  for (let i = 0; i < cp.length - 1; i++) {
    const a = cp[i], b = cp[i + 1];
    if (fl >= a.f && fl <= b.f) {
      const t = interpolate(fl, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
      cx = interpolate(t, [0, 1], [a.x, b.x]); cy = interpolate(t, [0, 1], [a.y, b.y]); break;
    }
    if (fl > b.f) { cx = b.x; cy = b.y; }
  }
  return { cx, cy };
};

const SW: React.FC<{
  frame: number; S: number; E: number; seed: string;
  shots?: Shot[]; cp?: KF[]; children: React.ReactNode;
}> = ({ frame, S, E, seed, shots = [{ f: 0, x: 0, y: 0, z: 1, r: 0 }, { f: 36, x: -25, y: -12, z: 1.3, r: -0.15 }], cp, children }) => {
  const fl = frame - S, dur = E - S;
  if (fl < -2 || fl > dur + 8) return null;
  const c = useCam(frame, seed);
  const sh = useShots(fl, shots);
  const { cx, cy } = useCurPos(fl, cp);
  const zf = sh.z - 1;
  const fX = cp ? (140 - cx) * zf * 0.7 : 0;
  const fY = cp ? (260 - cy) * zf * 0.5 : 0;
  const oP = interpolate(fl, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
  const oB = interpolate(oP, [0, 0.5, 1], [6, 1, 0], { extrapolateRight: "clamp" });
  const oS = interpolate(oP, [0, 1], [1.06, 1]);
  const eP = interpolate(fl, [dur - 12, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAc });
  const eB = interpolate(eP, [0, 1], [0, 6]);
  const g = interpolate(fl, [dur - 3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ filter: `blur(${oB + eB}px)`, opacity: g, transform: `scale(${oS * c.wZ * sh.z}) translate(${c.wX + sh.x + fX}px, ${c.wY + sh.y + fY}px) rotate(${c.wR + sh.r}deg)` }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── CURSOR ─────────────────────────────────────────────────────────────────
const Cur: React.FC<{ fl: number; path: KF[]; clicks?: number[] }> = ({ fl, path, clicks = [] }) => {
  if (path.length < 2 || fl < path[0].f) return null;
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
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 200, transform: `scale(${cs})`, transformOrigin: "2px 2px", opacity: interpolate(fl, [path[0].f, path[0].f + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}>
      <svg width={20} height={24} viewBox="0 0 17 22" fill="none"><path d="M0.5 0.5L0.5 17.2L4.8 13L8.5 20.5L11.5 19L7.8 11.5L13.5 11.5L0.5 0.5Z" fill="white" stroke="black" strokeWidth={0.8} strokeLinejoin="round" /></svg>
    </div>
  );
};

// ─── WORD REVEAL ────────────────────────────────────────────────────────────
const WR: React.FC<{ text: string; f: number; sz?: number; c?: string; accent?: string; ac?: string }> = ({ text, f, sz = 68, c = "#fff", accent, ac = AC }) => {
  const words = text.split(/(\s+)/);
  let wi = 0;
  return (
    <div style={{ fontFamily: inter, fontSize: sz, fontWeight: 900, fontStyle: "italic", color: c, lineHeight: 1.15, letterSpacing: -1, whiteSpace: "pre-wrap", textAlign: "center" as const }}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        const d = wi * 3; wi++;
        const lf = Math.max(0, f - d);
        const p = interpolate(lf, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO });
        const isA = accent && w.replace(/[^a-zA-ZÀ-ÿ]/g, "") === accent;
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }), filter: `blur(${interpolate(p, [0, 0.7], [5, 0], { extrapolateRight: "clamp" })}px)`, color: isA ? ac : c }}>{w}</span>;
      })}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// PIXEL-PERFECT PANELS (real PNG icons + exact CSS)
// ═══════════════════════════════════════════════════════════════════════════

// .bar — bg #343434, height 1px, margin 0 12px (in dialog: 0 6px)
const Bar: React.FC<{ dialog?: boolean }> = ({ dialog }) => (
  <div style={{ background: BD, height: 1, margin: dialog ? "0 6px" : "0 12px", flexShrink: 0 }} />
);

// ─── MAIN PANEL (index.html — narrow vertical, real proportions) ────────────
const MainPanel: React.FC<{
  fl: number;
  selected?: string;
  successItem?: string;
  errorItem?: string;
}> = ({ fl, selected, successItem, errorItem }) => (
  <div style={{ width: 280, height: 520, background: BG, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", border: `1px solid ${BD}` }}>
    {/* #searchSection — padding 6px 12px, gap 10px, flex */}
    <div style={{ display: "flex", padding: "6px 12px", gap: 10, alignItems: "center", flexShrink: 0 }}>
      {/* .searchBar.box — bg #0e0e0e, border 2.5px solid #343434, border-radius 3px, padding 6px */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", background: BG_D, border: `2.5px solid ${BD}`, borderRadius: 3, padding: "0 0 0 0" }}>
        <GI name="loop" w={25} p={6} />
        <span style={{ fontFamily: inter, fontSize: 14, color: TX, flex: 1 }}>bounce</span>
        <GI name="cross2" w={25} p={6} style={{ opacity: 0.6 }} />
      </div>
      <GI name="filter" w={25} p={6} />
      <GI name="pen-notUse" w={25} p={6} />
    </div>
    <Bar />
    {/* #title — padding 4px 12px, flex space-between */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 12px", flexShrink: 0 }}>
      <span style={{ fontFamily: inter, fontSize: 14, fontWeight: 400, color: TX }}>Your library</span>
      <GI name="plus" w={25} p={6} />
    </div>
    <Bar />
    {/* #stock — padding 4px 12px, gap 2px, flex column */}
    <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "4px 12px", gap: 2, overflow: "hidden" }}>
      {[
        { name: "Bounces", open: true, files: [
          { name: "Elastic Out", color: "#E8B645" },
          { name: "Inertial Bounce" },
          { name: "Overshoot", color: "#45A8E8" },
        ] },
        { name: "Logic", open: true, files: [
          { name: "If Else Switch" },
          { name: "Layer Index Map", color: "#E86445" },
        ] },
        { name: "Texts", open: false, files: [] },
        { name: "Wiggles", open: false, files: [] },
      ].map((folder) => (
        <div key={folder.name} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* .folder > .info — gap 4px, border-radius 3px */}
          <div style={{ display: "flex", gap: 4, alignItems: "center", borderRadius: 3, cursor: "default" }}>
            {/* .switch img — 16×16, rotate(-90deg) closed, rotate(0) open */}
            <div style={{ padding: 8, margin: -8, cursor: "pointer" }}>
              <Img src={staticFile("grimoire-icons/collaps.png")} style={{ width: 16, height: 16, transform: folder.open ? "rotate(0deg)" : "rotate(-90deg)" }} />
            </div>
            {/* folder icon — 30px wide, padding 4px top/bottom */}
            <Img src={staticFile("grimoire-icons/folder.png")} style={{ width: 30, height: 30, paddingTop: 4, paddingBottom: 4, objectFit: "contain" }} />
            <span style={{ fontFamily: inter, fontSize: 14, color: TX, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1 }}>{folder.name}</span>
          </div>
          {/* .file items — padding-left 16px */}
          {folder.open && folder.files.map((file) => {
            const isSuc = successItem === file.name;
            const isErr = errorItem === file.name;
            const isSel = selected === file.name;
            return (
              <div key={file.name} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: 16, borderRadius: 3,
                background: isSuc ? `linear-gradient(to right, rgba(6,108,231,0.8), rgba(6,108,231,0.15))` : isErr ? `linear-gradient(to right, rgba(221,36,36,0.7), rgba(221,36,36,0.1))` : isSel ? BG_H : "transparent",
                boxShadow: isSuc ? `0 0 12px 4px rgba(6,108,231,0.4) inset` : isErr ? `0 0 10px 3px rgba(221,36,36,0.3) inset` : isSel ? `inset 0 0 0 2px ${AC}` : "none",
              }}>
                <div style={{ display: "flex", gap: 4, alignItems: "center", flex: 1, minWidth: 0 }}>
                  <Img src={staticFile("grimoire-icons/expression.png")} style={{ width: 30, height: 30, paddingTop: 4, paddingBottom: 4, objectFit: "contain" }} />
                  {file.color && <div style={{ width: 10, height: 10, borderRadius: "50%", background: file.color, flexShrink: 0 }} />}
                  <span style={{ fontFamily: inter, fontSize: 14, color: TX, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1, minWidth: 0 }}>{file.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                  <GI name="star" w={20} p={2} style={{ opacity: 0.5 }} />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

// ─── EDITOR DIALOG (dialog.html — 420px wide) ──────────────────────────────
const EditorDlg: React.FC<{ fl: number; typed: string }> = ({ fl, typed }) => (
  <div style={{ width: 420, background: BG_DLG, display: "flex", flexDirection: "column", padding: "5px 0", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", border: `1px solid ${BD}` }}>
    {/* #ariane — gap 3px, padding 5px 6px */}
    <div style={{ display: "flex", alignItems: "center", gap: 3, padding: "5px 6px" }}>
      <Img src={staticFile("grimoire-icons/folder.png")} style={{ width: 21, height: 21, objectFit: "contain" }} />
      <span style={{ fontFamily: inter, fontSize: 14, color: TX_D }}>Bounces &gt;</span>
      <span style={{ fontFamily: inter, fontSize: 14, color: TX }}>Elastic Out</span>
    </div>
    <Bar dialog />
    {/* .slide-section */}
    <div style={{ flex: 1, overflow: "hidden" }}>
      {/* Folder select — .dialog-section--inline, padding 0 12px, margin 8px 0 */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", margin: "8px 0" }}>
        <span style={{ fontFamily: inter, fontSize: 13, color: TX, whiteSpace: "nowrap" }}>Folder:</span>
        <div style={{ flex: 1, background: BG_D, border: `2px solid ${BD}`, borderRadius: 6, padding: "6px 28px 6px 10px", fontFamily: inter, fontSize: 14, color: TX }}>✓ Bounces</div>
      </div>
      {/* Color row — gap 6px */}
      <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "0 12px", margin: "8px 0" }}>
        <Img src={staticFile("grimoire-icons/star.png")} style={{ width: 30, height: 30, padding: 6, objectFit: "contain", borderRadius: 4 }} />
        {[{ c: "#E8B645", active: true }, { c: "#45A8E8" }, { c: "#E86445" }, { c: "#45E87B" }, { c: "#A845E8" }].map((dot, i) => (
          <div key={i} style={{ width: 30, height: 30, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", background: dot.active ? "#4e4e4e" : "transparent" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: dot.c }} />
          </div>
        ))}
      </div>
      {/* Name — .field-label 13px, .field-control bg dark, border 2px, radius 6px, padding 8px 32px 8px 10px */}
      <div style={{ padding: "0 12px", margin: "8px 0" }}>
        <div style={{ fontFamily: inter, fontSize: 13, color: TX, marginBottom: 4 }}>Name:</div>
        <div style={{ background: BG_D, border: `2px solid ${BD}`, borderRadius: 6, padding: "8px 10px", fontFamily: inter, fontSize: 14, color: TX }}>Elastic Out</div>
      </div>
      {/* Expression — .field-textarea min-height 120px */}
      <div style={{ padding: "0 12px", margin: "8px 0" }}>
        <div style={{ fontFamily: inter, fontSize: 13, color: TX, marginBottom: 4 }}>Expression:</div>
        <div style={{ background: BG_D, border: `2px solid ${BD_F}`, borderRadius: 6, padding: "8px 10px", fontFamily: "monospace", fontSize: 13, color: SU, minHeight: 120, lineHeight: 1.4 }}>
          {typed}<span style={{ opacity: fl % 14 < 7 ? 1 : 0, color: AC }}>|</span>
        </div>
      </div>
      {/* Note — .field-textarea.is-short min-height 70px + char-counter 11px */}
      <div style={{ padding: "0 12px", margin: "8px 0" }}>
        <div style={{ fontFamily: inter, fontSize: 13, color: TX, marginBottom: 4 }}>Note:</div>
        <div style={{ background: BG_D, border: `2px solid ${BD}`, borderRadius: 6, padding: "8px 10px", fontFamily: inter, fontSize: 14, color: TX, minHeight: 70 }}>Classic elastic with overshoot</div>
        <div style={{ fontFamily: inter, fontSize: 11, color: TX_D, textAlign: "right" as const, marginTop: 4 }}>35/80</div>
      </div>
    </div>
    {/* .dialog-actions — margin 8px 12px 6px, gap 8px, flex-end */}
    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, margin: "8px 12px 6px", background: BG_DLG }}>
      {/* .btn — padding 6px 20px, border-radius 20px, border 2px solid #343434, bg #1d1d1d */}
      <div style={{ padding: "6px 20px", borderRadius: 20, border: `2px solid ${BD}`, background: BG, fontFamily: inter, fontSize: 14, color: TX }}>Cancel</div>
      {/* .btn-primary — same + bg accent, border accent, color #fff */}
      <div style={{ padding: "6px 20px", borderRadius: 20, background: AC, border: `2px solid ${AC}`, fontFamily: inter, fontSize: 14, color: "#fff" }}>Ok</div>
    </div>
  </div>
);

// ─── ERROR DIALOG (errorDialog.html — 350px) ───────────────────────────────
const ErrorDlg: React.FC<{ checked: boolean }> = ({ checked }) => (
  <div style={{ width: 350, background: BG_DLG, display: "flex", flexDirection: "column", padding: "5px 0", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", border: `1px solid ${BD}` }}>
    {/* .error-header — gap 10px, padding 10px 20px */}
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px" }}>
      <Img src={staticFile("grimoire-icons/warning.png")} style={{ width: 30, height: 30, objectFit: "contain", opacity: 0.7 }} />
      <span style={{ fontFamily: inter, fontSize: 14, color: TX }}>Error</span>
    </div>
    <Bar dialog />
    {/* .error-content — padding 10px 12px */}
    <div style={{ padding: "10px 12px", flex: 1 }}>
      <p style={{ fontFamily: inter, fontSize: 13, color: TX, lineHeight: 1.4 }}>
        <span style={{ color: ER }}>Expression error</span> on "Position": After Effects error — Unexpected token ')'
      </p>
    </div>
    {/* .dialog-actions .error-actions — space-between */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "8px 12px 6px" }}>
      {/* .error-checkbox-row — gap 6px */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Img src={staticFile(checked ? "grimoire-icons/select-box.png" : "grimoire-icons/unselect-box.png")} style={{ width: 14, height: 14, objectFit: "contain" }} />
        <span style={{ fontFamily: inter, fontSize: 11, color: TX }}>Don't show again</span>
      </div>
      <div style={{ padding: "6px 20px", borderRadius: 20, background: AC, border: `2px solid ${AC}`, fontFamily: inter, fontSize: 14, color: "#fff" }}>OK</div>
    </div>
  </div>
);

// ─── PANEL WRAPPER ──────────────────────────────────────────────────────────
const PW: React.FC<{ children: React.ReactNode; rY?: number; sc?: number }> = ({ children, rY = 4, sc = 1.2 }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ perspective: 1200 }}>
      <div style={{ transform: `rotateY(${rY}deg) scale(${sc})`, transformOrigin: "center", position: "relative" }}>{children}</div>
    </div>
  </AbsoluteFill>
);

// ═══════════════════════════════════════════════════════════════════════════
// SCENES — S1:0-72, S2:64-136, S3:128-200, S4:192-264, S5:256-328, S6:320-392
// ═══════════════════════════════════════════════════════════════════════════

const S1: React.FC<{ frame: number }> = ({ frame }) => (
  <SW frame={frame} S={0} E={72} seed="g1" shots={[{ f: 0, x: 0, y: 0, z: 1, r: 0 }, { f: 28, x: 0, y: 12, z: 1.12, r: 0.12 }]}>
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: 120 }}>
      <WR text="Tes expressions After Effects organisées" f={frame} accent="organisées" />
    </AbsoluteFill>
  </SW>
);

const S2: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 64, fl = frame - S;
  // Cursor on Inertial Bounce (panel-relative: ~200, 210)
  const cp: KF[] = [{ x: 230, y: 100, f: 5 }, { x: 200, y: 210, f: 22 }, { x: 200, y: 210, f: 35 }, { x: 200, y: 245, f: 48 }];
  return (
    <SW frame={frame} S={S} E={S + 72} seed="g2" cp={cp} shots={[{ f: 0, x: 8, y: -5, z: 1, r: 0.12 }, { f: 32, x: -35, y: -20, z: 1.4, r: -0.18 }]}>
      <AbsoluteFill style={{ backgroundColor: "#0f0f0f" }}>
        <PW rY={5} sc={1.3}>
          <MainPanel fl={fl} selected={fl >= 22 ? "Inertial Bounce" : undefined} />
          <Cur fl={fl} path={cp} clicks={[22, 40]} />
        </PW>
      </AbsoluteFill>
    </SW>
  );
};

const S3: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 128, fl = frame - S;
  const expr = "value + wiggle(3, 25)[1]";
  const typed = expr.slice(0, Math.min(expr.length, Math.floor(interpolate(fl, [10, 40], [0, expr.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO }))));
  const cp: KF[] = [{ x: 350, y: 350, f: 5 }, { x: 300, y: 270, f: 18 }, { x: 300, y: 270, f: 40 }, { x: 360, y: 430, f: 54 }];
  return (
    <SW frame={frame} S={S} E={S + 72} seed="g3" cp={cp} shots={[{ f: 0, x: -12, y: 5, z: 1, r: -0.1 }, { f: 30, x: -45, y: -25, z: 1.4, r: -0.22 }]}>
      <AbsoluteFill style={{ backgroundColor: "#0d0d0d" }}>
        <PW rY={-5} sc={1.1}>
          <EditorDlg fl={fl} typed={typed} />
          <Cur fl={fl} path={cp} clicks={[18, 54]} />
        </PW>
      </AbsoluteFill>
    </SW>
  );
};

const S4: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 192, fl = frame - S;
  const cp: KF[] = [{ x: 200, y: 300, f: 5 }, { x: 250, y: 180, f: 18 }, { x: 200, y: 200, f: 38 }];
  return (
    <SW frame={frame} S={S} E={S + 72} seed="g4" cp={cp} shots={[{ f: 0, x: 0, y: 0, z: 1.05, r: 0.08 }, { f: 20, x: 12, y: -8, z: 1.3, r: 0.12 }, { f: 40, x: -20, y: 5, z: 1.2, r: -0.1 }]}>
      <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
        {/* Error dialog first half */}
        {fl < 34 && (
          <PW rY={3} sc={1.25}>
            <ErrorDlg checked={fl >= 28} />
            <Cur fl={fl} path={cp} clicks={[18, 28]} />
          </PW>
        )}
        {/* Success on main panel second half */}
        {fl >= 36 && (
          <PW rY={-4} sc={1.25}>
            <MainPanel fl={fl} successItem={fl >= 40 && fl < 56 ? "Elastic Out" : undefined} />
            {fl >= 40 && fl < 56 && (
              <div style={{ position: "absolute", bottom: -32, left: "50%", transform: "translateX(-50%)", fontFamily: inter, fontSize: 14, fontWeight: 700, color: SU, opacity: interpolate(fl, [40, 44, 52, 56], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), textShadow: `0 0 8px ${SU}` }}>✓ Expression applied</div>
            )}
          </PW>
        )}
      </AbsoluteFill>
    </SW>
  );
};

const S5: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 256, fl = frame - S;
  return (
    <SW frame={frame} S={S} E={S + 72} seed="g5" shots={[{ f: 0, x: -8, y: 4, z: 1.05, r: -0.08 }, { f: 32, x: 25, y: -12, z: 1.35, r: 0.15 }]}>
      <AbsoluteFill style={{ backgroundColor: "#0f0f0f" }}>
        <PW rY={-5} sc={1.3}>
          <MainPanel fl={fl} errorItem={fl >= 15 && fl < 42 ? "If Else Switch" : undefined} />
          {fl >= 15 && fl < 42 && (
            <div style={{ position: "absolute", bottom: -32, left: "50%", transform: "translateX(-50%)", fontFamily: inter, fontSize: 14, fontWeight: 700, color: ER, opacity: interpolate(fl, [15, 19, 38, 42], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), textShadow: `0 0 8px ${ER}` }}>✕ Expression error</div>
          )}
        </PW>
      </AbsoluteFill>
    </SW>
  );
};

const S6: React.FC<{ frame: number }> = ({ frame }) => {
  const S = 320, fl = frame - S;
  const tp = spring({ frame: fl, fps: FPS, config: { stiffness: 140, damping: 20, mass: 0.8 } });
  return (
    <SW frame={frame} S={S} E={S + 72} seed="g6" shots={[{ f: 0, x: 0, y: 0, z: 1, r: 0 }]}>
      <AbsoluteFill style={{ backgroundColor: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <div style={{ width: 60, height: 60, borderRadius: 12, background: "linear-gradient(135deg, #00005b, #7b68ee)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontSize: 28, fontWeight: 900, color: "#c4a1ff", opacity: interpolate(tp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(tp, [0, 1], [0.7, 1])}) rotate(${interpolate(tp, [0, 1], [-10, 0])}deg)` }}>Ae</div>
        <div style={{ filter: `blur(${interpolate(tp, [0, 0.5, 1], [12, 3, 0], { extrapolateRight: "clamp" })}px)`, transform: `scale(${interpolate(tp, [0, 1], [1.12, 1])})`, textAlign: "center" as const }}>
          <div style={{ fontFamily: inter, fontSize: 100, fontWeight: 900, fontStyle: "italic", color: "#fff", letterSpacing: -3 }}>Grimoire</div>
        </div>
        <div style={{ fontFamily: inter, fontSize: 20, fontWeight: 600, color: TX_D, letterSpacing: "0.12em", textTransform: "uppercase" as const, opacity: interpolate(fl, [30, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(fl, [30, 42], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eO })}px)` }}>
          Expression Library for After Effects
        </div>
      </AbsoluteFill>
    </SW>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
const GV: Record<number, { music: string; vol: number; whoosh: string; hit: string }> = {
  1: { music: "audio/grimoire/m-intro.wav", vol: 0.14, whoosh: "audio/grimoire/trans1.mp3", hit: "audio/grimoire/bass-impact.mp3" },
  2: { music: "audio/grimoire/m-deep.mp3", vol: 0.12, whoosh: "audio/grimoire/bass-whoosh.mp3", hit: "audio/grimoire/cinematic1.mp3" },
  3: { music: "audio/grimoire/m-motiv.mp3", vol: 0.10, whoosh: "audio/grimoire/trans3.mp3", hit: "audio/grimoire/horn.mp3" },
  4: { music: "audio/grimoire/m-nightcrawl.mp3", vol: 0.13, whoosh: "audio/grimoire/trans5.mp3", hit: "audio/grimoire/cinematic3.mp3" },
  5: { music: "audio/grimoire/m-intro-a.wav", vol: 0.14, whoosh: "audio/grimoire/whoosh1.mp3", hit: "audio/grimoire/bass-drop.mp3" },
};

const Inner: React.FC<{ variant?: number }> = ({ variant = 1 }) => {
  const frame = useCurrentFrame();
  const v = GV[variant] || GV[1];
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Audio src={staticFile(v.music)} volume={v.vol} />
      <S1 frame={frame} /><S2 frame={frame} /><S3 frame={frame} /><S4 frame={frame} /><S5 frame={frame} /><S6 frame={frame} />
      {[64, 128, 192, 256, 320].map((t, i) => <Sequence key={`w${i}`} from={t}><Audio src={staticFile(v.whoosh)} volume={0.25} /></Sequence>)}
      <Sequence from={86}><Audio src={staticFile("audio/grimoire/click1.wav")} volume={0.35} /></Sequence>
      <Sequence from={146}><Audio src={staticFile("audio/grimoire/click2.wav")} volume={0.35} /></Sequence>
      <Sequence from={210}><Audio src={staticFile("audio/grimoire/error.wav")} volume={0.25} /></Sequence>
      <Sequence from={232}><Audio src={staticFile("audio/grimoire/success.wav")} volume={0.3} /></Sequence>
      <Sequence from={271}><Audio src={staticFile("audio/grimoire/error.wav")} volume={0.2} /></Sequence>
      <Sequence from={320}><Audio src={staticFile("audio/grimoire/riser.wav")} volume={0.3} /></Sequence>
      <Sequence from={328}><Audio src={staticFile(v.hit)} volume={0.4} /></Sequence>
      <Grain opacity={0.025} /><Vignette i={0.15} />
    </AbsoluteFill>
  );
};

export const GrimoirePromo: React.FC = () => <Inner variant={1} />;
export const GrimoirePromoV2: React.FC = () => <Inner variant={2} />;
export const GrimoirePromoV3: React.FC = () => <Inner variant={3} />;
export const GrimoirePromoV4: React.FC = () => <Inner variant={4} />;
export const GrimoirePromoV5: React.FC = () => <Inner variant={5} />;
