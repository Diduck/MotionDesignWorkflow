# Motion Design — Remotion Project

## Project Overview

Pipeline de création de vidéos motion design en **React + Remotion**. Format vertical 1080×1920 @ 24fps.

### Workflow
1. `/motion-scenario` → JSON dans `src/scenarios/`
2. `/motion-animate` → TSX dans `src/videos/` + MP4
Ou one-shot : `/motion-from-transcript` → tout automatique
Voir : `/motion-help` et `/motion-list-designs`

### Architecture

```
src/
  lib/
    BIBLE.md          — Principes motion design (LIRE EN PREMIER)
    toolkit.tsx       — Composants réutilisables (CharStagger, TextScramble, etc.)
    effects.tsx       — Post-process (Grain, Vignette, Bokeh, etc.)
    design.ts         — Design system par défaut (palette, typo, easings)
  designs/            — Templates de direction artistique (.md)
  scenarios/          — Plans JSON des vidéos
  videos/             — Composants TSX des vidéos
  Root.tsx            — Registry Remotion
  index.ts            — Entry point
references/
  pinterest/          — Vidéos de référence scrapées
  pinterest/analyses/ — DA-templates JSON extraits
out/                  — Vidéos rendues (MP4)
```

## Principles

### Research-First Development
1. **Lis BIBLE.md** avant toute création de vidéo
2. Lis le design template `.md` s'il existe
3. Lis `CashflowErreurV6.tsx` comme référence de structure (fichier non-enregistré dans Root.tsx, étude uniquement)
4. Ne code jamais une animation sans comprendre le scénario JSON

### Code Style
- **Immutabilité** : `const` partout, spread pour les mises à jour
- **Fichiers** : 200-400 lignes idéal, 800 max
- **Composants** : une scène = un composant `SceneN`
- **Types** : TypeScript strict, pas de `any`
- **Naming** : PascalCase pour les composants, camelCase pour les variables, kebab-case pour les fichiers

### Motion Design Rules
- **5 Z-layers** obligatoires (Z0 deep bg → Z4 foreground bokeh)
- **Parallax** sur chaque layer (texte Z3 = ancré, le reste bouge)
- **Wander organique** : noise2D sur la caméra, toujours
- **Jamais de mouvement linéaire** : spring ou easing sur tout
- **Staging** : un seul élément capte l'attention à la fois
- **Follow-through** : éléments secondaires arrivent 2-4 frames après

### Git Workflow
- Conventional commits : `feat:`, `fix:`, `refactor:`, `chore:`
- Un commit par changement logique
- Tester avec `npx tsc --noEmit` avant chaque commit

### Verification Before Commit
1. `npx tsc --noEmit` — zéro erreur TypeScript
2. Vérifier que Root.tsx inclut la nouvelle Composition
3. Vérifier que le scénario JSON est cohérent avec le TSX

## Commands
- `npm run dev` — Remotion Studio (preview)
- `npm run render` — Render la vidéo par défaut
- `npx remotion render src/index.ts [CompositionId] out/[name]/v1.mp4 --codec=h264 --crf=18`

## Agents
- `planner` (opus) — Plans d'implémentation structurés
- `architect` (opus) — Architecture système et composants
- `animation-designer` (opus) — Conception d'animations avancées
- `code-reviewer` (sonnet) — Revue qualité + sécurité
- `render-manager` (sonnet) — Gestion du pipeline de rendu

## Key Dependencies
- remotion ^4.0.434
- @remotion/noise (noise2D pour wander/parallax)
- @remotion/google-fonts
- @remotion/shapes, @remotion/paths, @remotion/transitions
- @remotion/motion-blur
- @fal-ai/client (génération d'images AI)
