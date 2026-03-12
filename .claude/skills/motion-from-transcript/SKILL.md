---
name: motion-from-transcript
description: "Pipeline complet : transcription → scénario JSON → images AI → animation TSX → render MP4. One-shot."
argument-hint: "[nom] [transcription ou sous-titres] [template-design?]"
---

# From Transcript — Pipeline complet

Tu prends une transcription/sous-titres bruts et tu produis une vidéo motion design complète.

## Arguments

- `$ARGUMENTS[0]` — nom de la vidéo (kebab-case, ex: `immo-erreur-v1`)
- Le **dernier argument** peut être un design template (optionnel). Pour le détecter :
  - Vérifie si le dernier mot correspond à un fichier dans `src/designs/*.md`
  - Si oui → c'est le template, le reste est la transcription
  - Si non → pas de template, tout est transcription → design par défaut
- Le reste des arguments — la transcription, les sous-titres, ou le texte brut

### Détection du template

```
/motion-from-transcript dopamine "La dopamine détruit ta motivation" crypto-narrator
                        ↑ nom     ↑ transcription                    ↑ template

/motion-from-transcript dopamine "La dopamine détruit ta motivation"
                        ↑ nom     ↑ transcription (pas de template → défaut)
```

## Pipeline

### Étape 1 — Analyse du texte

1. **Lis le texte** fourni par l'utilisateur
2. **Extrais** :
   - Le **hook** (stat choc, question, affirmation forte) → Scène 1
   - Le **développement** (explication, problème, why) → Scène 2
   - La **solution/CTA** (réponse, action, conclusion) → Scène 3
3. **Identifie** :
   - Les **mots-clés d'impact** (stats, chiffres, mots émotionnels)
   - Les **données quantifiables** (pourcentages, montants, durées)
   - Le **sujet/thème** principal (finance, santé, tech, etc.)
4. **Condense** : transforme chaque partie en 3-8 mots maximum par scène

### Étape 2 — Créer le scénario

Exécute mentalement `/motion-scenario` avec le contenu extrait :
- Lis `src/lib/BIBLE.md`
- Lis `src/lib/visuals.tsx` (pour connaître les composants visuels disponibles)
- Lis `src/lib/toolkit.tsx` (pour les text reveals)
- **Si template détecté** → lis `src/designs/[template].md` et applique sa DA
- **Si pas de template** → utilise le design par défaut (`src/lib/design.ts`)
- Inscris `"designTemplate": "[template]"` dans le JSON (ou `null` si défaut)
- Crée `src/scenarios/$ARGUMENTS[0].json` avec :
  - 3 scènes minimum
  - Texte condensé (PAS la transcription mot-à-mot)
  - **2+ visualElements par scène** (OBLIGATOIRE)
  - Techniques variées (aucun doublon)
  - Données → data-viz (stats → ProgressRing, tendances → LineGraph, etc.)

### Étape 2b — Générer les images AI (si imageAssets dans le scénario)

Si le scénario contient des `imageAssets`, **génère-les automatiquement** :

```bash
# Génère toutes les images du scénario vers public/generated/
HF_TOKEN=$(grep HF_TOKEN .env | cut -d= -f2) npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json --backend huggingface
```

Vérifie que les fichiers existent dans `public/generated/` avant de passer à l'étape suivante.
Si la génération échoue, continue quand même — le TSX utilisera les composants SVG en fallback.

### Étape 3 — Créer l'animation (CRITIQUE — lis attentivement)

Conversion du nom : `$ARGUMENTS[0]` (kebab-case) → PascalCase pour le composant :
- `immo-erreur-v1` → `ImmoErreurV1`
- `crypto-crash` → `CryptoCrash`
- Règle : supprime les `-`, capitalize chaque segment, garde les chiffres

**LIS le skill `/motion-animate`** (`.claude/skills/motion-animate/SKILL.md`) INTÉGRALEMENT.
Il contient le squelette de code obligatoire que chaque scène doit suivre.

**LIS `src/videos/CashflowErreurV6.tsx`** INTÉGRALEMENT — c'est la référence.
Ton code doit avoir le **même niveau de complexité** (500+ lignes pour 3 scènes).

**Les 15 non-négociables PAR SCÈNE** (si un seul manque → vidéo médiocre) :

1. `noise2D` wander X, Y, rotation (import `@remotion/noise`)
2. `wZ` micro-breathe (sin)
3. Camera open spring: blur 15→0, scale 1.6→1, translate, rotation
4. Camera exit accelerate: translate large, blur, scale, rotation
5. `inset: -120` sur le conteneur camera
6. Z0: `<Ghost>` text + glow radial (parallax 0.15x, blur 4px)
7. Z1: grille SVG 13×22 lignes (parallax 0.3x, blur 1.5px)
8. Z2: `<Dots>` particules + visuels du scénario (parallax 0.55x)
9. Z3: texte sans parallax, mot accent avec `<ChromaticAberration>` + textShadow glow
10. Z4: `<Bokeh>` foreground (parallax -0.3x inverse, blur 3px)
11. Screen shake sur le mot accent (decay 10 frames)
12. `<Grain />` post-process
13. `<Vignette />` post-process
14. `<LightLeak>` + `<ScanLineFlash>` sur entrée
15. `<EdgeBlur />` post-process

