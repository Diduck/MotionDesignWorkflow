---
name: help
description: "Aide rapide — commandes et pipeline Motion Design"
argument-hint: "[commande (optionnel)]"
---

# Help

Si `$ARGUMENTS[0]` est fourni → aide détaillée de cette commande (lis son SKILL.md).
Sinon → affiche le guide ci-dessous.

## Affiche EXACTEMENT ce texte :

```
MOTION DESIGN — Aide rapide
1080×1920 vertical · 24fps · Remotion

─── COMMANDES ──────────────────────────────────────────────────

  /from-transcript [nom] [texte] [template?]
      Transcription → JSON → images AI → TSX → MP4. Tout-en-un.

  /create-scenario [nom] [sujet] [template?]
      Étape 1/2 — Crée le scénario JSON.

  /create-animation [nom-scenario] [NomComposant]
      Étape 2/2 — JSON → images AI → TSX → MP4.

  /render [NomComposant]
      Re-rendre un MP4 (après modif manuelle du TSX).

  /list-designs
      Catalogue des templates de direction artistique.

  /create-design [nom] [ambiance]
      Crée un nouveau template DA.

  /scrape-pinterest [nb] [recherche]
      Télécharge des vidéos de référence.

  /analyse-motion [fichier.mp4 | all]
      Analyse une vidéo → génère un template DA.

  /help [commande?]
      Cette aide, ou aide détaillée d'une commande.

─── PIPELINE ───────────────────────────────────────────────────

  Pas-à-pas :  /create-scenario → /create-animation → MP4
  One-shot  :  /from-transcript → MP4

  Le render MP4 est inclus. /render sert à re-rendre.

─── TEMPLATES DA ───────────────────────────────────────────────

  /list-designs pour voir les 16 templates disponibles.
  Sans template → design par défaut (rouge/noir, Inter + Playfair).

─── PREVIEW ────────────────────────────────────────────────────

  npm run dev → Remotion Studio (preview navigateur)
```

## Aide détaillée par commande

Si `$ARGUMENTS[0]` correspond à une commande, lis son SKILL.md et résume :

| Argument | Fichier skill |
|----------|---------------|
| `from-transcript` | `.claude/skills/from-transcript/SKILL.md` |
| `create-scenario` | `.claude/skills/create-scenario/SKILL.md` |
| `create-animation` | `.claude/skills/create-animation/SKILL.md` |
| `render` | `.claude/skills/render/SKILL.md` |
| `list-designs` | `.claude/skills/list-designs/SKILL.md` |
| `create-design` | `.claude/skills/create-design/SKILL.md` |
| `scrape-pinterest` | `.claude/skills/scrape-pinterest/SKILL.md` |
| `analyse-motion` | `.claude/skills/analyse-motion/SKILL.md` |
