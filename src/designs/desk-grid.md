# Grid Desk Promo — Design Template

**Visual type:** `ai-image` — Props (pen, paper, paperclip), 3D renders

**Mood:** conspiracy-board tactile · editorial craft · typewriter rhythm · mixed-media collage · premium desk · red accent pop

---

## Palette

| Role | Hex | Usage |
|------|-----|-------|
| Background | `#f0ede8` | Grid paper base, all non-dramatic scenes |
| Surface | `#e8e4dc` | Torn note card fill, aged paper props |
| Primary | `#1a1a1a` | Body text, oversized background letterforms |
| Accent | `#d4382c` | Bold keywords, thumbtack, red strings, ribbon wipes |
| Secondary | `#6a8cad` | Brand logo, subdued callouts |
| Dramatic | `#8b1a1a` | Crimson break scene background gradient |
| Muted | `#666666` | Light-weight italic text, captions |

---

## Typography

### Font 1 — Inter (Google Fonts)
**Why:** Geometric sans with extreme weight range (300–900). The weight contrast between `300 italic` body copy and `900` headlines mirrors the tactile contrast of desk props — a fountain pen next to a thumbtack. Works at both 16px body scale and 400px oversized display letterforms without losing legibility.

| Role | Weight | Style | Size range |
|------|--------|-------|------------|
| Heading | 900 | normal | 36–72px |
| Body | 400 | normal | 16–32px |
| Light accent | 300 | italic | 14–18px |
| Display BG letter | 900 | normal | 280–400px, opacity 0.7 |

### Font 2 — Playfair Display (Google Fonts)
**Why:** High-contrast serif with strong italic personality. Used exclusively for emphasis words ("rig", "stand out") inside the typewriter reveals — the shift from Inter to Playfair italic reads like a handwritten annotation in the margin of a typed document, reinforcing the conspiracy-board metaphor.

| Role | Weight | Style | Size range |
|------|--------|-------|------------|
| Script accent | 400 | italic | 28–36px |

**Key technique:** Mid-phrase font-switch — typewriter sequence builds in Inter 400, then accent word switches to Playfair Display italic with `CharStagger` pop-in. Creates reading punch without changing color.

---

## Elements & Assets

### Backgrounds & Surfaces

| ID | Type | Description | Source method |
|----|------|-------------|---------------|
| `grid-bg` | background | White/cream grid paper (`#f0ede8`) with `#d8d5d0` grid lines at ~40px spacing; subtle filled dots (`#b0ada8`) at grid intersections; no border | **Canvas 2D** — draw in `useCurrentFrame()` with `ctx.strokeRect` grid + `ctx.fillRect` dots |
| `crimson-bg` | background | Deep crimson radial gradient `#8b1a1a` → `#4a0808`, used only in dramatic break scene | **CSS radial-gradient** in JSX style prop |

### Cards & Props

| ID | Type | Description | Source method |
|----|------|-------------|---------------|
| `torn-note` | card | ~60% viewport width paper card; torn/deckled edges on all 4 sides; canvas texture fill `#e8e4dc`; 2–5° rotation; red 3D thumbtack centered top; drop shadow `rgba(0,0,0,0.12)` 15px blur 8px offset-y | **Handled in create-animation** |
| `fountain-pen` | prop | Black fountain pen, top-left corner, 45° angle pointing toward center, soft contact shadow | AI gen prompt: *"Top-down flat-lay photo of a black fountain pen on white grid paper, 45 degree angle, studio lighting, no background, PNG with transparent BG, ultra sharp, product photography"* |
| `aged-paper` | prop | Burnt/scorched paper scrap, top-right corner, partially clipped offscreen | AI gen prompt: *"Top-down shot of a torn aged paper scrap with burnt edges on white surface, warm sepia tones, transparent background PNG, flat-lay studio light"* |
| `paperclip` | prop | Silver paperclip, bottom-left, rotated 15°, metallic sheen | AI gen prompt: *"Silver metal paperclip isolated on transparent background, top-down view, sharp studio lighting, PNG"* |
| `tape-strip` | prop | Masking tape strip, bottom-right corner, slightly curled at one end, semi-transparent | AI gen prompt: *"Masking tape strip on transparent background, top-down view, textured surface, PNG, slightly curled edge"* |
| `red-thumbtack` | prop | Red push-pin/thumbtack rendered 3D, centered top of torn note | **Handled in create-animation** |

### Decorations & Overlays

| ID | Type | Description | Source method |
|----|------|-------------|---------------|
| `red-strings` | decoration | 2–3 red ribbon/string lines arcing across frame, ~4px width, slight bezier curve, color `#c43a2e`; endpoints near frame edges | **SVG `<path>` with animated `strokeDashoffset`** drawn via `PathFollower` toolkit |
| `leaf-shadows` | overlay | Organic leaf/branch shadow silhouette overlay at opacity 0.12, slow ambient drift | AI gen prompt: *"Tropical leaf shadow projection on white surface, high contrast black silhouette, transparent PNG, overhead studio strobe light"* |
| `barcode` | detail | Small EAN-style barcode stamp on torn note corner, dark grey, editorial authenticity detail | **SVG barcode** generated as static asset, rendered via `<img>` |

