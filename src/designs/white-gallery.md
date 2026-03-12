# White Gallery Loop

**Visual type:** `ai-image` — 3D rendered objects (app icon, chess piece)
**Mood:** Refined, aspirational, gallery-like. Minimalist luxury meets serif editorial. Each card is a museum label for an idea.

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| Background | `#f5f5f5` | 95%+ of screen. Near-white warm gray. |
| Text | `#0a0a0a` | All typography. Maximum contrast on white. |
| Accent Navy | `#1a1a5e` | Hero objects (e.g. deep-tone renders). 1 per scene max. |
| Accent Blue | `#3b8fd4` | Organic accents (butterfly, water, electric elements). |
| Accent Gold | `#c9a84c` | Metallic hero objects (chess, brass, luxury items). |
| Grid | `#c8c8c8` | Cross-hatch texture at 40% opacity only. |

**Rule:** Maximum 1 accent color per scene. White dominates. Color is precious.

---

## Typography

### Primary: Playfair Display (Google Fonts)
**Why:** The only typeface in the design. Its high-contrast strokes and ball terminals read as luxury editorial — Kinfolk, Aesop, Byredo. The bold/black weights create graphic impact; the italic variants add elegance and rhythm. Mixing them within a single text block produces a magazine-layout feel with zero visual clutter.

| Role | Weight | Style | Size (1080px canvas) | Letter-spacing |
|---|---|---|---|---|
| Hero keyword | 900 | normal | ~108px | -1px |
| Secondary phrase | 700 | italic | ~63–78px | 0 |
| Connector / support | 400 | italic | ~54px | 0 |

**Alignment:** Left. Text blocks positioned in lower-left or upper-right quadrant.
**Color:** `#0a0a0a` always. No color text.
**Line height:** 1.4x.

### Secondary: none
The design uses only Playfair Display. The weight/style contrast within the family replaces the need for a second typeface.

> **If a secondary font is needed:** Use **Inter** weight 300 for micro-labels or caption lines only. Do not mix it with headline text.

---

## Elements & Assets

### 1. Cross-Hatch Grid Texture (required, every scene)
**Creation method:** Render in code. A ~20x20 matrix of small `+` plus-sign characters (or SVG paths), each cell ~17x17px, covering a ~350x350px area. Color `#c8c8c8`, opacity `0.4`. Positioned behind the main content layer as a texture, never on top. Use `StaggerGrid` for entry.

### 2. Hero 3D Object (required, one per scene)
**AI gen prompt per scene archetype:**

- **Tool / App icon:** `"Adobe After Effects icon, 3D rendered, deep navy blue (#1a1a5e) rounded square, glowing white 'Ae' letterforms with light bloom, photorealistic, floating on pure white background, soft contact shadow rgba(0,0,0,0.15), no environment, studio void"`
- **Strategy / Mastery object:** `"Chess king piece, photorealistic 3D render, polished gold brass metallic finish (#c9a84c), high specular highlights, green felt base (#1a5e3a), soft drop shadow on white surface, pure white void background, partially cropped at bottom"`
- **Style / Identity object:** `"White porcelain theatrical mask, 3D rendered, three-quarter view, matte smooth surface, subtle shadow in eye hollows and nasal bridge, pure white void background, soft drop shadow rgba(0,0,0,0.15), no color tinting"`
- **Creativity / Ideas object:** `"Edison-style incandescent lightbulb, 3D rendered, clear glass globe, warm glowing tungsten filament visible, coil detail, warm amber glow (#f5e0a0), floating on pure white void background, soft contact shadow"`

**Size on 1080px canvas:** 480–660px wide. Objects should occupy 30–50% of frame area.

### 3. Organic Accent (optional)
**Foliage — AI gen prompt:**
`"Dried eucalyptus branch, grayscale or warm amber (#8a6b3e), isolated on transparent background, casting soft drop shadow, studio photograph style, no background"`

**Butterfly — AI gen prompt:**
`"Blue morpho butterfly, 3D render, vivid electric blue wings (#3b8fd4), seen slightly from above, wings open, isolated on white, soft drop shadow"`

**Foliage handling note:** Scale to ~600x390px on 1080 canvas. Position in corner (top-right or top-left). Implement subtle sway: `rotation` sinusoidal ±1.5°, 80-frame period.

### 4. Icons (if used)
→ Handled in create-animation step.

---

## Animation Map

### Text Entrance: `SplitReveal`
```
component: SplitReveal
clipPath: inset(0 100% 0 0) → inset(0 0% 0 0)   // left-to-right wipe
duration:  15 frames per line (hero), 12 frames (connectors)
stagger:   4 frames between connector lines, 8 frames before hero word
easing:    eOut
```

### Object Entrance: spring `heavy`
```
component: interpolateSpring (heavy)
translateX: ±1080px → 0   // from nearest edge; direction varies per scene
duration:  ~20 frames to settle (spring handles overshoot naturally)
spring:    heavy  { mass: 60, stiffness: 14, damping: 1.5 }
```

### Grid Entrance: `StaggerGrid`
```
component: StaggerGrid
from:      { opacity: 0, scale: 0 }
to:        { opacity: 0.4, scale: 1 }
duration:  20 frames
staggerDelay: 0.5 frames per cell
spring:    gentle
```

### Scene Exit: carousel lateral slide
```
all elements simultaneously translateX: 0 → -1080px
duration:  12 frames
easing:    eAccel
note:      All elements move as one rigid group. No stagger on exit.
```

