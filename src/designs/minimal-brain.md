# minimal-brain

**Visual type:** `ai-image` — 3D brain renders (grey + coral)

**Mood:** Ultra-minimal white educational explainer — clinical authority with warmth, where a single 3D hero object bridges typography and illustration.

---

## Palette

| Role | Token | Hex |
|---|---|---|
| DARK | Background warm near-white | `#f5f5f5` |
| LIGHT | Surface pure white (title card center) | `#ffffff` |
| ACCENT | Red — single focal keyword only | `#d4382c` |
| WHITE | Hero object primary / coral 3D render | `#e8706a` |
| TX_DARK | Text primary near-black | `#1a1a1a` |
| SUBTLE | Ghost watermark / dot-grid / decorative | `#d5d5d5` / `#c8c8c8` |

**Extended object palette (3D brain states):**
- Small monochrome: `#7a7a7a` → `#a0a0a0` (greyscale gradient)
- Large saturated: `#e8706a` primary, `#c94f4a` shadows, `#f0918b` highlights
- Pin/needle: `#b0b0b0`
- Swoosh arc: `#e0e0e0` → `#d0d0d0`
- Zigzag decor: `#2a2a2a`

**Rule:** 95% achromatic. ACCENT used for exactly one word per scene. Never more than one saturated element on screen simultaneously.

---

## Typography

### Primary — Inter (geometric sans-serif)
- **Weights:** 400, 900
- **Google Fonts:** `Inter`
- **Used for:** Ghost watermark (900, 120–140px, color `#d5d5d5`), body labels (400, 20–22px), short headlines, watermark branding (700, 14–16px)
- **Why:** Maximum optical neutrality. Weight 900 creates structural mass at large sizes without decorative noise; weight 400 disappears into white space at small sizes. Tight tracking (−2px) at display sizes keeps ghost text from feeling loose.

### Secondary — Playfair Display (high-contrast didone serif)
- **Weights:** 700 italic
- **Google Fonts:** `Playfair Display`
- **Used for:** Bullet list items (36–44px), accent keyword "modes" (44–48px, color ACCENT)
- **Why:** The sharp thick-thin contrast of a didone reads as intellectual and editorial — it signals "curated knowledge" rather than "slide deck". Italic cuts tension with the rigid sans-serif structure. Never used upright; the italic is the entire personality.

### Scale reference
```
ghostWatermark : 120–140px / Inter 900 / #d5d5d5 / tracking -2px
accentKeyword  :  44–48px  / Playfair Display 700i / #d4382c
bulletItem     :  36–44px  / Playfair Display 700i / #1a1a1a
bodyLabel      :  20–22px  / Inter 400 / #1a1a1a
watermark      :  14–16px  / Inter 700 / #1a1a1a
```

---

## Elements & Assets

### hero-3d-object
Two render states of the same object used at different scales and saturation levels.

- **Small / monochrome (~120×90px):** Desaturated studio render, sits atop a pin-needle element at center 50% / 45%. Slight float animation in idle state.
- **Large / saturated (700-900px wide):** Full-color render with subsurface scattering, partially cropped by frame edge (left or right depending on scene). Must cover 40-60% of viewport dimension — 550px is TOO SMALL for visual impact.

**Asset type: real photo / AI render**
AI generation prompt:
> "Photorealistic 3D render of an anatomically simplified human brain, studio product photography style, soft diffused lighting from upper-left, subtle ambient occlusion in the folds, very soft drop shadow (10px blur, 5% opacity), on pure white background, no outline strokes, smooth surfaces. Two versions: one fully desaturated grayscale (#7a7a7a base), one in warm coral pink (#e8706a primary, #c94f4a shadows, #f0918b highlights) with realistic subsurface scattering on the surface. PNG with transparency. Medical illustration meets product photography."

For other objects (heart, molecule, atom, etc.), replace "human brain" with the target object and match the same render style and color states.

