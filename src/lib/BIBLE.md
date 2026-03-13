# Motion Design Bible — Principes Senior

## ⚠ RÈGLES ABSOLUES — AUCUNE EXCEPTION

Ces règles s'appliquent à TOUTES les animations, quel que soit le design template.
Un design template NE PEUT JAMAIS overrider ces règles.

1. **Camera wander noise2D** — TOUJOURS (même si le template dit "static camera")
2. **Camera open spring** (blur+scale+translate) — TOUJOURS
3. **Camera exit accelerate** — TOUJOURS
4. **5 Z-layers avec parallax** (0.15, 0.3, 0.55, 0, -0.3) — TOUJOURS
5. **Grain + Vignette + EdgeBlur** — TOUJOURS (même si le template dit "No Grain")
6. **Ghost + Dots + Bokeh** — TOUJOURS (même si le template dit "No Bokeh")
7. **LightLeak + ScanLineFlash** — TOUJOURS
8. **ChromaticAberration sur mot accent** — TOUJOURS
9. **Safe zone texte** : left≥180px (compensates camera wander 5px + open translate 40px + margin 80px + buffer), right≥80px, top≥120px, bottom≥120px — TOUJOURS. Sur texte left-aligned : left≥180px. Sur texte center-aligned : left≥100px
10. **VISUAL-FIRST** : 60-70% visuels, 30-40% texte, min 3-5 visuels hero — TOUJOURS

**Le template guide UNIQUEMENT** : palette, typo, style visuel (AI ou vectoriel).
**Le template NE guide JAMAIS** : camera, parallax, effets, composition.

### Visuels hero : IMAGES AI ou VECTORIEL selon le template

Les visuels hero ne sont PAS toujours des images AI générées. Le type dépend du template :

| Type de template | Visuels hero | Exemples |
|-----------------|-------------|----------|
| **Image AI** | Photos, 3D renders, illustrations générées | glass-shatter, minimal-brain, desk-grid, grid-burst |
| **Vectoriel** | SVG codés, formes CSS, shapes complexes | crypto-narrator, olive-network, velvet-throne, mono-blob |
| **Mixte** | Certaines images AI + certains SVG | agency-bold, golden-hustle, pitch-reel |

**Règle** : chaque scène a 1-2 visuels hero (300-500px). Que ce soit une image AI (AnimatedImage) ou un SVG codé complexe (custom component), c'est le template qui décide le MEDIUM, pas la BIBLE.

---

## ⚠⚠⚠ PRINCIPE SUPRÊME — CONTINUITÉ NARRATIVE

**Le problème #1 des animations générées par IA : ce sont des SLIDES, pas des ANIMATIONS.**

Une animation n'est PAS :
- 3 posters qui défilent avec des transitions
- Des éléments qui pop in, restent 2 secondes, pop out
- Des scènes indépendantes sans lien entre elles

Une animation EST :
- Un **récit visuel continu** où les éléments se transforment, évoluent, interagissent
- Un **fil rouge** qui traverse les scènes (un objet, un personnage, un graphique qui évolue)
- Des **interactions causales** : A pousse B, B se transforme en C, C explose en D

### Les 5 règles de continuité

#### 1. FIL ROUGE — Un élément persiste à travers les scènes
Chaque animation DOIT avoir un élément qui existe dans ≥2 scènes.
- S1: cercle petit → S2: cercle grossit → S3: cercle explose en particules
- S1: silhouette assise → S2: silhouette se lève → S3: silhouette marche vers l'horizon
- S1: graphique commence → S2: graphique se construit → S3: graphique atteint le sommet
- **Implémentation** : le fil rouge est un composant React avec `useCurrentFrame()` global, positionné dans le parent (pas dans les scènes)

#### 2. TRANSFORMATION — Les éléments ne disparaissent pas, ils deviennent autre chose
Au lieu de : élément A exit → élément B enter
Faire : élément A MORPHE en élément B
- Cercle → carré (borderRadius interpolation)
- Petit point → grande image (scale explosion)
- Ligne → graphique (path morph)
- Texte → image (text dissolves while image fades in AT SAME POSITION)
- **JAMAIS** de hard-cut entre éléments. Le nouveau naît de l'ancien.

#### 3. CAUSALITÉ — Les éléments se RÉPONDENT
Au lieu de : A apparaît. B apparaît. C apparaît.
Faire : A arrive → A POUSSE B → B TIRE C
- Un objet qui tombe ÉCRASE le texte en dessous (squash)
- Un chiffre qui grandit POUSSE les bordures du cadre
- Une explosion PROJETTE les éléments autour
- Un élément qui se rétracte ASPIRE les éléments voisins
- **Implémentation** : les positions/scales/opacités d'un élément dépendent de l'état d'un AUTRE élément

#### 4. CONSTRUCTION PROGRESSIVE — Rien n'apparaît "fini"
Au lieu de : image pop in complète
Faire : l'image se CONSTRUIT
- Pixel par pixel (mosaic build)
- Ligne par ligne (scan reveal)
- Du centre vers l'extérieur (radial build)
- Les pièces arrivent une par une et s'assemblent
- Un graphique ne "pop" pas — ses barres poussent, sa courbe se dessine, ses labels arrivent en stagger

#### 5. MÉMOIRE — Les scènes héritent des précédentes
La scène 2 ne démarre PAS sur un écran vide.
- Les derniers éléments de S1 sont les premiers de S2 (ils se transforment)
- Le fond de S2 est une évolution du fond de S1 (couleur shift graduel, pas hard-cut)
- Un personnage qui était à droite en S1 est maintenant à gauche en S2 (il a bougé PENDANT la transition)

### Schéma de complexité minimum par animation

| Aspect | Minimum requis | Exemple |
|--------|---------------|---------|
| Fil rouge | 1 élément dans ≥2 scènes | Cercle qui grossit S1→S3 |
| Transformations | ≥2 morphs dans l'animation | Cercle→carré, ligne→courbe |
| Interactions | ≥3 causalités (A→B) | Chute→squash, croissance→push, explosion→scatter |
| Construction | ≥1 build progressif par scène | Bar chart qui pousse, path qui se dessine |
| Transitions | Overlap 4-6 frames avec morph | Pas de hard-cut |

### Règles anti-collision des thread elements

Les thread elements (fil rouge, compteur, silhouette) vivent ABOVE les scènes. Ils doivent :

