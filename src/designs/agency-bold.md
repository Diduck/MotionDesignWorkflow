# Agency Promo Bold

**Visual type:** `mixed` — 3D rendered icons (AI) + bold typography shapes (SVG)

**Mood:** Corporate-confident, fast-paced sales pitch — bold uppercase slams and aggressive zoom transitions project agency authority in every 2-second card.

---

## Palette

| Role | Hex | Usage |
|------|-----|-------|
| `DARK` | `#0d1117` | Primary dark background (intro, chart scenes) |
| `LIGHT` | `#f0ede8` | Talking-head segment background, label banner text bg |
| `ACCENT` | `#f5d616` | Emphasis keywords in headlines, bottom banner bars |
| `WHITE` | `#ffffff` | Primary headline text, line chart strokes, label text |
| `TX_DARK` | `#1a3a8a` | Navy blue — solid bg for illustration scenes, service-label text |
| `SUBTLE` | `#3a7bd5` | Mid-blue — gradient start point, people icons, secondary CTA |

**Additional tones used in scenes (not in the base 6):**
- Orange warm accent `#d4804a` — service listing background
- Teal dark `#0a2820` — expert team scene
- Pastel gradient `#b5d6c8 → #e8c9b8` — agency title reveal scene
- Blue gradient `linear-gradient(180deg, #3a7bd5, #8ec5fc)` — informational scenes

---

## Typography

### Primary — Oswald (Google Fonts)
- **Weights:** 700 (Bold)
- **Usage:** All uppercase italic headlines, 80–120px equivalent, with 3D extrusion shadow
- **Why:** Condensed proportions let 4-word stacks dominate the vertical frame; italic slant creates forward momentum; the weight reads instantly at thumb-scroll speed

### Secondary — Inter (Google Fonts)
- **Weights:** 400 (Regular), 700 (Bold)
- **Usage:** Subheadings at 40–56px, service label banners, watermark text, any non-headline copy
- **Why:** Neutral clarity for information density; contrasts with Oswald's aggression; Inter 700 doubles as a clean alternative when italic would be too loud

**Hierarchy rules:**
- 2–4 word phrases per scene maximum
- Keywords in `#f5d616` yellow, surrounding words in `#ffffff` white
- Text dominates the upper 40% of the 1080×1920 frame
- Long diagonal cast shadow on headline: `x: 4, y: 4` per character, extends to frame edge at ~45°

---

## Elements & Assets

### 1. Dot-Matrix / Carbon-Fiber Texture
- **Type:** Texture/pattern on dark backgrounds
- **How to create:** Use `Dots` effect from `lib/effects.tsx`
  - `size: 1px`, `spacing: 4px`, `opacity: 0.12`, `color: #ffffff`
  - Renders as subtle perforated grid, like carbon fiber weave

### 2. Blueprint Grid Overlay
- **Type:** Texture/pattern on blue and dark scenes
- **How to create:** SVG `<line>` grid drawn in JSX — horizontal and vertical lines at 40px intervals, `stroke: #ffffff`, `strokeWidth: 0.5`, `opacity: 0.08`
- Applied as a fixed `<svg>` layer at Z1 above background

### 3. 3D Rendered Icons — target/bullseye
- **Type:** Real image asset → handled in create-animation (provide AI-generated asset)
- **Image generation prompt:**
  > "3D rendered bullseye target icon with arrow lodged in center, glossy plastic material, vibrant red and white rings, slight emoji-style exaggeration, isolated on transparent background, clean studio lighting, no shadows, 512x512, PNG"

### 4. 3D Rendered Icons — people silhouettes / team figures
- **Type:** Real image asset → handled in create-animation (provide AI-generated asset)
- **Image generation prompt:**
  > "3D rendered group of three business professional figurines in suits, glossy cartoon-ish style similar to emoji 3D objects, standing on flat colored circles (red, green, blue), slightly stylized proportions, isolated transparent background, clean studio lighting, 512x512, PNG"

### 5. 3D Rendered Icons — magnifying glass
- **Type:** Real image asset → handled in create-animation (provide AI-generated asset)
- **Image generation prompt:**
  > "3D rendered magnifying glass icon, glossy blue and white, emoji-style cartoon proportions, lens with slight refraction shimmer, isolated transparent background, clean studio lighting, 512x512, PNG"

### 6. 3D Rendered Icons — growth bar chart / line chart
- **Type:** Real image asset → handled in create-animation (provide AI-generated asset)
- **Image generation prompt:**
  > "3D rendered ascending bar chart icon with colorful bars (blue, teal, green, yellow), glossy plastic material, emoji-style, white background-free transparent PNG, studio lighting, 512x512"

### 7. Flat Illustration — Businessmen team
- **Type:** Real image asset → handled in create-animation (provide AI-generated asset)
- **Image generation prompt:**
  > "Flat vector illustration of three businessmen in suits standing with arms crossed, minimal geometric style, navy and grey color palette, solid colored circular platform under each figure (red green blue), clean white space around them, digital marketing agency style, 1024x600, PNG transparent background"

