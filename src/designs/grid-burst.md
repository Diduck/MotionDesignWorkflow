# Editorial Grid Burst

**Visual type:** `ai-image` — Full-bleed photos, product renders, flat illustrations

**Mood:** Authoritative editorial meets social-media urgency. Magazine journalism typography with TikTok/Reels pacing. Red palette signals alert and importance. Warm, tactile, grid-based — a notebook page near a window.

**Source analysis:** `references/pinterest/analyses/editorial-grid-burst.json`

---

## Palette

| Role | Hex | Usage |
|---|---|---|
| Background | `#f5f2ee` | Warm off-white, paper-like — all text/grid scenes |
| Background Alt | `#8b1a2b` | Deep maroon — inverted emphasis scene only |
| Primary | `#a8192e` | Brand names, star-bursts, key emphasis words |
| Accent | `#e8192c` | Brighter red for photo-overlay visibility |
| Text Dark | `#2d2d2d` | Near-black charcoal — body and supporting words |
| Text Light | `#6b6560` | De-emphasized supporting lines, trailing thoughts |
| Text On Dark | `#f4f0ea` | Cream — all text on inverted (red BG) scenes |
| Grid Lines | `#e8e4e0` | Subtle warm gray, 1px square grid cells |

---

## Typography

### Font 1 — Playfair Display (Google Fonts)
**Why:** The signature font of this design. High-contrast serif with strong italic personality. Its dramatic thick/thin stroke ratio creates the "magazine editorial" feel that defines the style. Works at both 96px headlines and 28px body copy.

| Role | Weight | Style | Size (1080w scaled) | Color |
|---|---|---|---|---|
| Headline | 800 | italic | 96–144px | `#a8192e` or `#2d2d2d` |
| Subhead | 500 | italic | 54–78px | `#2d2d2d` |
| Body | 400 | italic | 42–54px | `#2d2d2d` or `#6b6560` |
| On Dark | 700 | italic | 54–96px | `#f4f0ea` |
| On Photo | 700 | italic | 54–84px | `#ffffff` or `#e8192c` |

**Size scaling note:** Source was 720w. Multiply all source sizes by 1.5 to target 1080w. Original 64px headline → 96px at 1080w.

**Staircase layout:** Each successive text line indented `+40–60px` right from the previous. Base left margin `~90px`. Creates diagonal eye-path top-left to center.

**Line height:** 1.05 for headlines, 1.15 for subhead, 1.2 for body.

**Letter spacing:** `-0.02em` headlines, `-0.01em` subhead, `0em` body.

### Font 2 — Inter (Google Fonts)
**Why:** Not used in the original source, but recommended as a functional fallback/contrast weight for non-editorial variants of this template. If a scene needs a sans-serif supporting label, Inter 300 in `#6b6560` provides contrast against the serif hierarchy without breaking the palette.

---

## Elements & Assets

### 1. Grid Background
- **Type:** CSS pattern — created in code
- **Implementation:** The grid is a **floating rectangular element** (~450×550px), NOT a full-bleed background. It's positioned compositionally (center-right or center-left) and creates a textural accent zone. The rest of the background is clean off-white `#f5f2ee`.
- **Spec:** Dense crosshatch grid, `30px` cells at 1080w. Lines `#d0ccc6` (darker than BG for visibility), `1px` stroke, contained within a rectangular div. The grid must be CLEARLY VISIBLE — not a subtle hint.
- **On inverted scenes:** Grid can be full-bleed with lines `#7a1525` on `#8b1a2b` BG (exception: the inversion scene uses full grid for impact).
- **Z-index:** 1 (sits between background and content)
- **Remotion impl:**
  ```tsx
  // Floating grid element (NOT full-bleed):
  <div style={{
    position: 'absolute',
    width: 450, height: 550,
    right: 200, top: 350,
    backgroundImage: `repeating-linear-gradient(#e8e4e0 0 1px, transparent 1px 90px),
                      repeating-linear-gradient(90deg, #e8e4e0 0 1px, transparent 1px 90px)`,
    backgroundSize: '90px 90px',
  }} />
  ```

### 2. Diagonal Light Overlay
- **Type:** Decorative overlay — created in code
- **Spec:** Two soft white diagonal bands running 135deg (upper-right to lower-left). Each band ~150px wide at 1080w, `~15%` opacity. Feathered edges via `blur(12px)`. Slowly drifts `~15px` per scene.
- **Z-index:** 1
- **Remotion impl:**
  ```tsx
  background: `linear-gradient(135deg,
    transparent 20%, rgba(255,255,255,0.15) 25%,
    rgba(255,255,255,0.15) 35%, transparent 40%,
    transparent 55%, rgba(255,255,255,0.12) 60%,
    rgba(255,255,255,0.12) 68%, transparent 73%)`,
  filter: 'blur(12px)',
  transform: `translateX(${interpolate(frame, [0, sceneDuration], [0, 15])}px)`,
  ```
- **Toolkit mapping:** `LightLeak` at very low opacity with `rotation: 135` as alternative.

### 3. Star Burst Shape
- **Type:** Decorative shape — handled in create-animation
- **Spec:** 6–8 pointed irregular star, `300–525px` at 1080w. Placed in corners, `~40%` clipped off-screen. Pairs: top-right + bottom-left, or top-left + bottom-right. Color context: `#a8192e` on white scenes, `#f4f0ea` on inverted scene, `#2d2d2d` on some white scenes.
- **Entry:** `elastic` spring scale `0 → 1`. Continuous subtle rotation: `Math.sin(frame * 0.03) * 2` degrees.
- **Z-index:** 2
- **SVG approach:** `clip-path: polygon()` defining 8 irregular points, or inline SVG star path.

