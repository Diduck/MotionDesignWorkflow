---
name: create-animation
description: "Étape 2/3 — Transformer un scénario JSON en composant TSX animé"
argument-hint: "[nom-scenario] [NomComposant]"
---

# Étape 2/3 — Créer l'animation

Tu transformes `src/scenarios/$ARGUMENTS[0].json` en `src/videos/$ARGUMENTS[1].tsx` et tu l'enregistres dans Root.tsx.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — les principes (OBLIGATOIRE — relis les sections Camera, Z-layers, Cadence)
2. `src/scenarios/$ARGUMENTS[0].json` — le plan de cette vidéo
3. **Si le JSON contient `"designTemplate"`** : lis `src/designs/[designTemplate].md` — le template de direction artistique complet. Ce fichier est ta **source de vérité** pour palette, typo, éléments, effects, caméra et timing.
4. `src/videos/CashflowErreurV6.tsx` — LE FRAMEWORK. Tu ne pars PAS de zéro. Tu COPIES la structure de ce fichier et tu remplaces le contenu.
5. `src/lib/toolkit.tsx` — les composants à importer selon le scénario

## Comment construire — PAS de zéro, DEPUIS le framework

### Étape A : Design — imports ou inline

**Si le scénario a un `designTemplate`** (template `.md`) :
- NE PAS importer depuis `../lib/design` — le template .md remplace le design par défaut
- Déclare les constantes de design **inline en haut du fichier**, en copiant les valeurs exactes du template .md :

```tsx
// ─── DESIGN (from template: [nom-du-template]) ──────────────────────
const DARK = "#...";    // valeurs du template .md
const LIGHT = "#...";
const ACCENT = "#...";
const WHITE = "#ffffff";
const TX_DARK = "#...";
const SUBTLE = "#...";

// Fonts — utilise les Google Fonts spécifiées dans le template
import { loadFont as loadPrimary } from "@remotion/google-fonts/[FontDuTemplate]";
import { loadFont as loadSecondary } from "@remotion/google-fonts/[FontDuTemplate2]";
const { fontFamily: inter } = loadPrimary("normal", { weights: [...], subsets: ["latin"] });
const { fontFamily: playfairIt } = loadSecondary("italic", { weights: [...], subsets: ["latin"] });

// Easings & springs — du template ou par défaut
import { Easing, spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);
const eAccel = Easing.bezier(0.4, 0, 1, 1);
const sp = (f: number, d: number, fps: number, c = { stiffness: 200, damping: 20, mass: 1 }) =>
  spring({ frame: Math.max(0, f - d), fps, config: c });
```

- Les effects (`Grain`, `Vignette`, etc.) restent importés depuis `../lib/effects` — ils sont indépendants du design
- Consulte la section **Effects Stack** du template pour savoir lesquels utiliser et lesquels **exclure**
- Consulte la section **Animation Map** pour les spring presets et timing spécifiques
- Consulte la section **Camera** pour les comportements caméra par scène
- Si le template a des **imageAssets** avec des prompts AI, ajoute un commentaire `// TODO: generate image` avec le prompt pour chaque asset

**Si PAS de designTemplate** (design par défaut) :
```tsx
import { inter, playfairIt, DARK, LIGHT, ACCENT, WHITE, TX_DARK, SUBTLE, FONT, SPACE, eOut, eOutBack, eAccel, sp } from "../lib/design";
```

Dans les deux cas, importe les effects :
```tsx
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
```

### Étape B : Ajoute les imports du toolkit

Selon les `textRevealTechnique` trouvés dans le JSON du scénario, ajoute :
```tsx
import { CharStagger, TextScramble, ... } from "../lib/toolkit";
```

### Étape C : Crée chaque scène EN SUIVANT le pattern de CashflowErreurV6

Chaque scène dans CashflowErreurV6 suit CE pattern exact. Reproduis-le :

