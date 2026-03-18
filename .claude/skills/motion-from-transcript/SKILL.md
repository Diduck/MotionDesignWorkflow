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

### Étape 1 — Analyse VISUAL-FIRST du texte

1. **Lis le texte** fourni par l'utilisateur
2. **Identifie le VISUEL d'abord** :
   - Quel **objet/concept/lieu** peut-on MONTRER visuellement ?
   - **Si template image AI** (glass-shatter, minimal-brain, etc.) → quelles **3-5 images** raconteraient l'histoire ?
   - **Si template vectoriel** (crypto-narrator, olive-network, etc.) → quels **SVG complexes** créer ?
   - **Si pas de template** → défaut = images AI
   - Quel **data-viz** illustre les données ? (stats → ProgressRing, tendances → LineGraph)
3. **Ensuite les mots** :
   - Le **hook** : 1 visuel hero + 1 mot accent. Le visuel STOPPE le scroll.
   - Le **développement** : visuel d'ambiance + data-viz + 1-2 mots
   - La **solution/CTA** : visuel positif + icône + 1 mot accent
4. **Condense** : max 2-5 mots par scène. Le spectateur comprend par le VISUEL, pas le texte.
5. **Safe zone** : tout texte à 120px min des bords gauche/droite, 200px min haut/bas (marges RÉELLES). Dans le code avec `inset:-120` : ML=240, MR=240, MT=320, MB=320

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

**⚠ BUG CRITIQUE** : `AnimatedImage` et les Icons de `visuals.tsx` utilisent `useCurrentFrame()`
qui retourne le frame GLOBAL, PAS le frame local de la scène. Pour les scènes 2+ :
- `delay={START + N}` (pas `delay={N}`)
- `exitFrame={END - N}` (pas `exitFrame={localEnd - N}`)
Voir section dans BIBLE.md pour les détails.

**Les 15 non-négociables PAR SCÈNE** (si un seul manque → vidéo médiocre) :

1. `noise2D` wander X, Y, rotation (import `@remotion/noise`)
2. `wZ` micro-breathe (`noise2D`, PAS `Math.sin`)
3. Camera open spring: blur 3→0 (max 3px!), scale 1.1→1, translate, rotation
4. Camera exit accelerate: translate large, blur, scale, rotation
5. `inset: -120` sur le conteneur camera
6. Z0: `<Ghost>` text + glow radial (parallax 0.15x, blur 4px)
7. Z1: grille SVG 13×22 lignes (parallax 0.3x, blur 1.5px)
8. Z2: `<Dots>` particules + visuels du scénario (parallax 0.55x)
9. Z3: texte sans parallax, mot accent avec `<ChromaticAberration>` + textShadow glow (**SAUF si template interdit ChromaticAberration** → gold glow + scale)
10. Z4: `<Bokeh>` foreground (parallax -0.3x inverse, blur 3px) — **n≥8 dark, n≥6 light**
11. Screen shake sur le mot accent (decay 10 frames)
12. `<Grain />` post-process
13. `<Vignette />` post-process
14. `<LightLeak>` + `<ScanLineFlash>` sur entrée (**SAUF si template les interdit**)
15. `<EdgeBlur />` post-process
16. **Frame 0 hero visible** — opacity ≥0.7 dès frame 0, indépendant du contentOp
17. **contentOp commence à 0.6** — `interpolate(fl, [0,6], [0.6,1])`
18. **Safe margins** — `ML=240, MR=240, MT=320, MB=320` (réel: 120px H, 200px V)
19. **≥2 éléments signature** du template dans ≥2 scènes
20. **3 layouts DIFFÉRENTS** pour 3 scènes — JAMAIS 3× le même
21. **Vertical fill ≥70%** — 3 quarts sur 4 occupés, aucune zone >400px vide
22. **Ghost opacity ≥0.12** — pas 0.025

**Mot accent** toujours traité avec :
- Scale 2.2→1 (max 2.5) + blur 12→0 spring
- `<ChromaticAberration intensity={chroma}>` (si autorisé par template) OU gold textShadow multi-layer
- `textShadow: "0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25"`
- Flash couleur WHITE→ACCENT sur 3 frames

**⚠ AVANT de coder, vérifier le template `.md`** :
- Section "Do not use" → ces effets sont INTERDITS
- Si `LightLeak`/`ChromaticAberration`/`ScanLineFlash` interdits → NE PAS les importer

Crée `src/videos/[NomPascalCase].tsx` et enregistre dans `src/Root.tsx`.

### Étape 4 — Vérifier