### Micro-Motion (during scene hold)
| Element | Technique | Values |
|---|---|---|
| 3D hero object | float | `translateY` sin, amplitude ±4–6px, period 50–60 frames |
| Foliage branch | sway | `rotation` sin, amplitude ±1.5°, period 70–80 frames |
| Lightbulb | glow pulse | `opacity` 0.85–1.0, period 40 frames |
| Butterfly | wing flutter | `scaleX` 0.2–1.0, period 4 frames + drift 15px Y / 8px X sin |

### Butterfly Entrance: `OrbitMotion`
```
component: OrbitMotion
from:      { opacity: 0, scale: 0.3 }
to:        { opacity: 1, scale: 1 }
delay:     15 frames after scene start
duration:  15 frames
spring:    gentle
```

### Lightbulb Entrance: `ArcEntrance`
```
component: ArcEntrance
from:      { translateY: -300px, opacity: 0 }
to:        { translateY: 0, opacity: 1 }
delay:     8 frames
duration:  18 frames
spring:    elastic
```

---

## Effects Stack

| Effect | Params | Purpose |
|---|---|---|
| Drop shadow (CSS) | `rgba(0,0,0,0.15)`, blur `30px`, offset `(7px, 15px)` | Gives 3D objects floating-above-white illusion |
| Bloom (CSS filter) | `drop-shadow(0 0 12px rgba(255,255,255,0.9))` on AE icon / lightbulb | Subtle glow on emissive elements |
| Grain | **none** | Deliberately omitted — cleanliness is the aesthetic |
| Vignette | **none** | White bg must stay pure to frame edge |
| Depth of field | **none** | Everything sharp; depth comes from scale and shadow |

**Note:** Restraint is the signature. The white space and drop shadows do all the depth work. Adding grain or vignette would destroy the gallery aesthetic.

---

## Camera

**Type:** Static. Fixed frame. No movement whatsoever.

The lateral slide transitions create the *illusion* of a camera pan, but technically each scene is self-contained. All motion is element-level.

| Scene | Camera behavior |
|---|---|
| S1 – Anyone Can Learn It | Static. Object from right edge. |
| S2 – Not Everyone Masters It | Static. Object from bottom. |
| S3 – Style Makes It Stand Out | Static. Object from right. Foliage from left. |
| S4 – Creativity Makes It Unforgettable | Static. Object from left. Lightbulb from above. Butterfly orbits in. |

**No:** noise wander, spring open, screen shake, camera acceleration. This design's power is in stillness.

---

## Scene Structure (1080x1920, 24fps)

> Source was 25fps / 720px wide. Values scaled to 24fps / 1080px.

**Total loop:** ~298 frames (~12.4s). Designed to loop seamlessly.
**Scenes per loop:** 4
**Avg scene:** 72–77 frames (~3.0–3.2s)
**Transition:** 12 frames (~0.5s) lateral-slide-left, baked into scene exit

```
Frame 0–72     S1 "Anyone Can Learn It"         72 frames
  0–14    Text line 1 "Anyone" enters            SplitReveal, eOut
  5–19    Text line 2 "can learn it" enters      SplitReveal, delay 5
  0–20    Cross-hatch grid populates             StaggerGrid
  0–18    AE icon slides from right              spring heavy
  60–72   ALL elements exit left                 translateX → -1080, eAccel

Frame 72–149   S2 "But Not Everyone Can Master It"  77 frames
  72–87   Text "But not" enters                  SplitReveal, delay 0
  76–91   Text "Everyone" enters                 SplitReveal, delay 4
  80–95   Text "can master it" enters            SplitReveal, delay 8
  72–92   Grid populates                         StaggerGrid
  77–97   Chess king slides from bottom          spring heavy, delay 5
  137–149 ALL elements exit left                 translateX → -1080, eAccel

Frame 149–221  S3 "Style Makes It Stand Out"    72 frames
  149–164 Text "Style" enters                   SplitReveal, delay 0
  153–168 Text "makes" enters                   SplitReveal, delay 4
  156–168 Text "it" enters                      SplitReveal, delay 7
  159–177 Text "Standout" enters                SplitReveal, delay 10 (dur 18)
  149–169 Grid populates                        StaggerGrid
  149–169 Mask slides from right                spring heavy
  149–167 Foliage slides from left              easing gentle
  209–221 ALL elements exit left                translateX → -1080, eAccel

Frame 221–298  S4 "Creativity Makes It Unforgettable"  77 frames
  221–236 Text "Creativity" enters              SplitReveal, delay 0
  226–241 Text "makes" enters                   SplitReveal, delay 5
  231–243 Text "it" enters                      SplitReveal, delay 10
  233–251 Text "Unforgettable" enters           SplitReveal, delay 12 (dur 18)
  221–241 Grid populates                        StaggerGrid
  221–241 Mask slides from left                 spring heavy
  229–247 Lightbulb arc-drops from above        spring elastic, delay 8
  236–251 Butterfly orbits in                   OrbitMotion gentle, delay 15
  251–298 Butterfly flutter + drift             scaleX 0.2–1.0 / 4fr, drift sin
  286–298 ALL elements exit left                translateX → -1080, eAccel

Frame 298 → loop back to Frame 0
```

---

## Mood & Best For

**Mood keywords:** gallery-white · serif-editorial · aspirational · minimalist-luxury · meditative-carousel · premium-clean · symbolic-objects

**Design references:** Aesop packaging, Byredo branding, Kinfolk magazine layouts, Apple product launch slides.

**Best for:**
- Creative professional brand manifestos
- Portfolio showcase reels
- Motivational quote carousels
- Luxury brand social media loops
- Design tool / software promotional content
- Agency / studio identity pieces

**Not suited for:** High-energy content, dark themes, dense data visualization, youth/street aesthetics.

---

## Next Step

```
/motion-animate white-gallery WhiteGalleryLoop
```
