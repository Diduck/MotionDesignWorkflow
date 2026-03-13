# Golden Hustle Cards — Design Template

**Visual type:** `mixed` — Flat vector silhouettes (AI or SVG) + shapes (SVG)

> Remotion 1080x1920 · 24fps · Vertical video

---

## Mood

**Confident, exclusive, high-value masculine energy.** Gold and black suggest luxury and hustle culture simultaneously. Silhouette figures are aspirational archetypes, not individuals — faceless authority. The liquid blob transition and neon edge-lighting are the two unmistakable signature moves. Pacing is aggressive: 2-3 word bursts that punch, never explain.

**Mood keywords:** `luxury-hustle` · `gold-monochrome` · `neon-edge-silhouette` · `motivational-listicle` · `flat-vector-metaphor` · `liquid-blob-transition` · `masculine-authority` · `bold-subtitle-bursts`

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| `BG_TOP` | `#E8C832` | Background gradient top — bright gold |
| `BG_BOTTOM` | `#1A1500` | Background gradient bottom — near-black olive |
| `NEON_EDGE` | `#FFE44D` | Silhouette rim-light stroke · card glow · spirals |
| `TEXT_PRIMARY` | `#F5D442` | Subtitle text · section keywords |
| `TEXT_SECONDARY` | `#FFFFFF` | Card numbers · section ordinals |
| `TRANSITION_BLOB` | `#4A3D10` | Liquid blob wipe — dark olive/amber |

**Accent (use sparingly):**
- `#D43030` — danger/downtrend only (stock crash line, loss metaphors)
- `#5CAAEF` — contrast only (overflow water, final-scene single element)

**Background rule:** always a vertical `linearGradient(#E8C832 0%, #1A1500 100%)`. Never a flat color.

---

## Typography

### Subtitle — Bebas Neue (Google Fonts)
- **Why:** Ultra-condensed, 100% uppercase, zero visual noise. The all-caps geometry creates a poster-like authority. At 900-weight it reads instantly in 1-2 frames. Condensed shape allows longer words in the lower-third without overflow.
- Weight: `900`
- Size range: `108–162px` (10–15% of 1080px frame width)
- Color: `#F5D442`
- Transform: `uppercase`
- Shadow: `0 2px 18px rgba(0,0,0,0.65)`
- Position: `center-x`, `55–70%` from top
- Letter-spacing: `-0.01em`

### Section Label — Inter (Google Fonts)
- **Why:** Neutral, legible at any weight. Used in two weights simultaneously during blob transitions — light weight (300) for ordinals ("1st", "rd") and bold (700) for the keyword ("Mistake", "Ignoring"). The weight contrast within the same typeface creates hierarchy without switching families.
- Ordinal weight: `300`, size: `81–108px`, color: `#FFFFFF`
- Keyword weight: `700`, size: `81–108px`, color: `#F5D442`
- Card numbers: weight `800`, size `162–216px`, color `#FFFFFF`
- Position: centered, displayed during blob transition overlay

---

## Elements & Assets

> **NOTE:** Elements below describe VISUAL STYLES, not specific objects.
> The SCENARIO decides WHAT the subject is (a thinker, a runner, a clock, etc.).
> The TEMPLATE decides HOW it looks (flat-vector neon-edge silhouette, gold monochrome, etc.).

### Silhouette Character
- **Type:** Illustration (HIGH-DETAIL SVG or AI-generated)
- **Description:** Flat-vector black fill businessman in suit. Faceless (solid black head, flat-top silhouette). Key detail: `~4px` yellow stroke (`#FFE44D`) tracing suit contours — lapels, shoulders, trouser seams, shoe outlines. White collar/tie rendered as negative space cutout.
- **CSS filter:** `drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))` DOUBLE shadow for rim-glow
- **SVG quality requirements:** Minimum 20+ bezier control points for body outline. Include: structured shoulders with visible lapel notches, defined elbow joints, separated fingers or fist shapes, knee articulation, shoe soles with heel. The silhouette should look like a fashion illustration, NOT a bathroom sign pictogram.
- **MANDATORY approach:** Use AI image generation with prompt: "flat vector silhouette of businessman in black suit, [pose description], neon gold edge highlight outline only, pure black body, dark background, fashion illustration style, high detail, transparent background, full body standing" — this is NON-NEGOTIABLE. Hand-coded SVG paths for human figures ALWAYS look like bathroom sign pictograms, regardless of the number of control points. The AI-generated image is then used via `AnimatedImage` with entrance="scale-up" or "parallax-rise".
- **Size:** Character fills 60-80% of frame height (1150-1540px). NEVER smaller than 900px.
- **Asset:** handled in create-animation
- **Z-layer:** 2

