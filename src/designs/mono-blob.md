# Mono Blob Explainer

**Visual type:** `vector` — Organic blob shapes (SVG), flat silhouettes, dot grids
**Mood:** Clean · Professional · Authoritative · Educational — Swiss editorial minimalism with organic morphic softness. Corporate rigor dissolved into liquid form.

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| `BACKGROUND` | `#f2f2f2` | Full-bleed near-white canvas, every scene |
| `TEXT_PRIMARY` | `#1a1a1a` | Keywords, dashed borders, cursors, blobs |
| `TEXT_SECONDARY` | `#888888` | Connecting words, secondary text weight 300-400 |
| `TEXT_TERTIARY` | `#b0b0b0` | Watermark, light cursor, faded labels |
| `BLOB_FILL` | `#0a0a0a` | Organic blob shapes (pure near-black) |
| `GRID_DOTS` | `#c8c8c8` | Dot-grid texture nodes (3px, 12px spacing) |
| `GRID_LINES` | `#e0e0e0` | Fine orthogonal line-grid overlay |

**Rule:** Strictly monochrome. Zero chromatic color. All contrast through value, weight, and scale only. Blobs use `#0a0a0a` with 15-25px gaussian blur creating natural gray halos.

---

## Typography

### Primary — Outfit (Google Fonts)
- Weights: **300** (light secondary) · **400** (connecting words) · **800** (keywords/emphasis)
- Why: Rounded geometric terminals echo the organic blob shapes while remaining highly legible at aggressive weights. The 800 ExtraBold cuts sharply against the near-white background.

### Secondary — Inter (Google Fonts)
- Weight: **400** only — UI elements, watermark, caption labels
- Why: Neutral and invisible. Used for non-hierarchical text (dashed box content, metadata). Pairs silently with Outfit without competing.

### Scale & Layout
```
keywords  → Outfit 800 · 72-96px · #1a1a1a · scale 1.5-2x relative to secondary
body      → Outfit 300-400 · 36-48px · #888888
ui-text   → Inter 400 · 28-36px · #888888
watermark → Inter 400 · 20px · #b0b0b0
```
- Center-aligned stacked word columns
- Tight `lineHeight: 0.95` — words breathe against each other
- One concept per screen — never stack competing ideas
- Sentence case throughout; keywords capitalized mid-sentence for hierarchy

---

## Elements & Assets

### 1. `organicBlob` — Decorative Layer
- **Description:** 2-4 amorphous shapes, pure `#0a0a0a`, CSS `filter: blur(15-25px)`. Positioned at screen edges and corners, never fully on-screen.
- **Z-layers:** Z0 (behind text, depth illusion) and Z4 (foreground, partial overlap)
- **Asset:** Handled in create-animation — generate SVG path blobs using a random bezier generator or pre-authored 5-7 point closed paths. Each blob needs a unique `d` attribute.
- **⚠ POSITIONING CRITICAL:** Each blob CENTER must be at screen edge/corner, NOT centered on frame. Min 40% off-screen. Max size for Z4 foreground: 350px. A centered 600px blob will obliterate all content behind it even at Z0.
- **⚠ SHAPE QUALITY:** Blobs must be ASYMMETRIC with 6-8 control points at varying distances from center. Use noise2D to modulate EACH control point independently (not uniform scaling). A blob that looks like a blurred circle is NOT organic — it must have distinct lobes and indentations.

### 2. `stackedText` — Primary Content
- **Description:** Center-aligned word stack, Outfit. Keywords extra-bold `#1a1a1a`, secondary light `#888888`. Variable scale per word importance.
- **Z-layer:** Z2
- **Asset:** Text content from scenario JSON.

### 3. `dashedSelectionBox` — Content Container
- **Description:** Rectangle with dashed border: 8px dash, 6px gap, 2px stroke, `#1a1a1a`. Contains text reveal. Small cursor arrow SVG at bottom-right corner.
- **Z-layer:** Z2
- **Asset (cursor):** Handled in create-animation — simple SVG arrow path `M 0 0 L 12 12 L 8 12 L 12 20 L 8 20 L 4 12 L 0 12 Z` scaled to 16px.

