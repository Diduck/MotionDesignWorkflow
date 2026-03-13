# Dark Outreach HUD — Design Template

**Visual type:** `vector` — Cursor icons, HUD elements, screen recording, all SVG/CSS

**Mood:** Surveillance · Tech-noir · Confrontational · Editorial · Punchy

A surveillance-HUD typographic opener with a dramatic mid-piece palette inversion. The dark phase
pairs bold cream type on near-black with VHS corner markers, scan lines, amber bokeh, and organic
red swoosh strokes. At the inflection point the background flips to warm cream and a circle-masked
portal reveals iMessage chat bubbles. Built for punchy hook sequences — 16 s of rapid motion
graphics followed by a talking-head or CTA section.

---

## Palette

| Role | Hex |
|---|---|
| Background Dark | `#0a0a0f` |
| Background Light | `#f4f0ea` |
| Text Primary (on dark) | `#f4f0ea` |
| Text on Light | `#1a1a1a` |
| Accent Red / Swoosh | `#e04428` |
| Accent Cyan / Chat | `#00c8ff` |
| Accent Blue / Chat alt | `#3366ff` |
| Accent Amber / Bokeh | `#cc8833` |
| Glow Pink / LightLeak | `#cc4488` |
| HUD Gray / Code | `#555555` |

> The two backgrounds (`#0a0a0f` and `#f4f0ea`) are the core tension of this template. All other
> colours serve one phase or the other — never use both simultaneously outside the inversion beat.

---

## Typography

### Headline — Inter (Black 900)

- **Why:** Inter's tight geometry at -0.02em tracking makes oversized words land like a physical
  blow. No serifs to soften impact. Same family used at 3 weights creates an airtight system
  without a second typeface.
- Weight: 900 · Tracking: -0.02em · Case: lowercase · Size: ~160–220 px at 1080 px wide
  (scale from reference: 80–120 px at 720 px wide × 1.5)
- Color: `#f4f0ea` on dark · `#1a1a1a` on light

### Subtitle — Inter (Regular 400)

- **Why:** Same family at 400 creates instant contrast with the 900 headline. Keeps the type
  system clean and lets size alone carry hierarchy.
- Weight: 400 · Tracking: 0em · Case: lowercase · Size: ~52–72 px at 1080 px wide
- Color: `#a0a0a0` (dark phase) or `#f4f0ea`

### Caption (talking-head lower-third) — Inter (ExtraBold 800)

- Weight: 800 · Tracking: -0.01em · Case: lowercase · Size: ~90–120 px
- Color: `#ffffff` · Occasional emphasis word in `#00c8ff`

### HUD Code — JetBrains Mono (Regular 400)

- **Why:** A true monospace gives the corner code and edge labels genuine terminal credibility vs
  faking it with Inter. JetBrains Mono is on Google Fonts.
- Weight: 400 · Size: ~22–28 px · Color: `#555555` · Rotation: 90 deg along right/left edges
- Sample string: `456 JK / 789 0`

---

## Elements & Assets

### HUD Overlay Layer

- **Type:** Persistent decoration · z-index: 4
- **What:** Corner brackets (top-left), diagonal hatching marks (top-right), vertical alphanumeric
  code string along right edge, horizontal progress bar thin line on left edge, scattered small
  white dot markers.
- **Stroke:** 1 px · Opacity: 0.10–0.15
- **Handled in create-animation** (drawn in SVG/JSX, no external asset)

### Organic Red Swoosh Curve

- **Type:** Decorative path · z-index: 2
- **What:** Thick (12–15 px) S-curve in `#e04428` sweeping bottom-left to top-right. 3 bezier
  control points. Drawn on via `PathFollower` stroke-dashoffset animation.
- **Handled in create-animation**

### Circle Mask Portal

- **Type:** Clip-path container · z-index: 1
- **What:** Large black (`#0a0a0a`) circle, diameter ~594 px (55% of 1080 px), centered at
  frame. Used as `clipPath` to reveal chat bubbles / alternate scene content inside.
- **Handled in create-animation**

### Chat Bubble Stack

- **Type:** Sequential UI elements · z-index: 2
- **What:** iMessage-style rounded rect bubbles (borderRadius 18 px), white text, 3 bubbles
  stacked vertically inside the Circle Mask Portal, appearing bottom-to-top.
  - Bubble 1: `#00c8ff` — "I'm a professional"
  - Bubble 2: `#4488cc` — "Video editor..."
  - Bubble 3: `#00c8ff` (larger) — "With three years of experience!"
- **Handled in create-animation**

### Bokeh Dots (ambient background)

