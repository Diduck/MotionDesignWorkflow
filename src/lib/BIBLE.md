# Motion Design Bible — Principes Senior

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
En motion design, la réalité est ennuyeuse. Exagère tout.
- Un "90%" ne slide pas — il EXPLOSE (scale: 4 → 1, blur: 15 → 0)
- Un screenShake n'est pas subtil — intensity 8-12, decay rapide
- Les chiffres ne fade-in pas — ils ROULENT (CounterRoll)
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

## Cadence et rythme

### Structure d'une scène de 36 frames (1.5s @ 24fps)

```
Frame 0-3   : Camera open (blur → sharp, zoom/translate)
Frame 2-4   : Z0/Z1 décor commence (grid, ghost, glow)
Frame 4-8   : Premier texte (petit, subtle, setup)
Frame 8-16  : MOT ACCENT (gros, impact, shake)
Frame 16-18 : Secondary actions (underline, particles, ring)
Frame 20-24 : Texte complémentaire (moyen)
Frame 24-28 : Tag / sous-texte (petit, subtle)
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