### Typography as Visual Element

| ID | Type | Description | Source method |
|----|------|-------------|---------------|
| `oversized-letter` | bg-typography | Single massive letterform (A–Z) behind content; Inter 900; 280–400px; `#3a3a3a` at 0.7 opacity; bleeds partially offscreen | **Handled in create-animation** |

### Product/Hero Renders

| ID | Type | Description | Source method |
|----|------|-------------|---------------|
| `product-render` | hero-image | 3D product render floating at diagonal angle, realistic lighting, contact shadow on grid | AI gen prompt: *"[PRODUCT] 3D render, floating diagonal at 15 degree tilt, dramatic studio lighting from top-left, contact shadow below, pure white background, ultra-realistic product visualization, PNG"* — replace `[PRODUCT]` per project |

---

## Animation Map

### Per-Element Assignments

| Element | Toolkit component | Spring | Timing | Detail |
|---------|------------------|--------|--------|--------|
| Body text reveals | `Typewriter` | `snappy` | 0.8–1.5s per phrase, word-by-word | Left-aligned, each word triggers at fixed frame interval |
| Bold/red accent keywords | `CharStagger` | `elastic` | 0.3–0.5s, per-character stagger 2f | Scale from 0→110%→100%, small downward stamp offset |
| Playfair italic accent words | `SplitReveal` | `gentle` | 0.4s | Horizontal mask slides left-to-right, no scale |
| Red strings | `PathFollower` | `elastic` | 0.6s | Draws along SVG bezier path from edge, elastic overshoot at endpoint |
| Product 3D renders | `ArcEntrance` | `heavy` | 1.2s | Entry arc from offscreen corner, 15–25° rotation settles to 5° |
| Torn note (on-land wobble) | `PerspectiveTilt` | `wobbly` | 0.5s reactive | Micro-tilt on pin axis when elements land, max ±3° |
| Stone bust fragments | `StaggerGrid` | `gentle` | 0.8s total, 4f stagger between strips | Horizontal strips, each offset ±20px laterally then slide to alignment |
| Oversized bg letterforms | `MaskExpand` | `heavy` | 0.6s | Expanding circular mask from letter center, reveals at 70% opacity |
| Dollar bills / orbiting items | `OrbitMotion` | `snappy` | 1.0s | Diagonal arc path with continuous 360° rotation, heavy motion blur implied by short frame |
| Logo/brand block | `SplitReveal` | `snappy` | 0.4s | Bottom-to-top mask slide |

### Signature Animations

**conspiracy-string-snap**
Red strings arc in from screen edges simultaneously. Each string is a `PathFollower` on a distinct bezier path. Springs: `elastic(300, 8, 0.4)`. They arrive at endpoints within 2f of each other, creating the illusion of snapping taut.

**typewriter-stamp**
Words pop in via `Typewriter` but each word has a +2px downward translate on frame 0 that springs back to 0 — the stamp. Bold/red words additionally use `CharStagger` with scale overshoot 1.1→1.0. Rhythm: one word every 6–8 frames.

**product-tumble-in**
`ArcEntrance` with rotation start at 25° down to final 5° tilt. `heavy` spring (mass 60, damping 14, stiffness 1.5). Shadow scales from 60% opacity as element approaches grid surface.

**fragment-assemble**
`StaggerGrid` slices image into 6–8 horizontal strips. Initial offsets: alternating ±20px on X. Each strip's `translateX` springs to 0 with `gentle` spring, 4f stagger between strips top-to-bottom. Total: 8 strips × 4f stagger = 32f = 1.3s.

---

## Effects Stack

Apply in this layer order (bottom → top):

| # | Effect | Params | Scene scope |
|---|--------|--------|-------------|
| 1 | `Grain` | `intensity: 0.04, size: 1.5` | All scenes — simulates paper grain |
| 2 | `Ghost` | `opacity: 0.08, offset: 3` | Typewriter text only — printing imperfection offset |
| 3 | `LightLeak` | `intensity: 0.06, position: "top-right"` | Grid desk scenes — warm light matching leaf shadow direction |
| 4 | `Vignette` | `intensity: 0.15, radius: 0.85` | Grid scenes — subtle edge darkness |
| 4b | `Vignette` | `intensity: 0.45, radius: 0.65` | Crimson break scene only — heavy cinematic vignette |

**Not used in this template:** ChromaticAberration, ScanLineFlash, Dots, Bokeh, EdgeBlur (would conflict with the clean paper tactile aesthetic).

---

## Camera

