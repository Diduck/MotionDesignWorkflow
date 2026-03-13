# Brand Editorial Halftone

**Visual type:** `ai-image` — Product photos, editorial cutouts

**Mood:** Editorial magazine sophistication — cream paper, massive condensed type, risograph chromatic aberration, halftone print heritage, and warm narrative authority.

---

## Palette

| Role | Hex | Usage |
|------|-----|-------|
| `DARK` (backgroundDark) | `#0a0a0a` | Dark mood scenes, atmospheric backgrounds |
| `LIGHT` (background) | `#f0ece4` | Primary cream paper background |
| `ACCENT` (accent/banner) | `#1B6B5A` | Banner bars, keyword overlays on photos |
| `WHITE` | `#FFFFFF` | Banner text, bracket frames, flash transitions |
| `TX_DARK` (text) | `#1a1a1a` | All headline and body type |
| `SUBTLE` (ghostText) | `rgba(26,26,26,0.15)` | Ghost text architectural backdrop |

**Additional editorial colors (use alongside the above):**
- `#006B4F` — accent keyword green (lighter variant, overlaid on photos)
- `#2D5A47` — script/italic accent text (dark forest green)
- `#2850A0` — photo border + chromatic blue fringe
- `#D44030` — chromatic aberration red channel offset

---

## Typography

### Primary — Titles: **Barlow Condensed** (Google Fonts)
- Weights: **900** (headlines, keywords), **700** (banners)
- `text-transform: uppercase`, `letter-spacing: -0.02em`
- Size range: `100px–200px` for hero statements, `80px–100px` for keywords, `28px–36px` for banners
- Why: Barlow Condensed at 900 replicates the ultra-compressed grotesque (Impact/Druk family) that defines this template's dominant typographic voice — extreme vertical presence, minimal horizontal footprint, maximum contrast with script accents.

### Secondary — Body / Script: **Playfair Display** (Google Fonts)
- Weight: **400**, style: *italic*
- Color: `#2D5A47` (dark forest green)
- Size range: `40px–60px`
- Why: Playfair Display italic provides the calligraphic elegance that counterbalances the heavy grotesque. Its high-contrast serif strokes and optical refinement signal luxury editorial — exactly the brand duality (strong + refined) this template is built on.

### UI / Chrome — **Roboto Mono** (Google Fonts)
- Weight: **400**, `text-transform: uppercase`, `letter-spacing: 0.1em`
- Color: `#888888`
- Size: `8px–12px`
- Why: Monospace micro-text for header counters, barcode labels, copyright footers. The technical/data aesthetic contrasts the editorial warmth and signals "editorial issue number / archival document".

---

## Elements & Assets

### 1. `halftoneHero` — Product Hero + Halftone Backdrop
**Type:** Real photo (product cutout) + generated pattern

**Product photo — AI image generation prompt:**
> "Overhead studio shot of [your product] on a pure white seamless background. Clean product photography, soft even lighting, no shadows, no props. Shot with 85mm lens equivalent, commercial product photography style, high resolution. Product should be angled at a slight 15-degree rotation for dynamism. White background for easy compositing."

**Halftone backdrop — CSS/SVG approach (create in component):**
```
Radial pattern: dots 4px diameter, 8px spacing
Color: #1B6B5A at 30% opacity
Shape: circular gradient fade — full opacity at center, transparent at 300px radius
Implementation: SVG <pattern> with <circle r="2" fill="#1B6B5A"/>
Apply radial-gradient mask in CSS to create the vignette falloff
Size: ~60% of canvas width, centered behind product
```

### 2. `floatingDecorations` — Corner Parallax Elements
**Type:** AI image generation prompt (×4 variations)

> "Single [coffee bean / seed / small organic object] photographed against pure white background. Studio macro photography, even lighting, centered in frame, slight 3D dimensionality. Clean edges, no background, isolated product object. [Warm brown / amber] tones. Suitable for PNG cutout with transparency."

Render at 4 slightly different sizes (80px, 100px, 120px, 90px). Position cropped at each corner, extending 30–40px beyond the canvas edge.

