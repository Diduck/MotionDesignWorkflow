# Editorial Shatter

**Visual type:** `ai-image` — Editorial photos (businessmen, profile, megaphone, magnifying glasses)

**Mood:** Assertive · Editorial · Motivational · Sophisticated · Punchy

> Motivational typographic reel using editorial magazine aesthetics: grayscale photos with bold green accent shapes and pink highlighted text on a vignetted warm-gray background. Features word-by-word text reveals, shape-as-metaphor design, and a signature glass-shatter explosion as the narrative climax. Built for looping short-form content.

---

## Palette

| Role | Hex | Usage |
|------|-----|-------|
| Background center | `#eae7e2` | Radial gradient center, warm off-white |
| Background edge | `#b0ada8` | Radial gradient edge, vignette anchor |
| Primary | `#1a1a1a` | Headlines, first-letter drop-caps, outlines |
| Accent | `#1B8C4E` | All geometric shapes: band, triangle, circle, diagonal beam |
| Highlight | `#F2A0B7` | Text on or adjacent to green surfaces exclusively |
| White | `#ffffff` | Key words inside circle (e.g. "end", "Matter"), body on green |
| Subtle | `#888888` | Secondary text ("will", grayscale mid-tones) |
| Yellow | `#D4C94A` | Sound-wave accent lines on megaphone only |

**Principle:** All photography is monochrome. Color comes exclusively from graphic shapes and highlighted text. Two accent colors max — green for shapes, pink for text on green.

---

## Typography

### Font 1 — Inter (Google Fonts)
- **Why:** Geometric sans-serif with extreme weight range (300–900). Tight letter-spacing (-1px to -2px) at heavy weights creates the magazine-editorial density. Variable font: load weights 400, 700, 900.
- **Headline:** weight 900, sizes 42 / 52 / 64 / 72px (1080px-scaled values below)
- **Sub-headline:** weight 700, sizes 36–44px
- **Secondary:** weight 400, size 42px, color `#555555`
- **Letter-spacing:** `-2px` at size 72+, `-1px` at size 42–64
- **Special treatment:** First letter of key words (`B`ut, `T`he) renders in `#1a1a1a`; remaining letters render in `#F2A0B7` — drop-cap editorial feel, implemented per-character in CharStagger.

### Font 2 — Playfair Display (Google Fonts, italic)
- **Why:** Classical serif with high contrast strokes. Used as decorative editorial body filler and attribution signature — creates the print-magazine authenticity without competing with Inter headlines. Load weight 400 italic.
- **Body filler:** size 18–20px (scaled), color `#555555` on light bg / `#ffffff` on green, lineHeight 1.4 — not meant to be fully read, purely decorative layout texture.
- **Attribution:** size 48px italic, color `#555555`, mimics handwritten script signature.

---

## Elements & Assets

### Icons / Decorative
- **Pendulum lines:** Two thin vertical SVG lines (1px stroke, `#333333`) with small filled circles at bottom. Positioned at ~15% and ~85% from left edge, hanging from top. → *Handled in create-animation*
- **Registration mark dots:** Small filled circles (~12px diameter, `#333333`) at top-left and top-right corners with thin vertical descender lines. Editorial layout marks. → *Handled in create-animation*
- **Underline swoosh:** Calligraphic SVG path beneath the word "results". Stroke `#1a1a1a`, strokeWidth 2, animated via PathFollower. → *Handled in create-animation*
- **Crack lines:** SVG radial fracture pattern (white, strokeWidth 1.5) overlaid on green circle before shatter. Radiates from center in 8–12 directions. → *Handled in create-animation*

### Photos (AI Generation Prompts)
- **Businessmen group:** `Editorial fashion photography, three businessmen in black suits and white shirts standing side by side, center man laughing, flanking men with glasses looking serious, plain white studio background, high contrast, shot from waist up, ultra sharp, monochrome, --ar 3:2 --style raw`
- **Man profile:** `Grayscale editorial portrait of a businessman in dark suit and tie, strict profile view facing right, clean cutout white background, magazine-quality, dramatic side lighting, cropped at chest, ultra sharp monochrome --ar 2:3`
- **Magnifying glasses:** `Product photography of vintage magnifying glasses with polished metal frames, transparent glass lens with subtle reflections, plain white background, 3 glasses at different angles, ultra sharp, realistic material --ar 16:9`
- **Megaphone:** `Halftone dot-print illustration of a megaphone pointing left, vintage newspaper print style with visible dot raster texture, black and white, high contrast, isolated on white, bold graphic --ar 4:3`

