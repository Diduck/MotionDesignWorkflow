---
name: motion-animate
description: "Étape 2/2 — Scénario JSON → images AI → composant TSX → render MP4"
argument-hint: "[nom-scenario] [NomComposant]"
---

# Étape 2/3 — Créer l'animation

Tu transformes `src/scenarios/$ARGUMENTS[0].json` en `src/videos/$ARGUMENTS[1].tsx` et tu l'enregistres dans Root.tsx.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — les principes + le catalogue d'éléments visuels (OBLIGATOIRE — relis les sections Camera, Z-layers, Cadence, ET la section "Éléments visuels")
2. `src/scenarios/$ARGUMENTS[0].json` — le plan de cette vidéo
3. **Si le JSON contient `"designTemplate"`** : lis `src/designs/[designTemplate].md` — la DA complète
4. `src/videos/CashflowErreurV6.tsx` — RÉFÉRENCE de structure (3 scènes, 5 Z-layers, camera). NE PAS copier-coller, mais suivre le même pattern.
5. `src/lib/toolkit.tsx` — les composants texte à importer
6. `src/lib/visuals.tsx` — les composants visuels (icônes, data-viz, shapes, AnimatedImage). Lis les exports.
7. `src/lib/effects.tsx` — les effets post-process

## Étape A : Imports — Design + Toolkit + Visuals

### Si le scénario a un `designTemplate` (remplace le design par défaut) :

```tsx
// ─── DESIGN (from template: [nom]) ──────────────────────────
const DARK = "#...";    // valeurs du template .md
const LIGHT = "#...";
const ACCENT = "#...";
// ... (inline palette + fonts du template)

import { Easing, spring, interpolate, useCurrentFrame, useVideoConfig, random, AbsoluteFill } from "remotion";
import { noise2D } from "@remotion/noise";

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const sp = (f: number, d: number, fps: number, c = { stiffness: 200, damping: 20, mass: 1 }) =>
  spring({ frame: Math.max(0, f - d), fps, config: c });
```

### Si PAS de designTemplate (design par défaut) :
```tsx
import { inter, playfairIt, DARK, LIGHT, ACCENT, WHITE, TX_DARK, SUBTLE, FONT, SPACE, eOut, eOutBack, eAccel, sp } from "../lib/design";
```

### TOUJOURS importer les effects :
```tsx
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
```

### TOUJOURS importer les visuels nécessaires depuis le scénario :
```tsx
// Importe SEULEMENT les composants visuels utilisés dans le JSON
import { ProgressRing, BarChart, LineGraph, StatBadge, IconWarning, IconCheck, IconCross, IconArrowTrend, IconLock, IconHeart, IconTarget, IconFlame, IconClock, IconMoney, IconBrain, IconCalculator, FloatingShape, PulsingOrb, ExpandingRing, StarBurst, AnimatedImage } from "../lib/visuals";
```

### Importer les techniques texte nécessaires :
```tsx
import { CharStagger, TextScramble, SplitReveal, CounterRoll, Typewriter } from "../lib/toolkit";
```

## ⚠ CRITICAL FIXES — Lis AVANT de coder

### Scene transitions — Overlap obligatoire
Les scènes ne font PAS de coupe sèche. Elles se CHEVAUCHENT de 4-6 frames :
- Scene1 END = 36, Scene2 START = 32 → overlap de 4 frames
- L'exit de Scene1 (eP) s'anime PENDANT que l'open de Scene2 commence
- Le START doit être à `END_precedent - 4` minimum

### Icon sizes — 200px par défaut
Les composants Icons de `visuals.tsx` ont un défaut de `size=200`.
Pour le format 1080×1920, les tailles recommandées sont :
- **Icône hero** (centre de la scène) : `size={300}` à `size={400}`
- **Icône secondaire** (coin, accompagnement) : `size={120}` à `size={200}`
- **Icône décorative** (Z1) : `size={60}` à `size={100}`
Passe TOUJOURS un `size` explicite.