### 8. Social Media Icons (Facebook, Instagram, YouTube)
- **Type:** Icon — handled in create-animation (use official brand SVG assets or react-icons)
- **Note:** Render each at ~120×120px with `PerspectiveTilt` applied for subtle 3D rotation effect

### 9. White Service Label Banners
- **Type:** Shape — handled in create-animation
- **How to create:** Plain `<div>` with `background: #ffffff`, `padding: 12px 32px`, `borderRadius: 4px`, blue text in Inter 700
- Stack 4–6 vertically with 16px gap; animate with `MaskExpand` from right

### 10. Persistent Brand Watermark (top-right)
- **Type:** Shape/text — handled in create-animation
- **How to create:** Fixed-position element at `top: 48px, right: 48px` — gold square `#f5d616` 64×64px with 2-letter monogram in Inter 700 dark navy centered

### 11. Line-Drawn Charts (Growth, Top Bar)
- **Type:** Shape — handled in create-animation (SVG paths)
- **How to create:** SVG `<path>` for axes + ascending zigzag data line; animate via `PathFollower` component

### 12. Long Diagonal Cast Shadow on Text
- **Type:** CSS effect — handled in create-animation
- **How to create:** CSS `filter: drop-shadow()` or stacked `<text>` layers with incremental `translate(1,1)` per step, color `rgba(0,0,0,0.4)`, count: 8 steps at 45° — creates 3D extrusion illusion

---

## Animation Map

| Motion | Toolkit Component | Spring Preset | Timing |
|--------|-------------------|---------------|--------|
| Headline entry (line-by-line slam) | `KineticLine` | `slam` | frame 0, 0.1s stagger per line |
| Headline entry (char stagger) | `CharStagger` | `snappy` | frame 0, 0.05s per char |
| Headline per-line reveal | `SplitReveal` | `snappy` | frame 0, 0.1s stagger, direction: left |
| 3D icon scale-up entrance | `ArcEntrance` | `elastic` | +0.3s after headline (7 frames at 24fps) |
| Social media icon group pop-in | `StaggerGrid` | `elastic` | +0.3s after headline, 0.1s stagger |
| Service label banners cascade | `MaskExpand` | `snappy` | 0.15s stagger per label, direction: right |
| Businessman figures staggered entry | `ArcEntrance` | `elastic` | 0.15s stagger per figure, from bottom |
| Line chart draw | `PathFollower` | `gentle` | 0.8s total duration, left-to-right |
| Bar chart grow-up | `StaggerGrid` | `snappy` | 0.1s stagger per bar, from bottom |
| Counter "40+" number roll | `CounterRoll` | `heavy` | 0.6s duration, +0.2s after banner entry |
| 3D text agency title reveal | `SplitReveal` + `PerspectiveTilt` | `slam` | per-line, rotateX 20→0 |
| Diagonal stripe wipe transition | `MaskExpand` | `snappy` | 0.3s, angle: 45deg |
| Zoom-to-icon exit | custom `scale` interpolation | `eAccel` | scale 1→8, 0.4s (10 frames at 24fps) |

---

## Effects Stack

| Effect | Parameters | When to Use |
|--------|-----------|-------------|
| `Dots` | `size: 1, spacing: 4, opacity: 0.12, color: #ffffff` | All dark `#0d1117` background scenes — adds carbon-fiber texture |
| `Ghost` | `radius: 20, opacity: 0.3, color: #ffffff` | Behind headline text on dark backgrounds — soft glow for readability |
| `Vignette` | `intensity: 0.4, radius: 0.8` | All gradient background scenes — darkens edges, focuses center |
| `Grain` | `opacity: 0.04, animated: false` | Orange `#d4804a` service-listing scene — reinforces paper texture |
| `ChromaticAberration` | `offset: 2, opacity: 0.6` | Zoom-to-icon exit frame only — adds visual distortion during aggressive scale |
| `LightLeak` | `opacity: 0.15, color: #8ec5fc` | Blue gradient scenes (`#4a5f8a → #7b8fba`) — adds soft cinematic warmth |

**Do not stack more than 3 effects simultaneously.** Priority order: Vignette always on, Dots/Grain as needed, Ghost only behind headlines on dark.

---

## Camera

