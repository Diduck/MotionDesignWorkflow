# Clinical Brain Scan — Design Template

**Visual type:** `ai-image` — 3D brain model renders

**Mood:** Clinical / Scientific / Educational / Authoritative
**Source analysis:** `references/pinterest/analyses/clinical-brain-scan.json`
**Reference video:** `references/pinterest/clean-brain-modes.mp4` (NOTE: NOT clinical-brain-scan.mp4 which contains different content)
**Format:** 1080x1920 px · 24 fps · Vertical

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| Background | `#d8ece6` | Primary sage-mint wash |
| Background Alt | `#e4f0ec` | Slight variation, lighter zones |
| Accent | `#2ee8a5` | Labels, logo, curve strokes, text highlights |
| Accent Bright | `#00f5a0` | Glow circle center, peak pulse state |
| Text Primary | `#1a2a2a` | Body copy, bullet text |
| Highlight / Dashed Ring | `#1a1a4e` | Dashed circle border, critical contrast element |

> Restraint is the rule. Only two hues: sage-mint field + mint-green accent. The monochrome hero object is grey `#8a8a8a` by design — the mint glow colorizes it selectively, which is the entire visual thesis.

---

## Typography

### Primary — Inter (Google Fonts)
**Why:** Geometric sans with a strong Bold Italic that feels clinical and modern. Weight 900 italic reads like a medical chart header. The `>` bullet prefix gains a terminal/command-line authority from Inter's sharp geometry.

| Role | Weight | Style | Size |
|---|---|---|---|
| Hero word ("Brain") | 900 | italic | 120 px |
| Concept label ("system-1") | 700 | italic | 48 px |
| Prefix ("our") | 600 | italic | 36 px |
| Bullet points ("> fast") | 400 | italic | 28 px |
| Subtitle | 400 | italic | 22 px |

> All text is italic throughout. This is non-negotiable to the aesthetic — upright text would break the clinical energy.

### Secondary — Playfair Display (Google Fonts)
**Why:** Serif script personality contrasts with Inter's clinical rigidity. Used only for the logo/watermark marks, creating a brand signature within an otherwise purely functional layout.

| Role | Weight | Style | Size |
|---|---|---|---|
| Logo mark ("EM") | 400 | italic | 40 px |
| Watermark ("editmastery") | 400 | italic | 24 px |

---

## Elements & Assets

### 1. Hero Object — Monochrome 3D Render
**Type:** Photo / AI-generated image
**AI Generation Prompt:**
```
3D rendered brain model, side profile view, fully desaturated grey (#8a8a8a),
photorealistic high-detail sculpt, soft diffuse studio lighting from top-left,
subtle ambient occlusion in sulci, matte surface with slight SSS, white-grey
gradient background, isolated, no color, clinical medical illustration style,
8k resolution, Blender/Cinema4D aesthetic
```
- Size: ~65% viewport width, height auto
- Partially cropped at frame edge (extends ~20% beyond on positioning side)
- zIndex: 3 (behind dashed ring, in front of grid and curves)

### 2. Dashed Highlight Circle — Diagnostic Scan Ring
**Type:** SVG shape (handled in create-animation)
- Stroke: `#1a1a4e`, strokeWidth: `3px`, strokeDasharray: `12,8`
- Radius: ~100 px (200 px diameter)
- Positioned overlapping the hero object's region of interest (~30% offset from center)
- zIndex: 4

### 3. Mint Glow Fill — Region Colorizer
**Type:** SVG radial gradient shape (handled in create-animation)
- Center: `#00f5a0` at 100% opacity → edge: transparent
- Diameter: ~190 px (slightly inside dashed ring)
- zIndex: 2 (renders behind hero object to simulate colorization via blend or overlay mode)

### 4. Grid Background
**Type:** SVG/canvas texture (handled in create-animation)
**Creation method:** Render a grid of `1px` horizontal + vertical lines with `~40px` spacing, color `rgba(150,180,170,0.08)`. Draw programmatically in Remotion using a nested loop of SVG `<line>` elements or a background-image CSS gradient trick:
```css
background-image:
  linear-gradient(rgba(150,180,170,0.08) 1px, transparent 1px),
  linear-gradient(90deg, rgba(150,180,170,0.08) 1px, transparent 1px);
background-size: 40px 40px;
```
- Covers central 70% of frame
- zIndex: 0

### 5. Flowing Energy Curves
**Type:** SVG animated path (handled in create-animation)
**Creation method:** 2–3 sinusoidal `<path>` elements spanning full viewport height. Generate cubic bezier curves with control points that oscillate across the X axis (±200 px amplitude). Stroke: `#2ee8a5`, opacity: `0.35`, strokeWidth: `2px`.
- zIndex: 1

### 6. Barcode Chrome
**Type:** Decoration (handled in create-animation)
- Standard UPC barcode SVG, `120×40 px`, color `#2a2a2a`
- Alternates corner position per scene: top-left or bottom-right
- Instant reposition on scene cut (no transition animation)
- zIndex: 6