```tsx
const SceneN: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const START = X; const END = Y;
  if (frame < START - 1 || frame > END) return null;
  const fl = Math.max(0, frame - START);

  // ── CAMERA (copié de CashflowErreurV6, adapté selon BIBLE) ──
  // Wander organique
  const wX = noise2D("cNx", fl * 0.012, 0) * 10;
  const wY = noise2D("cNy", fl * 0.01, 0.5) * 7;
  const wR = noise2D("cNr", fl * 0.008, 0.2) * 0.35;
  const wZ = 1 + Math.sin(fl * 0.05) * 0.003;
  // Open (spring) — direction selon la BIBLE
  const openP = sp(fl, 0, fps, { stiffness: 50, damping: 20, mass: 1.4 });
  // Exit (accélération)
  const eP = interpolate(frame, [END - 8, END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel });
  // Shake sur impact
  const skD = Math.max(0, 1 - (fl - IMPACT_FRAME) / 10);
  const skX = fl >= IMPACT_FRAME ? Math.sin(fl * 4) * INTENSITY * skD : 0;
  // Combine
  const camX = wX + ... + openX + eX + skX;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -120,
        transform: `translate(${-camX}px, ${-camY}px) rotate(${camR}deg) scale(${camZ})`,
        filter: camB > 0.1 ? `blur(${camB}px)` : undefined,
        transformOrigin: "540px 960px"
      }}>

        {/* Z0 — Deep background */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.15}px, ${camY*0.15}px)`, filter: "blur(4px)" }}>
          <Ghost ... />
          {/* Glow radial */}
        </div>

        {/* Z1 — Grid & decorative */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.3}px, ${camY*0.3}px)`, filter: "blur(1px)" }}>
          {/* Grid SVG, lignes, arcs */}
        </div>

        {/* Z2 — Icons, particles */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*0.55}px, ${camY*0.55}px)` }}>
          <Dots ... />
          {/* Icônes SVG animées */}
        </div>

        {/* Z3 — TEXT (ancré, sharp) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Utilise les composants du toolkit ici */}
          {/* Ex: <CharStagger text="MOT" ... /> */}
          {/* Ex: <TextScramble text="REVEAL" ... /> */}
        </div>

        {/* Z4 — Bokeh foreground */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX*-0.3}px, ${camY*-0.3}px)`, filter: "blur(3px)" }}>
          <Bokeh ... />
        </div>

      </div>

      {/* Post-process (hors camera) */}
      <LightLeak ... />
      <ScanLineFlash ... />
      <EdgeBlur />
      <Grain />
      <Vignette ... />
    </AbsoluteFill>
  );
};
```

### Étape D : Mappe les techniques du scénario

Pour chaque textBlock dans le JSON, selon `textRevealTechnique` :

| Technique JSON | Composant à utiliser | Où dans le Z-layer |
|---|---|---|
| `CharStagger` | `<CharStagger>` du toolkit | Z3 |
| `TextScramble` | `<TextScramble>` du toolkit | Z3 |
| `SplitReveal` | `<SplitReveal>` du toolkit | Z3 |
| `CounterRoll` | `<CounterRoll>` du toolkit | Z3 |
| `Typewriter` | `<Typewriter>` du toolkit | Z3 |
| `slide-rotate` | Code manuel (spring + interpolate), COPIE le pattern de CashflowErreurV6 | Z3 |
| `scale-explode` | Code manuel, COPIE le pattern `t2` de Scene1 dans CashflowErreurV6 | Z3 |
| `clip-reveal` | Code manuel, COPIE le pattern `t1` de Scene1 dans CashflowErreurV6 | Z3 |

Pour les effects de scène :
| Effect JSON | Action |
|---|---|
| `GlitchSlice` | Wrap Z3 text avec `<GlitchSlice intensity={...}>` |
| `PerspectiveTilt` | Wrap le bloc texte avec `<PerspectiveTilt>` |
| `MaskExpand` | Wrap toute la scène avec `<MaskExpand>` |
| `ArcEntrance` | Wrap l'icône/élément avec `<ArcEntrance>` |
| `screenShake` | Ajouté dans le camera system (skX, skY) |
| `chromaticAberration` | Wrap Z3 text avec `<ChromaticAberration>` (de CashflowErreurV6) |
| `expandingRing` | SVG circle animé dans Z2 (COPIE le pattern de CashflowErreurV6 Scene1) |

### Étape E : Applique les principes de la BIBLE

Vérifie que tu respectes :
- [ ] **Anticipation** : le mot accent a un shrink avant le scale-up
- [ ] **Follow-through** : underline/particles arrivent 2-3 frames APRÈS l'impact
- [ ] **Staging** : un seul élément bouge à la fois, jamais 2 textes simultanés
- [ ] **Easing** : chaque interpolate a un easing (jamais linéaire)
- [ ] **Secondary action** : Z0/Z1/Z4 ont du mouvement subtil continu

### Étape F : Export + Enregistrement Root.tsx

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

### Étape G : Vérification

Lance `npx tsc --noEmit` — corrige toute erreur.

## TOUJOURS terminer par

```
Prochaine étape → /render $ARGUMENTS[1]
```
