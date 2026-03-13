# Olive Network — Design Template

**Visual type:** `vector` — Grid lines, circles, connector lines, icon SVGs

**Mood:** Corporate-approachable, growth-oriented, clean agency energy. Olive green as brand world, amber/orange as hierarchy signal, minimal effects for maximum readability on mobile.

---

## Palette

| Role        | Hex       | Usage                                      |
|-------------|------------|---------------------------------------------|
| Background  | `#4a6b0f` → `#0d1400` | Radial gradient: bright olive center, near-black edges |
| Primary     | `#e8a012` | Headline keywords, key words within text blocks |
| Secondary   | `#ffffff` | Body text, rule lines, icon outlines, axis lines |
| Accent Blue | `#4a9edb` | Hub circle fill, inner ring of concentric badge |
| Accent Cyan | `#3dd8d8` | Chart bars, line-art illustration strokes |
| Accent Green| `#5cb338` | Connector lines, logo cube accent |

Background CSS: `radial-gradient(circle at 50% 45%, #4a6b0f 0%, #2a3d08 50%, #0d1400 100%)`

---

## Typography

### Primary: **Montserrat**
- Weights: 500 (labels), 700 (body), 800 (headlines)
- Why: The dominant geometric bold sans used in the source. High legibility at small sizes on mobile. Wide character set for mixed-weight same-family hierarchy (orange 800 + white 700 in the same line).

### Secondary: **Poppins**
- Weight: 600 (fallback / alternate for body lines)
- Why: Near-identical geometric sans, pairs seamlessly with Montserrat. Rounds out letterforms slightly, useful for softer supporting lines.

### Sizing (1080x1920 canvas)
| Role      | Size   | Weight | Color     | Shadow                          |
|-----------|--------|--------|-----------|---------------------------------|
| Headline  | 72px   | 800    | `#e8a012` | `2px 3px 6px rgba(0,0,0,0.5)` |
| Body      | 58px   | 700    | `#ffffff` | `2px 3px 6px rgba(0,0,0,0.5)` |
| Label/Pill| 28px   | 500    | `#1a2600` | none (pill has white bg)        |
| Stat/Axis | 32px   | 700    | `#ffffff` | none                            |

### Hierarchy Rule
Two-level only: **orange = key words, white = supporting words** within the same text block. No size difference — color contrast does the work. Example: `"Let our"` white + `"Syfrows"` orange on one visual line.

---

## Elements & Assets

| Element                | Type              | Notes |
|------------------------|-------------------|-------|
| Radial gradient bg     | CSS (in-code)     | Handled in create-animation. Full 1080x1920, persistent across all scenes. |
| Horizontal underline rule | CSS (in-code) | 2px white `<div>`, wipes left-to-right via `scaleX` from 0→1. Repositions between text lines. Handled in create-animation. |
| Vertical accent line   | CSS (in-code)     | 2px white `<div>`, draws top-to-bottom via `scaleY`. Left-edge anchor for text blocks. Handled in create-animation. |
| Bar chart              | SVG (in-code)     | White axes, cyan (`#3dd8d8`) bars. Scale-Y from 0. Handled in create-animation. |
| Brand logo / hub icon  | Icon              | Handled in create-animation (green 3D cube SVG + text wordmark). |
| Concentric circle badge | SVG (in-code)   | Outer ring: 2px white stroke. Inner ring: `#4a9edb` fill. Scale from 0. Handled in create-animation. |
| Line-art lightbulb     | Icon              | Handled in create-animation. Thin `#3dd8d8` stroke SVG, stroke-dashoffset draw animation. |
| Pencil-rocket icon     | AI gen prompt     | Flat-design illustration: red (`#c0392b`) pencil body angled 45°, small rocket nozzle at base, no outline. White background removed. Style: minimal flat vector icon, solid fills only, no gradients. Transparent PNG 400x400px. |
| Service icon circles   | Icon              | Handled in create-animation. ~16 icons (SEO, branding, UI/UX, code, mobile, analytics, target, megaphone, gear, chart, video, pie chart, barcode, clipboard, dollar, SMM). White `<circle>` bg, dark icon foreground. |
| Orthogonal connector lines | SVG (in-code) | Thin (`1.5px`) green/white lines with right-angle bends. Drawn via `pathLength` / stroke-dashoffset. Handled in create-animation. |
| Service pill labels    | CSS (in-code)     | White `background`, 4px `borderRadius`, `4px 12px` padding, `#1a2600` text, `1px solid rgba(0,0,0,0.15)` border. Handled in create-animation. |
| Subtle noise texture   | CSS (in-code)     | SVG feTurbulence filter at `0.65 opacity` over background. Handled in create-animation. |

