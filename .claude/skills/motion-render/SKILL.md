---
name: motion-render
description: "Re-render une vidéo après modifications manuelles (le render est automatique dans create-animation et from-transcript)"
argument-hint: "[NomComposant]"
---

# Re-render une vidéo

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
→ /motion-scenario [nom] [sujet de la vidéo]

Pour itérer sur celle-ci :
→ Décris les changements voulus, puis /motion-render $ARGUMENTS
```
