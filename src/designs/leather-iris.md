# Dark Leather Iris — Design Template

**Visual type:** `ai-image` — 3D faceless humanoid figure

**Mood:** Conspiratorial → Empowering. Mystery that resolves into clarity. Like being let in on a secret.
Dual-polarity kinetic typography alternating dark leather scenes (tension/mystery) with bright spotlight scenes (release/empowerment). The red eye icon is the structural spine — it opens as a transition, closes between beats, and emits a laser beam as the dramatic apex.

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| `dark_bg` | `#0a0a0a` | Dark scene base, near-black |
| `light_bg` | `#d8d4ce` | Light scene base, warm gray |
| `spotlight` | `#f0ece6` | Radial spotlight center, also text-on-dark |
| `accent` | `#e03028` | Keywords, eye iris, laser beam, decorative bars |
| `accent_soft` | `#d86070` | Repeated keyword at softer/contemplative moments |
| `dark_red_glow` | `#8b1a1a` | Ambient glow behind red elements on dark scenes |

**Supporting tones (not primary palette but needed):**
- Text on dark: `#f0ece6` (spotlight white)
- Text on light: `#1a1a1a`
- Ornament stroke: `#2a2a2a`
- Question mark gray: `#4a4a4a`
- Eye sclera: `#f5f5f0`
- Pupil: `#1a0808`

---

## Typography

### Primary — Inter (Google Fonts)
- **Weights:** 800 or 900
- **Style:** Lowercase, geometric, tight letter-spacing
- **Use for:** Keywords (the giant red words — "opportunities", "creating", "SECRET")
- **Why:** Maximum visual mass at extreme sizes. Inter 900 at 140–180px fills the frame width without losing legibility. Geometric shapes mirror the eye icon's clean geometry.

### Secondary — Inter (same family, different weight)
- **Weight:** 400
- **Style:** Lowercase, neutral
- **Use for:** Connector words ("the more", "you", "start", "nobody", "tell you")
- **Size:** 40–60px (roughly 1/3 of keyword size)
- **Why:** Single-family system keeps it editorially disciplined. The extreme weight contrast (900 vs 400) creates the 2-level hierarchy without needing a second typeface. If variation is desired, swap secondary for **Playfair Display** italic at weight 400 for a dark-luxury editorial feel.

**Sizing rules at 1080px wide:**
- Keywords: 140–180px, weight 900, color `#e03028`
- Connectors: 40–60px, weight 400, color = `#f0ece6` (dark scenes) or `#1a1a1a` (light scenes)
- Stamp/SECRET: Uppercase, outlined stroke variant, slight distress offset

---

## Elements & Assets

### EyeIcon
- **Type:** SVG shape (built in component)
- **Handled in:** create-animation
- **Geometry:** Almond/vesica-piscis sclera (~300×140px at 1080w), red circle iris (~110px diameter), dark pupil (~50px diameter)
- **Colors:** Sclera `#f5f5f0`, iris `#e03028`, pupil `#1a0808`
- **States:** Closed (0px-height slit), Half-open, Full-open, Pulsing
- **Note:** Used both as standalone motif and as iris-wipe transition mechanism

### LaserBeam
- **Type:** div (built in component)
- **Handled in:** create-animation
- **Geometry:** ~80px wide, extends from eye center to bottom edge of frame (~1780px at 1920h)
- **Color:** `#e03028` with box-shadow glow `0 0 15px #e03028`
- **Transform origin:** top of beam (eye pupil position)

### LeatherTexture
- **Type:** Background texture
- **Creation method:** Generate with CSS — use a `radial-gradient` pattern layered with a noise SVG filter (`feTurbulence` baseFrequency `0.65`, type `fractalNoise`, numOctaves 3), blend mode `multiply` over `#1a1816`. Alternatively tile a real leather grain PNG at 50% opacity over `#0a0a0a`. The texture should read as tactile grain without being distracting — visible at close range, atmospheric from distance.
- **Dark scene use:** Full bleed, opacity 0.6–0.8
- **Light scene use:** Very faint through overexposed wash, opacity 0.05–0.1

