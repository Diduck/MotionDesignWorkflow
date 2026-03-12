# Bold Pitch Reel — Design Template

**Visual type:** `mixed` — 3D lightbulb (AI) + halftone businessman (AI) + note cards (SVG)

**Mood:** Aggressive dual-tone sales pitch that alternates between warm cream and cinematic black, with a single red keyword slamming into focus per scene.

---

## 1. Palette

| Role | Name | Hex |
|------|------|-----|
| DARK (bg_dark) | Pure Black | `#000000` |
| LIGHT (bg_light) | Warm Cream | `#f2ede6` |
| ACCENT | Signal Red | `#e02020` |
| WHITE | Text on Dark | `#ffffff` |
| TX_DARK | Text on Light | `#1a1a1a` |
| SUBTLE | Decorative Grey | `#c0bcb6` |

**Supplemental swatches (not mapped to design.ts roles):**
- Card Grey: `#9a9590` — pinned note card background
- Ghost Pink: `#f5c8c8` — pre-reveal ghost text color for color-reveal animation
- Muted Text: `#888888` — secondary text, faded list items
- Red Glow: `rgba(224,32,32,0.3)` — backglow behind accent words on dark scenes

**Usage ratio:** Strict 50/50 split between LIGHT and DARK scenes. ACCENT never covers more than one word per text block. The contrast between the two backgrounds is the visual engine of this template.

---

## 2. Typography

### Primary — Inter (Google Fonts)
- **Weights:** 400, 600, 700, 900
- **Usage:** All body and heading text across both scene types
- **Why:** Inter's geometric precision and optical tightness at large sizes make the slam-scale animation feel mechanical and intentional. The extreme weight range (400 → 900) enables the supporting/keyword hierarchy without changing typeface.