### 7. Logo Mark
**Type:** Text element (handled in create-animation)
- Content: `EM` — replace with your brand mark
- Font: Playfair Display italic, 40 px, `#2ee8a5`
- Position: `top-right` quadrant (~70% x, 8% y)
- zIndex: 6

### 8. Watermark
**Type:** Text element (handled in create-animation)
- Font: Playfair Display italic, 24 px, `#2ee8a5`
- Position: bottom-center (50% x, 92% y)
- zIndex: 6

---

## Animation Map

### Toolkit Component → Spring → Timing

| Animation | Toolkit Component | Spring | Duration | Easing |
|---|---|---|---|---|
| Hero object slide (right ↔ left) | `PerspectiveTilt` (x-axis only, no tilt) or raw `translateX` | `gentle` | 48 frames (2.0s) | easeInOut |
| Concept label entrance | `SplitReveal` | `snappy` | 12–14 frames (0.5s) | easeOut |
| Bullet point entrance (stagger) | `Typewriter` or `CharStagger` | `snappy` | 12 frames each, stagger: 17 frames (0.7s) | easeOut |
| Hero title entrance ("Brain") | `KineticLine` | `elastic` | 16 frames (0.67s) | easeOutBack |
| Dashed circle draw | `MaskExpand` (adapted to stroke) | — | 24 frames (1.0s) | easeOut |
| Mint glow pulse | `WaveDistort` scale channel only | `wobbly` | 48 frames (2.0s) loop | sinusoidal |
| Flowing curves | `PathFollower` | — | 96–144 frames (4–6s) loop | linear |
| Scene exit (text slide-out) | `SplitReveal` reverse | `snappy` | 12 frames (0.5s) | easeAccel |

### Spring Detail

```
gentle   → for hero object slides: mass:1, stiffness:80, damping:20
snappy   → for text entrances: mass:0.5, stiffness:200, damping:20
elastic  → for hero headline: mass:1, stiffness:150, damping:12
wobbly   → for glow pulse: mass:1, stiffness:100, damping:8
```

### Stagger Logic (Bullet Points)
Each bullet: `translateX(-40px → 0) + opacity(0 → 1)` over 12 frames.
Stagger offset: `bulletIndex × 17 frames` from scene start.
3 bullets total → last bullet finishes at frame ~51 from scene start (~2.1s).

---

## Effects Stack

### 1. GridOverlay (custom — replaces `Dots`)
```
pattern:    CSS gradient grid
spacing:    40 px
color:      rgba(150, 180, 170, 0.08)
lineWidth:  1 px
coverage:   70% of frame center
zIndex:     0
```

### 2. FlowingEnergyCurves (replaces `PathFollower`)
```
count:        3 sinusoidal SVG paths
color:        #2ee8a5
opacity:      0.35
strokeWidth:  2 px
animation:    strokeDashoffset continuous, ~50 px/s
loop:         4–6s
zIndex:       1
```

### 3. MintGlowHighlight (custom radial gradient)
```
centerColor:    #00f5a0
edgeColor:      transparent
radius:         95 px
pulseScale:     1.0 → 1.03 → 1.0
pulseOpacity:   0.70 → 0.85 → 0.70
pulseDuration:  48 frames (2.0s) loop
zIndex:         2
```

### 4. DashedCircleScan (custom SVG stroke animation)
```
shape:          SVG <circle>
stroke:         #1a1a4e
strokeWidth:    3 px
strokeDasharray: 12, 8
strokeDashoffset: 628 → 0 (full circumference of r=100)
drawDuration:   24 frames (1.0s)
easing:         easeOut
zIndex:         4
```

### 5. Light post-processing (BIBLE effects at REDUCED intensity)
> **BIBLE rules override**: Grain, Vignette, EdgeBlur, LightLeak are ALWAYS present per BIBLE.
> However, on this light/clinical template, use REDUCED intensities:
> - Grain: `opacity: 0.02` (not 0.04)
> - Vignette: `i: 0.3` (not 0.5)
> - EdgeBlur: `intensity: 20, color: "rgba(180,200,190,0.3)"` (light sage, not dark)
> - LightLeak: `progress max 0.1` (barely visible, not 0.3)
> - Ghost: `opacity: 0.02` (barely perceptible)
> - Bokeh: `n: 3` (fewer, not 5-6)
> - ChromaticAberration: on accent word only, `intensity max 1.0` (subtle)
> `GlitchSlice` on final frames only (last 6–8 frames) as exit distortion.

### 6. Mint Glow Colorization — Blend Mode Pattern
> The mint glow MUST colorize the hero object, not just sit behind it.
> Layer stack: glow behind (opacity 0.7) → hero → glow duplicate above (opacity 0.3, mix-blend-mode: screen).
> This creates the selective colorization effect visible in the reference video.

### 7. Scene Transition Crossfade
> Scene overlaps (4-8 frames) must use opacity crossfade to prevent double-display.
> Outgoing scene fades out over 6 frames, incoming fades in over 6 frames.

---

## Camera (Per Scene)

