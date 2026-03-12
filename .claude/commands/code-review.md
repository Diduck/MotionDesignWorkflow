---
description: "Revue de code des changements non commités"
---

# Code Review

Lance une revue de code sur les fichiers modifiés.

## Process

1. `git diff` pour voir les changements non commités
2. `git diff --cached` pour les changements stagés
3. Délègue au **code-reviewer agent** pour analyser chaque fichier modifié
4. Affiche le rapport de revue

## Focus

- Qualité TypeScript
- Respect des principes BIBLE.md
- Performance des animations (pas de recalcul inutile)
- Conventions du projet (Z-layers, camera wander, easing)

Si aucun changement non commité, propose de reviewer le dernier commit avec `git show HEAD`.