- **Type:** Ambient decoration · z-index: 0
- **What:** 2–4 warm amber (`#cc8833`) blurred circles, gaussian blur radius ~45 px at 1080 px,
  opacity 0.4–0.6. Slow pulse (scale 1.0 → 1.08 → 1.0 every 36 frames).
- **Handled in create-animation**

### Cursor Icons

- **Type:** Scattered vector graphic · z-index: 2
- **What:** White arrow cursor SVGs, 4–6 instances, sizes 60–120 px, varied rotations
  (-30° to +30°), scattered across the frame. Drift downward continuously.
- **No photo / no AI generation needed.** Standard OS arrow cursor SVG path.
- **Handled in create-animation**

### Background — Dark Phase

- Pure `#0a0a0f` flat color. No photo, no texture other than Grain effect.

### Background — Light Phase

- Pure `#f4f0ea` flat color. The palette inversion is achieved by animating the div background
  color, not by swapping layers.

---

## Animation Map

| Animation | Toolkit Component | Spring | Entry Duration | Notes |
|---|---|---|---|---|
| Hero word slam | `KineticLine` | `slam` | 10 frames | scale 0 → 1.05 → 1; triggers LightLeak flash |
| Zoom-out reveal | `PerspectiveTilt` | `gentle` | 30 frames | scale 2.0 → 0.8; parallax on text layers |
| Subtitle drift-in | `SplitReveal` | `snappy` | 12 frames | translateY +20 → 0, opacity 0 → 1 |
| Chat bubble cascade | `StaggerGrid` | `snappy` | 8 frames/bubble | scaleY 0 → 1, bottom-to-top, 8-frame stagger |
| Swoosh draw-on | `PathFollower` | `heavy` | 20 frames | stroke-dashoffset 100% → 0%, eOut |
| Circle mask expand | `MaskExpand` | `elastic` | 18 frames | clipPath circle 0% → 55% |
| Cursor rain | `StaggerGrid` | `gentle` | continuous | translateY 0 → +300, 6-frame stagger, slight rotation |
| Caption pop (talking head) | `CharStagger` | `snappy` | 6 frames/word | scale 0.8 → 1, opacity 0 → 1 per word group |
| Ghost residual exit | `Ghost` (effect) | — | 10 frames | opacity 1 → 0.2, blur 0 → 5 px |
| HUD overlay fade-in | direct opacity | — | 5 frames | 0 → 0.15 at scene start |
| Palette inversion bg | CSS color transition | — | 12 frames | `#0a0a0f` → `#f4f0ea`, coincides with MaskExpand |

---

## Effects Stack

| Effect | Parameter | When |
|---|---|---|
| `Grain` | intensity: 0.15 · static noise | Persistent across all motion graphic scenes |
| `Vignette` | radius: 60% · softness: 40% · intensity: 0.6 | Dark phase only (phases 1–4) |
| `LightLeak` | color: `#cc4488` · diagonal sweep 15 frames | On hero slam entry and palette inversion beat |
| `ChromaticAberration` | RGB split: 2 px · intensity: 0.3 | Scene transitions · 3–5 frames only |
| `ScanLineFlash` | opacity: 0.08 · horizontal lines | Surveillance / VHS scenes (phases 3–4) |
| `Ghost` | opacity: 0.20 · blur: 5 px · duration: 10 frames | Text exits — previous text lingers as afterimage |
| `Bokeh` | color: `#cc8833` · blur radius: 45 px · opacity: 0.5 | Ambient in phases 3–4; 2–4 warm dots |

Layer order (bottom → top): Bokeh · background color · main content · HUD overlay · Grain/Vignette

---

## Camera (Per Scene)

| Scene | Camera Behaviour |
|---|---|
| S1 Dark Fade-In | Static, centered. Zero movement. |
| S2 Editor Zoom-Out | `PerspectiveTilt` / `gentle` spring, scale 2.0 → 0.8 over 30 frames. Text layers at Z0/Z1/Z2 parallax independently during pull. 2–3° tilt at start. |
| S3 Falling Behind Slam | Slight push-in (scale 1.0 → 1.04) over 10 frames coinciding with slam. `ChromaticAberration` burst at edges during impact. |
| S4 Surveillance / Cold Outreach | Fully static. VHS scan artifact via `ScanLineFlash`. |
| S5 Cursor Rain | Static with a slow horizontal drift (translateX 0 → +12 px, `gentle`, 50 frames). |
| S6 Red Swoosh | Static. Camera does not compete with PathFollower curve animation. |
| S7 Palette Inversion / Chat | Static centered. Slight zoom-settle after MaskExpand (scale 1.03 → 1.0, `snappy`, 8 frames). |
| S8 Talking Head | Simulated handheld via noise-based micro-shake: amplitude ±2 px, period 14 frames. No deliberate camera motion. |