### 4. `vectorIllustration` — Concept Visual
- **Description:** Flat monochrome black vector silhouettes. Business figures in suits, faceless, slightly elongated proportions. Objects (desks, clocks, briefcases) in same flat `#0a0a0a` treatment. Subtle gradient shading for depth illusion.
- **Z-layer:** Z2
- **Asset (AI gen prompt):** "Flat vector silhouette illustration of [SUBJECT], pure black #0a0a0a, white background, no faces, minimalist corporate style, slightly elongated proportions, no outlines only filled shapes, subtle internal gradient for depth, SVG-ready, Studio Feixen aesthetic"

### 5. `bezierCurveStroke` — Decorative Structural
- **Description:** Thick 12-15px black curved SVG path spanning full screen width (1080px). Smooth bezier. Used decoratively and as a structural "ground" element (figures sit on it).
- **Z-layer:** Z1
- **Asset:** Handled in create-animation — SVG `<path>` with cubic bezier `M 0 [y] C [cx1] [cy1] [cx2] [cy2] 1080 [y2]`.

### 6. `dotGridCircle` — Background Texture
- **Description:** Circular arrangement of `#c8c8c8` dots, 3px radius, 12px grid spacing, rendered in a ~400px diameter circle clip region. Appears behind text blocks.
- **Z-layer:** Z1 (behind stackedText)
- **Asset:** Handled in create-animation — render programmatically via canvas or SVG `<circle>` elements in a grid, clipped to a circle.

### 7. `fineLineGrid` — Background Texture
- **Description:** Very faint orthogonal SVG grid lines, `#e0e0e0`, covering content area (~600x800px zone). Blueprint/technical aesthetic.
- **Z-layer:** Z0
- **Asset:** Handled in create-animation — SVG `<pattern>` with horizontal and vertical `<line>` elements, 20px grid spacing.

---

## Animation Map

| Signature | Toolkit Component | Spring | Timing (24fps) | Detail |
|---|---|---|---|---|
| **WordCascadeReveal** | `CharStagger` | `snappy` | 3-5f stagger per word | scale 0.3→1.0 + opacity 0→1; keywords get 0.5s pulse to scale 1.15 after reveal |
| **DashedBoxTypeIn** | `MaskExpand` + `Typewriter` | `elastic` | 12f border draw → 16f text type | clockwise border strokeDashoffset 100%→0%, then Typewriter inside; cursor pops in with elastic |
| **BlobOrbitDrift** | `OrbitMotion` | `gentle` | Period 90-135f (sine loop) | translateX/Y ±50px, rotation ±15deg, continuous non-repeating feel via phase offset per blob |
| **CurvePathDraw** | `PathFollower` | `heavy` | 20-24f draw-on | strokeDashoffset path-length→0, easeOut; triggers illustration entry on completion |
| **FigureStaggerEntry** | `StaggerGrid` | `snappy` | 16f per figure, 4f stagger | scale 0→1.0 from center; multi-figure offset by 4f each |
| **KeywordPulse** | `KineticLine` | `wobbly` | 8f pulse after reveal | scale 1.0→1.15→1.0 on fully-revealed keyword; one pulse only |
| **GridFadeIn** | `WaveDistort` (opacity only) | `gentle` | 18f fade | opacity 0→0.10 (dotGrid) or 0→0.05 (lineGrid); fades out 12f on scene exit |
| **ContentExitUp** | direct interpolate | — | 10f | translateY 0→-200px with accelerating curve + opacity 1→0 |