*Post-process all photos with `filter: grayscale(100%) contrast(1.1)` in CSS.*

### Textures
- **Film grain:** Generated at runtime via `Grain` effect component — opacity 0.04, monochromatic, applied as top-most layer across all scenes.
- **Halftone on megaphone:** CSS `filter: contrast(1.5) brightness(1.2)` + SVG `feTurbulence` + dot pattern overlay simulating print dots. Alternatively apply Dots effect component at low opacity.
- **Radial gradient background:** Pure CSS `radial-gradient(ellipse at 50% 40%, #eae7e2 0%, #b0ada8 100%)` — re-used across all 5 scenes with slight center/edge variation per scene.

---

## Animation Map

### Text Animations

| Element | Toolkit | Spring | Duration | Delay | From → To |
|---------|---------|--------|----------|-------|-----------|
| "The way" headline | `CharStagger` | `snappy` | 8f | 0f | `opacity:0, y:-40` → `opacity:1, y:0`, stagger 2f/char |
| "people" | `SplitReveal` | — | 10f | 4f | `opacity:0, scale:0.8` → `opacity:1, scale:1`, eOut |
| "Look" labels (×3) | `CharStagger` | `elastic` | 6f | stagger 3f each | `opacity:0, scale:0.3` → `opacity:1, scale:1` |
| "Says" (pink) | `SplitReveal` | `snappy` | 8f | 6f | `opacity:0, x:-30` → `opacity:1, x:0` |
| "more / than" | `CharStagger` | — | 6f | 8f | `opacity:0, y:20` → `opacity:1, y:0`, eOut, stagger 2f |
| "ATTENTION" | `SplitReveal` | — | 8f | 0f | `clipPath: inset(0 100% 0 0)` → `inset(0 0 0 0)`, eOut |
| "But / in the / end" cascade | `CharStagger` + `SplitReveal` | `snappy` | 6f each | 4f / 8f / 12f | `opacity:0, y:15` → `opacity:1, y:0` |
| Word cascade on circle | `CharStagger` | — | 6f | 5f stagger/word | `opacity:0, y:20` → `opacity:1, y:0`, eOut |
| "Only your" | `Typewriter` | — | 6f | 0f / 4f | `opacity:0` → `opacity:1`, eOut |
| "results" | `SplitReveal` | `snappy` | 8f | 8f | `opacity:0, scale:0.9` → `opacity:1, scale:1` |
| "will" | `Typewriter` | — | 6f | 12f | `opacity:0` → `opacity:1`, eOut |
| Attribution "-By M.S" | `PathFollower` | — | 10f | 16f | `opacity:0, pathLength:0` → `opacity:1, pathLength:1`, eOut |

### Shape Animations

| Element | Toolkit | Spring | Duration | Notes |
|---------|---------|--------|----------|-------|
| Green horizontal band | `MaskExpand` | — | 6f | `scaleX: 0→1`, origin left, eOut |
| Green speech triangle | `MaskExpand` | — | 10f | `scaleX: 0→1`, origin `left center`, eOut |
| Green diagonal beam | `MaskExpand` | — | 8f | `scale: 0→1`, origin `bottom right`, diagonal, eOut |
| Green circle entrance | scale spring | `elastic` | 10f | `scale: 0→1` from center |
| Underline swoosh | `PathFollower` | — | 8f | `pathLength: 0→1`, delay 10f, eOut |

### Image / Prop Animations

