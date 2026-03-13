# Dark Crypto Narrator

**Visual type:** `vector` — CSS globe, SVG silhouette, mascot sphere, all coded

**Mood:** Dark, mysterious, authoritative — premium crypto-documentary atmosphere. Deep navy-black with luminous blue glow and gold accents. Feels like a Bloomberg terminal crossed with a cinematic mystery short.

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| Background | `#0a0e1a` | Base dark, `radial-gradient(ellipse at 50% 20%, #1a2340, #0a0e1a)` |
| Primary | `#2196F3` | Globe, mascot, card fills |
| Accent Gold | `#c8a832` | Coin rings, bar tops, word emphasis, avatar border |
| Accent Bitcoin | `#f7931a` | Bitcoin icon only |
| Surface | `#142040` | Card backgrounds, silhouette body |
| Text Muted | `#8899aa` | Secondary/article words before shifting to white |
| Glow | `#40b0ff` | Globe aura, silhouette edge-glow, Ghost effect color |
| Text Primary | `#ffffff` | All emphasis words, statements, headlines |

> **Note:** Silhouette shape fill is `#1a2a45`, not pure black — keeps it visible as a distinct layer against the background.

---

## Typography

### Font 1: Inter (primary)
**Google Fonts import:** `Inter:wght@300;700;900`

**Why:** Geometric sans-serif with excellent tabular-nums support for price counters. Weight range 300–900 enables the two-tier word-by-word system (300 for filler words, 700 for key nouns/verbs, 900 for full-screen statements).

| Role | Size @1080w | Weight | Notes |
|---|---|---|---|
| Subtitle / word-reveal | 40px | 300 base / 700 emphasis | `lineHeight: 1.3` |
| Statement (full-screen) | 64px | 900 | `lineHeight: 1.15` |
| Data / price counter | 44px | 700 | `fontVariant: 'tabular-nums'` |
| News card headline | 32px | 800 | `textTransform: 'uppercase'` |

### Font 2: Playfair Display (optional accent)
**Google Fonts import:** `Playfair+Display:ital@1`

**Why:** Italic serif for scene title overlays or cinematic pull-quotes when extra gravitas is needed. Contrasts with Inter's geometry to signal "important revelation." Use sparingly — one scene maximum.

---

## Elements & Assets

> **NOTE:** Elements below describe VISUAL STYLES and COMPONENT TYPES, not specific objects.
> The SCENARIO decides the subject (Bitcoin, stocks, real estate...).
> The TEMPLATE decides the look (dark-blue glow, gold accents, silhouette mystery...).

### Style: Mystery silhouette figure
- **Visual language:** Dark human silhouette shape with glowing slit-eyes and blue edge-glow aura. Creates anonymous authority/mystery. The IDENTITY of the figure comes from the scenario.
- **Implementation:** SVG or AI-generated. Body fill: `#1a2a50` (NOT black — must be 30-40% lighter than bg `#0a0e1a`). Eyes: white ellipses, `filter: blur(3px)`, opacity pulse 0.6-0.8. Edge glow: double drop-shadow `filter: drop-shadow(0 0 12px #40b0ff) drop-shadow(0 0 30px rgba(64,176,255,0.15))`.
- **MINIMUM SIZE:** SVG width ≥ 500px, height ≥ 900px. The silhouette MUST dominate the upper half of the frame (≥47% frame height). A small silhouette (300-400px) is invisible on mobile.
- **Edge glow stroke:** `stroke: #40b0ff`, `strokeWidth: 2px`, `opacity: 0.5` — NOT 1.5px/0.4 which is too subtle on dark bg.

### Style: Luminous sphere/globe
- **Visual language:** Glowing blue sphere with inner detail. Can be a globe (continent outlines), a planet, an atom, a data sphere — depending on scenario. The sphere IS the visual anchor of this template.
- **Implementation:** CSS `radial-gradient(circle at 38% 35%, #40b0ff, #1060a0)`. SVG overlay for detail lines (continent paths with ≥20 control points for organic shapes). Continuous `rotateY`. `box-shadow: 0 0 80px rgba(64,176,255,0.35), 0 0 160px rgba(64,176,255,0.15)`.
- **MINIMUM SIZE:** diameter ≥ 600px. The globe should fill ≥55% of the frame width. A 400px globe looks like a small dot.
- **Specular highlight:** radial-gradient ellipse at top-left (25%, 15%), rgba(255,255,255,0.15) — gives the 3D illusion.

### Style: Cute mascot character
- **Visual language:** Simple sphere-head character with dot-eyes and arc-smile. Friendly contrast to the dark mysterious tone. Can represent any concept (helper, guide, narrator).
- **Implementation:** Two nested `border-radius: 50%` divs. Head: `radial-gradient(#050a15 40%, #2060a0 100%)`. Eyes: 8px white circles (not 6px — too small). Breathing: `scale(1.0→1.03)` sine.
- **MINIMUM SIZE:** Head diameter ≥ 150px, total character height ≥ 300px. The mascot must be clearly recognizable at phone-screen distance. Below 250px total, it's a dot.

