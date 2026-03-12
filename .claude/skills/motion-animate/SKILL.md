---
name: motion-animate
description: "Étape 2/2 — Scénario JSON → images AI → composant TSX → render MP4"
argument-hint: "[nom-scenario] [NomComposant]"
---

# Étape 2/2 — Créer l'animation

Tu transformes `src/scenarios/$ARGUMENTS[0].json` en `src/videos/$ARGUMENTS[1].tsx`.

## AVANT TOUT — Lis ces fichiers dans cet ordre

1. `src/lib/BIBLE.md` — principes obligatoires
2. `src/scenarios/$ARGUMENTS[0].json` — le plan
3. **Si `"designTemplate"` dans le JSON** : lis `src/designs/[nom].md`
4. `src/videos/CashflowErreurV6.tsx` — LA RÉFÉRENCE. Lis-le en entier. Ton code doit avoir le même niveau de complexité.
5. `src/lib/visuals.tsx` — composants visuels disponibles
6. `src/lib/effects.tsx` — effets post-process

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
  const wZ = 1 + Math.sin(fl * 0.06) * 0.004;

  // Open — spring d'entrée (OBLIGATOIRE — varier stiffness/damping par scène)
  const openP = sp(fl, 0, fps, { stiffness: 60, damping: 22, mass: 1.3 });
  const openScale = interpolate(openP, [0, 1], [1.6, 1], { extrapolateRight: "clamp" });
  const openX = interpolate(openP, [0, 1], [-150, 0], { extrapolateRight: "clamp", easing: eOut });
  const openY = interpolate(openP, [0, 1], [80, 0], { extrapolateRight: "clamp", easing: eOut });
  const openRot = interpolate(openP, [0, 1], [3, 0], { extrapolateRight: "clamp" });
  const openBlur = interpolate(openP, [0, 0.3, 1], [15, 3, 0], { extrapolateRight: "clamp" });

  // Exit — accélération de sortie (OBLIGATOIRE — varier la direction par scène)
  const eP = interpolate(frame, [END - 8, END], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eAccel,
  });
  const eX = eP * 600;        // TODO: direction (± pour gauche/droite)
  const eY = eP * -400;       // TODO: direction (± pour haut/bas)
  const eS = 1 + eP * 0.3;
  const eRot = eP * 3;        // TODO: direction (±)
  const eB = eP * 25;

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
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.15}px, ${camY * 0.15}px)`,
          filter: "blur(4px)",
        }}>
          <Ghost t="MOT" f={fl} s="g1" fs={400} x={-80} y={200} r={-4} />
          {/* TODO: PulsingOrb ou glow radial */}
        </div>

        {/* Z1 — Grid & décoratif (parallax 0.3x, blur 1px) */}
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
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * 0.55}px, ${camY * 0.55}px)`,
        }}>
          <Dots f={fl} n={18} c={WHITE} sp={0.3} sd="s1d" />
          {/* TODO: composants visuels du scénario (Icons, DataViz, AnimatedImage) */}
        </div>

        {/* Z3 — Texte (PAS de parallax, sharp) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {/* TODO: textes animés avec springs */}
          {/* Le mot accent DOIT avoir ChromaticAberration + textShadow glow */}
        </div>

        {/* Z4 — Foreground bokeh (parallax -0.3x INVERSE, blur 3px) */}
        <div style={{
          position: "absolute", inset: 0,
          transform: `translate(${camX * -0.3}px, ${camY * -0.3}px)`,
          filter: "blur(3px)",
        }}>
          <Bokeh f={fl} n={6} c={WHITE} sd="bk1" />
        </div>

      </div>

      {/* POST-PROCESS — hors du conteneur caméra */}
      <LightLeak progress={llP} color={ACCENT} />
      <ScanLineFlash progress={llP} />
      <EdgeBlur />
      <Grain />
      <Vignette i={0.7} />
    </AbsoluteFill>
  );
};
```

## CE QUI NE DOIT JAMAIS MANQUER (CHECKLIST DURE)

Si UN SEUL de ces éléments manque, le résultat sera médiocre :

### Par scène — les 15 non-négociables

| # | Élément | Code | Manque = |
|---|---------|------|----------|
| 1 | `noise2D` wander XYR | `noise2D("c1x", fl*0.015, 0) * 12` | Caméra morte/fixe |
| 2 | `wZ` micro-breathe | `1 + Math.sin(fl*0.06) * 0.004` | Pas de respiration |
| 3 | Open spring blur→0 | `openBlur [15, 3, 0]` | Entrée plate |
| 4 | Open spring scale | `openScale [1.6, 1]` | Pas de zoom reveal |
| 5 | Open spring translate | `openX [-150, 0]` | Pas de mouvement d'entrée |
| 6 | Exit accelerate+blur | `eP * 600, eB = eP * 25` | Sortie abrupte |
| 7 | `inset: -120` | conteneur camera | Parallax coupé aux bords |
| 8 | Z0 Ghost + glow | `<Ghost>` + radial-gradient | Fond plat |
| 9 | Z1 grille 13×22 | lignes svg opacity 0.04 | Pas de structure |
| 10 | Z2 `<Dots>` | `n={18} sp={0.3}` | Pas de particules |
| 11 | Z4 `<Bokeh>` | `n={6} filter="blur(3px)"` | Pas de foreground |
| 12 | Parallax 5 vitesses | 0.15, 0.3, 0.55, 0, -0.3 | Flat/amateur |
| 13 | `<Grain />` | post-process | Image lisse numérique |
| 14 | `<Vignette>` | post-process | Pas de focus central |
| 15 | `<LightLeak>` + `<ScanLineFlash>` | sur entrée | Pas de punch cinéma |

### Par mot accent — les 4 non-négociables

| # | Élément | Code |
|---|---------|------|
| 1 | `<ChromaticAberration intensity={chroma}>` | Autour du mot accent |
| 2 | `textShadow: "0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30"` | Glow multi-layer |
| 3 | Screen shake decay | `Math.sin(fl*4.2) * 8 * skD` sur camX/camY |
| 4 | Scale-explode ou technique forte | scale 4→1, blur 15→0, rotation |

### Par animation — overlap et transitions

| # | Règle |
|---|-------|
| 1 | Scene1 END et Scene2 START se chevauchent de 4-6 frames |
| 2 | Directions exit/enter VARIÉES entre scènes (right-up, left-down, etc.) |
| 3 | Fonds alternés dark→light→dark |

## COMMENT VARIER LE CAMERA ENTER/EXIT ENTRE SCÈNES

NE PAS utiliser la même direction d'entrée/sortie partout :

```
Scène 1: open de GAUCHE (-150, 80) → exit vers DROITE-HAUT (600, -400)
Scène 2: open de DROITE (500, 350) → exit vers GAUCHE-HAUT (-550, -420)
Scène 3: open du HAUT (50, -250)   → exit en FADE doux (scale 0.9, blur 8)
```

Varier aussi les spring configs :
- Scène 1: `stiffness: 60, damping: 22` (doux)
- Scène 2: `stiffness: 50, damping: 20` (swing large)
- Scène 3: `stiffness: 45, damping: 18` (majestueux lent)

## TEXTE — Mot accent toujours avec glow

```tsx
// Le mot accent a TOUJOURS ce traitement :
const accentP = sp(fl, DELAY, fps, { stiffness: 300, damping: 10, mass: 1.3 });
const accentScale = interpolate(accentP, [0, 1], [4, 1], { extrapolateRight: "clamp" });
const accentOp = interpolate(accentP, [0, 0.08], [0, 1], { extrapolateRight: "clamp" });
const accentBlur = interpolate(accentP, [0, 0.08, 0.3, 1], [15, 8, 0, 0], { extrapolateRight: "clamp" });
const accentChroma = interpolate(accentP, [0, 0.15, 0.5, 1], [1, 0.6, 0, 0], { extrapolateRight: "clamp" });
const colorFlash = interpolate(fl, [DELAY+2, DELAY+5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const accentGlow = colorFlash >= 1 ? `0 0 80px ${ACCENT}60, 0 0 160px ${ACCENT}30, 0 0 240px ${ACCENT}15` : "none";

<ChromaticAberration intensity={accentChroma}>
  <div style={{
    transform: `scale(${accentScale})`,
    opacity: accentOp,
    filter: accentBlur > 0.1 ? `blur(${accentBlur}px)` : undefined,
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
```

## IMAGES AI — AUTOMATIQUE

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
BIBLE compliance : ✓ camera wander ✓ 5 Z-layers ✓ parallax ✓ Ghost ✓ Dots ✓ Bokeh ✓ Grain ✓ Vignette ✓ LightLeak ✓ ChromaticAberration
→ /motion-render $ARGUMENTS[1] pour re-rendre
```
