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
const GLOW = "#40b0ff";
const GOLD = "#c8a832";
const TX = "#ffffff";

/* ── camera wander ── */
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

/* ── Light rain (reusable) ── */
const LightRain: React.FC<{ frame: number; cam: { wX: number; wY: number }; count?: number }> = ({
  frame, cam, count = 10,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = 60 + i * (980 / count);
      const h = 120 + (i % 3) * 110;
      const speed = 180 + (i % 4) * 70;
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
            background: `linear-gradient(to bottom, transparent, rgba(255,255,255,${0.05 + (i % 3) * 0.03}), transparent)`,
            transform: pxZ(0, cam),
          }}
        />
      );
    })}
  </>
);

/* ── Bokeh dots (reusable) ── */
const BokehDots: React.FC<{ frame: number; cam: { wX: number; wY: number }; seed: string; count?: number }> = ({
  frame, cam, seed, count = 6,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = 100 + noise2D(`${seed}bx`, i * 0.5, 0) * 400 + 400;
      const y = 600 + noise2D(`${seed}by`, 0, i * 0.5) * 500 + 300;
      const sz = 5 + (i % 3) * 4;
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
            background: `rgba(64,176,255,${0.06 + (i % 3) * 0.04})`,
            filter: `blur(${2 + (i % 2) * 2}px)`,
            transform: pxZ(4, cam),
          }}
        />
      );
    })}
  </>
);

/* ── Vignette (reusable) ── */
const Vignette: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.7) 100%)",
      pointerEvents: "none",
    }}
  />
);

/* ── WordByWord ── */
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
          : `rgb(${Math.round(interpolate(grayP, [0, 1], [136, 255]))},${Math.round(interpolate(grayP, [0, 1], [153, 255]))},${Math.round(interpolate(grayP, [0, 1], [170, 255]))})`;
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
  const cam = useCam(frame, "cn5s1");
  const openP = spring({ frame, fps, config: { stiffness: 120, damping: 18, mass: 0.8 } });
  const openBlur = interpolate(openP, [0, 1], [5, 0]);
  const openScale = interpolate(openP, [0, 1], [1.06, 1]);
  const pushIn = interpolate(frame, [0, 50], [1, 1.03], { extrapolateRight: "clamp" });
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
      <LightRain frame={frame} cam={cam} />

      {/* Z1 — Silhouette (CN4 fix: detailed SVG with shoulders/collar) */}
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
              <radialGradient id="cn5sil" cx="50%" cy="30%">
                <stop offset="0%" stopColor="#2a3a60" />
                <stop offset="60%" stopColor="#1e2e55" />
                <stop offset="100%" stopColor="#1a2a50" />
              </radialGradient>
              <filter id="cn5glow">
                <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={GLOW} floodOpacity="0.3" />
                <feDropShadow dx="0" dy="0" stdDeviation="30" floodColor={GLOW} floodOpacity="0.12" />
              </filter>
            </defs>
            {/* CN4 fix: detailed path with shoulders, V-neck collar, temple-width head */}
            <path
              d="M260 50
                 C230 50 205 65 195 90
                 C185 115 185 145 195 170
                 C200 185 215 198 230 205
                 L228 210
                 C218 215 210 225 205 235
                 L200 250
                 L260 280
                 L320 250
                 L315 235
                 C310 225 302 215 292 210
                 L290 205
                 C305 198 320 185 325 170
                 C335 145 335 115 325 90
                 C315 65 290 50 260 50Z
                 M200 250
                 L140 290
                 C100 315 70 360 60 420
                 C45 500 50 600 60 700
                 L70 850
                 L80 920
                 L240 920
                 L260 860
                 L280 920
                 L440 920
                 L450 850
                 L460 700
                 C470 600 475 500 460 420
                 C450 360 420 315 380 290
                 L320 250"
              fill="url(#cn5sil)"
              stroke={GLOW}
              strokeWidth={2}
              strokeOpacity={0.5}
              filter="url(#cn5glow)"
            />
            {/* Eyes — glowing slits */}
            <ellipse cx="235" cy="130" rx="16" ry="5" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12) * 0.1} />
            <ellipse cx="285" cy="130" rx="16" ry="5" fill="#c8d8e8" opacity={0.7 + Math.sin(frame * 0.12 + 0.3) * 0.1} />
          </svg>
        </div>
      )}

      {/* Z2 — Globe (delay=0, BRIGHT — CN3 fix) */}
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
        {/* Continent lines — more detail */}
        <svg viewBox="0 0 650 650" width={650} height={650} style={{ position: "absolute", top: 0, left: 0 }}>
          <path d="M200 180 C220 160 260 148 300 155 C330 160 355 180 350 210 C345 240 310 260 275 255 C240 250 210 225 200 180Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
          <path d="M350 300 C380 280 420 290 440 320 C455 345 450 390 425 410 C400 430 365 425 350 400 C338 375 340 325 350 300Z" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
          <path d="M170 340 C195 325 235 335 248 365 C260 395 245 430 215 435 C185 440 160 415 165 385 C168 365 170 340 170 340Z" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
          <path d="M280 440 C300 430 330 435 340 455 C350 475 340 500 315 505 C290 510 270 495 275 470 C278 455 280 440 280 440Z" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
        </svg>
      </div>

      {/* Z3 — Word-by-word text */}
      <WordByWord frame={frame} words={["A", "single", "HACKER"]} emphasis={["HACKER"]} startFrame={3} y={180} />

      {/* Z4 — Vignette */}
      <Vignette />
    </AbsoluteFill>
  );
};