### 4. Curved S-Line
- **Type:** Decorative line — handled in create-animation
- **Spec:** Thin S-curve SVG path, `1.5px` stroke, color `#c0bbb5`. Runs vertically across ~30% of scenes as compositional guide.
- **Animation:** Stroke draw-on via `stroke-dashoffset` from `totalLength → 0` over `30 frames`.
- **Toolkit mapping:** `PathFollower` for draw-on animation.
- **Z-index:** 2

### 5. Text Block (Staircase)
- **Type:** UI element — handled in create-animation
- **Spec:** 3–7 lines, staircase indent `+40–60px` per line from base left `~90px`. Top anchor `~15%` from top (288px at 1920h). Mixed sizes per hierarchy role.
- **Z-index:** 3

### 6. Stock Photo Background
- **Type:** Full-bleed image — AI generation prompt below
- **AI prompt (business/money scene):** `"Cinematic close-up of a wooden desk, Euro banknotes scattered, hands writing in a notebook, calculator nearby, warm teal and amber lighting, shallow depth of field, bokeh background, editorial photography, f/2.0, desaturated slightly, film grain, vertical crop 9:16"`
- **AI prompt (workspace/laptop scene):** `"Bright airy minimal home office, MacBook laptop open on marble desk, glasses resting on keyboard, soft warm natural light from window, shallow depth of field, clean and aspirational, editorial stock photo style, vertical 9:16"`
- **Z-index:** 0

### 7. Flat Vector Illustrations
- **Type:** Illustration — AI generation prompt below
- **AI prompt:** `"Flat vector illustration of creative professionals, warm red yellow brown cream color palette, rounded friendly shapes, modern corporate illustration style similar to Notion or Slack, group of 2-3 figures (designer at laptop, illustrator with brush, person with phone), minimal background, SVG-style, white background, vertical crop"`
- **Z-index:** 3

### 8. Product Renders
- **Type:** Product image — AI generation prompt below
- **AI prompt (dollar bill):** `"Isolated $100 US dollar bill, slight tilt -5 degrees, clean white background, subtle drop shadow, product photography, high resolution, vertical composition"`
- **Z-index:** 3

---

## Animation Map

### Text Line Reveal (signature)
- **Toolkit:** Custom `interpolate` (or `SplitReveal` as base)
- **Spring:** `eOut` easing (not physics spring)
- **Timing per line:** `opacity: 0 → 1` over `6 frames`, `translateY: 20px → 0` over `6 frames`
- **Stagger:** `lineIndex * 7 frames` delay
- **Total reveal for 5 lines:** `~42 frames` (1.75s at 24fps)
- **Remotion pattern:**
  ```tsx
  const lineDelay = lineIndex * 7;
  const opacity = interpolate(frame - lineDelay, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const translateY = interpolate(frame - lineDelay, [0, 6], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const marginLeft = baseLeft + lineIndex * 50;
  ```

### Star Burst Entry
- **Toolkit:** Custom SVG + spring
- **Spring:** `elastic` (mass: 0.6, damping: 8, stiffness: 200)
- **Timing:** Scale `0 → 1` from frame 0 of scene. Overshoot to `~1.15` before settling.
- **Continuous:** `Math.sin(frame * 0.03) * 2` degrees rotation while on screen
- **Corner offset:** Position with `top: -130px, right: -130px` (etc.) so ~40% clips

