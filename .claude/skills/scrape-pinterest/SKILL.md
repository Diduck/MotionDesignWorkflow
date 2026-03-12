---
name: scrape-pinterest
description: "Scraper et télécharger des vidéos de motion design depuis Pinterest"
argument-hint: "[nombre] [recherche pinterest]"
---

# Scraper des vidéos Pinterest

Tu télécharges des vidéos depuis Pinterest dans `references/pinterest/`.

## Arguments

- `$ARGUMENTS[0]` — nombre de vidéos à télécharger (ex: `10`, `20`, `50`)
- `$ARGUMENTS[1...]` — la recherche Pinterest (ex: `motion design typography`, `kinetic text animation`)

Si aucun argument n'est donné, utilise `10` vidéos et `motion design typography animation`.

## Étapes

### 1. Prépare le dossier de sortie

```bash
mkdir -p references/pinterest
```

### 2. Lance le scraping

Utilise `pinterest-dl search` avec le flag `--video` :

```bash
pinterest-dl search "$ARGUMENTS[1...]" \
  -o references/pinterest \
  -n $ARGUMENTS[0] \
  --video \
  --caption json \
  --verbose \
  --client api
```

**Flags obligatoires :**
- `--video` — ne télécharge QUE les vidéos (MP4)
- `--caption json` — sauvegarde les métadonnées (titre, description, URL source)
- `--client api` — utilise l'API directement (plus rapide, pas besoin de browser)
- `-n` — limite au nombre demandé

### 3. Si l'API échoue, fallback browser

Si `--client api` ne retourne rien ou échoue, relance avec Chromium :

```bash
pinterest-dl search "$ARGUMENTS[1...]" \
  -o references/pinterest \
  -n $ARGUMENTS[0] \
  --video \
  --caption json \
  --verbose \
  --client chromium \
  --backend playwright
```

Si Playwright n'est pas installé, installe-le d'abord :
```bash
python3 -m playwright install chromium
```

### 4. Nettoie les images (garde uniquement les vidéos)

Après le download, supprime les fichiers image (on ne veut que les vidéos) :

```bash
find references/pinterest -type f \( -name "*.jpg" -o -name "*.png" -o -name "*.webp" \) -delete
```

### 5. Compte les résultats

```bash
VIDEO_COUNT=$(find references/pinterest -name "*.mp4" | wc -l | tr -d ' ')
```

## Output

Montre au user :

```
✓ $VIDEO_COUNT vidéos téléchargées dans references/pinterest/

Recherche : "$ARGUMENTS[1...]"
Dossier   : references/pinterest/

Fichiers :
  [liste des .mp4 téléchargés]

Pour relancer avec une autre recherche :
→ /scrape-pinterest 20 kinetic typography dark
```

## Notes

- Les vidéos sont en MP4 (remuxées via ffmpeg)
- Les métadonnées JSON sont à côté de chaque vidéo
- Si `pinterest-dl` n'est pas installé : `pip3 install pinterest-dl`
- Si `ffmpeg` n'est pas installé : `brew install ffmpeg`
