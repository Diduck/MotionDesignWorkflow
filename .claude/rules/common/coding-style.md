---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# Coding Style

## Immutabilité (CRITIQUE)
- `const` partout — jamais `let` sauf boucles
- Spread pour les copies : `{ ...obj, key: newVal }`
- Jamais de mutation directe d'objets ou arrays

## Organisation des fichiers
- 200-400 lignes idéal par fichier
- 800 lignes maximum absolu
- Un composant principal par fichier
- Helpers internes en bas du fichier

## Nommage
- PascalCase : composants React, types, interfaces
- camelCase : variables, fonctions, props
- UPPER_SNAKE : constantes globales (couleurs, configs)
- kebab-case : noms de fichiers

## Imports
- Grouper : remotion → react → lib → local
- Pas d'imports morts
- Imports nommés (pas de `import *`)

## Error Handling
- Early return pour les cas limites
- Pas de try/catch sauf aux boundaries externes
- `extrapolateLeft/Right: "clamp"` sur les interpolate
