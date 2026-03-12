---
description: "Quality gate complet avant commit ou render"
---

# Quality Gate

Vérification de qualité avant un commit ou render.

## Gates (dans l'ordre)

### Gate 1 — Build
```bash
npx tsc --noEmit
```
❌ Si erreur → STOP, corrige d'abord.

### Gate 2 — Lint basique
Vérifie dans les fichiers modifiés :
- Pas de `console.log` oublié
- Pas de `// TODO` non documenté
- Pas de `any` TypeScript
- Pas de `@ts-ignore`

### Gate 3 — BIBLE Compliance
Sur les fichiers `src/videos/*.tsx` modifiés :
- 5 Z-layers avec parallax
- Camera wander noise2D
- Easing sur chaque interpolate
- Follow-through (délais entre éléments)

### Gate 4 — Root.tsx sync
Toutes les vidéos dans `src/videos/` sont enregistrées dans Root.tsx.

### Gate 5 — Scénario cohérence
Si un scénario JSON existe pour la vidéo modifiée, vérifie la cohérence.

## Output

```
Gate 1 [BUILD]    ✅ Pass
Gate 2 [LINT]     ⚠️ 1 warning (console.log L:42)
Gate 3 [BIBLE]    ✅ Pass
Gate 4 [ROOT]     ✅ Pass
Gate 5 [SCENARIO] ⏭️ Skip (pas de scénario)

Result: PASS (1 warning)
```
