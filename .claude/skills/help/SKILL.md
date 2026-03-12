---
name: help
description: "Affiche le guide complet du workflow Motion Design — toutes les commandes, le pipeline, les exemples"
argument-hint: "[commande spécifique (optionnel)]"
---

# Motion Design — Guide du workflow

Si `$ARGUMENTS[0]` est fourni, affiche l'aide détaillée de cette commande uniquement.
Sinon, affiche le guide complet ci-dessous.

## Affiche EXACTEMENT ce texte (adapté si argument fourni) :

```
╔══════════════════════════════════════════════════════════════════════╗
║                    MOTION DESIGN — WORKFLOW                         ║
║                    Format: 1080×1920 vertical @ 24fps               ║
╚══════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🎬 PIPELINE PRINCIPAL — De la transcription à la vidéo MP4

  ┌─────────────────────────────────────────────────────────────────┐
  │  OPTION A : Pas-à-pas (plus de contrôle)                       │
  │                                                                 │
  │  Étape 1 → /create-scenario nom "texte ou sujet"               │
  │  Étape 2 → /create-animation nom NomComposant                  │
  │            (génère images AI + TSX + render MP4 automatique)    │
  │                                                                 │
  │  OPTION B : One-shot (tout automatique)                        │
  │                                                                 │
  │  /from-transcript nom "transcription ou sous-titres"            │
  │  → scénario + images AI + TSX + vérification + render MP4      │
  │                                                                 │
  │  Le render MP4 est INCLUS — pas besoin de /render séparément.  │
  │  /render reste dispo pour re-rendre après modifications.       │
  └─────────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  📋 COMMANDES DISPONIBLES

  ──── Création de vidéos ────────────────────────────────────────────

  /from-transcript [nom] [texte]
      Pipeline complet en une commande.
      Prend une transcription, des sous-titres ou un sujet et produit
      le scénario JSON + les images AI + l'animation TSX.
      Ex: /from-transcript immo-erreur "90% des investisseurs ne
          calculent pas leur cashflow avant d'acheter"

  /create-scenario [nom] [sujet] [template-design?]
      Étape 1/3 — Crée le scénario JSON avec les scènes, textes,
      éléments visuels et prompts d'images AI.
      Ex: /create-scenario crypto-hack "Le hack qui a volé 600M$"
      Ex: /create-scenario immo-v2 "Le cashflow" agency-bold

  /create-animation [nom-scenario] [NomComposant]
      Étape 2/2 — Transforme le JSON en composant TSX animé.
      Génère les images AI + crée le TSX + RENDER MP4 automatique.
      Ex: /create-animation crypto-hack CryptoHackV1
      → images AI dans public/generated/
      → src/videos/CryptoHackV1.tsx
      → out/crypto-hack/v1.mp4

  /render [NomComposant]
      Re-render uniquement — après modifications manuelles du TSX.
      Pas besoin en workflow normal (le render est inclus ci-dessus).
      Ex: /render CryptoHackV1
      → out/crypto-hack/v2.mp4

  ──── Direction artistique ──────────────────────────────────────────

  /create-design [nom] [description ambiance]
      Crée un design template (palette, typo, style).
      16 templates existent déjà dans src/designs/*.md
      Ex: /create-design neon-tech "startup tech, néon bleu/violet,
          futuriste, dark mode"

  ──── Recherche & analyse ───────────────────────────────────────────

  /scrape-pinterest [nombre] [recherche]
      Télécharge des vidéos de référence depuis Pinterest.
      Ex: /scrape-pinterest 20 motion design typography

  /analyse-motion [fichier.mp4 | all]
      Analyse une vidéo de référence et génère un DA-template
      réutilisable dans src/designs/.
      Ex: /analyse-motion motion_11.mp4
      Ex: /analyse-motion all

  ──── Aide ──────────────────────────────────────────────────────────

  /help                     Ce guide
  /help [commande]          Aide détaillée d'une commande

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🏗️  ARCHITECTURE DU PROJET

  src/
  ├── lib/
  │   ├── BIBLE.md          Principes motion design (le doc clé)
  │   ├── toolkit.tsx       Composants texte (CharStagger, TextScramble...)
  │   ├── visuals.tsx       Composants visuels (icons, data-viz, shapes,
  │   │                     AnimatedImage pour les images AI)
  │   ├── effects.tsx       Post-process (Grain, Vignette, Bokeh...)
  │   ├── design.ts         Design system par défaut
  │   └── generate-image.ts Backend de génération d'images AI
  ├── designs/              16 templates de direction artistique (.md)
  ├── scenarios/            Plans JSON des vidéos
  ├── videos/               Composants TSX des animations
  └── Root.tsx              Registry Remotion
  scripts/
  ├── generate-image.py     Génération locale GPU (FLUX Schnell)
  └── generate-assets.ts    Batch generation depuis un scénario JSON
  public/generated/         Images AI générées (pour staticFile)
  out/                      Vidéos rendues (MP4)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🖼️  IMAGES AI — 3 backends

  HuggingFace API (défaut)  Token dans .env, rapide, fiable
  Local GPU                  FLUX Schnell sur RTX 4070 (12GB VRAM)
  fal.ai                     Cloud API (nécessite clé FAL)

  Les images sont générées automatiquement par /create-animation.
  6 catégories : 3d-icon, photo-moody, flat-illustration, product,
                 texture, scene-narrative

  13 entrances AnimatedImage :
  scale-rotate | scale-up | slide-up | mask-circle | mask-diamond
  mask-hexagon | mask-horizontal | ken-burns | parallax-rise
  fade-float | arc-entrance | glitch-in | split-doors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🎨 DESIGN TEMPLATES DISPONIBLES (src/designs/)

  agency-bold         Corporate-confident, 3D icons, zoom transitions
  clinical-scan       Medical/clinical, clean white, data-focused
  crypto-narrator     Dark crypto, glitch, neon accents
  desk-grid           Workspace grid, editorial, structured
  glass-shatter       Glass break effects, dramatic reveals
  golden-hustle       Gold/black luxury, hustle culture
  grid-burst          Grid explosion, geometric, energetic
  halftone-editorial  Print/editorial, halftone dots, retro
  leather-iris        Leather texture, warm, premium
  minimal-brain       Ultra-minimal, single 3D hero object
  mono-blob           Monochrome, organic blob shapes
  olive-network       Olive/earth tones, network graphs
  outreach-hud        HUD/sci-fi, data overlays, futuristic
  pitch-reel          Pitch deck style, clean data-viz
  velvet-throne       Purple monochrome, flat silhouettes
  white-gallery       White gallery, minimal, art-focused

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ⚡ EXEMPLES RAPIDES

  # Vidéo complète en une commande (→ JSON + images + TSX + MP4)
  /from-transcript dopamine "La dopamine détruit ta motivation.
  Chaque notification te vole 23 minutes de concentration."
  → out/dopamine/v1.mp4

  # En deux étapes avec design template
  /create-scenario crypto-crash "FTX a perdu 32 milliards en 72h" crypto-narrator
  /create-animation crypto-crash CryptoCrashV1
  → out/crypto-crash/v1.mp4 (render automatique)

  # Re-rendre après modifications manuelles
  /render CryptoCrashV1
  → out/crypto-crash/v2.mp4

  # Trouver de l'inspiration
  /scrape-pinterest 10 kinetic typography motion
  /analyse-motion all

  # Prévisualiser dans Remotion Studio
  npm run dev

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  📏 RÈGLES CLÉS (appliquées automatiquement)

  ✓ 5 Z-layers avec parallax (Z0→Z4)
  ✓ Camera wander organique (noise2D) sur chaque scène
  ✓ Minimum 2 visuels non-texte par scène
  ✓ Aucun text reveal en double dans la vidéo
  ✓ Aucun même SVG/image entre 2 scènes consécutives
  ✓ Backgrounds alternés (dark → light → dark)
  ✓ Template = style partagé, composition = toujours unique
  ✓ Images AI générées automatiquement dans le pipeline
  ✓ Easing sur chaque mouvement (jamais linéaire)
  ✓ Staging : un seul élément capte l'attention à la fois

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  💡 TIPS

  • Commence par /help pour voir ce guide
  • Lis src/lib/BIBLE.md pour comprendre les principes
  • Regarde src/videos/CashflowErreurV6.tsx comme référence de code
  • npm run dev lance le studio Remotion pour prévisualiser
  • Les images AI sont cachées — re-run ne régénère pas les existantes
  • Utilise --force pour forcer la régénération d'images
```

## Si un argument est fourni

Si `$ARGUMENTS[0]` est une commande spécifique, affiche SEULEMENT la section correspondante avec plus de détails :

| Argument | Section à détailler |
|----------|-------------------|
| `from-transcript` | Pipeline one-shot complet, arguments, exemple avec transcription longue |
| `create-scenario` | Les 5 phases, format JSON, les 7 axes anti-répétition |
| `create-animation` | Les imports, la structure par scène, le mapping des composants, les 13 entrances d'images |
| `render` | La commande Remotion, le versioning, les options codec/CRF |
| `create-design` | Les 6 couleurs, les choix typo, les easings |
| `scrape-pinterest` | Les recherches recommandées, le format de sortie |
| `analyse-motion` | Ce qui est extrait, le format DA-template |
| `pipeline` | Le schéma complet du pipeline avec toutes les connexions |
| `images` | Les 6 catégories, les 13 entrances, les 3 backends, les bonnes pratiques de prompt |
| `templates` | Liste les 16 templates avec description + quand les utiliser |
| `rules` | Les règles de divergence créative, les 7 axes, la matrice |

Pour l'aide détaillée, lis le SKILL.md de la commande correspondante et résume les points clés.
