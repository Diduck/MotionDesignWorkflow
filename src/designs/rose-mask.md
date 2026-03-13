# Rose Mask Branding

**Visual type:** `mixed` — 3D sculpted face masks (AI-generated) + serif/sans typographic hierarchy (rendered)

**Mood:** Elegant-assertive brand identity pitch — porcelain masks and fragmentation effects convey the tension between anonymity and recognition, while rose-mauve tones add sophistication to an otherwise aggressive sales narrative.

---

## Palette

| Role | Hex | Usage |
|------|-----|-------|
| `ROSE` | `#b85070` | 3D mask tint, accent on keyword text, card borders |
| `BURGUNDY` | `#6b1530` | Primary headline keywords (serif), deep shadow tones |
| `SILVER` | `#d0d0d0` | Main background gradient center value |
| `CHARCOAL` | `#2a2a2a` | Connector/preposition text, secondary copy |
| `WHITE` | `#ffffff` | CTA scene background, logo text contrast |
| `RED` | `#e82020` | Brush-stroke X rejection mark, CTA "DM us now!" |

**Additional tones used in scenes (not in the base 6):**
- Light silver `#e8e8e8` — gradient highlight edge
- Dark silver `#a0a0a0` — gradient shadow edge (mask close-up scenes)
- Navy `#1a2a5a` — RankKit logo text in CTA
- Gradient tagline `linear-gradient(90deg, #e82020, #6b1530)` — "Believe. Build. Brand."

---

## Typography

### Primary — Playfair Display (Google Fonts)
- **Weights:** 700 (Bold), 900 (Black)
- **Usage:** All keyword headlines at 80–120px — "PEOPLE", "BUY", "STRANGERS", "Faces", "Brands", "Recognizable", "Vision", "Content"
- **Why:** High-contrast serif with dramatic thick/thin strokes creates editorial gravitas; reads as premium/luxury against the sculptural 3D elements; the italic variant adds forward momentum on action words

### Secondary — Inter (Google Fonts)
- **Weights:** 400 (Regular), 600 (SemiBold)
- **Usage:** Connector words at 36–48px — "from", "into", "they", "Through", "Don't" — and CTA body text
- **Why:** Clean geometric sans provides typographic contrast against the ornate serif; the size differential (3:1 ratio) creates a clear reading hierarchy — eyes land on keywords first, then fill in connectors

**Hierarchy rules:**
- Keywords in `#6b1530` burgundy Playfair Display 700, 80–120px
- Connectors in `#2a2a2a` charcoal Inter 400, 36–48px
- 2–4 keywords per scene maximum, stacked vertically with generous line-height (1.0)
- Text occupies the left 60% of frame; right 40% reserved for 3D visual elements
- No text shadows or outlines — rely on background contrast (silver bg + dark text)

---

## Elements & Assets

### 1. 3D Porcelain Face Mask — Whole
- **Type:** Real image asset → AI-generated
- **Image generation prompt:**
  > "3D porcelain face mask sculpture, smooth glossy surface, rose-mauve tint (#b85070), serene neutral expression, eyes closed, studio lighting with soft rim light, isolated on transparent background, slight subsurface scattering on skin material, 1024x1024, PNG"

### 2. 3D Porcelain Face Mask — Fragmenting
- **Type:** Real image asset → AI-generated
- **Image generation prompt:**
  > "3D porcelain face mask sculpture breaking apart, left half intact with rose-mauve glossy surface, right half exploding into cubic pixel fragments and small debris particles, dark burgundy tones on fragments, dramatic studio lighting, volumetric light rays through gaps, isolated on transparent background, 1024x1024, PNG"

### 3. 3D Voxelized Face — Profile View
- **Type:** Real image asset → AI-generated
- **Image generation prompt:**
  > "3D voxelized human face sculpture in profile view facing left, surface made of dark burgundy (#6b1530) cubic blocks like low-poly voxels, small pink glowing particles floating off the surface, dramatic side lighting creating deep shadows, isolated on transparent background, 1024x1280, PNG"

### 4. 3D Eyeball Sculpture
- **Type:** Real image asset → AI-generated
- **Image generation prompt:**
  > "Hyper-realistic 3D eyeball sphere, pink-mauve iris with detailed fibrous texture, veined sclera with rose tint, glossy wet surface, studio lighting with soft catchlight reflection, isolated on transparent background, medical illustration quality, 512x512, PNG"

### 5. 3D Businessman Figure — Mauve Tinted
- **Type:** Real image asset → AI-generated
- **Image generation prompt:**
  > "3D illustrated businessman figure, stylized low-poly aesthetic, wearing dark mauve-burgundy suit with tie, confident posture arms at sides, face deliberately blank/featureless, rose-mauve color tint over entire figure, studio lighting, isolated on transparent background, 512x1024, PNG"