### Style: Metallic token/coin
- **Visual language:** Gold metallic ring border, inner white circle with icon/symbol. 3D depth via ring edge. The SYMBOL inside adapts to the scenario (₿, $, ⚡, 🔒, etc.).
- **Implementation:** Gold ring: 4px border, `linear-gradient(gold tones)`. Continuous `rotateY`. Arrange in arc (center 1.2×, sides 1×).

### Component: News/Article card
- **Visual language:** `borderRadius: 16px`, photo top 60%, bold uppercase headline with `#c8a832` highlighted key words. Mirror reflection below at 0.25 opacity.
- **Photo style template:** `[SUBJECT from scenario], photojournalistic, Canon 5D, slightly desaturated, cool blue tint, sharp focus`
- **Reflection:** `scaleY(-1)`, `opacity: 0.25`, `mask: linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)`.

### Component: Data chart card
- **Visual language:** `borderRadius: 16px`, `linear-gradient(135deg, #1a2a50, #2080c0)`. Line chart drawn via `strokeDashoffset`. Price counter above. Icon circle (24px, adapts to scenario).
- **LOWER FRAME FILL:** Card scenes MUST include light rain + bokeh particles below the card. The bottom 800px of frame cannot be empty dark void. Add at minimum: reflection + 6-8 light streaks + 4-6 floating dots.

### Component: Comparison bars
- **Visual language:** Two vertical bars, `linear-gradient(to top, #1a1a2a, #c8a832)`. Circular avatar portraits above. One bar overshoots the other for dramatic comparison.
- **Avatar style:** `Portrait of [SUBJECT], circular crop, neutral expression, dark background, editorial, desaturated, blue tint`.

### Component: Stacked tokens (transition)
- **Visual language:** Gold cylindrical stacks with horizontal band texture. Used during scene transitions.
- **Implementation:** CSS stacked `borderRadius: 50%` ellipses, `linear-gradient(#c8a832, #a08520)`.

### Atmospheric: Light rain/streaks
- **Visual language:** 8–12 vertical white lines, 1px wide, 100–400px tall, `opacity: 0.08–0.15`, translating downward. Adds depth to dark scenes.

---

## Animation Map

| Animation Name | Toolkit Component | Spring Preset | Timing |
|---|---|---|---|
| WordByWordReveal | `CharStagger` | — | 150ms/word, 250ms bold words, 300ms between lines |
| CoinArcEntrance | `ArcEntrance` | `elastic` (300,8,0.4) | Center coin first, L+R at +200ms delay |
| CurveTrace | `PathFollower` | — | 2s L-to-R, `easeOut` |
| PriceCounterRoll | `CounterRoll` | — | 2s, `easeOut`, digit-by-digit |
| BarGrowthRace | `MaskExpand` | `snappy` (200,14,0.6) | Height 50→target with overshoot. NEVER use `heavy` spring from 0 — bars invisible for 15+ frames |
| CardPerspectiveEntry | `PerspectiveTilt` | `snappy` (200,18,0.6) | `rotateX(15deg)→0`, `scale(0.6)→1.0` |
| ElementEntrance (generic) | — | `snappy` (200,18,0.6) | `scale(0.6)→1.0` |
| ElementExit (generic) | — | — | `scale(1.0)→0.85` + `opacity→0` over 7f |
| MascotBreathing (idle) | — | `gentle` | `scale(1.0)→1.03)`, 2s sine, continuous |
| GlobeRotation (idle) | — | — | `rotateY` continuous, ~0.5°/frame |
| CoinSpin (idle) | — | — | `rotateY` continuous, 1 full revolution per 4s |

**Word-by-word system:** Normal weight + `#8899aa` for prepositions/articles, then shift to `#ffffff`. Bold weight (`700`) for key nouns/verbs. The gray→white transition is the secondary micro-animation.

**CRITICAL — Emphasis size ratio:** Emphasis words must be ≥1.5x the size of normal words. At 1080w: normal = 38-40px, emphasis = 58-64px. A ratio of 1.3x (52 vs 40) is TOO SUBTLE — the hierarchy is invisible at phone-scroll speed. The reference video uses roughly 1.6-1.8x ratio between bold and light words.