---

## Scene Structure (frames at 24 fps)

| # | Phase | Start | End | Frames | Duration |
|---|---|---|---|---|---|
| 1 | Dark Fade-In (hook) | 0 | 24 | 24 | 1 s |
| 2 | Zoom-Out Reveal (problem-setup) | 24 | 72 | 48 | 2 s |
| 3 | Falling Behind / Slam (dramatic-statement) | 72 | 144 | 72 | 3 s |
| 4 | Cold Outreach / Surveillance (context) | 144 | 240 | 96 | 4 s |
| 5 | Cursor Rain (atmosphere) | 240 | 288 | 48 | 2 s |
| 6 | Red Swoosh + Text (tension) | 288 | 336 | 48 | 2 s |
| 7 | Palette Inversion + Chat Bubbles (shock) | 336 | 432 | 96 | 4 s |
| 8 | Talking Head + Captions (authority) | 432 | 768 | 336 | 14 s |

**Total: 768 frames · 32 s at 24 fps**

> Render guidance: phases 1–7 are motion-graphic-only; phase 8 expects a talking-head video clip
> composited under the caption layer. For a pure motion-graphic version, loop phases 3–6 or extend
> phase 7 with additional chat bubbles.

---

## Key Timing Anchors

```
f0   → fade from black begins
f24  → zoom-out pull starts
f54  → zoom-out settles; text hierarchy fully visible
f72  → "behind" slam frame 0 + LightLeak flash
f82  → slam settles; ghost of previous text fades
f144 → surveillance mode begins; ScanLineFlash on
f240 → cursor rain enters
f288 → red swoosh PathFollower starts
f308 → swoosh complete; text panel MaskExpand
f336 → palette inversion frame 0 (bg starts morphing)
f348 → MaskExpand circle at 55%; bubble 1 enters
f356 → bubble 2 enters
f364 → bubble 3 enters
f432 → cut to talking head; caption 1 pops
```

---

## Signature Animations (Cheat Sheet)

**Slam Hero Word** — `KineticLine` + `slam` spring
`scale(0) → scale(1.05) → scale(1)` in 10 frames. Immediately trigger `LightLeak` at frame +1.

**Palette Inversion** — `MaskExpand` + `elastic` spring
`clipPath: circle(0%)` → `circle(55%)` in 18 frames, centre 540/960.
Simultaneously animate background color: `#0a0a0f` → `#f4f0ea` over 12 frames.

**Chat Bubble Cascade** — `StaggerGrid` + `snappy` spring
Per bubble: `scaleY(0)` → `scaleY(1)` with `transform-origin: bottom center`.
Stagger: bubble 1 at f348, bubble 2 at f356, bubble 3 at f364.

**Swoosh Path Draw** — `PathFollower` + `heavy` spring / `eOut`
`strokeDashoffset: 100%` → `0%` over 20 frames starting f288.

**Cursor Rain** — `StaggerGrid` + `gentle` spring
Per cursor: `translateY(0)` → `translateY(+300)` continuous loop.
Stagger 6 frames between each cursor. Add `rotate(±15°)` random per instance.

**Zoom-Out Reveal** — `PerspectiveTilt` + `gentle` spring
`scale(2.0)` → `scale(0.8)` over 30 frames. Background elements move at 0.6× rate (Z0),
main text at 1.0× (Z1), HUD overlay at 1.2× (Z2) for parallax.

---

## Mood & Best For

**Mood keywords:** surveillance · urgent · confrontational · tech-noir · editorial · punchy ·
palette-inversion · HUD-overlay

**Tone:** Edgy insider credibility. The dark phase signals authority and pattern-disruption; the
cream inversion creates a reset moment that commands re-attention; the chat bubble mockup
triggers instant recognition without explaining anything.

**Best for:**
- "Stop doing X" callout / wake-up-call hooks (freelance, agency, creator economy)
- Cold outreach / DM critique content
- Before-after transformation pieces where dark = old broken way, light = new approach
- Agency recruitment ads targeting junior video editors
- Any punchy 15–30 s hook before a talking head or offer CTA
- Product launches where "surveillance of the market" framing adds credibility

**Avoid for:** lifestyle / wellness content, warm brand storytelling, slow-burn narrative docs —
the aggressive typography scale and VHS aesthetic will feel incongruent.

---

## Implementation Notes for create-animation