---

## Animation Map

| Motion              | Toolkit        | Spring    | Timing (at 24fps)             | Notes |
|---------------------|----------------|-----------|-------------------------------|-------|
| Text line reveal    | `SplitReveal`  | `snappy`  | 10f per line, 5f stagger      | Lines enter from right (+40px translateX). Orange and white words in same component. |
| Underline rule wipe | `MaskExpand`   | `snappy`  | 8f duration, triggers with line | `scaleX` 0→1, `transformOrigin: left`. Repositions below next line when it reveals. |
| Bar chart grow      | `CounterRoll`  | `elastic` | Starts at 6f, 18f to full height | `scaleY` 0→1 from bottom. Percentage label `CounterRoll` appears after bar reaches 80% height. |
| Logo slide-in       | `ArcEntrance`  | `heavy`   | 14f, delay 0                  | translateX from -120px → 0. Wordmark fades in 4f after cube lands. |
| Vertical line draw  | `PathFollower` | `gentle`  | 12f top-to-bottom             | `scaleY` 0→1, `transformOrigin: top`. |
| Concentric circles  | `MaskExpand`   | `elastic` | 18f, outer ring first, inner 4f delay | Scale from 0 center. Elastic overshoot to ~1.08x then settle. |
| Badge text rotate   | `KineticLine`  | `wobbly`  | 20f                           | Text arc rotates from -65deg → -45deg. |
| Rocket drop-in      | `ArcEntrance`  | `wobbly`  | 14f from -200px Y             | Bounces on landing with `wobbly` spring. |
| Lightbulb line-draw | `PathFollower` | `gentle`  | 36f stroke-by-stroke          | SVG `stroke-dashoffset` animation from total length → 0. |
| Pill pop-in         | `StaggerGrid`  | `snappy`  | 6f per pill, 8f stagger, alternating left-right | `scale` 0→1, slight Y from +20px. |
| Icon burst          | `StaggerGrid`  | `wobbly`  | 2f stagger per icon, 20f each | Icons translate from (0,0) hub center to final radial XY. ~16 icons. |
| Connector line draw | `PathFollower` | `gentle`  | 3f stagger per connector, 14f each | SVG path `strokeDashoffset` 0 drawdown. Right-angle bends pre-calculated. |
| Hub circle appear   | `MaskExpand`   | `elastic` | 22f                           | `#4a9edb` circle scales from 0. Logo inside fades at 12f. |
| Zoom push (S4)      | Camera         | `gentle`  | 48f (2s)                      | `scale` 1.0 → 1.15, `transformOrigin: center 60%`. Applied to scene container. |

---

## Effects Stack

No heavy post-processing. This template is intentionally clean. Use the following minimal stack:

| Effect     | Params                                                         | Layer | Purpose |
|------------|----------------------------------------------------------------|-------|---------|
| Noise texture | SVG feTurbulence: `baseFrequency="0.65"`, `numOctaves="4"`, `opacity: 0.04` | Z0 | Prevents flat gradient banding. Barely perceptible. |
| Drop shadow (text) | CSS: `textShadow: "2px 3px 6px rgba(0,0,0,0.5)"`       | Z2  | Lifts text off gradient. Applied to all headline/body text components. |
| No Grain   | —                                                              | —    | Intentionally omitted. Grain would fight the clean corporate aesthetic. |
| No Vignette | —                                                             | —    | Omitted. The radial gradient already creates natural edge darkening. |
| No Bokeh   | —                                                              | —    | Omitted. No depth-of-field layers in this template. |
| No ChromaticAberration | —                                                | —    | Omitted. Would conflict with the flat-icon graphic style. |