### AsteriskOrnament
- **Type:** SVG shape (6-pointed asterisk)
- **Handled in:** create-animation
- **Size:** ~120×120px
- **Style:** Stroke only, `#2a2a2a`, stroke-width 3px, no fill
- **Placement:** Top-right corner + bottom-left corner (opposite diagonal pair)
- **Behavior:** Persistent across all light scenes, not present on dark scenes

### QuestionMarkFloat
- **Type:** Text glyph or SVG
- **Handled in:** create-animation
- **Size:** 160–220px, various sizes for depth illusion
- **Style:** Outlined stroke only, `#4a4a4a`, no fill — matches asterisk visual language but darker mood
- **Count:** 4–5 instances, scattered positions
- **Behavior:** Persistent across all dark scenes, not present on light scenes
- **Depth layering:** Larger = closer (Z4), smaller = farther (Z1), opacity scales with size

### RedDotArray
- **Type:** div circles
- **Handled in:** create-animation
- **Count:** 6 circles, ~30px diameter each
- **Color:** `#e03028` with `box-shadow: 0 0 15px #e03028`
- **Arrangement:** Semicircle arc above figure, radius ~150px from arc center
- **Use:** One scene only (figure-reveal), used for maximum surveillance aesthetic impact

### FacelessFigure
- **Type:** Image (AI generated)
- **AI prompt:** `3D render, full-body humanoid figure in tailored matte black suit, standing facing forward, face is a smooth featureless pale white mask with no eyes nose or mouth, dramatic bottom-rim lighting with deep red ambient glow, pitch black background, photorealistic octane render, cinematic, full-length portrait, centered composition, slight desaturation`
- **Placement:** Bottom-center, figure occupies lower 60% of frame
- **Use:** One scene only (scene 3, "figure-reveal")
- **Alpha/masking:** Should be on transparent background if possible; if not, use `mix-blend-mode: screen` or `luminosity`

---

## Animation Map

### Keyword Slam (every keyword entry)
- **Toolkit:** `KineticLine` or direct spring on `scale`
- **Spring:** `slam` (stiffness 400, damping 22, mass 0.3)
- **Motion:** `scale(0) → scale(1)`, transform origin center
- **Hold:** 1–2s at full scale before cut
- **Overshoot:** ~5% intentional bounce built into slam spring

### Connector Fade-Slide (every connector word)
- **Toolkit:** `SplitReveal` or direct spring on `opacity` + `translateY`
- **Spring:** `snappy`
- **Motion:** `opacity 0→1` + `translateY(-20px → 0)`
- **Delay:** 150ms after keyword lands

### IrisWipe (signature transition)
- **Toolkit:** `MaskExpand` (horizontal axis)
- **Spring:** Custom — clipPath width `0% → 100%` over ~12 frames (0.5s)
- **Iris scale:** `elastic` spring on the iris circle, begins after sclera is at ~30% width
- **Close:** Reverse MaskExpand over ~7 frames (0.3s)

### BeamDrop (one-time apex moment)
- **Toolkit:** `MaskExpand` (vertical, inverted) or direct `scaleY`
- **Spring:** `heavy` (stiffness 200, damping 20, mass 1.5)
- **Transform origin:** `top center` (eye pupil)
- **Motion:** `scaleY(0) → scaleY(1)`, ~20 frames (0.8s)
- **Glow pulse:** `box-shadow` animates `0px → 20px blur` on 36-frame sine cycle after beam fully extends

### QuestionDrift (ambient, dark scenes)
- **Toolkit:** `WaveDistort` or manual `noise2D`
- **Amplitude:** 2px XY
- **Frequency:** 0.5Hz
- **Opacity:** Oscillates `0.3 → 0.6` on independent sine, 3s period
- **Each glyph:** Unique phase offset so they don't move in sync

