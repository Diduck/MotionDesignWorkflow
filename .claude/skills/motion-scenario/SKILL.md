---
name: motion-scenario
description: "Étape 1/2 — Créer le scénario JSON d'une vidéo à partir d'une transcription, sous-titres, ou sujet"
argument-hint: "[nom] [transcription/sujet] [template-design (optionnel)]"
---

# Étape 1/3 — Créer le scénario

Tu crées `src/scenarios/$ARGUMENTS[0].json` à partir du contenu fourni (transcription, sous-titres, sujet).

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — les principes de motion design (OBLIGATOIRE, lis TOUT y compris "Éléments visuels", "Transitions", "spring() overshoot", "Effets API")
2. `src/lib/toolkit.tsx` — les techniques de texte disponibles (lis les exports)
3. `src/lib/visuals.tsx` — les composants visuels disponibles (icônes, data-viz, shapes — lis les exports)
4. `src/lib/effects.tsx` — les effets post-process disponibles
5. **Si un template design est spécifié** (`$ARGUMENTS[2]`) : lis `src/designs/$ARGUMENTS[2].md`
   - Sinon → design par défaut (`src/lib/design.ts`)
   - L'utilisateur peut voir les templates avec `/motion-list-designs`

## ⚠ RÈGLE FONDAMENTALE : VISUAL-FIRST, PAS TEXT-FIRST

La vidéo motion design raconte par les **VISUELS**, pas par le texte.
Le texte **accompagne** les visuels — il ne les remplace pas.

### Le ratio obligatoire :
- **60-70% de l'écran** = visuels (images AI OU SVG complexes, icônes, data-viz)
- **30-40% de l'écran** = texte
- **Maximum 3 blocs de texte** par scène
- **Maximum 8 mots** de texte visible à un instant T
- **Minimum 3-5 visuels hero** dans toute l'animation

### Images AI vs Vectoriel — LE TEMPLATE DÉCIDE
Le type de visuels hero dépend du design template :
- **Template "image AI"** → `imageAssets` avec prompts AI (glass-shatter, minimal-brain, grid-burst, etc.)
- **Template "vectoriel"** → SVG codés complexes en JSX (crypto-narrator, olive-network, velvet-throne, etc.)
- **Template "mixte"** → certains AI + certains SVG (agency-bold, golden-hustle, pitch-reel)
- **Pas de template** → défaut = images AI (plus riche visuellement)

Lis la section "Elements & Assets" du template `.md` pour déterminer :
- Si l'élément dit "AI gen prompt" / "AI generation" → image AI dans `imageAssets`
- Si l'élément dit "Handled in create-animation" / "SVG" / "CSS" → vectoriel codé dans le TSX
- Décris les visuels vectoriels dans `visualElements` avec `"type": "custom-svg"` et une description détaillée

### Comment penser chaque scène :
1. D'abord le **VISUEL HERO** — quelle image ou quel SVG complexe raconte le concept ?
2. Ensuite les **visuels secondaires** — quels icônes/data-viz renforcent ?
3. **En dernier** le texte — max 3 mots setup + 1 mot accent + 2 mots support

## ⚠ SAFE ZONE — TEXTE JAMAIS AU BORD

Tout élément textuel doit respecter un padding minimum :
- **Gauche** : 80px minimum
- **Droite** : 80px minimum  
- **Haut** : 120px minimum
- **Bas** : 120px minimum

Dans les positions du JSON, ne jamais mettre :
- `"x": 0` ou `"x": 1080` pour du texte
- `"y": 0` ou `"y": 1920` pour du texte
- Minimum `"x": 80` et maximum `"x": 1000` pour du texte

## ⚠ TEMPLATE ≠ BIBLE

Le design template guide **3 choses seulement** :
1. **Palette** (couleurs)
2. **Typographie** (fonts, weights, sizes)
3. **Style d'images AI** (glossy 3D, flat vector, moody photo)

Le template **NE guide JAMAIS** : camera, parallax, effets, composition.
Si le template dit "No Grain", "Static camera" → **IGNORE**. La BIBLE prime toujours.

## Phase 1 : Analyser le contenu d'entrée

