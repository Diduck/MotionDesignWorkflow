---
paths:
  - "src/videos/**/*.tsx"
  - "src/scenarios/**/*.json"
---

# Visual Richness Rules

## Scénarios JSON — règles strictes

### Chaque scène DOIT contenir
1. **`textBlocks`** — 2-5 blocs de texte avec techniques variées
2. **`visualElements`** — AU MINIMUM 2 composants visuels (icônes, data-viz, shapes)
3. **`decorativeElements`** — Au moins une grille ou des formes flottantes
4. **`camera`** — Comportement complet (enter, during, exit)
5. **`postProcess`** — Stack d'effets (grain, vignette minimum)

### Images AI — obligatoires quand le sujet le permet
6. **`imageAssets`** — Au moins 1 image AI par vidéo qui traite d'un sujet concret
   - 3D icons pour les objets (cerveau, cible, maison, etc.)
   - Photos moody en Z0 ken-burns pour l'ambiance
   - Flat illustrations pour les scènes humaines / narratives
   - La génération est **automatique** dans le pipeline create-animation

### Anti-répétition sur le scénario entier (7 axes)
1. Aucun `textRevealTechnique` en double
2. Aucun `visualElement.type` principal en double entre scènes consécutives
3. Aucune `entrance` d'AnimatedImage identique entre 2 scènes consécutives
4. Aucune image AI avec le même sujet/objet (pas 2x "brain", 2x "house")
5. Layouts tous différents entre scènes
6. Camera enter tous différents entre scènes
7. Backgrounds alternés (dark → light → dark)

### Anti-répétition entre animations d'une même série
Si d'autres scénarios/TSX du même sujet existent dans `src/scenarios/` et `src/videos/` :
- LIRE les existants avant de créer
- NE PAS réutiliser les mêmes layouts, reveals, entrances, SVG hero, ou sujets d'images
- Le design template donne le STYLE (palette, fonts, type d'images) — la COMPOSITION est toujours originale
- Chaque animation doit pouvoir se distinguer visuellement des autres en 1 seconde

## Vidéos TSX — règles strictes

### Chaque scène TSX DOIT contenir
- **Z0** : Ghost text + PulsingOrb/glow (parallax 0.15x, blur 4px)
- **Z1** : Grid + 2+ éléments décoratifs (FloatingShape, StarBurst, lignes) (parallax 0.3x, blur 1px)
- **Z2** : Dots + 2+ composants visuels de `visuals.tsx` (parallax 0.55x, sharp)
- **Z3** : Texte uniquement, sharp, ancré (0x parallax)
- **Z4** : Bokeh + optionnel shapes flottantes (parallax -0.3x, blur 3px)

### Imports requis
Chaque fichier vidéo doit importer depuis :
- `../lib/effects` — Grain, Vignette, EdgeBlur minimum
- `../lib/visuals` — Au moins 2 composants visuels différents
- `../lib/toolkit` — Au moins 1 composant text reveal (si utilisé dans le JSON)

### Images AI dans le TSX
- Utilise `<AnimatedImage>` de `visuals.tsx` pour toutes les images générées
- `objectFit="contain"` pour les icônes/illustrations, `"cover"` pour les photos/textures
- Photos moody en Z0 avec `entrance="ken-burns"` + `tint` sombre
- 3D icons en Z2 avec `entrance="scale-rotate"` ou `"arc-entrance"`
- Flat illustrations en Z2 avec `entrance="parallax-rise"` ou `"mask-circle"`
- Si l'image n'existe pas encore, le composant gèrera le fallback (staticFile absent)

### Interdit
- ❌ Scène avec SEULEMENT du texte et des effets post-process
- ❌ Même icône dans 2 scènes consécutives
- ❌ Même entrance d'AnimatedImage dans 2 scènes consécutives
- ❌ Plus de 5 textBlocks par scène (surcharge visuelle)
- ❌ Texte sans élément visuel d'accompagnement dans Z2
- ❌ Plus de 2 images AI par scène (mélanger avec composants SVG)
- ❌ Vidéo sur un sujet concret sans aucune image AI (les SVG simples ne suffisent pas)