**SVG fallback (when AI images unavailable):**
If coding SVG instead of using AI renders, the SVG MUST have:
- 3+ overlapping layers (base shape + detail texture + highlight rim)
- Multiple gradients (radial for volume, linear for lighting direction)
- Internal texture elements (5+ shapes: folds, craters, veins, etc.)
- Rim/edge highlight (semi-transparent stroke simulating studio backlight)
- `filter: drop-shadow(0px 10px 15px rgba(0,0,0,0.08))` for realistic lift
- In "large" state: 700-900px, partially cropping off one edge of viewport
- **Edge blending**: large state MUST have a mask-image gradient fade on the frame-edge side
  `maskImage: "linear-gradient(to right, transparent 0%, black 8%, black 100%)"` (adjust direction per side)
  This prevents the hard opaque block look — the hero blends into the white background at edges

---

### pin-needle
Thin vertical line (2px wide, ~40% viewport tall, color `#b0b0b0`) with an inverted triangle at the top (~12px). Object rests atop the triangle. Creates scientific specimen / museum display feel.

**Asset type: icon → handled in create-animation**
Implementation: two `<div>` elements — vertical line via `width:2, height:40%, backgroundColor:'#b0b0b0'` and inverted triangle via CSS `border` trick or inline SVG. Position absolute, center-x, below brain.

---

### ghost-watermark-text
A single large word (e.g. "brains", "hearts", "modes") rendered at 120–140px in Inter 900 at `#d5d5d5`. Sits behind the hero object. Object visually replaces one letter in the word. Fades opacity during transitions.

**Asset type: icon → handled in create-animation**
Implementation: absolute-positioned `<span>` with `fontSize:140, fontWeight:900, color:'#d5d5d5', zIndex:0`. Use `letter-spacing` to create a gap where the object overlaps the replaced letter. Animate opacity with `interpolate()`.

---

### staggered-bullet-list
Three keywords in Playfair Display 700 italic, each preceded by a solid dot (`•`). Left-aligned or right-aligned block depending on brain position in scene. Items appear sequentially with fade + slide-up.

**Asset type: icon → handled in create-animation**

---

### dot-grid-overlay
**LINE grid with intersection dots** (graph-paper style) in `#c8c8c8`. Covers ~60-80% of viewport. Opacity ~0.2–0.3. Adds clinical/scientific paper texture.

**Asset type: texture → creation method (SVG — CSS does NOT render reliably):**
```tsx
<svg width={W} height={H} style={{ position: "absolute", opacity: 0.2 }}>
  {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
    <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#c8c8c8" strokeWidth={0.5} />
  ))}
  {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
    <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#c8c8c8" strokeWidth={0.5} />
  ))}
  {/* Intersection dots for scientific precision */}
  {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
    Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
      <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#c8c8c8" />
    ))
  )}
</svg>
```
The grid should cover most of the frame, not just one side. The intersection dots are critical — they differentiate a "technical/scientific" grid from a plain line overlay.

---

### swoosh-curve
Large decorative arc in light grey gradient sweeping from one corner to its diagonal opposite. Creates directional eye flow toward the text block. Always positioned on the same side as the text (opposite to the brain).

**Asset type: icon → handled in create-animation**
Implementation: SVG `<path>` with cubic bezier filled with `linearGradient(#e0e0e0, transparent)`. Full height, ~200px wide. Position absolute, `zIndex` behind brain.

---

### accent-highlight-zone
Geometric accent overlay on the hero object — NOT limited to detail scenes, use in ANY scene where the hero is prominent. The Pinterest reference uses a dashed circle to add a "scientific diagram" layering effect. Variants: dashed circle, arc segment, rotated square, bracket pair, crosshair.

**MANDATORY**: at least 1 scene per video must include this overlay. It must animate INDEPENDENTLY of the hero (slow rotation, dash-offset crawl, scale pulse).

**Asset type: icon → handled in create-animation**
Implementation: SVG `<circle>` with `stroke-dasharray="12 8"`, `fill` with accent color at 0.10-0.20 opacity, `stroke` in accent or muted grey. Position overlapping the hero object. zIndex ABOVE hero (6-8). Animate with scale-in spring + continuous slow rotation (`rotate(${frame * 0.5}deg)`). Size ~200-400px diameter (60-120% of hero size).

---

### category-label
Bold accent-colored label (24-32px, Inter 700, `#d4382c`) positioned directly ABOVE the bullet list in detail scenes. Shows the section name: "system-1", "fight", "active", etc. Creates a semantic anchor that connects the bullet traits to their category.

