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

### Silhouette Figure
- **Type:** Illustration (SVG)
- **Description:** Head + shoulders + torso human silhouette, V-neck suit collar. Two small horizontal ellipses for glowing slit-eyes. Blue edge-glow aura.
- **Implementation:** Handled in create-animation. SVG path for body shape; eyes are white-filled ellipses with `filter: blur(3px)` + opacity pulse. Body: `radialGradient(#1a2a45 center → transparent edge)`. `box-shadow: 0 0 80px rgba(64,176,255,0.35)`.

### Blue Globe
- **Type:** 3D Element (CSS + SVG)
- **Description:** Luminous blue sphere, white continent outlines (Europe/Africa centered), partially cropped at frame bottom. Radiates glow.
- **Implementation:** Handled in create-animation. CSS sphere via `radial-gradient(circle at 38% 35%, #40b0ff, #1060a0)`. SVG overlay with continent paths, continuous `rotateY`. `box-shadow: 0 0 100px rgba(64,176,255,0.4)`.

### Blue Mascot
- **Type:** Character (CSS)
- **Description:** Simple blue sphere with two 6px white dot-eyes and a 12px-wide white arc smile. Darker center, blue edge glow. Sits atop a larger half-sphere body.
- **Implementation:** Handled in create-animation. Two nested `border-radius: 50%` divs. Head: `radial-gradient(#050a15 40%, #2060a0 100%)`. Eyes: 6px white circles. Smile: SVG arc stroke, white, 1px.

### Bitcoin Coin
- **Type:** 3D Element (CSS + SVG)
- **Description:** Gold metallic ring border, white center with Bitcoin ₿ symbol. 3D depth ring on edge. Three coins in arc: center at 1.2× scale, sides at 1×.
- **Implementation:** Handled in create-animation. Gold ring: 4px border with `linear-gradient(gold tones)`. Inner white circle. SVG ₿ symbol. Continuous `rotateY` (4s per revolution).

### News Article Card
- **Type:** Card (div)
- **Description:** `borderRadius: 16px`, photo fills top 60%, bold uppercase headline below with `#c8a832` highlighted key words. Mirror reflection below card at 0.25 opacity.
- **Photo asset:** AI generation prompt — *"Aerial view of a bronze Bitcoin statue in a city plaza, overcast sky, photojournalistic, Canon 5D, slightly desaturated, cool blue tint, sharp focus"*
- **Reflection:** `scaleY(-1)`, `opacity: 0.25`, `mask: linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 60%)`, 4px gap below original.

### Chart Card
- **Type:** Data Viz (SVG inside div)
- **Description:** `borderRadius: 16px`, `linear-gradient(135deg, #1a2a50, #2080c0)`. Exponential curve (white stroke, 2px, no fill). Price counter above. Bitcoin orange icon (24px circle).
- **Curve texture:** SVG `<path>` for exponential curve. Draw via `strokeDashoffset` animation. No fill.

### Comparison Bars
- **Type:** Data Viz (divs)
- **Description:** Two vertical bars, `linear-gradient(to top, #1a1a2a, #c8a832)`. Circular avatar portraits above with ring borders (dashed for Musk, solid gold for Satoshi). Satoshi bar overshoots Musk bar.
- **Avatar photos:** AI generation prompt — *"Portrait of a tech billionaire in a dark suit, circular crop, neutral expression, dark background, editorial photography style, desaturated, blue tint overlay"* (adapt subject per use case).
- **Light streaks background:** 8–12 vertical white lines, 1px wide, 100–400px tall, `opacity: 0.08–0.15`, translating downward at 100–300px/s, random X positions.

### Coin Stacks (transition element)
- **Type:** Illustration (CSS)
- **Description:** Gold cylindrical coin stacks with horizontal band texture.
- **Texture creation:** CSS only — stacked `borderRadius: 50%` ellipses with `linear-gradient(#c8a832, #a08520)`, each 4–6px tall, spaced 3px.

---

## Animation Map

