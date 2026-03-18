"""
Static context injected into Claude API prompts.
Contains toolkit/effects signatures and example scenario JSON.
"""

TOOLKIT_REFERENCE = """
## TOOLKIT COMPONENTS (import from "../lib/toolkit")

sp(frame, delay, fps, config) → number  // spring interpolation 0→1

CharStagger: text, delay=0, charGap=2, fontSize, fontWeight=900, fontFamily, color, from="bottom"|"top"|"left"|"right"|"scale"|"rotate", springConfig?, style?
TextScramble: text, delay=0, duration=20, fontSize, fontWeight=900, fontFamily, color, scrambleColor?, charset?, style?
Typewriter: text, delay=0, speed=1.5, fontSize, fontWeight=400, fontFamily, color, cursorColor?, style?
SplitReveal: text, delay=0, fontSize, fontWeight=900, fontFamily, color, axis="horizontal"|"vertical", distance=40, springConfig?, style?
KineticLine: words=[{text,speed,color?,bold?}], delay=0, fontSize, fontFamily, baseColor, direction="left"|"right", style?
CounterRoll: from=0, to, delay=0, duration=24, fontSize, fontWeight=900, fontFamily, color, suffix="", prefix="", style?
PathFollower: children, curve=[x1,y1,cx1,cy1,cx2,cy2,x2,y2], delay=0, duration=24, autoRotate=false, easing?, style?
ArcEntrance: children, delay=0, fromX=-200, fromY=100, curvature=0.5, springConfig?, style?
OrbitMotion: children, centerX, centerY, radius, speed=2, startAngle=0, opacity=1
GlitchSlice: children, intensity, slices=8
PerspectiveTilt: children, delay=0, axis="x"|"y"|"both", fromAngle=60, perspective=1000, springConfig?, style?
StaggerGrid: cols, rows, delay=0, cellGap=1.5, cellSize, gap=4, waveDirection="diagonal"|"radial"|"horizontal"|"vertical", renderCell=(col,row,progress)=>ReactNode, style?
MaskExpand: children, delay=0, shape="circle"|"diamond"|"horizontal"|"vertical", springConfig?, id?
WaveDistort: children, intensity=10, frequency=0.02, id?

## SPRINGS (available via import { SPRINGS } from "../lib/toolkit")
snappy:  { mass: 0.5, damping: 18, stiffness: 200 }
elastic: { mass: 0.8, damping: 10, stiffness: 180 }
heavy:   { mass: 1.5, damping: 22, stiffness: 160 }
gentle:  { mass: 1.2, damping: 28, stiffness: 80  }
wobbly:  { mass: 0.6, damping: 8,  stiffness: 150 }

## EFFECTS (import from "../lib/effects")
<Grain opacity={0.05} />
<Vignette i={0.7} />
<EdgeBlur intensity={40} color="rgba(0,0,0,0.6)" />
<Ghost t="text" f={frame} s="seed" fs={300} x={-80} y={400} r={-3} c="rgba(255,255,255,0.06)" fontFamily="Inter" />
<Dots f={frame} n={15} c="#ffffff" sp={0.5} sd="fp" />
<Bokeh f={frame} n={6} c="#ffffff" sd="bk" />
<LightLeak progress={0.5} color="#ffffff" />
<ChromaticAberration intensity={3}>{children}</ChromaticAberration>
<ScanLineFlash progress={0.5} />

## KEY IMPORTS
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, Img, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadFontName } from "@remotion/google-fonts/FontName";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { sp, CharStagger, TextScramble, Typewriter, SplitReveal, KineticLine, CounterRoll, PathFollower, ArcEntrance, OrbitMotion, GlitchSlice, PerspectiveTilt, StaggerGrid, MaskExpand, WaveDistort, SPRINGS } from "../lib/toolkit";
import type { SpringConfig } from "../lib/toolkit";
"""

EXAMPLE_SCENARIO = """{
  "name": "mono-blob-iter1",
  "designTemplate": "mono-blob",
  "transcript": "La lumiere bleue de ton ecran trompe ton horloge interne.",
  "duration": 240,
  "fps": 24,
  "imageAssets": [
    {"id": "phone-glow", "prompt": "flat black smartphone silhouette emitting blue light rays, minimal vector style, white background", "filename": "phone-glow.png", "width": 512, "height": 512, "removeBackground": true}
  ],
  "scenes": [
    {
      "id": 1,
      "label": "Hook — Lumiere bleue",
      "startFrame": 0,
      "endFrame": 82,
      "layout": "hero-top-center",
      "textReveal": "CharStagger from scale",
      "visualElements": [
        {"type": "ai-image", "id": "phone-glow", "props": {"filename": "phone-glow.png"}, "zLayer": 2, "entry": "scale-up snappy"},
        {"type": "organicBlob", "position": "top-right corner 60% off-screen", "zLayer": 4, "size": 300},
        {"type": "dotGridCircle", "position": "behind text block", "zLayer": 1, "diameter": 400}
      ],
      "text": [
        {"content": "lumiere", "role": "accent", "weight": 800, "size": 84},
        {"content": "bleue", "role": "secondary", "weight": 300, "size": 48}
      ]
    },
    {
      "id": 2,
      "label": "Problem — Horloge trompee",
      "startFrame": 80,
      "endFrame": 162,
      "layout": "split-horizontal-dashed-box",
      "textReveal": "Typewriter",
      "visualElements": [
        {"type": "svg-clock", "description": "SVG analog clock, flat black silhouette, 500px", "zLayer": 2},
        {"type": "dashedSelectionBox", "position": "right side", "zLayer": 2},
        {"type": "organicBlob", "position": "bottom-left 50% off-screen", "zLayer": 0, "size": 350}
      ],
      "text": [
        {"content": "horloge", "role": "accent", "weight": 800, "size": 78},
        {"content": "interne", "role": "secondary", "weight": 300, "size": 42}
      ]
    },
    {
      "id": 3,
      "label": "Reveal — Minuit",
      "startFrame": 160,
      "endFrame": 240,
      "layout": "hero-bottom-text-above",
      "textReveal": "SplitReveal vertical",
      "visualElements": [
        {"type": "svg-moon", "description": "Crescent moon, flat black, 550px", "zLayer": 2, "entry": "ArcEntrance from bottom"},
        {"type": "dotGridCircle", "position": "behind moon", "zLayer": 1, "diameter": 450},
        {"type": "organicBlob", "position": "top-right 50% off-screen", "zLayer": 4, "size": 260}
      ],
      "text": [
        {"content": "MINUIT", "role": "accent", "weight": 800, "size": 96}
      ]
    }
  ]
}"""
