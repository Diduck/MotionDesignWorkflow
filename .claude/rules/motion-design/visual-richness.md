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

### Anti-répétition sur le scénario entier
- Aucun `textRevealTechnique` en double
- Aucun `visualElement.type` principal en double entre scènes consécutives
- Layouts variés entre scènes
- Backgrounds alternés (dark → light → dark)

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

### Interdit
- ❌ Scène avec SEULEMENT du texte et des effets post-process
- ❌ Même icône dans 2 scènes consécutives
- ❌ Plus de 5 textBlocks par scène (surcharge visuelle)
- ❌ Texte sans élément visuel d'accompagnement dans Z2
