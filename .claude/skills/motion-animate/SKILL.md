---
name: motion-animate
description: "Étape 2/2 — Scénario JSON → images AI → composant TSX → render MP4"
argument-hint: "[nom-scenario] [NomComposant]"
---

# Étape 2/2 — Storyboard JSON → TSX animé

Tu transformes `src/scenarios/$ARGUMENTS[0].json` en `src/videos/$ARGUMENTS[1].tsx`.

**Le scénario N'EST PAS un inventaire** — c'est un **storyboard** avec une chorégraphie frame-by-frame. Tu dois le **SUIVRE fidèlement**, pas l'interpréter librement.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — principes obligatoires (camera, parallax, effects, safe zone)
2. `src/scenarios/$ARGUMENTS[0].json` — le storyboard. **LIS-LE EN ENTIER.**
3. **Si `"designTemplate"` dans le JSON** : lis `src/designs/[nom].md` — **UNIQUEMENT** palette, typo, style d'images. IGNORE "Effects Stack", "Camera", "What to avoid" du template. La BIBLE prime.
4. `src/videos/CashflowErreurV6.tsx` — LA RÉFÉRENCE de qualité de code.
5. **L'analyse de référence du template** : `references/pinterest/analyses/*.json` qui correspond au template. Compare les **tailles, positions, éléments signature**.
6. `src/lib/visuals.tsx` — composants visuels disponibles
7. `src/lib/effects.tsx` — effets post-process

## ⚠ COMMENT LIRE LE STORYBOARD JSON

Le scénario contient 3 sources de vérité pour chaque scène :

### 1. `scene.storyboard[]` — LA TIMELINE

C'est la séquence chronologique des événements. Chaque entrée dit **quoi se passe à quel frame**. Tu dois les traduire en code dans l'ordre :

```json
{ "frame": 4, "description": "Hero image starts scale-rotate entrance from center. Size: 400×400px at x=340, y=450." }
{ "frame": 14, "description": "ACCENT 'INFINI' explodes in. Scale 2.2→1 spring (220/13/1.1). ChromaticAberration." }
```

→ Code : crée un spring qui démarre à `fl=4` pour l'image, un autre à `fl=14` pour le texte.

### 2. `scene.elements[]` — LES ÉLÉMENTS ET LEURS MOUVEMENTS

Chaque élément a :
- **position** : pixels exacts (pas "center")
- **size** : dimensions exactes
- **motion.enter** : description textuelle du mouvement d'entrée → traduis en `sp()` + `interpolate()`
- **motion.during** : animation continue → traduis en `Math.sin(fl * speed) * amplitude`
- **motion.exit** : → traduis en `interpolate(frame, [exitFrame, exitFrame + dur], ...)`

**SUIS LES VALEURS DU JSON.** Si le JSON dit `x=340, y=450, width=400` → ton code doit dire `left: 340, top: 450` avec un élément de 400px. Pas 300, pas 500.

### 3. `scene.camera` — LA CAMÉRA

Le JSON spécifie les paramètres exacts de la caméra. Utilise-les directement :
- `enter.from.scale` → `openScale`
- `enter.from.x` → `openX`
- `enter.spring.stiffness/damping/mass` → paramètres du `sp()`
- `exit.direction` → direction du `eX`/`eY`
- `shake.triggerFrame` → `IMPACT`

## ⚠ RÈGLE FONDAMENTALE : TEMPLATE ≠ BIBLE

Le design template guide **3 choses seulement** :
1. **Palette** (couleurs)
2. **Typographie** (fonts, weights, sizes)
3. **Style d'images AI** (glossy 3D, flat vector, moody photo)

Le template **NE guide JAMAIS** :
- ❌ Camera (wander, open, exit, shake) → **TOUJOURS la BIBLE**
- ❌ Parallax 5 Z-layers → **TOUJOURS la BIBLE**
- ❌ Grain, Vignette, EdgeBlur → **TOUJOURS la BIBLE** (intensité peut varier)
- ❌ Ghost, Dots, Bokeh → **TOUJOURS la BIBLE**

Si le template dit "No Grain", "No Bokeh", "Static camera" → **IGNORE**. Applique la BIBLE.

