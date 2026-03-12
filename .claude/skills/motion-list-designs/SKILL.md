---
name: motion-list-designs
description: "Liste les templates de direction artistique disponibles avec une description visuelle de chaque style"
argument-hint: ""
---

# List Designs — Catalogue des templates DA

Affiche la liste des design templates disponibles dans `src/designs/`.

## Action

1. Liste les fichiers `src/designs/*.md`
2. Affiche le catalogue ci-dessous (mis à jour si nouveaux fichiers)

## Affiche EXACTEMENT ce texte :

```
┌──────────────────────────────────────────────────────────────────────┐
│  DESIGN TEMPLATES — Direction Artistique                            │
│  Utilisation : /motion-from-transcript nom "texte" template          │
│            ou : /motion-scenario nom "sujet" template               │
└──────────────────────────────────────────────────────────────────────┘

  ID                    │ Style
  ──────────────────────┼───────────────────────────────────────────────
  agency-bold           │ Corporate audacieux, jaune vif, typo uppercase massive
  clinical-scan         │ Scientifique/médical, vert menthe, clean et froid
  crypto-narrator       │ Docu crypto sombre, bleu nuit, glow lumineux
  desk-grid             │ Bureau conspiracy-board, rouge sur kraft, éditorial
  glass-shatter         │ Motivationnel assertif, gris + vert émeraude, photos N&B
  golden-hustle         │ Luxe noir & or, hustle energy, néon sur silhouettes
  grid-burst            │ Magazine éditorial chaud, star-bursts rouges sur grille
  halftone-editorial    │ Risograph vintage, crème, tramé print, typo condensée
  leather-iris          │ Cuir noir conspirationniste, rouge sang, œil motif
  minimal-brain         │ Ultra-minimal blanc, objet 3D hero isolé, chirurgical
  mono-blob             │ Suisse monochrome, blobs organiques flous, noir & blanc
  olive-network         │ Corporate terreux, olive + ambre, réseaux hub-spoke
  outreach-hud          │ Tech-noir surveillance, HUD overlays, VHS glitch
  pitch-reel            │ Pitch deck agressif, crème/noir alternés, slams rouges
  velvet-throne         │ Premium nocturne, violet profond, silhouettes flat
  white-gallery         │ Galerie d'art minimale, blanc pur, serif éditorial

  ──────────────────────┼───────────────────────────────────────────────
  (default)             │ Rouge accent classique, Inter + Playfair, polyvalent
  ──────────────────────┴───────────────────────────────────────────────

  💡 Sans template → le design par défaut (rouge/noir) s'applique.
  💡 /motion-design [nom] [description] → crée un nouveau template.
```

## Si des fichiers .md existent dans src/designs/ qui ne sont PAS dans la liste ci-dessus

Ajoute-les dynamiquement en lisant le fichier et en extrayant l'ambiance/mood décrite dans les premières lignes.