| Role | Size | Weight | Color |
|------|------|--------|-------|
| Hero keyword (strategy, working) | 64–72px | 900 | `#e02020` |
| Accent word (ideas, growth, content) | 42–52px | 900 | `#e02020` |
| Supporting bold (You've got the, And the) | 36–40px | 700 | `#1a1a1a` / `#ffffff` |
| Connector text (Because, But not) | 30–36px | 400–600 | `#1a1a1a` / `#ffffff` |
| Small / list items | 28px | 700 | `#1a1a1a` / `#888888` |
| Micro (badge bar) | 8px | 400 | `#888888` |

**Letter-spacing rule:** `-0.02em` to `-0.03em` on hero and accent words. Default tracking on all smaller text.

### Secondary — Billabong (or Instagram Script equivalent)
- **Weights:** 400
- **Usage:** Instagram wordmark display only — the casual script creates contrast against the rigid Inter grid
- **Why:** Brand-authentic rendering of the Instagram logotype. If unavailable, substitute Grand Hotel or Pacifico from Google Fonts.
- **Size:** 72px, rendered as gradient text (purple `#5B51D8` → magenta `#C13584` → red `#E1306C` → orange `#F77737` → yellow `#FCAF45`, 45deg)

---

## 3. Elements & Assets

### 3D Photorealistic Objects

**Lightbulb**
Real photo/image → AI generation prompt:
> Photorealistic 3D glass lightbulb with silver screw-base cap, visible tungsten filament coil, faint white glow emanating from lower half of glass. The bulb is large (near-square crop), shot against a pure transparent/white background with soft ambient shadows beneath. Studio product photography style, high specular highlights on the glass surface, no background color. PNG with transparency.

**Money Briefcase**
Real photo/image → AI generation prompt:
> Photorealistic 3D silver metal attaché briefcase, open lid, crammed full of bundled US dollar bill stacks. Metallic chrome clasps visible on front. Viewed from slightly above-left at approximately 15-degree Y-axis rotation. High specular reflections on metal surfaces, cast shadows beneath. Transparent background. PNG with transparency. Product render style.

**Mechanical Keyboard**
Real photo/image → AI generation prompt:
> Photorealistic 3D dark-grey mechanical keyboard viewed from a 30-degree elevated angle showing the top. Keys include visible Escape, function row, number row, and QWERTY rows with blue LED legends. Individual keycaps have rounded edges and slight depth. Black aluminum frame. Transparent background. Product render style, sharp shadows, high detail.

**Blue Morpho Butterfly**
Real photo/image → AI generation prompt:
> Photorealistic 3D render of an iridescent blue morpho butterfly with wings partially open, viewed from slightly above. Vivid metallic blue wing surface with subtle dark wing-edge detail. Clean transparent background. No shadow. Wing span approximately square aspect ratio. PNG with transparency.

### Illustrations

**Halftone Businessman Silhouette** → handled in create-animation
- White halftone dot pattern (3–6px dots) on black background, no canvas fill
- Suit-wearing figure, hands on hips, head replaced by blank white circle ~280px diameter
- White glow/rim light on silhouette edges: `box-shadow: 0 0 20px rgba(255,255,255,0.15)`
- Implementation: SVG dot grid masked to a businessman silhouette path, or CSS `radial-gradient` dot repeat clipped to shape

### Shapes / UI Elements

**White Head Circle** → handled in create-animation
- Filled white circle, 280×280px, contains "But your / growth?" text at center
- Enters via MaskExpand (circular reveal)

**Grey Pinned Note Card** → handled in create-animation
- Rect 280×360px, `background: #9a9590`, `border-radius: 4px`, `box-shadow: 4px 8px 20px rgba(0,0,0,0.25)`, `transform: rotate(-3deg)`
- Red 3D pushpin at top-center: circle `#e02020` with specular highlight, 20px diameter

**HD/4K Badge Bar** → handled in create-animation
- Thin bar `height: 3%`, `width: 40%`, `color: #888888`, `font-size: 8px`
- Text: globe icon + "HD" badge + "VIDEO" label + "4K" badge
- Persistent across all cream scenes, positioned at `y: 94%`

### Textures & Patterns

**Wireframe Dot-Grid** → handled in create-animation
- SVG grid: lines at 20px intervals, `stroke: #c8c8c8`, `strokeWidth: 1px`; circles at intersections, `r: 2px`, `fill: #c8c8c8`
- Cream scenes: `opacity: 0.3`; Dark scenes: `opacity: 0.15`, `stroke: rgba(255,255,255,1)`
- Applied as a positioned `<svg>` element behind text, 40×30% of canvas area

**Grey S-Curve Ribbon** → handled in create-animation
- SVG `<path>` with cubic bezier from `(50%, 0%)` to `(50%, 100%)` with control points creating S-shape
- `strokeWidth: 80px`, `stroke: #c0bcb6`, `fill: none`
- Static element, present on all cream scenes

**Barcode Ornament** → handled in create-animation
- SVG pattern: 18 vertical rectangles of varying width (1–4px), heights alternating 28–36px, `fill: #1a1a1a`
- Total dimensions: `width: 18%`, `height: 6%` of canvas, top-right position
- Static decorative element

**3D Emojis (Clown, Sunglasses)** → handled in create-animation
- Use native Apple emoji rendered via `<span>` with `font-size` scaling, or PNG exports
- Depth layers: focal instance at `opacity: 1, filter: none`; peripheral instances at `opacity: 0.2–0.3, filter: blur(4–8px)`

### Social Screenshots

**Instagram Profile Card** → handled in create-animation
- `<img>` or recreated UI component mimicking dark-mode Instagram profile
- Rendered as floating card: `border-radius: 16px`, `box-shadow: 0 0 40px rgba(255,255,255,0.08)`
- Perspective tilt: `transform: perspective(800px) rotateX(5deg)`

---

## 4. Animation Map

| Motion from Analysis | Toolkit Component | Spring Preset | Start Frame | Duration (frames @24fps) |
|---|---|---|---|---|
| Word-by-word pop-in (supporting text) | `CharStagger` | `snappy` | 0 | 5 per word, stagger 4f |
| Red keyword slam (scale 2–3x → 1x) | `SplitReveal` (scale mode) | `slam` | 12 | 5–8 |
| Red keyword color-reveal (#f5c8c8 → #e02020) | `SplitReveal` (color interpolate) | `gentle` | 5 | 12 |
| 3D object elastic entrance (scale + slide) | `ArcEntrance` | `elastic` | 0 | 10–12 |
| 3D object idle float (Y +/-8px, period 50f) | `WaveDistort` or manual `Math.sin(frame/50)*8` | — | continuous | continuous |
| Emoji stagger-scatter (drop + bounce) | `StaggerGrid` | `wobbly` | 0 | 8 per item, stagger 3f |
| Card drop-from-above with swing | `MaskExpand` + manual rotation | `wobbly` | 0 | 12 |
| White circle mask expand | `MaskExpand` | `snappy` | 0 | 8 |
| Instagram card 3D flip-in (rotateX 90° → 5°) | `PerspectiveTilt` | `heavy` | 0 | 15 |
| Briefcase 3D rotate-in (rotateY -90° → -15°) | `PerspectiveTilt` | `heavy` | 0 | 15 |
| List items slide-in-left stagger | `CharStagger` | — easing out | 12 | 6 per item, stagger 6f |
| Butterfly fly-in from right + rotation | `PathFollower` | — easing-out-quad | 10 | 10 |
| Red backglow expand (0 → 80px radius) | `GlitchSlice` (glow layer) | — linear | 3 | 8 |
| Halftone businessman breathing (scale 1.0–1.02) | manual `Math.sin(frame/30)*0.01+1` | — | continuous | continuous |
| Wing flutter scaleX oscillation | manual `Math.sin(frame/8)*0.1+1` | — | continuous | continuous |
| Emoji bokeh idle slow drift (Y +2px/frame) | manual translate | — | continuous | continuous |
| Hard-cut scene transition | scene-level, no component | — | last frame | 1–2 |
| Punch-zoom pre-cut (scale 1.0 → 1.05) | manual `interpolate` | — | -3 before cut | 3 |

---

## 5. Effects Stack

### Dots (Halftone Pattern)
- Apply to: businessman silhouette illustration on dark scenes
- Parameters: `dotSize: 3–6px`, `dotColor: #ffffff`, `spacing: 6–8px`
- Mask to SVG silhouette shape

### Bokeh (Depth of Field)
- Apply to: peripheral emoji instances (clown scene, sunglasses scene)
- Parameters: `blur: 4–8px`, `opacity: 0.20–0.40`
- Focal center emoji: `blur: 0`, `opacity: 1.0`

### Ghost (Echo Duplicate)
- Apply to: "Hit the DM button" scene text
- Parameters: `offset: { x: 5, y: 3 }`, `opacity: 0.20`, `color: inherit`
- Creates motion-blur illusion at rest

### LightLeak (Red Backglow)
- Apply to: red accent words on dark scenes (content, DM, growth, audience)
- Parameters: `color: #e02020`, `radius: 80–200px`, `opacity: 0.25–0.35`, positioned centered behind word
- Implementation: `radial-gradient(circle, rgba(224,32,32,0.3) 0%, transparent 70%)` as absolute-positioned `<div>`

### Vignette
- Apply to: all dark scenes
- Parameters: `spread: 60%`, `color: rgba(0,0,0,0.7)`, radial gradient from transparent center to black edges
- Intensity: moderate — center of screen remains readable

### Grain
- Apply to: cream scenes only
- Parameters: `opacity: 0.03–0.05`, `size: 1px`, `animated: false`
- Adds tactile warmth to the flat cream background

---

## 6. Camera

### Cream Scenes — Static, Object-Driven Motion
No camera movement. All sense of motion comes from element entrances and exits. Objects float on noise-based Y oscillation (`Math.sin(frame/50) * 8`) after entering. The static camera lets the 3D objects read clearly against the flat cream.

### Dark Scenes — Static, Depth via Effects
No camera movement. Depth is simulated via:
- Vignette darkening the edges
- Red backglow creating a light source behind accent words
- Wireframe grid at 15% opacity reading as receding background plane

### Card / Screenshot Scenes — Perspective Tilt (Scene-Level)
For Instagram profile card (scene 9) and pinned note card (scene 6):
- `transform: perspective(800px) rotateX(5–10deg)` applied to the card element
- The tilt is a static hold after entrance — no animated tilting during the scene hold
- On entry, `PerspectiveTilt` animates rotateX from 90° or -90° to the final resting angle using `heavy` spring

### Scene Transitions — Hard Cut (No Camera Easing)
Cut occurs at frame boundary. No dissolve, fade-to-black, or easing. The only exception: occasional `scale: 1.0 → 1.05` punch-zoom in the last 3 frames before cut, used on ~5% of transitions to add punch energy.

---

## 7. Scene Structure

Template follows strict **CREAM → DARK → CREAM → DARK** alternation. Never two same-tone scenes in a row.

### Beat Template Per Scene (convert 25fps source → 24fps: multiply frame counts by 0.96)

```
f 0     : Background is already set (no fade-in — hard cut arrival)
f 0–5   : Supporting text fades in (opacity 0→1, Y +15px→0), easing ease-out, 5f
f 5–12  : Red keyword enters last — slam-scale from 2x or 3x to 1x, slam spring, 6–8f
f 12–20 : Full layout holds — all elements visible, idle animations active (float, breathing)
f 20    : Hard cut to next scene (1–2f)
```

### Standard Scene Durations

| Scene Type | Source Duration | @24fps equivalent |
|---|---|---|
| Hook / Hero scene | 2s | 48f |
| Standard pitch scene | 1.5–2s | 36–48f |
| Object metaphor scene | 2s | 48f |
| Text-only dark scene | 1–1.5s | 24–36f |
| CTA / closing scene | 2–3s | 48–72f |

### Scene Sequence Template (30s total = 720f @24fps)

| Scene # | Type | Content Pattern | Background | Duration |
|---|---|---|---|---|
| 1 | Hook-Object | 3D object + 2-line text (supporting + keyword) + decorative grid | LIGHT | 48f |
| 2 | Dark-Figure | Halftone character + white circle head with question + hero keyword below | DARK | 48f |
| 3 | Dark-Minimal | 2-word inline text: modifier (white) + keyword (red glow) | DARK | 24–36f |
| 4 | Cream-Chaos | S-curve ribbon + scattered emoji (depth layers) + inline text + keyword | LIGHT | 48f |
| 5 | Dark-Object | Wireframe grid + 3D object (rotate-in) + stacked 3-line text | DARK | 48f |
| 6 | Cream-Card | S-curve ribbon + pinned note card (drops in) + staggered list items | LIGHT | 48f |
| 7 | Cream-Brand | Brand wordmark (gradient) + 3-word sentence with center keyword | LIGHT | 48f |
| 8 | Cream-Reveal | 2-line centered text + color-reveal keyword (ghost→full red) | LIGHT | 48f |
| 9 | Dark-Screenshot | Profile card (perspective flip-in) + float idle | DARK | 48f |
| 10 | Cream-Object | 3D object entry + 2-line text (supporting + slam keyword) | LIGHT | 48f |
| 11 | Cream-Emoji | S-curve ribbon + single hero emoji + short text | LIGHT | 24–36f |
| 12+ | Loop / CTA | Repeat hook scenes or deliver final CTA with Ghost echo effect | DARK | 48–72f |

---

## 8. Mood & Best For

### Mood Keywords
`aggressive` · `dual-tone` · `sales-pitch` · `fast-paced` · `high-contrast` · `editorial` · `pop-art` · `3d-objects` · `red-accent` · `word-by-word` · `hard-cuts` · `neon-glow`

### Design Principles Applied
1. **Dual-tone alternation** — cream/black rhythm prevents visual fatigue and creates tension
2. **One red keyword per scene** — forces the eye to the conceptual anchor every cut
3. **Word-by-word text sync** — maintains attention across the entire narration track
4. **3D objects as metaphors** — lightbulb=ideas, briefcase=money, keyboard=work; lets visuals carry meaning without explanation
5. **Hard cuts only** — maintains urgency; slow transitions would break the sales energy
6. **Looping structure** — hook repeats for reinforcement; the second pass lands harder
7. **Depth via blur/opacity** — emoji scatter scenes gain visual richness without a real 3D camera

### Best For
- Agency or freelance service promotional reels
- Social media growth marketing / coaching offers
- Video editing, design, or creative service ads
- SaaS or productivity tool promotional shorts
- Persuasive pitch content with a clear antagonist (the "problem") and protagonist (the "solution")
- Before/after comparison narratives
- Any content where the script has one key word per sentence that carries the argument

### Not Ideal For
- Long-form educational content (pace is too aggressive for complex information)
- Luxury/premium brand aesthetics (the slamming energy reads "hustle" not "refined")
- Content without a clear sales argument or problem/solution arc
- Audiences sensitive to rapid scene alternation (the hard cuts are jarring by design)