/* ═══════════════ SCENE 2 — Mascot + Coins ═══════════════ */
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn5s2");
  const enterP = spring({ frame, fps, config: { stiffness: 200, damping: 18, mass: 0.6 } });

  /* Mascot breathing */
  const breathe = 1 + Math.sin(frame * 0.13) * 0.025;

  /* Coin arc entrance */
  const coinP = spring({ frame: Math.max(0, frame - 4), fps, config: { stiffness: 300, damping: 8, mass: 0.4 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 35%, #1a2340, ${BG})`,
        transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — light rain */}
      <LightRain frame={frame} cam={cam} count={8} />

      {/* Z1 — Mascot glow aura */}
      <div
        style={{
          position: "absolute",
          left: 540 - 200,
          top: 450,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(64,176,255,0.15) 0%, transparent 70%)`,
          transform: pxZ(1, cam),
        }}
      />

      {/* Z2 — Mascot character (delay=1, CN2 fix) */}
      {frame >= 1 && (
        <div
          style={{
            position: "absolute",
            left: 540 - 80,
            top: 420,
            transform: pxZ(2, cam, `scale(${enterP * breathe})`),
          }}
        >
          {/* Head */}
          <div
            style={{
              width: 160,
              height: 160,
              borderRadius: "50%",
              background: "radial-gradient(circle at 40% 35%, #050a15 40%, #2060a0 100%)",
              position: "relative",
              boxShadow: "0 0 30px rgba(64,176,255,0.2)",
            }}
          >
            {/* Eyes — 8px (not 6, CN template rule) */}
            <div style={{ position: "absolute", left: 48, top: 65, width: 8, height: 8, borderRadius: "50%", background: TX }} />
            <div style={{ position: "absolute", left: 104, top: 65, width: 8, height: 8, borderRadius: "50%", background: TX }} />
            {/* Smile */}
            <svg width={40} height={20} style={{ position: "absolute", left: 60, top: 95 }}>
              <path d="M5 5 Q20 18 35 5" fill="none" stroke={TX} strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </div>
          {/* Body */}
          <div
            style={{
              width: 200,
              height: 180,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: "radial-gradient(circle at 40% 30%, #0a1525 30%, #1a4a80 100%)",
              marginTop: -20,
              marginLeft: -20,
              boxShadow: "0 0 40px rgba(64,176,255,0.15)",
            }}
          />
        </div>
      )}

      {/* Z2 — Coins (3 in arc, CN1 size fix) */}
      {[0, 1, 2].map((idx) => {
        const cx = [540 - 120, 540, 540 + 120][idx];
        const cy = 850;
        const sz = idx === 1 ? 100 : 80;
        const coinDelay = idx === 1 ? 0 : 3;
        const cp = spring({
          frame: Math.max(0, frame - 4 - coinDelay),
          fps,
          config: { stiffness: 300, damping: 8, mass: 0.4 },
        });
        const arcY = interpolate(cp, [0, 0.5, 1], [200, -30, 0]);
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: cx - sz / 2,
              top: cy + arcY,
              width: sz,
              height: sz,
              borderRadius: "50%",
              background: `radial-gradient(circle at 40% 35%, #fff 30%, #e8d080 60%, ${GOLD} 100%)`,
              border: `4px solid ${GOLD}`,
              opacity: cp,
              transform: pxZ(2, cam, `rotateY(${frame * 0.9 + idx * 120}deg) scale(${cp})`),
              boxShadow: `0 4px 20px rgba(200,168,50,0.3)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily,
              fontSize: idx === 1 ? 36 : 28,
              fontWeight: 900,
              color: "#1a1a2a",
            }}
          >
            $
          </div>
        );
      })}

      {/* Z3 — Word-by-word text */}
      <WordByWord frame={frame} words={["stole", "$600", "MILLION"]} emphasis={["$600", "MILLION"]} startFrame={3} y={140} />

      {/* Z4 — Vignette */}
      <Vignette />
      <BokehDots frame={frame} cam={cam} seed="cn5s2" count={5} />
    </AbsoluteFill>
  );
};

/* ═══════════════ SCENE 3 — Comparison Bars ═══════════════ */
const Scene3: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const cam = useCam(frame, "cn5s3");

  /* Bar growth springs */
  const bar1P = spring({ frame: Math.max(0, frame - 2), fps, config: { stiffness: 60, damping: 14, mass: 1.5 } });
  const bar2P = spring({ frame: Math.max(0, frame - 6), fps, config: { stiffness: 60, damping: 10, mass: 1.2 } });

  const bar1H = bar1P * 250; /* Normal heist — shorter */
  const bar2H = bar2P * 700; /* This hack — much taller */

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 30%, #1a2340, ${BG})`,
        transform: `scale(${cam.wZ}) translate(${cam.wX}px, ${cam.wY}px) rotate(${cam.wR}deg)`,
      }}
    >
      {/* Z0 — light rain (CN4 fix: lower frame filler) */}
      <LightRain frame={frame} cam={cam} count={12} />

      {/* Z1 — Bar labels (circular avatars replaced with icon circles) */}
      {/* Left bar label */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 1100 - bar1H - 80,
          textAlign: "center",
          transform: pxZ(2, cam),
          opacity: bar1P,
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `2px dashed ${GLOW}`,
            margin: "0 auto 8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily,
            fontSize: 24,
            color: GLOW,
          }}
        >
          🔓
        </div>
        <div style={{ fontFamily, fontSize: 16, color: "#8899aa", fontWeight: 300, whiteSpace: "nowrap" }}>
          Normal heist
        </div>
      </div>

      {/* Right bar label */}
      <div
        style={{
          position: "absolute",
          left: 720,
          top: 1100 - bar2H - 80,
          textAlign: "center",
          transform: pxZ(2, cam),
          opacity: bar2P,
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `3px solid ${GOLD}`,
            margin: "0 auto 8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily,
            fontSize: 24,
            color: GOLD,
          }}
        >
          ⚡
        </div>
        <div style={{ fontFamily, fontSize: 16, color: GOLD, fontWeight: 700, whiteSpace: "nowrap" }}>
          This hack
        </div>
      </div>

      {/* Z2 — Bars */}
      {/* Left bar — shorter */}
      <div
        style={{
          position: "absolute",
          left: 190,
          bottom: 820,
          width: 90,
          height: bar1H,
          borderRadius: "6px 6px 0 0",
          background: `linear-gradient(to top, #1a1a2a, ${GLOW})`,
          transform: pxZ(2, cam),
          boxShadow: `0 0 20px rgba(64,176,255,0.2)`,
        }}
      />
      {/* Right bar — taller (overshoots) */}
      <div
        style={{
          position: "absolute",
          left: 710,
          bottom: 820,
          width: 90,
          height: bar2H,
          borderRadius: "6px 6px 0 0",
          background: `linear-gradient(to top, #1a1a2a, ${GOLD})`,
          transform: pxZ(2, cam),
          boxShadow: `0 0 25px rgba(200,168,50,0.25)`,
        }}
      />

      {/* Base line */}
      <div
        style={{
          position: "absolute",
          left: 150,
          bottom: 818,
          width: 700,
          height: 2,
          background: "rgba(255,255,255,0.1)",
          transform: pxZ(2, cam),
        }}
      />

      {/* Z3 — Word-by-word text */}
      <WordByWord frame={frame} words={["in", "one", "AFTERNOON"]} emphasis={["AFTERNOON"]} startFrame={2} y={140} />

      {/* Z4 — Bokeh dots (CN4 fix: lower frame filler) */}
      <BokehDots frame={frame} cam={cam} seed="cn5s3" count={8} />

      {/* Vignette */}
      <Vignette />
    </AbsoluteFill>
  );
};

/* ═══════════════ MAIN COMPOSITION ═══════════════ */
export const IterCN5HackerHeist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={50}>
        <Scene1 frame={frame} fps={fps} />
      </Sequence>
      <Sequence from={50} durationInFrames={46}>
        <Scene2 frame={frame - 50} fps={fps} />
      </Sequence>
      <Sequence from={96} durationInFrames={48}>
        <Scene3 frame={frame - 96} fps={fps} />
      </Sequence>
    </AbsoluteFill>
  );
};