### Product Image Entry
- **Toolkit:** Custom spring translate + rotate
- **Spring:** `snappy`
- **Timing:** `translateX/Y: 150px → 0` over `~20 frames`, `rotate: -8deg → -5deg` simultaneously
- **Start delay:** `lineCount * 7 + 10 frames` (after text is established)

### Illustration Entry (staggered)
- **Toolkit:** `StaggerGrid` or custom spring per element
- **Spring:** `wobbly` (mass: 0.8, damping: 12, stiffness: 180)
- **Timing:** Each illustration `translateY: 200px → 0`. Stagger: `elementIndex * 10 frames`
- **Total for 3 illustrations:** ~30 frames to fully settle

### Curved Line Draw-On
- **Toolkit:** `PathFollower`
- **Spring:** `eOut`
- **Timing:** `stroke-dashoffset: totalLength → 0` over `30 frames`

### Ken Burns (photo scenes)
- **Toolkit:** Custom `interpolate` on image transform
- **Timing:** `scale: 1.0 → 1.07` over full scene duration. `translateX: 0 → -38px` over full scene.
- **Pattern:** Always zoom-in + left pan. No zoom-out.

### Emphasis Shake (key words)
- **Toolkit:** Custom `Math.sin`
- **Timing:** Active for `8–10 frames` window at word reveal moment
- **Amplitude:** `Math.sin(frame * 1.5) * 3.5` px translateX

### White Flash Transition
- **Toolkit:** Custom `AbsoluteFill` overlay
- **Timing:** `opacity: 0 → 1 → 0` over `8–10 frames`. Peak at center frame.
- **Remotion:** Interpolate with keyframes `[0, 4, 9]` → `[0, 1, 0]`

---

## Effects Stack

### Grain
- `opacity: 0.04` — very subtle, just enough to add paper texture
- Applied on top of everything (highest z-index)
- Use on all scenes including inverted

### LightLeak (as Diagonal Bands)
- `opacity: 0.15`, `rotation: 135deg`
- On white/grid scenes only — skip on photo scenes
- `blendMode: normal`

### Vignette
- `opacity: 0.2` on photo scenes only
- Creates cinematic frame, darkens edges to focus on text overlay
- Skip on grid/text scenes — paper aesthetic needs clean edges

### Bokeh
- Photo scenes only, `opacity: 0.15`, `count: 6–8`
- Warm tones matching photo palette
- Reinforces shallow DoF feel

**No Grain animation, no ChromaticAberration, no ScanLineFlash** — this design is clean and controlled. Distortion effects break the editorial premium feeling.

---

## Camera (Per Scene)

| Scene Type | Camera | Parameters |
|---|---|---|
| Text/Grid scene | Static | No movement. Only elements animate in. |
| Photo scene | Ken Burns | `scale: 1.0 → 1.07`, `translateX: 0 → -38px` over full scene duration |
| Inverted (red BG) scene | Static | Hard cut in, no camera movement. Text already centered. |
| Transition (white flash) | Static | Brief overlay, no movement needed. |

**No parallax layers, no noise wander, no screen shake.** The camera restraint is intentional — movement lives in the elements, not the frame.

---

## Scene Structure (at 24fps)

**Pattern:** `TEXT-GRID → [FLASH] → TEXT-GRID → [CROSSFADE] → PHOTO → [FLASH] → TEXT-GRID-INVERTED → [CUT] → TEXT-GRID → ...`

| Scene | Type | Duration | Frames | Transition Out |
|---|---|---|---|---|
| S1 — Hook | Text/Grid | 2.5s | 60fr | White flash (9fr) |
| S2 — Thesis | Text/Grid | 2.5s | 60fr | White flash (9fr) |
| S3 — Context | Text/Grid | 2s | 48fr | Crossfade (12fr) |
| S4 — Photo A | Photo | 4s | 96fr | White flash (9fr) |
| S5 — Danger | Inverted (red BG) | 2s | 48fr | Hard cut (0fr) |
| S6 — Detail | Text/Grid | 4s | 96fr | White flash (9fr) |
| S7 — List | Text/Grid | 4s | 96fr | Crossfade (12fr) |
| S8 — Photo B | Photo | 2.5s | 60fr | White flash (9fr) |
| S9 — Beat | White breath | 0.75s | 18fr | Dissolve (6fr) |
| S10 — Conclusion | Text/Grid | 7s | 168fr | Fade out |

**Total at 24fps:** ~720 frames = 30 seconds