Le user peut fournir :
- **Transcription brute** — texte de voix-off, podcast, vidéo YouTube
- **Sous-titres** — lignes de sous-titres avec ou sans timecodes
- **Sujet simple** — juste un thème ("l'erreur des investisseurs immobiliers")

### Transformation transcription → scénario IMAGE-FIRST

1. **Identifier le sujet visuel** — Quel objet/concept/lieu peut-on MONTRER ?
2. **Choisir les images AI** — 2-4 images qui racontent visuellement l'histoire
3. **Structurer en 3 actes visuels** :
   - **Hook** (1-1.5s) — Image AI hero frappante + 1 mot accent. L'image STOPPE le scroll.
   - **Problem/Development** (1.5-2s) — Photo moody d'ambiance OU illustration narrative + data-viz
   - **Solution/CTA** (1.5-2.5s) — Image AI positive + icône de validation + mot accent
4. **Extraire les mots-clés d'impact** — Max 1-2 mots forts PAR SCÈNE
5. **Identifier les données** — Chiffres → data-viz visuels (ProgressRing, BarChart)

### IMPORTANT : Ne pas reproduire la transcription mot-à-mot

La vidéo motion design n'est PAS un karaoké. Tu dois :
- **Condenser** : 2-5 mots par scène, pas des phrases entières
- **Amplifier** : les stats deviennent des éléments visuels (ProgressRing, BarChart)
- **Visualiser** : chaque concept → image AI ou composant visuel AVANT d'être du texte
- **L'image raconte** : le spectateur comprend le message SANS lire le texte

## Phase 2 : Construire le JSON

Fichier : `src/scenarios/$ARGUMENTS[0].json`

### Structure COMPLÈTE (champs obligatoires ★)

