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
| Hero keyword | 900 | normal | ~120–140px | -1px |
| Secondary phrase | 700 | italic | ~72–90px | 0 |
| Connector / support | 400 | italic | ~56–64px | 0 |

> **⚠ ITER-4 FIX:** Secondary phrase was too small (63px) relative to 130px hero — the size gap was too extreme. Bumped to 72-90px for readable hierarchy. Connector also bumped to 56-64px.

**Alignment:** Varies per scene — see Composition Layouts below.
**Color:** Hero keyword uses the **scene accent color** (navy, gold, etc.) for visual punch. Secondary and connector text use `#0a0a0a`. This creates the editorial color-hierarchy seen in the reference.
**Line height:** 1.4x.

> **⚠ ITER-3 FIX:** Text was always bottom-left in every scene, creating monotonous compositions. Text position MUST vary per scene — see Composition Layouts section.

### Secondary: none
The design uses only Playfair Display. The weight/style contrast within the family replaces the need for a second typeface.

> **If a secondary font is needed:** Use **Inter** weight 300 for micro-labels or caption lines only. Do not mix it with headline text.

---

## Elements & Assets

### 1. Cross-Hatch Grid Texture (required, every scene)
**Creation method:** Render as **SVG lines** (NOT text characters — text "+" chars don't render visibly at video resolution). Draw a grid of thin horizontal and vertical lines:
```
// 30 horizontal + 30 vertical lines, covering ~750x750px area minimum
// Line color: #c8c8c8, strokeWidth: 1px, opacity: 0.5
// Cell spacing: ~25px
// ALSO add small dots at intersections (r=1.5px) for "graph-paper" richness
```
The grid must cover **at least 70% of the frame area** (min 750x750px). It is a BACKGROUND TEXTURE visible across most of the canvas, not a small localized patch. Positioned behind the main content layer (Z1), never on top. Animate entry via progressive opacity reveal.

**Intersection dots (ITER-4 FIX):** Add small `<circle>` dots (r=1.5px, same color/opacity) at every line intersection. This creates the "graph-paper" / scientific look seen in the Pinterest reference and dramatically increases grid visibility.

> **⚠ ITER-4 FIX:** Grid lines alone are still faint. Adding intersection dots per BIBLE rule (MB3 lesson) makes the grid unmistakably visible.

### 1b. Diagonal Light Beam (required, every scene)
**Creation method:** CSS gradient overlay creating a DIRECTIONAL SHADOW effect, not a white wash. The beam simulates sunlight through a window casting a shadow band. Implementation: a `div` covering the full frame with `background: linear-gradient(135deg, transparent 20%, rgba(0,0,0,0.03) 35%, transparent 45%, rgba(255,255,255,0.4) 55%, rgba(255,255,255,0.6) 65%, transparent 80%)`. This creates a LIGHT stripe flanked by a subtle SHADOW stripe — not a uniform white band. Positioned on Z1 (behind hero objects).

> **⚠ ITER-3 FIX:** Previous beam was pure white wash (0.5-0.85 opacity) that bleached the center. The Pinterest reference shows a SUBTLE directional light with visible shadow-light contrast, not a white-out. Reduced to 0.4-0.6 opacity with a paired shadow band at 0.03 opacity for the directional effect.

### 1c. Decorative Arc Line (required, at least 1 per video)
**Creation method:** SVG or CSS. A thin sweeping curved line (~2px stroke, color `#c8c8c8`, opacity 0.6) that arcs across part of the frame. Can be a quarter-circle, S-curve, or swooping arc. Provides elegant structure without competing with the hero object. Position varies — typically top-left or center, sweeping 300-500px.

> **⚠ ITER-1 FIX:** The reference has a visible decorative arc line that adds editorial elegance. This was missing from the template.

### 1d. Bold Accent Starburst Shape (required, one per scene)
**Creation method:** SVG polygon or CSS clip-path. A MASSIVE, flat, graphic starburst/spike shape in the scene's accent color (navy, gold, etc.). 8-12 pointed star, bold and visually dominant. **Size: 700-900px.** Positioned partially off-screen (cropped by frame edge at 30-50%). The starburst should occupy **40-50% of the visible frame area** — it is THE dominant graphic element alongside the hero object.

**Position varies per scene** — NOT always bottom-right. Alternate: top-left, center-left, bottom-right, top-right.

Implementation example:
```tsx
// 10-pointed starburst, 800px, positioned center-left, 40% off-screen
<svg viewBox="0 0 500 500" width={800} height={800}
  style={{ position: "absolute", left: -320, top: 400 }}>
  <polygon points="250,0 290,180 500,190 310,290 370,500 250,350 130,500 190,290 0,190 210,180"
    fill={ACCENT_COLOR} />
</svg>
```

**Starburst-Object relationship:** The starburst and hero object MUST be compositionally linked — either overlapping, adjacent, or the object sitting ON or NEAR the starburst. They are NOT isolated in opposite corners.

**Starburst color options:** The starburst is usually the scene accent color (navy, gold), BUT a **dark starburst** (#0a0a0a or `TX` color) is valid for one scene per video to add contrast variety. The Pinterest reference alternates between accent-color and dark starbursts.

> **⚠ ITER-5 FIX:** All iterations used only accent-color starbursts. The reference also uses dark/black starbursts for contrast. Added dark starburst as valid option.

### 2. Hero 3D Object (required, 1-2 per scene)
**AI gen prompt per scene archetype:**

- **Tool / App icon:** `"Adobe After Effects icon, 3D rendered, deep navy blue (#1a1a5e) rounded square, glowing white 'Ae' letterforms with light bloom, photorealistic, floating on pure white background, soft contact shadow rgba(0,0,0,0.15), no environment, studio void"`
- **Strategy / Mastery object:** `"Chess king piece, photorealistic 3D render, polished gold brass metallic finish (#c9a84c), high specular highlights, green felt base (#1a5e3a), soft drop shadow on white surface, pure white void background, partially cropped at bottom"`
- **Style / Identity object:** `"White porcelain theatrical mask, 3D rendered, three-quarter view, matte smooth surface, subtle shadow in eye hollows and nasal bridge, pure white void background, soft drop shadow rgba(0,0,0,0.15), no color tinting"`
- **Creativity / Ideas object:** `"Edison-style incandescent lightbulb, 3D rendered, clear glass globe, warm glowing tungsten filament visible, coil detail, warm amber glow (#f5e0a0), floating on pure white void background, soft contact shadow"`

**Size on 1080px canvas:** 500–700px wide. Objects should occupy 35–55% of frame area. The object must be VISUALLY DOMINANT — it's the primary visual element of each scene.

**Optional secondary object:** The Pinterest reference often has TWO related objects per scene (e.g., same icon in top-left corner at 200px + larger version at bottom-right at 500px, or an icon + a smaller related element). Adding a secondary object at 150-250px in an opposite corner creates the diagonal balance seen in the reference. The secondary object enters 5-8 frames after the hero.

> **⚠ ITER-5 FIX:** All iterations had only 1 hero object per scene. The reference frequently has 2 objects in diagonal balance. Added optional secondary object spec.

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

### Scene Exit: camera blur + fade (NOT carousel slide for 2-scene videos)
```
For 4-scene loop (carousel):  translateX: 0 → -1080px, 12 frames, eAccel
For 2-scene video:            blur 0→5, scale 1→0.97, 12 frames, eAccel
```
**⚠ ITER-4 FIX:** With 2-scene videos using camera-based scene transitions (blur+scale), both scenes overlap during the transition window (S1 exit blur + S2 enter blur). The S1 must reach `blur ≥ 5px` AND `opacity → 0.3` BEFORE S2 content becomes visible. Use the `fl > E - S + 8` guard to kill the scene component after exit completes.

The overlap window should be 4-6 frames max, and the outgoing scene should be nearly invisible by the time the incoming scene resolves.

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
| Drop shadow (CSS) | **DOUBLE** shadow: `rgba(0,0,0,0.2)` blur `25px` offset `(5px, 12px)` + `rgba(0,0,0,0.08)` blur `60px` offset `(10px, 30px)` | Gives 3D objects floating-above-white illusion. MUST use double shadow for depth. |
| Bloom (CSS filter) | `drop-shadow(0 0 12px rgba(255,255,255,0.9))` on AE icon / lightbulb | Subtle glow on emissive elements |
| Grain | opacity: **0.012** | BIBLE-minimum. Nearly invisible to preserve cleanliness. |
| Vignette | intensity: **0.08** | BIBLE-minimum. Must NOT create visible dark borders. |
| EdgeBlur | intensity: **3**, color: `rgba(0,0,0,0.06)` | BIBLE-minimum. Barely perceptible. |
| Depth of field | **none** | Everything sharp; depth comes from scale and shadow |

**⚠ CRITICAL — BIBLE COMPLIANCE WITH MINIMAL VALUES:** The BIBLE requires Grain+Vignette+EdgeBlur on ALL videos. For white-gallery, use the ABSOLUTE MINIMUM values above. The reference video has PURE white to the frame edges — any visible dark border destroys the gallery aesthetic. If the rendered output shows visible dark edges, the EdgeBlur/Vignette values are too high.

> **⚠ ITER-3 FIX:** Previous iterations used BIBLE-default edge effect values (Grain 0.03, Vignette 0.3, EdgeBlur 25/0.25) which created heavy dark borders incompatible with the gallery aesthetic. Reduced to near-zero values that satisfy BIBLE compliance while preserving the clean-to-edge look.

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

## ⚠ Composition Layouts — MUST VARY PER SCENE

Each scene MUST use a DIFFERENT layout from this pool. Never repeat the same layout in consecutive scenes.

### Layout A: "Object-Dominant Top" (classic gallery)
- Starburst: left edge, center-height (40% cropped)
- Hero object: upper-right quadrant, y=300-600, overlapping starburst edge
- Text: lower-left, y=1200-1500
- Grid: covers y=200-900
- Best for: opening scenes, establishing shots

### Layout B: "Text-Centered" (editorial)
- Starburst: top-right corner (50% cropped)
- Text: CENTER of frame, y=600-1000, multi-line stack
- Hero object: bottom-right, y=1200-1600, partially cropped by bottom edge
- Grid: covers y=100-700
- Best for: key messages, dramatic reveals

### Layout C: "Diagonal Balance" (dynamic)
- Starburst: bottom-left (40% cropped)
- Hero object: top-right, y=200-500
- Text: center-left, y=800-1100
- Secondary object or arc: fills the diagonal gap
- Grid: covers y=300-1000
- Best for: multi-element scenes, energy

### Layout D: "Full-Width Statement" (impactful)
- Starburst: top-left corner (30% cropped)
- Text: upper-third, y=300-600, LARGE size (140-160px hero), fills width
- Hero object: center-bottom, y=900-1300, large (650-700px)
- Grid: covers y=100-800
- Best for: closing scenes, punchlines

### Layout E: "Asymmetric Wrap" (magazine)
- Starburst: right edge, y=600-1000 (30% cropped)
- Hero object: left side, y=400-700
- Text: wraps around object, right-aligned, y=500-900
- Grid: covers y=200-900
- Best for: secondary scenes, connectors

> **⚠ ITER-3 FIX:** Every iteration produced the same layout (object top-center, text bottom-left). The Pinterest reference varies composition dramatically per scene. Added 5 layout options with mandatory rotation.

---

## ⚠ Vertical Fill — Medium Band MUST NOT Be Empty

The hero object MUST extend into or overlap the medium band (y=700-1200). If the object sits at y=200-600 and text at y=1300+, there's a 600px empty gap that kills the composition. Solutions:
- Position hero object **lower** (center at y=600-800) so it extends into medium band
- Add the decorative arc line in the medium band
- Extend the cross-hatch grid to cover y=400-900
- The expanding thread ring can fill this area
- Add a second decorative element (foliage shadow, geometric shape) at y=800-1000

> **⚠ ITER-1 FIX:** Iteration 1 had a massive empty zone between the hero object (top half) and text (bottom third). The medium band MUST have visual content.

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
