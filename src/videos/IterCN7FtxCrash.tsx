import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
  Sequence,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily } = loadFont();

const BG = "#0a0e1a";
const GLOW = "#40b0ff";
const GOLD = "#c8a832";
const TX = "#ffffff";
const RED = "#e04040";

const useCam = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

const LightRain: React.FC<{ frame: number; cam: { wX: number; wY: number }; count?: number }> = ({ frame, cam, count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = 60 + i * (960 / count);
      const h = 120 + (i % 3) * 110;
      const speed = 180 + (i % 4) * 70;
      const yPos = ((frame * speed * 0.04) % 2200) - 300;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: yPos, width: 1, height: h,
          background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${0.05 + (i % 3) * 0.03}), transparent)`,
          transform: pxZ(0, cam),
        }} />
      );
    })}
  </>
);

const BokehDots: React.FC<{ frame: number; cam: { wX: number; wY: number }; seed: string; count?: number; yBase?: number }> = ({
  frame, cam, seed, count = 6, yBase = 600,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = 100 + noise2D(`${seed}bx`, i * 0.5, 0) * 400 + 400;
      const y = yBase + noise2D(`${seed}by`, 0, i * 0.5) * 500;
      const sz = 5 + (i % 3) * 4;
      return (
        <div key={i} style={{
          position: "absolute", left: x, top: y + Math.sin(frame * 0.06 + i) * 15,
          width: sz, height: sz, borderRadius: "50%",
          background: `rgba(64,176,255,${0.06 + (i % 3) * 0.04})`,
          filter: `blur(${2 + (i % 2) * 2}px)`, transform: pxZ(4, cam),
        }} />
      );
    })}
  </>
);

const Vignette: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.7) 100%)", pointerEvents: "none" }} />
);

/* CN6 fix: startFrame=1 max for word-by-word */
const WordByWord: React.FC<{
  frame: number; words: string[]; emphasis: string[]; startFrame: number; y: number;
}> = ({ frame, words, emphasis, startFrame, y }) => {
  const localF = frame - startFrame;
  return (
    <div style={{
      position: "absolute", top: y, left: 100, right: 100, textAlign: "center",
      fontFamily, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 14px", zIndex: 20,
    }}>
      {words.map((w, i) => {
        const delay = i * 4;
        const p = interpolate(localF - delay, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const isEm = emphasis.includes(w);
        const grayP = interpolate(localF - delay, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const color = isEm ? TX : `rgb(${Math.round(interpolate(grayP, [0, 1], [136, 255]))},${Math.round(interpolate(grayP, [0, 1], [153, 255]))},${Math.round(interpolate(grayP, [0, 1], [170, 255]))})`;
        return (
          <span key={i} style={{
            fontSize: isEm ? 62 : 40, fontWeight: isEm ? 700 : 300, color, opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [8, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
            display: "inline-block",
          }}>{w}</span>
        );
      })}
    </div>
  );
};

/* ═══ SCENE 1 — Mystery Opener ═══ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn7s1");
  const openP = spring({ frame, fps, config: { stiffness: 120, damping: 18, mass: 0.8 } });
  const openBlur = interpolate(openP, [0, 1], [5, 0]);
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const pushIn = interpolate(frame, [0, 48], [1, 1.03], { extrapolateRight: "clamp" });
  const glowPulse = 0.3 + Math.sin(frame * 0.08) * 0.05;

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 20%, #1a2340, ${BG})`,
      filter: `blur(${openBlur}px)`,
      transform: `scale(${openScale * pushIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <LightRain frame={frame} cam={cam} />

      {/* Silhouette */}
      {frame >= 1 && (
        <div style={{
          position: "absolute", left: 540 - 260, top: 150, width: 520, height: 950,
          transform: pxZ(1, cam),
          opacity: interpolate(frame, [1, 7], [0.3, 0.9], { extrapolateRight: "clamp" }),
        }}>
          <svg viewBox="0 0 520 950" width={520} height={950}>
            <defs>
              <radialGradient id="cn7sil" cx="50%" cy="30%">
                <stop offset="0%" stopColor="#2a3a60" />
                <stop offset="60%" stopColor="#1e2e55" />
                <stop offset="100%" stopColor="#1a2a50" />
              </radialGradient>
              <filter id="cn7glow">
                <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.3" />
                <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.12" />
              </filter>
            </defs>
            <path
              d="M260 50 C230 50 205 65 195 90 C185 115 185 145 195 170 C200 185 215 198 230 205 L228 210 C218 215 210 225 205 235 L200 250 L260 280 L320 250 L315 235 C310 225 302 215 292 210 L290 205 C305 198 320 185 325 170 C335 145 335 115 325 90 C315 65 290 50 260 50Z M200 250 L140 290 C100 315 70 360 60 420 C45 500 50 600 60 700 L70 850 L80 920 L240 920 L260 860 L280 920 L440 920 L450 850 L460 700 C470 600 475 500 460 420 C450 360 420 315 380 290 L320 250"
              fill="url(#cn7sil)" stroke={GLOW} strokeWidth={2} strokeOpacity={0.5} filter="url(#cn7glow)"
            />
            <ellipse cx="235" cy="130" rx="16" ry="5" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12) * 0.1} />
            <ellipse cx="285" cy="130" rx="16" ry="5" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12 + 0.3) * 0.1} />
          </svg>
        </div>
      )}

      {/* Globe */}
      <div style={{
        position: "absolute", left: 540 - 325, top: 700, width: 650, height: 650,
        borderRadius: "50%",
        background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0)`,
        boxShadow: `0 0 80px rgba(64,176,255,${glowPulse}), 0 0 160px rgba(64,176,255,0.15)`,
        transform: pxZ(2, cam, `rotateY(${frame * 0.5}deg)`), overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", left: "15%", top: "10%", width: "35%", height: "25%",
          borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
        }} />
        <svg viewBox="0 0 650 650" width={650} height={650} style={{ position: "absolute", top: 0, left: 0 }}>
          <path d="M200 180 C220 160 260 148 300 155 C330 160 355 180 350 210 C345 240 310 260 275 255 C240 250 210 225 200 180Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
          <path d="M350 300 C380 280 420 290 440 320 C455 345 450 390 425 410 C400 430 365 425 350 400 C338 375 340 325 350 300Z" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
        </svg>
      </div>

      {/* CN6 fix: startFrame=1, not 3 */}
      <WordByWord frame={frame} words={["The", "founder", "of", "FTX"]} emphasis={["FTX"]} startFrame={1} y={180} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 2 — Chart Card (Price Crash) ═══ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn7s2");
  const enterP = spring({ frame, fps, config: { stiffness: 200, damping: 18, mass: 0.6 } });
  const cardScale = interpolate(enterP, [0, 1], [0.6, 1]);
  const cardRotX = interpolate(enterP, [0, 1], [15, 0]);

  /* Crash curve trace */
  const curveP = interpolate(frame, [4, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  /* Counter: $16B → $0 */
  const counterVal = Math.max(0, Math.round(interpolate(frame, [4, 40], [16, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) * 10) / 10);

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 30%, #1a2340, ${BG})`,
      transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      <LightRain frame={frame} cam={cam} count={8} />

      {/* CN6 fix: startFrame=1 */}
      <WordByWord frame={frame} words={["lost", "$16", "BILLION"]} emphasis={["$16", "BILLION"]} startFrame={1} y={130} />

      {/* Chart card */}
      <div style={{
        position: "absolute", left: 540 - 430, top: 400, width: 860, height: 440,
        borderRadius: 16, background: "linear-gradient(135deg, #1a2a50, #2080c0)",
        transform: pxZ(2, cam, `scale(${cardScale}) perspective(800px) rotateX(${cardRotX}deg)`),
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(64,176,255,0.15)",
      }}>
        <div style={{ padding: "20px 30px 10px", fontFamily, fontSize: 24, fontWeight: 800, color: TX, letterSpacing: 2, textTransform: "uppercase" }}>
          FTX TOKEN VALUE
        </div>
        <div style={{
          padding: "0 30px", fontFamily, fontSize: 44, fontWeight: 700, color: RED,
          fontVariant: "tabular-nums" as const, display: "flex", alignItems: "center", gap: 12,
        }}>
          <span style={{ fontSize: 20, color: RED }}>▼</span>
          <span>${counterVal}B</span>
        </div>

        {/* Crash curve (goes DOWN) */}
        <svg viewBox="0 0 800 200" width={800} height={200} style={{ position: "absolute", bottom: 20, left: 30 }}>
          <path
            d="M0 30 C100 32 200 35 300 40 C400 50 500 80 600 140 C700 180 750 192 780 195"
            fill="none" stroke={RED} strokeWidth={2.5}
            strokeDasharray={900} strokeDashoffset={900 * (1 - curveP)}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="cn7crashGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={RED} stopOpacity={0.15} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M0 30 C100 32 200 35 300 40 C400 50 500 80 600 140 C700 180 750 192 780 195 L780 200 L0 200Z"
            fill="url(#cn7crashGrad)" opacity={curveP * 0.5}
          />
        </svg>
      </div>

      {/* Card reflection */}
      <div style={{
        position: "absolute", left: 540 - 430, top: 850, width: 860, height: 440,
        borderRadius: 16, background: "linear-gradient(135deg, #1a2a50, #2080c0)",
        transform: pxZ(2, cam, `scale(${cardScale}) scaleY(-1)`),
        opacity: 0.15,
        maskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 50%)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 50%)",
        pointerEvents: "none",
      }} />

      {/* CN4 fix: lower frame filler */}
      <BokehDots frame={frame} cam={cam} seed="cn7s2" count={6} yBase={1100} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ═══ SCENE 3 — Bold Statement ═══ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn7s3");
  const pushIn = interpolate(frame, [0, 44], [1, 1.015], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, #1a2340, ${BG})`,
      transform: `scale(${pushIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
    }}>
      {/* Ghost word */}
      <div style={{
        position: "absolute", top: 700, left: 0, right: 0, textAlign: "center",
        fontFamily, fontSize: 300, fontWeight: 900, color: TX, opacity: 0.035,
        transform: pxZ(0, cam), lineHeight: 1, letterSpacing: -10,
      }}>CRASH</div>

      {/* Atmospheric glow */}
      <div style={{
        position: "absolute", left: 540 - 250, top: 750, width: 500, height: 500,
        borderRadius: "50%", background: "radial-gradient(circle, rgba(64,176,255,0.12) 0%, transparent 70%)",
        transform: pxZ(1, cam), pointerEvents: "none",
      }} />

      <LightRain frame={frame} cam={cam} count={8} />

      {/* CN6 fix: statement at optical center y=860, startFrame=0 */}
      <div style={{
        position: "absolute", top: 860, left: 100, right: 100, textAlign: "center",
        fontFamily, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 14px", zIndex: 20,
      }}>
        {["in", "just", "24", "HOURS"].map((w, i) => {
          const isEm = ["24", "HOURS"].includes(w);
          const delay = i * 3;
          const p = interpolate(frame - delay, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const grayP = interpolate(frame - delay, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const color = isEm ? TX : `rgb(${Math.round(interpolate(grayP, [0, 1], [136, 255]))},${Math.round(interpolate(grayP, [0, 1], [153, 255]))},${Math.round(interpolate(grayP, [0, 1], [170, 255]))})`;
          return (
            <span key={i} style={{
              fontSize: isEm ? 72 : 44, fontWeight: isEm ? 900 : 300, color, opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [15, 0])}px)`,
              display: "inline-block",
              textShadow: isEm ? "0 0 40px rgba(64,176,255,0.3)" : "none",
            }}>{w}</span>
          );
        })}
      </div>

      <BokehDots frame={frame} cam={cam} seed="cn7s3" count={6} />
      <Vignette />
    </AbsoluteFill>
  );
};

export const IterCN7FtxCrash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={48}>
        <Scene1 frame={frame} fps={fps} />
      </Sequence>
      <Sequence from={48} durationInFrames={52}>
        <Scene2 frame={frame - 48} fps={fps} />
      </Sequence>
      <Sequence from={100} durationInFrames={44}>
        <Scene3 frame={frame - 100} fps={fps} />
      </Sequence>
    </AbsoluteFill>
  );
};