### 3. `giantType` — Headline Statement Block
**Type:** Handled in create-animation (pure typography, no asset needed)

Font: Barlow Condensed 900, uppercase, `#1a1a1a`, chromatic aberration applied via `ChromaticAberration` effect layer.

### 4. `scriptAccent` — Italic Accent Text
**Type:** Handled in create-animation (pure typography)

Font: Playfair Display italic 400, `#2D5A47`. Used for poetic/emotional lines that float alongside the heavy headlines.

### 5. `bannerReveal` — Teal Horizontal Banner
**Type:** Handled in create-animation (CSS rectangle + text)

Solid `#1B6B5A` rectangle, full-width (`~900px`) at `~50px` height. White Barlow Condensed 700 text inside. Slides in left-to-right via `MaskExpand`.

### 6. `photoInserts` — B&W Photo Stack
**Type:** Real photos — AI image generation prompt

> "Interior of a minimalist modern [cafe / workspace / creative studio]. Candid lifestyle moment, soft natural window light, slightly desaturated, film photography aesthetic. People in soft focus background. Shot on film camera, grain texture, editorial magazine style. Horizontal crop, 3:2 aspect ratio. Muted neutral tones that will read well in black and white."

Apply in component: CSS `filter: grayscale(100%) contrast(1.1)`. Add `2px solid #2850A0` border with `ChromaticAberration` applied to the border element.

Generate 3 variations with different scenes (seated at table, reading, looking out window).

### 7. `leafShadows` — Organic Background Overlay
**Type:** SVG texture (create as overlay)

> "Tropical leaf silhouette shadow on neutral surface. Overhead view of large monstera or palm leaf creating soft shadow pattern. Very low contrast, shadow only, no color, pure shadow shape on white. Clean organic form."

Alternatively, create as SVG path overlay at `#000000` / `10% opacity`. Animate `translateX` from `-100px` to `+1180px` over 240 frames continuously.

### 8. `uiFramework` — Persistent Header/Footer Chrome
**Type:** Handled in create-animation (CSS + typography)

Header: Brand name left-aligned + issue counter (`00005` format) right-aligned. Roboto Mono 400, `#888888`, `10px`.

Footer: Copyright micro-text + barcode SVG element + label text. Same treatment.

Barcode: Rendered as SVG `<rect>` stripes pattern, decorative only, `#1a1a1a`, `40px × 20px`.

Halftone step graphic (bottom-left corner): Staircase of 3–4 filled squares in descending sizes, alternating `#1B6B5A` and `#D44030`.

### 9. `bracketFrame` — Dark Scene Bracket Decoration
**Type:** Handled in create-animation (SVG lines / CSS borders)

Four L-shaped corner brackets drawn using CSS `border` or SVG `<path>`. White `#FFFFFF`, `1.5px` stroke. Animate corner brackets drawing inward from outside edges using `strokeDashoffset` on SVG paths.

---

## Animation Map

| Element | Toolkit Component | Spring Preset | Timing | Notes |
|---------|-----------------|--------------|--------|-------|
| Headline words entering | `CharStagger` | `snappy` | 0.1s stagger between words | Word-by-word build, not char-by-char |
| Banner bar reveal | `MaskExpand` | `snappy` | 0.4s total | Horizontal expand left→right |
| Product hero entrance | `ArcEntrance` | `elastic` | 0.5s | Scale 0.3→1.0 with elastic overshoot |
| Photo stack entering | `StaggerGrid` | `snappy` | 0.15s stagger per photo | Photos slide from right |
| Keyword swap (RELAX/WORK/CONNECT) | `SplitReveal` | `snappy` | 0.3s per swap | Vertical slide up, slight perspective |
| Keyword perspective during swap | `PerspectiveTilt` | `snappy` | 0.3s | 3D tilt on entry/exit of each keyword |
| Giant CTA text zoom | `GlitchSlice` | `slam` | 0.3s — very fast | Scale 0→300%, slices offset randomly |
| Brand logo orbiting | `OrbitMotion` | `gentle` | Continuous, ~3–5s period | Different speeds per logo size |
| Ghost text persistence | `KineticLine` | `gentle` | 0.5s fade to 15% | Previous scene lingers as backdrop |
| Script accent entrance | `SplitReveal` | `wobbly` | 0.4s | Gentle reveal with slight overshoot |
| Counter badge (00005) | `CounterRoll` | `snappy` | 0.3s | Rolls to target number on scene enter |
| Corner decoration rotation | `OrbitMotion` | `gentle` | Continuous, ~8s period | Slow 2°/s rotation |