### AsteriskSpin (ambient, light scenes)
- **Toolkit:** Direct `rotate` driven by `useCurrentFrame()`
- **Speed:** 30deg/s = `frame/24 * 30` degrees
- **Drift:** `noise2D` on X/Y, amplitude 5px, frequency 0.3Hz
- **Per-asterisk:** Different rotation direction (one CW, one CCW) for visual interest

### RedDot Cascade (figure scene only)
- **Toolkit:** `StaggerGrid`
- **Entry:** `opacity 0→1` per dot, 100ms stagger between each
- **Order:** Top of arc first, radiating outward to sides
- **Post-entry pulse:** Scale `1.0→1.08→1.0` on 2s sine cycle, slight phase offset per dot

### FigureReveal (figure scene only)
- **Toolkit:** Direct spring on `translateY`
- **Spring:** `gentle` (smooth, no bounce)
- **Motion:** Enters from ~200px below final position, settles to final position

### CharStagger (title/CTA scenes)
- **Toolkit:** `CharStagger`
- **Use:** Scene 14 (full phrase assembly), scene 17 (finale CTA)
- **Delay:** 40ms per character
- **Motion:** `translateY(30px → 0)` + `opacity 0→1`

---

## Effects Stack

All effects are layered as React components from `lib/effects.tsx` in this order (bottom → top):

### 1. Grain
```
intensity: 0.15
monochrome: true
scope: global (both dark and light scenes)
```
Low-level film grain adds analog warmth. Prevents the flat digital look on both the leather texture and the clean white backgrounds.

### 2. Vignette
```
dark scenes  → intensity: 0.7, radius: radial, color: #000000
light scenes → intensity: 0.4, radius: radial, color: #000000
scope: global, per-scene value
```
Heavy on dark scenes to create the "tunnel focus" / interrogation-room feel. Lighter on light scenes to keep them airy while still grounding the spotlight effect.

### 3. LightLeak (Spotlight)
```
style: center radial gradient
dark scenes  → warm cool-white (#e8e8f0), radius 45% of frame width
light scenes → warm white (#f0ece6), radius 60% of frame width
wander: noise2D on center position, amplitude 3–5px, frequency 0.2Hz
scope: per-scene (parameters change with polarity)
```
This is the core atmospheric element — it defines the "interrogation spotlight" vs "editorial clarity" contrast between the two modes.

### 4. Ghost (white-transition scene only)
```
opacity: 0.1–0.2
scope: scene 7 (white-transition) only
applied to: FacelessFigure element
```
Makes the figure barely visible through the overblown white flash. Cinematic moment of near-erasure.

### 5. RedGlow (dark scenes, accent element atmosphere)
```
implementation: CSS box-shadow or drop-filter on red elements
intensity: 0px → 20px blur, color #8b1a1a
scope: keyword text + RedDotArray on dark scenes
```
Not a lib effect — implement as inline style on red elements. The dark_red_glow `#8b1a1a` bleeds as ambient halo.

---

## Camera

**Global:** Static. No camera zoom. Depth is simulated through element scale, not camera movement.

**Spotlight wander (every scene):**
- Radial gradient center position moves via `noise2D`
- Amplitude: 3–5px
- Frequency: 0.2Hz
- Implementation: Update `background: radial-gradient(circle at ${cx}px ${cy}px, ...)` each frame

**Parallax system (2 layers):**
- Layer 0 — Background texture: Fixed, zero movement
- Layer 1 — Decorative ornaments (asterisks / question marks): Drift at 0.5x camera wander speed

**Per-scene camera behavior:**

| Scene | Camera Note |
|---|---|
| cold-open (0–48f) | Pure static, near-black, no drift yet |
| eye-opens (48–96f) | Spotlight grows from center outward |
| figure-reveal (96–144f) | Red ambient light sweeps from dot positions |
| light scenes (text) | Spotlight slightly wider, more centered than dark scenes |
| dark-secret (480–576f) | Spotlight narrows to vertical strip, matches beam geometry |
| eye-beam (576–672f) | Spotlight collapses to narrow vertical strip tracking beam width |
| finale (960–1032f) | Widest spotlight of all — maximum openness |