---

## Camera (Per Scene)

| Scene | Style         | Scale    | TranslateX | TranslateY | Notes |
|-------|--------------|----------|------------|------------|-------|
| S1    | Static       | 1.0      | 0          | 0          | No movement. Let text animations carry. |
| S2    | Static       | 1.0      | 0          | 0          | No movement. Logo slide-in is the energy. |
| S3    | Static       | 1.0      | 0          | 0          | Rocket drop and circle expand are center-screen. |
| S4    | Slow zoom-in | 1.0→1.15 | 0          | 0→-60px    | `gentle` spring over 48f. `transformOrigin: center 60%` to push into lower half. Trigger at frame 12 of scene. |
| S5    | Static       | 1.0      | 0          | 0          | Network diagram needs full canvas. No zoom. |
| S6    | Cut-to-black | —        | —          | —          | Hard cut. 24 frames of `#000000`. |

---

## Scene Structure (24fps)

Total duration: ~550 frames (~23s) + 24f black reset = ~574 frames

| Scene | ID | Name              | Start  | End    | Frames | Key Elements |
|-------|----|-------------------|--------|--------|--------|--------------|
| 1     | S1 | Hook Question     | f0     | f120   | 120f (5s) | textBlock (orange/white), horizontalRule wipe, barChart grow |
| 2     | S2 | Brand Reveal      | f120   | f216   | 96f (4s)  | brandLogo slide-in, textBlock, verticalAccentLine draw |
| 3     | S3 | Experience Badge  | f216   | f288   | 72f (3s)  | rocketIcon drop, circlesBadge expand, rotated text, dashedAxis |
| 4     | S4 | Team & Services   | f288   | f384   | 96f (4s)  | lightbulbDraw, textBlock, pillLabels stagger, camera zoom |
| 5     | S5 | Service Network   | f384   | f528   | 144f (6s) | networkHub expand, iconBurst (16 icons), connectorDraw |
| 6     | S6 | Black Reset       | f528   | f552   | 24f (1s)  | Full black `#000000`, hard cut in/out |

### S1 — Hook Question Internal Timing
- f0–f10: white underline rule wipes in above
- f10–f20: "Looking for" (orange) SplitReveal from right
- f24–f34: rule repositions, "a way to" (white) reveals
- f40–f48: cut-style beat, "brand?" (orange, centered) pops in with scale 0.8→1
- f56–f72: barChart axes draw, cyan bars grow with `elastic`
- f72–f100: "grow your brand?" text slides in right of chart, hold
- f100–f120: hold/breathe before hard cut

### S2 — Brand Reveal Internal Timing
- f0–f14: logo cube ArcEntrance from x=-120, wordmark fades f14
- f6–f18: verticalAccentLine draws downward on left edge
- f18–f28: "Let our" (white) SplitReveal
- f28–f38: "Syfrows" (orange) SplitReveal beside logo
- f38–f50: "Help You Grow" (white) SplitReveal below
- f56–f68: transition phrase — "We Can Start" (orange) + "Right Now!" (white, larger) pop in with scale bounce
- f68–f96: hold

### S3 — Experience Badge Internal Timing
- f0–f14: rocketIcon drops from y=-200, `wobbly` bounce landing
- f14–f36: circlesBadge MaskExpand elastic (outer then inner +4f)
- f20–f40: "3+ Years of Experience" text KineticLine rotates -65→-45deg
- f28–f40: dashedAxis PathFollower draws downward
- f40–f72: hold

### S4 — Team & Services Internal Timing
- f0–f36: lightbulb stroke-dashoffset draw, 36f
- f16–f28: "We're the team," (orange) SplitReveal right side
- f28–f38: "bring ideas to life" (orange) SplitReveal
- f40–f48: camera zoom begins (gentle, 48f total)
- f48–f96: pills StaggerGrid, 8f stagger each: "Digital Marketing" → "Branding" → "Web Development" → "and many more..."