1. Build the HUD overlay as a single `<HudLayer />` component rendered at z-index 4 across all
   scenes — switching opacity between 0.15 (dark phase) and 0.08 (light phase).
   **CRITICAL (ITER-OH1):** Strokes must be ≥ 3px, opacity ≥ 0.15. Thinner/fainter = invisible at MP4 render.
   Add `filter: drop-shadow(0 0 3px rgba(85,85,85,0.3))` to boost visibility.
2. The palette inversion is a `backgroundColor` interpolate on the root wrapper div, not a layer
   swap. Keep both dark and light content mounted; use `opacity` to show/hide per phase.
3. The circle mask is a `<div>` with `borderRadius: '50%'` and `overflow: 'hidden'` scaled by an
   interpolated value — not an SVG clipPath — for Remotion compatibility.
4. Grain and Vignette are always the top two layers (imported from `lib/effects.tsx`); toggle
   Vignette `opacity` to 0 when entering the light phase.
5. For the talking head phase, use `<OffthreadVideo>` for the footage clip, place caption
   `CharStagger` components at y: 1600 px (lower-third at 1920 px height).
6. **Cursor icons (ITER-OH1):** Size must be 80-120px (NOT 36px). Use the MIDDLE of the template
   range. Cursors smaller than 60px are invisible at render.
7. **Scene overlap crossfade (ITER-OH1):** Each scene MUST have `enterOp` (0→1 over 6f) and
   `exitOp` (1→0 over 6f) opacity wrappers during overlap frames. Without this, both scenes
   render at 100% opacity simultaneously = visual chaos.
8. **Text positioning:** Text lives in BASSE zone (y: 1200-1800) per the template's scene structure.
   The hero text at y=1300-1420, accent at y=1380-1500, support at y=1540-1620.
9. **Palette inversion text sync (ITER-OH2):** When bg transitions dark→light, text color MUST
   use `interpolateColors` on the SAME inputRange as bg. Dark text before light bg = invisible.
   ```tsx
   const bgColor = interpolateColors(fl, [INV_START, INV_START+12], ["#0a0a0f","#f4f0ea"]);
   const txtColor = interpolateColors(fl, [INV_START, INV_START+12], ["#f4f0ea","#1a1a1a"]);
   ```
10. **Exit readability (ITER-OH2):** On last scene exit, if bg darkens, text must revert to light
    color OR exit faster than bg (text opacity→0 in 4f, bg in 8f). Never dark-on-dark text.
11. **Signature elements are a TOOLKIT (ITER-OH2):** The 6 signature elements (cursors, swoosh,
    circle mask, chat bubbles, HUD overlay, bokeh dots) are NOT a fixed sequence. Each video
    should pick 3-4 and place them in DIFFERENT scene positions. Vary text animations too
    (alternate CharStagger, SplitReveal, TextScramble, KineticLine). Never repeat the same
    choreo pattern between two videos using this template.
12. **Hook frame 0 visibility (ITER-OH3):** Camera open scale max 1.15 (not 1.5), blur max 3px.
    Start ghost/bokeh at opacity 0.4. The hook must be DEVINABLE at frame 0, not pure black.
13. **Last frame residual (ITER-OH3):** Last scene exitOp clamps at 0.15 minimum, never full 0.
    Pattern: `Math.max(exitOp, 0.15)` on final scene only.
14. **Text zone VARIETY (ITER-OH3):** Text does NOT always go in BASSE. Alternate between:
    - HAUTE (y=400-800) for aggressive hook scenes
    - MÉDIANE (y=800-1200) for payoff/CTA scenes
    - BASSE (y=1200-1800) for build/evidence scenes
    Each video should use at least 2 different text zones across its 3 scenes.
15. **Scene 1 enterOp = 1 (ITER-OH4):** The FIRST scene must NOT have enterOp fade-in (there's
    no previous scene). Set `enterOp = 1` constant. The visual fade-in comes from camera open
    only. Scenes 2+ keep their enterOp crossfade as normal.
16. **Parent bg sync for last scene (ITER-OH4):** If the last scene uses palette inversion
    (light bg), the parent `<AbsoluteFill>` backgroundColor must also transition to light.
    Otherwise exitOp < 1 reveals dark parent bg behind light scene = dark-on-dark text.
    Pattern: `const mainBg = frame >= INV_START ? interpolateColors(...) : BG_DARK;`
17. **Headline overflow check (ITER-OH5):** Before assigning fontSize, verify:
    `estimatedWidth = fontSize * 0.6 * charCount <= 880px`. If headline > 8 chars,
    cap fontSize at 130px or use `transform: scale()` for dynamic fit.
