---
paths:
  - "src/videos/**/*.tsx"
  - "src/scenarios/**/*.json"
---

# Visual Richness Rules

## PHILOSOPHIE : IMAGE-FIRST

La vidéo raconte par les **IMAGES**, pas par le texte. Le texte accompagne les visuels.
- **60-70% de l'écran** = visuels (images AI hero, icônes, data-viz, effets)
- **30-40% de l'écran** = texte
- Le spectateur doit comprendre le message **SANS lire le texte**

## SAFE ZONE — TEXTE JAMAIS AU BORD

Tout texte : `left ≥ 80px`, `right ≥ 80px`, `top ≥ 120px`, `bottom ≥ 120px`.
Texte centré : `left: 80, right: 80` ou `width: 920, marginLeft: 80`.

## TEMPLATE ≠ BIBLE

Le design template guide UNIQUEMENT : palette, typo, style d'images AI.
Si le template dit "No Grain", "No Bokeh", "Static camera" → **IGNORE**. La BIBLE prime.

---

## Scénarios JSON — règles strictes

### Chaque scène DOIT contenir
1. **`textBlocks`** — MAXIMUM 3 blocs, MAXIMUM 8 mots visibles à un instant T
2. **`visualElements`** — AU MINIMUM 2 composants visuels (icônes, data-viz, shapes)
3. **`decorativeElements`** — Au moins une grille ou des formes flottantes
4. **`camera`** — Comportement complet (enter, during, exit) — JAMAIS "static"
5. **`postProcess`** — Stack complète (grain, vignette, edgeBlur, lightLeak, scanLineFlash)

### Images AI — OBLIGATOIRE (pas optionnel)
6. **`imageAssets`** — Au moins **2 images AI par animation** :
   - Au moins **1 image AI hero** (3D icon ou illustration, 300-500px, Z2)
   - Au moins **1 image AI d'ambiance** (photo moody en ken-burns Z0 OU texture)
   - Les images sont le **sujet visuel principal**, pas de la décoration
   - La génération est **automatique** dans le pipeline create-animation
   - **3-4 images AI** est idéal pour une animation de 3 scènes

### Anti-répétition sur le scénario entier (7 axes)
1. Aucun `textRevealTechnique` en double
2. Aucun `visualElement.type` principal en double entre scènes consécutives
3. Aucune `entrance` d'AnimatedImage identique entre 2 scènes consécutives
4. Aucune image AI avec le même sujet/objet (pas 2x "brain", 2x "house")
5. Layouts tous différents entre scènes
6. Camera enter tous différents entre scènes
7. Backgrounds alternés (dark → light → dark)