---

## Scene Structure (24fps)

Total target: ~43s = 1032 frames. Adapt freely — structure scales to content length.

| # | Label | Frames | Duration | Polarity | Key Action |
|---|---|---|---|---|---|
| 1 | cold-open | 0–48 | 2s | DARK | Fade from black, tease text fragment |
| 2 | eye-opens | 48–96 | 2s | DARK | IrisWipe open — signature intro |
| 3 | figure-reveal | 96–144 | 2s | DARK | Figure slides up, RedDotArray cascade |
| 4 | light-keyword-1 | 144–192 | 2s | LIGHT | Hard cut + white flash. First keyword slam |
| 5 | light-keyword-2 | 192–240 | 2s | LIGHT | Second keyword slam, asterisks appear |
| 6 | dark-phrase-1 | 240–336 | 4s | DARK | Keyword slam + Typewriter connector, QuestionDrift |
| 7 | white-transition | 336–360 | 1s | FLASH | Full white overblown, Ghost figure |
| 8 | light-repeat-1 | 360–432 | 3s | LIGHT | Phrase repetition, softer `#d86070` color |
| 9 | light-cta-1 | 432–480 | 2s | LIGHT | Hook/CTA keyword slams in from left |
| 10 | dark-secret | 480–576 | 4s | DARK | "SECRET" GlitchSlice, Typewriter overlay, beam prep |
| 11 | eye-beam | 576–672 | 4s | DARK | IrisWipe + BeamDrop — apex moment |
| 12 | light-breather | 672–720 | 2s | LIGHT | Transition breath, spotlight expands |
| 13 | eye-full | 720–768 | 2s | DARK | Eye at maximum size, iris pulse throb |
| 14 | light-phrase-full | 768–864 | 4s | LIGHT | CharStagger full phrase assembly, text bleeds edges |
| 15 | dark-repeat | 864–912 | 2s | DARK | Same as scene 6 but complete phrase, no build |
| 16 | light-soft | 912–960 | 2s | LIGHT | `#d86070` soft red, contemplative pace |
| 17 | finale-cta | 960–1032 | 3s | LIGHT | CharStagger CTA, max rotation asterisks, 24f hold |

**Rhythm pattern:** DARK → LIGHT → DARK → LIGHT → DARK → (FLASH) → LIGHT → LIGHT → DARK → DARK → LIGHT → DARK → LIGHT → DARK → LIGHT → LIGHT
Tension builds through DARK accumulation mid-video; LIGHT wins at the end.

**Within-scene text stagger:** 150–300ms (4–8 frames) between word appearances.

**Transition types:**
- Dark → Light: Hard cut with 2-frame white flash (`#ffffff` for 2 frames, then settle to `#d8d4ce`)
- Light → Dark: Hard cut with 2-frame black flash (`#000000` for 2 frames)
- Eye as wipe: IrisWipe open = transition IN, IrisWipe close = transition OUT (used selectively, not every scene)

---

## Mood & Best For

**Emotional arc:** Opens with dread and curiosity (what is watching?), oscillates between ominous whispers and empowering declarations, lands on decisive clarity. The viewer feels like they've been initiated into something.

**Aesthetic references:** Surveillance camera aesthetics + editorial typography. Dystopian title sequence (Black Mirror / Mr Robot) crossed with motivational Instagram reel. The all-seeing eye repurposed from conspiracy iconography into self-help content.

**Tonal keywords:** conspiratorial, surveillance, premium-dark, editorial-clean, dual-polarity, eye-motif, leather-tactile, red-accent-dominant

**Best for:**
- Motivational hooks and secret-reveal content
- Contrarian advice / "what they don't tell you" reels
- Before/after narratives with tension → resolution arc
- Dark-luxury brand storytelling
- Attention-grabbing cold opens (first 3s hook rate very high due to eye motif)
- Personal finance, mindset, entrepreneurship, self-development niches