---

## Effects Stack

### `ChromaticAberration`
- **Parameters:** `redOffset: {x: -2, y: 0}`, `blueOffset: {x: 2, y: 0}`, intensity `~2px`
- **Applied to:** All Barlow Condensed 900 headlines, photo borders, brand logos in logo-float scene
- **Timing:** Always-on for headlines; on photo borders in scenes 3–5

### `Grain`
- **Parameters:** `opacity: 0.04`, `size: 1.5px`, animated noise seed per frame
- **Applied to:** Cream background (`LIGHT` scenes only — scenes 1–6)
- **Timing:** Always-on in light scenes; removed in dark scene (scene 7)

### `Dots`
- **Parameters:** `radius: 2px`, `spacing: 8px`, `color: #1B6B5A`, `opacity: 0.3`
- **Shape:** Radial circular gradient mask (full at center, fade to 0 at 300px)
- **Applied to:** Behind hero product element only (scene 2)
- **Timing:** Fades in with product entrance (elastic, 0.5s)

### `Vignette`
- **Parameters:** `opacity: 0.4`, `spread: 60%`
- **Applied to:** Dark mood scene (scene 7) only
- **Timing:** Always-on in dark scene

### `Bokeh`
- **Parameters:** `count: 12`, `minRadius: 8px`, `maxRadius: 40px`, colors sampled from holiday palette (`#FFAA33`, `#FF4422`, `#33AAFF`, `#FFFFFF`), `opacity: 0.6`
- **Applied to:** Dark mood scene (scene 7) only, behind product
- **Timing:** Bokeh particles drift with slow parallax (1.5× camera layer)

### `Ghost`
- **Parameters:** `opacity: 0.15`, `blur: 0px`
- **Applied to:** Previous scene's headline text, retained as architectural backdrop
- **Timing:** Triggered at scene transition, fades from 100%→15% over 12 frames

### White Flash Transition (custom, not an effect component)
- Full-screen white `<div>` overlay, `opacity: 0→1` over 5 frames, then `1→0` over 7 frames
- Used at scene 1 (intro) and scene 8→loop restart

---

## Camera

### Light Scenes (1–6): Subtle Float + Parallax
```
Base drift: noise2D wander, amplitude 5px, period ~4s
No screen shake
3 parallax layers:
  Layer 0 (bg grain + leaf shadows): 0.5× camera movement
  Layer 1 (main content — type, product, banners): 1.0× (follows camera)
  Layer 2 (foreground decorations — corner beans, bokeh): 1.5× camera movement
```

### Scene 5 (Emotional Closing): Vertical Scroll
```
Camera translates Y: 0 → -200px over scene duration (24 frames/s × 2s = 48 frames)
Parallax still active during scroll
Layer 0: -100px (0.5× scroll)
Layer 1: -200px (1.0× scroll)
Layer 2: -300px (1.5× scroll)
```

### Dark Scene (7): Static with Float
```
Reduced drift amplitude: 3px (more controlled, authoritative)
Same 3-layer parallax
No vertical scroll
```

### Scene 8 (Glitch CTA): Energy Burst
```
Normal float stops completely
Scale of entire frame: spring from 1.0→1.05 with slam preset over 7 frames
Returns to 1.0 with gentle spring
This simulates camera shock on the slam moment
```

---

## Scene Structure

