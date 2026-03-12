---
paths:
  - "src/videos/**/*.tsx"
---

# Camera Rules

## Wander organique (TOUJOURS présent)

```tsx
const wX = noise2D("cNx", fl * 0.012, 0) * 10;    // X: ±10px
const wY = noise2D("cNy", fl * 0.01, 0.5) * 7;    // Y: ±7px
const wR = noise2D("cNr", fl * 0.008, 0.2) * 0.35; // Rotation: ±0.35°
const wZ = 1 + Math.sin(fl * 0.05) * 0.003;        // Zoom: ±0.3%
```

Seeds UNIQUES par scène (ex: "c1x", "c2x", "c3x").

## Types de scènes

| Type | Camera enter | During | Camera exit |
|------|-------------|--------|-------------|
| Hook (dark) | Zoom-out reveal (1.6→1) + blur | Micro-wander + breathe | Wipe rapide |
| Problem (light) | Swing-in latéral (-500→0) | Wander + léger zoom-in | Punch-out |
| Solution (dark) | Drop-in vertical (top→center) | Slow zoom-in majestueux | Fade doux |

## Screen shake

```tsx
const skD = Math.max(0, 1 - (fl - IMPACT_FRAME) / 10); // Decay sur 10 frames
const skX = fl >= IMPACT_FRAME ? Math.sin(fl * 4.2) * INTENSITY * skD : 0;
const skY = fl >= IMPACT_FRAME ? Math.cos(fl * 5.5) * INTENSITY * 0.7 * skD : 0;
```

Fréquences X et Y différentes pour éviter le mouvement circulaire.