**Not ideal for:**
- Soft/pastel brand aesthetics
- Comedy or lighthearted content
- Multi-color palette brands
- Videos longer than 60s (alternating pattern becomes formulaic)

---

## Implementation Notes

- The leather texture is **not a photo** — generate procedurally with SVG `feTurbulence` filter or CSS noise. This avoids licensing issues and keeps the asset lightweight.
- The eye icon is **the only illustration** — everything else is typography and geometry. Respect this constraint; adding photography to dark scenes kills the tactile-material quality.
- Text overflowing the frame edge in scene 14 is **intentional** — do not clip or scale down. It signals abundance beyond containment.
- The two decorative motifs (asterisks on light / question marks on dark) must **never coexist** in the same scene. This binary is load-bearing for the polarity system.
- `accent_soft` (`#d86070`) appears only in repetition scenes 8 and 16 — it signals the phrase is becoming internalized rather than surprising. Do not use it for first appearances.

---

## Per-Scene Composition Guide (ITER-LI1)

**LEÇON** : le template ne spécifiait pas la densité visuelle par scène. Les créations étaient trop vides.

### Dark Scenes — Minimum Composition
```
┌─────────────────────────────────┐
│ [Ghost text 350px, opacity 0.04]│  ← Z0 (HAUTE)
│     [EyeIcon 300-350px]         │  ← Z2 (HAUTE/MÉDIANE)
│ [QuestionMark] ... [QM] [QM]   │  ← Z1 (scattered)
│                                 │
│  "connector"                    │  ← Z3 (MÉDIANE)
│  "KEYWORD"                      │  ← Z3 (red, large)
│  "connector"                    │  ← Z3 (MÉDIANE)
│                                 │
│ ─── decorative line ───────     │  ← Z1 (BASSE separator)
│ [red glow gradient ambient]     │  ← Z0 (BASSE fill)
│ [Bokeh] [Dots]                  │  ← Z4 (foreground)
└─────────────────────────────────┘
```

**Minimum elements per dark scene**: Eye icon + 4 question marks + ghost text + 2-3 text blocks + red ambient glow + leather texture + bokeh + dots + decorative separator = **12+ elements**

### Light Scenes — Minimum Composition
```
┌─────────────────────────────────┐
│           [Asterisk ✱]          │  ← Z1 (top-right)
│                                 │
│     [EyeIcon 250px]             │  ← Z2 (HAUTE)
│ [Ghost text faint]              │  ← Z0 (MÉDIANE, behind text)
│                                 │
│  "KEYWORD"                      │  ← Z3 (red, large, center)
│  "connector"                    │  ← Z3 (below)
│                                 │
│ ─── thin rule line ─────────    │  ← decorative (BASSE)
│ [subtle grid dots pattern]      │  ← Z1 (BASSE fill, opacity 0.05)
│ [Asterisk ✱]                    │  ← Z1 (bottom-left)
│ [Bokeh] [Dots]                  │  ← Z4
└─────────────────────────────────┘
```

**Minimum elements per light scene**: Eye icon + 2 asterisks + ghost text + 1-2 text blocks + spotlight gradient + grid/dots pattern + bokeh + thin rule = **10+ elements**

### Visual Density Rules
- **Leather texture** must be visible (opacity ≥ 0.5 on dark, ≥ 0.05 on light scenes)
- **Red ambient glow** on dark scenes: `radial-gradient(circle at [eye position], #8b1a1a 0%, transparent 40%)` opacity 0.2-0.4
- **Thin decorative lines** on all scenes: horizontal or diagonal, 1-2px stroke, opacity 0.1-0.15, positioned in the BASSE zone (y ≈ 1500-1600)
- **Grid dot pattern** on light scenes: subtle dots grid (opacity 0.04-0.08, 40px gap) to fill empty space behind text
- **Question marks** must vary in size (140-220px) AND opacity (0.2-0.6) for depth illusion — the largest are Z4 (foreground, most opaque), smallest are Z1 (background, faintest)

