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

---

## Iteration Learnings (AB1)

### Background Strategy
Use **ONE dominant background** for 60-80% of scenes (preferably `#0d1117` dark). Reserve alternate bg (blue gradient or pastel) for maximum 1-2 accent scenes. Avoid 3+ different backgrounds — it fragments visual identity.

### Icon Roles
- **3D icons** in this template are **accent-sized** (80-150px) inline with text, NOT 400px hero blocks
- Only use hero-sized (300-500px) for opening/closing visual statements
- Service label icons: 60px max, inline left of label text

### Text Positioning
- Value-prop cards: use **Mode A** (lower-third text + hero visual above)
- CTA/Brand reveal scenes: use **Mode B** (center-frame text, icon inline)
- Data chart scenes: chart IS the hero (Mode B), text embedded below chart

### Container Shapes
Add **rounded rect containers** (borderRadius 24px, border 2px `#3a7bd5`) around service labels and CTA text. Add **underline accent** (3px `#f5d616`) below headline for emphasis.

### Data Viz
Bar charts and line charts must be LARGE (min 960px height, 864px width). Counter numbers use font-size 96px minimum. Labels on bars directly, not as separate floating text.

### Scene Transitions (AB2)
- Hero elements MORPH between scenes (shape transform, not cross-fade)
- If elements too different: EXIT hero1 rapidly (scale→0.3, 4fr) THEN enter hero2
- Never show two hero visuals simultaneously during overlap

### Mode B Checklist (AB2)
- All text lines must be in safe zone AND visible (test at peak frame)
- When icon inline LEFT, text `left: max(320, iconRight+20)`
- Always fill the BASSE band (y=1200-1800) with counter, decorative line, or tags
- Ghost text opacity minimum 0.04 (0.03 is invisible after MP4 compression)

*Source analysis: `references/pinterest/analyses/agency-promo-bold.json` | Reference video: `motion_11.mp4` | 14 scenes, 30s, 30fps source → adapted for 1080×1920, 24fps Remotion*

### Hook Scene Text Timing (AB3)
Headlines in hook scenes (S1) MUST have `delay: 0-2`, NOT `delay: 4+`. Dead air at the start = viewer scroll-away. Sub-headlines can have delay 6-10.

### Scene Overlap Guard (AB3)
When scenes overlap (4 frames), exiting scene text fades to opacity 0 within 2 frames. Prevents text collision between outgoing and incoming content.

### Feature Tag Sizing (AB4)
Decorative tags in lower zone: **min 22px font, opacity 0.5+**. 18px at mobile resolution becomes illegible after MP4 compression.

### Dashboard Data Viz Layout (AB4)
Recommended layout for data-heavy scenes: donut/pie (300px diameter, upper) → metric cards (2 bordered containers, middle) → trend sparkline (lower). Fills 50%+ frame height naturally.

### Container Shape Selection (AB5)
- **CTA keywords**: pill container (`borderRadius: 999`)
- **Service labels**: rounded rect (`borderRadius: 24`)
- **Stat counters**: no container, just large font

### Icon Style (AB3-AB5)
Accent icons (≤150px) should be **stroke-only** (`strokeWidth: 2-3, fill: "none"`). Reference uses thin line-art, not filled SVGs. Hero icons (300px+) may use subtle gradient fills.

### Arc Decorator (AB3-AB5)
Add curved arc strokes as text decorators — half-circle or 270° arc framing text. Animate with progressive draw-on (interpolate strokeDashoffset). Width: 2px, color: ACCENT or WHITE at 0.4 opacity.

### Camera Open vs Headline Independence (AB6)
Headline text with `delay=0` gets hidden by camera open blur (6px). Fix: place headline in a separate layer OUTSIDE the camera blur `AbsoluteFill` wrapper. Apply only position transforms (wX, wY) to headline, NOT the blur. This makes text readable at frame 1 while background still has cinematic blur entry.

### Mode B CTA — Fill Full Frame (AB6)
After counter+label (~y=700), add minimum 2 elements in y=800-1800: feature tags row, decorative line + tagline, or secondary stat. Never leave 50%+ of CTA scene as empty gradient.

### Star Rating Bar Chart Pattern (AB6)
Effective data viz: 5 bars for 1-5★, small-to-dominant progression, last bar gold accent with glow border, others blue gradient. Star symbols (★) as x-axis labels. Skewed distribution creates strong visual impact.

### Hook Headline Animation (AB7)
Use `interpolate` (not `SplitReveal`) for the FIRST headline word in hook scenes. Pattern: `translateY: interpolate(fl, [0, 6], [30, 0])` + `opacity: interpolate(fl, [0, 3], [0, 1])`. SplitReveal's spring takes 3+ frames to produce visible motion — too slow for frame-1 readability. SplitReveal remains for sub-headlines at delay 6+.

### Mode B Vertical Spacing (AB7)
Stack CTA elements with 120px minimum gaps: pill text (y~910) → counter (y~1150) → tags (y~1300) → decorative line (y~1420) → tagline (y~1500). Tight spacing causes text overlap at render.

### Confirmed Patterns (AB4+AB7)
- **Dashboard layout**: donut (300px) + 2 metric cards + sparkline — works reliably for data scenes
- **Arc decorator**: 270° stroke curve adds visual sophistication, confirmed across AB5-AB7
- **Stroke-only icons**: lighter visual weight, better match to reference style