**⚠ EXCEPTION — Effets interdits par le template** :
Le template PEUT interdire des effets spécifiques (LightLeak, ChromaticAberration, ScanLineFlash)
dans sa section "Do not use" ou "Effects Stack". Si le template les interdit :
1. **NE PAS importer** ces effets dans le TSX
2. **NE PAS les utiliser** dans le post-process
3. **Remplacer ChromaticAberration** par : gold/accent textShadow multi-layer + scale explosion
4. **Remplacer LightLeak/ScanLineFlash** par : rien (le camera open fait le travail)
5. Vérifier le champ `forbiddenEffects` du scénario JSON ou lire la section "Do not use" du template `.md`

## ⚠ RÈGLE FONDAMENTALE : VISUAL-FIRST, PAS TEXT-FIRST

La vidéo raconte par les **VISUELS**, pas par le texte. Le texte **accompagne** les visuels.

### Ratio obligatoire par scène :
- **60-70% de l'écran** = visuels (images AI OU SVG complexes, icônes, data-viz, shapes, effets)
- **30-40% de l'écran** = texte
- **Maximum 3 blocs de texte** par scène (setup + accent + support)
- **Maximum 8 mots** de texte visible à un instant T
- **Minimum 3-5 visuels hero** dans l'animation totale

### Images AI vs Vectoriel — LE TEMPLATE DÉCIDE
- Lis la section "Elements & Assets" du template `.md`
- "AI gen prompt" / "AI generation" → utilise `<AnimatedImage>` avec image générée
- "Handled in create-animation" / "SVG" / "CSS" → code le visuel en JSX/SVG
- Pas de template → défaut = images AI

### Ce qui doit raconter l'histoire :
| Concept | Mauvais (text-first) | Bon (visual-first) |
|---------|---------------------|---------------------|
| "L'espace est infini" | Grand titre "INFINI" | Galaxie 3D (AI) OU constellation SVG hero + petit "infini" |
| "90% échouent" | Grand "90%" seul | ProgressRing + visuel hero de graphique + "90%" |
| "Le cerveau" | "CERVEAU" scramble | Cerveau 3D (AI) OU cerveau SVG animé + petit texte |
| "Investir" | "INVESTIR" stagger | Photo moody (AI) OU buildings SVG + icône money + "investis" |

## SAFE ZONE — TEXTE JAMAIS AU BORD

```
┌─────────────────────────┐
│  80px  ┌───────────┐    │
│  marge │           │80px│
│  gauche│  SAFE     │marge│
│        │  ZONE     │droite│
│        │           │    │
│  80px  └───────────┘    │
│  haut                   │
│               80px bas  │
└─────────────────────────┘
```

**Tout texte** doit respecter (marges RÉELLES depuis le bord du frame) :
- `left: 120px` minimum réel
- `right: 120px` minimum réel
- `top: 200px` minimum réel
- `bottom: 200px` minimum réel

**⚠ CALCUL AVEC `inset: -120`** : le conteneur camera utilise `inset: -120`.
Les coordonnées DANS le conteneur sont décalées de 120px.
Pour obtenir 120px de marge réelle : la position dans le conteneur doit être `120 + 120 = 240`.

**Pattern obligatoire** :
```tsx
const ML = 240; // left margin dans conteneur inset:-120 → 120px réel
const MR = 240; // right margin
const MT = 320; // top margin → 200px réel
const MB = 320; // bottom margin → 200px réel
```
Utiliser ces constantes pour TOUTES les positions texte. Jamais `left: 80` directement.

## LE SQUELETTE OBLIGATOIRE — COPIE CE CODE

Chaque scène DOIT contenir **exactement** ce squelette. Les `// TODO` sont les seules parties à adapter.