### 6. Red Brush-Stroke X Mark
- **Type:** Shape — SVG path drawn in JSX
- **How to create:** Two crossing SVG `<path>` elements with `strokeLinecap: round`, `stroke: #e82020`, `strokeWidth: 24`, hand-drawn rough edges using bezier curves with slight randomization
- Animate with `PathFollower` — first stroke draws top-left to bottom-right, second draws top-right to bottom-left with 0.15s delay

### 7. Diagonal Light Streaks
- **Type:** CSS/SVG overlay — handled in create-animation
- **How to create:** 2–3 semi-transparent `<div>` elements rotated 30–45°, `width: 200px`, `height: 2000px`, `background: linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)`, positioned crossing the frame diagonally
- Animate with slow `translateX` drift (noise2D, amplitude: 30, frequency: 0.3)

### 8. Content Carousel Card
- **Type:** Shape — handled in create-animation
- **How to create:** `<div>` with `borderRadius: 16px`, `border: 3px solid #b85070`, `overflow: hidden`, containing 3 equal-width columns. Each column holds a placeholder image or `<Img>` component. Overall card: `width: 580px`, `height: 400px`
- Animate card scale-in + inner thumbnails stagger left-to-right

### 9. Radial Diagram Lines (Eye Scene)
- **Type:** SVG shape — handled in create-animation
- **How to create:** 8 SVG `<line>` elements radiating from center point (eyeball position), `stroke: #2a2a2a`, `strokeWidth: 1`, `length: 400px`, evenly spaced at 45° intervals
- Animate with `PathFollower` — lines draw outward from center simultaneously

### 10. Social Media Icons Row
- **Type:** Icons — handled in create-animation (use react-icons)
- **How to create:** 4 circular containers (`width: 56px`, `height: 56px`, `borderRadius: 50%`) with brand-colored backgrounds, each containing white icon. Email (teal), Instagram (gradient), LinkedIn (blue), Globe (light blue)
- Animate with `StaggerGrid` pop-in, 0.1s stagger

---

## Animation Map

| Motion | Toolkit Component | Spring Preset | Timing |
|--------|-------------------|---------------|--------|
| Keyword headline entry | `CharStagger` | `snappy` | frame 0, 0.08s per char |
| Connector word fade-in | `FadeIn` (custom opacity interpolation) | `gentle` | +0.2s after keyword |
| 3D mask entrance | `ArcEntrance` | `elastic` | frame 0, from right/bottom |
| Mask fragmentation particles | custom `noise2D` drift | — | continuous, amplitude: 20, frequency: 0.5 |
| Brush-stroke X draw | `PathFollower` | `snappy` | 0.3s per stroke, 0.15s delay between strokes |
| Eyeball float-in | `ArcEntrance` | `gentle` | 0.2s stagger per eye, from different directions |
| Radial lines draw | `PathFollower` | `gentle` | 0.5s total, outward from center |
| Carousel card scale-in | `ScaleEntrance` (spring scale 0→1) | `elastic` | 0.4s |
| Carousel thumbnails stagger | `MaskExpand` | `snappy` | 0.15s stagger per thumbnail |
| Logo scale-in (CTA) | `ScaleEntrance` | `gentle` | 0.5s |
| Social icons pop-in | `StaggerGrid` | `elastic` | 0.1s stagger per icon |
| Scene-to-scene zoom transition | custom `scale` + `blur` | `eAccel` | 0.3s, scale 1→6, blur 0→20px |

---

## Effects Stack

| Effect | Parameters | When to Use |
|--------|-----------|-------------|
| `Vignette` | `intensity: 0.35, radius: 0.85` | All silver-grey background scenes (1–8) — darkens edges, focuses on center mask/text |
| `Grain` | `opacity: 0.03, animated: false` | All scenes — adds subtle film texture to the metallic backgrounds |
| `Bokeh` | `count: 4, size: 80, opacity: 0.15, color: #b85070` | Mask scenes (1, 4, 5, 6) — rose-tinted bokeh circles at frame edges for depth |
| `LightLeak` | `opacity: 0.10, color: #e8d0d8, angle: 30` | Scenes 4–6 (mask close-ups) — warm rose light leak diagonal |
| `ChromaticAberration` | `offset: 3, opacity: 0.5` | Scene transitions only — during zoom-pan, ramps 0→0.5→0 |

**Do not stack more than 3 effects simultaneously.** Priority: Vignette always on, Grain always on, Bokeh or LightLeak as needed per scene.

---

## Camera

