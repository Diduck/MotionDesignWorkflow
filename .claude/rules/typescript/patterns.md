---
paths:
  - "src/videos/**/*.tsx"
---

# Video Component Patterns

## Structure d'un composant vidéo

```tsx
// 1. Imports remotion
import { useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill } from "remotion";
import { noise2D } from "@remotion/noise";

// 2. Imports design (ou inline si template)
import { inter, playfairIt, DARK, LIGHT, ACCENT, ... } from "../lib/design";

// 3. Imports effects
import { Grain, Vignette, EdgeBlur, Ghost, Bokeh } from "../lib/effects";

// 4. Imports toolkit
import { CharStagger, TextScramble } from "../lib/toolkit";

// 5. Scènes individuelles
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => { ... };
const Scene2: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => { ... };

// 6. Export principal
export const VideoName: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
```

## Z-layers (obligatoire dans chaque scène)

```tsx
{/* Z0 — Deep background : ghost, glow | parallax 0.15x | blur 4px */}
{/* Z1 — Grid/deco : lignes, arcs | parallax 0.3x | blur 1px */}
{/* Z2 — Mid : icônes, particles | parallax 0.55x | sharp */}
{/* Z3 — Text : ANCRÉ, pas de parallax | sharp */}
{/* Z4 — Foreground : bokeh | parallax -0.3x (inverse) | blur 3px */}
```

## Camera system (obligatoire)

Chaque scène a : wander + open + exit + shake (optionnel)
- Wander : noise2D avec seeds uniques
- Open : spring depuis une position off
- Exit : interpolate accéléré vers une direction
- Shake : sin() décroissant après impact