**Gray→white transition timing:** The muted color (#8899aa) should persist for ≥12 frames (0.5s) before shifting to white. If the shift is instant (< 6 frames), the gray phase is invisible and the two-tier system loses its effect.

---

## Effects Stack

| Effect Name | Component | Parameters |
|---|---|---|
| DeepVignette | `Vignette` | Inner radius: 40%, Outer: 100%, color: `#000000`, opacity: 0.7 at edges. Lightened at top-center for text zone. |
| SubtleGrain | `Grain` | `opacity: 0.04`, `size: 1px`. Analog texture for deep dark areas only. |
| BlueGlowAura | `Ghost` | Applied to globe + silhouette. Color: `#40b0ff`, `blur: 60px`, `opacity: 0.3`. Pulse: 0.25→0.35 opacity over 3s cycle. |
| CardReflection | custom inline | `scaleY(-1)`, `opacity: 0.25`, `mask: linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)`. 4px gap below card. |
| LightRain | custom inline | 8–12 `position: absolute` white divs, `width: 1px`, `height: 100–400px`, `opacity: 0.08–0.15`, `translateY` looping animation. Comparison scene only. |

> **Do not use:** `LightLeak`, `ChromaticAberration`, `ScanLineFlash` — these break the cool-blue tonal integrity of this template.

---

## Camera — Per Scene Type

> These are camera patterns per SCENE TYPE, not per specific scene. The scenario decides which type each scene is.

| Scene Type | Movement | Notes |
|---|---|---|
| **Mystery opener** (silhouette + sphere) | Slow push-in: `scale(1.0)→1.03` over ~96f | Centered, sphere drifts on Y |
| **Transition scene** (tokens/stacks) | Static, elements scale in | Vertical wipe carries energy |
| **Card reveal** (news/chart card) | Static after card settles | Card PerspectiveTilt entry IS the camera "hit" |
| **Character scene** (mascot + objects) | Static, centered | Mascot breathing = only movement |
| **Statement** (text only) | Very subtle zoom: `scale(1.0)→1.015` | Let text do the work |
| **Data viz** (chart/bars) | Slow pan or static with float | Sync pan with data overtake moment |
| **Black breath** (dramatic pause) | Static black | Fade to black 12f, hold 12f |
| **Loop recap** | Same as opener | Mirror opener for seamless loop |

**Depth layering (Z-order, back to front):**
1. Background gradient
2. Light streaks (comparison scene)
3. Silhouette figure
4. Globe
5. Mascot / coins / cards
6. Text (word-reveal)
7. Vignette + Grain overlay

---

## Scene Structure (at 24fps)

| Scene | Label | In Frame | Out Frame | Duration | Key Animation |
|---|---|---|---|---|---|
> **NOTE:** The scene structure below is an EXAMPLE from the original reference video.
> New animations should NOT copy this structure. Use it to understand PACING and SCENE TYPES,
> then compose your own scene order based on the scenario content.

| Scene Type | Typical Duration | Animation Pattern |
|---|---|---|
| **Mystery opener** | 72-96f (3-4s) | Sphere + silhouette establish mood, word-reveal begins |
| **Transition** | 36-48f (1.5-2s) | Vertical wipe, token stacks grow, mascot enters |
| **Card reveal** | 72-96f (3-4s) | PerspectiveTilt entry, reflection appears, hover float |
| **Character + objects** | 96-144f (4-6s) | Tokens ArcEntrance, word-reveal continues |
| **Bold statement** | 36-48f (1.5-2s) | SplitReveal lines, upward drift |
| **Data viz** | 72-96f (3-4s) | Curve traces, CounterRoll, bars grow |
| **Black breath** | 24f (1s) | Fade to black, hold, dramatic pause |
| **Loop recap** | 48-72f (2-3s) | Mirror opener scene |

**Pacing rule:** 8-9 scene types for a 30s video, 3-4 for an 8s video. Always opener → content → statement.

**Scene 1 MUST use a BRIGHT hero:** Globe (luminous blue) or silhouette+globe combo. NEVER start with mascot or dark-fill-only elements — they are invisible at frame 0-3 on the dark background. Save mascot/character for Scene 2+.

**Black breath duration scales with video length:** ≤8s video = max 12f, 8-15s = max 18f, 15-30s = max 24f.

**Transition timing:**
- Scene wipe (vertical): 7f (0.3s)
- Fade to black: 12f (0.5s)
- Element exit before wipe: 7f — always exit before the scene wipe fires

---

## Mood & Best For

**Mood keywords:** `dark-mystery` / `crypto-premium` / `deep-blue` / `glowing-authority` / `documentary-narrative` / `data-driven` / `anonymous-power`

**Best for:**
- Crypto / Bitcoin educational content
- Anonymous figure storytelling (whistleblowers, mystery personas)
- Wealth comparison narratives (X vs Y)
- Financial data visualization (price charts, counters)
- Short-form documentary teasers
- Mystery / intrigue hooks for any topic requiring gravitas

**Do not use for:**
- Bright lifestyle content (palette clash)
- Cooking, fitness, fashion (tonal mismatch)
- Any context requiring warmth or approachability as primary emotion

**Inspirations:** Apvulia-branded TikTok crypto content, Apple keynote dark aesthetics, Bloomberg terminal data viz, manga mysterious character archetypes.