```tsx
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
// TODO: imports design (default ou template)
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
// TODO: imports visuals et toolkit selon le scénario

// ═════════════════════════════════════════════════════════════════
// SCENE N
// ═════════════════════════════════════════════════════════════════
const SceneN: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = 0; // TODO: from JSON
  const END = 36;  // TODO: from JSON, overlap 4 frames avec scène suivante
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ════════════════════════════════════════════════════════════════
  // CAMERA — NE JAMAIS SUPPRIMER CETTE SECTION
  // ════════════════════════════════════════════════════════════════

  // Wander organique (OBLIGATOIRE — change les seeds "c1x" par scène)
  const wX = noise2D("c1x", fl * 0.015, 0) * 12;
  const wY = noise2D("c1y", fl * 0.012, 0.5) * 8;
  const wR = noise2D("c1r", fl * 0.01, 0.3) * 0.5;
  const wZ = 1 + noise2D("c1z", fl * 0.05, 0.7) * 0.003; // ⚠ noise2D PAS Math.sin

  // Open — spring d'entrée (OBLIGATOIRE — varier stiffness/damping par scène)
  // ⚠ TRANSLATE MAX 40-120px ! Plus = texte hors écran. Le zoom fait le gros du travail.
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.15, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [40, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [2, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" }); // ⚠ MAX 3px — contenu reconnaissable même flou

  // Exit — accélération de sortie (OBLIGATOIRE — varier la direction par scène)
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 350;        // TODO: direction (± pour gauche/droite). Max 350-400px.
  const eY = eP * -200;       // TODO: direction (± pour haut/bas). Max 200-300px.
  const eS = 1 + eP * 0.15;   // Exit scale boost (subtil)
  const eRot = eP * 2;        // TODO: direction (±)
  const eB = eP * 20;

  // Shake — sur le mot accent (optionnel mais recommandé)
  const IMPACT = 8; // TODO: frame du mot accent
  const skD = Math.max(0, 1 - (fl - IMPACT) / 10);
  const skX = fl >= IMPACT ? Math.sin(fl * 4.2) * 8 * skD : 0;
  const skY = fl >= IMPACT ? Math.cos(fl * 5.5) * 6 * skD : 0;

  // COMBINAISON FINALE
  const camX = wX + fl * 0.6 + openX + eX + skX;
  const camY = wY + fl * 0.3 + openY + eY + skY;
  const camR = wR + openRot + eRot;
  const camZ = wZ * openScale * eS;
  const camB = Math.max(openBlur, eB);

  // LightLeak timing
  const llP = interpolate(fl, [0, 6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // TODO: animer les textes et visuels ici (springs, interpolate)

  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      {/* LE CONTENEUR CAMERA — inset: -120 pour le parallax overflow */}
      <div style={{
        position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px",
      }}>

        {/* Z0 — Deep background (parallax 0.15x, blur 4px) */}
        {/* IMAGE AI moody/texture en ken-burns ici si applicable */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="MOT" f={fl} s="g1" fs={400} x={-80} y={200} r={-4} />
          {/* TODO: PulsingOrb ou glow radial + AnimatedImage ken-burns background */}
        </div>

        {/* Z1 — Grid & décoratif (parallax 0.3x, blur 1.5px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`,
          filter: "blur(1.5px)",
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={WHITE} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* TODO: lignes décoratives animées, FloatingShape, arcs */}
        </div>

        {/* Z2 — Visuels principaux (parallax 0.55x, sharp) */}
        {/* C'EST ICI QUE VIVENT LES IMAGES AI et les composants visuels */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s1d" />
          {/* ⚠ CRITIQUE: AnimatedImage utilise useCurrentFrame() = FRAME GLOBAL
              delay et exitFrame doivent être des frames GLOBAUX, PAS locaux !
              delay={START + 3} exitFrame={END - 10}  ← CORRECT
              delay={3} exitFrame={70}                 ← FAUX (invisible en scene 2+) */}
          {/* TODO: AnimatedImage 3D icons, illustrations, produits */}
          {/* TODO: ProgressRing, BarChart, LineGraph, Icons */}
          {/* Les images AI doivent occuper 300-500px de large, être le HERO visuel */}
        </div>

        {/* Z3 — Texte (PAS de parallax, sharp) */}
        {/* SAFE ZONE: left≥80, right≥80, top≥120, bottom≥120 */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* TODO: textes animés — MAXIMUM 3 blocs, MAXIMUM 8 mots visibles */}
          {/* Le mot accent DOIT avoir ChromaticAberration + textShadow glow */}
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x INVERSE, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={8} c={WHITE} sd="bk1" /> {/* ⚠ n≥8 dark, n≥6 light */}
        </div>

      </div>

      {/* POST-PROCESS — hors du conteneur caméra */}
      {/* ⚠ LightLeak + ScanLineFlash : SAUF si template les interdit (vérifier forbiddenEffects) */}
      {/* Si template les autorise : */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      {/* Si template les INTERDIT : supprimer les 2 lignes ci-dessus */}
      <EdgeBlur />
      <Grain />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};
```

## CE QUI NE DOIT JAMAIS MANQUER (CHECKLIST DURE)

Si UN SEUL de ces éléments manque, le résultat sera médiocre :

### Par scène — les 17 non-négociables

| # | Élément | Code | Manque = |
|---|---------|------|----------|
| 1 | `noise2D` wander XYR | `noise2D("c1x", fl*0.015, 0) * 12` | Caméra morte/fixe |
| 2 | `wZ` micro-breathe | `1 + noise2D("c1z", fl*0.05, 0.7) * 0.003` | Pas de respiration |
| 3 | Open spring blur→0 | `openBlur [3, 1, 0]` (max 3px!) | Entrée plate |
| 4 | Open spring scale | `openScale [1.15, 1]` (max 1.2) | Pas de zoom reveal |
| 5 | Open spring translate | `openX [-80, 0]` (max 120) | Pas de mouvement d'entrée |
| 6 | Exit accelerate+blur | `eP * 350, eB = eP * 20` | Sortie abrupte |
| 7 | `inset: -120` | conteneur camera | Parallax coupé aux bords |
| 8 | Z0 Ghost + glow | `<Ghost>` + radial-gradient | Fond plat |
| 9 | Z1 grille 13×22 | lignes svg opacity 0.04 | Pas de structure |
| 10 | Z2 `<Dots>` | `n={18} sp={0.3}` | Pas de particules |
| 11 | Z4 `<Bokeh>` | `n={8} filter="blur(3px)"` (≥8 dark, ≥6 light) | Pas de foreground |
| 12 | Parallax 5 vitesses | 0.15, 0.3, 0.55, 0, -0.3 | Flat/amateur |
| 13 | `<Grain />` | post-process | Image lisse numérique |
| 14 | `<Vignette>` | post-process | Pas de focus central |
| 15 | `<LightLeak>` + `<ScanLineFlash>` | sur entrée (SAUF si template interdit) | Pas de punch cinéma |
| 16 | Safe zone texte | ML=240, MR=240, MT=320, MB=320 dans inset:-120 | Texte collé aux bords |
| 17 | Visuels hero | AnimatedImage OU SVG **à l'échelle de la référence** en Z2 | Que du texte = pauvre |
| 18 | Taille référence | Personnage ≥1056px height, Card ≥594px width, Globe ≥400px | Visuels minuscules |
| 19 | Éléments signature template | body filler, mirror reflection, neon double-shadow, etc. | Template non reconnaissable |
| 20 | Remplissage vertical | contenu couvre 60-70% de la hauteur 1920px, pas 40% | Moitié basse vide |

### Par mot accent — les 4 non-négociables

| # | Élément | Code |
|---|---------|------|
| 1 | `<ChromaticAberration intensity={chroma}>` | Autour du mot accent |
| 2 | `textShadow: "0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30"` | Glow multi-layer |
| 3 | Screen shake decay | `Math.sin(fl*4.2) * 8 * skD` sur camX/camY |
| 4 | Scale-explode ou technique forte | scale 2.2→1 (max 2.5), blur 12→0, rotation |

### Par animation — visuels et transitions

| # | Règle |
|---|-------|
| 1 | **Minimum 3-5 visuels hero** dans toute l'animation (images AI OU SVG complexes selon le template) |
| 2 | **1 visuel hero** par scène minimum (300-500px, Z2 ou Z0) |
| 3 | Scene overlap 4-6 frames (pas de coupe sèche) |
| 4 | Directions exit/enter VARIÉES entre scènes |
| 5 | **Max 3 blocs texte par scène, max 8 mots visibles** |
| 6 | **Frame 0 hero visible** — opacity ≥0.7 dès frame 0, indépendant du spring |
| 7 | **contentOp commence à 0.6** — `interpolate(fl, [0, 6], [0.6, 1])` |
| 8 | **Vertical fill ≥70%** — contenu sur 3 quarts verticaux sur 4 minimum |
| 9 | **Signature elements** — ≥2 éléments du template dans ≥2 scènes |
| 10 | **Layouts variés** — 3 layoutTypes DIFFÉRENTS pour 3 scènes |
| 11 | **Ghost opacity ≥0.12** — pas 0.025. Le ghost doit être LISIBLE |
| 12 | **Template forbiddenEffects** — NE PAS importer/utiliser si le template les interdit |

## COMMENT VARIER LE CAMERA ENTER/EXIT ENTRE SCÈNES

NE PAS utiliser la même direction d'entrée/sortie partout :

```
// ⚠ Translate MAX 40-120px pour open, MAX 300-400px pour exit
Scène 1: open de GAUCHE (-60, 30)  → exit vers DROITE-HAUT (350, -200)
Scène 2: open de DROITE (80, 0)    → exit vers GAUCHE-BAS (-350, 250)
Scène 3: open du BAS (0, 120)      → exit en FADE doux (scale 0.94, blur 6)
```

Varier aussi les spring configs :
- Scène 1: `stiffness: 60, damping: 22` (doux)
- Scène 2: `stiffness: 50, damping: 20` (swing large)
- Scène 3: `stiffness: 45, damping: 18` (majestueux lent)

## TEXTE — Mot accent toujours avec glow

```tsx
// Le mot accent a TOUJOURS ce traitement :
// ⚠ accentScale MAX 2.5→1 (pas 4→1 !) — spring overshoot pousse à 3-4x, texte sort de l'écran
const accentP = sp(fl, DELAY, fps, { stiffness: 220, damping: 13, mass: 1.1 });
const accentScale = interpolate(accentP, [0, 1], [2.2, 1]); // NOT clamp — spring overshoot is the impact
const accentOp = interpolate(accentP, [0, 0.06], [0, 1], { extrapolateRight: "clamp" });
const accentBlur = interpolate(accentP, [0, 0.06, 0.3, 1], [12, 5, 0, 0], { extrapolateRight: "clamp" });
const accentChroma = interpolate(accentP, [0, 0.12, 0.4, 1], [0.7, 0.3, 0, 0], { extrapolateRight: "clamp" });
const colorFlash = interpolate(fl, [DELAY+2, DELAY+5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const accentGlow = colorFlash >= 1 ? `0 0 60px ${ACCENT}50, 0 0 120px ${ACCENT}25` : "none";

// SAFE ZONE — texte centré avec marges
// ⚠ transformOrigin TOUJOURS "center center" — jamais "left center" sinon scale pousse hors écran
<div style={{ position: "absolute", top: 900, left: 80, right: 80, textAlign: "center" }}>
  <ChromaticAberration intensity={accentChroma}>
    <div style={{
      transform: `scale(${accentScale})`,
      opacity: accentOp,
      filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
      transformOrigin: "center center",
    }}>
      <span style={{
        fontSize: FONT_XXL,
        fontWeight: 900,
        color: colorFlash < 1 ? WHITE : ACCENT,
        textShadow: accentGlow,
      }}>
        MOT_ACCENT
      </span>
    </div>
  </ChromaticAberration>
</div>
```

## VISUELS HERO — LE CŒUR DE L'ANIMATION (3-5 PAR VIDÉO)

Les visuels hero (images AI OU SVG complexes) sont le **sujet visuel principal**. L'animation est construite AUTOUR des visuels, pas autour du texte.

### Si le template utilise des IMAGES AI :
Les images AI sont générées automatiquement et utilisées via `<AnimatedImage>`.

### Si le template utilise du VECTORIEL :
Les visuels sont codés directement en SVG/JSX — globe CSS avec gradients, blobs animés, formes géométriques complexes, personnages SVG, etc. Ils doivent être **aussi détaillés et imposants** que des images AI (300-500px, animés, hero de la scène).

### Placement des images selon la catégorie :

```tsx
// ═══ Z0 — Photo moody FULLBLEED en background (ken-burns) ═══
// Occupe tout l'écran, tint sombre, le texte par-dessus
<AnimatedImage src="generated/moody-scene.jpg" entrance="ken-burns"
  width={1320} height={2160} objectFit="cover" tint="rgba(0,0,0,0.5)"
  kenBurns={{ zoomFrom: 1.0, zoomTo: 1.15, panX: 30, panY: -20 }} />

// ═══ Z2 — Image 3D HERO au centre (300-500px) ═══
// C'est LE sujet visuel. Grande, visible, animée.
<div style={{ position: "absolute", left: 540 - 200, top: 450 }}>
  <AnimatedImage src="generated/object-3d.png" entrance="scale-rotate"
    width={400} height={400} delay={2} shadow exitFrame={END - 10} />
</div>

// ═══ Z2 — Illustration narrative (300-600px, positionnée) ═══
// Personnages, silhouettes, scènes — occupe une large zone
<div style={{ position: "absolute", left: 80, top: 350 }}>
  <AnimatedImage src="generated/illustration.png" entrance="parallax-rise"
    width={500} height={600} delay={4} exitFrame={END - 8} />
</div>

// ═══ Z2 — Deux images côte à côte (comparaison) ═══
<div style={{ position: "absolute", left: 80, top: 500 }}>
  <AnimatedImage src="generated/before.png" entrance="slide-up"
    width={420} height={350} delay={2} exitFrame={END - 10} />
</div>
<div style={{ position: "absolute", left: 580, top: 500 }}>
  <AnimatedImage src="generated/after.png" entrance="slide-up"
    width={420} height={350} delay={6} exitFrame={END - 10} />
</div>

// ═══ Z2 — Grayscale editorial photo + filtre ═══
<div style={{ position: "absolute", left: 100, top: 300,
  filter: "grayscale(100%) contrast(1.1)" }}>
  <AnimatedImage src="generated/person.png" entrance="mask-circle"
    width={450} height={600} delay={3} exitFrame={END - 8} />
</div>
```

### Composition type — image + texte :
```
┌──────────────────────┐        ┌──────────────────────┐
│                      │        │  ┌────────────────┐  │
│   ┌──────────┐       │        │  │                │  │
│   │  IMAGE   │       │        │  │  IMAGE HERO    │  │
│   │  HERO    │       │        │  │  400-500px     │  │
│   │  400px   │       │        │  │                │  │
│   └──────────┘       │        │  └────────────────┘  │
│                      │        │                      │
│   petit texte        │        │     MOT ACCENT       │
│   MOT ACCENT         │        │     petit texte      │
│   petit texte        │        │                      │
│                      │        │  ┌──────┐  ┌──────┐  │
│   ┌───┐  ┌───┐      │        │  │icône │  │data  │  │
│   │svg│  │svg│       │        │  └──────┘  └──────┘  │
│   └───┘  └───┘       │        │                      │
└──────────────────────┘        └──────────────────────┘
   Layout: image top               Layout: image center
   + texte bas                     + texte overlay
```

### Pipeline de génération — AUTOMATIQUE

Si `imageAssets` existe dans le JSON :
```bash
HF_TOKEN=$(grep HF_TOKEN .env | cut -d= -f2) npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json --backend huggingface
```

## EXPORT + ROOT.TSX + RENDER

1. Export le composant, ajoute import + `<Composition>` dans Root.tsx
2. `npx tsc --noEmit` — 0 erreur
3. `npx remotion render src/index.ts $ARGUMENTS[1] out/$ARGUMENTS[0]/v[N].mp4 --codec=h264 --crf=18`

## TOUJOURS terminer par

```
✓ Animation terminée
BIBLE compliance : ✓ camera wander ✓ 5 Z-layers ✓ parallax ✓ Ghost ✓ Dots ✓ Bokeh ✓ Grain ✓ Vignette ✓ LightLeak ✓ ChromaticAberration ✓ safe zone ✓ images AI hero
→ /motion-render $ARGUMENTS[1] pour re-rendre
```
