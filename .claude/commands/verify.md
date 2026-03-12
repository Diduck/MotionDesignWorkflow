---
description: "Vérification complète : TypeScript, Root.tsx, cohérence scénario/code"
---

# Verify

Lance une vérification complète du projet.

## Étapes

### 1. TypeScript
```bash
npx tsc --noEmit
```
Si erreurs → liste-les et propose les fixes.

### 2. Root.tsx
Vérifie que chaque fichier dans `src/videos/*.tsx` a une `<Composition>` correspondante dans `src/Root.tsx`.

### 3. Cohérence scénario ↔ code
Pour chaque vidéo qui a un scénario JSON :
- Vérifie que le nombre de scènes correspond
- Vérifie que les techniques du JSON sont utilisées dans le TSX
- Vérifie que la durée totale correspond

### 4. Imports
Vérifie qu'il n'y a pas d'imports morts dans les fichiers vidéo.

### 5. BIBLE compliance
Vérifie sur les fichiers modifiés (non commités) :
- Z-layers présents
- Camera wander noise2D
- Pas d'interpolate sans easing

## Output

```
✅ TypeScript : OK (0 erreurs)
✅ Root.tsx : 3/3 vidéos enregistrées
⚠️ Cohérence : cashflow-erreur-v2.json → manque Scene3 dans le TSX
✅ Imports : OK
⚠️ BIBLE : CashflowErreurV6.tsx:142 — interpolate sans easing
```
