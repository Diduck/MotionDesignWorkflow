---
description: "Créer un plan d'implémentation avant de coder"
---

# Plan

Avant de coder, crée un plan structuré.

## Process

1. Lis les fichiers pertinents au contexte :
   - `src/lib/BIBLE.md` si c'est une vidéo
   - Le scénario JSON si c'est une animation
   - Le design template si spécifié
   - Le code existant si c'est un refactoring

2. Délègue au **planner agent** pour créer le plan

3. Affiche le plan et demande validation avant de continuer

## Arguments

`$ARGUMENTS` — description de ce qui doit être planifié

Si pas d'arguments, analyse le contexte actuel (fichiers modifiés, derniers commits) et propose un plan pour la suite logique.
