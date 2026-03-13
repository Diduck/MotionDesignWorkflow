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

/* ── palette ── */
const BG = "#0a0e1a";
const PRIMARY = "#2196F3";
const GLOW = "#40b0ff";
const GOLD = "#c8a832";
const TX = "#ffffff";
const TX_MUTED = "#8899aa";
const SURFACE = "#142040";

/* ── camera wander (unique seeds per scene) ── */
const useCam = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 10,
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 7,
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.35,
  wZ: 1 + Math.sin(frame * 0.05) * 0.003,
});

/* ── Z-layer parallax ── */
const pxZ = (z: number, cam: { wX: number; wY: number }, extra = "") => {
  const f = [0.15, 0.3, 0.55, 0, -0.3][z] ?? 0;
  return `translate(${cam.wX * f}px, ${cam.wY * f}px) ${extra}`;
};

/* ── WordByWord component ── */
const WordByWord: React.FC<{
  frame: number;
  words: string[];
  emphasis: string[];
  startFrame: number;
  y: number;
}> = ({ frame, words, emphasis, startFrame, y }) => {
  const localF = frame - startFrame;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 100,
        right: 100,
        textAlign: "center",
        fontFamily,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "12px 14px",
        zIndex: 20,
      }}
    >
      {words.map((w, i) => {
        const delay = i * 4;
        const p = interpolate(localF - delay, [0, 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const isEm = emphasis.includes(w);
        const grayP = interpolate(localF - delay, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const color = isEm
          ? TX
          : `rgb(${interpolate(grayP, [0, 1], [136, 255])},${interpolate(grayP, [0, 1], [153, 255])},${interpolate(grayP, [0, 1], [170, 255])})`;
        return (
          <span
            key={i}
            style={{
              fontSize: isEm ? 62 : 40,
              fontWeight: isEm ? 700 : 300,
              color,
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [8, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
              display: "inline-block",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ═══════════════ SCENE 1 — Mystery Opener (Globe + Silhouette) ═══════════════ */
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn4s1");
  const openP = spring({ frame, fps, config: { stiffness: 120, damping: 18, mass: 0.8 } });
  const openBlur = interpolate(openP, [0, 1], [5, 0]);
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const pushIn = interpolate(frame, [0, 54], [1, 1.03], { extrapolateRight: "clamp" });

  /* Globe glow pulse */
  const glowPulse = 0.3 + Math.sin(frame * 0.08) * 0.05;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 20%, #1a2340, ${BG})`,
        filter: `blur(${openBlur}px)`,
        transform: `scale(${openScale * pushIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — light rain */}
      {Array.from({ length: 10 }, (_, i) => {
        const x = 80 + i * 100;
        const h = 150 + (i % 3) * 120;
        const speed = 200 + (i % 4) * 80;
        const yPos = ((frame * speed * 0.04) % 2200) - 300;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: yPos,
              width: 1,
              height: h,
              background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${0.06 + (i % 3) * 0.03}), transparent)`,
              transform: pxZ(0, cam),
            }}
          />
        );
      })}

      {/* Z1 — Silhouette (delay=1 frame) */}
      {frame >= 1 && (
        <div
          style={{
            position: "absolute",
            left: 540 - 260,
            top: 150,
            width: 520,
            height: 950,
            transform: pxZ(1, cam),
            opacity: interpolate(frame, [1, 7], [0.3, 0.9], { extrapolateRight: "clamp" }),
          }}
        >
          <svg viewBox="0 0 520 950" width={520} height={950}>
            <defs>
              <radialGradient id="cn4sil" cx="50%" cy="30%">
                <stop offset="0%" stopColor="#2a3a60" />
                <stop offset="100%" stopColor="#1a2a50" />
              </radialGradient>
              <filter id="cn4glow">
                <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.3" />
                <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.12" />
              </filter>
            </defs>
            <path
              d="M260 60 C200 60 150 110 150 180 C150 230 180 270 220 290 C180 310 120 360 100 450 C80 540 90 650 100 750 L110 900 L420 900 L430 750 C440 650 440 540 420 450 C400 360 340 310 300 290 C340 270 370 230 370 180 C370 110 320 60 260 60Z"
              fill="url(#cn4sil)"
              stroke={GLOW}
              strokeWidth={2}
              strokeOpacity={0.5}
              filter="url(#cn4glow)"
            />
            {/* Eyes */}
            <ellipse cx="230" cy="175" rx="18" ry="6" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12) * 0.1}>
              <animate attributeName="opacity" values="0.6;0.8;0.6" dur="3s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="290" cy="175" rx="18" ry="6" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12) * 0.1} />
          </svg>
        </div>
      )}

      {/* Z2 — Globe (delay=0, BRIGHT, visible from frame 0 — CN3 fix) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 325,
          top: 700,
          width: 650,
          height: 650,
          borderRadius: "50%",
          background: `radial-gradient(circle at 38% 35%, ${GLOW}, #1060a0)`,
          boxShadow: `0 0 80px rgba(64,176,255,${glowPulse}), 0 0 160px rgba(64,176,255,0.15)`,
          transform: pxZ(2, cam, `rotateY(${frame * 0.5}deg)`),
          overflow: "hidden",
        }}
      >
        {/* Specular highlight */}
        <div
          style={{
            position: "absolute",
            left: "15%",
            top: "10%",
            width: "35%",
            height: "25%",
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(255,255,255,0.15), transparent)",
          }}
        />
        {/* Continent lines */}
        <svg viewBox="0 0 650 650" width={650} height={650} style={{ position: "absolute", top: 0, left: 0 }}>
          <path
            d="M200 180 C220 160 280 150 320 170 C340 180 350 200 340 230 C330 260 290 270 260 260 C230 250 200 220 200 180Z"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={1.5}
          />
          <path
            d="M350 300 C380 280 420 290 440 320 C460 350 450 400 420 420 C390 440 360 430 350 400 C340 370 340 330 350 300Z"
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={1.5}
          />
          <path
            d="M180 350 C200 340 240 350 250 380 C260 410 240 440 210 440 C180 440 160 410 170 380Z"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth={1.5}
          />
        </svg>
      </div>

      {/* Z3 — Word-by-word text */}
      <WordByWord
        frame={frame}
        words={["Your", "phone", "has", "more", "POWER"]}
        emphasis={["POWER"]}
        startFrame={3}
        y={180}
      />

      {/* Z4 — Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.04'/%3E%3C/svg%3E")`,
          opacity: 0.5,
          pointerEvents: "none",
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

/* ═══════════════ SCENE 2 — Chart Card (Computing Power) ═══════════════ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn4s2");
  const enterP = spring({ frame, fps, config: { stiffness: 200, damping: 18, mass: 0.6 } });

  /* Card entrance */
  const cardScale = interpolate(enterP, [0, 1], [0.6, 1]);
  const cardRotX = interpolate(enterP, [0, 1], [15, 0]);

  /* Curve trace */
  const curveP = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /* Counter */
  const counterVal = Math.floor(interpolate(frame, [4, 40], [1, 100000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 30%, #1a2340, ${BG})`,
        transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z3 — text (anchored) */}
      <WordByWord
        frame={frame}
        words={["than", "NASA's", "1969"]}
        emphasis={["NASA's", "1969"]}
        startFrame={3}
        y={140}
      />

      {/* Z2 — Chart card */}
      <div
        style={{
          position: "absolute",
          left: 540 - 430,
          top: 420,
          width: 860,
          height: 440,
          borderRadius: 16,
          background: "linear-gradient(135deg, #1a2a50, #2080c0)",
          transform: pxZ(2, cam, `scale(${cardScale}) perspective(800px) rotateX(${cardRotX}deg)`),
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(64,176,255,0.15)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 30px 10px",
            fontFamily,
            fontSize: 24,
            fontWeight: 800,
            color: TX,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          COMPUTING POWER
        </div>

        {/* Counter */}
        <div
          style={{
            padding: "0 30px",
            fontFamily,
            fontSize: 44,
            fontWeight: 700,
            color: GOLD,
            fontVariant: "tabular-nums" as const,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {/* Rocket icon */}
          <svg width={32} height={32} viewBox="0 0 32 32">
            <path d="M16 2 C16 2 24 8 24 20 L20 24 L16 20 L12 24 L8 20 C8 8 16 2 16 2Z" fill={GOLD} />
            <circle cx="16" cy="14" r="3" fill={BG} />
          </svg>
          <span>{counterVal.toLocaleString()}x</span>
        </div>

        {/* Exponential curve */}
        <svg
          viewBox="0 0 800 200"
          width={800}
          height={200}
          style={{ position: "absolute", bottom: 20, left: 30 }}
        >
          <path
            d="M0 180 C100 178 200 175 300 170 C400 160 500 140 600 80 C700 20 750 5 780 2"
            fill="none"
            stroke={TX}
            strokeWidth={2.5}
            strokeDasharray={900}
            strokeDashoffset={900 * (1 - curveP)}
            strokeLinecap="round"
          />
          {/* Glow under curve */}
          <path
            d="M0 180 C100 178 200 175 300 170 C400 160 500 140 600 80 C700 20 750 5 780 2 L780 200 L0 200Z"
            fill="url(#cn4curveGrad)"
            opacity={curveP * 0.3}
          />
          <defs>
            <linearGradient id="cn4curveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={GLOW} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Card reflection */}
      <div
        style={{
          position: "absolute",
          left: 540 - 430,
          top: 870,
          width: 860,
          height: 440,
          borderRadius: 16,
          background: "linear-gradient(135deg, #1a2a50, #2080c0)",
          transform: pxZ(2, cam, `scale(${cardScale}) scaleY(-1)`),
          opacity: 0.15,
          maskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 50%)",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      {/* Z4 — Vignette + grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/* ═══════════════ SCENE 3 — Bold Statement ═══════════════ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn4s3");
  const enterP = spring({ frame, fps, config: { stiffness: 120, damping: 18, mass: 0.8 } });
  const pushIn = interpolate(frame, [0, 42], [1, 1.015], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, #1a2340, ${BG})`,
        transform: `scale(${pushIn * cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Ghost word — atmospheric density */}
      <div
        style={{
          position: "absolute",
          top: 650,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily,
          fontSize: 320,
          fontWeight: 900,
          color: TX,
          opacity: 0.035,
          transform: pxZ(0, cam),
          lineHeight: 1,
          letterSpacing: -10,
        }}
      >
        POWER
      </div>

      {/* Atmospheric glow behind text */}
      <div
        style={{
          position: "absolute",
          left: 540 - 250,
          top: 700,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(64,176,255,0.12) 0%, transparent 70%)`,
          transform: pxZ(1, cam),
          pointerEvents: "none",
        }}
      />

      {/* Light rain */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = 100 + i * 120;
        const h = 120 + (i % 3) * 100;
        const speed = 180 + (i % 4) * 60;
        const yPos = ((frame * speed * 0.04) % 2200) - 300;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: yPos,
              width: 1,
              height: h,
              background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${0.05 + (i % 3) * 0.025}), transparent)`,
              transform: pxZ(0, cam),
            }}
          />
        );
      })}

      {/* Bokeh dots */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 120 + noise2D("cn4bx", i * 0.5, 0) * 400 + 400;
        const y = 400 + noise2D("cn4by", 0, i * 0.5) * 600 + 400;
        const sz = 6 + (i % 3) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y + Math.sin(frame * 0.06 + i) * 15,
              width: sz,
              height: sz,
              borderRadius: "50%",
              background: `rgba(64,176,255,${0.08 + (i % 3) * 0.04})`,
              filter: `blur(${2 + (i % 2) * 2}px)`,
              transform: pxZ(4, cam),
            }}
          />
        );
      })}

      {/* Main text — COMPUTERS */}
      <div
        style={{
          position: "absolute",
          top: 800,
          left: 100,
          right: 100,
          textAlign: "center",
          fontFamily,
          fontSize: 72,
          fontWeight: 900,
          color: TX,
          opacity: interpolate(enterP, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(enterP, [0, 1], [20, 0])}px)`,
          lineHeight: 1.15,
          letterSpacing: 4,
          textShadow: `0 0 40px rgba(64,176,255,0.3)`,
        }}
      >
        COMPUTERS
      </div>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 45%, transparent 25%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/* ═══════════════ MAIN COMPOSITION ═══════════════ */
export const IterCN4NasaPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={54}>
        <Scene1 frame={frame} fps={fps} />
      </Sequence>
      <Sequence from={54} durationInFrames={48}>
        <Scene2 frame={frame - 54} fps={fps} />
      </Sequence>
      {/* Black breath — 10f only for 6s video (CN3 fix) */}
      <Sequence from={102} durationInFrames={10}>
        <AbsoluteFill
          style={{
            backgroundColor: BG,
            opacity: interpolate(frame - 102, [0, 5, 8, 10], [0, 1, 1, 0.8], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      </Sequence>
      <Sequence from={112} durationInFrames={32}>
        <Scene3 frame={frame - 112} fps={fps} />
      </Sequence>
    </AbsoluteFill>
  );
};