**Asset type: text → handled in create-animation**
Implementation: `<div>` with `fontSize:28, fontWeight:700, color:ACCENT, letterSpacing:2`. Position 20-40px above the first bullet item. Animates in with the scene (fade + slight slide-up).

---

### zigzag-decor
Small chevron / zigzag marks (~40px) in `#2a2a2a`, one in top-left corner, one in bottom-right. Only visible during title card scenes. Adds graphic tension without visual weight.

**Asset type: icon → handled in create-animation**
Implementation: SVG polyline with zigzag path, or `PathFollower` component with a pre-defined zigzag SVG path. Animate with slide-in from off-screen edge.

---

## Animation Map

| Motion | Toolkit Component | Spring Preset | Timing |
|---|---|---|---|
| Bullet list stagger (fade + slide-up per item) | `SplitReveal` or manual `interpolate` map | `gentle` | 15 frames per item, 18-frame delay between items |
| Accent keyword pop ("modes") | `KineticLine` or spring scale on `<div>` | `snappy` | 0→1 scale in ~24 frames with overshoot |
| Ghost text reveal | `MaskExpand` or `interpolate` opacity | — | 20-frame fade in/out at transitions |
| Brain morph: small grey → large color | `interpolate` on scale + CSS grayscale filter | `elastic` | 48 frames, `easeOutBack` equivalent |
| Brain float (idle oscillation) | Custom `Math.sin` on translateY + rotate | — | `translateY: Math.sin(frame/30)*5`, `rotate: Math.sin(frame/45)*2deg`, continuous |
| Brain slide: right → left (or reverse) | `interpolate` on translateX | `heavy` | 48 frames, `easeInOutCubic` |
| Brain shrink + desaturate (loop reset) | `interpolate` on scale + CSS grayscale | `gentle` | 60 frames, `easeInOutQuad` |
| Zigzag decor slide-in from corner | `ArcEntrance` or translateX/Y interpolate | `snappy` | 18 frames, slide from off-screen |
| Dot-grid fade in with scene | `interpolate` opacity | — | 20-frame fade tied to scene start |
| Pin needle static reveal | `interpolate` opacity | — | 10-frame fade on scene entry |

**Stagger formula (24fps adaptation from 60fps source):**
```tsx
// Source was 60fps: delay = index * 18 frames
// At 24fps: delay = index * 7 frames
const delay = index * 7;
const progress = interpolate(frame - sceneStart - delay, [0, 6], [0, 1], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  easing: Easing.out(Easing.quad),
});
```

**Brain morph scale (easeOutBack):**
```tsx
// Easing.bezier(0.34, 1.56, 0.64, 1) — slight overshoot
const scale = interpolate(frame, [morphStart, morphStart + 12], [0.2, 1.0], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  easing: Easing.bezier(0.34, 1.56, 0.64, 1),
});
const grayscale = interpolate(frame, [morphStart, morphStart + 12], [1, 0], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
});
// Apply: style={{ transform: `scale(${scale})`, filter: `grayscale(${grayscale})` }}
```

---

## Effects Stack

| Effect | Component | Parameters |
|---|---|---|
| Dot-grid texture | `Dots` (from lib/effects) or CSS radial-gradient | `dotRadius: 1px`, `spacing: 20px`, `color: #c8c8c8`, `opacity: 0.35` |
| Vignette | `Vignette` | Very subtle — `intensity: 0.03`, `radius: 80%`. Barely perceptible, darkens edges 2–3% only. |
| Ghost watermark | Custom `<div>` with text (not an effect component) | `fontSize: 140`, `fontWeight: 900`, `color: #d5d5d5`, `zIndex: 0` |
| Drop shadow on brain | CSS `filter: drop-shadow()` | `0px 10px 10px rgba(0,0,0,0.05)` — extremely subtle lift |
| Swoosh arc | Custom SVG (not a standard effect) | Light grey gradient fill, cubic bezier path, full height, ~200px wide band |

**Not used in this template:** Grain, LightLeak, ChromaticAberration, ScanLineFlash, Ghost (effect), EdgeBlur. This aesthetic is deliberately clean — adding grain or aberration would break the clinical white-space intention.

