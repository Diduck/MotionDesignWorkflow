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

### Silhouette Character
- **Type:** Illustration
- **Description:** Flat-vector black fill businessman in suit. Faceless (solid black head, flat-top silhouette). Key detail: `~4px` yellow stroke (`#FFE44D`) tracing suit contours — lapels, shoulders, trouser seams, shoe outlines. White collar/tie rendered as negative space cutout.
- **CSS filter:** `drop-shadow(0 0 12px #FFE44D)` on stroke layer for rim-glow illusion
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
- **Asset:** handled in create-animation
- **Z-layer:** 4

### Metaphor Illustration
- **Type:** Illustration
- **Variants:** hourglass · power drill + wood log · trapezoid glass with overflow arcs
- **AI generation prompt:** `flat vector illustration, [object name], black and gold monochrome palette, golden neon edge highlight on outlines, dark olive background, minimalist geometric style, no gradients, bold silhouette, transparent background, luxury feel, business metaphor`
- **Color treatment:** Gold/dark matching background palette. Blue (`#5CAAEF`) only for water/liquid elements.
- **Asset:** AI-generated (use prompt above per variant)
- **Z-layer:** 2

### Liquid Blob Transition
- **Type:** Full-screen SVG overlay
- **Description:** Morphing organic shape, dark olive `#4A3D10`. Smooth undulating bezier edges (lava-lamp aesthetic). Light yellow feather bleed at edges (secondary lighter blob at `#6B5A1A`, `8px` blur offset). Expand from one edge → cover 100% frame → recede.
- **Texture:** None — pure vector morphing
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

**Pattern:** Hook → Listicle Intro → [Blob → Character Scene → Blob → Metaphor Scene] × N mistakes

```
HOOK (0–144f / 0–6s)
  Shot 1:  0–48f   — Character pose, static. Text: "ARE YOU" snap-in at f6.
  Shot 2:  48–96f  — Same pose. Red chart line draws in. Text: "TO GROW YOUR".
  Shot 3:  96–144f — Slow zoom-in begins. Text: "THESE".

LISTICLE INTRO (144–264f / 6–11s)
  144–264f — 5 numbered cards stagger in (3f apart = 15f total stagger).
             "MISTAKES" title appears at f168.
             Hourglass fades in at f216 behind cards (opacity 0→0.7).

BLOB TRANSITION A (264–295f / 11–12.3s)
  264–271f — Blob expands to cover frame
  271–278f — Full cover (section label visible through blob, white+yellow)
  278–295f — Blob recedes, next scene revealed

CHARACTER SCENE 1 (295–439f / 12.3–18.3s)
  Shot 1:  295–367f — Standing businessman, full body, static. Text: "IT'S LIKE" at f301.
  Shot 2:  367–391f — Jump cut to torso close-up. Text: "AT STRANGERS".
  Shot 3:  391–439f — Group of 3 silhouettes, low angle. Text: "INSTEAD".
  Shot 4:  (optional) Depth parallax: FG+BG split. Text: "BE SPECIFIC".

BLOB TRANSITION B (439–470f / 18.3–19.6s)
  Same timing as Transition A. Section label shows "2nd Mistake".

METAPHOR SCENE 1 (470–614f / 19.6–25.6s)
  470–518f — Drill at top-center, static. Text: "NOBODY CARES" (large, centered).
  518–614f — Wood log cross-section enters bottom. Text cycles:
               f518: "ABOUT THE"
               f558: "YOU'RE NOT"
               f590: "PERFECTLY"

BLOB TRANSITION C (614–645f / 25.6–26.9s)
  Section label: "3rd Mistake / Ignoring" (two-color white + yellow).

METAPHOR SCENE 2 (645–720f / 26.9–30s)
  645–720f — Trapezoid glass outline (neon border). Blue water stream pours in.
             Glass fill rises. At f690 water overflows: two arc paths animate outward.
             Text: "EVER POUR" at f651 → "THAT'S YOUR" at f696.
```

**Per-mistake budget:** `~120–144f` (5–6s) for character scenes + `~96–144f` (4–6s) for metaphor scenes + `~31f` blob transitions.

**Text pacing:** New word group every `12–24f` (0.5–1s at 24fps). 2–3 words per group. Hard-replace, never crossfade.

---

## Best For

- Business advice listicles (5 mistakes, 7 habits, 3 rules, etc.)
- Finance, entrepreneurship, and wealth-building content
- Productivity and self-improvement tip videos
- Professional networking and career advice
- Any numbered-list format where each item needs a visual metaphor
- Content targeting ambitious, professional, or aspirational audiences

**Not ideal for:** Warm/emotional narratives, female-skewing content, brands with playful identities, tutorials requiring detailed demonstration.