```json
{
  "id": "nom-en-kebab-case", ★
  "title": "Titre descriptif", ★
  "format": { "width": 1080, "height": 1920, "fps": 24, "durationFrames": 144 }, ★
  "designTemplate": "nom-du-template-ou-null",
  
  "palette": { ★
    "dark": "#0a0a0a", "light": "#f4f0ea", "accent": "#d4382c",
    "text": "#ffffff", "textDark": "#1a1915", "subtle": "#b8b2a8"
  },
  
  "typography": {
    "primary": "Inter", "primaryWeights": [300, 400, 600, 900],
    "secondary": "PlayfairDisplay", "secondaryWeights": [400]
  },

  "imageAssets": [
    {
      "id": "hero-brain",
      "category": "3d-icon",
      "prompt": "3D rendered brain icon, glossy plastic material, vibrant colors, isolated on transparent background, clean studio lighting, 512x512, PNG",
      "filename": "hero-brain.png",
      "width": 512,
      "height": 512,
      "usage": "Scene 1, Z2 layer, AnimatedImage entrance scale-rotate"
    },
    {
      "id": "moody-desk",
      "category": "photo-moody",
      "prompt": "Dark moody photograph of a minimalist desk workspace at night, single warm lamp, shallow depth of field, cinematic lighting, 1080x720",
      "filename": "moody-desk.jpg",
      "width": 1080,
      "height": 720,
      "usage": "Scene 2, Z0 layer, ken-burns background with tint"
    },
    {
      "id": "flat-businessman",
      "category": "flat-illustration",
      "prompt": "Flat vector illustration of a businessman silhouette, minimal geometric style, dark monochromatic purple palette, clean edges, transparent background, PNG",
      "filename": "flat-businessman.png",
      "width": 512,
      "height": 768,
      "usage": "Scene 2, Z2 layer, parallax-rise entrance"
    }
  ],

  "scenes": [ ★
    {
      "id": "hook", ★
      "startFrame": 0, ★
      "endFrame": 36, ★
      "background": "dark", ★
      "layout": "centered-hero | split-diagonal | data-grid | fullscreen-stat | radial-composition",
      "description": "Description narrative de la scène", ★

      "camera": { ★
        "enter": "zoom-out-reveal | swing-in-lateral | drop-in-vertical",
        "enterConfig": { "stiffness": 60, "damping": 22, "mass": 1.3 },
        "enterFrom": { "scale": 1.6, "x": -150, "y": 80, "rotation": 3, "blur": 15 },
        "during": "wander",
        "exit": "accelerate-out",
        "exitDirection": "right-up | left-up | right-down | left-down",
        "exitFrames": 8,
        "shake": { "triggerFrame": 8, "intensity": 8, "decay": 10 }
      },

      "transition": {
        "enter": { "type": "cut | crossfade | wipe | zoom-punch" },
        "exit": { "type": "motion-blur-wipe | zoom-punch | fade", "direction": "left | right | up | down", "durationFrames": 6 }
      },

      "textBlocks": [ ★
        {
          "id": "hook-setup", ★
          "text": "L'erreur que", ★
          "role": "setup | accent | support | tag", ★
          "fontSize": 46,
          "fontWeight": 400,
          "fontStyle": "primary | secondary",
          "color": "subtle | text | accent | textDark",
          "position": { "x": "center", "y": 520 },
          "textRevealTechnique": "fade-slide | CharStagger | TextScramble | SplitReveal | CounterRoll | Typewriter | scale-explode | slide-rotate | clip-reveal", ★
          "entrance": {
            "delay": 2,
            "from": { "y": -40, "opacity": 0 },
            "springConfig": { "stiffness": 100, "damping": 24, "mass": 1 }
          },
          "impact": null
        },
        {
          "id": "hook-accent",
          "text": "90%",
          "role": "accent",
          "fontSize": 196,
          "fontWeight": 900,
          "fontStyle": "primary",
          "color": "accent",
          "position": { "x": "center", "y": 740 },
          "textRevealTechnique": "scale-explode",
          "entrance": {
            "delay": 6,
            "from": { "scale": 4, "blur": 15, "rotation": -8 },
            "springConfig": { "stiffness": 300, "damping": 10, "mass": 1.3 },
            "motionBlur": true,
            "chromaticAberration": true
          },
          "impact": {
            "screenShake": { "intensity": 8, "decay": 10 },
            "expandingRing": { "delay": 2, "maxRadius": 250 },
            "accentGlow": true
          }
        }
      ],

      "visualElements": [ ★★★ OBLIGATOIRE — AU MOINS 2 PAR SCÈNE
        {
          "id": "progress-ring", ★
          "type": "ProgressRing | BarChart | LineGraph | StatBadge | IconWarning | IconCheck | IconCross | IconArrowTrend | IconLock | IconHeart | IconTarget | IconFlame | IconClock | IconMoney | FloatingShape | PulsingOrb | ExpandingRing | StarBurst | AnimatedImage | ai-image | custom-svg", ★
          "layer": "Z0 | Z1 | Z2 | Z4", ★
          "position": { "x": 540, "y": 780 },
          "props": {
            "percent": 90,
            "size": 360,
            "color": "accent",
            "showValue": false
          },
          "entrance": {
            "delay": 0,
            "technique": "draw-on | scale-in | arc-entrance | fade-float | slide-in",
            "springConfig": { "stiffness": 40, "damping": 18, "mass": 1.2 }
          },
          "description": "Grand anneau de progression qui montre 90%, dessine progressivement autour du texte central"
        },
        {
          "id": "warning-icon",
          "type": "IconWarning",
          "layer": "Z2",
          "position": { "x": 120, "y": 420 },
          "props": {
            "size": 65,
            "color": "accent"
          },
          "entrance": {
            "delay": 1,
            "technique": "draw-on"
          },
          "description": "Icône d'alerte triangulaire qui se dessine pour renforcer le message de danger"
        },
        {
          "id": "trend-chart",
          "type": "LineGraph",
          "layer": "Z2",
          "position": { "x": 750, "y": 350 },
          "props": {
            "points": [0.8, 0.7, 0.5, 0.35, 0.15],
            "width": 180,
            "height": 100,
            "color": "accent"
          },
          "entrance": {
            "delay": 3,
            "technique": "draw-on"
          },
          "description": "Petit graphe descendant qui illustre la perte financière"
        }
      ],

      "decorativeElements": [
        {
          "type": "grid",
          "layer": "Z1",
          "style": "standard-grid | diagonal-lines | dots-grid",
          "color": "rgba(255,255,255,0.04)"
        },
        {
          "type": "floating-shapes",
          "layer": "Z1",
          "shapes": ["triangle", "diamond"],
          "count": 3,
          "color": "rgba(255,255,255,0.08)"
        }
      ],

      "postProcess": ["grain", "vignette(0.7)", "edgeBlur", "lightLeak(accent)", "scanLineFlash"]
    }
  ]
}
```