**Mot accent** toujours traité avec :
- Scale 4→1 + blur 15→0 spring
- `<ChromaticAberration intensity={chroma}>`
- `textShadow: "0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30"`
- Flash couleur WHITE→ACCENT sur 3 frames

Crée `src/videos/[NomPascalCase].tsx` et enregistre dans `src/Root.tsx`.

### Étape 4 — Vérifier

1. `npx tsc --noEmit` — 0 erreur
2. Vérifie Root.tsx — Composition enregistrée
3. Vérifie BIBLE compliance :
   - 5 Z-layers ✓
   - Camera wander ✓
   - Staging ✓
   - Follow-through ✓
   - Easing ✓
   - 2+ visuels par scène ✓
4. **Vérifie divergence créative** :
   - Aucun text reveal en double ✓
   - Aucune entrance d'image identique entre scènes consécutives ✓
   - Layouts tous différents ✓
   - Camera enter variés ✓
   - Images AI : sujets tous uniques ✓
5. **Si animation d'une série** — lis les TSX existants du même sujet :
   - Vérifie qu'aucun layout/reveal/entrance/SVG n'est réutilisé
   - Le template donne le STYLE, pas la composition

### Étape 5 — Render MP4

Le rendu fait partie du pipeline — on ne s'arrête pas au TSX.

1. **Dossier de sortie** :
   - Transforme le nom en kebab-case → `out/$ARGUMENTS[0]/`
   - Crée le dossier si besoin : `mkdir -p out/$ARGUMENTS[0]`
   - Compte les `.mp4` existants → version = count + 1

2. **Render** :
```bash
npx remotion render src/index.ts [NomComposant] out/$ARGUMENTS[0]/v[N].mp4 --codec=h264 --crf=18
```

3. **Vérifie** que le fichier MP4 existe et affiche sa taille.

## Règles de condensation du texte

### ❌ Ce qu'il NE FAUT PAS faire
```
Transcription : "Saviez-vous que 90% des investisseurs immobiliers ne calculent pas leur cashflow avant d'acheter ?"
Résultat : "Saviez-vous que 90% des investisseurs immobiliers ne calculent pas leur cashflow avant d'acheter ?"
```
→ C'est un karaoké, pas du motion design.

### ✅ Ce qu'il FAUT faire
```
Transcription : "Saviez-vous que 90% des investisseurs immobiliers ne calculent pas leur cashflow avant d'acheter ?"

Scène 1 (Hook) :
  Texte : "L'erreur que" (setup) + "90%" (accent) + "des acheteurs" (support)
  Visuels SVG : ProgressRing(90%) + IconWarning + ExpandingRing
  Image AI : 3D rendered house icon, glossy red plastic → entrance scale-rotate, Z2

Scène 2 (Problem) :
  Texte : "investir sans" (setup) + "CASHFLOW" (accent) + "c'est perdre" (support)
  Visuels SVG : LineGraph(descendant) + IconArrowTrend(down)
  Image AI : Dark moody photo of empty wallet on desk → entrance ken-burns, Z0 (background)
  Image AI : Flat illustration of stressed businessman silhouette → entrance parallax-rise, Z2

Scène 3 (Solution) :
  Texte : "calcule avant" (setup) + "LA RENTABILITÉ" (accent)
  Visuels SVG : IconCheck + StatBadge("ROI", "12%")
  Image AI : 3D rendered calculator icon, glossy green → entrance arc-entrance, Z2
```

### Principes pour les images AI dans le scénario

1. **Au moins 1 image AI par vidéo** — enrichit visuellement au-delà des SVG
2. **Photo moody en Z0** — background cinématique en ken-burns, donne de la profondeur
3. **Icône 3D en Z2** — plus riche visuellement que les icônes SVG simples
4. **Illustration flat en Z2** — pour les concepts humains (personnages, scènes)
5. **Pas plus de 2 images AI par scène** — sinon trop lourd, mélanger avec SVG
6. **Le style des images doit coller au design template** — si le template est "glossy 3D", les images aussi

### Principes de condensation
1. **Max 4 blocs de texte par scène** — chaque mot compte
2. **Les chiffres deviennent des visuels** — 90% → ProgressRing, pas juste du texte
3. **Les tendances deviennent des graphes** — "ça baisse" → LineGraph descendant
4. **Les concepts deviennent des icônes** — "danger" → IconWarning, "succès" → IconCheck
5. **Un seul mot accent par scène** — le reste est setup/support

## Output

```
✓ Pipeline complet terminé pour "$ARGUMENTS[0]"

Texte d'entrée condensé :
  Hook    : [3-8 mots condensés] | Visuels : [liste]
  Problem : [3-8 mots condensés] | Visuels : [liste]  
  Solution: [3-8 mots condensés] | Visuels : [liste]

Fichiers créés :
  📋 src/scenarios/$ARGUMENTS[0].json
  🖼️ public/generated/*.png (images AI)
  🎬 src/videos/[NomPascalCase].tsx
  📦 Root.tsx mis à jour

Vérification :
  TypeScript : ✅ 0 erreurs
  Root.tsx   : ✅ Composition enregistrée
  BIBLE      : ✅ 5 Z-layers, camera, staging, visuels

Rendu :
  🎥 out/$ARGUMENTS[0]/v[N].mp4 ([taille])

→ Pour prévisualiser dans Remotion Studio : npm run dev
→ Pour re-rendre après modifications : /motion-render [NomPascalCase]
```