1. `npx tsc --noEmit` — 0 erreur
2. Vérifie Root.tsx — Composition enregistrée
3. Vérifie BIBLE compliance :
   - 5 Z-layers ✓
   - Camera wander (4 axes noise2D) ✓
   - Staging ✓
   - Follow-through ✓
   - Easing (jamais linéaire) ✓
   - 2+ visuels par scène ✓
   - Ghost opacity ≥0.12 ✓
   - Bokeh n≥8 (dark) / n≥6 (light) ✓
   - wZ via noise2D (PAS Math.sin) ✓
4. **Vérifie frame 0 brightness** :
   - Hero visible à opacity ≥0.7 dès frame 0 ✓
   - contentOp commence à 0.6 (pas 0) ✓
   - openBlur max 3px ✓
5. **Vérifie template compliance** :
   - Effets interdits absents du code ✓ (vérifier section "Do not use" du template)
   - ≥2 éléments signature du template présents ✓
   - Safe margins : ML=240/MR=240/MT=320/MB=320 dans inset:-120 ✓
6. **Vérifie divergence créative** :
   - Aucun text reveal en double ✓
   - Aucune entrance d'image identique entre scènes consécutives ✓
   - 3 layoutTypes DIFFÉRENTS pour 3 scènes ✓
   - Camera enter variés ✓
   - Images AI : sujets tous uniques ✓
7. **Vérifie vertical fill** :
   - ≥3 quarts verticaux sur 4 occupés par scène ✓
   - Aucune zone >400px vide ✓
   - Zone basse (y>1440) a des éléments à opacity ≥0.4 ✓
8. **Si animation d'une série** — lis les TSX existants du même sujet :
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

### ❌ Ce qu'il NE FAUT PAS faire — TEXTE-FIRST (amateur)
```
Transcription : "Saviez-vous que 90% des investisseurs immobiliers ne calculent pas leur cashflow avant d'acheter ?"

MAUVAIS (karaoké de sous-titres) :
  Scène 1 : "L'erreur que" + "90%" + "des acheteurs" + "font"  ← trop de mots, pas d'image
  Scène 2 : "investir sans" + "CASHFLOW" + "c'est perdre"      ← que du texte, rien de visuel
  Scène 3 : "calcule avant" + "LA RENTABILITÉ"                  ← encore du texte
```

### ✅ Ce qu'il FAUT faire — IMAGE-FIRST (pro)
```
Transcription : "Saviez-vous que 90% des investisseurs immobiliers ne calculent pas leur cashflow avant d'acheter ?"

Scène 1 (Hook) — L'IMAGE raconte, le texte accompagne :
  HERO VISUEL : Image AI 3D maison brisée (glossy red plastic, 400px, Z2, scale-rotate)
  Visuels SVG : ProgressRing(90%) + ExpandingRing sur impact
  Texte : "90%" (accent seul) + "des acheteurs" (support petit)
  → Le spectateur VOIT une maison cassée + 90%, il comprend SANS lire

Scène 2 (Problem) — L'IMAGE raconte :
  BACKGROUND : Photo moody de bureau sombre (Z0, ken-burns, tint dark)
  HERO VISUEL : LineGraph descendant animé (Z2, 300px)
  Visuels SVG : IconArrowTrend(down) + IconCross
  Texte : "CASHFLOW" (accent seul)
  → Le spectateur VOIT un graphique qui chute, il comprend le problème

Scène 3 (Solution) — L'IMAGE raconte :
  HERO VISUEL : Image AI 3D calculatrice verte (glossy, 350px, Z2, arc-entrance)
  Visuels SVG : IconCheck + StatBadge("ROI", "+12%")
  Texte : "calcule" (accent)
  → Le spectateur VOIT une calculatrice ✓, il comprend la solution
```

### Principes VISUAL-FIRST pour le scénario

1. **Minimum 3-5 visuels hero** — images AI OU SVG complexes selon le template
2. Si template image AI → générer 3-5 images (3D renders, photos moody, illustrations)
3. Si template vectoriel → coder 3-5 SVG complexes (globe, formes animées, silhouettes)
4. **Visuel hero en Z2** — 300-500px, c'est ce que le spectateur regarde EN PREMIER
5. **Ambiance en Z0** — photo moody ken-burns OU gradient animé CSS selon le template
6. **Le style colle au template** — si "glossy 3D" → images AI 3D ; si "flat vector SVG" → code SVG

### Principes de condensation
1. **D'abord l'image** — quel visuel raconte ce concept ?
2. **Max 3 blocs de texte par scène** — max 8 mots visibles
3. **Les chiffres → data-viz visuels** — 90% → ProgressRing (pas juste du texte géant)
4. **Les tendances → graphes** — "ça baisse" → LineGraph descendant
5. **Les concepts → images AI** — "cerveau" → image 3D de cerveau, pas le mot "CERVEAU"
6. **Un seul mot accent par scène** — court, 1-2 mots maximum
7. **Safe zone** — texte à 120px min réel des bords gauche/droite, 200px haut/bas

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