### Anti-répétition entre animations d'une même série
Si d'autres scénarios/TSX du même sujet existent dans `src/scenarios/` et `src/videos/` :
- LIRE les existants avant de créer
- NE PAS réutiliser les mêmes layouts, reveals, entrances, SVG hero, ou sujets d'images
- Le design template donne le STYLE (palette, fonts, type d'images) — la COMPOSITION est toujours originale
- Chaque animation doit pouvoir se distinguer visuellement des autres en 1 seconde

---

## Vidéos TSX — règles strictes

### CAMERA — La base de toute animation (NE JAMAIS OMETTRE)
Chaque scène DOIT avoir ces 4 composantes camera :

1. **Wander organique** — `noise2D` de `@remotion/noise` :
   ```tsx
   const wX = noise2D("c1x", fl * 0.015, 0) * 12;
   const wY = noise2D("c1y", fl * 0.012, 0.5) * 8;
   const wR = noise2D("c1r", fl * 0.01, 0.3) * 0.5;
   const wZ = 1 + Math.sin(fl * 0.06) * 0.004;
   ```

2. **Open spring** — entrée avec blur/scale/translate/rotation :
   ```tsx
   const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.3 });
   const openScale = interpolate(openP, [0, 1], [1.6, 1], { extrapolateRight: "clamp" });
   const openBlur = interpolate(openP, [0, 0.3, 1], [15, 3, 0], { extrapolateRight: "clamp" });
   ```

3. **Exit accelerate** — sortie rapide avec blur :
   ```tsx
   const eP = interpolate(frame, [END-8, END], [0, 1], { ...clamp, easing: eAccel });
   const eX = eP * 600; const eB = eP * 25;
   ```

4. **Screen shake** — sur le mot accent (decay sur 10 frames)

Le conteneur camera = `inset: -120` + `transformOrigin: "540px 960px"` + combine wander+open+exit+shake.

### Chaque scène TSX DOIT contenir
- **Z0** : Ghost text + PulsingOrb/glow + **image AI ken-burns si applicable** (parallax 0.15x, blur 4px)
- **Z1** : Grid + 2+ éléments décoratifs (parallax 0.3x, blur 1.5px)
- **Z2** : Dots + **images AI hero (300-500px)** + composants visuels (parallax 0.55x, sharp)
- **Z3** : Texte uniquement (max 3 blocs, max 8 mots), sharp, ancré (0x parallax), **SAFE ZONE**
- **Z4** : Bokeh + optionnel shapes flottantes (parallax -0.3x, blur 3px)

### Post-process OBLIGATOIRE (hors conteneur camera, dans chaque scène)
```tsx
<LightLeak progress={llP} color={ACCENT} />
<ScanLineFlash progress={llP} />
<EdgeBlur />
<Grain />
<Vignette i={0.7} />
```

### Safe zone texte
Tout div contenant du texte doit avoir :
```tsx
// Texte centré
<div style={{ position: "absolute", top: Y, left: 80, right: 80, textAlign: "center" }}>

// Texte aligné gauche
<div style={{ position: "absolute", top: Y, left: 100, right: 100 }}>
```
Jamais `left: 0`, jamais `width: 1080` sur du texte.

### Mot accent — traitement obligatoire
- `<ChromaticAberration>` autour du mot accent
- `textShadow: "0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30"`
- Scale 4→1 + blur 15→0 via spring
- Flash couleur WHITE→ACCENT

### Images AI — le sujet visuel principal
- **Minimum 2 images AI** par animation (pas juste des SVG)
- 3D icons en Z2 : `entrance="scale-rotate"`, 300-500px, `shadow`, `exitFrame`
- Photos moody en Z0 : `entrance="ken-burns"`, full-bleed, `tint`, `objectFit="cover"`
- Illustrations en Z2 : `entrance="parallax-rise"` ou `"mask-circle"`, 300-500px
- Les images racontent l'histoire — le texte les accompagne, pas l'inverse

### Imports requis
Chaque fichier vidéo doit importer :
- `@remotion/noise` — noise2D (OBLIGATOIRE pour camera wander)
- `../lib/effects` — Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash
- `../lib/visuals` — Au moins 2 composants visuels + AnimatedImage
- `../lib/design` — sp, eOut, eOutBack, eAccel

### Icons — taille et sortie
- Hero central : `size={300}` à `size={400}`
- Secondaire : `size={120}` à `size={200}`
- Décoratif Z1 : `size={60}` à `size={100}`
- TOUJOURS `exitFrame={END - 10}` et `exitDuration={8}`

### Scene transitions
- Overlap 4-6 frames entre scènes (pas de coupe sèche)
- Directions exit/enter variées entre scènes

### spring() overshoot
- NE PAS clamp les scales/translations — laisser le spring rebondir
- Clamp SEULEMENT : opacity, draw-on, blur

---

## Interdit — Liste complète

### Animation morte (le top 5 des erreurs)
- ❌ **Scène sans camera wander noise2D** — c'est le défaut #1
- ❌ **Scène sans camera open spring** — entrée plate
- ❌ **Scène sans camera exit accelerate** — sortie abrupte
- ❌ **Animation sans images AI** — que du texte et SVG = pauvre
- ❌ **Texte collé aux bords** — pas de safe zone = illisible

### Profondeur manquante
- ❌ **Scène sans `inset: -120`** sur le conteneur camera
- ❌ **Scène sans Ghost en Z0** — fond plat
- ❌ **Scène sans Dots en Z2** — pas de particules
- ❌ **Scène sans Bokeh en Z4** — pas de foreground
- ❌ **Scène sans Grain + Vignette** — look cheap
- ❌ **Scène sans LightLeak** — pas de punch cinéma

### Impact manquant
- ❌ **Mot accent sans ChromaticAberration** — pas d'impact
- ❌ **Mot accent sans textShadow glow** — pas de lumière
- ❌ **Opacity fade simple comme transition** — amateur

### Répétition
- ❌ Même icône dans 2 scènes consécutives
- ❌ Même entrance d'AnimatedImage dans 2 scènes consécutives
- ❌ `import { noise2D }` manquant
- ❌ Même `sd` seed sur deux composants Dots/Bokeh

### Surcharge
- ❌ Plus de 3 textBlocks par scène
- ❌ Plus de 8 mots de texte visibles simultanément
- ❌ Plus de 2 images AI par scène
- ❌ Texte sans visuel d'accompagnement en Z2

### Technique
- ❌ `extrapolateRight: "clamp"` sur scales/translations
- ❌ Ghost sans `fontFamily` avec design template custom
- ❌ Icons sans `exitFrame`
- ❌ Template qui override la BIBLE (camera, effets, parallax)