1. **JAMAIS se chevaucher entre eux** : Si ringX ≈ brainX, décaler de 150px minimum
2. **JAMAIS couvrir le texte accent** : thread elements doivent être dans HAUTE/MÉDIANE, texte dans BASSE
3. **Z-ordering clair** : ring (z=15) > silhouette (z=10) > brain/image (z=5)
4. **Sur fond clair** : ring stroke ≥ 4px, couleur avec contraste ratio ≥ 3:1, ajouter `filter: drop-shadow(0 0 2px rgba(0,0,0,0.15))` si besoin
5. **Position conflict check** : avant de coder, vérifier que les trajectoires x(frame) des thread elements ne se croisent pas
6. **Contrast minimum** : sur fond sombre, les silhouettes SVG DOIVENT avoir un edge-highlight (stroke 1.5px couleur HL du template, opacity 0.3-0.5). Sans ça, elles sont INVISIBLES.
7. **Thread elements font-size minimum** : compteur texte ≥ 28px, label ≥ 14px. En dessous = illisible à l'export vidéo 1080p
8. **Thread hero visual minimum size** : le visuel hero thread (tasse, ring, cerveau, etc.) doit faire MIN 250px de large en S1, et GRANDIR à 400-600px en S3. Un hero de 120px = invisible, REJETÉ.
9. **Camera open translate max = 40px** : au-delà, les éléments left-aligned sortent de la safe zone. Si oX=50 avant, réduire à 40 max. Coordonné avec left≥180px.
10. **interpolate() inputRange MUST be ascending** : `[100,50,0]` = CRASH. Toujours inverser : `[0,50,100]` avec outputRange inversé. Erreur fréquente sur les valeurs qui décroissent (énergie, countdown, etc.).
11. **Palette inversion** : quand le bg alterne dark→light→dark, les thread elements (ring, batterie, etc.) doivent adapter leur couleur automatiquement. Pas hardcoded — utiliser `isDark` boolean.
12. **Meilleur pattern de fil rouge = transformation spatiale du frame** : Un élément qui transforme physiquement l'espace du frame (eau qui monte, fissure qui s'ouvre, ombre qui envahit) est TOUJOURS plus impactant qu'un compteur ou une jauge. Exemples tier-list :
    - **S-tier** : eau/fluide qui monte, fissure/crack qui s'étend, lumière qui envahit
    - **A-tier** : objet qui grossit + change de couleur (batterie, ring), silhouette qui évolue
    - **B-tier** : compteur/jauge seul, progress bar, texte qui change
    Le fil rouge S-tier TRANSFORME le viewport. Le fil rouge B-tier est un overlay passif.

### Règle de remplissage BASSE (1200-1800)

Le texte seul (2-3 lignes à y=1300-1500) ne suffit PAS à remplir la bande BASSE.
Ajouter obligatoirement UN élément visuel dans la zone BASSE :
- Barre de progression horizontale (y ≈ 1650)
- Petites icônes/symbols alignés (y ≈ 1700)
- Un "tag" ou "label" décoratif (y ≈ 1600)
- Un separateur graphique (ligne, dots, zigzag) entre texte et bord inférieur

---

## Les 7 principes fondamentaux

### 1. ANTICIPATION
Avant chaque mouvement majeur, un micro-mouvement inverse prépare l'œil.
- Avant un scale-up → léger shrink (0.4 → 0.95 → 1.0)
- Avant un slide-right → léger recul à gauche (-20px → +300px → 0)
- Spring config : `{ stiffness: 300, damping: 8, mass: 0.4 }` (elastic)
- **Quand** : mot accent, icône hero, CTA final

### 2. FOLLOW-THROUGH & OVERLAPPING ACTION
Les éléments ne s'arrêtent jamais pile — ils dépassent puis reviennent.
Les éléments secondaires bougent APRÈS le principal (pas en même temps).
- Texte principal arrive → 3-4 frames plus tard → underline glisse
- Mot accent atterrit → 2 frames → particules burst
- Spring config : `{ stiffness: 180, damping: 6, mass: 0.5 }` (wobbly)
- **Quand** : TOUJOURS. Chaque élément doit avoir un délai par rapport au précédent.

### 3. STAGING (MISE EN SCÈNE)
Un seul élément doit capter l'attention à la fois. Tout le reste est secondaire.
- L'œil suit : MOUVEMENT > CONTRASTE > TAILLE
- Un seul mot en accent rouge par scène
- Le reste en subtle/white — jamais 2 éléments qui bougent en même temps
- **Quand** : toujours structurer la hiérarchie visuelle

### 4. SLOW IN / SLOW OUT (EASING)
Jamais de mouvement linéaire. Toujours accélérer ou décélérer.
- Entrées : ease-out (rapide au début, lent à la fin) → `Easing.bezier(0.16, 1, 0.3, 1)`
- Sorties : ease-in (lent au début, rapide à la fin) → `Easing.bezier(0.4, 0, 1, 1)`
- Impacts : sharp ease-out avec overshoot → `Easing.bezier(0.34, 1.56, 0.64, 1)`
- **Quand** : chaque interpolate() doit avoir un easing

### 5. ARC MOTION
Les objets naturels ne bougent jamais en ligne droite — ils suivent des arcs.
- Entrée d'icône : pas translateX seul, mais translateX + translateY en parabole
- ArcEntrance component : `curvature: 0.5` minimum
- **Quand** : entrées d'icônes, éléments décoratifs, transitions caméra

### 6. SECONDARY ACTION
Des animations subtiles qui renforcent l'action principale sans la voler.
- Particules qui flottent pendant que le texte entre
- Grid qui pulse doucement derrière
- Ghost text en arrière-plan qui dérive
- Bokeh foreground en parallax inverse
- **Quand** : chaque Z-layer (Z0, Z1, Z4) doit avoir du mouvement subtil

### 7. EXAGGERATION
En motion design, la réalité est ennuyeuse. Exagère — mais de manière contrôlée.
- Un "90%" ne slide pas — il EXPLOSE (scale: 2.2 → 1, blur: 12 → 0, spring overshoot fait le reste)
- Un screenShake n'est pas subtil — intensity 4-8, decay rapide (8-10 frames)
- Les chiffres ne fade-in pas — ils ROULENT (CounterRoll)
- **Mais** : scale max 2.5→1 (pas 4→1), translate open max 120px (pas 500px)
- Le spring overshoot non-clampé MULTIPLIE l'exagération — un scale 2.2→1 overshoot à ~2.8 naturellement
- **Quand** : mot accent, statistiques, mots-clés émotionnels

---

## Quand utiliser quelle technique

### Text Reveals — choix par ÉMOTION

| Émotion | Technique | Exemple |
|---------|-----------|---------|
| **Choc / impact** | `scale-explode` | "90%", "ERREUR", prix |
| **Mystère / révélation** | `TextScramble` | Mots-clés décodés, solutions |
| **Urgence / rapidité** | `CharStagger` from="bottom" | Hook rapide, chiffres |
| **Élégance / premium** | `SplitReveal` | Noms de marque, CTA |
| **Données / stats** | `CounterRoll` | Pourcentages, montants |
| **Narration / story** | `Typewriter` | Explications, sous-textes |
| **Puissance / force** | `slide-rotate` + motionBlur | Mots-clés d'action |
| **Progression / reveal** | `clip-reveal` | Texte qui se dévoile |

### Effects — choix par CONTEXTE