| Element | Toolkit | Spring | Duration | Notes |
|---------|---------|--------|----------|-------|
| Businessmen group | `StaggerGrid` | `heavy` | 12f | `opacity:0, y:80, scale:0.9` → full, stagger 4f each |
| Businessmen during | subtle drift | — | continuous | ±2px horizontal oscillation via noise2D |
| Man profile | slide-in | `snappy` | 8f | `x:-200, opacity:0` → `x:0, opacity:1` |
| Megaphone | `ArcEntrance` | `elastic` | 10f | `x:200, y:200, rotation:30, scale:0.5` → `x:0, y:0, rotation:0, scale:1` |
| Magnifying glasses entrance | `OrbitMotion` | `gentle` | 12f | `opacity:0, scale:0.6` → `opacity:1, scale:1` |
| Magnifying glasses continuous | `OrbitMotion` | — | continuous | 0.5deg/frame slow orbit, ~10px radius |
| Pendulum lines | `PathFollower` | — | 15f | `y:-100` → `y:0`, eOutBack |

### Signature Animation — Glass Shatter

**Trigger:** frame 130 of S4 (within the scene)

| Phase | Toolkit | Duration | Description |
|-------|---------|----------|-------------|
| 1. Crack | `GlitchSlice` | 3f | White SVG fracture lines radiate from circle center outward in 8–12 directions, strokeDashoffset animated 100%→0% |
| 2. Explode | `GlitchSlice` | 8f | ~50 irregular polygon fragments separate with physics: `maxVelocity: 800`, `rotation: random(-360,360)deg`, `gravity: 200` downward bias, each fragment has unique trajectory |
| 3. Clear | `GlitchSlice` | 3f | Fragments continue off-frame, opacity fades 1→0, clean background emerges |

**Total shatter duration:** 14 frames

---

## Effects Stack

Applied as layered components, bottom to top:

| Layer | Effect | Parameters | Scenes |
|-------|--------|------------|--------|
| 1 (base) | Background radial gradient | `center:#eae7e2, edge:#b0ada8` | All |
| 2 | `Vignette` | `opacity:0.25, radius:65%, falloff:'smooth'` | All |
| 3 | `Grain` | `opacity:0.04, animated:true, monochrome:true` | All |
| 4 | Grayscale CSS filter | `filter:grayscale(100%) contrast(1.1)` | On photo elements only |
| 5 | Drop shadow on circle | `0 8px 30px rgba(0,0,0,0.3)` | S4 only |
| 6 | `ChromaticAberration` | `shift:1.5px, opacity:0.3` | S4 crack + explode phases only (adds impact feel) |
| 7 | `ScanLineFlash` | `duration:2f, opacity:0.15` | Hard cut transitions (S1→S2, S2→S3, S3→S4) |
| 8 (top) | Halftone dots overlay | `Dots` effect, `size:3px, opacity:0.12, color:#1a1a1a` | S3 megaphone scene only |

---

## Camera (Per Scene)

This design uses a **static camera** with depth created through parallax layers and shadow. No continuous movement — motion comes from elements.

| Scene | Camera | Notes |
|-------|--------|-------|
| S1 | Static | Z-layers: gradient BG (Z0) → green band (Z1) → businessmen (Z2) → text (Z3) → pendulum (Z4). Business-men subtle 2px horizontal drift creates parallax feel. |
| S2 | Static | Man profile left (Z1), green triangle (Z2), pink text inside triangle (Z3). Flat editorial layout. |
| S3 | Static | Diagonal beam (Z1), megaphone (Z2), "ATTENTION" text overlay (Z3). Dense layering at Z2–Z3. |
| S4 | Static + micro-shake | Circle (Z1), text on circle (Z2), magnifying glasses (Z3 foreground). At shatter trigger: 2px screen-shake via noise2D for 3f to punctuate impact. |
| S5 | Static | Clean minimal layout. Text only (Z2), no BG elements. Widest breathing room. |

---

## Scene Structure (24fps, 1080x1920)

> Source was 30fps. All frame counts below are recalculated to 24fps. Full cycle: ~115 frames (~4.8s).