### Animations de sortie — exitFrame
Tous les Icons et AnimatedImage acceptent `exitFrame` et `exitDuration` :
```tsx
<IconWarning delay={2} size={200} color={ACCENT} exitFrame={END - 10} exitDuration={8} />
<AnimatedImage src="generated/brain.png" entrance="scale-rotate" exitFrame={END - 8} />
```
Utilise `exitFrame` = `END - 8` (ou END - 10) pour que les visuels sortent AVANT le cut.

### Ghost + Effects avec custom design template
Si tu utilises un design template custom (pas le défaut), passe la font au Ghost :
```tsx
<Ghost t="MOT" f={fl} s="g1" fontFamily={FONT_PRIMARY} c="rgba(255,255,255,0.06)" />
```
Et passe la couleur de fond à EdgeBlur si fond clair :
```tsx
<EdgeBlur intensity={40} color="rgba(240,236,230,0.6)" />
```

### Grain — il est animé par frame
Le `<Grain />` change de seed à chaque frame automatiquement. Pas besoin de passer le frame.

### spring() overshoot — NE PAS clamp
Quand tu veux l'overshoot du spring (bounce naturel), utilise `extrapolateRight: "extend"` ou ne mets pas d'option :
```tsx
// ✅ Overshoot conservé (bounce naturel)
const s = interpolate(p, [0, 1], [0.3, 1]); // pas de clamp = overshoot libre
// ❌ Overshoot tué
const s = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp" });
```
Reserve `extrapolateRight: "clamp"` pour les opacités (0→1) et les progressions draw-on (0→1).
Pour les SCALES et TRANSLATIONS, laisse l'overshoot libre.

## Étape B : Construire chaque scène — FRAMEWORK COMPLET

Chaque scène suit CE pattern (même structure que la référence CashflowErreurV6.tsx, enrichi avec les composants visuels) :