### Numbered Card (UI Element)
- **Type:** UI / code-generated rect
- **Description:** `270x270px` square (scaled up from source 120x120px to 1080px frame). Border `6px solid #FFE44D`. Border-radius `18px`. Outer glow: `boxShadow: 0 0 27px 9px rgba(255,228,77,0.4)`. White bold number centered inside.
- **Layout:** 5 cards in zigzag — odd cards `x≈162px` from left, even cards `x≈648px` from right, `~360px` vertical spacing
- **Asset:** handled in create-animation
- **Z-layer:** 3

### Subtitle Text Block
- **Type:** Text (code)
- **Description:** 2–3 word burst, Bebas Neue 900, golden yellow. Replaces previous group with snap — no crossfade, no slide.
- **Position:** OVERLAID on character — text must be at `50-65%` from top (y≈960-1250), NOT at the bottom separated from the visual. In the Pinterest reference, text appears at the character's waist/torso level, creating a unified visual-text composition.
- **Asset:** handled in create-animation
- **Z-layer:** 4

### Metaphor Illustration
- **Type:** Illustration (AI-generated per scenario)
- **Style rule:** Every metaphor object uses the same visual language: flat-vector, black and gold monochrome, neon edge highlight. The OBJECT itself comes from the scenario, not the template.
- **AI generation prompt template:** `flat vector illustration, [OBJECT FROM SCENARIO], black and gold monochrome palette, golden neon edge highlight on outlines, dark olive background, minimalist geometric style, no gradients, bold silhouette, transparent background, luxury feel`
- **Examples of objects (from scenarios, NOT hardcoded):** hourglass for "time", compass for "direction", shield for "protection", scale for "balance", rocket for "growth"
- **Color treatment:** Gold/dark matching background palette. Blue (`#5CAAEF`) only for water/liquid elements.
- **Asset:** AI-generated (adapt prompt subject per scenario)
- **Z-layer:** 2

### Liquid Blob Transition
- **Type:** Full-screen SVG overlay
- **Description:** Morphing organic shape, dark olive `#4A3D10`. Smooth undulating bezier edges (lava-lamp aesthetic). Light yellow feather bleed at edges (secondary lighter blob at `#6B5A1A`, `8px` blur offset). Expand from one edge → cover 100% frame → recede.
- **Texture:** None — pure vector morphing
- **Implementation:** MUST use SVG `<clipPath>` with animated bezier path (NOT `clip-path: circle()`!). Generate 16-24 points around a center, modulate each point's radius with `noise2D(seed, frame * 0.02, pointIndex)` for organic undulation. The blob edge must look like a lava-lamp, never a perfect circle.
- **Feather edge:** Add a second blob layer at +15px radius in `#6B5A1A` with `filter: blur(8px)` underneath the main blob for the characteristic soft feather bleed.
- **Asset:** handled in create-animation (animated SVG clipPath or mask)
- **Z-layer:** 10

### Red Chart Line
- **Type:** SVG path (code)
- **Description:** Jagged zigzag path from upper-left to lower-right, stroke `#D43030`, `6px` width, no fill. Represents downward trend/danger.
- **Asset:** handled in create-animation
- **Z-layer:** 2

