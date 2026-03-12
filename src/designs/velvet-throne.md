# Velvet Throne — Design Template

**Visual type:** `vector` — SVG throne steps, clock face, arrow charts, all coded

**Mood:** Corporate-premium · Nocturnal · Urgent · Film-noir editorial

A monochromatic purple looping narrative with flat-vector silhouette illustrations, bold sans-serif captions, and aggressive zoom-pan dolly transitions. Premium SaaS / business ad aesthetic with slightly oppressive atmosphere — perfect for problem-agitation storytelling before a solution reveal.

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| `bg` | `#0d0520` | Base background, deepest dark |
| `bgGradientMid` | `#4a1a6b` | Radial gradient center glow |
| `bgGradientLight` | `#6b3fa0` | Mid-gradient warmth |
| `silhouette` | `#0d0d1a` | All figure shapes, desk, props |
| `highlight` | `#b8a0d4` | Lavender edge lines, clock ring, detail accents |
| `accent` | `#5c2d91` | Chair edges, throne platform, lit surfaces |
| `fg` | `#ffffff` | Text, stair treads |
| `secondary` | `#e8e0f0` | Paper stack, subtle prop highlights |

**Discipline:** Strictly monochromatic purple spectrum from near-black to lavender. No warm hues. White is reserved for text and stair treads only. This strictness is what makes the identity feel premium and intentional.

---

## Typography

### Primary — Inter (Google Fonts)
- **Weight:** 700 (Bold)
- **Size:** 45–57px at 1080px width (source analysis at 720w was 30–38px; scale factor ×1.5)
- **Color:** `#ffffff`
- **Letter-spacing:** `-0.5px`
- **Line-height:** `1.15–1.2`
- **Position:** Top quarter of viewport, left-aligned, `~8% left margin` (≈86px)
- **Case:** Sentence case

**Why Inter:** Geometric sans-serif with tight optical metrics at bold weights. The negative letter-spacing tightens the wordmark-like captions against the dark background, creating editorial authority. Matches the visual language of Notion, Linear, and Ramp brand videos.

### Secondary — none
No secondary typeface. Typography is purely utilitarian captions. Adding a display face would dilute the monochromatic restraint.

---

## Elements & Assets

### Illustration Subjects (one per scene)

| Scene | Subject | Asset type |
|---|---|---|
| S1 Throne | Businessman on oversized armchair-throne, legs crossed, arms on armrests | AI-gen prompt below |
| S2 Chaos | Businessman in "The Thinker" pose seated on a fallen broken lightbulb | AI-gen prompt below |
| S3 Grind | Businessman hunched at desk, monitor left, tall paper stack center, coffee mug far left | AI-gen prompt below |

**AI generation prompt (adapt per scene):**