**Base:** Top-down orthographic desk view. No perspective skew on bg. Depth is implied through parallax offset ratios between layers, not actual 3D transform.

**Parallax depth layers (3 layers):**
- Z0 `grid-bg` + `leaf-shadows`: moves at 0.3× camera speed
- Z1 `props` + `torn-note` + `red-strings`: moves at 1.0× (reference layer)
- Z2 `product-render` + `oversized-letter`: moves at 1.4× (slight overshoot feel)

### Per-Scene Camera Behavior

| Scene | Movement | Values |
|-------|----------|--------|
| S1 Pinned Note Intro | Slow lateral drift right | `translateX: 0→4px` over 96f, linear |
| S2 Text Reveal | Subtle zoom-in toward note center | `scale: 1.0→1.03` over 96f, `eOut` |
| S3 Ribbon Wipe | Static | No movement — ribbon transition dominates |
| S4 Money/Brand | Parallax shift right | `translateX: 0→6px` over 72f, `eOut` |
| S5 GPU Showcase | Slow drift left + micro scale | `translateX: 0→-5px`, `scale: 1.0→1.02` over 96f |
| S6 Bust Wisdom | Zoom in + soft rack-focus BG blur | `scale: 1.0→1.04`, `blur(bg): 0→2px` over 96f |
| S7 Crimson Break | Very slow dolly right | `translateX: 0→8px` over 96f — parallax between figure and O letterform |

**No screen shake.** The conspiracy-board world is tense but controlled — shake would break the top-down desk illusion.

---

## Scene Structure (24fps)

Total target: 24–30s. Below is the 24fps-adjusted reference structure from the source (original 30fps → 24fps).

| Scene | ID | Frames (24fps) | Duration | Content |
|-------|----|----------------|----------|---------|
| S1 | Pinned Note Intro | f0 – f72 | 3.0s | Grid desk establishes. Props pre-placed. Note settles with `PerspectiveTilt` wobble. No text. |
| S2 | Hunting Text + Eyeball | f72 – f168 | 4.0s | `Typewriter` word-by-word: "Tired of **hunting** for good **After Effects** *project files?*" Red strings snap in at f96. Eyeball product enters at f128 via `ArcEntrance`. |
| S3 | Ribbon Wipe | f168 – f192 | 1.0s | Red strings sweep fullscreen as organic wipe. Note `scale: 1→0` over 12f. Single letter "W" briefly appears. |
| S4 | Money + Brand | f192 – f264 | 3.0s | Dollar bills `OrbitMotion` diagonal tumble. `Typewriter`: "**Expensive**…". REAZFX logo `SplitReveal` bottom-to-top at f240. |
| S5 | GPU Showcase | f264 – f360 | 4.0s | GPU render `ArcEntrance` from top-right corner. Oversized "JU" + "X" reveal via `MaskExpand` at f288. Camera drift left. |
| S6 | Bust Wisdom | f360 – f456 | 4.0s | Stone bust `StaggerGrid` fragment-assemble. `Typewriter`: "Knowing the **rig** / the small detail that makes it *stand out*". B-logo `SplitReveal` at f432. |
| S7 | Crimson Break | f456 – f552 | 4.0s | Hard cut. Crimson gradient bg. Figure fades in. Giant "O" `MaskExpand` from 1.2→1.0 scale, `gentle`. Micro paper-strip flutter. Heavy Vignette. |
| S8 | Loop / Outro | f552 – f720 | 7.0s | Compressed replay or hold on logo. Optional: ribbon-wipe back to S1 for seamless loop. |

**Scene pattern:** `establish-bg → pin-note → typewriter-text → reveal-hero-visual → ribbon-wipe → next-vignette`

**Default transition:** ribbon-wipe — `PathFollower` on 3 strings sweeping screen width in 24f (1.0s at 24fps), staggered 4f apart.

**Alt transition:** scale-exit — current scene `scale: 1→0` in 12f, next `scale: 0→1` in 12f, easing `eAccel` / `eOutBack`.

---

## Mood & Best For

**Mood:** The desk is a thinking surface — somewhere between a detective's evidence board and a designer's flat-lay. The red strings aren't decorative; they're structural metaphors for connection and pursuit. The typewriter pacing forces the viewer to read, not just watch. The crimson break in S7 exists to spike tension in an otherwise warm, crafted world.

**Reference aesthetics:** Crime-board documentary overlays · editorial magazine flat-lays · Behance project presentation decks · vintage stationery product photography

**Best for:**
- Creative tool and template showcase promos
- After Effects / Motion template portfolio reels
- Design agency brand introduction videos
- Product showcases requiring editorial context (tech, luxury goods, stationery)
- Tutorial and course intro sequences
- Portfolio reels emphasizing craft and attention to detail

**Avoid for:** Fast consumer goods, sports/fitness content, anything requiring a dark moody bg in all scenes (grid paper demands light base).