### Neon Spiral
- **Type:** SVG path (code)
- **Description:** Loose spiral path, `#FFE44D` stroke `3px`, `drop-shadow(0 0 8px #FFE44D)`. Orbits around a fixed point (character's raised hand).
- **Asset:** handled in create-animation
- **Z-layer:** 3

### Smoke Wisps
- **Type:** SVG / canvas particles
- **Description:** 3–5 thin sinusoidal strands rising from a point. Stroke `rgba(255,255,255,0.4)` fading to `rgba(255,255,255,0)` at top. Width `2px` tapering.
- **Creation method:** Sinusoidal path animation with `useCurrentFrame()` offset per strand. No asset needed.
- **Z-layer:** 3

---

## Animation Map

| Element | Toolkit Component | Spring | Timing |
|---|---|---|---|
| Subtitle word burst (entrance) | `SplitReveal` or `CharStagger` | `snappy` | 6–8 frames · scale `0.8→1.05→1.0` · opacity instant 0→1 |
| Subtitle exit | — | — | 1 frame hard cut, opacity 1→0 |
| Numbered cards stagger-in | `StaggerGrid` | `snappy` | 3-frame delay per card · translateX from `±160px` + scale `0.8→1.0` |
| Card glow pulse (idle) | — (interpolate) | — | `Math.sin(frame/48) * 0.1 + 0.4` opacity on boxShadow · 2s loop |
| Liquid blob wipe | `MaskExpand` | `gentle` | Expand `0→100%` in `12f` · hold `7f` · recede `12f` · total `~31f` |
| Red chart line draw | `PathFollower` | `heavy` | `strokeDashoffset` `100%→0` over `48f` (2s) |
| Neon spiral orbit | `OrbitMotion` | `gentle` | 360° per `48f` · continuous loop |
| Slow camera zoom-in | `PerspectiveTilt` (scale only, no tilt) | `gentle` | Scale `1.0→1.35` over `48–72f` · easeOut |
| Silhouette drill vibration | — (interpolate) | — | `Math.sin(frame * 0.8) * 4` px translateX · subtle |
| Water pour stream | `PathFollower` | `heavy` | Rectangle extends top→bottom · overflow arcs via `ArcEntrance` |
| Hourglass reveal | `MaskExpand` | `gentle` | Scale `0.9→1.0` + opacity `0→0.7` over `24f` |

**Spring reference:**
- `snappy` — text bursts, card entrances. Short duration, decisive.
- `gentle` — blob transitions, orbital loops. Slow, organic.
- `heavy` — path draws, water flow. Weighted, physical.

---

## Effects Stack

Apply in this Z-order over every scene:

### 1. Background Gradient
```
linearGradient(180deg, #E8C832 0%, #1A1500 100%)
```
Covers full 1080x1920 frame. Layer Z0, always.

### 2. Vignette
- Strength: `0.55`
- Radial gradient from transparent center to `rgba(10,8,0,0.75)` at corners
- Focuses eye to center character

### 3. Neon Card Glow (scene-specific)
- `boxShadow: 0 0 27px 9px rgba(255,228,77,0.4)`
- Animate opacity: `interpolate(frame % 48, [0,24,48], [0.3, 0.5, 0.3])` — 2s sine pulse

### 4. Silhouette Rim-Light
- SVG stroke `#FFE44D`, `4px` on character outline layer
- `filter: drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))`
- This is the primary visual signature — never omit

### 5. Depth Blur (parallax scenes only)
- Foreground layer: `scale(2.2)`, `filter: blur(12px)`, `opacity: 0.9`
- Background layer: `scale(1.0)`, no blur, sharp
- Simulates shallow DOF without 3D

### 6. Grain (optional, subtle)
- Opacity: `0.04` — barely perceptible
- Prevents flat-vector look from feeling too digital
- Skip if render time is a concern

---

## Camera — Per Scene

| Scene Type | Movement | Parameters |
|---|---|---|
| **Hook / character hold** | Static centered | No transform. Character fills `60–80%` of frame height. |
| **Mid-scene emphasis** | Slow zoom-in | `scale: interpolate(frame, [0, 60], [1.0, 1.35])` · easeOut · origin: character chest |
| **Shot change to close-up** | Jump cut | Hard cut to `scale(2.1)` at new scene start — no interpolation across cut |
| **Two-character depth** | Depth parallax | FG element `scale(2.5)` + blur · BG element `scale(1.0)` · no camera motion |
| **Cards / listicle intro** | Static full-frame | No transform. Cards use their own stagger motion. |
| **Metaphor / object scene** | Static | Object centered or top/bottom stacked with text. No camera motion. |
| **Blob transition** | None | Transition is full-screen overlay — camera irrelevant |

**Framing rule:** Lower `25%` of frame reserved for subtitle text. Upper `10%` left empty (glow headroom). Characters always horizontally centered or max `15%` offset.

---

## Scene Structure (24fps)

> **NOTE:** The structure below describes SCENE TYPES and PACING PATTERNS.
> The specific content (text, objects, characters) comes from the scenario.

**Pattern:** Hook → Listicle Intro → [Blob → Content Scene] × N items

| Scene Type | Duration | Pattern |
|---|---|---|
| **Hook** (1-3 shots) | 96-144f (4-6s) | Character pose, static → decorative element draws in → slow zoom begins. 2-3 word subtitle bursts. |
| **Listicle intro** | 96-120f (4-5s) | N numbered cards stagger in (3f apart), main title appears, optional metaphor illustration fades in behind. |
| **Blob transition** | 24-36f (1-1.5s) | Organic blob expands (10f) → full cover with section label (8f) → blob recedes (10f). |
| **Character scene** | 96-144f (4-6s) | Silhouette character, full body or close-up. 2-3 word text bursts. Optional jump cut to different framing. |
| **Metaphor scene** | 96-144f (4-6s) | Object illustration (from scenario) centered. Text cycles every 12-24f. Optional secondary element enters. |

**Per-item budget:** ~120–144f for character + ~96–144f for metaphor + ~31f blob transitions.

**Text pacing:** New word group every `12–24f` (0.5–1s). 2–3 words per group. Hard-replace, never crossfade.

---

---

## ⚠ CRITICAL IMPLEMENTATION RULES (from iteration testing)

### 1. AI Images are NON-NEGOTIABLE for human figures
SVG hand-coded silhouettes ALWAYS produce stick-figure / bathroom-sign quality, regardless of the number of control points. The create-animation step MUST generate AI images for ALL human silhouettes using the prompt template in the Silhouette Character section. If AI generation is unavailable, use a LARGE geometric abstract shape instead — never a hand-coded SVG human.

### 2. Visual density — character fills 65-80% of frame height
The main character illustration must occupy 1150-1540px of the 1920px frame. In the Pinterest reference, the thinker fills ~70% of the frame with detailed shading and volume. A small silhouette surrounded by empty space = amateur look.

### 3. Text overlays ON the character, not below
In the reference video, text like "ARE YOU" appears at the character's waist level (y≈50-60% from top), not in a separate lower-third zone. The text and character form ONE unified composition. This creates visual integration instead of a "slide with caption" feeling.

### 4. Camera open resolves in 4-6 frames
The Pinterest reference shows the hook scene fully established from frame 1. Our camera open spring must resolve quickly: `{ stiffness: 120, damping: 18, mass: 0.8 }` with max blur of 4px (not 8px). The viewer must see the character within the first 0.2 seconds.

### 5. Blob transition needs TRUE organic edges
A `clip-path: circle()` or a polygon with ±20% noise still looks circular. The blob needs ±35-50% radius variation per point, with 20+ control points, and visible lava-lamp undulation. The feather edge blob (secondary layer) must be clearly visible.

### 6. Frame 1 must show the hero — NEVER a blank frame
The Pinterest reference shows the character fully visible from frame 1. Hero element must start at opacity ≥0.6 on frame 0, with its own instant entrance independent from camera open blur. A blank/blurry frame 1 means the viewer scrolls past.

### 7. NO text-only scenes in short videos (≤6s)
Every scene must have a visual hero element + text together. Text-only interstitial frames ("The Skill", "Take Action" on plain background) waste precious screen time. If the scenario includes transition text, it must appear overlaid on the NEXT scene's hero visual, not on its own empty scene.

### 8. Geometric SVG must be OVERSIZED to compensate
When using abstract geometric shapes (shield, diamond, scale) instead of AI-generated illustrations, increase size to 500-700px minimum. Add a glow halo (radialGradient behind the shape) to fill visual mass. Simple wireframe shapes need SIZE to feel impactful.

### 9. Blob hold phase must be ultra-short
The blob transition's "hold" phase (100% coverage) must not exceed 2-3 frames. A longer hold creates dead frames (just a dark olive screen with a tiny label). Use expand 45% / hold 10% / recede 45% timing. The section label should appear at coverage > 85%, not only during hold.

### 10. Scene content must be ready BEFORE blob recedes
In scenes 2+, text and hero visual must have delay=0 so they're already established when the blob pulls back to reveal the scene. The blob acts as a curtain — the scene behind it should be fully composed. Only the accent text (2nd line) should have a delayed entrance (8-12f) for staging.

### 11. Gold text needs DARK SCRIM on gold gradient
TX_PRIMARY (#F5D442) text is INVISIBLE in the mid-gradient zone (y=800-1100) even with heavy textShadow. The ONLY reliable fix is a **dark scrim** behind the text block:
```tsx
{/* Text scrim — between Z2 hero and Z3 text */}
<div style={{
  position: "absolute", left: 0, top: 900, width: 1080, height: 500,
  background: "linear-gradient(180deg, transparent 0%, rgba(10,8,0,0.45) 30%, rgba(10,8,0,0.55) 100%)",
  zIndex: 2,
}} />
```
This creates a darkened band that makes gold text pop. Additionally use `textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)"`. The scrim sits between hero visual (Z2) and text (Z3).

### 12. Circular SVGs need 650-800px minimum
Crosshairs, scopes, globes — circular shapes look smaller than rectangular ones at the same pixel size. Use 650-800px diameter minimum (not 500-700). Add outer ring decorations to fill the bounding box.

---

## Best For

- Business advice listicles (5 mistakes, 7 habits, 3 rules, etc.)
- Finance, entrepreneurship, and wealth-building content
- Productivity and self-improvement tip videos
- Professional networking and career advice
- Any numbered-list format where each item needs a visual metaphor
- Content targeting ambitious, professional, or aspirational audiences

**Not ideal for:** Warm/emotional narratives, female-skewing content, brands with playful identities, tutorials requiring detailed demonstration.