### Spring Configs (Remotion `spring()`)
```ts
snappy  → { mass: 0.5, damping: 18, stiffness: 200 }  // keyword reveals
elastic → { mass: 0.8, damping: 10, stiffness: 180 }  // cursor bounce, box draw
heavy   → { mass: 1.5, damping: 22, stiffness: 160 }  // curve draw-on
gentle  → { mass: 1.2, damping: 28, stiffness: 80  }  // blob drift, figures settle
wobbly  → { mass: 0.6, damping: 8,  stiffness: 150 }  // keyword pulse
```

---

## Effects Stack

| Effect | Source | Params | Intensity |
|---|---|---|---|
| **BlobGaussianBlur** | CSS `filter: blur()` | blur: 15-25px on blob `<svg>` wrapper | 0.8 — primary visual identity |
| **Dots** | `lib/effects.tsx → Dots` | dotColor: `#c8c8c8`, spacing: 12, radius: 3, clipShape: "circle", opacity: 0.15-0.20 | 0.18 — must be VISIBLE in H264 render |
| **FineLineGrid** | Custom SVG pattern | lineColor: `#e0e0e0`, gridSize: 20, opacity: 0.08-0.12 | 0.10 — must be visible, not ghost-level |
| **Grain** | `lib/effects.tsx → Grain` | opacity: 0.03, animated: false | 0.03 — barely present, adds paper feel |
| **Vignette** | `lib/effects.tsx → Vignette` | opacity: 0.15, radius: "70%" | 0.15 — keeps eyes on center content |

**No LightLeak, no ScanLineFlash** — monochrome discipline forbids color-introducing effects.
**ChromaticAberration** — ONLY on individual keyword text elements (targeted, not global). Adds punch to key reveals.
**No global effects wrapping** — effects that tint the whole frame are forbidden.
**Ghost text** — SKIP entirely. On #f2f2f2 background, even 0.02 opacity ghost is readable and distracting. Use dot/line grids for background texture instead.

---

## Camera

**Type:** Static with micro-drift. No true camera animation.

| Scene Type | Camera Behavior |
|---|---|
| Text scenes | Fully static. Blob motion provides all depth sensation. |
| Illustration scenes | Optional 2-3px upward drift over scene duration (interpolate, linear). Simulates a slow upward pan. |
| Transitions | Static. Content exits up via element translateY, not camera. |

**Depth system (no 3D needed):**
- Z0: faint line-grid (background) — sharp but near-invisible
- Z1: dot-grid circles + bezier curve strokes — sharp, moderate opacity
- Z2: text + illustrations + selection boxes — sharp, full opacity
- Z3: (empty — reserved)
- Z4: foreground blobs with heavy gaussian blur — creates natural bokeh depth cue

**No noise2D wander, no screen shake, no spring camera open** — this template is deliberately calm to let the typography carry tension.

**⚠ BIBLE overrides:** Camera wander, open spring, and exit accelerate are BIBLE-mandatory even for this template. But adapt intensity:
- Camera open blur: **MAX 3px** (light background amplifies blur artifacts)
- Camera open scale: 1.05-1.08 (subtle, not dramatic)
- Camera open translateX: max 20px (not 40px — light bg makes displacement very visible)
- Camera wander amplitude: reduce to ±3px X, ±2px Y (half of normal)

---

## Scene Structure (24fps)

Source analysis at 30fps converted to 24fps equivalents.

```
Total target duration: 24-30s = 576-720 frames at 24fps
Pattern: text > text > illustration > text (3:1 ratio)
```