### Entry (first 0.2s / 5 frames at 24fps)
- Arrives from previous scene's zoom-exit — camera settles from `scale: 6` → `scale: 1.05` with deceleration easing
- `translateX/Y` settles from motion-blur offset to 0
- No hard cut — every scene is connected by zoom-pan transition

### Hold (middle 1.0–2.5s)
- **Slow push-in**: `scale: interpolate(holdProgress, [0, 1], [1.0, 1.08])` — barely perceptible creep toward subject
- `noise2D` wander: `amplitude: 4, frequency: 0.15` — subtle organic drift, never static
- Push-in `transformOrigin` targets the 3D visual element (mask/eye), not center-frame

### Exit — Zoom-Pan Transition (0.3s / 7 frames at 24fps)
- `scale: interpolate(exitProgress, [0, 1], [1.08, 6], { easing: eAccel })`
- `translateX: interpolate(exitProgress, [0, 1], [0, randomDirection * 200])` — pan toward next scene's focal point
- `filter: blur(${exitProgress * 20}px)` — progressive motion blur
- `ChromaticAberration` ramps `offset: 0 → 3` during zoom
- `transformOrigin` set to the 3D element's center (creates focal zoom effect)

### CTA Scene (scene 9) — No Zoom
- Hard cut to white background (no zoom transition)
- `scale: 1.0` static, no wander, no push-in
- Clean corporate feel — camera perfectly still

---

## Scene Structure

### Standard Narrative Scene (72 frames / 3s at 24fps)

```
Frame 0–7   (0.0–0.3s) : Zoom-in arrival from previous scene, camera settles
Frame 0–12  (0.0–0.5s) : 3D element entrance (ArcEntrance elastic)
Frame 8–18  (0.3–0.75s): Keyword text CharStagger + connector fade-in
Frame 18–58 (0.75–2.4s): HOLD — slow camera push-in, particles drift, all elements visible
Frame 58–72 (2.4–3.0s) : Zoom-pan exit to next scene (scale 1→6 + motion blur)
```

### Extended Close-Up Scene (96 frames / 4s at 24fps)

```
Frame 0–7   (0.0–0.3s) : Zoom arrival
Frame 0–14  (0.0–0.6s) : 3D element fills frame, text Phase 1 enters
Frame 14–24 (0.6–1.0s) : Text Phase 2 enters (second line / continuation)
Frame 24–80 (1.0–3.3s) : HOLD — deep push-in on mask profile
Frame 80–96 (3.3–4.0s) : Zoom-pan exit
```

### CTA Finale Scene (96 frames / 4s at 24fps)

```
Frame 0–6   (0.0–0.25s): Hard cut to white, logo begins scale-in
Frame 6–18  (0.25–0.75s): Logo fully visible, tagline CharStagger
Frame 18–36 (0.75–1.5s) : CTA text fades in, contact info appears
Frame 36–54 (1.5–2.25s): Social icons StaggerGrid pop-in
Frame 54–96 (2.25–4.0s): HOLD — all elements visible, static
```

### Full Sequence Pattern (17s reel, adapted to 24fps)

| # | Type | Frames | Duration |
|---|------|--------|----------|
| 1 | Narrative — "People Don't Buy" | 60 | 2.5s |
| 2 | Narrative — "From Strangers" | 48 | 2.0s |
| 3 | Transition — Zoom blur | 12 | 0.5s |
| 4 | Narrative — "From Faces They Recognize" | 72 | 3.0s |
| 5 | Extended — "Rankkit Turns Brands / Recognizable Identities" | 96 | 4.0s |
| 6 | Narrative — "Through Vision" | 60 | 2.5s |
| 7 | Narrative — "Through Content" | 48 | 2.0s |
| 8 | CTA — "Let's Create Something Iconic" | 96 | 4.0s |

**Total: ~492 frames / ~20.5s** (padded from 17s source to accommodate 24fps timing)

### Z-Layer Composition (per scene)

| Z | Content | CSS |
|---|---------|-----|
| Z0 | Silver-grey gradient background | `zIndex: 0` |
| Z1 | Diagonal light streaks (2–3 semi-transparent divs) | `zIndex: 1, opacity: 0.08–0.12` |
| Z2 | Main 3D element (mask, eye, carousel) — central focal point | `zIndex: 2` |
| Z3 | Headline text (keyword serif + connector sans) — typically left-aligned | `zIndex: 3` |
| Z4 | Foreground bokeh / debris particles / blurred mask fragments at edges | `zIndex: 4, filter: blur(8px), opacity: 0.3–0.5` |

