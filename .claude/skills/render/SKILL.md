---
name: render
description: "Étape 3/3 — Render la vidéo et l'enregistrer dans le bon dossier"
argument-hint: "[NomComposant]"
---

# Étape 3/3 — Render

Tu render `$ARGUMENTS` en vidéo MP4.

## Étapes

### 1. Vérifie

- Lis `src/Root.tsx` — confirme que `$ARGUMENTS` est enregistré
- Lance `npx tsc --noEmit` — confirme 0 erreur

### 2. Dossier de sortie

- Transforme PascalCase en kebab-case (ex: `ImmoErreur` → `immo-erreur`)
- Vérifie/crée le dossier `out/[kebab-case]/`
- Compte les `.mp4` existants → version = count + 1

### 3. Render

```bash
npx remotion render src/index.ts $ARGUMENTS out/[kebab-case]/v[N].mp4 --codec=h264 --crf=18
```

### 4. Confirme

Affiche la taille du fichier et liste les versions dans le dossier.

## TOUJOURS terminer par

```
✓ Rendu terminé : out/[dossier]/v[N].mp4

Pour créer une nouvelle vidéo :
→ /create-scenario [nom] [sujet de la vidéo]

Pour itérer sur celle-ci :
→ Décris les changements voulus, puis /render $ARGUMENTS
```