| Contexte | Effect | Pourquoi |
|----------|--------|----------|
| **Erreur / danger** | `GlitchSlice` | Instabilité visuelle |
| **Premium / produit** | `PerspectiveTilt` | Profondeur 3D |
| **Reveal dramatique** | `MaskExpand` circle | Focus progressif |
| **Chaos / destruction** | `WaveDistort` | Turbulence |
| **Entrée cinématique** | `ArcEntrance` | Trajectoire naturelle |
| **Impact physique** | `screenShake` | Sensation de poids |
| **Highlight accent** | `chromaticAberration` | Énergie visuelle |
| **Onde de choc** | `expandingRing` | Propagation d'impact |

### Transitions entre scènes — choix par FLOW

| De → Vers | Transition sortie | Transition entrée | Feeling |
|-----------|-------------------|-------------------|---------|
| Hook → Problem | `motion-blur-wipe` | `zoom-in` | Accélération |
| Problem → Solution | `zoom-punch` | `zoom-out` (de loin) | Recul majestueux |
| N'importe → Calm | `fade` | `gentle open` | Respiration |
| Calm → Impact | `cut` | `scale-explode` | Surprise |

---

## VISUAL-FIRST — La vidéo raconte par les visuels

La vidéo motion design n'est PAS un karaoké de sous-titres. Le visuel est le véhicule principal.

### Ratio visuel obligatoire par scène
- **60-70% de l'écran** = visuels (images AI OU SVG complexes, icônes, data-viz, shapes, particules)
- **30-40% de l'écran** = texte
- **Maximum 3 blocs de texte** par scène (setup + accent + support)
- **Maximum 8 mots** de texte visible à un instant T
- **Minimum 3-5 visuels hero** dans l'animation totale (images AI OU SVG selon le template)

### Le spectateur comprend par le VISUEL
| ❌ Text-first (amateur) | ✅ Visual-first (pro) |
|-------------------------|----------------------|
| Grand titre "INFINI" | Galaxie 3D (AI) ou constellation SVG hero + petit "infini" |
| Grand "90%" scale-explode seul | ProgressRing qui se remplit + visuel hero + "90%" |
| "CERVEAU" en TextScramble | Cerveau 3D (AI) ou cerveau SVG animé hero + petit texte |
| Plein de sous-titres | 1 visuel hero + 1 mot accent + effets visuels |

### Images AI vs Vectoriel — quand utiliser quoi

| Besoin | Image AI (AnimatedImage) | Vectoriel (SVG codé) |
|--------|-------------------------|---------------------|
| Objet 3D réaliste | ✅ "3D rendered brain, glossy..." | ❌ Trop complexe en SVG |
| Photo d'ambiance | ✅ "Moody photo of desk..." | ❌ Impossible en code |
| Personnage/silhouette | ✅ Illustration flat ou ❌ SVG simple | Selon la complexité |
| Icône simple (check, warning) | ❌ Overkill | ✅ SVG de `visuals.tsx` |
| Globe, mascotte, formes 3D | Possible AI | ✅ CSS gradients + SVG (crypto-narrator) |
| Graphiques data-viz | ❌ Pas animable | ✅ SVG de `visuals.tsx` |
| Formes organiques (blobs) | ❌ Pas nécessaire | ✅ SVG path (mono-blob) |
| Pattern/texture | ✅ Si complexe | ✅ Si simple (grid, dots) |

**Le template décide** : lis la section "Elements & Assets" du template `.md` pour savoir si les visuels sont des images AI (avec prompts) ou du vectoriel (avec descriptions SVG/CSS).

### Safe zone — texte jamais au bord
```
┌──────────────────────────┐
│ 80px ┌────────────┐ 80px │
│      │            │      │
│120px │  SAFE ZONE │      │
│      │            │      │
│      └────────────┘      │
│               120px      │
└──────────────────────────┘
```
Tout texte : `left ≥ 80`, `right ≥ 80`, `top ≥ 120`, `bottom ≥ 120`.

---

## ⚠ BUG CRITIQUE : AnimatedImage utilise le FRAME GLOBAL

`AnimatedImage` (dans `visuals.tsx`) utilise `useCurrentFrame()` qui retourne le **frame global**
de la composition, PAS le frame relatif à la scène. C'est aussi le cas pour tous les Icon
components de `visuals.tsx` (`IconWarning`, `IconCheck`, etc.) qui utilisent `useExit()`.

### Conséquence

Si Scene 2 commence au frame 76, et tu passes `delay={3}` à `AnimatedImage`, l'image
commence son animation au frame **global 3** — soit 73 frames AVANT que Scene 2 ne commence !
Quand Scene 2 s'affiche, l'animation d'entrée est déjà terminée, et si `exitFrame={70}`,
l'image est déjà EN EXIT (invisible).

### Règle obligatoire