| # | Label | Start f | End f | Duration | Key Elements | Entry Animation |
|---|---|---|---|---|---|---|
| 1 | White Intro | 0 | 12 | 0.5s | watermark only | fade-in watermark 12f |
| 2 | Question Hook | 12 | 72 | 2.5s | stackedText × 6 words + 2 blobs | WordCascadeReveal, BlobOrbitDrift begins |
| 3 | Selection Box Reveal | 72 | 120 | 2.0s | dashedSelectionBox + text + blob | DashedBoxTypeIn (12f draw + 16f type) |
| 4 | Understanding Statement | 120 | 180 | 2.5s | stackedText × 8 words + lineGrid | WordCascadeReveal, GridFadeIn |
| 5 | Presenter Illustration | 180 | 252 | 3.0s | vectorIllustration + blobs + text | FigureStaggerEntry (4f offset × 5 figures) |
| 6 | Engagement Boxes | 252 | 312 | 2.5s | 2× dashedSelectionBox stacked | Box 1 draws left→right, Box 2 draws 10f later |
| 7 | Clock Worker | 312 | 372 | 2.5s | illustration + dotGrid + blobs | clock scales first (snappy 16f), worker fades in 8f later |
| 8 | Transition Wipe | 372 | 396 | 1.0s | large blob sweep | ContentExitUp 10f, blob scales to 80% screen width |
| 9 | Trust Statement | 396 | 480 | 3.5s | stackedText + bezierCurve + dotGrid | CurvePathDraw 24f then WordCascadeReveal |
| 10 | Not Ready Yet | 480 | 552 | 3.0s | stackedText mixed scale + dotGrid | dotGrid expands 18f, words cascade, "YET" at 2× scale with wobbly spring |
| 11 | Handshake Illustration | 552 | 624 | 3.0s | illustration × 2 + bezierCurve | Figures enter from sides (translateX ±200→0), meet at center |
| 12 | Sitting Conversation | 624 | 696 | 3.0s | illustration + bezierCurve + dotGrid + blob | gentle spring settle, text enters from left |

**Transition between scenes:** 12-16 frames overlap. Previous layer exits with `ContentExitUp`. Blobs shift position (new sine phase). Incoming content enters from Y+80px with WordCascadeReveal or FigureStaggerEntry.

**Text hold before exit:** 7-12 frames of completed-state hold before ContentExitUp begins.

### Scene Variety (CRITICAL)

The scene structure above is an EXAMPLE, not a fixed template. Each video MUST vary:
- **Scene order**: mix text/illustration/box scenes in different patterns each time
- **Entry directions**: alternate between top, left, right, scale-in, fade — never repeat consecutively
- **Content vertical position**: if S1 text is at y=700, S2 text at y=1200, S3 at y=500
- **Decorative elements per scene**: rotate between dotGrid, lineGrid, bezierCurve, dashedBox
- **Layout types to mix**: full-bleed text, split (illustration left + text right), centered stack, lower-third text with hero above, text-in-box
- **Never** produce 2 consecutive text-only or 2 consecutive illustration scenes

---

## Mood & Best For

**Mood keywords:** monochrome · minimal · corporate · clean · organic-geometric · educational · authoritative · swiss-style · blob-morph · weight-hierarchy

**Aesthetic reference:** Swiss International Style meets organic morphism. Studio Feixen editorial motion design applied to corporate SaaS explainer format. The blob aesthetic references liquid branding (Stripe, Linear). The dashed selection-box + cursor element nods to Figma/design-tool UI meta-aesthetics.

**Best for:**
- Business concept explainers ("What is X vs Y")
- SaaS onboarding or educational content
- Marketing definition/comparison breakdowns
- LinkedIn and professional social media (organic + algorithmic-safe)
- Corporate training snippets
- Any content where authority + clarity > emotion + color

**Avoid for:** Brand launches requiring color identity, emotional storytelling, entertainment/lifestyle content, anything requiring visual warmth.

**Strengths:**
- Typographic hierarchy through weight and scale alone — no color required
- Blob shapes create memorable organic visual identity in a sea of boxy motion graphics
- Selection-box motif is instantly recognizable to design/tech audiences
- Grid textures add sophisticated depth to otherwise flat compositions
- Strictly monochrome = platform-agnostic, works on any background thumbnail

**Weaknesses to compensate:**
- Blob overlap with text can hurt readability — always check blob Z-layer assignments per scene
- Word-by-word pacing is slow for fast readers — keep keyword count ≤ 8 per screen
- Monochrome limits emotional range — compensate with music track energy and copy urgency
