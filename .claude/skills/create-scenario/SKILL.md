---
name: create-scenario
description: "Étape 1/3 — Créer le scénario JSON d'une nouvelle vidéo à partir d'un sujet"
argument-hint: "[nom] [sujet/hook] [template-design (optionnel)]"
---

# Étape 1/3 — Créer le scénario

Tu crées `src/scenarios/$ARGUMENTS[0].json` à partir du sujet donné.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — les principes de motion design (OBLIGATOIRE, lis TOUT)
2. `src/scenarios/cashflow-erreur-v1.json` — le format JSON de référence
3. `src/lib/toolkit.tsx` — les techniques disponibles (lis les exports)
4. **Si un template design est spécifié** (`$ARGUMENTS[2]`) : lis `src/designs/$ARGUMENTS[2].md` — le template de direction artistique. Ce fichier contient palette, typo, éléments, animations, effects, caméra, structure de scènes. **TOUT le scénario doit s'aligner sur ce template.**
   - Si aucun template n'est spécifié, liste les templates disponibles avec `ls src/designs/*.md` et demande à l'utilisateur d'en choisir un, OU utilise le design par défaut (`src/lib/design.ts`).

## Template Design — Comment l'utiliser

Quand un template `.md` est fourni, il REMPLACE le design par défaut :

- **Palette** : utilise les 6 couleurs du template (DARK, LIGHT, ACCENT, WHITE, TX_DARK, SUBTLE) dans le JSON
- **Typography** : les fonts du template dictent le style typographique (tailles, weights, rôles)
- **Elements & Assets** : le template liste les éléments visuels attendus — intègre-les dans les scènes (shapes, textures, 3D objets, photos). Si le template fournit des **prompts de génération d'image AI**, inclus-les dans le JSON sous `"imageAssets"` pour que `/create-animation` puisse les utiliser
- **Animation Map** : le template mappe chaque type de motion à un composant toolkit + spring preset — suis ce mapping pour les `textRevealTechnique` et les entrées d'éléments
- **Effects Stack** : utilise les effects recommandés par le template (et respecte ceux qu'il exclut)
- **Camera** : suis les comportements caméra par type de scène définis dans le template
- **Scene Structure** : respecte le flow de scènes et les durées suggérées par le template

## Crée le JSON

Fichier : `src/scenarios/$ARGUMENTS[0].json`

Structure :
```json
{
  "id": "...",
  "title": "...",
  "format": { "width": 1080, "height": 1920, "fps": 24, "durationFrames": 144 },
  "designTemplate": "nom-du-template-ou-null",
  "palette": {
    "dark": "#0a0a0a", "light": "#f4f0ea", "accent": "#d4382c",
    "text": "#ffffff", "textDark": "#1a1915", "subtle": "#b8b2a8"
  },
  "typography": {
    "primary": "Inter", "primaryWeights": [300, 400, 600, 900],
    "secondary": "PlayfairDisplay", "secondaryWeights": [400]
  },
  "imageAssets": [
    {
      "id": "hero-object",
      "type": "ai-generated",
      "prompt": "le prompt de génération AI du template",
      "usage": "scene 2, Z2 layer, entrée ArcEntrance"
    }
  ],
  "scenes": [...]
}
```

## Choix des techniques — SUIS LA BIBLE

Ne choisis PAS les techniques au hasard. Réfère-toi à la section **"Quand utiliser quelle technique"** de la BIBLE :

- L'émotion du mot dicte le text reveal (choc → scale-explode, mystère → TextScramble, etc.)
- Le contexte de la scène dicte l'effect (erreur → GlitchSlice, premium → PerspectiveTilt, etc.)
- Le flow entre scènes dicte les transitions (hook→problem = wipe+zoom-in, etc.)

**Règle : aucune technique text reveal ne doit apparaître 2 fois dans le même scénario.**

## Structure des 3 scènes — SUIS LA BIBLE section "Cadence"

Respecte le tableau de la BIBLE pour :
- Background alternating (dark → light → dark)
- Camera enter/exit par type de scène
- Layout par type de scène
- Timing des éléments (frame 0-3 camera, 4-8 setup text, 8-16 accent, etc.)

## Pour chaque textBlock, spécifie

```json
{
  "text": "LE MOT",
  "fontSize": 130,
  "fontWeight": 900,
  "color": "accent",
  "position": { "x": 0, "y": 900 },
  "textRevealTechnique": "scale-explode",
  "entrance": { "type": "scale-explode", "startScale": 4, "delay": 8, "motionBlur": true },
  "impact": { "screenShake": { "intensity": 10, "decay": 8, "delay": 8 } }
}
```

Le champ `textRevealTechnique` est CE QUE `/create-animation` utilisera pour choisir le bon composant.

## Output

Confirme au user :
- Résumé de chaque scène (texte + technique + émotion visée)
- Durée totale
- Justification des choix basée sur la BIBLE

## TOUJOURS terminer par

```
Prochaine étape → /create-animation $ARGUMENTS[0] NomDuComposant
```

(Remplace NomDuComposant par un PascalCase du sujet)