Pour `AnimatedImage`, `IconWarning`, `IconCheck`, et tout composant de `visuals.tsx` :
- `delay` = **START + N** (frame global de début de l'animation)
- `exitFrame` = **END - N** (frame global de début de l'exit)

```tsx
// Scene 2: START=76, END=156
// ❌ FAUX — l'image est invisible (delay et exit déjà passés au frame global)
<AnimatedImage delay={3} exitFrame={70} ... />

// ✅ CORRECT — l'image s'anime au bon moment
<AnimatedImage delay={START + 3} exitFrame={END - 10} ... />
//                    = 79              = 146
```

**ATTENTION** : les springs manuels avec `sp(fl, delay, fps, config)` utilisent `fl` (frame
local = `frame - START`), donc leur delay est bien local. C'est uniquement les composants
de `visuals.tsx` qui ont ce piège car ils appellent `useCurrentFrame()` en interne.

---

## Cadence et rythme

### Structure d'une scène de 36 frames (1.5s @ 24fps)

```
Frame 0-3   : Camera open (blur → sharp, zoom/translate)
Frame 2-4   : Z0/Z1 décor commence (grid, ghost, glow)
Frame 3-6   : Image AI hero commence (entrée visuelle)
Frame 6-10  : Premier texte (petit, subtle, setup)
Frame 10-18 : MOT ACCENT (gros, impact, shake) — SEUL
Frame 18-20 : Secondary actions (underline, particles, ring)
Frame 22-26 : Texte complémentaire (moyen)
Frame 28-36 : Camera exit (blur, translate, scale)
```

### Règles de timing
- **2-4 frames** entre chaque élément de texte (overlapping action)
- **Jamais** 2 textes qui arrivent en même temps
- Le mot accent arrive **seul** — rien d'autre ne bouge pendant 4-6 frames
- Le shake/impact dure **8-12 frames** de decay
- Les particules burst **2 frames APRÈS** l'impact (follow-through)

---

## Camera — principes

### Chaque scène = une personnalité de caméra

| Type de scène | Camera enter | During | Camera exit |
|---------------|-------------|--------|-------------|
| **Hook (dark)** | Zoom-out reveal (1.6→1) + blur | Micro-wander + breathe | Wipe rapide (direction variée) |
| **Problem (light)** | Swing-in latéral (-500→0) | Wander + léger zoom-in | Punch-out (scale + accel) |
| **Solution (dark)** | Drop-in vertical (top→center) | Slow zoom-in majestueux | Fade doux |

### Wander organique (TOUJOURS)
```
noise2D("seed", frame * 0.012, 0) * 10  // X: ±10px
noise2D("seed", frame * 0.01, 0.5) * 7  // Y: ±7px
noise2D("seed", frame * 0.008, 0.2) * 0.35  // Rotation: ±0.35°
1 + Math.sin(frame * 0.05) * 0.003  // Zoom: ±0.3%
```

### ⚠ Camera open translate — LIMITES CRITIQUES

Le translate d'ouverture de caméra doit être **petit** (40-120px max). Un translate
trop grand (>150px) pousse tout le contenu hors du viewport car les Z-layers sans
parallax (Z3 = texte) reçoivent le plein offset de la caméra.

```
❌ openX = interpolate(openP, [0, 1], [500, 0])   // Texte sort de l'écran !
❌ openX = interpolate(openP, [0, 1], [-300, 0])   // Tout décalé
✅ openX = interpolate(openP, [0, 1], [80, 0])     // Subtil et safe
✅ openX = interpolate(openP, [0, 1], [-60, 0])    // Léger
✅ openScale = interpolate(openP, [0, 1], [1.15, 1]) // Le zoom fait le gros du travail
```

**Règle** : le ZOOM (openScale 1.08-1.2) donne 80% de l'impact d'entrée, le translate
(40-120px) donne 20%. Ne jamais compter uniquement sur un gros translate.

### ⚠ Accent scale — LIMITES CRITIQUES

Le scale-explode du mot accent doit être **max 2.5→1** (pas 4→1). Avec un spring non-clampé,
un scale de 4 overshoot jusqu'à 5-6x pendant la résolution, ce qui pousse le texte
complètement hors écran, surtout si le texte n'est pas centré.

```
❌ acScale = interpolate(acP, [0, 1], [4, 1])    // Overshoot → texte à 6x, hors écran
✅ acScale = interpolate(acP, [0, 1], [2.2, 1])  // Impact fort + reste visible
✅ acScale = interpolate(acP, [0, 1], [1.8, 1])  // Subtil mais efficace
```

**Le transformOrigin doit TOUJOURS être `"center center"`** — jamais `"left center"` ou
`"right center"` sinon le scale pousse le texte encore plus loin du bord.

### Centrage vertical du contenu

Le contenu d'une scène (hero visuel + texte) doit être centré verticalement dans le
cadre 1080×1920. Le centre optique est à ~45% de la hauteur (y=864).

### ⚠ transformOrigin — ABSOLUTE RULE

```
✅ transformOrigin: "center center"     — TOUJOURS pour le texte accent
❌ transformOrigin: "left center"       — INTERDIT, scale pousse texte hors écran à gauche  
❌ transformOrigin: "right center"      — INTERDIT
❌ transformOrigin: "0% 50%"            — INTERDIT
```

Si le texte est aligné à gauche (textAlign: "left"), utilise QUAND MÊME `"center center"`.
Le texte sera légèrement décalé pendant l'animation mais ne sortira JAMAIS de l'écran.

### ⚠ Remplissage vertical — pas de bottom 30% vide

Le contenu doit couvrir Y=120 à Y=1700 minimum. Si le hero est en haut (y=200-800)
et le texte en bas (y=1300-1500), il faut des éléments décoratifs entre les deux :
- Body filler text (serif 10px, decorative)
- Ligne décorative horizontale
- Icône secondaire
- Shape animée

```
MAUVAIS (bottom 30% vide) :
  Hero y=200-800
  Texte y=1000-1200
  rien y=1200-1920 ← 37% de la frame perdu !

BON (remplissage complet) :
  Hero y=200-800
  Éléments secondaires y=850-1050
  Texte y=1100-1400
  Body filler y=1450-1600
  Éléments décoratifs y=1600-1800
```

### ⚠ Positionnement des éléments — centré horizontalement par défaut

Les éléments qui ne sont pas explicitement dans un layout asymétrique doivent être
centrés horizontalement. Le centre est x=540.

```
✅ left: 540 - width/2       — centré
✅ left: 80, right: 80       — marges symétriques
❌ left: 0                   — collé au bord
❌ left: 140                 — trop à gauche pour un élément large (800px card à x=140 = overflow droit)
```

Pour un élément de largeur W centré : `left = 540 - W/2`.
Pour un élément de largeur W avec marge gauche : `left = max(80, 540 - W/2)`.

### ⚠⚠⚠ DISTRIBUTION VERTICALE — La règle #1 la plus violée

Le cadre fait 1920px de haut. Il y a 3 BANDES qui DOIVENT être remplies :

| Bande | Y range | Contenu |
|-------|---------|---------|
| **HAUTE** | 120–700 | Visuel hero principal (cerveau, silhouette haut du corps, image AI) |
| **MÉDIANE** | 700–1200 | Visuel secondaire OU extension du hero (jambes, graphique, cartes data) |
| **BASSE** | 1200–1800 | Texte lower-third (setup + accent + support) + éléments décoratifs |

**⚠ Si la bande MÉDIANE (700-1200) est vide, la scène est RATÉE.**

Techniques pour remplir la bande médiane :
- Silhouettes : la silhouette doit aller de y=200 à y=1300 (1100px = 57% du cadre)
- Images AI : placer le hero plus bas (y=300-900 pas y=200-600)
- Bar charts / graphs : étendre jusqu'à y=1000
- Data cards : les empiler à partir de y=700
- Éléments décoratifs : lignes, particules, shapes dans la bande médiane
- Extension du hero : si le hero est en haut, ajouter un reflet, une ombre portée, ou un glow qui descend dans la bande médiane

**FORMULE DE VÉRIFICATION :** Pour chaque scène, lister les Y de tous les éléments.
Si aucun élément ne touche y=700-1200 → la scène est REJETÉE.

### ⚠ Accent text TOUJOURS dans le lower-third (y ≥ 1300)

Dans un format 1080×1920, le texte d'accent DOIT être dans le tiers inférieur :
- Setup text : `top: 1300`
- Accent word : `top: 1350-1420`
- Support text : `top: 1560-1620`

JAMAIS de texte accent au milieu (y=800-900) — ça laisse le bottom 60% vide.
Les visuels (images, shapes, silhouettes) occupent le haut et le centre (y=120-1200).
Le texte est EN DESSOUS des visuels, dans le lower-third.

### ⚠ Color flash doit PERSISTER après impact

Le pattern `cFlash < 1 ? colorA : colorB` est FAUX si colorA est le default et colorB est le highlight.
Après le flash, la couleur doit RESTER sur le highlight (neon/accent).
Pattern correct : `fl >= flashFrame ? NEON : TX` (une fois allumé, reste allumé).

### ⚠ Headline text — safe zone renforcée

Le texte headline (72px+) est GRAND et dépasse facilement le cadre quand la caméra
se déplace de -50px. Solution : `left: 100` minimum pour les headlines (pas 80).

### ⚠ Image hero minimum si pas d'autre visuel majeur

Si une scène n'a PAS de silhouette 1200px, PAS de globe 480px, PAS de blob 700px,
alors l'image AI hero DOIT être ≥ 500px de côté. Une image 300-400px dans un
cadre 1920px est TROP PETITE pour porter une scène seule.

### ⚠ Effets de transition : durée de persistence

Les shatter/explosion/dispersion doivent persister ≥ 30 frames (pas 20).
Si les fragments disparaissent en 20 frames (0.8s) c'est trop rapide — le spectateur
n'a pas le temps de voir l'effet. Diviser le shP par 30, pas par 20.

```
❌ Image top: 200, text top: 400  // Tout en haut, 60% du bas vide
✅ Image top: 460-560              // Juste au-dessus du centre optique
✅ Text top:  900-1100             // Juste en-dessous du centre
```

**Règle** : le bloc hero+texte combiné doit être centré autour de y=750-1000. Le haut
(0-400) et le bas (1400-1920) sont pour les éléments décoratifs (Ghost, Zigzag, Bokeh).

### ⚠ Taille des visuels — PROPORTIONNEL à la référence, pas arbitraire

Quand le template dit "silhouette fills 60-80% of frame height", c'est `1150-1540px`.
Quand il dit "cards 270×270px", c'est 270×270px. **Lis la référence, respecte les tailles.**

```
Erreur critique fréquente : créer un SVG 300-500px dans un cadre 1920px → MINUSCULE
  
Minimums :
  Personnage plein pied : height ≥ 1920 × 0.55 = 1056px
  Card / shape centré   : width  ≥ 1080 × 0.55 = 594px
  Numbered cards        : 180-270px chacune (PAS 100px)
  DataCard              : width  ≥ 1080 × 0.7  = 756px
  Globe / circle hero   : diameter ≥ 400px
  Photo hero plein cadre: couvre 40-80% de la frame
```

### ⚠ Éléments signature du template — JAMAIS les ignorer

Chaque template a des patterns visuels qui le rendent reconnaissable. Si l'analyse de
référence les mentionne, ils DOIVENT être présents :

1. **Editorial body filler** (glass-shatter, halftone-editorial) : 2-3 blocs de texte
   serif 9-10px, couleur subtle, `lineHeight 1.4`, visuellement ESSENTIELS pour le look
   magazine même s'ils sont illisibles.
2. **Mirror reflection** (crypto-narrator, desk-grid) : `scaleY(-1)`, opacity 0.2-0.3,
   mask gradient to transparent. Sous les cards/éléments hero.
3. **Drop-cap first letter** (glass-shatter) : première lettre d'un mot-clé en couleur
   différente du reste. Implémenter avec `<span>` séparé.
4. **Neon rim-light double shadow** (golden-hustle, outreach-hud) :
   `filter: drop-shadow(0 0 12px color) drop-shadow(0 0 24px color30)`.
   Un SEUL drop-shadow est fade — toujours DEUX.
5. **Card glow pulse** (golden-hustle, crypto) : `boxShadow` qui pulse via sine.
6. **Registration marks** (glass-shatter) : petits cercles de 5px aux coins + traits
   verticaux fins. Donnent le look "imprimerie/éditorial".
7. **Light streaks / rain** (crypto-narrator) : fines lignes blanches descendantes,
   opacity 0.06-0.15, donnent profondeur au fond sombre.

---

## Transitions entre scènes — OVERLAP obligatoire

Les scènes ne font JAMAIS de coupe sèche. Elles se chevauchent toujours :

```
Scene1: frame 0 ────────── 36
Scene2:              frame 32 ────────── 68
                     ↑ overlap 4 frames
```

- L'exit de Scene1 (accelerate blur + translate) s'anime pendant frames 28-36
- L'open de Scene2 (spring zoom-in) commence à frame 32
- Le résultat : transition fluide, pas de "cut" visible
- Minimum 4 frames d'overlap, idéal 6

### Pattern dans le code
```tsx
// Scene1
const START = 0; const END = 36;
// Scene2
const START = 32; const END = 68; // commence 4 frames AVANT la fin de Scene1
```

---

## spring() — overshoot et clamping

### Règle : laisse l'overshoot libre sur les transforms
```tsx
// ✅ Scale avec rebond naturel (spring dépasse 1.0 puis revient)
const s = interpolate(p, [0, 1], [0.3, 1]); // PAS de clamp → bounce visible

// ❌ Bounce tué par le clamp
const s = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp" });
```

### Quand clamp, quand ne pas clamp

| Propriété | Clamp ? | Pourquoi |
|-----------|---------|----------|
| **opacity** | ✅ Oui | Valeurs > 1 invalides en CSS |
| **draw-on** (strokeDashoffset) | ✅ Oui | > 1 redessinerait en arrière |
| **blur** | ✅ Oui | Valeurs négatives invalides |
| **scale** | ❌ Non | L'overshoot crée le rebond |
| **translateX/Y** | ❌ Non | L'overshoot crée le dépassement |
| **rotation** | ❌ Non | L'overshoot crée le balancement |

### Spring configs et leur overshoot

| Config | Overshoot | Usage |
|--------|-----------|-------|
| `stiffness: 200, damping: 20` | Très faible (~1.02) | Entrées subtiles |
| `stiffness: 300, damping: 10` | Fort (~1.15) | Impact / accent |
| `stiffness: 180, damping: 6` | Très fort (~1.3) | Wobbly / fun |
| `stiffness: 60, damping: 14` | Modéré (~1.08) | Heavy / dramatique |

---

## Z-layers — pourquoi 5 couches

La profondeur vient du PARALLAX. Sans parallax = flat = amateur.

```
Z0 (deep bg)    : Ghost text 500px, glow radial     | Bouge 0.15x camera | blur(4px)
Z1 (grid/deco)  : Grid lines, arcs SVG, lignes      | Bouge 0.3x camera  | blur(1px)
Z2 (mid)        : Icônes, particles, shapes SVG      | Bouge 0.55x camera | sharp
Z3 (text)       : TOUT le texte principal             | Ancré (0x)         | sharp
Z4 (foreground) : Bokeh circles, light particles      | Bouge -0.3x camera | blur(3px)
```

Le texte (Z3) est FIXE. C'est le monde qui bouge autour, pas le texte.
Le foreground (Z4) bouge en INVERSE — ça crée l'illusion de profondeur.

---

## Cohérence + Créativité — Le système de direction artistique

### Le template guide, il ne dicte pas

Un design template (`.md` dans `src/designs/`) définit :
- ✅ La **palette** de couleurs (partagée entre toutes les animations)
- ✅ La **typographie** (mêmes fonts, mêmes poids)
- ✅ Le **style visuel** des images AI ("glossy 3D" ou "flat vector" ou "moody photo")
- ✅ Les **effets post-process** recommandés
- ❌ PAS les compositions exactes de chaque scène
- ❌ PAS les animations/entrances spécifiques
- ❌ PAS les prompts AI mot-à-mot (ils sont des exemples de style, pas des copier-coller)

### Quand tu fais PLUSIEURS animations pour la même vidéo / série

Exemple : 3 parties d'une même vidéo sur "l'investissement immobilier"

#### CE QUI RESTE IDENTIQUE (cohérence visuelle)
| Élément | Pourquoi |
|---------|----------|
| Palette de couleurs | Unité de marque, on reconnaît la série |
| Fonts + poids typo | Cohérence typographique |
| Style d'image AI | Toutes "glossy 3D" OU toutes "flat vector" — jamais un mix |
| Grain + Vignette | Même traitement photo global |
| Format 1080×1920 @ 24fps | Technique |

#### CE QUI DOIT ÊTRE UNIQUE À CHAQUE ANIMATION (créativité)
| Élément | Comment varier | Exemple |
|---------|---------------|---------|
| **Layout / composition** | Chaque scène a un layout différent | centré-hero → split-diagonal → data-grid |
| **Camera enter** | Jamais la même entrée de caméra 2x de suite | zoom-out → swing-in → drop-in |
| **Text reveals** | Aucune technique en double sur l'ensemble | CharStagger → TextScramble → SplitReveal |
| **Image AI : SUJET** | Même style MAIS sujet/objet complètement différent | 3D house → 3D wallet → 3D graph |
| **Image AI : entrance** | Varier l'animation d'apparition | scale-rotate → parallax-rise → mask-diamond |
| **Image AI : composition** | Position, taille, recadrage différents | plein écran → petit coin → centré avec texte autour |
| **Éléments SVG** | Composants visuels différents à chaque scène | ProgressRing → LineGraph → BarChart |
| **Timing / rythme** | Le tempo interne de chaque scène varie | rapide-impact → lent-tension → modéré-résolution |
| **Fond / ambiance** | Alterner dark/light + nuances | noir pur → gris chaud → bleu nuit |
| **Émotion camera** | L'intention émotionnelle diffère | agressif → contemplatif → triomphal |

### Matrice de divergence : checklist pour N animations

Avant de créer l'animation N+1, vérifie ce qui a déjà été utilisé :

```
Animation 1 :
  Layout: centered-hero | Camera: zoom-out | Reveals: [CharStagger, scale-explode]
  Images: [3D house (scale-rotate), moody-city (ken-burns)]
  SVG: [ProgressRing, IconWarning] | Mood: agressif-urgent

Animation 2 : ← TOUT doit diverger
  Layout: split-diagonal | Camera: swing-in | Reveals: [TextScramble, slide-rotate]
  Images: [3D wallet (arc-entrance), flat-businessman (parallax-rise)]
  SVG: [LineGraph, IconCross] | Mood: sombre-analytique

Animation 3 : ← TOUT doit encore diverger
  Layout: data-grid | Camera: drop-in | Reveals: [SplitReveal, CounterRoll]
  Images: [3D calculator (mask-diamond), moody-desk (ken-burns panX inversé)]
  SVG: [BarChart, IconCheck] | Mood: lumineux-résolution
```

### Adapter un prompt AI du template

Le template dit :
> "3D rendered bullseye target icon, glossy plastic material, vibrant red and white rings..."

Tu NE copies PAS ce prompt. Tu prends le **style** et tu l'adaptes au **sujet** :
- Sujet "cashflow" → "3D rendered calculator icon, glossy plastic material, vibrant green and white keys..."
- Sujet "erreur" → "3D rendered broken piggy bank, glossy plastic material, cracks with red glow..."
- Sujet "succès" → "3D rendered golden trophy, glossy plastic material, warm studio lighting..."

Le motif est : `[style du template] + [sujet spécifique de cette scène]`

---

## Éléments visuels — PAS QUE DU TEXTE

### Règle d'or : chaque scène doit avoir AU MINIMUM 2 éléments visuels non-textuels

Le texte seul = amateur. Les vidéos premium combinent texte + éléments visuels riches.

### Catalogue d'éléments visuels par Z-layer

#### Z0 — Deep background
- **PulsingOrb** : glow radial avec couleur accent, pulse lent
- **Ghost** : mot énorme flou en arrière-plan (déjà présent)
- **Gradient mesh** : dégradé radial/linéaire animé

#### Z1 — Grille & décoratif
- **GridPattern** : grille de lignes fines qui se dessinent (draw-on)
- **DiagonalLines** : lignes obliques décoratives (accent, stroke 1-2px)
- **Arcs SVG** : quarts de cercle décoratifs aux coins
- **StarBurst** : étoile décorative dans les coins (40% hors écran)
- **FloatingShape** : formes géométriques flottantes (triangle, diamond, hexagon)

#### Z2 — Mid (éléments visuels principaux)
- **Icônes animées** : `IconWarning`, `IconCheck`, `IconCross`, `IconArrowTrend`, `IconLock`, `IconHeart`, `IconTarget`, `IconFlame`, `IconClock`, `IconMoney`
- **Data viz** : `ProgressRing`, `BarChart`, `LineGraph`, `StatBadge`
- **ExpandingRing** : onde de choc post-impact
- **Dots/Particles** : particules flottantes (déjà présent)
- **SVG custom** : tout élément dessiné manuellement (maison, voiture, graphe, etc.)

#### Z3 — Texte (pas d'éléments visuels ici, SEULEMENT du texte)

#### Z4 — Foreground
- **Bokeh** : cercles flous en avant-plan (déjà présent)
- **FloatingShape** : petites formes géométriques floues en inverse parallax

### Quand utiliser quel élément visuel — par SUJET

| Sujet | Éléments visuels recommandés |
|-------|------------------------------|
| **Erreur / danger** | `IconWarning`, `IconCross`, `LineGraph` descendant, `ExpandingRing` rouge |
| **Finance / argent** | `IconMoney`, `BarChart`, `ProgressRing`, `LineGraph`, calculatrice SVG |
| **Santé / corps** | `IconHeart`, `IconFlame`, `ProgressRing` (fréquence cardiaque) |
| **Temps / urgence** | `IconClock`, `ProgressRing` (countdown), `StarBurst` |
| **Succès / solution** | `IconCheck`, `IconTarget`, `BarChart` ascendant, `LineGraph` montant |
| **Sécurité / protection** | `IconLock`, `IconCheck`, formes de bouclier SVG |
| **Croissance / tendance** | `IconArrowTrend` up, `BarChart` croissant, `LineGraph` montant |
| **Data / stats** | `ProgressRing`, `BarChart`, `StatBadge`, `LineGraph` |
| **Intelligence / réflexion** | `IconBrain`, `IconTarget`, `IconCalculator` |
| **Calcul / chiffres** | `IconCalculator`, `CounterRoll`, `ProgressRing` |

### Règle anti-monotonie : VARIER les éléments entre scènes

| Scène 1 (Hook) | Scène 2 (Problem) | Scène 3 (Solution) |
|---|---|---|
| ProgressRing + IconWarning | LineGraph + BarChart | IconCheck + IconTarget |
| BarChart + ExpandingRing | IconCross + IconArrowTrend↓ | ProgressRing + IconMoney |
| IconFlame + StarBurst | LineGraph↓ + FloatingShape | IconCheck + BarChart↑ |

**Jamais** le même élément visuel principal dans 2 scènes consécutives.

---

## Images générées — Pipeline AI

### 6 catégories d'images AI

| Catégorie | Quand | Prompt type | Entrance | objectFit | Layer |
|-----------|-------|-------------|----------|-----------|-------|
| **3D Icon** | Objet concret à illustrer (cerveau, cible, cadenas) | "3D rendered [objet], glossy plastic, isolated transparent bg, 512x512" | `scale-rotate`, `arc-entrance` | `contain` | Z2 |
| **Photo moody** | Background cinématique, ambiance | "Dark moody photograph, [sujet], cinematic lighting, shallow DOF, 1080x720" | `ken-burns` | `cover` | Z0 |
| **Flat illustration** | Personnages, scènes humaines, concepts | "Flat vector illustration, [sujet], minimal geometric, [palette], transparent bg" | `parallax-rise`, `fade-float` | `contain` | Z2 |
| **Product** | Objet réaliste, studio shot | "Product photography, [objet], studio lighting, transparent bg, 512x512" | `scale-rotate`, `arc-entrance` | `contain` | Z2 |
| **Texture** | Fond matière, ambiance tactile | "Seamless [matière] texture, [mood], 1080x1080" | `ken-burns` (lent) | `cover` | Z0 |
| **Scène narrative** | Illustration complète d'une situation | "Flat vector [scène], [palette du design], clean edges, transparent bg, 1024x768" | `parallax-rise`, `mask-circle` | `contain` | Z2 |

### Quand utiliser des images AI vs des composants SVG

| Besoin | Solution | Pourquoi |
|--------|----------|----------|
| Icône simple (check, warning, flèche) | SVG de `visuals.tsx` | Animable finement, léger |
| **Icône 3D réaliste** (cerveau glossy, cible 3D) | **Image AI** (`3d-icon`) | Impossible en SVG, richesse visuelle |
| **Personnages / silhouettes** | **Image AI** (`flat-illustration`) | Trop complexe en SVG |
| **Photo d'ambiance / fond** | **Image AI** (`photo-moody`) | Ken-burns cinématique, profondeur |
| **Produit / objet réaliste** | **Image AI** (`product`) | Détail photo impossible en code |
| **Texture de fond** | **Image AI** (`texture`) | Richesse matière |
| Graphe / data-viz animé | SVG de `visuals.tsx` | Doit être animé frame par frame |
| Pattern géométrique simple | CSS/SVG en code | Plus net, vectoriel |

### Pipeline de génération — AUTOMATIQUE

```
1. /motion-scenario  →  JSON contient "imageAssets" avec prompts AI
2. /motion-animate   →  Génère les images AUTOMATIQUEMENT (HF API)
                         npx ts-node scripts/generate-assets.ts scenario.json --backend huggingface
                         → public/generated/*.png
3. TSX utilise        →  <AnimatedImage src="generated/brain.png" entrance="scale-rotate" />
4. Remotion sert      →  staticFile("generated/brain.png")
```

La génération d'images est **intégrée au pipeline create-animation** — pas un step séparé.

### 3 backends disponibles

| Backend | Commande | Quand |
|---------|----------|-------|
| **HuggingFace API** | `--backend huggingface` | **Défaut** — rapide, fiable, token dans .env |
| **Local** (FLUX Schnell, RTX 4070) | `--backend local` | Si modèle téléchargé (~12GB VRAM) |
| **fal.ai** (cloud) | `--backend fal` | Si clé API fal.ai configurée |

### AnimatedImage — 13 entrances pour tous les styles

```tsx
// 3D Icon (Z2) — scale avec rotation et blur
<AnimatedImage src="generated/brain-3d.png" entrance="scale-rotate"
  width={300} height={300} delay={4} shadow />

// Photo moody background (Z0) — ken-burns cinématique
<AnimatedImage src="generated/moody-desk.jpg" entrance="ken-burns"
  width={1080} height={1920} objectFit="cover" tint="rgba(0,0,0,0.3)"
  kenBurns={{ zoomFrom: 1.0, zoomTo: 1.15, panX: 30, panY: -20 }} />

// Flat illustration (Z2) — rise avec parallax
<AnimatedImage src="generated/businessman.png" entrance="parallax-rise"
  width={400} height={600} delay={6} />

// Product (Z2) — arc dynamique
<AnimatedImage src="generated/calculator.png" entrance="arc-entrance"
  width={250} height={250} delay={8} shadow borderRadius="16px" />

// Portrait (Z2) — reveal circulaire
<AnimatedImage src="generated/avatar.png" entrance="mask-circle"
  width={200} height={200} borderRadius="50%" />

// Tech/crypto (Z2) — glitch
<AnimatedImage src="generated/crypto-chart.png" entrance="glitch-in"
  width={350} height={250} delay={4} />

// Grayscale → color transition
<AnimatedImage src="generated/success.png" entrance="scale-up"
  width={300} height={300} colorize delay={6} />
```

| Entrance | Quand | Effet |
|----------|-------|-------|
| `scale-rotate` | 3D icons, produits | Scale + rotation + blur |
| `scale-up` | Logos, badges | Scale 0→1 overshoot |
| `slide-up` | Illustrations informatives | Glissement vertical |
| `mask-circle` | Portraits, hero circulaires | Reveal circulaire |
| `mask-diamond` | Éléments luxe, graphiques | Reveal en losange |
| `mask-hexagon` | Tech, data, sci-fi | Reveal hexagonal |
| `mask-horizontal` | Bannières, panoramas | Reveal horizontal |
| `ken-burns` | **Photos moody, backgrounds** | Zoom cinématique lent |
| `parallax-rise` | **Illustrations, personnages** | Rise + blur profondeur |
| `fade-float` | Textures, ambiance légère | Fade + float organique |
| `arc-entrance` | Produits, éléments dynamiques | Arc de cercle |
| `glitch-in` | Crypto, tech, edgy | Glitch frames |
| `split-doors` | Reveals dramatiques | Split vertical |

### Fond transparent vs fond plein — AUTOMATIQUE

Le pipeline gère ça automatiquement via `rembg` (U2Net) :

| Catégorie | Fond | Format final | Détection auto |
|-----------|------|-------------|----------------|
| **3D Icon** | ✅ Transparent (RGBA) | PNG | prompt contient "transparent", "isolated", "3d render", "icon", "glossy" |
| **Flat illustration** | ✅ Transparent (RGBA) | PNG | prompt contient "illustration", "vector", "transparent" |
| **Product** | ✅ Transparent (RGBA) | PNG | prompt contient "product photography", "studio lighting" |
| **Photo moody** | ❌ Fond conservé (RGB) | JPEG | prompt contient "photograph", "moody", "cinematic" |
| **Texture** | ❌ Fond conservé (RGB) | JPEG | prompt contient "texture", "seamless" |
| **Scène narrative** | ✅ Transparent (RGBA) | PNG | prompt contient "illustration", "transparent" |

**Comment ça marche :**
1. Le modèle AI (FLUX Schnell) génère toujours en RGB (pas de canal alpha natif)
2. Si l'image a besoin de transparence → `rembg` supprime le fond automatiquement → PNG RGBA
3. Si l'image est une photo/texture → pas de traitement → JPEG RGB conservé

**Forcer le comportement :**
```json
// Dans le scénario JSON, ajouter "removeBackground" dans imageAssets :
{ "id": "x", "prompt": "...", "filename": "x.png", "removeBackground": true }   // forcer la transparence
{ "id": "y", "prompt": "...", "filename": "y.jpg", "removeBackground": false }   // forcer le fond plein
// Sans "removeBackground" → détection auto par le prompt et le nom de fichier
```

### Bonnes pratiques pour les prompts

- **3D Icons** : "glossy plastic material" + "isolated on transparent background" + "512x512, PNG" → fond auto-retiré
- **Photos moody** : "cinematic lighting" + "shallow depth of field" + "film grain" + "1080x720" → fond conservé
- **Flat illustrations** : "minimal geometric style" + "clean edges" + "transparent background, PNG" → fond auto-retiré
- **Products** : "studio lighting" + "soft shadows" + "transparent background" → fond auto-retiré
- **Textures** : "seamless [matière] texture" + "1080x1080" → fond conservé (c'est le fond lui-même)
- **JAMAIS de texte dans les prompts** — les modèles génèrent mal le texte, utilise les composants texte
- **Style cohérent par vidéo** — si le design est "glossy 3D", TOUTES les images sont glossy 3D
- **Si design template** — prends le STYLE du template, adapte le SUJET à ta scène

---

## Effets post-process — API

### Grain (animé par frame)
```tsx
<Grain />           // opacité par défaut 0.05
<Grain opacity={0.08} />  // plus visible
```
Le grain change de seed à chaque frame — PAS statique.

### Vignette
```tsx
<Vignette i={0.7} />  // fond sombre → intensité 0.6-0.8
<Vignette i={0.15} /> // fond clair → intensité 0.1-0.2
```

### EdgeBlur (box-shadow, pas backdropFilter)
```tsx
<EdgeBlur />  // défaut : rgba(0,0,0,0.6), 40px
<EdgeBlur intensity={50} color="rgba(240,236,230,0.6)" />  // pour fonds clairs
```
⚠ Utilise `box-shadow` inset au lieu de `backdropFilter` → rendu fiable dans Remotion.

### Ghost (fontFamily configurable)
```tsx
<Ghost t="MOT" f={fl} s="g1" fs={400} />  // défaut : Inter, blanc 0.06
<Ghost t="MOT" f={fl} s="g1" fontFamily={oswald} c="rgba(0,0,0,0.05)" />  // custom
```
⚠ Passe TOUJOURS `fontFamily` si tu utilises un design template custom.

### Dots et Bokeh (couleur configurable)
```tsx
<Dots f={fl} n={15} c={WHITE} sd="s1d" />    // fond sombre
<Dots f={fl} n={12} c={TX_DARK} sd="s2d" />  // fond clair
<Bokeh f={fl} n={6} c={SUBTLE} sd="bk2" />
```
⚠ Passe TOUJOURS un `sd` UNIQUE par composant/scène (seed). Même seed = mêmes positions.

### Icons — Taille et exits
```tsx
// Taille par défaut = 200px. Ajuste TOUJOURS explicitement.
<IconWarning size={300} delay={2} color={ACCENT} exitFrame={28} exitDuration={8} />
// size={300-400} = hero, size={120-200} = secondaire, size={60-100} = décoratif

// exitFrame déclenche un fade+shrink+blur automatique
// Utilise exitFrame = END_SCENE - 8 à -10 pour que l'icône sorte avant le cut
```

### AnimatedImage — exits et fallback
```tsx
<AnimatedImage src="generated/brain.png" entrance="scale-rotate"
  width={300} height={300} delay={4}
  exitFrame={28} exitDuration={8} />
```
exitFrame est optionnel — si absent, l'image reste visible.

---

## Composants disponibles — Catalogue complet

### visuals.tsx (import depuis `../lib/visuals`)
**Icônes SVG animées :**
`IconWarning`, `IconCheck`, `IconCross`, `IconArrowTrend`, `IconLock`,
`IconHeart`, `IconTarget`, `IconFlame`, `IconClock`, `IconMoney`,
`IconBrain`, `IconCalculator`

**Data Viz :**
`ProgressRing`, `BarChart`, `LineGraph`, `StatBadge`

**Shapes décoratives :**
`FloatingShape`, `PulsingOrb`, `ExpandingRing`, `StarBurst`

**Images :**
`AnimatedImage` (13 entrances : scale-rotate, scale-up, slide-up, mask-circle,
mask-diamond, mask-hexagon, mask-horizontal, ken-burns, parallax-rise,
fade-float, arc-entrance, glitch-in, split-doors)

### toolkit.tsx (import depuis `../lib/toolkit`)
**Text Reveals :**
`CharStagger`, `TextScramble`, `Typewriter`, `SplitReveal`, `KineticLine`, `CounterRoll`

**Motion Paths :**
`PathFollower`, `ArcEntrance`, `OrbitMotion`

**Effects :**
`GlitchSlice`, `PerspectiveTilt`, `StaggerGrid`, `MaskExpand`, `WaveDistort`

### effects.tsx (import depuis `../lib/effects`)
`Grain`, `Vignette`, `EdgeBlur`, `Ghost`, `Dots`, `Bokeh`,
`LightLeak`, `ChromaticAberration`, `ScanLineFlash`

### design.ts (import depuis `../lib/design`)
**Palette :** `DARK`, `LIGHT`, `ACCENT`, `WHITE`, `TX_DARK`, `SUBTLE`
**Fonts :** `inter`, `playfairIt`
**Scales :** `FONT` (xs→xxl), `SPACE` (xs→xxl)
**Easings :** `eOut`, `eOutBack`, `eAccel`
**Spring :** `sp(frame, delay, fps, config)` — source unique de vérité
**Type :** `SpringConfig`