---

## Camera

This template uses **flat 2D simulated depth** — no true camera transform. All "camera movement" is achieved through element-level scale and translation.

### 3 depth layers (Z-stack)
| Layer | Contents | z-index |
|---|---|---|
| Z0 — Background | White surface, swoosh arc | 0 |
| Z1 — Texture | Dot-grid overlay | 1 |
| Z2 — Foreground | Brain, text, pin, ghost watermark, zigzag | 2–10 |

### Camera simulations by scene type

**Title card (idle):**
No movement. Static composition. Brain has a subtle float oscillation (`Math.sin`) that gives a "breathing" quality. Zigzag corners anchor the frame edges.

**Push-in (title → detail transition):**
Scale the brain from 0.2 → 1.0. Simultaneously fade ghost text to opacity 0 and translate brain from center to right-center (`translateX: +15%`). Duration: 12 frames. Easing: `Easing.bezier(0.34, 1.56, 0.64, 1)` (easeOutBack with slight overshoot).

**Pan horizontal (System 1 → System 2):**
Translate brain on X-axis from right-center (`+30% viewport`) to left-center (`−30% viewport`). Simultaneously cross-fade the bullet lists (old list fades out, new list staggered in). Duration: 12 frames. Easing: `Easing.bezier(0.65, 0, 0.35, 1)` (easeInOutCubic).

**Pull-out (detail → title loop reset):**
Reverse push-in. Scale brain from 1.0 → 0.2, reapply grayscale filter from 0 → 1, translate back to center. Ghost text fades back in. Duration: 15 frames. Easing: `Easing.inOut(Easing.quad)`.

**Key principle:** The brain element is the camera's anchor. Every "camera move" is actually the brain element changing scale or position. Viewer reads it as zoom/pan due to the brain's dominance in the frame.

---

## Scene Structure

Total cycle: **648 frames at 60fps = ~270 frames at 24fps ≈ 11.25 seconds**

| # | Scene ID | Frames (24fps) | Duration | Content |
|---|---|---|---|---|
| 1 | `title` | 0 → 48 | 2s | White bg. Small grey brain on pin. Ghost watermark "brains" behind. "our" label fades in. "operates in two distinct" fades in below. Zigzag corners slide in. |
| 2 | `modes-reveal` | 48 → 96 | 2s | "modes" pops in with spring scale at end of subtitle line (Playfair Display 700i, `#d4382c`, 48px). All title elements fully visible. |
| 3 | `transition-in` | 96 → 120 | 1s | Brain scales 0.2→1.0 + desaturates→color. Shifts to right-center. Ghost text fades out. Zigzag fades out. Dot-grid and swoosh fade in. |
| 4 | `system1` | 120 → 192 | 3s | Large pink brain right-center, partially cropped right. Dot-grid left half. Swoosh right. Bullet list left: "Fast" (frame 120), "Automatic" (+7f), "Unconscious" (+14f). Brain idle float. |
| 5 | `slide` | 192 → 212 | ~0.8s | Brain slides X from right (+30%) to left (−30%). Old bullet list fades out. Background elements shift. |
| 6 | `system2` | 212 → 284 | 3s | Large pink brain left-center, cropped left. Dot-grid right half. Swoosh left. Bullet list right-bottom: "Slow" (frame 212), "Conscious" (+7f), "Effortful" (+14f). Brain idle float. |
| 7 | `transition-out` | 284 → 312 | ~1s | All elements fade out. Brain scales 1.0→0.2 + reapplies grayscale. Pin reappears. Ghost text fades back in. Zigzag slides back. → Loop to frame 0. |

**Loop structure:** Cycle repeats for desired duration. For a 30s video at 24fps (720 frames), run ~2.7 cycles. Use `frame % 312` to loop.

**Breathing room rule:** Never more than 3 text elements + brain visible simultaneously. Each scene uses the full white space as a compositional element, not as empty void to fill.

**Bottom-zone fill (detail scenes):** In system1/system2 scenes, the bottom 20% of viewport (y=1550-1920) must NOT be empty. Add at minimum: a decorative label (watermark, source credit, category tag), a thin horizontal separator line, or a small repeating pattern. This prevents the "floating content" look.