### S5 — Service Network Internal Timing
- f0–f22: networkHub MaskExpand elastic with `#4a9edb` circle
- f12–f22: Syfrows logo fades inside hub
- f22–f70: 16 icons burst outward from hub (StaggerGrid, 2f stagger × 16 = 32f spread, each icon 20f travel)
- f36–f144: connectorLines draw sequentially (3f stagger × 16 = 48f spread, each 14f draw)
- f100–f144: hold on completed network diagram

---

## Mood & Best For

**Mood:** Methodical, credible, growth-forward. The olive-green world signals organic/environmental without greenwashing clichés. Amber/orange adds warmth and urgency. Hard cuts over fancy transitions signal confidence — no filler.

**Motion pace:** Medium. ~120bpm implied. Each scene breathes (1–1.5s hold at completion). Not frenetic.

**Best For:**
- Digital marketing agency service showcase
- Startup company intro reel (LinkedIn, Instagram, TikTok)
- B2B service promo (web dev, branding, consulting, SaaS)
- Corporate explainer for pitch decks exported to video
- Any context requiring readable, mobile-first, no-VFX credibility

**What makes it signature:**
1. Orange/white two-tone hierarchy within single text blocks (same font, same size, color does the work)
2. Hub-and-spoke icon network with orthogonal connector line draws — the central "we connect everything" metaphor
3. Horizontal underline rule that wipes in and repositions as a living text separator
4. Concentric circle badge with elastic overshoot for credentials display

**What to avoid when using this template:**
- Do not add Grain, Bokeh, or ChromaticAberration — they break the clean corporate register
- Do not use parallax or camera shake — static camera is intentional
- Do not mix more than 2 fonts or introduce a third text color
- Keep bar chart data meaningful (unlike the source's arbitrary 9%)

---

## Workflow Metadata (BIBLE compliance)

| Field | Value | Why |
|-------|-------|-----|
| `alignment` | `center` | Source video centers all content. No left-aligned text at x=180. |
| `transitionStyle` | `overlap-clean` | Source uses hard cuts (1-2 frames). NO blob transitions. Use camera blur overlap only. |
| `decorationDensity` | `minimal` | Source has massive negative space. The olive gradient IS the decoration. |
| `textLayout` | `lower-third` | Text sits below visuals, but CLOSE (gap ≤ 200px from visual). |
| `visualTextGap` | `≤ 200px` | Visual and text form one cohesive block, centered vertically on screen. |
| `textShadow` | `2px 3px 6px rgba(0,0,0,0.5)` | Exact shadow from source. Apply to ALL headline+body text. |
| `cameraOpenStyle` | `gradient-first` | Frame 0-2 = pure olive gradient visible, content fades in from frame 2. |

---

## Signature Elements Checklist (OBLIGATOIRE — BIBLE rule 27)

Every animation using this template MUST include at least 4 of these 5 elements:

1. **Orange/white two-tone text** — Key words in `#e8a012`, supporting in `#ffffff`, same size. EVERY scene.
2. **Horizontal underline rule** — 2px white `scaleX` wipe. At least 2 scenes.
3. **Vertical accent line** — 2px white `scaleY` draw, left of text block. At least 1 scene.
4. **Concentric circle badge** — Outer white stroke + inner `#4a9edb` fill, elastic scale. At least 1 scene.
5. **Hub-and-spoke network** — Central hub + radial icons + orthogonal connectors. Final scene preferred.

---

## Layout Variation Guide (BIBLE rule 33)

Each video MUST use 3 DIFFERENT layouts across its 3 scenes. Recommended combos:

| Combo | S1 | S2 | S3 |
|-------|----|----|-----|
| A | hero-top + text-bottom | full-bleed stat (giant counter) | network full-canvas |
| B | split (icon-left + text-right) | hero-top + text-bottom | text-over-visual |
| C | text-over-visual | network full-canvas | full-bleed stat |
| D | full-bleed stat | split horizontal | hero-top + text-bottom |

Never repeat the same layout in consecutive scenes.