| Animation Name | Toolkit Component | Spring Preset | Timing |
|---|---|---|---|
| WordByWordReveal | `CharStagger` | — | 150ms/word, 250ms bold words, 300ms between lines |
| CoinArcEntrance | `ArcEntrance` | `elastic` (300,8,0.4) | Center coin first, L+R at +200ms delay |
| CurveTrace | `PathFollower` | — | 2s L-to-R, `easeOut` |
| PriceCounterRoll | `CounterRoll` | — | 2s, `easeOut`, digit-by-digit |
| BarGrowthRace | `MaskExpand` | `heavy` (60,14,1.5) | Height 0→target, Satoshi bar overshoots Musk |
| CardPerspectiveEntry | `PerspectiveTilt` | `snappy` (200,18,0.6) | `rotateX(15deg)→0`, `scale(0.6)→1.0` |
| ElementEntrance (generic) | — | `snappy` (200,18,0.6) | `scale(0.6)→1.0` |
| ElementExit (generic) | — | — | `scale(1.0)→0.85` + `opacity→0` over 7f |
| MascotBreathing (idle) | — | `gentle` | `scale(1.0)→1.03)`, 2s sine, continuous |
| GlobeRotation (idle) | — | — | `rotateY` continuous, ~0.5°/frame |
| CoinSpin (idle) | — | — | `rotateY` continuous, 1 full revolution per 4s |

**Word-by-word system:** Normal weight + `#8899aa` for prepositions/articles, then shift to `#ffffff`. Bold weight (`700`) for key nouns/verbs. The gray→white transition is the secondary micro-animation.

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

## Camera — Per Scene

| Scene | Movement | Notes |
|---|---|---|
| S1 Globe/Silhouette | Slow push-in: `scale(1.0)→1.03` over 96f | Centered, globe drifts slightly on Y |
| S2 Coin Transition | Static, elements scale in | Vertical wipe carries the scene change energy |
| S3 News Card | Static after card settles | Card entry IS the camera "hit" |
| S4 Mascot/Coins | Static, centered | Mascot breathing IS the only movement |
| S5 Statement Text | Very subtle zoom: `scale(1.0)→1.015` over 48f | Let text do the work |
| S6 Price Chart | Static with subtle float | Card hover via `translateY(0→-4px→0)`, 3s cycle |
| S7 Comparison Bars | Slow upward pan: `translateY(0→-30px)` over 96f as Satoshi bar overtakes | Sync pan peak with bar overtake frame |
| S8 Black Breath | Static black | `opacity(1.0)→0` over 12f, hold 12f |
| S9 Loop Recap | Same as S1 | Mirror S1 exactly |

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
| S1 | Mystery Opener | 0 | 96 | 96f (4s) | Globe rotation starts, silhouette glow pulse begins, word-reveal starts at f12 |
| S2 | Coin Stack Transition | 96 | 144 | 48f (2s) | Vertical wipe at f96, coin stacks grow upward, mascot bounces in from right |
| S3 | News Article Card | 144 | 240 | 96f (4s) | Card PerspectiveTilt entry at f144, reflection appears at f160, hover starts at f180 |
| S4 | Mascot With Bitcoins | 240 | 384 | 144f (6s) | Center coin ArcEntrance at f240, L+R coins at f245, word-reveal through f360 |
| S5 | Bold Statement | 384 | 432 | 48f (2s) | SplitReveal line 1 at f384, line 2 at f389, upward drift starts f390 |
| S6 | Price Chart | 432 | 528 | 96f (4s) | Card entry at f432, curve traces f450→f498, CounterRoll f450→f510 |
| S7 | Wealth Comparison | 528 | 624 | 96f (4s) | Avatar ArcEntrance at f528, bars grow f540→f580, Satoshi overtake at f575 |
| S8 | Black Breath | 624 | 648 | 24f (1s) | Fade to black over f624→f636, hold f636→f648 |
| S9 | Globe Recap | 648 | 720 | 72f (3s) | Mirror of S1, creates loop structure |

**Total: 720 frames = 30s @ 24fps**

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