```tsx
const SceneN: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = X; const END = Y;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ════════════════════════════════════════════════════════════════
  // CAMERA (wander + open + exit + shake)
  // ════════════════════════════════════════════════════════════════
  // Wander organique (TOUJOURS — seeds uniques par scène "cNx")
  const wX = noise2D("cNx", fl * 0.012, 0) * 10;
  const wY = noise2D("cNy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("cNr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Open (spring) — selon scénario JSON camera.enter
  const openP = sp(fl, 0, fps, { ...camera.enterConfig });
  // Exit (accélération) — selon scénario JSON camera.exitDirection
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  // Shake (si scénario le demande) — triggerFrame + intensity + decay
  const skD = Math.max(0, 1 - (fl - IMPACT_FRAME) / DECAY);
  const skX = fl >= IMPACT_FRAME ? Math.sin(fl * 4.2) * INTENSITY * skD : 0;
  // Combine TOUT
  const camX = wX + fl * DRIFT + openX + eX + skX;
  // ... camY, camR, camZ, camB

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px"
      }}>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* Z0 — Deep background (parallax 0.15x, blur 4px)       */}
        {/* Ghost text + PulsingOrb / glow radial                  */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`, filter: "blur(4px)" }}>
          <Ghost t="MOT" f={fl} s="gN" fs={400} x={-80} y={200} r={-4} />
          <PulsingOrb x={540} y={800} size={800} color={ACCENT} intensity={0.25} />
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* Z1 — Grid & decorative (parallax 0.3x, blur 1px)      */}
        {/* Grille, lignes, arcs, FloatingShape, StarBurst         */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px)`, filter: "blur(1px)" }}>
          {/* Grid SVG (pattern standard) */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920}
                stroke={gridColor} strokeWidth={0.5} opacity={0.04} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89}
                stroke={gridColor} strokeWidth={0.5} opacity={0.04} />
            ))}
          </svg>
          {/* Decorative lines from scénario */}
          {/* FloatingShape / StarBurst si dans decorativeElements */}
          <FloatingShape shape="triangle" x={200} y={300} size={35}
            color="rgba(255,255,255,0.08)" delay={2} seed="s1t" />
          <FloatingShape shape="diamond" x={850} y={1200} size={28}
            color="rgba(255,255,255,0.06)" delay={5} seed="s1d" />
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* Z2 — Mid: VISUELS PRINCIPAUX (parallax 0.55x, sharp)  */}
        {/* Icônes, data-viz, particles, ExpandingRing             */}
        {/* C'EST ICI QUE VIT LA RICHESSE VISUELLE                 */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)` }}>
          <Dots f={fl} n={15} c={WHITE} sp={0.3} sd="sNd" />

          {/* VISUELS DU SCÉNARIO — place chaque visualElement ici */}
          {/* Exemple: ProgressRing */}
          <div style={{ position: "absolute", left: 540 - 180, top: 780 - 180 }}>
            <ProgressRing percent={90} delay={0} size={360} color={ACCENT}
              showValue={false} />
          </div>

          {/* Exemple: IconWarning */}
          <div style={{ position: "absolute", left: 120, top: 420 }}>
            <IconWarning delay={1} size={65} color={ACCENT} />
          </div>

          {/* Exemple: LineGraph descendant */}
          <div style={{ position: "absolute", left: 750, top: 350 }}>
            <LineGraph points={[0.8, 0.7, 0.5, 0.35, 0.15]} delay={3}
              width={180} height={100} color={ACCENT} />
          </div>

          {/* Exemple: ExpandingRing sur impact */}
          <ExpandingRing x={540} y={780} triggerFrame={8}
            maxRadius={250} color={ACCENT} />
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* Z3 — TEXT (ancré, sharp, PAS de parallax)              */}
        {/* Utilise les composants toolkit pour les text reveals    */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Mappe chaque textBlock du JSON vers son composant */}

          {/* role: setup → fade-slide */}
          <div style={{ position: "absolute", top: 520, width: 1080, textAlign: "center",
            transform: `translateY(${t1y}px)`, opacity: t1op }}>
            <span style={{ fontSize: FONT.md, fontFamily: playfairIt, fontStyle: "italic",
              fontWeight: 400, color: SUBTLE }}>L'erreur que</span>
          </div>

          {/* role: accent → technique du JSON (ex: scale-explode) */}
          {/* TOUJOURS avec ChromaticAberration sur l'entrée */}
          <ChromaticAberration intensity={chromaIntensity}>
            <div style={{ ... }}>
              <span style={{ fontSize: FONT.xxl, fontFamily: inter, fontWeight: 900,
                color: ACCENT, textShadow: accentGlow }}>90%</span>
            </div>
          </ChromaticAberration>

          {/* role: support → technique variée */}
          {/* role: tag → fade discret, petit, uppercase tracking */}
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* Z4 — Foreground bokeh (parallax -0.3x INVERSE, blur)  */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{ position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh f={fl} n={6} c={WHITE} sd="bkN" />
        </div>

      </div>

      {/* Post-process (HORS camera transform) */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};
```

## Étape C : Mapper les composants visuels du JSON

Pour chaque élément dans `visualElements` du JSON :

| Type dans le JSON | Composant à utiliser | Layer typique | Props clés |
|---|---|---|---|
| `ProgressRing` | `<ProgressRing>` de visuals.tsx | Z2 | percent, size, color, showValue |
| `BarChart` | `<BarChart>` de visuals.tsx | Z2 | values[], highlightIndex, color |
| `LineGraph` | `<LineGraph>` de visuals.tsx | Z2 | points[], width, height, color |
| `StatBadge` | `<StatBadge>` de visuals.tsx | Z2 | value, label, color |
| `IconWarning` | `<IconWarning>` de visuals.tsx | Z2 | size, color, delay |
| `IconCheck` | `<IconCheck>` de visuals.tsx | Z2 | size, color, circled |
| `IconCross` | `<IconCross>` de visuals.tsx | Z2 | size, color, circled |
| `IconArrowTrend` | `<IconArrowTrend>` de visuals.tsx | Z2 | direction: "up"/"down" |
| `IconLock` | `<IconLock>` de visuals.tsx | Z2 | unlocking |
| `IconHeart` | `<IconHeart>` de visuals.tsx | Z2 | breathe |
| `IconTarget` | `<IconTarget>` de visuals.tsx | Z2 | size, color |
| `IconFlame` | `<IconFlame>` de visuals.tsx | Z2 | size, color |
| `IconClock` | `<IconClock>` de visuals.tsx | Z2 | speed |
| `IconMoney` | `<IconMoney>` de visuals.tsx | Z2 | symbol: "€"/"$" |
| `IconBrain` | `<IconBrain>` de visuals.tsx | Z2 | size, color |
| `IconCalculator` | `<IconCalculator>` de visuals.tsx | Z2 | size, color |
| `FloatingShape` | `<FloatingShape>` de visuals.tsx | Z1/Z4 | shape, filled |
| `PulsingOrb` | `<PulsingOrb>` de visuals.tsx | Z0 | intensity, speed |
| `ExpandingRing` | `<ExpandingRing>` de visuals.tsx | Z2 | triggerFrame, maxRadius |
| `StarBurst` | `<StarBurst>` de visuals.tsx | Z1 | points, rotate |
| `AnimatedImage` | `<AnimatedImage>` de visuals.tsx | Z2 | src (staticFile path), entrance, width, height |
| `ai-image` | `<AnimatedImage>` de visuals.tsx | Z2 | src = `"generated/{id}.png"`, run `generate-assets` first |
| `custom-svg` | Code SVG manuel | Z2 | Suivre la description du JSON |

### Positionnement des visuels

Chaque `visualElement` du JSON a une `position` { x, y }. Enveloppe-le dans un div positionné :

```tsx
<div style={{ position: "absolute", left: pos.x - size/2, top: pos.y - size/2 }}>
  <ComponentVisuel delay={entrance.delay} {...props} />
</div>
```

### Résolution des couleurs

Quand le JSON dit `"color": "accent"`, résous vers la constante :
- `"accent"` → `ACCENT`
- `"text"` → `WHITE` (ou `TX_DARK` selon le bg)
- `"subtle"` → `SUBTLE`
- `"textDark"` → `TX_DARK`
- `"#hex"` → utilise tel quel

## Étape C-bis : Images AI — AUTOMATIQUE dans le pipeline

La génération d'images fait partie intégrante du pipeline d'animation. Quand le scénario contient des `imageAssets`, tu DOIS les générer AVANT de créer le TSX.

### 1. GÉNÉRER LES IMAGES (obligatoire si imageAssets existe)

```bash
# Exécute AUTOMATIQUEMENT — ne demande PAS au user de le faire
HF_TOKEN=$(cat .env | grep HF_TOKEN | cut -d= -f2) npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json --backend huggingface
```

Si la génération échoue, continue avec le TSX et ajoute un fallback placeholder.

### 2. Types d'images et quand les utiliser

Les images AI ne sont PAS que des icônes. Voici les catégories :

| Catégorie | Exemple | Style de prompt | Entrance recommandé | objectFit |
|-----------|---------|-----------------|---------------------|-----------|
| **3D Icon** | Cerveau glossy, target, lock | "3D rendered [objet], glossy plastic, isolated transparent bg" | `scale-rotate` | `contain` |
| **Flat Illustration** | Personnages, silhouettes, scènes | "Flat vector illustration, minimal geometric style, [sujet]" | `parallax-rise`, `fade-float` | `contain` |
| **Photo moody** | Bureau sombre, ville nocturne, texture | "Dark moody photograph, [sujet], cinematic lighting, shallow DOF" | `ken-burns` | `cover` |
| **Background texture** | Béton, bois, papier, gradient | "Seamless [matière] texture, high resolution, [mood]" | `ken-burns` (lent) | `cover` |
| **Produit / objet** | Livre, téléphone, carte bancaire | "Product photography, [objet], studio lighting, white bg" | `arc-entrance`, `scale-rotate` | `contain` |
| **Scène narrative** | Homme devant un écran, réunion | "Flat vector [scène], [palette du design], clean edges, transparent bg" | `parallax-rise`, `mask-circle` | `contain` |
| **Data / chart 3D** | Graphique 3D, diagramme | "3D rendered [chart type], colorful bars, glossy, transparent bg" | `scale-up`, `slide-up` | `contain` |
| **Ambiance / mood** | Particules, lumière, abstract | "Abstract [mood], particles, soft lighting, dark background" | `fade-float` | `cover` |

### 3. Choisir l'entrance par STYLE d'image

| Entrance | Pour quel type d'image | Effet |
|---|---|---|
| `scale-rotate` | Icônes 3D, produits isolés | Scale + rotation + blur → product landing |
| `scale-up` | Logos, badges, petits éléments | Scale 0→1 avec overshoot |
| `slide-up` | Illustrations, éléments informatifs | Glissement vertical naturel |
| `mask-circle` | Portraits, photos hero rondes | Reveal circulaire cinématique |
| `mask-diamond` | Éléments luxe, graphiques stylisés | Reveal en losange, premium |
| `mask-hexagon` | Tech, data, sci-fi | Reveal hexagonal futuriste |
| `mask-horizontal` | Bannières, panoramas, photos larges | Reveal horizontal symétrique |
| `ken-burns` | **Photos moody, backgrounds, ambiance** | Slow zoom cinématique continu |
| `parallax-rise` | Illustrations de scènes, personnages | Rise + blur → profondeur |
| `fade-float` | Textures, éléments d'ambiance légers | Fade doux + flottement organique |
| `arc-entrance` | Produits, éléments dynamiques | Arc de cercle → dynamisme |
| `glitch-in` | Crypto, tech, edgy content | Glitch frames → apparition |
| `split-doors` | Reveals dramatiques, moments forts | Split vertical comme des portes |

### 4. Props avancées d'AnimatedImage

```tsx
<AnimatedImage
  src="generated/hero-brain.png"   // chemin staticFile
  delay={4}
  width={300} height={300}
  entrance="scale-rotate"
  objectFit="contain"              // "contain" pour icônes, "cover" pour photos
  borderRadius="16px"              // "50%" = cercle
  shadow                           // ombre portée
  tint="rgba(0,0,0,0.3)"          // overlay sombre sur les photos moody
  colorize                         // transition grayscale → color
  kenBurns={{ zoomFrom: 1.0, zoomTo: 1.15, panX: 30, panY: -20 }}  // pour ken-burns
/>
```

### 5. Placement sur les Z-layers

| Layer | Types d'images adaptés | Parallax |
|-------|----------------------|----------|
| **Z0** | Photos moody full-bleed (ken-burns), textures | 0.15x, blur 4px |
| **Z1** | Illustrations d'ambiance, éléments décoratifs | 0.3x, blur 1px |
| **Z2** | **Icônes 3D, illustrations narratives, produits** | 0.55x, sharp |
| **Z4** | Petits éléments bokeh, particules | -0.3x, blur 3px |

### 6. Images dans le design template

Si le scénario référence un `designTemplate`, LIS le fichier `.md` correspondant :
- Il contient des **prompts AI exacts** pour les images de ce style
- Utilise CES prompts dans les `imageAssets` du scénario — ils sont testés et calibrés
- Adapte le sujet dans le prompt mais garde le style (glossy 3D, flat vector, moody photo, etc.)

## Étape D : Mapper les techniques texte du JSON

Pour chaque `textBlock` du JSON, selon `textRevealTechnique` :

| Technique JSON | Composant/Pattern |
|---|---|
| `CharStagger` | `<CharStagger text={...} delay={...} from="bottom" ... />` |
| `TextScramble` | `<TextScramble text={...} delay={...} ... />` |
| `SplitReveal` | `<SplitReveal text={...} delay={...} ... />` |
| `CounterRoll` | `<CounterRoll to={N} delay={...} ... />` |
| `Typewriter` | `<Typewriter text={...} delay={...} ... />` |
| `scale-explode` | Code manuel : scale 4→1 + blur 15→0 + rotation + ChromaticAberration |
| `slide-rotate` | Code manuel : translateX large + rotation + blur → 0 |
| `fade-slide` | Code manuel : spring + translateY(-40→0) + opacity 0→1 |
| `clip-reveal` | Code manuel (clipPath animé) |

## Étape E : Vérification BIBLE compliance + divergence créative

### Compliance technique — chaque scène :

- [ ] **5 Z-layers** avec parallax correct (0.15, 0.3, 0.55, 0, -0.3)
- [ ] **Camera wander** noise2D avec seeds uniques par scène
- [ ] **Camera open + exit** avec spring/easing
- [ ] **Au moins 2 composants visuels** dans Z2 (PAS juste du texte)
- [ ] **Staging** : un seul élément capte l'attention à la fois
- [ ] **Follow-through** : éléments secondaires arrivent 2-4 frames après le principal
- [ ] **Easing** sur CHAQUE interpolate (jamais linéaire)
- [ ] **Post-process** : Grain + Vignette + EdgeBlur au minimum

### Divergence créative — vérifie sur l'ensemble de l'animation :

- [ ] **Aucun text reveal en double** sur toutes les scènes
- [ ] **Aucune entrance d'image identique** entre 2 scènes consécutives
- [ ] **Aucun composant SVG principal identique** entre 2 scènes consécutives
- [ ] **Layouts tous différents** entre les scènes
- [ ] **Camera enter/exit variés** entre les scènes
- [ ] **Les images AI ont des sujets uniques** (pas le même objet 2 fois)

### Si c'est une animation d'une SÉRIE — vérifie contre les animations existantes :

Lis les autres fichiers TSX du même sujet dans `src/videos/` :
- Quels layouts ont été utilisés ? → N'utilise PAS les mêmes
- Quels text reveals ? → N'utilise PAS les mêmes
- Quels composants SVG en hero ? → N'utilise PAS les mêmes
- Quelles entrances d'image ? → N'utilise PAS les mêmes
- Quelles entrées caméra ? → N'utilise PAS les mêmes

Le template donne le STYLE (palette, fonts, type d'images). La COMPOSITION est toujours originale.

## Étape F : Export + Root.tsx

```tsx
export const $ARGUMENTS[1]: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      <Scene1 frame={frame} fps={fps} />
      <Scene2 frame={frame} fps={fps} />
      <Scene3 frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
```

Dans `src/Root.tsx` :
- Ajoute l'import
- Ajoute la `<Composition>` avec la durée du JSON

Crée le dossier : `mkdir -p out/$ARGUMENTS[0]`

## Étape G : Vérification technique

Lance `npx tsc --noEmit` — corrige TOUTE erreur avant de terminer.

## Étape H : Render MP4

Le rendu est la dernière étape — le pipeline produit un MP4 prêt à l'emploi.

### 1. Dossier de sortie

```bash
# Transforme le nom du scénario en kebab-case pour le dossier
mkdir -p out/$ARGUMENTS[0]
```

### 2. Versioning

Compte les `.mp4` existants dans `out/$ARGUMENTS[0]/` → version = count + 1

### 3. Render

```bash
npx remotion render src/index.ts $ARGUMENTS[1] out/$ARGUMENTS[0]/v[N].mp4 --codec=h264 --crf=18
```

### 4. Vérification

Vérifie que le fichier MP4 existe et affiche sa taille.

## TOUJOURS terminer par

```
✓ Animation "$ARGUMENTS[1]" terminée

Fichiers :
  📋 src/scenarios/$ARGUMENTS[0].json (scénario)
  🖼️ public/generated/*.png (images AI)
  🎬 src/videos/$ARGUMENTS[1].tsx (animation)
  📦 Root.tsx mis à jour
  🎥 out/$ARGUMENTS[0]/v[N].mp4 ([taille])

Visuels utilisés :
  Scène 1 : [liste des composants visuels]
  Scène 2 : [liste des composants visuels]
  Scène 3 : [liste des composants visuels]

Techniques texte :
  [liste des textRevealTechniques utilisées]

BIBLE compliance : ✓ (5 Z-layers, camera wander, staging, follow-through, easing)

→ Pour prévisualiser dans Remotion Studio : npm run dev
→ Pour re-rendre après modifications : /motion-render $ARGUMENTS[1]
```