### ★★★ RÈGLE CRITIQUE : `visualElements` est OBLIGATOIRE

**Chaque scène DOIT avoir AU MINIMUM 2 éléments visuels non-textuels dans `visualElements`.**

Exemples de combinaisons par type de scène :

| Type de scène | Combo visuelle recommandée |
|---|---|
| Hook stat (chiffre choc) | `ProgressRing` + `IconWarning` + `ExpandingRing` (sur impact) |
| Hook question | `IconTarget` + `FloatingShape` multiples + `PulsingOrb` |
| Problem financier | `LineGraph` descendant + `BarChart` + `IconCross` |
| Problem santé | `IconHeart` + `ProgressRing` + `IconFlame` |
| Problem temps | `IconClock` + `LineGraph` + `FloatingShape` |
| Solution succès | `IconCheck` + `BarChart` ascendant + `StatBadge` |
| Solution argent | `IconMoney` + `LineGraph` montant + `ProgressRing` vert |
| CTA | `IconTarget` + `StarBurst` + `PulsingOrb` |

## Phase 2b : Images AI — LE CŒUR VISUEL DE L'ANIMATION

Les images AI sont le **sujet principal** de chaque scène. Sans elles, c'est juste du texte animé = amateur.

### Règle : 3-5 images AI par animation de 3 scènes

| Animation 3 scènes | Minimum images | Répartition |
|---------------------|---------------|-------------|
| Standard | **3 images** | 1 par scène |
| Riche | **4-5 images** | 1-2 par scène |
| Maximum | **6 images** | 2 par scène |

Chaque scène a AU MOINS 1 image AI hero.

### Comment choisir les images — PENSE VISUEL D'ABORD

Pour chaque scène, pose-toi la question : **"Quelle IMAGE raconte cette idée ?"**

| Le scénario parle de... | Image(s) à générer |
|--------------------------|-------------------|
| **Un concept abstrait** (liberté, stress, succès) | Illustration flat / silhouette + ambiance moody |
| **Des objets concrets** (argent, maison, cerveau) | Icône 3D glossy + photo moody d'ambiance |
| **Des personnes** (investisseur, entrepreneur) | Flat illustration de silhouettes / personnages |
| **Un lieu** (bureau, ville, nature) | Photo moody cinématique en ken-burns |
| **De la data/tech** (graphiques, code, crypto) | Chart 3D + texture tech |
| **Un produit** (app, livre, service) | Product photography isolée |

### Catégories d'images

```json
"imageAssets": [
  // 🔴 3D ICON — Objet isolé, glossy, plastique
  {
    "category": "3d-icon",
    "prompt": "3D rendered [OBJET], glossy plastic material, [COULEUR] tones, emoji-style, isolated on transparent background, clean studio lighting, no shadows, 512x512, PNG"
  },
  // 🔵 PHOTO MOODY — Ambiance cinématique, fond
  {
    "category": "photo-moody",
    "prompt": "Dark moody photograph of [SUJET], cinematic lighting, shallow depth of field, [MOOD] atmosphere, film grain, 1080x720"
  },
  // 🟢 FLAT ILLUSTRATION — Personnages, scènes
  {
    "category": "flat-illustration",
    "prompt": "Flat vector illustration, [SUJET], minimal geometric style, [PALETTE] color palette, clean edges, no face detail, transparent background, PNG"
  },
  // 🟡 PRODUCT — Objet réaliste, studio
  {
    "category": "product",
    "prompt": "Product photography of [OBJET], studio lighting, soft shadows, clean white/transparent background, high detail, 512x512, PNG"
  },
  // 🟣 TEXTURE — Background, ambiance
  {
    "category": "texture",
    "prompt": "Seamless [MATIÈRE] texture, [MOOD], high resolution, subtle grain, 1080x1080"
  },
  // ⚫ SCENE NARRATIVE — Scène illustrée complète
  {
    "category": "scene-narrative",
    "prompt": "Flat vector illustration of [SCÈNE COMPLÈTE], [PALETTE], clean vector style, compositional balance, transparent background, 1024x768, PNG"
  }
]
```