```
┌─────────────────────────────────────────────────────────────────┐
│ SCENE 1 — "The way people Look at you"                         │
│ Frames: 0 → 28  (28f · ~1.17s)                                │
│                                                                 │
│ f0:  Green band MaskExpand starts (6f)                         │
│ f0:  "The way" CharStagger (8f, snappy)                        │
│ f4:  "people" SplitReveal (10f)                                │
│ f8:  Businessmen StaggerGrid (12f, heavy)                      │
│ f10: "Look ×3" CharStagger (6f, elastic, stagger 3f)          │
│ f15: Pendulum lines PathFollower (15f, eOutBack)               │
│ f26: ScanLineFlash (2f) → hard cut to S2                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SCENE 2 — "Says more than just"                                │
│ Frames: 28 → 52  (24f · ~1.0s)                                │
│                                                                 │
│ f0:  Man profile slide-in (8f, snappy)                        │
│ f0:  Green triangle MaskExpand (10f, eOut)                    │
│ f6:  "Says" SplitReveal (8f, snappy)                          │
│ f8:  "more / than" CharStagger (6f, stagger 2f)               │
│ f10: "just" CharStagger (6f)                                   │
│ f22: ScanLineFlash (2f) → hard cut to S3                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SCENE 3 — "ATTENTION" (megaphone)                              │
│ Frames: 52 → 64  (12f · ~0.5s)                                │
│                                                                 │
│ f0:  Green diagonal beam MaskExpand (8f, eOut)                │
│ f0:  Megaphone ArcEntrance (10f, elastic)                     │
│ f0:  "ATTENTION" SplitReveal clip-path (8f, eOut)             │
│ f10: ScanLineFlash (2f) → hard cut to S4                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SCENE 4 — "But in the end · The looks won't Matter" + SHATTER  │
│ Frames: 64 → 112  (48f · ~2.0s)                               │
│                                                                 │
│ f0:  Green circle scale-spring (10f, elastic)                  │
│ f4:  "But" SplitReveal (6f, snappy)                           │
│ f8:  "in the" CharStagger (6f, eOut)                          │
│ f12: "end" SplitReveal (6f, snappy)                           │
│ f0:  Magnifying glasses OrbitMotion entrance (12f, gentle)     │
│ f0:  Magnifying glasses continuous orbit (0.5deg/frame)        │
│ f20: "The / looks / won't / Matter" cascade (5f stagger/word) │
│ f40: Screen shake 2px noise2D (3f)                             │
│ f40: SHATTER — crack phase (3f), ChromaticAberration on       │
│ f43: SHATTER — explode phase (8f), ~50 fragments              │
│ f51: SHATTER — clear phase (3f), fragments fade               │
│ f54: → Scene 5 begins (shatter IS the transition)             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SCENE 5 — "Only your results will · -By M.S"                   │
│ Frames: 112 → 144  (32f · ~1.33s)                             │
│                                                                 │
│ f0:  "Only" Typewriter (6f, eOut)                             │
│ f4:  "your" Typewriter (6f, eOut)                             │
│ f8:  "results" SplitReveal (8f, snappy)                       │
│ f10: Underline swoosh PathFollower (8f, eOut)                  │
│ f12: "will" Typewriter (6f, eOut)                             │
│ f16: "-By M.S" PathFollower (10f, eOut)                       │
│ f26: Hold (6f) → loop restart to S1                           │
└─────────────────────────────────────────────────────────────────┘

Total cycle: 144 frames · 6.0s at 24fps
Transition style: hard cut (ScanLineFlash 2f) between S1–S3, shatter-to-clear S4→S5, hold-then-loop S5→S1
```

---

## Mood & Best For

**Mood keywords:** editorial · magazine-layout · assertive · motivational · sophisticated · grayscale-with-accent · typographic · punchy · looping · green-pink-contrast

**Principles at work:**
- Typographic hierarchy: 900-weight headlines vs. decorative 10px body text = magazine layout tension
- Color restraint: only 2 accent colors on monochrome base — green for shapes, pink for text on green — maximizes impact
- Shape-as-metaphor: triangle = voice/speech, circle = badge/judgment, magnifying glass = scrutiny, shatter = breaking free from judgment
- Rhythm through repetition: looping structure reinforces the message through accumulated viewings
- Contrast of permanence: the solid green circle (judgment) shatters; the plain text (results) remains stable

**Best for:**
- Motivational quote reels (LinkedIn, Instagram Reels, TikTok)
- Business and entrepreneurship content
- Personal branding messages
- Self-improvement short-form video
- Any content contrasting perception vs. achievement
- Editorial aesthetic hooks (first 3s must include the green band reveal to establish the visual language fast)

**Not suited for:** product demos, tutorials, soft/feminine aesthetics, content needing readability of body text.
