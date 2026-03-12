---
paths:
  - "src/videos/**/*.tsx"
  - "src/scenarios/**/*.json"
  - "src/lib/toolkit.tsx"
  - "src/lib/effects.tsx"
---

# Motion Design Principles (from BIBLE.md)

## Les 7 principes — TOUJOURS respectés

1. **ANTICIPATION** — micro-mouvement inverse avant chaque mouvement majeur
2. **FOLLOW-THROUGH** — éléments secondaires bougent APRÈS le principal (2-4 frames)
3. **STAGING** — un seul élément capte l'attention à la fois
4. **SLOW IN / SLOW OUT** — jamais de mouvement linéaire, toujours spring ou easing
5. **ARC MOTION** — les entrées suivent des arcs, pas des lignes droites
6. **SECONDARY ACTION** — mouvement subtil continu sur Z0/Z1/Z4
7. **EXAGGERATION** — les stats et mots-clés EXPLOSENT, pas de fade timide

## Cadence d'une scène (36 frames = 1.5s @ 24fps)

```
Frame 0-3   : Camera open (blur → sharp)
Frame 2-4   : Z0/Z1 décor commence
Frame 4-8   : Premier texte (setup)
Frame 8-16  : MOT ACCENT (impact, shake)
Frame 16-18 : Secondary actions (underline, particles)
Frame 20-24 : Texte complémentaire
Frame 24-28 : Tag / sous-texte
Frame 28-36 : Camera exit
```

## Règles absolues

- 2-4 frames entre chaque élément de texte
- Le mot accent arrive SEUL — 4-6 frames d'isolation
- Le shake dure 8-12 frames de decay
- Les particules burst 2 frames APRÈS l'impact
- Jamais 2 éléments qui bougent en même temps
- Aucune technique text reveal en doublon dans un même scénario