### Règles de prompt pour chaque catégorie

1. **3D Icon** : toujours "isolated on transparent background" + "glossy plastic" + "512x512"
2. **Photo moody** : toujours "cinematic lighting" + "shallow DOF" + taille 1080x720 (format paysage)
3. **Flat illustration** : toujours "minimal geometric" + "clean edges" + "transparent background"
4. **Product** : toujours "studio lighting" + "clean background"
5. **Texture** : toujours "seamless" + "high resolution" + taille carrée (1080x1080)
6. **Scène narrative** : toujours palette du design template + "transparent background"

### Si un design template existe — CRUCIAL

Lis `src/designs/$ARGUMENTS[2].md`. La section **"Photos (AI Generation Prompts)"** ou **"Elements & Assets"** contient des **prompts AI testés et des descriptions visuelles détaillées** pour ce style.

**TU DOIS :**
1. Identifier le **style visuel** du template (grayscale editorial, glossy 3D, moody dark, etc.)
2. **Reprendre le même style** dans tes prompts mais avec le **sujet de ta scène**
3. Si le template montre des "businessmen in black suits, grayscale" → ton prompt est "grayscale [SUJET] in [MEME STYLE], high contrast, monochrome"
4. Si le template montre des "glossy 3D plastic icons" → ton prompt est "3D rendered [OBJET DE TA SCÈNE], glossy plastic material, [MEME PALETTE]"
5. **Ne copie PAS le sujet du template** (pas son cerveau, pas ses hommes d'affaires) — copie le **STYLE** et change le **SUJET**
6. **Minimum 3 images, idéal 4-5** — pas 1 seule image pour toute l'animation

### Si PAS de design template

Utilise un style par défaut cohérent avec le sujet :
- Finance/business → moody dark + glossy 3D icons
- Santé/bien-être → flat illustrations + soft pastel photos
- Tech/crypto → dark moody + neon glows + 3D renders
- Éducation → clean white + flat illustrations
- Motivation → editorial grayscale photos + bold shapes

## Phase 3 : Garantir la variété — LE SYSTÈME DE DIVERGENCE

### Principe fondamental : le template GUIDE, il ne DICTE pas

Le design template donne un **style** (palette, fonts, style d'image). Chaque scénario et chaque scène doit avoir sa **propre créativité** dans ce cadre.

- ❌ NE COPIE JAMAIS un prompt AI mot-à-mot du template
- ✅ PRENDS le style ("glossy 3D plastic") et ADAPTE le sujet à ta scène
- ❌ NE RÉUTILISE JAMAIS le même layout/camera/entrance d'une autre animation du même projet
- ✅ INVENTE une composition originale qui sert le message de CETTE scène

### Anti-répétition — 7 axes de vérification

1. **Text reveals** — Aucune technique en double dans le scénario entier
2. **Visual elements SVG** — Pas le même composant principal dans 2 scènes consécutives
3. **Images AI : sujet** — Chaque image a un sujet/objet unique (pas 2x "brain", pas 2x "wallet")
4. **Images AI : entrance** — Pas la même entrance sur 2 images consécutives
5. **Layouts** — Alterner les compositions (centré → diagonal → grid → etc.)
6. **Backgrounds** — Alterner dark/light/dark
7. **Camera enter** — Varier les entrées caméra (zoom-out → swing-in → drop-in)

### Si c'est une animation dans une SÉRIE (plusieurs animations pour le même sujet)

**AVANT de créer, lis les scénarios existants dans `src/scenarios/`** qui partagent le même sujet/préfixe.

Exemple : si tu crées `immo-erreur-v3.json`, lis d'abord `immo-erreur-v1.json` et `immo-erreur-v2.json`.

Puis remplis cette matrice de divergence :

```
Déjà utilisé dans v1 : layout=centered | camera=zoom-out | reveals=[CharStagger, scale-explode] 
                        images=[3D house, moody-city] | SVG=[ProgressRing, IconWarning]
                        entrances=[scale-rotate, ken-burns]

Déjà utilisé dans v2 : layout=split-diagonal | camera=swing-in | reveals=[TextScramble, slide-rotate]
                        images=[3D wallet, flat-businessman] | SVG=[LineGraph, IconCross]
                        entrances=[arc-entrance, parallax-rise]

→ Pour v3 : JE DOIS utiliser des éléments QUI NE SONT PAS dans les listes ci-dessus
  layout=data-grid | camera=drop-in | reveals=[SplitReveal, CounterRoll]
  images=[3D calculator, moody-desk] | SVG=[BarChart, IconCheck]
  entrances=[mask-diamond, fade-float]
```

### Checklist de variété

```
Scène 1: [textReveal1, textReveal2] | [visual1, visual2] | [imgEntrance1] | layout: X | bg: dark  | camera: A
Scène 2: [textReveal3, textReveal4] | [visual3, visual4] | [imgEntrance2] | layout: Y | bg: light | camera: B
Scène 3: [textReveal5, textReveal6] | [visual5, visual6] | [imgEntrance3] | layout: Z | bg: dark  | camera: C
→ Aucun doublon text reveals ? ✓
→ Visuels SVG variés entre scènes ? ✓
→ Images AI : sujets tous différents ? ✓
→ Images AI : entrances toutes différentes ? ✓
→ Layouts différents ? ✓
→ Cameras différentes ? ✓
```

## Phase 4 : Choix des techniques — SUIS LA BIBLE

### Text reveals — choisis par ÉMOTION du mot

| Émotion du mot | Technique | Exemple |
|---|---|---|
| **Choc / impact** | `scale-explode` | "90%", "ERREUR", prix |
| **Mystère / révélation** | `TextScramble` | Solution, mot-clé décodé |
| **Urgence / rapidité** | `CharStagger` from="bottom" | Hook rapide, chiffres |
| **Élégance / premium** | `SplitReveal` | Nom de marque, CTA |
| **Données / stats** | `CounterRoll` | Pourcentages, montants |
| **Narration / story** | `Typewriter` | Explications |
| **Puissance / force** | `slide-rotate` + motionBlur | Mots d'action |
| **Progression / reveal** | `clip-reveal` | Dévoilement progressif |

### Visual elements — choisis par SUJET de la scène

Réfère-toi au tableau "Quand utiliser quel élément visuel" dans BIBLE.md.

### Transitions — choisis par FLOW narratif

| Flow | Sortie | Entrée suivante |
|---|---|---|
| Hook → Problem | `motion-blur-wipe` | swing-in |
| Problem → Solution | `zoom-punch` | drop-in majestueux |
| Calm → Impact | `cut` | scale-explode |

## Phase 5 : Validation finale

Avant de sauvegarder, vérifie :

- [ ] **3 scènes minimum** avec des backgrounds alternés (dark → light → dark)
- [ ] **Aucun text reveal en double** dans tout le scénario
- [ ] **Au moins 2 `visualElements` par scène** (composants visuels, pas du texte)
- [ ] **Les visuels sont variés** entre scènes (pas la même icône 2 fois de suite)
- [ ] **Chaque textBlock a un `role`** (setup, accent, support, tag)
- [ ] **Un seul `role: accent`** par scène (staging)
- [ ] **Le timing respecte la cadence** de la BIBLE (camera 0-3, setup 4-8, accent 8-16, etc.)
- [ ] **Les données du texte d'entrée** sont transformées en visuels (stats → ProgressRing/BarChart, tendances → LineGraph)
- [ ] **La durée totale** est cohérente (120-180 frames typique pour 3 scènes @ 24fps)
- [ ] **Le champ `description`** de chaque scène et `visualElement` est rempli clairement

## Output

Confirme au user :
- Résumé de chaque scène :
  - Texte condensé + techniques
  - Éléments visuels choisis + justification
  - Émotion/atmosphère visée
- Durée totale
- Checklist de variété validée

## TOUJOURS terminer par

```
✓ Scénario "$ARGUMENTS[0]" créé : src/scenarios/$ARGUMENTS[0].json

Checklist variété :
  Text reveals : [liste] — aucun doublon ✓
  Visuels : [liste] — variés entre scènes ✓
  Layouts : [liste] — alternés ✓
  Backgrounds : dark → light → dark ✓

Prochaine étape → /motion-animate $ARGUMENTS[0] NomDuComposant
```