### BASSE Zone Fill (ITER-LI3)
- **Red ambient glow** must extend to y=1700 minimum (not stop at y=1200)
- **Dark scenes** need at least 2 elements below y=1400: ghost text + decorative line or stamp label
- **Light scenes** need at least 1 element below y=1400: ghost text ("MOTIVE", "WHY", etc.) or dot grid
- **Stamp label** on final dark scene: uppercase, letter-spacing 8px, opacity 0.5, y≈1650 (e.g. "NO EXCEPTIONS", "PERIOD.", "WAKE UP")

### Text X-Axis Variety (ITER-LI3)
- **Dark scene 1**: left-aligned (x=80) — typewriter + keyword
- **Light scene 2**: center-aligned (textAlign center) — spotlight focus
- **Dark scene 3**: right-aligned (right=80) — shift visual weight, break pattern
- The keyword can break alignment independently (e.g. centered keyword with left connector)

### Ghost Text on Dark Scenes (ITER-LI3)
- Dark scenes MUST have at least 1 ghost text (white, opacity 0.03-0.05, 200-300px)
- Ghost word = keyword of scene OR thematic echo (e.g. "GRIND" behind "discipline", "FEAR" behind "failure")
- Position in HAUTE zone (y=100-300) or BASSE zone (y=1400-1600), NOT overlapping main text

### Structural Variety (ITER-LI4)
The leather-iris template defines a STYLE, not a fixed layout. Each video must feel unique:
- **Eye icon variations**: full eye centered, eye peeking from edge, eye as tiny repeated pattern, just the iris (no sclera), eye closed as horizontal slit, eye as background watermark
- **Beam variations**: vertical center, diagonal from corner, horizontal sweep, beam already present on scene open (not always a reveal), beam as thin hairline vs thick column
- **Text entry**: mix Typewriter, CharStagger, SplitReveal, TextScramble, scale-slam — never use the same entry type for all 3 scenes
- **Scene polarity**: default dark→light→dark but also try: light→dark→dark, dark→dark→light (flash), all-dark-with-light-flash
- **Keyword placement**: not always below connector. Can be ABOVE, can be ALONE (no connector), can be split across two lines with connector between
- **Question marks / asterisks**: vary count (2-8), sizes, some scenes can use ONLY one giant "?" as composition element instead of scattered small ones

### Hero-Absent Compensation (ITER-LI4)
When eye icon is intentionally absent from a scene (for variety), compensate:
- Increase keyword fontSize by 20-30% (e.g. 200px instead of 150px for "NOW")
- Add a mid-zone ghost text (y=1000-1200) — not just HAUTE and BASSE
- Double decorative element count (asterisks ×4, deco lines ×3)
- Use a replacement graphic element (horizontal red bar, arc, circle) at similar visual weight

### Light Scene Mid-Basse Fill (ITER-LI4)
Light scenes must have at least 1 element in the y=1000-1400 gap:
- Subtle horizontal line (opacity 0.08-0.12, 500-700px wide)
- Ghost text at y≈1150 (thematic word, opacity 0.04)
- Dot grid with higher density in this zone
- Diagonal accent line passing through this area

### Watermark Shape Edge Definition (ITER-LI6)
Eye watermarks at large scale (>400px) lose recognizable shape when only using glow:
- Closed-slit watermark: add 1px border (ACCENT, opacity 0.15) so slit shape reads as an eye
- Iris-only zoom: use radial-gradient with sharper edge instead of pure glow — e.g. `radial-gradient(circle, ${ACCENT}22 0%, ${ACCENT}08 70%, transparent 100%)`
- Any watermark eye variant: the OUTLINE must be recognizable even at opacity 0.08 — glow alone dissolves the form

### Keyword Scale vs Backdrop (ITER-LI6)
When a large backdrop element dominates the scene (iris zoom, giant slit), keyword must scale up:
- Backdrop >40% frame: keyword fontSize ≥ 100px
- Backdrop >60% frame: keyword fontSize ≥ 120px
- Position keyword near center of backdrop element to create visual anchor