| Scene | Movement | Zoom | Duration | Notes |
|---|---|---|---|---|
| S1 — Opening Hold | Static, ~2 px ambient drift right | 1.0 | 48 frames | Near-motionless. Hero object floats in place. |
| S2 — Title Card | Slow push-in toward center | 1.0 → 1.05 | 96 frames | Smooth easeInOut. Parallax: grid at 50% hero speed. |
| S3 — Transition to Concept-A | Quick pan right following hero | 1.0 | 36 frames | Camera follows hero object rightward. |
| S4 — Concept-A Detail | Near-static, 2 px slow drift right | 1.0 | 216 frames | Subtle 2-layer parallax (grid bg at 50% fg speed). |
| S5 — Transition to Concept-B | Pan left following hero mirror | 1.0 | 72 frames | Smooth easeInOut. Text exits opposite direction. |
| S6 — Concept-B Detail | Near-static, 2 px slow drift left | 1.0 | 192 frames | Mirror of S4 parallax treatment. |
| S7 — Loop Reset | Reset to center opening composition | 1.0 | 144 frames | All elements return to title positions. |

**Parallax implementation:**
```
Layer 0 (grid):    moves at 0.5× the camera X displacement
Layer 1 (curves):  moves at 0.7× the camera X displacement
Layer 2 (hero):    moves at 1.0× (direct camera follow)
Layer 3+ (text):   moves at 1.1× (slight counter-parallax for depth)
```

---

## Scene Structure (frames at 24 fps)

| Scene | Frames | Duration | Layout | Key Animation |
|---|---|---|---|---|
| **S1** — Opening Hold | 0 → 48 | 2.0s | Hero right-edge, static UI chrome | Ambient 2px drift, hero floats |
| **S2** — Title Card | 48 → 144 | 4.0s | Hero center, `"our" + "Brain"` text left, flowing curves | Hero slides to center, KineticLine headline, flowing curves activate |
| **S3** — Transition to Concept-A | 144 → 192 | 2.0s | Hero slides right, label appears | gentle spring translateX, dashed circle begins drawing |
| **S4** — Concept-A Detail | 192 → 408 | 9.0s | Hero right, label + 3 bullets left, dashed ring + glow | CharStagger label, then 3× Typewriter bullets staggered ×17f, glow pulse loops |
| **S5** — Transition to Concept-B | 408 → 480 | 3.0s | Hero mirrors left, Concept-B label appears right | translateX hero 400px left, text swap, circle redraws |
| **S6** — Concept-B Detail | 480 → 672 | 8.0s | Hero left, label + 3 bullets right, dashed ring + glow | Mirror of S4 — identical timing, mirrored positions |
| **S7** — Loop Reset | 672 → 816 | 6.0s | Return to title-card composition | All elements slide back to title positions, seamless loop |

**Total runtime:** 816 frames · 34s (or extend with S8 second-pass repeat to ~44s / 1070 frames)

### Timing Philosophy
```
Hold:       2s (let viewer read / orient)
Animate:    0.5s per text element
Stagger:    0.7s between bullet points
Transition: 2.0s between scenes (unhurried)
Detail hold: 8–9s per concept section
```

---

## Mood & Best For

**Mood keywords:** clinical · scientific · educational · diagnostic · sterile · authoritative · calm · minimal · mint-sage · monochrome-with-accent

**Best for:**
- Educational explainers comparing two opposing concepts (A vs B)
- Psychology / neuroscience / behavioral science content
- Medical or health infographics
- Product feature comparisons (Plan A vs Plan B)
- Scientific concept breakdowns
- Professional LinkedIn content
- Looping social media autoplay videos (the loop is seamless by design)

**Not suited for:** high-energy content, entertainment, lifestyle, emotional storytelling. The restraint is the strength — it signals expertise and seriousness.

---

## Signature Animations (Implementation Notes)

### MirrorSwap
The entire composition flips left-right between Concept-A and Concept-B:
1. Hero: `translateX(55% → -5%)` with `gentle` spring over 48 frames
2. Outgoing text: `translateX(0 → 80px) + opacity(1 → 0)` over 12 frames with `easeAccel`
3. Incoming text: `translateX(-80px → 0) + opacity(0 → 1)` over 12 frames with `easeOut`, delayed 12 frames
4. Dashed circle: opacity(1 → 0) at midpoint, reposition, opacity(0 → 1) + redraw

### DashedCircleScan
```
SVG circle, cx/cy at region of interest on hero
stroke: #1a1a4e, strokeWidth: 3, strokeDasharray: "12 8"
strokeDashoffset: interpolate(f, [0, 24], [628, 0])  // draws clockwise
Simultaneously: mintGlow scale from 0 → 1 over same 24 frames
```

### StaggeredBullets
```
bullets = ["> fast", "> automatic", "> unconscious"]
each bullet i:
  startFrame = sceneStart + 24 + (i × 17)
  translateX: interpolate(f, [start, start+12], [-40, 0])
  opacity:    interpolate(f, [start, start+8], [0, 1])
  font:       Inter 400 italic 28px, color: #1a2a2a
  prefix ">": color: #2ee8a5 (accent)
```