### Key frame landmarks
- `0–60` — Hook text grid
- `69–129` — Thesis text grid
- `177–273` — Photo scene A (with Ken Burns)
- `282–330` — Inverted red scene (hard cut IN at 282)
- `339–435` — Detail text grid (most lines)
- `444–540` — List/trails text grid (PathFollower line)
- `552–612` — Photo scene B
- `621–639` — White breath/transition
- `645–813` — Conclusion text grid

---

## Signature Animations

### 1. Staircase Text Reveal
Each text line appears with `fade (0→1) + slideUp (20px→0)` over 6 frames, staggered by 7 frames per line, with left margin increasing `+50px per line`. The progressive indent turns a simple reveal into a dynamic diagonal cascade guiding the eye from top-left to center-right.

### 2. Star Burst Punctuation
Irregular 8-pointed stars scale in with `elastic` spring (overshoot), then oscillate `±2deg`. Always placed in opposite corner pairs, 40% off-screen. They appear at scene starts or topic shifts — visual exclamation marks replacing bullet points with geometry.

### 3. Color Inversion Shock
One scene, exactly once: entire palette inverts (`#f5f2ee` BG → `#8b1a2b`, dark text → `#f4f0ea`, red stars → cream stars). Entered via **hard cut** (no crossfade). Grid lines persist in inverted colors. Used for maximum dramatic emphasis at the narrative danger/tension peak.

---

## Mood & Best For

**Mood keywords:** editorial, authoritative, magazine, typography-first, warm-minimal, journalistic, urgent, premium, grid-based, serif-elegance

**Best for:**
- Business and tech news explainers
- Industry analysis and opinion pieces
- Brand acquisition or merger breakdowns
- Market trend and competitive commentary
- Thought leadership and manifesto content
- Any text-heavy narrative requiring typographic elegance over data visualization

**Tone reference:** Bloomberg Businessweek editorial page adapted for vertical video. Wes Anderson title cards meet high-end brand manifesto. Comic book star-burst emphasis marks filtered through luxury magazine restraint.

**Weaknesses to plan around:**
- Text-heavy — content quality drives engagement; design alone cannot save weak copy
- Star-burst motif repeats — limit to 1–2 per scene maximum to avoid visual fatigue
- Photo scenes shift aesthetic — use sparingly (max 2–3 in 30s) and always crossfade in/out
- No face/speaker on screen — purely text-driven, plan for caption/hook strength

---

## ⚠ MANDATORY — Visual Asset Requirements

**Despite being "typography-first", every scene MUST have at least one visual hero asset.**

The reference video uses 3D objects, product renders, and photographic elements (mask, chess piece, lightbulb, butterfly, AE icon, trees) alongside the text in EVERY scene. Text alone = amateur.

### Per-scene visual checklist:
- **Text-grid scene:** 1 product render OR 3D object (300-500px) placed to interact with text staircase. Text wraps around the visual, not isolated from it.
- **Photo scene:** Full-bleed photo with text overlay (as documented).
- **Inverted scene:** MUST still have at least 1 accent visual (150-300px) — color inversion alone is not enough. Add a silhouette, icon, or small object that reads well on the maroon background (cream/white fill).

### Visual types for this template:
- 3D rendered objects (chess pieces, masks, geometric forms)
- Product renders (logos, devices, branded items)
- Botanical/organic elements (trees, leaves, flowers)
- Small accent objects (butterfly, lightbulb, pen)
- The floating grid rectangle itself (decorative, NOT the hero)

### Spatial relationship text ↔ visual:
- Text on LEFT, visual on RIGHT (most common)
- Visual BEHIND text but partially clipped by grid element
- Visual ABOVE text, creating top-down reading flow
- Visual OVERLAPS the floating grid rectangle by ≥30% — grid is Z1, visual is Z2, the occlusion creates depth
- NEVER: text and visual in completely separate halves with no overlap
- NEVER: visual placed entirely outside the grid area — they must interact spatially

### Bottom-third fill (y=1300-1800):
- Every scene MUST have at least 1 element in the bottom third
- Options: star-burst corner piece, accent visual, diagonal light tail, dot cluster, curved S-line endpoint
- The bottom third should never be empty warm-white void

### Accent size minimums:
- Accent SVG: ≥200px width/height in code (renders ~180px+ with spring)
- On inverted scenes: hero ≥350px (20-30% bigger than on light bg to compensate contrast loss)
- Text accents (numbers, labels): fontSize ≥42px

### Effects intensity for this template (light/editorial mood):
- Vignette: `0.15-0.25` (very subtle — clean edges)
- EdgeBlur: `15-25` (gentle darkening, not heavy)
- Grain: `0.03-0.04` (paper texture, not film noise)
- Bokeh: `opacity 0.02` (barely visible warmth)