### Entry (first 0.25s / 6 frames)
- `scale: 1.0` static — no entrance zoom for graphics scenes
- Camera is already at rest when scene begins (transition happened in previous scene's exit)
- `noise2D` wander: **disabled** — this template uses static camera, zero drift
- `amplitude: 0, frequency: 0` for all hold phases

### Hold (middle 1.0–2.0s / 24–48 frames)
- Perfectly static center frame — `translateX: 0, translateY: 0, scale: 1.0`
- No noise2D wandering — composure is part of the bold, assertive aesthetic
- Only movement comes from animated elements within the static frame

### Exit — Zoom-to-Icon Wipe (0.4s / ~10 frames)
- `scale: interpolate(exitProgress, [0, 1], [1, 8], { easing: eAccel })`
- `transformOrigin` set to the center of the scene's focal icon element
- Apply `ChromaticAberration` ramping `opacity: 0 → 0.6` during zoom
- Apply radial blur via `style: { filter: blur(${exitProgress * 20}px) }` at peak

### Exit — Diagonal Stripe Wipe (0.3s / 7 frames, alternate transition)
- `MaskExpand` with `angle: 45deg`, `color: #000000`, `easing: snappy`
- Used specifically for the Agency Title Reveal scene (#10)

### Talking-Head Scenes
- No camera animation whatsoever — pure static frame placeholder
- These are real-footage segments; show a solid background with lower-third text overlay instead if replicating in Remotion

---

## Scene Structure

### Standard Value-Prop Card (48 frames / 2s at 24fps)

```
Frame 0–4   (0.0–0.17s): Scene cut — previous exit complete, bg and grid overlay appear instantly
Frame 0–8   (0.0–0.33s): Headline entrance (KineticLine slam or SplitReveal)
Frame 8–14  (0.33–0.58s): Icon/visual entrance (ArcEntrance elastic)
Frame 14–36 (0.58–1.5s) : HOLD — all elements static, full readability
Frame 36–48 (1.5–2.0s) : Exit — zoom-to-icon scale 1→8 with eAccel + ChromaticAberration
```

### Extended Value-Prop Card (72 frames / 3s at 24fps)

```
Frame 0–6   (0–0.25s)  : Background + Z1 grid appear
Frame 0–10  (0–0.42s)  : Headline entrance
Frame 10–18 (0.42–0.75s): Icon/chart entrance
Frame 18–24 (0.75–1.0s): Secondary element (sub-label, counter, chart line continuation)
Frame 24–56 (1.0–2.33s): HOLD
Frame 56–72 (2.33–3.0s): Exit zoom or stripe wipe
```

### Service Listing Scene (60 frames / 2.5s at 24fps)

```
Frame 0–4  : Orange bg + subtle Grain effect appear
Frame 4–40 : Labels cascade in via MaskExpand, 0.15s (4 frame) stagger each (6 labels = frames 4–28)
Frame 40–48: All labels visible — hold
Frame 48–60: Rapid zoom-pan exit (scale 1→3 + translateY -200) creating motion blur
```

### Full Sequence Pattern (approximate, 30s reel)

| # | Type | Frames | Duration |
|---|------|--------|----------|
| 1 | Dark Intro (fade-in) | 24 | 1.0s |
| 2 | Value-Prop Card | 60 | 2.5s |
| 3 | Value-Prop Card | 48 | 2.0s |
| 4 | Value-Prop Card | 60 | 2.5s |
| 5 | Talking Head placeholder | 96 | 4.0s |
| 6 | Value-Prop Card | 48 | 2.0s |
| 7 | Value-Prop Card | 60 | 2.5s |
| 8 | Service Listing | 60 | 2.5s |
| 9 | Talking Head placeholder | 96 | 4.0s |
| 10 | Data Chart scene | 72 | 3.0s |
| 11 | Agency Title Reveal | 72 | 3.0s |
| 12 | Talking Head placeholder | 120 | 5.0s |

**Total: ~720 frames / 30s**

### Z-Layer Composition (per scene)

| Z | Content | CSS |
|---|---------|-----|
| Z0 | Background gradient or solid color | `zIndex: 0` |
| Z1 | Dot-matrix Dots or blueprint grid SVG | `zIndex: 1, opacity: 0.10–0.15` |
| Z2 | Main icon/illustration, centered | `zIndex: 2` |
| Z3 | Headline text with drop shadow | `zIndex: 3` |
| Z4 | Watermark logo, fixed top-right | `zIndex: 4, position: fixed` |

---

## Mood & Best For

**Mood keywords:** `corporate-bold` · `agency-promo` · `fast-paced` · `3d-icons` · `zoom-transitions` · `uppercase-italic` · `sales-pitch` · `data-visualization` · `B2B` · `carousel-format`

**Best for:**
- Digital marketing agency self-promotion reels
- Service showcase / feature carousel videos
- Company intro / investor pitch teaser
- B2B marketing content with rapid-fire value propositions
- LinkedIn or Instagram Reels for professional services brands
- Any content where authority and momentum matter more than subtlety

**Avoid using this template for:**
- Luxury/lifestyle brands (too aggressive)
- Educational long-form (too dense)
- Emotional storytelling (no room for nuance)
- Any brand requiring visual restraint or minimalism

---

*Source analysis: `references/pinterest/analyses/agency-promo-bold.json` | Reference video: `motion_11.mp4` | 14 scenes, 30s, 30fps source → adapted for 1080×1920, 24fps Remotion*
