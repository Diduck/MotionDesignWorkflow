---
name: motion-design
description: "Créer une Direction Artistique (palette, typo, ambiance) pour un projet vidéo"
argument-hint: "[nom-du-design] [description de l'ambiance/marque]"
---

# Créer une Direction Artistique

Tu crées `src/designs/$ARGUMENTS[0].ts` — un fichier de design system complet prêt à être utilisé par les vidéos.

## AVANT TOUT — Lis

1. `src/lib/design.ts` — le design par défaut (structure à reproduire)
2. `src/lib/effects.tsx` — les effects existants qui utilisent le design

## Ce que l'utilisateur fournit

`$ARGUMENTS[1]` décrit l'ambiance, la marque, le style voulu. Exemples :
- "luxe immobilier, noir et or, élégant"
- "tech startup, néon bleu/violet, futuriste"
- "bien-être, vert sauge et beige, doux"
- "finance agressive, rouge et noir, bold"

## Crée le fichier design

Fichier : `src/designs/$ARGUMENTS[0].ts`

### Structure OBLIGATOIRE (même exports que `src/lib/design.ts`)

```tsx
/**
 * Design: $ARGUMENTS[0]
 * Ambiance: $ARGUMENTS[1]
 */
import { Easing, spring } from "remotion";
import { loadFont as loadPrimary } from "@remotion/google-fonts/[FontChoisie]";
import { loadFont as loadSecondary } from "@remotion/google-fonts/[FontChoisie2]";

// ─── FONTS ──────────────────────────────────────────────────────────────
const { fontFamily: _primary } = loadPrimary(...);
const { fontFamily: _secondary } = loadSecondary(...);
export const inter = _primary;       // même nom d'export pour compatibilité
export const playfairIt = _secondary; // même nom d'export pour compatibilité

// ─── PALETTE ────────────────────────────────────────────────────────────
export const DARK = "...";
export const LIGHT = "...";
export const ACCENT = "...";
export const WHITE = "#ffffff";
export const TX_DARK = "...";
export const SUBTLE = "...";

// ─── SCALES (Golden Ratio) ──────────────────────────────────────────────
export const PHI = 1.618;
export const FONT = { xs: 18, sm: 29, md: 46, lg: 75, xl: 121, xxl: 196 } as const;
export const SPACE = { xs: 13, sm: 21, md: 34, lg: 55, xl: 89, xxl: 144 } as const;

// ─── EASINGS ────────────────────────────────────────────────────────────
export const eOut = Easing.bezier(0.16, 1, 0.3, 1);
export const eOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);
export const eAccel = Easing.bezier(0.4, 0, 1, 1);

// ─── SPRING HELPER ──────────────────────────────────────────────────────
export const sp = (
  f: number, d: number, fps: number,
  c = { stiffness: 200, damping: 20, mass: 1 },
) => spring({ frame: Math.max(0, f - d), fps, config: c });
```

## Règles de choix

### Palette (6 couleurs obligatoires)
- **DARK** : fond sombre principal — quasi-noir, légèrement teinté selon l'ambiance
- **LIGHT** : fond clair pour alternance — jamais blanc pur, toujours une teinte
- **ACCENT** : la couleur signature — saturée, impactante, utilisée sur les mots clés
- **WHITE** : toujours `#ffffff` (texte sur fond sombre)
- **TX_DARK** : texte sur fond clair — quasi-noir, légèrement teinté
- **SUBTLE** : texte secondaire, décorations discrètes — désaturé, entre DARK et LIGHT

### Typo (2 fonts obligatoires)
- **Primary (export `inter`)** : titres, mots forts — bold, impact. Doit supporter weights 300, 400, 600, 900
- **Secondary (export `playfairIt`)** : sous-titres, mots doux — contraste avec primary (serif vs sans-serif, italic, etc.)

Choix selon l'ambiance :
| Ambiance | Primary | Secondary |
|---|---|---|
| Luxe/Premium | Playfair Display, Cormorant | Inter, Montserrat |
| Tech/Startup | Inter, Space Grotesk | JetBrains Mono, Fira Code |
| Finance/Bold | Inter, Oswald | Lora, Source Serif |
| Bien-être/Doux | Quicksand, Nunito | Lora, Playfair Display |
| Streetwear/Urban | Bebas Neue, Oswald | Inter, Roboto |

### Easings
- Garde les mêmes easings par défaut sauf si l'ambiance l'exige :
  - Ambiance douce → eOut plus doux : `Easing.bezier(0.25, 1, 0.5, 1)`
  - Ambiance agressive → eOutBack plus prononcé : `Easing.bezier(0.34, 2.2, 0.64, 1)`

### Scales
- Garde le Golden Ratio par défaut. Ne change que si demandé explicitement.

## Vérification

1. Lance `npx tsc --noEmit` — corrige toute erreur
2. Vérifie que les fonts existent dans `@remotion/google-fonts` : `ls node_modules/@remotion/google-fonts/ | grep [FontName]`

## Output

Montre au user :
- La palette avec les 6 couleurs (en hex)
- Les 2 fonts choisies et pourquoi
- Un résumé de l'ambiance créée

## TOUJOURS terminer par

```
✓ Design "$ARGUMENTS[0]" créé : src/designs/$ARGUMENTS[0].ts

Pour l'utiliser dans une vidéo, change l'import dans ton composant :
  import { ... } from "../designs/$ARGUMENTS[0]";
  (au lieu de "../lib/design")

Pour créer une vidéo avec ce design :
→ /motion-scenario [nom] [sujet]
```