| # | Scene Name | Duration | Frames (24fps) | Layout | Transition In |
|---|-----------|----------|----------------|--------|---------------|
| 1 | Flash Intro | 0.5s | 12f | Fullscreen white blowout | — |
| 2 | Hook Question + Product Hero | 3s | 72f | Center hero + peripheral decorations | White flash fade out → scene reveals |
| 3 | Statement Wall | 2s | 48f | Giant left-type (60% height) + right photo stack | Type slams from bottom (heavy spring) + photos stagger right→left |
| 4 | Keyword Carousel | 6s | 144f | Ghost bg + center photo + keyword overlay | Photo expands elastic, keywords swap every ~48f |
| 5 | Emotional Closing | 2s | 48f | Vertical scroll + script text reveal | Parallax scroll down, script bounces in |
| 6 | Logo Float | 2s | 48f | Scattered logos + script on clean field | Logos fade+orbit in, text typewriter |
| 7 | Dark Mood Shift | 4s | 96f | Dark bg + centered banner + bracket frame | Crossfade light→dark over 12f, brackets draw in |
| 8 | Glitch CTA | 2s | 48f | Fullscreen exploding typography | Slam scale + glitch slices → white flash → loop |
| (loop) | → Scene 2 | — | — | Seamless restart | White flash (same as scene 1) |

**Total runtime: ~21.5s to loop point** (516 frames at 24fps)

### Keyword Carousel Detail (Scene 4, 144 frames):
- Frame 0–12: Photo frame scales up (elastic spring)
- Frame 12–48: Keyword 1 (RELAX) holds, ghost bg settles
- Frame 48–60: SplitReveal swap to Keyword 2 (WORK)
- Frame 60–96: Keyword 2 (WORK) holds
- Frame 96–108: SplitReveal swap to Keyword 3 (CONNECT)
- Frame 108–144: Keyword 3 (CONNECT) holds, scene prepares to exit

---

## Mood & Best For

### Mood Keywords
`editorial` · `premium` · `magazine` · `risograph` · `halftone` · `brand-confident` · `sophisticated` · `warm-minimal` · `typographic-power` · `narrative-hook` · `print-heritage` · `authoritative-warmth`

### Inspiration References
Swiss editorial design · Risograph/letterpress printing · Luxury fashion brand reels (Gucci, Celine social) · Newspaper broadsheet layouts · Magazine spread motion adaptations

### Best For
- Brand storytelling reels (question → revelation → emotion → CTA structure)
- Corporate identity and rebrand case studies
- Product narrative hooks ("You think X sells Y? They don't.")
- Luxury and premium brand social content (food, lifestyle, fashion, tech)
- Editorial motivational content with strong values messaging
- Any content requiring extreme typographic hierarchy balanced with emotional warmth
- Social media autoplay loops (seamless restart designed in)

### Avoid For
- Fast-paced entertainment content (tempo is editorial, not hype)
- Brands with no strong visual identity / no clear product hero
- Content needing bright saturated color palettes (this system is muted and precise)

---

## ⚠ Implementation Notes (from iteration testing)

### Sizing Minimums (CRITICAL)
- **Headlines (Barlow Condensed 900)**: minimum 140px, prefer 160-200px. The statement scene should fill 60-70% of frame HEIGHT with type.
- **Accent words**: minimum 160px with scale-explode 2.2→1 + ChromaticAberration intensity ≥ 1.0
- **Script accent (Playfair italic)**: minimum 48px, positioned directly adjacent to headlines
- **Ghost text**: fs ≥ 300px, opacity ≥ 0.12 — must be READABLE as architectural backdrop
- **Banner text (Barlow 700)**: minimum 32px inside teal bar

### Floating Corner Decorations (MANDATORY)
Each scene MUST include 4 decorative elements at corners (per floatingDecorations spec):
- Position: extending 30-40px beyond canvas edges at each corner
- Z-layer: Z2 (parallax 0.55x) or Z4 (-0.3x)
- Motion: continuous slow rotation 1-3°/s
- Sizes: varied (80px, 100px, 120px, 90px)
- These fill the empty corner space and create the "editorial magazine" density