> Flat vector illustration, minimal geometric style, dark monochromatic purple palette. [Subject description]. Figure is a dark silhouette (#0d0d1a) with thin white or lavender (#b8a0d4) edge lines for suit lapels, tie, and collar detail. No face — anonymous universal figure. Purple highlights (#6b3fa0) on 3D surfaces. Clean vector edges, no hand-drawn quality. Center-front ambient lighting with subtle top-down shadow. Background transparent. PNG with transparency.

### Background Symbolic Elements (Z1 layer)

| Scene | Element | Asset type |
|---|---|---|
| S1 Throne | Stepped pedestal — 4 steps, white (#e8e0f0) treads + purple (#5c2d91) risers | handled in create-animation (SVG rect stack) |
| S2 Chaos | Upward zigzag arrow chart, purple (#6b3fa0), sharp angular segments | handled in create-animation (SVG path) |
| S3 Grind | Large analog clock face, lavender (#b8a0d4) ring + tick marks, at ~40% opacity | handled in create-animation (SVG circle + lines) |

### Floor Shadow

All scenes: dark ellipse (`#12082a`) beneath the main subject, `width: 50%`, `height: 6%`, `y: 88%`. Grounding element.
**Asset type:** handled in create-animation (CSS/SVG ellipse).

### Texture

**Film grain overlay (Z5):** Rendered via `Grain` effect component — no external asset needed. See Effects Stack.

---

## Animation Map

### Illustration Enter
- **Toolkit:** none (raw interpolate) — scale-up-fade
- **Spring:** `heavy`
- **Scale:** `0.8 → 1.0`
- **Opacity:** `0 → 1`
- **Duration:** 12 frames
- **Easing:** `eOut`

### Pedestal / Background Element Enter (S1)
- **Toolkit:** none (raw interpolate) — slide-up
- **Translate Y:** `+100px → 0`
- **Opacity:** `0 → 1`
- **Duration:** 14 frames, **delay:** 2 frames
- **Easing:** `eOut`

### Arrow Draw-In (S2)
- **Toolkit:** `PathFollower`
- **clipPath:** `inset(100% 0 0 0) → inset(0 0 0 0)` (reveal from bottom up)
- **Opacity:** `0 → 1`
- **Duration:** 18 frames, **delay:** 6 frames
- **Easing:** `eOut`

### Clock Ambient Rotation (S3)
- **Toolkit:** none (raw interpolate on rotate)
- **Rotation:** `2 deg/s` clockwise, continuous during scene hold
- **Initial enter:** scale-fade `0.8 → 1.0`, opacity `0 → 0.4` over 14 frames

### Caption Enter
- **Toolkit:** `CharStagger` (stagger = 0 for near-simultaneous, or 1–2 frames per char for subtle cascade)
- **Opacity per char:** `0 → 1`
- **Duration:** 8 frames
- **Delay after scene enter:** 4–6 frames
- **Spring:** none

### Caption Exit
- **Toolkit:** none (raw interpolate)
- **Opacity:** `1 → 0`
- **Duration:** 8 frames
- **Easing:** `eAccel`
- **S1 variant:** also scale `1.0 → 1.3` during fade-out for added drama

### Illustration Float (hold phase)
- **Toolkit:** none (`Math.sin` oscillation)
- **Y oscillation:** `±2px`
- **Period:** 48 frames
- **Applied to:** S1 throne figure only; S3 has subtle typing bob

### Signature Transition — Zoom-Pan Dolly
This is the defining animation of Velvet Throne. Applied at every scene exit:

- **Exit:**
  - Scale: `interpolate(f, [exitStart, exitEnd], [1.0, 2.5], Easing.in(Easing.cubic))`
  - TranslateX: `interpolate(f, [exitStart, exitEnd], [0, -400], Easing.in(Easing.cubic))`
  - Duration: **10 frames**
- **Enter (next scene):**
  - Scale: `interpolate(f, [enterStart, enterEnd], [0.8, 1.0], Easing.out(Easing.cubic))`
  - Opacity: `0 → 1` over same 10 frames
- **Toolkit:** `MaskExpand` (clip-based variant) or raw interpolate
- **Spring:** none — pure easing for mechanical precision

---

## Effects Stack

| Effect | Component | Parameters | Z-layer |
|---|---|---|---|
| Vignette | `Vignette` | `intensity: 0.6`, `color: #000000`, `radius: 0.7` | Z4 (top) |
| Film Grain | `Grain` | `intensity: 0.15`, `size: 1.5` | Z5 (above vignette) |

**Not used:** ChromaticAberration, Bokeh, LightLeak, Ghost, Dots, EdgeBlur, ScanLineFlash. The design is deliberately clean — effects serve texture, not spectacle.

---

## Camera

Velvet Throne uses a **virtual dolly-zoom** camera model. There is no noise2D wander or spring open. Camera behavior is binary: static hold or aggressive zoom-pan.

### Hold Phase (all scenes)
- **Type:** Near-static
- **Drift:** Subtle Y-float on main illustration only — `±2px`, period `48 frames`, `Math.sin` oscillation
- **Shake:** None

### Transition Phase (scene exit → scene enter)
- **Type:** Zoom-pan dolly
- **Scale:** `1.0 → 2.5x` (exit), `0.8 → 1.0x` (enter)
- **PanX:** `0 → -400px` (exit direction is always right-to-left)
- **Duration:** 10 frames
- **Easing:** `easeInCubic` (exit) / `easeOut` (enter)

### Per-Scene Camera Notes

| Scene | Hold behavior | Transition note |
|---|---|---|
| S1 Throne | Float Y ±2px on figure | Zoom to 2.5x, pan -400px |
| S2 Chaos | Static — figure is static The Thinker | Zoom to 2.2x, pan -300px (slightly less aggressive) |
| S3 Grind | Subtle bob on desk-worker (typing motion) | Zoom to 2.0x, pan -200px (slightly less aggressive) |

---

## Scene Structure (24fps)

Total cycle: **264 frames** (11.0s). The video loops this cycle; for a 30s output, run 2.5–3 loops.

```
Frame 0–71    (72f / 3.0s)  → S1: Throne — Power/Authority
Frame 62–71   (10f overlap)   → Transition zoom-pan out of S1
Frame 72–167  (96f / 4.0s)  → S2: Chaos — Struggle/Overwhelm
Frame 158–167 (10f overlap)   → Transition zoom-pan out of S2
Frame 168–263 (96f / 4.0s)  → S3: Grind — Time Pressure
Frame 254–263 (10f overlap)   → Transition zoom-pan back to S1 (loop)
```

### Scene Layer Stack (Z-axis, per scene)

```
Z0  Radial gradient background (CSS background: radial-gradient)
Z1  Background symbolic element — clock / arrow / steps — opacity 0.3–0.4
Z2  Floor shadow ellipse
Z3  Main silhouette illustration
Z4  Caption text (bold, top-quarter, left-aligned)
Z5  Vignette overlay
Z6  Grain overlay
```

### S1 — Throne (frames 0–71)
- **Bg gradient:** `radial-gradient(ellipse at 50% 58%, #4a1a6b, #2a0845, #1a0530)`
- **Illustration enter:** scale `0.85 → 1.0`, opacity `0 → 1`, 12f, spring `heavy`
- **Pedestal enter:** translateY `+100 → 0`, opacity `0 → 1`, 14f delay 2f, `eOut`
- **Caption delay:** frame 4
- **Hold:** frames 12–61 (illustration float active)
- **Exit:** frames 62–71, zoom `1.0 → 2.5`, panX `0 → -400`

### S2 — Chaos (frames 72–167)
- **Bg gradient:** `radial-gradient(ellipse at 45% 62%, #3d1566, #1a0a3d, #0d0520)` — darker, navy-leaning
- **Illustration enter:** scale `0.7 → 1.0`, opacity `0 → 1`, 12f, spring `heavy`
- **Arrow draw-in:** PathFollower, clipPath reveal bottom-up, 18f delay 6f
- **Caption delay:** frame 76 (4f after S2 start)
- **Hold:** static figure, no float
- **Exit:** frames 158–167, zoom `1.0 → 2.2`, panX `0 → -300`

### S3 — Grind (frames 168–263)
- **Bg gradient:** `radial-gradient(ellipse at 55% 48%, #4a1a6b, #2a0845, #1a0530)` — returns to S1 warmth
- **Clock enter:** scale `0.8 → 1.0`, opacity `0 → 0.4`, 14f — then continuous clockwise rotation `2deg/s`
- **Desk worker enter:** translateY `+60 → 0`, opacity `0 → 1`, 14f delay 4f
- **Caption delay:** frame 174 (6f after S3 start)
- **Hold:** subtle typing bob on desk-worker
- **Exit:** frames 254–263, zoom `1.0 → 2.0`, panX `0 → -200`

---

## Mood & Best For

**Mood keywords:** corporate-premium · nocturnal · urgent · monochromatic · silhouette · editorial · looping · film-noir

**Emotional arc:** The relentless loop reinforces cyclical chaos — the viewer feels trapped in the grind before a solution is offered. Power (throne) → Struggle (chaos) → Time pressure (grind) → back to power: the loop is psychological.

**Best for:**
- SaaS product teasers (problem-agitation, before solution reveal)
- Business service ads: consulting, fintech, legal, operations, HR platforms
- LinkedIn and Instagram vertical video ads (1080×1920)
- Corporate brand storytelling with minimal text
- Dubai / Gulf market business content (source video's original context)

**Not suited for:**
- Lifestyle, fashion, or consumer product content
- Warm or playful brands
- Content requiring facial recognition or personal connection
- Videos longer than 30s without adding new scenes to the loop

---

## Implementation Notes

- Scale all pixel values from 720w source by **×1.5** for 1080w target (e.g., fontSize 38px → 57px)
- The transition timing overlap (10 frames) means scene exit starts at `sceneDuration - 10` within each scene, not at the hard cut boundary
- `CharStagger` with `stagger: 0` produces a clean simultaneous fade; increase to `stagger: 1` per character for 4–6 char captions to add dynamism without losing readability
- The zoom-pan transition can be wrapped in a reusable `useZoomPanTransition(frame, exitStart, { scaleTo: 2.5, panX: -400 })` hook for DRY implementation across scenes
- All SVG illustrations should be imported as React components or rendered via `<Img>` with pre-generated PNGs on transparent backgrounds
- For the looping structure, use Remotion's `loop()` utility or manually offset `useCurrentFrame()` with modulo on `cycleFrames = 264`