**Accent highlight zone (detail scenes):** Each detail scene should include a dashed-circle or region highlight overlay on the hero object, filled with accent color at 0.1-0.2 opacity. This adds the scientific "focus zone" feel from the Pinterest reference and increases visual density.

### ⚠ COMPOSITION VARIATION — Le template n'est PAS un moule

La scene structure ci-dessus est la structure de la RÉFÉRENCE Pinterest. C'est UN exemple,
pas le seul layout permis. Chaque nouvelle vidéo DOIT varier sa composition.

**Layouts alternatifs pour les scènes "detail" (system1/system2 equivalent) :**

| Variant | Hero | Text | Quand utiliser |
|---|---|---|---|
| `asymmetric-classic` | Right/Left crop, 850px | Bullets opposite side | Référence originale — max 1 vidéo sur 3 |
| `hero-background` | Centered, full-bleed, opacity 0.12-0.2 | Gros texte par-dessus, centered | Quand le texte est court (1-2 mots clés) |
| `hero-bottom-anchor` | Ancré en bas (y=1200+), crop bottom | Texte en haut (y=200-600) | Pour inverser la gravité visuelle |
| `hero-peek-top` | Dépasse du haut du frame (y=-200) | Texte au centre-bas (y=900-1200) | Pour créer du mystère, tension |
| `split-diagonal` | Un côté d'une diagonale | Texte de l'autre côté | Pour comparaisons visuelles fortes |
| `text-dominant` | Petit (300px), flottant en corner | Grand texte dominant (80-100px) | Quand le message texte est plus important |

**Layouts alternatifs pour le titre (S1) :**

| Variant | Description |
|---|---|
| `pin-center` | Classique : ghost text + hero on pin + sous-titre (référence) |
| `text-first` | Grand titre typographique d'abord → hero apparaît ensuite en slide-in |
| `hero-reveal` | Écran blanc → hero scale-up depuis le centre → texte apparaît autour |
| `question-hook` | Question en gros (48-60px serif italic) → hero entre comme "réponse" |

**Apparition du texte — varier les techniques :**
- `stagger-up` : bullet fade + slide-up (classique, max 1/3 des vidéos)
- `TextScramble` : lettres qui se mélangent puis se stabilisent (toolkit)
- `SplitReveal` : mask horizontal qui révèle le texte (toolkit)
- `KineticLine` : texte qui entre en glissant horizontalement (toolkit)
- `scale-pop` : chaque mot scale de 0→1 avec spring (bon pour 1-2 mots)

---

## Mood & Best For

### Mood keywords
`clinical` · `minimal` · `scientific` · `editorial` · `premium-educational` · `white-space-heavy` · `serif-meets-sans` · `3d-object-hero` · `calm-authority` · `museum-specimen` · `breathing`

### Design principles at work
1. **Object-as-letter:** 3D object sits within the ghost watermark word, replacing one letter. Creates visual pun and memorable brand moment.
2. **Scale contrast storytelling:** Small grey (overview/concept) → large color (detail/traits). The zoom *is* the narrative arc.
3. **Typography hierarchy:** Ghost text (awareness layer) → headline (attention layer) → bullet serif (comprehension layer).
4. **Asymmetric mirroring:** Brain right + text left, then brain left + text right. Prevents visual monotony while maintaining structural consistency.
5. **Single accent color:** Red used for exactly one word. Never two.
6. **Loop-first:** All transitions designed to be seamless. Autoplay is the primary viewing context.

### Best for
- Educational concept explainers with exactly 2 contrasting states, modes, or phases
- Psychology, neuroscience, biology, or cognitive science topics
- Science and wellness brand content (medical, mental health, productivity)
- Social media loops: Instagram Reels, TikTok, YouTube Shorts
- Premium brand educational series (each episode one concept)
- Concept breakdowns with 2–3 key traits per side (the "list of 3" works best)
- Before/after, fast/slow, conscious/unconscious, hot/cold type comparisons

### Avoid for
- Topics requiring more than 3 trait words per section (layout breaks)
- Dark-mode content (this palette only works on white/near-white)
- High-energy content (fast cuts, aggressive music) — the pacing is deliberately meditative
- Complex data visualization — this is single-concept, single-object territory