### EdgeBlur on Cream Background
- Do NOT use standard EdgeBlur on cream (#f0ece4) background — it muddies the premium feel
- Use only `Vignette i={0.3}` on light scenes
- Reserve EdgeBlur for dark scenes (#0a0a0a) only

### Photo Inserts Quality
When the scenario calls for "B&W photo inserts", they MUST have:
- Visible content/texture (not flat grey gradients)
- Multiple tonal values (highlights, midtones, shadows)
- `filter: grayscale(100%) contrast(1.1)` applied
- `2px solid #2850A0` border with ChromaticAberration on the border
- If no AI images available: use rich SVG illustrations with multiple shapes, not flat rectangles

### Short-Form Adaptation (≤8 seconds)
- Minimum 3 scenes for ≤6s video
- Each scene maintains the full 10+ element density
- Keep: flash intro (6-8f) + hook + statement + dark CTA
- Skip: keyword carousel, logo float, emotional scroll (these need ≥3s each)

### ChromaticAberration Intensity (CRITICAL — iter2 fix)
- The ChromaticAberration component at intensity 1.0 is INVISIBLE at render time
- Minimum intensity: **2.5** for accent words, **1.5** for photo borders
- The RGB split should be 3-5px visible at the rendered resolution
- Apply to: all Barlow 900 headlines, photo border elements, brand logos

### Type Bleed / Off-Frame Crop (iter2 fix)
- At least 1 headline per scene should be positioned to CROP at frame edges
- Use `left: -40px` or `fontSize` large enough to overflow right edge
- This creates editorial tension and implies scale beyond the frame
- Scene 2's statement wall especially should fill 70-80% of vertical frame with type

### Leaf Shadow Layers (iter2 fix)
- Single SVG leaf shadow is too flat
- Use 2-3 overlapping shapes: one sharp (opacity 0.08), one blurred (blur 4px, opacity 0.05), one very faint (opacity 0.03)
- Each moves at a different horizontal speed
- Cover at least 40% of the cream background with shadow texture

### Dark Scene Density (iter2 fix)
- Dark scenes (#0a0a0a) must NEVER be >40% pure black
- Add: grain 2x, bokeh 10+, ghost text 0.05 opacity, radial center glow rgba(255,255,255,0.03)
- Bracket frame + banner + UI chrome must all be visible simultaneously
- Radial glow: rgba(255,255,255,0.06) — 0.03 was invisible

### Photo-Type Integration Modes (iter3 fix)
Photos MUST NOT sit in a neat sidebar column separate from type. Choose one of:
- **overlap-collage**: photos overlap headline text by 30%+, at different z-depths. Text bleeds over photo edges.
- **sidebar-interleaved**: photos stacked right BUT with varying sizes, slight rotations (±2°), and overlapping edges. Script text crosses from text zone into photo zone.
- **mask-in-type**: background-clip:text to show imagery through letterforms (advanced, use sparingly)

### Headline Wall Density (iter3 fix)
Statement scenes must create a TYPE WALL:
- Each word on its own line
- lineHeight: 0.85 (tight stacking, words almost touching)
- Vary fontSize per line for staircase rhythm: e.g. 200 / 110 / 180 / 160
- Headlines must cover ≥40% of 1920px height (≥770px)
- NO gap > 20px between lines

### Scatter Micro-Labels (iter3 fix)
Every scene needs 4-6 dispersed micro-labels (Roboto Mono 8-10px):
- Content examples: "VOL.03", "REF: 2026", "SECT.A", "P.12", "36.7°N"
- Scattered across frame, not just in header/footer
- Creates the "printed magazine" editorial DNA

### Halftone Dot Visibility (iter3 fix)
The halftone dot pattern is the SIGNATURE of this template:
- Dot radius: r="3" minimum (was r="2" — invisible)
- Pattern spacing: 10px
- Base opacity: 0.5 (was 0.3 — invisible)
- Radial fade starts at 80% radius (was 60%)
- Cover ≥40% of frame area
