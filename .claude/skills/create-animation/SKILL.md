---
name: create-animation
description: "Étape 2/3 — Transformer un scénario JSON en composant TSX animé avec des visuels riches"
argument-hint: "[nom-scenario] [NomComposant]"
---

# Étape 2/3 — Créer l'animation

Tu transformes `src/scenarios/$ARGUMENTS[0].json` en `src/videos/$ARGUMENTS[1].tsx` et tu l'enregistres dans Root.tsx.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — les principes + le catalogue d'éléments visuels (OBLIGATOIRE — relis les sections Camera, Z-layers, Cadence, ET la nouvelle section "Éléments visuels")
2. `src/scenarios/$ARGUMENTS[0].json` — le plan de cette vidéo
3. **Si le JSON contient `"designTemplate"`** : lis `src/designs/[designTemplate].md` — la DA complète
4. `src/videos/CashflowErreurV6.tsx` — LE FRAMEWORK. Tu COPIES la structure et tu remplaces le contenu.
5. `src/lib/toolkit.tsx` — les composants texte à importer
6. `src/lib/visuals.tsx` — **NOUVEAU** : les composants visuels (icônes, data-viz, shapes). Lis les exports et comprends chaque composant.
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
import { ProgressRing, BarChart, LineGraph, StatBadge, IconWarning, IconCheck, IconCross, IconArrowTrend, IconLock, IconHeart, IconTarget, IconFlame, IconClock, IconMoney, FloatingShape, PulsingOrb, ExpandingRing, StarBurst } from "../lib/visuals";
```

### Importer les techniques texte nécessaires :
```tsx
import { CharStagger, TextScramble, SplitReveal, CounterRoll, Typewriter } from "../lib/toolkit";
```

## Étape B : Construire chaque scène — FRAMEWORK COMPLET

Chaque scène suit CE pattern exact (copié de CashflowErreurV6, enrichi avec les visuels) :

```tsx
const SceneN: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = X; const END = Y;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ════════════════════════════════════════════════════════════════
  // CAMERA (identique au pattern CashflowErreurV6)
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

## Étape C-bis : Images AI — Générer et utiliser

Si le scénario contient des `imageAssets` ou des `visualElements` de type `ai-image` :

### 1. Générer les images AVANT le rendu

```bash
# Générer avec GPU local (FLUX Schnell, RTX 4070)
npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json

# Ou avec fal.ai (cloud, si pas de GPU)
npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json --backend fal

# Ou avec HuggingFace (fallback)
npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json --backend huggingface
```

### 2. Utiliser dans le composant TSX

```tsx
import { AnimatedImage } from "../lib/visuals";

// Dans Z2 d'une scène :
<div style={{ position: "absolute", left: 300, top: 400 }}>
  <AnimatedImage
    src="generated/hero-brain.png"   // → staticFile("generated/hero-brain.png")
    delay={4}
    width={300}
    height={300}
    entrance="scale-rotate"          // ou: "mask-circle", "arc-entrance", "fade-float"
    borderRadius="16px"              // ou "50%" pour cercle
    shadow
  />
</div>
```

### 3. Entrées disponibles pour AnimatedImage

| Entrance | Effet | Usage |
|---|---|---|
| `scale-rotate` | Scale 0.3→1 + rotation -15→0° + blur | Icône 3D, produit |
| `scale-up` | Scale 0→1 avec overshoot | Logo, badge |
| `slide-up` | Slide Y +80→0 + fade | Photo, illustration |
| `mask-circle` | Reveal circulaire depuis le centre | Portrait, photo hero |
| `mask-horizontal` | Reveal horizontal symétrique | Image panoramique |
| `fade-float` | Fade + léger float organique | Élément d'ambiance |
| `arc-entrance` | Trajectoire en arc de cercle | Élément dynamique |

### 4. Si l'image n'existe pas encore

Ajoute un commentaire TODO dans le code pour que le user sache qu'il faut générer :

```tsx
// TODO: run `npx ts-node scripts/generate-assets.ts src/scenarios/$ARGUMENTS[0].json`
// This will generate public/generated/hero-brain.png from the scenario's imageAssets
```

## Étape D : Mapper les techniques texte du JSON

Pour chaque `textBlock` du JSON, selon `textRevealTechnique` :

| Technique JSON | Composant/Pattern |
|---|---|
| `CharStagger` | `<CharStagger text={...} delay={...} from="bottom" ... />` |
| `TextScramble` | `<TextScramble text={...} delay={...} ... />` |
| `SplitReveal` | `<SplitReveal text={...} delay={...} ... />` |
| `CounterRoll` | `<CounterRoll to={N} delay={...} ... />` |
| `Typewriter` | `<Typewriter text={...} delay={...} ... />` |
| `scale-explode` | Code manuel (copie pattern `t2` de CashflowErreurV6 Scene1) |
| `slide-rotate` | Code manuel (copie pattern `t2` de CashflowErreurV6 Scene2) |
| `fade-slide` | Code manuel (spring + translateY + opacity, pattern `t1` de Scene1) |
| `clip-reveal` | Code manuel (clipPath animé) |

## Étape E : Vérification BIBLE compliance

Avant de sauvegarder, vérifie chaque scène :

- [ ] **5 Z-layers** avec parallax correct (0.15, 0.3, 0.55, 0, -0.3)
- [ ] **Camera wander** noise2D avec seeds uniques par scène
- [ ] **Camera open + exit** avec spring/easing
- [ ] **Au moins 2 composants visuels** dans Z2 (PAS juste du texte)
- [ ] **Staging** : un seul élément capte l'attention à la fois
- [ ] **Follow-through** : éléments secondaires arrivent 2-4 frames après le principal
- [ ] **Easing** sur CHAQUE interpolate (jamais linéaire)
- [ ] **Post-process** : Grain + Vignette + EdgeBlur au minimum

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

## TOUJOURS terminer par

```
✓ Animation "$ARGUMENTS[1]" créée : src/videos/$ARGUMENTS[1].tsx

Visuels utilisés :
  Scène 1 : [liste des composants visuels]
  Scène 2 : [liste des composants visuels]
  Scène 3 : [liste des composants visuels]

Techniques texte :
  [liste des textRevealTechniques utilisées]

BIBLE compliance : ✓ (5 Z-layers, camera wander, staging, follow-through, easing)

Prochaine étape → /render $ARGUMENTS[1]
```