**Parallax setup:**
- Z0 background: static (no parallax)
- Z1 light streaks: `translateX: noise2D * 15` (slow drift)
- Z2 3D element: `translateX: noise2D * 5, translateY: noise2D * 3` (subtle)
- Z3 text: anchored, no parallax (reading stability)
- Z4 foreground: `translateX: noise2D * 25` (pronounced foreground motion)

---

## ⚠ Composition Rules (LEÇON RM1)

### Text-Visual Integration
This template uses **text-behind-visual** composition, NOT lower-third separation.
- **Keywords text is BEHIND the 3D mask** (zIndex lower than the visual)
- Text at y=300-700 range, with the 3D element overlapping at y=200-900
- Text remains readable because it extends beyond the mask edges
- The 60/40 split: text occupies left 60%, 3D element occupies right 40%

### Silver Background — Dramatic Range
- **Do NOT use #d0d0d0-#e0e0e0** — too bright, kills drama
- **Use #a0a0a0-#c0c0c0** as base silver, with per-scene darkening:
  - Scene 1 (hook): `#b8b8b8` → `#a0a0a0`
  - Scene 2 (development): `#a0a0a0` → `#909090`
  - Scene 3 (close-up): `#909090` → `#808080`
- Vignette intensity: ≥ 0.4 (not 0.2-0.3)

### SVG Placeholders for 3D Elements
When AI images are not available, SVG placeholders MUST use volumetric technique:
- 3 gradient layers (base + highlight + shadow)
- Rim-light with double drop-shadow
- Subsurface glow blur behind the main shape
- Minimum size: 600px for mask hero, 400px for eye sculpture

### Transition Constraints
- Zoom-blur exit: scale max 2.5x, blur max 6px (NOT 4-6x, 12-20px)
- Duration: 6-8 frames
- Content must remain recognizable during transition

### Fragment/Debris Particles
- Size: 20-50px cubic fragments (NOT 5-15px)
- Each fragment: radialGradient for volume + double drop-shadow
- Dispersion: 400-600px from origin point
- Opacity: 0.5-0.8 (NOT 0.1-0.3)

---

## ⚠ Composition Rules (LEÇON RM3)

### Mask Anatomical Requirements
SVG face masks MUST include: forehead ridge, eye sockets (with shadow gradient), nose bridge + nostrils, cheekbones, lips (cupid's bow), chin, jaw line. Use a complex `<path>` for outline + overlay feature paths with gradients. Must be recognizable as a FACE, not an oval.

### Visual Element Size
- Mask hero: minimum `height: 750px` (40-60% of frame height)
- Eye sculpture: minimum `height: 400px`
- The 3D element is the STAR — never small or decorative

### Text Every Scene — Mandatory
Every scene MUST have visible text. Fragment/transition scenes show the NEXT text entering while the previous visual disperses. No scene should be pure visual without text.

### Rim-Light Strength
Double drop-shadow: `drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))`. Must create visible edge separation on silver backgrounds.

### Light Streak Visibility
Diagonal streaks: `opacity: 0.10-0.15`, `width: 80-120px`, rotation 25-40°. Thin and elegant, not dominant bars.

### Word-Level Wrapping
Never split words. Use explicit `\n` line breaks. Max 3-4 words per line for keyword text.

### Camera Entry Speed (RM4)
Entry spring must reach ≥80% by frame 3. `stiffness: 120+`. Max entry blur: 4px. Max entry scale: 1.08.

### Profile Mask Width (RM4)
Profile variant: max 420px width (40% of 1080). Leave clear text space on opposite side.

### Layout Variety (RM4)
3 DIFFERENT layouts per animation. No two scenes share the same composition. Different text reveals and camera entrances per scene. At least one non-mask visual element.

---

## Mood & Best For

**Mood keywords:** `elegant-assertive` · `brand-identity` · `sculptural-3D` · `rose-mauve` · `porcelain` · `fragmentation` · `editorial-serif` · `cinematic-zoom` · `metallic-silver` · `premium-agency`

**Best for:**
- Brand identity / personal branding promotional reels
- Agency credential videos ("we build recognizable brands")
- Premium service showcase with editorial sophistication
- Trust-building content ("faces they recognize")
- LinkedIn / Instagram Reels for creative agencies and consultants
- Any content requiring elegance + authority without corporate coldness

**Avoid using this template for:**
- Playful/fun brands (too serious and sculptural)
- Data-heavy or technical content (no charts or data viz)
- Fast-paced carousel formats (relies on cinematic pacing, not rapid cuts)
- Bright, colorful brand identities (palette is muted and monochromatic)

---

*Source analysis: `references/pinterest/analyses/rose-mask-branding.json` | Reference video: `pinterest_975873813024141277_5458501305578339776.mp4` | 9 scenes, 17s, 60fps source → adapted for 1080×1920, 24fps Remotion*
