# CS-Iter1 Workflow Improvements

## Findings from comparing CsIter1Sleep vs Pinterest reference (clean-brain-modes.mp4)

### CRITICAL: 5 new rules to add to BIBLE.md

---

### 1. SVG HERO FALLBACKS — Quality for AI-Image templates

When a template is `ai-image` type but we generate WITHOUT API call (offline, test):

- **Anatomically recognizable**: SVG must be identifiable (brain = sulci + lobes + cerebellum)
- **Minimum 30 control points** for organic paths
- **Radial gradient** to simulate 3D volume (light center, dark edges)
- **Ambient occlusion fake**: drop-shadow or gradient overlay
- **Secondary textures**: 3-5 extra paths for detail (veins, fissures)
- **Colorization support**: hero SVG is grey (#8a8a8a), radial accent gradient with mix-blend-mode: screen colorizes it

### 2. GLOW/HIGHLIGHT ON HERO — Blend Mode Mandatory

When a template uses glow on hero:
```
Z2-back: glow radial (opacity 0.7, behind hero)
Z2-mid:  hero SVG/image
Z2-front: glow DUPLICATE (opacity 0.3, mix-blend-mode: screen, ABOVE hero)
```
Without blend layer above hero → glow is just a colored circle behind = zero impact.

### 3. SCENE TRANSITIONS — No Double Display

Scene overlap must manage opacity crossfade:
```tsx
const exitOpacity = interpolate(fl, [END-START-6, END-START], [1, 0], {clamp});
const enterOpacity = interpolate(fl, [0, 6], [0, 1], {clamp});
```

### 4. EFFECT INTENSITY — Adaptive to Template Background

| Effect | Dark template | Light/Clinical template |
|--------|--------------|------------------------|
| Grain | 0.04-0.06 | 0.02-0.03 |
| Vignette | 0.5-0.7 | 0.3-0.4 |
| EdgeBlur | 30-50px | 15-25px |
| LightLeak | 0.3-0.5 | 0.1-0.15 |
| Ghost | 0.04-0.06 | 0.02-0.03 |

### 5. FLOWING CURVES — Organic via noise2D, not sin()

Use noise2D for control points instead of simple sinusoidal functions.

---

## Status: PENDING MERGE into BIBLE.md (blocked by concurrent edit from other discussion)
