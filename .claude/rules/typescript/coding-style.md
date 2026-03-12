---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript Coding Style

## Types stricts
- Jamais de `any` — utilise `unknown` + type guard si nécessaire
- Interfaces pour les props de composants
- `as const` pour les objets de config (SPRINGS, EASINGS, FONT, SPACE)
- Pas de `@ts-ignore` — corrige le type à la place

## React / Remotion
- `React.FC<Props>` pour typer les composants
- Destructure les props dans la signature
- Pas de `useState` dans les composants vidéo (tout est frame-driven)
- `useCurrentFrame()` et `useVideoConfig()` en haut du composant

## Remotion specifics
- `interpolate()` avec `extrapolateLeft: "clamp", extrapolateRight: "clamp"` systématiquement
- `spring()` avec config explicite (pas de config par défaut)
- Helper `sp()` de design.ts pour les springs avec delay
- `noise2D()` avec seeds uniques par usage

## Patterns
```tsx
// Bon : early return pour les scènes inactives
const Scene1: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; const END = 36;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);
  // ...
};

// Bon : spring avec delay explicite
const p = sp(fl, 4, fps, { stiffness: 200, damping: 18, mass: 0.6 });

// Bon : interpolate avec clamp
const x = interpolate(p, [0, 1], [-200, 0], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp"
});
```
