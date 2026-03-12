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
Vérifie que chaque fichier dans `src/videos/*.tsx` (sauf CashflowErreurV6.tsx qui est une référence non-enregistrée) a une `<Composition>` correspondante dans `src/Root.tsx`.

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
✅ Root.tsx : N/N vidéos enregistrées
✅ Cohérence : scénarios ↔ TSX OK
✅ Imports : OK
✅ BIBLE compliance : OK
```
