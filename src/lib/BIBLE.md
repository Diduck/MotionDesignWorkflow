# Motion Design Bible — Principes Senior

## ⚠ RÈGLES ABSOLUES — AUCUNE EXCEPTION

Ces règles s'appliquent à TOUTES les animations, quel que soit le design template.
Un design template NE PEUT JAMAIS overrider ces règles.

1. **Camera JAMAIS statique — wander noise2D sur minimum 2 axes** — TOUJOURS (même si le template dit "static camera"). La caméra DOIT bouger en permanence sur **au moins 2 axes parmi X, Y, Z (scale), rotation**. Le pattern minimum obligatoire est `wX` + `wY` via noise2D avec des seeds et fréquences différentes. Le pattern recommandé est 4 axes : `wX` (±5px, freq 0.012), `wY` (±4px, freq 0.01), `wR` (±0.25deg, freq 0.008), `wZ` (scale ±0.002, freq 0.05). Une caméra qui ne bouge que sur 1 axe ou qui est statique = **VIOLATION CRITIQUE**.
2. **Camera open spring** (blur+scale+translate) — TOUJOURS
3. **Camera exit accelerate** — TOUJOURS
4. **5 Z-layers avec parallax** (0.15, 0.3, 0.55, 0, -0.3) — TOUJOURS
5. **Grain + Vignette + EdgeBlur** — TOUJOURS (même si le template dit "No Grain"). MAIS le template peut spécifier des valeurs MINIMALES (grain 0.01, vignette 0.08, edgeBlur 3/0.06). Les valeurs du template SONT les valeurs à utiliser — ne jamais appliquer les defaults BIBLE si le template spécifie ses propres valeurs. Pour les designs "clean white" (gallery, minimal), les valeurs proches de zéro sont valides tant qu'elles sont > 0.
6. **Ghost + Dots + Bokeh** — TOUJOURS (même si le template dit "No Bokeh")
7. **LightLeak + ScanLineFlash** — TOUJOURS, **SAUF si le template les interdit explicitement** dans sa section "Do not use" ou "Effects Stack". Si le template dit "Do not use: LightLeak" → NE PAS UTILISER LightLeak pour ce template. Le template peut RESTREINDRE des effets mais ne peut pas ajouter des effets non-BIBLE. Avant de coder, TOUJOURS lire la section "Effects Stack" / "Do not use" du template `.md`.
8. **ChromaticAberration sur mot accent** — TOUJOURS, **SAUF si le template l'interdit explicitement**. Si interdit, remplacer par : gold/accent `textShadow` multi-layer (`0 0 60px ACCENT60, 0 0 120px ACCENT30, 0 0 200px ACCENT15`) + scale explosion 2.2→1 + screen shake. Le traitement accent reste FORT même sans ChromaticAberration.
9. **Safe zone texte** : left≥120px RÉEL, right≥120px RÉEL, top≥200px RÉEL, bottom≥200px RÉEL — TOUJOURS. **⚠ MATH AVEC `inset: -120`** : le conteneur camera utilise `inset: -120` ce qui décale toutes les coordonnées de 120px. Pour obtenir 120px de marge réelle depuis le bord du frame, les positions DANS le conteneur inset doivent être : `left ≥ 240` (120 marge + 120 inset), `top ≥ 320` (200 marge + 120 inset). Pattern obligatoire : `const ML = 240; const MR = 240; const MT = 320; const MB = 320;` (marges DANS le conteneur inset:-120). Toute position texte utilise ces constantes. Un texte à `left: 180` dans un conteneur `inset: -120` = 60px réel du bord = **VIOLATION**.
10. **VISUAL-FIRST** : 60-70% visuels, 30-40% texte, min 3-5 visuels hero — TOUJOURS
11. **FIGURES HUMAINES = AI IMAGE** : les silhouettes/personnages humains dans les templates "mixte" ou "image AI" DOIVENT être des images AI générées (AnimatedImage), JAMAIS des SVG hand-coded. Les SVG hand-coded produisent TOUJOURS des bonhommes bâtons. Seuls les templates "vectoriel" pur peuvent utiliser des silhouettes SVG abstraites/géométriques.
12. **Camera open FAST** : le spring d'ouverture de caméra doit résoudre en 6-8 frames (0.25-0.33s). La scène doit être LISIBLE dès frame 4. Config : `{ stiffness: 120, damping: 18, mass: 0.8 }`. Blur ouverture max = 4px (pas 8). L'ancien `{ stiffness: 60, damping: 14, mass: 1.5 }` est TROP LENT.
13. **TEXTE-VISUEL PROXIMITY** : dans les templates avec personnages, le texte doit être positionné AU NIVEAU du personnage (superposé sur le torse/jambes à 50-65% depuis le haut), PAS isolé en lower-third déconnecté. Le texte et le visuel doivent COEXISTER dans le même espace, comme dans les vidéos Pinterest de référence.
14. **HERO VISUEL INSTANT** : les visuels hero (barres, silhouettes, objets) doivent utiliser un spring `snappy` ou `elastic` (PAS `heavy`) pour leur entrée. Le visuel hero doit être visible à 50%+ dès frame 3-4. Le spring `heavy` (stiffness:60) est réservé aux éléments secondaires. Un hero qui met 20+ frames à apparaître = la scène commence "vide".
15. **ZERO GAP texte-visuel** : quand le visuel hero occupe le top 60% et le texte le bottom 30%, il y a un GAP MORT au milieu. SOLUTION : le texte doit CHEVAUCHER le bord inférieur du visuel (overlap 50-100px) OU un élément décoratif comble le gap (ligne, particles, glow extension du hero).

14. **TEXT LAYOUT = TEMPLATE-DRIVEN** : certains templates sont "TEXT-AS-HERO" (pitch-reel, etc.) où le texte EST le visuel principal. Dans ces templates : le texte est CENTER-SCREEN (y=400-1000, pas lower-third y=1300+), chaque mot sur sa propre ligne (word-per-line stacking), tailles 100-180px pour le hero word, et les visuels décoratifs sont des GRANDES formes organiques (blobs) aux bords du cadre (300-600px), PAS des petits objets centrés. Le template DOIT spécifier `textLayout: "center-hero"` ou `textLayout: "lower-third"`. Si `center-hero` → ignorer la règle lower-third y≥1300.
15. **ORGANIC BLOB DECORATION** : dans les templates qui utilisent des formes organiques (pitch-reel, etc.), ces formes doivent être GRANDES (300-600px), positionnées aux BORDS/COINS du cadre (partiellement hors-écran), avec un blur/shadow pour la profondeur, et de couleur contrastante (noir sur cream, cream sur noir). Elles ne sont PAS des objets centrés mais des éléments de CADRAGE. Les blobs DOIVENT utiliser des courbes CUBIQUES bezier (SVG `C`/`S` commands) avec 8-12 control points pour des formes LISSES — JAMAIS des segments `L` linéaires ni des `Q` angulaires. Shadow min : `feGaussianBlur stdDeviation≥30` + `floodOpacity≥0.3`. Le centre optique du word-stack text-as-hero doit être à y≈45% du frame (y=864px), PAS au centre géométrique (y=960px).
16. **CLEAN vs BUSY DECORATION** : si la vidéo de référence Pinterest a un look ÉPURÉ (peu d'éléments décoratifs, beaucoup d'espace négatif), NE PAS ajouter wireframe grids, barcode ornaments, badge bars, etc. Le template DOIT spécifier `decorationDensity: "minimal"` ou `"rich"`. En cas de doute, comparer avec la référence.

20. **TEMPLATE-SPECIFIC LIGHTING EFFECTS** : certains templates ont des effets de lumière signature (diagonal light beam pour gallery/white, warm spotlight pour luxury, cool streak pour tech). Si l'analyse Pinterest identifie un effet lumineux récurrent, il DOIT être codé comme un élément required du template. Un `div` avec un `linear-gradient` diagonal suffit souvent. Ne pas confondre avec LightLeak (flash temporaire) — les lighting effects template sont PERSISTANTS pendant toute la scène.
21. **HERO TEXT COLOR HIERARCHY** : quand un template utilise des couleurs d'accent (navy, gold, red), le MOT HERO utilise la couleur d'accent, PAS le noir par défaut. Les mots de connexion restent en noir. Crée la hiérarchie typographique couleur/poids visible dans les références pro.
22. **SVG PLACEHOLDER DEPTH** : quand les images AI ne sont pas disponibles, les SVG placeholders DOIVENT avoir des gradients multi-stops (3-4 stops min), doubles drop-shadows, et détails fins (edge highlights). Un SVG plat single-color est REJETÉ.

**Le template guide UNIQUEMENT** : palette, typo, style visuel (AI ou vectoriel), **text layout strategy**, **decoration density**, **lighting effects**.
**Le template NE guide JAMAIS** : camera, parallax, effets de base (grain/vignette/etc — sauf intensité).

17. **BLOB TRANSITION — DURÉE ADAPTÉE AU TEMPLATE** : les blob transitions pour templates "corporate/clean" (olive-network, agency-bold, pitch-reel) doivent durer MAX 10-12 frames (pas 20+). Écran quasi-noir pendant 0.8s tue le rythme. Pour templates propres, préférer overlaps camera blur (4-6 frames) sans blob. Blobs longs (20-28 frames) réservés aux templates "dramatic" (golden-hustle, glass-shatter). Template DOIT spécifier `transitionStyle: "blob-dramatic"` ou `"overlap-clean"`.
20. **SCENE EXIT MUST COMPLETE BEFORE NEXT SCENE ENTER** : quand on utilise overlap-clean (pas de blob), la scene sortante doit être invisible (opacity 0 ou blur ≥ 8px) AVANT que la scene entrante ne devienne visible. Sinon les éléments des deux scènes se chevauchent visuellement (ghosting). Pattern : scene exit finit à frame X, scene enter commence visible à frame X+1 minimum.
21. **LOWER-THIRD DECORATIVE FILLER OBLIGATOIRE** : si le bloc visuel+texte occupe y=300-1100, le bas du frame (y=1100-1800) DOIT avoir des éléments décoratifs légers : barre de progression, dots separator, pill labels, thin line. Un frame avec 40% de vide en bas = REJETÉ. Ajouter au minimum 1 élément décoratif dans la zone y=1400-1700.
22. **VISUAL HERO SIZE — PROPORTIONNEL AU CADRE** : dans un cadre 1920px, les visuels SVG hero (globes, charts, icons) doivent faire minimum 350-500px de diamètre/côté au RENDU FINAL (pas dans le viewBox SVG). Un globe de 200px rendered dans un cadre 1920px est TROP PETIT. Vérifier avec `width={500}` ou plus.
18. **LAYOUT CENTER-ALIGNED par défaut pour vectoriel** : les templates vectoriels (olive-network, crypto-narrator, mono-blob) centrent tout horizontalement. Visual hero centré (left = 540 - width/2), texte centré (textAlign: center, left: 100, right: 100). left=180 left-aligned pour les templates éditoriaux. Template DOIT spécifier `alignment: "center"` ou `"left"`.
19. **TEXTE-VISUEL PROXIMITY (généralisé)** : TOUT template doit avoir visual hero et texte dans un bloc cohérent. Gap max hero-texte = 200px. Formule : `textTop ≤ heroBottom + 200`. Hero 500px à y=300 → texte DOIT commencer avant y=1000 (pas y=1300).
23. **FRAME 1 = CONTENT VISIBLE** : le hero visuel DOIT être visible à frame 1 à minimum 60% opacity. La camera open (blur+scale) ne doit PAS cacher le contenu. Solutions : (a) commencer le hero à opacity 0.6 et spring vers 1.0, (b) réduire le blur initial à 2px max au lieu de 4px, (c) le hero a sa propre entrée indépendante de la camera open qui démarre à frame 0. Dans la référence Pinterest, le personnage est TOTALEMENT visible dès frame 1. Un frame 1 vide = le viewer scroll away.
24. **ZERO TEXT-ONLY SCENES (vidéos ≤10s)** : dans les vidéos courtes (≤240 frames), chaque scène DOIT avoir un visuel hero + texte ensemble. Les scènes text-only (juste des mots sur fond uni) sont INTERDITES — elles gaspillent du screen time précieux. La transition blob gère le flow inter-scènes, pas des interstitiels texte. Si le scénario prévoit une transition texte, elle doit être INTÉGRÉE dans la scène suivante (texte apparaît 2-3 frames avant le hero).
25. **GEOMETRIC SVG SCALE COMPENSATE** : quand le template utilise des formes géométriques/abstraites (pas AI images), elles doivent être 30-50% PLUS GRANDES que le minimum habituel pour compenser le manque de détail. SVG géométrique minimum = 500-700px (au lieu de 350-500px). Les formes abstraites simples (diamond, shield, scale) manquent de masse visuelle — compenser par la TAILLE et ajouter un glow halo (radialGradient derrière).
26. **BLOB HOLD PHASE MINIMAL** : la phase "hold" (couverture 100%) des blob transitions doit durer MAX 10% de la durée totale du blob (ex: 2 frames sur un blob de 24 frames). Une phase hold de 25% (6+ frames) crée des frames mortes (écran opaque avec juste un label). Pattern : expand 45%, hold 10%, recede 45%. Le label apparaît dès coverage > 0.85, pas uniquement pendant le hold.
27. **SCENE VISIBLE WINDOW** : le contenu d'une scène doit être visible pendant minimum 30 frames (1.25s) APRÈS la fin du blob entrant et AVANT le début du blob sortant. Si blob1 finit à frame 56 et blob2 commence à frame 80, la scène n'a que 24 frames visibles = TROP COURT. Ajuster le timing des scènes pour garantir 30+ frames de visibilité nette.
28. **TEXT DELAY ZERO pour scènes non-hook** : dans les scènes 2+ (après le hook), le premier text line doit avoir delay=0 car la scène est déjà couverte par le blob pendant les premières frames. Quand le blob recède et révèle la scène, le texte doit DÉJÀ être en place. Seul le text accent (2e ligne) garde un delay de 8-12 frames pour le staging.
29. **VARIATION OBLIGATOIRE ENTRE SCÈNES** : chaque scène DOIT avoir une structure visuelle DIFFÉRENTE. Si S1 a "hero visual en haut + texte en bas", S2 NE PEUT PAS avoir le même layout. Mixer : (a) hero left + text right, (b) stat counter plein écran, (c) network diagram full-bleed, (d) texte over visual, (e) split-screen. Le template définit le STYLE (palette, typo, type de visuels) mais PAS la structure identique à chaque scène. Interdit : 3 scènes consécutives avec "SVG centré y=300 + texte centré y=900".
30. **TEMPLATE = STYLE, PAS CONTENU** : le template dit COMMENT faire (couleurs, fonts, type d animation, signature elements), PAS QUOI mettre. Si la ref Pinterest a un bonhomme en S1, ça veut dire "un élément hero cohérent en S1" — pas forcément un bonhomme. Si la ref a un bar chart, on peut mettre un pie chart ou un counter. Adapter le contenu au SUJET du script tout en gardant le style du template.
31. **GHOST/DOTS/BOKEH INSIDE CONTENT WRAPPER** : les éléments Z0 (Ghost), Z1 (Dots) et Z4 (Bokeh) DOIVENT être à l intérieur du wrapper `contentOp` qui contrôle le fade-in de la scène. Sinon le Ghost text "saigne" à travers le blur de camera open et apparaît en frame 1 (violation rule 26). Ordre correct : camera wrapper → content wrapper (avec contentOp) → Z0 Ghost → Z1 Dots → Z2 Visuals → Z3 Text → Z4 Bokeh.
32. **TRANSITION MAX 4 FRAMES** : le exit d une scène (blur + opacity fade) DOIT durer MAX 4 frames (pas 6). Avec 48 frames par scène, 6 frames de exit + 6 frames de enter = 12 frames (25%) perdues en transition. Réduire à 3-4 frames exit. La scène suivante DOIT commencer à S-1 (1 frame de chevauchement max) pour que le contenu soit visible dès la frame suivant le cut.
33. **LAYOUT VARIATION PLAN** : AVANT de coder, écrire le layout de chaque scène dans le scénario JSON. Les 3 layouts doivent être DIFFÉRENTS. Catalogue de layouts autorisés : (a) hero-top + text-bottom (classique), (b) full-bleed stat (chiffre géant plein écran + petit texte), (c) split horizontal (visual left + text right), (d) text-over-visual (texte superposé sur le hero avec overlay), (e) network/diagram full canvas. Interdit de répéter le même layout 2 fois dans une vidéo 3 scènes.
34. **SCENE OVERLAP 2-4 FRAMES** : pour éviter les frames vides entre scènes, les scènes DOIVENT se chevaucher de 2-4 frames. Scene N exit commence 4 frames avant sa fin, et scene N+1 enter commence 2 frames AVANT la fin de scene N. Exemple : S1 frames 0-49, S2 frames 47-97 (overlap frames 47-49). S1 fait son exit blur/fade dans ses 4 dernières frames, S2 commence son contentOp ramp dans ses 2 premières frames. Le viewer ne doit JAMAIS voir un frame 100% vide entre deux scènes.
35. **LOWER FILLER VISIBLE** : les éléments lower-third (rule 21) doivent être à opacity minimum 0.4 (pas 0.15). Augmenter la taille : dots ≥ 10px, progress line ≥ 2px height, pill labels ≥ 20px font. À 540px de large (mobile), un dot de 5px ou une line de 1px est INVISIBLE.
26. **CAMERA OPEN — NO CONTENT BLEED-THROUGH** : pendant le camera open (frames 0-6), le blur+scale NE DOIT PAS laisser voir le contenu de la scène en transparence. Si le frame 1 montre du texte ou des formes flou(e)s qui "saignent" à travers, c'est que le blur est insuffisant ou que le contenu démarre trop tôt. Solutions : (a) contenu de scène démarre à opacity 0 et ramp vers 1 entre frame 2-6, (b) camera open blur minimum 6px qui descend à 0 en 6 frames, (c) fond gradient pur visible au frame 0 puis contenu apparaît progressivement. La référence Pinterest montre un gradient PROPRE en frame 1, jamais du contenu flou.
27. **SIGNATURE DECORATIONS DU TEMPLATE — OBLIGATOIRES** : chaque design template a une section "What makes it signature" listant 3-5 éléments distinctifs (ex: underline rule wipe, vertical accent line, concentric circle badge). Ces éléments DOIVENT apparaître dans AU MOINS 2 scènes sur 3. Sans eux, la vidéo perd son identité visuelle et ressemble à un template générique. Avant de coder, lire la section signature du template et faire une checklist.
28. **TEXT SHADOW — COPIER EXACTEMENT LE TEMPLATE** : ne jamais approximer le textShadow. Si le template dit `textShadow: "2px 3px 6px rgba(0,0,0,0.5)"`, utiliser EXACTEMENT cette valeur. Un texte sans shadow sur un fond gradient mid-tone (olive, navy) devient illisible. Appliquer le shadow à TOUS les textes headline et body, pas seulement aux headlines.
34. **TEXT CONTRAST SCRIM OBLIGATOIRE** : le texte headline sur un fond gradient similaire (gold sur gold, cream sur cream) est INVISIBLE même avec textShadow. La solution fiable : ajouter un div **scrim** entre le hero (Z2) et le texte (Z3) — `background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.45) 30%, rgba(0,0,0,0.55) 100%)` couvrant y=900 à y=1400, full width. Le scrim crée une bande sombre qui fait ressortir TOUT texte (gold, blanc, rouge). En plus du scrim, utiliser `textShadow: "0 4px 24px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)"`. TESTER : si le texte TX_PRIMARY se confond avec le fond à quelque frame que ce soit → REJETÉ.
35. **SVG CIRCULAIRE = 650-800px minimum** : les formes SVG circulaires (crosshair, scope, globe, radar) ont MOINS de masse visuelle que les formes rectangulaires à dimensions égales (car les coins sont vides). Compenser : minimum 650-800px de diamètre rendered (vs 500-700px pour les formes rectangulaires). Ou ajouter des éléments radiaux (tick marks, outer ring, label arcs) qui remplissent le bounding box carré.
36. **BLOB PEAK SEMI-TRANSPARENT** : au lieu d'une couverture 100% opaque pendant le hold, utiliser `opacity: 0.92` sur le blob rect au peak. Cela laisse le contenu de la scène entrante "saigner" légèrement à travers, créant un effet de profondeur et évitant la sensation de "frame morte". Le label du blob reste à opacity 1 en zIndex supérieur.
37. **ZÉRO DISPARITION SOUDAINE** : un élément visible NE DOIT JAMAIS disparaître brutalement (opacity 1 → 0 en 1 frame ou `display:none` instantané). Chaque élément qui quitte l'écran DOIT utiliser une **sortie animée avec easing** — privilégier une sortie hors-cadre (translateX/Y vers l'extérieur du viewport avec `easeIn` ou spring) plutôt qu'un simple fondu. Un fondu opacity (6-10 frames minimum) est acceptable en fallback, mais la sortie par mouvement est TOUJOURS préférée car elle donne de l'énergie cinétique. L'animation linéaire est INTERDITE pour les sorties — utiliser `easeInQuad`, `easeInCubic`, ou un spring avec damping élevé. Pattern recommandé : `translateY(-120%)` + `opacity: 0` avec easing sur 8-12 frames. Si un élément "disparaît" sans transition visible → **VIOLATION CRITIQUE**.

### Visuels hero : IMAGES AI ou VECTORIEL selon le template

Les visuels hero ne sont PAS toujours des images AI générées. Le type dépend du template :

| Type de template | Visuels hero | Exemples |
|-----------------|-------------|----------|
| **Image AI** | Photos, 3D renders, illustrations générées | glass-shatter, minimal-brain, desk-grid, grid-burst |
| **Vectoriel** | SVG codés, formes CSS, shapes complexes | crypto-narrator, olive-network, velvet-throne, mono-blob |
| **Mixte** | Certaines images AI + certains SVG | agency-bold, golden-hustle, pitch-reel |

**Règle** : chaque scène a 1-2 visuels hero (300-500px). Que ce soit une image AI (AnimatedImage) ou un SVG codé complexe (custom component), c'est le template qui décide le MEDIUM, pas la BIBLE.

### ⚠ SVG FALLBACK pour templates AI-IMAGE — COMPLEXITÉ MINIMUM (CRITIQUE)

**LEÇON ITÉRATION MB1** : quand un template `ai-image` n'a pas d'images AI disponibles,
le réflexe est de coder un SVG simple (cercle + gradient). Le résultat est TOUJOURS amateur
comparé à la référence Pinterest (3D render photoréaliste).

**Règle obligatoire pour SVG fallback d'un template ai-image :**

1. **Complexité minimum** : 40+ path points, 3+ couches superposées (base + detail + highlight)
2. **Multi-gradient** : au moins 2 radialGradient + 1 linearGradient (simule la lumière studio)
3. **Texture interne** : ajouter des formes internes (craters, plis, veines, ondulations)
   qui cassent la surface lisse. Minimum 5 éléments de texture.
4. **Rim light** : cercle/path extérieur semi-transparent (opacity 0.2-0.4) qui simule
   le contour lumineux d'un éclairage studio
5. **Drop shadow réaliste** : `filter: drop-shadow(0px 10px 15px rgba(0,0,0,0.08))` —
   pas juste un simple `0.05` opacity
6. **Taille dominante** : en état "large", le hero SVG doit couvrir 40-60% du viewport
   en hauteur OU en largeur. Un hero de 550px dans un frame de 1920px = 28% = TROP PETIT.
   Viser 700-900px pour un impact visuel comparable à une image AI.
7. **Overflow crop partiel** : le hero en état "large" doit DÉBORDER du cadre sur un côté
   (comme dans les références Pinterest). Cela crée un effet d'immersion et de dominance.

8. **Aspect ratio et masse visuelle** : les SVG hero TALL/NARROW (flammes, plumes,
   flèches, épées) ont beaucoup moins de masse visuelle qu'un objet WIDE (cerveau, cœur,
   globe). Pour les objets narrow : augmenter le `size` à 900-1100px OU ajouter un halo/glow
   circulaire derrière pour remplir le viewport. Mesurer la BOUNDING BOX réelle, pas le SVG viewBox.

**Test visuel** : si le SVG ressemble à un clipart ou une icône Material Design → REJETÉ.
Il doit avoir la complexité visuelle d'une illustration vectorielle pro (Dribbble-level).

### ⚠ GRID BACKGROUNDS — LIGNES vs DOTS

**LEÇON ITÉRATION MB1+MB2** : les dot grids CSS (`radial-gradient circle 1px`) sont quasiment
INVISIBLES dans les rendus finaux, surtout sur fond blanc/clair. Les références Pinterest
utilisent des LINE GRIDS (graph-paper style) qui sont beaucoup plus visibles et cliniques.

**Règle** : quand un template spécifie "dot-grid" ou "grid overlay" :
- Sur fond CLAIR (white/near-white) : utiliser un **SVG line grid** (stroke 1px, opacity 0.2-0.3).
  Le CSS `repeating-linear-gradient` ne rend PAS dans Remotion de manière fiable (leçon MB2).
  Utiliser plutôt un SVG avec `<line>` ou `<pattern>` :
  ```tsx
  <svg width={W} height={H} style={{ position: "absolute", opacity: 0.2 }}>
    {Array.from({ length: Math.ceil(H / 40) }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#c8c8c8" strokeWidth={0.5} />
    ))}
    {Array.from({ length: Math.ceil(W / 40) }, (_, i) => (
      <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#c8c8c8" strokeWidth={0.5} />
    ))}
    {/* INTERSECTION DOTS — précision scientifique (leçon MB3) */}
    {Array.from({ length: Math.ceil(H / 40) }, (_, r) =>
      Array.from({ length: Math.ceil(W / 40) }, (_, c) => (
        <circle key={`d${r}_${c}`} cx={c * 40} cy={r * 40} r={1.5} fill="#c8c8c8" />
      ))
    )}
  </svg>
  ```
  **LEÇON MB3** : les lignes seules manquent de richesse. Les références Pinterest montrent
  des **petits dots aux intersections** des lignes, créant un aspect "papier millimétré" / scientifique.
  Toujours ajouter des `<circle>` de rayon 1-2px à chaque intersection.
- Sur fond SOMBRE : les dots CSS restent ok (elles brillent mieux sur fond sombre)
- **Opacity minimum** : 0.2 sur fond clair, 0.08 sur fond sombre. En dessous = invisible.

### ⚠ TEXT-HERO COUPLING — Pas de texte isolé

**LEÇON ITÉRATION MB2** : quand le texte (bullets, labels) est positionné à l'OPPOSÉ du hero
(hero à droite x=700, bullets à gauche x=180), le résultat est visuellement déconnecté.
Les références Pinterest montrent toujours le texte PROCHE du hero, souvent légèrement
chevauchant la zone du hero.

**Règle** :
- Le texte bullet/labels doit être positionné dans la MÊME MOITIÉ verticale que le hero
  (pas nécessairement superposé, mais dans la même bande 50-60% du viewport)
- Distance max entre bord du hero et bord du texte : 150px horizontal
- Sur un layout asymétrique (hero right, text left), le texte commence à x ≥ 180px MAIS
  le texte doit être visuellement "pointant vers" le hero (gap ≤ 200px)
- **Accent highlight zone** (dashed circle) doit être Z-ordered ABOVE le hero, pas behind.

### ⚠ HERO EDGE BLENDING — Pas de blocs opaques tranchants

**LEÇON ITÉRATION MB3** : les SVG/images hero en état "large" (700-900px) apparaissent comme
des blocs opaques qui coupent brutalement contre le fond blanc. Les références Pinterest montrent
des héros avec des **bords semi-transparents / gradient fade** qui fondent dans le background.

**Règle** :
- Le hero large state doit avoir un **mask-image ou gradient fade** sur le bord qui touche le frame edge
  ```tsx
  // Fade le bord gauche/droit du hero dans le background
  style={{ maskImage: "linear-gradient(to right, transparent 0%, black 8%, black 100%)" }}
  ```
- Pour les SVG : ajouter un `<radialGradient>` avec l'extérieur à opacity 0 autour du shape
- Le glow halo (quand présent) aide déjà — mais le bord opposé au glow reste dur → le masquer
- **Exception** : quand le hero est un cutout/silhouette intentionnel, les bords nets sont ok

### ⚠ CATEGORY LABEL — Label de section visible PRÈS du contenu

**LEÇON ITÉRATION MB3** : dans les scènes "detail" (system1, system2, fight, flight), un label
de catégorie petit et en accent color doit être visible PRÈS du bullet list, pas seulement en bas.
Les références Pinterest montrent "system-1" / "system-2" en bold accent directement au-dessus
de la bullet list, créant un ancrage sémantique.

**Règle** :
- Chaque scène detail doit avoir un **category-label** en accent color, 24-32px, bold
- Position : directement ABOVE la bullet list (gap 20-40px)
- Format : "nom-de-section" en lowercase avec tiret (ex: "fight", "system-1", "active")
- Ce label est DISTINCT du bottom-label qui est un watermark/branding décoratif
  Utiliser zIndex 6-8 pour l'accent zone, hero à zIndex 5.

### ⚠⚠ COMPOSITION VARIATION — Jamais deux vidéos identiques

**LEÇON ITÉRATION MB4** : après 4 itérations du même template, TOUTES les vidéos avaient
la MÊME structure : S1 title card (ghost text + petit hero + pin), S2 hero-droite bullets-gauche,
S3 hero-gauche bullets-droite. C'est un template, pas un moule rigide.

**Le template définit le STYLE (palette, typo, mood, types d'éléments), PAS la composition exacte.**

**Règle — OBLIGATOIRE pour chaque nouveau scénario :**
Le scénario JSON doit varier AU MOINS 2 de ces 5 axes par rapport à la vidéo précédente :

1. **Layout du hero** — ne pas toujours faire hero-right/hero-left en miroir
   - `hero-center-bg` : hero en arrière-plan full-bleed, opacity 0.15-0.3, texte par-dessus
   - `hero-bottom` : hero ancré en bas, texte en haut
   - `hero-split` : hero coupe le frame en diagonale
   - `hero-peek` : hero dépasse d'un bord (top ou side), partiellement visible
   - `hero-right` / `hero-left` : classique mais PAS par défaut

2. **Apparition du texte** — ne pas toujours faire bullet-list stagger
   - `stagger-up` : classique fade + slide-up (mais pas toujours !)
   - `type-reveal` : TextScramble / Typewriter depuis toolkit
   - `split-reveal` : SplitReveal mask horizontal
   - `counter-roll` : chiffres/stats qui comptent (CounterRoll)
   - `kinetic-line` : texte qui entre en ligne horizontale (KineticLine)

3. **Structure des scènes** — ne pas toujours faire Title → Detail1 → Detail2
   - `hook-compare` : hook accrocheur → comparaison côte à côte → conclusion
   - `zoom-in` : vue large → zoom progressif → détail micro
   - `build-up` : un élément qui se construit progressivement sur 3 scènes
   - `reveal-flip` : montrer un côté → retourner/transformer → montrer l'autre
   - `question-answer` : poser la question visuellement → révéler la réponse

4. **Position verticale du contenu** — ne pas toujours centrer à y=40-50%
   - Alterner entre tiers supérieur (y=20-35%), centre (y=40-55%), tiers inférieur (y=60-75%)
   - Le hero peut être en haut tandis que le texte est en bas, ou inversé

5. **Éléments décoratifs** — ne pas toujours utiliser les mêmes
   - Varier entre : zigzag, barcode, thin separator lines, numbered labels, corner brackets
   - Pas obligé d'avoir swoosh + zigzag à chaque fois

**Validation** : avant de coder, vérifier que le scénario JSON diffère structurellement
des 2-3 derniers scénarios du même template. Si la description ressemble à
"hero right + bullets left" encore une fois → REJETER et re-concevoir.

### ⚠ HERO-BACKGROUND CONTRAST — Texte lisible sur hero ghost

**LEÇON ITÉRATION MB5** : quand le layout est `hero-background` (hero full-bleed en ghost,
texte par-dessus), le texte peut manquer de contraste si le hero n'est pas assez transparent.

**Règle** :
- Hero-background opacity max : 0.15 (au-delà le texte devient illisible)
- Ajouter un **semi-transparent white overlay** (50-70% white) entre hero et texte si nécessaire
- Le texte sur hero-background doit être en fontSize ≥48px pour compenser le bruit de fond
- Alternative : hero-background en grayscale complet (filter: grayscale(1)) pour réduire la distraction

### ⚠ HOOK DENSITY — Pas de frame vide dans la première demi-seconde

**LEÇON ITÉRATION MB5** : la première frame de la question-hook était quasi-vide (juste "stress"
ghost + "what" commençant). Sur les réseaux sociaux, la première 0.5s décide si le viewer scroll.

**Règle** :
- Frame 0-2 (première 0.1s) : au minimum 2 éléments visuels VISIBLES (ghost text + déco ou hero)
- Frame 3-6 (0.1-0.25s) : le texte principal doit déjà avoir commencé à apparaître
- Les éléments décoratifs (barcode, zigzag) doivent apparaître frame 0-3, pas après frame 4+
- Si le layout est question-hook : la question doit être LISIBLE à frame 6 (0.25s)

### ⚠⚠ FRAME 0 BRIGHTNESS — Hero visible SANS spring (ITER-CN11)

**LEÇON ITÉRATION crypto-narrator 7-11** : sur 5 itérations consécutives, frame 0 était quasi-noire.
Le `contentOp` qui ramp de 0→1 + le spring `openBlur` + le hero qui part de `scale(0.85)` =
tout est invisible pendant 4-6 frames. Le viewer TikTok a déjà scrollé.

**Règle ABSOLUE — Frame 0 Hero Brightness** :
- Le hero visuel principal DOIT avoir `opacity ≥ 0.7` dès frame 0, **INDÉPENDAMMENT** du contentOp et du camera open
- Le contentOp doit démarrer à `0.6` minimum (pas 0), ramper vers 1 entre frames 2-6
- Le `openBlur` initial doit être MAX `3px` (pas 8-12px) — le contenu doit être RECONNAISSABLE même flou
- Le hero a sa PROPRE entrée indépendante : `opacity: interpolate(fl, [0, 3], [0.7, 1])` — il ne dépend PAS du spring pour être visible
- **Test** : extraire frame 0 et frame 3. Si le hero n'est pas identifiable → REJETÉ

**Pattern obligatoire** :
```tsx
// contentOp commence à 0.6, pas 0
const contentOp = interpolate(fl, [0, 6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
// Hero indépendant du spring — visible dès frame 0
const heroOp = interpolate(fl, [0, 3], [0.7, 1], { extrapolateRight: "clamp" });
// openBlur max 3px
const openBlur = interpolate(openP, [0, 0.15, 1], [3, 1, 0], { extrapolateRight: "clamp" });
```

### ⚠⚠ TEMPLATE SIGNATURE ELEMENTS — Obligatoires (ITER-CN11)

**LEÇON ITÉRATION crypto-narrator 7-11** : sur 5 itérations, AUCUN élément signature du template
(coins Bitcoin, news card, chart card, comparison bars) n'a été implémenté. Le résultat ressemble
à un template générique dark-blue, pas au "Dark Crypto Narrator" de la référence Pinterest.

**Règle ABSOLUE** :
1. **AVANT de coder**, lire la section "Elements & Assets" du template `.md`
2. Lister TOUS les éléments signature du template (styles visuels distinctifs)
3. Au minimum **2 éléments signature sur 3 scènes** doivent être présents
4. Les éléments signature sont les STYLES VISUELS du template (globe lumineux, silhouette mystérieuse, etc.), adaptés au SUJET de la transcription
5. Si le scénario JSON ne mentionne aucun élément signature → **REJETER le scénario**

**Exemple** : template crypto-narrator a [globe, silhouette, coins, news-card, chart-card, comparison-bars].
Pour une vidéo sur "la lumière bleue", utiliser au minimum : globe (lumière) + silhouette (personne) + chart (données).
Le SUJET change, le STYLE VISUEL du template reste.

### ⚠⚠ VERTICAL FILL AUDIT — Zero zone vide >400px (ITER-CN11)

**LEÇON ITÉRATION crypto-narrator 7-11** : chaque itération avait 700-800px de vide dans la zone basse.
Le contenu était concentré dans y=200-1000, laissant y=1000-1720 en noir pur.

**Règle ABSOLUE — Audit vertical AVANT de coder** :
Pour chaque scène, vérifier que les 4 quarts verticaux ont du contenu :

| Quart | Zone | Minimum requis |
|-------|------|----------------|
| Q1 | y=0-480 | Ghost text OU header déco OU hero top |
| Q2 | y=480-960 | Hero visuel principal (300-600px) |
| Q3 | y=960-1440 | Texte accent + support OU hero extension |
| Q4 | y=1440-1920 | Déco lower-third (dots, labels, rain, separator) à opacity ≥0.4 |

**Minimum 3 quarts sur 4 occupés** par scène. Si Q4 est vide → ajouter obligatoirement :
- Light rain / streaks (8-12, opacity 0.08-0.15)
- Micro-labels décoratifs (monospace, 10-12px, uppercase, opacity 0.4-0.6)
- Thin separator line (1-2px, gradient, opacity 0.3-0.5)
- Bokeh particles supplémentaires concentrées en zone basse

### ⚠⚠ BOKEH MINIMUM COUNT — 8 en dark, 6 en light (ITER-CN11)

**LEÇON ITÉRATION crypto-narrator 7-11** : Bokeh à n=4-5 est INVISIBLE sur fond sombre.
La référence Pinterest montre 8-12 particules lumineuses en foreground.

**Règle** :
- Templates dark (bg < #333) : `<Bokeh n={8}` minimum, idéal 10-12
- Templates light (bg > #ccc) : `<Bokeh n={6}` minimum
- Les particules en Z4 doivent avoir `filter: "blur(3px)"` et opacity visible (>0.1)

### ⚠ GEOMETRIC ACCENT OVERLAY — Forme géométrique sur le hero

**LEÇON ITÉRATION MB6** : les références Pinterest utilisent des **formes géométriques accent**
(cercle tiret, arc, carré tourné) superposées DESSUS le hero pour un effet "diagramme scientifique".
Nos itérations manquaient systématiquement cette couche — le hero restait seul sans overlay.

**Règle** :
- Au moins 1 scène par vidéo doit avoir une **forme géométrique accent** chevauchant le hero
- Formes possibles : dashed circle, arc segment, rotated square, bracket pair, crosshair
- La forme doit être en **accent color** (ou muted accent à 40-60% opacity)
- Z-layer : ABOVE le hero (zIndex 6-8), below le texte
- La forme doit **animer indépendamment** du hero (rotation lente, scale pulse, dash-offset)
- Stroke style : `strokeDasharray` pour les cercles/arcs, thin solid pour les brackets
- Taille : 60-120% de la taille du hero (peut déborder)
```tsx
// Exemple : dashed circle accent rotatif
<svg style={{ position: "absolute", zIndex: 7 }} width={400} height={400}>
  <circle cx={200} cy={200} r={180} fill="none"
    stroke={ACCENT} strokeWidth={2} strokeDasharray="12 8"
    style={{ transform: `rotate(${fl * 0.5}deg)`, transformOrigin: "center" }} />
</svg>
```

---

## ⚠⚠⚠ PRINCIPE SUPRÊME — CONTINUITÉ NARRATIVE

**Le problème #1 des animations générées par IA : ce sont des SLIDES, pas des ANIMATIONS.**

Une animation n'est PAS :
- 3 posters qui défilent avec des transitions
- Des éléments qui pop in, restent 2 secondes, pop out
- Des scènes indépendantes sans lien entre elles

Une animation EST :
- Un **récit visuel continu** où les éléments se transforment, évoluent, interagissent
- Un **fil rouge** qui traverse les scènes (un objet, un personnage, un graphique qui évolue)
- Des **interactions causales** : A pousse B, B se transforme en C, C explose en D

### Les 5 règles de continuité

#### 1. FIL ROUGE — Un élément persiste à travers les scènes
Chaque animation DOIT avoir un élément qui existe dans ≥2 scènes.
- S1: cercle petit → S2: cercle grossit → S3: cercle explose en particules
- S1: silhouette assise → S2: silhouette se lève → S3: silhouette marche vers l'horizon
- S1: graphique commence → S2: graphique se construit → S3: graphique atteint le sommet
- **Implémentation** : le fil rouge est un composant React avec `useCurrentFrame()` global, positionné dans le parent (pas dans les scènes)

#### 2. TRANSFORMATION — Les éléments ne disparaissent pas, ils deviennent autre chose
Au lieu de : élément A exit → élément B enter
Faire : élément A MORPHE en élément B
- Cercle → carré (borderRadius interpolation)
- Petit point → grande image (scale explosion)
- Ligne → graphique (path morph)
- Texte → image (text dissolves while image fades in AT SAME POSITION)
- **JAMAIS** de hard-cut entre éléments. Le nouveau naît de l'ancien.

#### 3. CAUSALITÉ — Les éléments se RÉPONDENT
Au lieu de : A apparaît. B apparaît. C apparaît.
Faire : A arrive → A POUSSE B → B TIRE C
- Un objet qui tombe ÉCRASE le texte en dessous (squash)
- Un chiffre qui grandit POUSSE les bordures du cadre
- Une explosion PROJETTE les éléments autour
- Un élément qui se rétracte ASPIRE les éléments voisins
- **Implémentation** : les positions/scales/opacités d'un élément dépendent de l'état d'un AUTRE élément

#### 4. CONSTRUCTION PROGRESSIVE — Rien n'apparaît "fini"
Au lieu de : image pop in complète
Faire : l'image se CONSTRUIT
- Pixel par pixel (mosaic build)
- Ligne par ligne (scan reveal)
- Du centre vers l'extérieur (radial build)
- Les pièces arrivent une par une et s'assemblent
- Un graphique ne "pop" pas — ses barres poussent, sa courbe se dessine, ses labels arrivent en stagger

#### 5. MÉMOIRE — Les scènes héritent des précédentes
La scène 2 ne démarre PAS sur un écran vide.
- Les derniers éléments de S1 sont les premiers de S2 (ils se transforment)
- Le fond de S2 est une évolution du fond de S1 (couleur shift graduel, pas hard-cut)
- Un personnage qui était à droite en S1 est maintenant à gauche en S2 (il a bougé PENDANT la transition)

### Schéma de complexité minimum par animation

| Aspect | Minimum requis | Exemple |
|--------|---------------|---------|
| Fil rouge | 1 élément dans ≥2 scènes | Cercle qui grossit S1→S3 |
| Transformations | ≥2 morphs dans l'animation | Cercle→carré, ligne→courbe |
| Interactions | ≥3 causalités (A→B) | Chute→squash, croissance→push, explosion→scatter |
| Construction | ≥1 build progressif par scène | Bar chart qui pousse, path qui se dessine |
| Transitions | Overlap 4-6 frames avec morph | Pas de hard-cut |

### Règles anti-collision des thread elements

Les thread elements (fil rouge, compteur, silhouette) vivent ABOVE les scènes. Ils doivent :

1. **JAMAIS se chevaucher entre eux** : Si ringX ≈ brainX, décaler de 150px minimum
2. **JAMAIS couvrir le texte accent** : thread elements doivent être dans HAUTE/MÉDIANE, texte dans BASSE
3. **Z-ordering clair** : ring (z=15) > silhouette (z=10) > brain/image (z=5)
4. **Sur fond clair** : ring stroke ≥ 4px, couleur avec contraste ratio ≥ 3:1, ajouter `filter: drop-shadow(0 0 2px rgba(0,0,0,0.15))` si besoin
5. **Position conflict check** : avant de coder, vérifier que les trajectoires x(frame) des thread elements ne se croisent pas
6. **Contrast minimum** : sur fond sombre, les silhouettes SVG DOIVENT avoir un edge-highlight (stroke 1.5px couleur HL du template, opacity 0.3-0.5). Sans ça, elles sont INVISIBLES.
7. **Thread elements font-size minimum** : compteur texte ≥ 28px, label ≥ 14px. En dessous = illisible à l'export vidéo 1080p
8. **Thread hero visual minimum size** : le visuel hero thread (tasse, ring, cerveau, etc.) doit faire MIN 250px de large en S1, et GRANDIR à 400-600px en S3. Un hero de 120px = invisible, REJETÉ.
8b. **Thread element stroke minimum** : les thread elements géométriques (ring, ligne, aiguille) doivent avoir strokeWidth ≥ 3px ET opacity ≥ 0.35. Un thread de 2px à opacity 0.25 est INVISIBLE dans la vidéo finale. Sur fond clair, utiliser une couleur plus foncée (#999 au lieu de #c8c8c8).
8c. **SVG grid rendering** : les grilles de texture (cross-hatch, dot matrix) doivent être rendues en SVG `<line>` ou `<rect>`, PAS en caractères texte (`+`, `·`). Les caractères texte ≤14px ne rendent pas de manière fiable dans Remotion. SVG lines = toujours visibles.
9. **Camera open translate max = 40px** : au-delà, les éléments left-aligned sortent de la safe zone. Si oX=50 avant, réduire à 40 max. Coordonné avec left≥180px.
10. **interpolate() inputRange MUST be ascending** : `[100,50,0]` = CRASH. Toujours inverser : `[0,50,100]` avec outputRange inversé. Erreur fréquente sur les valeurs qui décroissent (énergie, countdown, etc.).
11. **Palette inversion** : quand le bg alterne dark→light→dark, les thread elements (ring, batterie, etc.) doivent adapter leur couleur automatiquement. Pas hardcoded — utiliser `isDark` boolean.
12. **Meilleur pattern de fil rouge = transformation spatiale du frame** : Un élément qui transforme physiquement l'espace du frame (eau qui monte, fissure qui s'ouvre, ombre qui envahit) est TOUJOURS plus impactant qu'un compteur ou une jauge. Exemples tier-list :
    - **S-tier** : eau/fluide qui monte, fissure/crack qui s'étend, lumière qui envahit
    - **A-tier** : objet qui grossit + change de couleur (batterie, ring), silhouette qui évolue
    - **B-tier** : compteur/jauge seul, progress bar, texte qui change
    Le fil rouge S-tier TRANSFORME le viewport. Le fil rouge B-tier est un overlay passif.

### ⚠ DENSITÉ VISUELLE MINIMUM — 10 éléments par scène (CRITIQUE)

**LEÇON ITÉRATION HT1** : une scène avec 6-7 éléments dont la moitié sont quasi-invisibles
(ghost à 15%, dots à 6% opacity) donne un rendu de WIREFRAME, pas de vidéo éditoriale.

**Règle obligatoire** : chaque scène DOIT contenir **minimum 10 éléments visuels distincts** :
- 1 visuel hero (image AI ou SVG complexe, 300-500px)
- 1-2 blocs de texte (headline + accent)
- 1 élément décoratif d'arrière-plan (ghost text ≥ 280px font-size)
- 2-3 éléments de parallax (corner decorations, floating objects, dots)
- 1 effet de surface (halftone, leaf shadows, scan lines)
- 1-2 éléments UI chrome (header, footer, barcode, counter)
- 1 élément de transition (banner, bracket frame, light leak)

**Vérification** : si tu comptes moins de 10 éléments dans ta scène, AJOUTE des décorations
(floating corner objects, lignes décoratives, micro-labels, step graphics).

### ⚠ SIZING AGRESSIF — Toujours utiliser le MAXIMUM du range (CRITIQUE)

**LEÇON ITÉRATION HT1** : quand le template dit "100-200px", le code choisit systématiquement
le bas du range (100px). Résultat : la typo ne domine pas le frame comme dans la référence.

**Règle obligatoire** :
- **Headlines** : toujours ≥ 140px (pas 90px). Si le template dit 100-200px, utiliser 160-200px.
- **Accent words** : toujours ≥ 160px, avec scale-explode qui monte à 2.2x.
- **Ghost text** : fs ≥ 300px ET opacity ≥ 0.12 (pas 0.06). Le ghost doit être LISIBLE comme backdrop architectural.
- **ChromaticAberration** : intensity 0.5-1.0 sur les mots accent. Max 1.0 = 4px split (au-delà = bug visible, voir ITER-OH1). Durée 3-5 frames max.
- **Halftone/pattern** : opacity ≥ 0.25 et size ≥ 400px. En dessous, invisible au render.
- **Script accent** : ≥ 48px, toujours en dessous ou à côté du headline, JAMAIS isolé seul.
- **Type bleed (editorial)** : au moins 1 headline par scène DOIT déborder du frame de 10-30%. Positionner avec `left: -40px` ou fontSize si grand qu'il crop naturellement. Le crop crée la tension et l'échelle éditoriale.
- **Type wall stacking** : quand les headlines occupent 2+ lignes, utiliser `lineHeight: 0.85` avec des fontSize DIFFÉRENTS par ligne (ex: 200/110/180/160) pour créer un rythme escalier. Les headlines doivent couvrir ≥40% de la hauteur (≥770px sur 1920px). Jamais plus de 20px de gap entre les lignes.
- **Inter-element overlap** : au moins 2 overlaps délibérés par scène : (a) script text chevauchant le headline de 20-40px, (b) photo/illustration qui chevauche le texte de 30%+. Les éléments proprement isolés = design amateur. Le chevauchement = design éditorial.

**Principe** : il vaut mieux être trop gros et réduire que trop petit et invisible.

### ⚠ EdgeBlur SUR FOND CLAIR — RÉDUIRE OU SUPPRIMER

**LEÇON ITÉRATION HT1** : `EdgeBlur intensity={30} color="rgba(26,26,26,0.4)"` sur fond crème
`#f0ece4` assombrit les bords et donne un rendu boueux/sale. Le fond crème premium perd sa luminosité.

**Règle** :
- Sur fond CLAIR (cream, white, light grey) : `EdgeBlur intensity={15} color="rgba(0,0,0,0.15)"` MAX.
  Ou mieux : pas d'EdgeBlur, seulement Vignette avec `i={0.3}`.
- Sur fond SOMBRE : EdgeBlur normal (`intensity={30-40}`, `color="rgba(0,0,0,0.5)"`).
- **Jamais** `rgba(26,26,26,0.4)` sur fond clair. Utiliser `rgba(0,0,0,0.15)` maximum.

### ⚠ FLOATING CORNER DECORATIONS — OBLIGATOIRE si le template les spécifie

**LEÇON ITÉRATION HT1** : le template halftone-editorial spécifie "4 cropped decorative elements
at corners, slow continuous rotation, parallax depth" mais le code ne les a pas implémentés.
Résultat : les coins du frame sont vides, la composition perd sa richesse.

**Règle** : si le template `.md` spécifie des décorations de coin (floatingDecorations, corner elements),
elles sont **OBLIGATOIRES**. Chaque coin doit avoir un élément à Z2 (parallax 0.55x) ou Z4 (-0.3x),
avec une rotation continue lente (1-3°/s via OrbitMotion ou simple rotation interpolate).

### ⚠ SHORT-FORM ADAPTATION — min 2 scènes par 3 secondes

**LEÇON ITÉRATION HT1** : compresser un template 8 scènes/21s en 3 scènes/6s perd la structure
narrative. Chaque scène doit rester narrative (hook → statement → CTA) même en short-form.

**Règle pour vidéos courtes (≤8s)** :
- **Minimum 3 scènes** pour ≤6s, **minimum 4 scènes** pour 6-8s
- Chaque scène : 1-2s max (24-48 frames)
- La densité d'éléments par scène ne diminue PAS (toujours ≥10 éléments)
- Les transitions restent à 4-6 frames d'overlap
- Adapter la structure narrative du template : garder hook + climax + CTA minimum

### ⚠ DARK SCENES — Jamais de noir pur (CRITIQUE)

**LEÇON ITÉRATION HT2** : les scènes dark (bg #0a0a0a) avec seulement un banner et du texte
donnent un frame 90% noir pur. Le référence Pinterest n'a JAMAIS de zone pure-black sans texture.

**Règle** : les scènes dark DOIVENT maintenir :
- **Grain** à 2× l'intensité normale (opacity 0.08 au lieu de 0.04)
- **Ghost text** visible (opacity 0.05 minimum, pas 0.03)
- **Au moins 3 éléments UI** visibles (header, footer, bracket frame)
- **Bokeh** avec 8-12 particules (pas 4-5) pour remplir l'espace
- **Background texture** : radial gradient `rgba(255,255,255,0.06)` au centre (0.03 est invisible)
- **Jamais** plus de 40% de pixels en noir pur
- **Au moins 1 photo/illustration** désaturée en arrière-plan fournissant des mid-tones

### ⚠ SCATTER MICRO-LABELS — Obligatoire pour templates "editorial" (CRITIQUE)

**LEÇON ITÉRATION HT3** : le UIChrome (header + footer) donne 2 bandes de micro-texte mais
la référence Pinterest a 4-6 micro-labels DISPERSÉS à travers le frame (pas juste top/bottom).

**Règle** : chaque scène de template "editorial" DOIT inclure 4-6 micro-labels :
- Font : monospace (Roboto Mono), 8-10px, uppercase, letter-spacing 0.1em
- Couleur : subtle grey (rgba) adapté au fond
- Contenu : timestamps, issue numbers, category codes, coordinates
  Exemples : "VOL.03 NO.1", "REF: 2026-03", "SECT.A — P.12", "36.7°N 3.1°E"
- Positions : dispersées — top-left, mid-right, bottom-center, left-center, etc.
- **But** : créer l'atmosphère "imprimé magazine / document éditorial"
- L'animation : fade-in subtil avec le reste de la scène, pas de mouvement individuel

### ⚠ DEAD SPACE AUDIT — Maximum 400px de zone vide verticale

**LEÇON ITÉRATION HT3** : une zone de 700px de hauteur avec seulement un pot SVG = slide deck, pas vidéo.

**Règle** : aucune zone verticale contiguë > 400px ne doit contenir un seul élément.
- Si le hero fait 500px de haut, il DOIT être chevauchée par du texte, des micro-labels, ou des decorations
- Le "espace blanc" premium n'est pas vide — il est rempli de grain, ghost text, dots, micro-labels
- Le VIDE est toujours l'ennemi en motion design éditorial

### ⚠ HALFTONE VISIBILITY MINIMUM

**LEÇON ITÉRATION HT3** : les dots halftone à r=2, spacing 8px, opacity 0.3 avec fade mask à 60%
sont INVISIBLES au render 1080p.

**Règle** pour templates halftone :
- **Dot radius** : minimum 3px (r="3" dans le SVG pattern)
- **Pattern spacing** : 10px (pas 8px — les dots plus gros ont besoin de plus d'espace)
- **Base opacity** : 0.5 minimum (pas 0.3)
- **Radial fade** : commence à 80% du rayon (pas 60%)
- **Zone couverte** : ≥ 40% du frame area
- Le halftone est la SIGNATURE VISUELLE du template — il doit être ÉVIDENT, pas subtil

### ⚠ BACKGROUND SHADOWS — Multiples couches organiques (PAS un blob unique)

**LEÇON ITÉRATION HT2** : un seul leaf-shadow SVG à 8% opacity donne un effet plat et amateur.
La référence Pinterest a 2-3 couches de shadow shapes avec feathered edges et opacités variables.

**Règle** : les backgrounds organiques (leaf shadows, light patterns) doivent avoir :
- **2-3 shapes** superposées à des positions et rotations différentes
- **Opacités variables** : 0.04, 0.07, 0.10 (pas une seule valeur)
- **Blur filter** sur au moins 1 shape (`filter: blur(4px)`) pour le feathered edge
- **Animations** : chaque shape drift à une vitesse différente (2px/s, 5px/s, 3px/s)
- **Forme** : courbes de Bézier organiques, PAS des ellipses ou des paths symétriques

### ⚠ CAMERA NARRATIVE DRIFT — Au-delà du wander ambiant

**LEÇON ITÉRATION HT2** : le wander noise2D (±8px) donne un mouvement ambiant mais ne raconte
rien. La référence utilise la caméra comme outil narratif : zoom progressif qui révèle du contenu,
pan latéral qui passe du texte à l'image.

**Règle** : en plus du wander ambiant, chaque scène DOIT avoir un **drift narratif** :
- Un `translateY` progressif de 0 → -50px (ou +50px) sur la durée de la scène
- OU un `scale` progressif de 1.0 → 1.05 (slow zoom-in qui concentre l'attention)
- Ce drift est LENT et continu (interpolate linéaire sur toute la durée de la scène)
- Il se superpose au wander noise2D
- **But** : le spectateur sent que le cadre évolue, pas qu'il flotte statiquement

**RAPPEL CRITIQUE** : le wander noise2D ambiant doit TOUJOURS agir sur **minimum 2 axes** (X+Y au minimum). Le pattern `useCamera` DOIT retourner au moins `wX` et `wY` avec des seeds et fréquences différentes. Une caméra à 1 seul axe donne un mouvement de pendule, pas un mouvement organique.

**Pattern de référence obligatoire :**
```ts
const useCamera = (frame: number, seed: string) => ({
  wX: noise2D(`${seed}X`, frame * 0.012, 0) * 5,       // axe X obligatoire
  wY: noise2D(`${seed}Y`, frame * 0.01, 0.5) * 4,      // axe Y obligatoire
  wR: noise2D(`${seed}R`, frame * 0.008, 0.2) * 0.25,   // rotation recommandé
  wZ: 1 + noise2D(`${seed}Z`, frame * 0.05, 0.7) * 0.003, // scale — noise2D PAS Math.sin (organique, pas périodique)
});
```

### Règle de remplissage BASSE (1200-1800)

Le texte seul (2-3 lignes à y=1300-1500) ne suffit PAS à remplir la bande BASSE.
Ajouter obligatoirement UN élément visuel dans la zone BASSE :
- Barre de progression horizontale (y ≈ 1650)
- Petites icônes/symbols alignés (y ≈ 1700)
- Un "tag" ou "label" décoratif (y ≈ 1600)
- Un separateur graphique (ligne, dots, zigzag) entre texte et bord inférieur

### ⚠ VERTICAL FILL — La composition occupe TOUT le frame (ITER-GB2)

**LEÇON ITÉRATION grid-burst 2** : le texte + visuels se retrouvent dans les 40% supérieurs,
laissant 60% du frame en blanc mort. Le spectateur voit un slide à moitié vide.

**RÈGLE** : la composition de chaque scène doit couvrir **au minimum 70% de la hauteur du frame** :

1. **Text dans la zone HAUTE (200-700px)** — staircase text, headlines
2. **Visual hero dans la zone MÉDIANE-BASSE (500-1400px)** — l'asset principal occupe cette zone
3. **Éléments décoratifs en zone BASSE (1400-1800px)** — labels, lines, petits visuels

**Visual hero size minimum** : width ≥ 350px (32% du frame), height ≥ 400px (21% du frame).
Un visuel de 200px est un ACCENT, pas un HERO. Le hero doit être dominant visuellement.

**Pattern de composition verticale :**
```
┌──────────────┐ 0px
│  TEXT BLOCK   │ 200-600px (staircase, headlines)
│   + grid rect │
├──────────────┤
│  VISUAL HERO  │ 500-1400px (grand, dominant, overlap texte)
│  (350px+ wide)│
├──────────────┤
│  BOTTOM COMP  │ 1400-1800px (accents, labels, small visuals)
└──────────────┘ 1920px
```

### ⚠ FRAME DENSITY — Aucune zone vide de plus de 400px (ITER-LI1)

**LEÇON ITÉRATION LI-1** : les vidéos générées ont systématiquement des zones de 400-600px
complètement vides (surtout en bas des scènes). Cela donne un rendu "slide PowerPoint" au lieu
d'une animation riche et immersive.

**Règle** : à chaque instant T, aucune zone rectangulaire de 400×400px ne doit être complètement
vide (ni texte, ni visuel, ni effet décoratif). Vérifier les 3 bandes :
- **HAUTE (0-640)** : header décoratif, thread element, ghost text, ornements
- **MÉDIANE (640-1280)** : visuels hero, texte principal, éléments interactifs
- **BASSE (1280-1920)** : texte secondaire, sous-éléments, séparateurs, labels

**Remplisseurs acceptables pour zones vides** :
- Lignes décoratives (horizontales/diagonales, stroke 1-2px, opacity 0.1-0.2)
- Grid/dot pattern subtil (opacity 0.05-0.1)
- Gradient ambient (radial glow coloré, opacity 0.1-0.15)
- Decorative shapes du template (formes géométriques, icônes répétées)
- Texte overlay ultra-faint (ghost text, opacity 0.03-0.05)

### ⚠ COMPOSITION DENSITY — Minimum d'éléments visibles par frame (ITER-LI1)

**LEÇON ITÉRATION LI-1** : une scène avec 1 mot-clé + 1 icône = une scène VIDE visuellement.
Le cerveau humain attend de la richesse visuelle même dans les designs "minimalistes".

**Minimum par scène** (hors camera open/exit frames) :
- **1 visuel hero** (300-500px, le plus gros élément non-texte)
- **2-3 blocs de texte** (setup + accent + connector)
- **2-4 éléments décoratifs** (ornaments, lignes, shapes)
- **1 effet d'ambiance** (glow, spotlight, texture overlay)
- **1 élément Z0** (ghost text ou glow)
- **1 élément Z4** (bokeh ou dots)

**Total minimum visible** : 8-12 éléments par scène.
Si tu comptes moins de 8 éléments = ajouter des remplisseurs.

### ⚠ SVG CONTRAST ON LIGHT BACKGROUNDS (ITER-GB3)

**LEÇON ITÉRATION grid-burst 3** : les SVG de couleur claire (blanc, crème, gris clair) sur fond clair (#f5f2ee) deviennent INVISIBLES au rendu.

**RÈGLE** : tout SVG sur fond clair DOIT avoir :
1. **Visible outline** : stroke 1-2px couleur contrastante
2. **Drop shadow** : `filter: drop-shadow(0 4px 12px rgba(0,0,0,0.12))` minimum
3. **Fill contrast ratio ≥ 2:1** avec le background
4. Si le SVG est intrinsèquement clair → ajouter fond coloré derrière ou couleur plus saturée

### ⚠ DUAL VISUAL STRATEGY — 2 éléments visuels par scène (ITER-GB3)

**LEÇON ITÉRATION grid-burst 3** : 1 seul visuel + texte manque de richesse par rapport à la référence Pinterest (2-3 visuels par scène).

**RÈGLE pour templates editorial/image-based** :
- **1 HERO** (350-500px) — zone médiane
- **1 ACCENT** (100-250px) — petit élément complémentaire dans un autre coin/zone
- Le floating grid rectangle compte comme accent si visible, PAS comme hero

**Placement diagonal** : hero haut-gauche → accent bas-droite (ou inversé). Ligne diagonale naturelle qui guide l'œil à travers tout le frame.

### ⚠ VISUAL-GRID OVERLAP — Les visuels DOIVENT chevaucher la grille (ITER-GB4)

**LEÇON ITÉRATION grid-burst 4** : dans la référence Pinterest, les visuels (masque, pièce d'échec, arbre) CHEVAUCHENT la grille — ils passent par-dessus, créant de la profondeur. Dans nos rendus, visuels et grille étaient côte à côte = plat.

**RÈGLE** :
- Le visual hero DOIT overlap le floating grid de ≥30% de sa surface
- Le grid rectangle est Z1 (derrière), le visual hero est Z2 (devant) — l'occlusion crée la profondeur
- Pattern : grid center-left, hero center-right débordant sur le grid

### ⚠ INVERTED SCENE NEEDS HERO — Pas de scène texte-only même inversée (ITER-GB4)

**LEÇON ITÉRATION grid-burst 4** : les scènes à fond inversé (marron/rouge) avec uniquement du texte + grille manquent de punch. La référence Pinterest a TOUJOURS un élément visuel, même dans les scènes à fond coloré.

**RÈGLE** :
- Les scènes à background inversé DOIVENT avoir au minimum 1 accent visuel (150-300px)
- Le ghost text background + star-bursts ne comptent PAS comme visuels hero
- Exception : scène de transition ≤18 frames (0.75s) peut être text-only

### ⚠ BOTTOM-THIRD FILL — Chaque scène doit remplir le bas du frame (ITER-GB4)

**LEÇON ITÉRATION grid-burst 4** : les scènes S1 et S4 avaient le tiers inférieur vide (y>1300 = rien). La référence Pinterest remplit toujours cet espace avec un accent, un star-burst, ou un élément décoratif.

**RÈGLE** :
- Zone y=1300-1800 DOIT contenir au moins 1 élément visible (accent visuel, star-burst, ligne déco, dot pattern)
- Le Vignette ne compte PAS comme remplissage
- Si le hero est en haut et le texte au milieu → ajouter un accent en bas

### ⚠ VERTICAL DISTRIBUTION — Répartir le contenu sur toute la hauteur (ITER-GB5)

**LEÇON ITÉRATION grid-burst 5** : quand texte (y=250-500) + hero (y=480-830) sont dans les 45% supérieurs et qu'un petit accent est en bas (y=1420), il y a un GAP MORT de 600px au milieu.

**RÈGLE** :
- Contenu doit couvrir ≥3 zones des 4 quarts verticaux (0-480, 480-960, 960-1440, 1440-1920)
- Si texte+hero sont concentrés en haut → descendre le hero vers y=600-900 OU ajouter un 2e élément mid-frame
- Pattern optimal : texte top (y=250-500), hero mid (y=550-1000), accent bottom (y=1300-1600)

### ⚠ HERO POSITION CENTER — Le hero au centre vertical, pas collé au texte (ITER-GB5)

**LEÇON ITÉRATION grid-burst 5** : positionner le hero juste à côté du texte (même Y) le rend satellite du texte. La référence Pinterest place les heros au centre vertical (~y=600-900).

**RÈGLE pour scénarios** :
- Hero SVG position Y doit être ≥ 550px et ≤ 1000px
- Gap texte-hero : 100-300px vertical (pas 0, pas >400)

### ⚠ ACCENT SIZE MINIMUM — Les accents doivent être LISIBLES (ITER-GB6)

**LEÇON ITÉRATION grid-burst 6** : les accents (moon, gear, IQ numbers) étaient trop petits (~80-120px rendu) et passaient inaperçus. Sur un frame 1920px, un accent de 80px = invisible.

**RÈGLE** :
- Accent visuel minimum : 180px côté le plus large (au rendu final)
- SVG width/height dans le code doit être ≥200px pour compenser le scale spring
- Si l'accent est textuel (chiffres, labels) : fontSize ≥42px

### ⚠ INVERTED SCENE HERO SIZE — Plus grand car moins de contraste (ITER-GB6)

**LEÇON ITÉRATION grid-burst 6** : le brain hero sur fond maroon faisait ~150px rendu — trop petit. Sur un fond coloré, les visuels cream perdent du poids visuel par rapport au même size sur fond blanc.

**RÈGLE** :
- Sur fond inversé, le hero doit être 20-30% PLUS GRAND que sur fond clair
- Minimum rendu sur fond inversé : 300px (au lieu de 250px sur fond clair)

### ⚠ SVG RENDERED SIZE ≠ CODE SIZE — Scale spring réduit la taille (ITER-GB7)

**LEÇON ITÉRATION grid-burst 7** : un SVG codé à 220x180 rend ~130px après scale spring (partant de 0.4→1).

**RÈGLE** :
- Coder SVG 20-30% plus grand que la taille rendue souhaitée
- Scale spring initial ≥0.6 pour les accents (pas 0.4)
- Vérifier sur un frame à mi-scène, pas la dernière frame

### ⚠ TEXT POSITION VARIETY — Varier les Y entre scènes (ITER-LI2)

**LEÇON ITÉRATION LI-2** : quand toutes les scènes placent le texte aux mêmes coordonnées
(ex: toujours y=830-1080), la vidéo devient monotone. L'œil s'ennuie.

**Règle** : le texte principal (keyword accent) doit varier de ≥200px en Y entre scènes consécutives.
- Scène 1 : texte à y=900 → Scène 2 : texte à y=650 ou y=1200
- Pattern recommandé : MÉDIANE → HAUTE → BASSE → MÉDIANE (zigzag vertical)

### ⚠ VISUAL-TEXT INTEGRATION — Le hero et le texte doivent se TOUCHER (ITER-LI2)

**LEÇON ITÉRATION LI-2** : quand le visuel hero (eye icon, silhouette, image AI) est à y=300
et le texte à y=900, ils vivent dans des mondes séparés. Les meilleures vidéos de référence
intègrent visuel ET texte — le texte s'enroule autour du visuel, le texte traverse le visuel,
ou le visuel CONNECTE au texte par un élément graphique.

**Règle** : dans chaque scène, le texte ET le visuel hero doivent être à ≤150px de distance.
**Solutions** :
- Placer le texte JUSTE sous le hero (gap 30-50px)
- Placer le texte À CÔTÉ du hero (same Y band)
- Connecter les deux par un élément visuel (ligne, beam, gradient, flèche)
- Le hero et le texte se chevauchent partiellement (le hero derrière le texte, opacity 0.3)

### ⚠ MÉDIANE BRIDGE — Pas de gap de 400px entre hero et texte (ITER-LI2)

Quand le hero est HAUTE et le texte MÉDIANE, la zone entre les deux doit contenir un
élément de liaison :
- Beam/ligne verticale du hero vers le texte
- Gradient glow qui descend du hero
- Particules/dots qui remplissent l'espace
- Un second ghost text dans la zone de transition

### ⚠ BASSE ZONE FILL — Toujours remplir le tiers inférieur (ITER-LI3)

**LEÇON ITÉRATION LI-3** : même avec la règle FRAME DENSITY, les dark scenes ont toujours
une BASSE zone (y > 1400px) quasi-vide. Le red glow ne descend pas assez, et les éléments
de fill (ghost text, label, decorative line) arrivent trop tard ou sont absents.

**Règle** : chaque scène DOIT avoir au moins 2 éléments visuels dans la zone y=1400-1800 :
- Ghost text ultra-faint (opacity 0.03-0.05, taille 120-180px)
- Decorative line horizontale (opacity 0.1-0.15)
- Label/stamp text en uppercase ("NO MERCY", "PERIOD.", etc.)
- Dot pattern ou grid subtile
- Red ambient glow qui s'étend jusqu'à y=1700 minimum

### ⚠ TEXT X-AXIS VARIETY — Varier l'alignement horizontal entre scènes (ITER-LI3)

**LEÇON ITÉRATION LI-3** : quand toutes les scènes alignent le texte à gauche (x≈80),
la vidéo a un rail visuel statique. Le regard ne se déplace jamais horizontalement.

**Règle** : le texte principal doit varier en X entre les scènes :
- Scène 1 : left-aligned (x=80)
- Scène 2 : center-aligned (x=auto, textAlign center)
- Scène 3 : right-aligned (x=auto, right=80)
- Ou : alterner left → center → right → center
- Le keyword (mot-clé rouge) peut avoir un alignement DIFFÉRENT du connector

### ⚠ GHOST TEXT ON ALL SCENE TYPES — Pas seulement les scènes light (ITER-LI3)

**LEÇON ITÉRATION LI-3** : les scènes light utilisent des ghost texts (énormes mots faintés
en arrière-plan) qui remplissent l'espace et ajoutent de la profondeur. Mais les dark scenes
en manquent systématiquement — résultat : les dark scenes sont visuellement plus pauvres.

**Règle** : CHAQUE scène doit avoir au moins 1 ghost text visible :
- Dark scenes : ghost en `#ffffff` opacity 0.03-0.05, taille 200-350px
- Light scenes : ghost en `#000000` opacity 0.04-0.08, taille 200-350px
- Le ghost reprend le keyword de la scène OU un mot thématique lié
- Position : HAUTE ou BASSE, jamais au même Y que le texte principal

### ⚠ VARIÉTÉ STRUCTURELLE — Le template dit COMMENT, pas QUOI (ITER-LI4)

**LEÇON ITÉRATION LI-4** : quand chaque vidéo suit le même plan (texte slide 1, image slide 2,
beam slide 3), toutes les animations se ressemblent. Le template définit le STYLE VISUEL
(palette, typo, effets, motifs) mais PAS la structure exacte de chaque scène.

**Règle** : varier la chorégraphie entre les vidéos :
- **Entrée du texte** : pas toujours typewriter → keyword slam. Alterner avec CharStagger,
  SplitReveal, TextScramble, scale-up, fade-slide, etc.
- **Position du hero** (eye, silhouette, image) : pas toujours centré en haut. Varier :
  bas-gauche, plein-écran flouté en fond, hors-champ avec seulement le beam visible, etc.
- **Ordre des éléments** : pas toujours connector → keyword. Parfois keyword SEUL d'abord
  (slam), puis connector en dessous. Ou keyword qui se TRANSFORME en connector.
- **Moment du beam/apex** : pas toujours scène 3. Peut être scène 1 (hook visuel fort) ou
  scène 2 (apex au milieu, résolution calme en fin).
- **Scène light/dark** : le pattern dark→light→dark est un DEFAULT, pas une obligation.
  Possible : light→dark→light, dark→dark→light, all-dark avec un flash light mid-scene.
- **Éléments thématiques** : si le template a un "eye icon", ça ne veut pas dire mettre
  l'eye à chaque scène identiquement. Une scène peut n'avoir QUE le beam sans eye, ou
  l'eye en motif miniature répété, ou l'eye fermé comme fond textural.

**Anti-pattern** : 5 vidéos qui ont toutes "typewriter en haut → keyword slam au centre →
beam en bas" = le template est devenu un MOULE au lieu d'un STYLE.

### ⚠ HERO-ABSENT COMPENSATION — Quand le hero est absent, compenser (ITER-LI4)

**LEÇON ITÉRATION LI-4** : quand une scène omet volontairement le hero principal
(eye icon absent, silhouette absente), le frame perd beaucoup de masse visuelle.
Le résultat est un frame trop "clean" / éditorial sans poids.

**Règle** : si le hero est absent d'une scène, compenser avec au moins 2 de ces éléments :
- Un élément graphique de remplacement à la même taille (barre horizontale épaisse, arc SVG, cercle)
- Un keyword plus grand que d'habitude (+20-30% fontSize)
- Un second ghost text en MÉDIANE (pas juste HAUTE et BASSE)
- Un pattern texture plus dense (dot grid opacity doublée, ou deco lines × 3)
- Des éléments décoratifs additionnels (question marks plus grands, asterisks ×4)

### ⚠ LIGHT SCENE MID-BASSE DENSITY — Remplir la zone 1000-1400px (ITER-LI4)

**LEÇON ITÉRATION LI-4** : sur les scènes light, la zone entre le texte principal (~800px)
et le ghost BASSE (~1400px) est souvent vide. Le spotlight gradient ne suffit pas à la remplir.

**Règle** : sur les scènes light, la zone y=1000-1400 doit contenir au moins 1 élément :
- Thin decorative line horizontale (opacity 0.08-0.12)
- Dot grid plus dense dans cette zone
- Ghost text supplémentaire (ex: un mot thématique en diagonale)
- Subtle shape (arc, cercle) au stroke très fin

### ⚠ ABSTRACT HERO REPLACEMENT OPACITY — Minimum 0.06 (ITER-LI5)

**LEÇON ITÉRATION LI-5** : quand un élément abstrait remplace le hero (cercle iris-only,
barre horizontale, arc SVG), une opacity de 0.04 est trop faible — l'élément semble être
un artefact de rendu plutôt qu'un choix de design intentionnel.

**Règle** : les éléments abstraits de remplacement du hero doivent avoir opacity ≥ 0.06 :
- Cercle / iris watermark : opacity 0.06-0.10
- Barre horizontale / verticale : opacity 0.5-0.7 (c'est un élément structurel)
- Arc ou shape décoratif : opacity 0.08-0.12
- Difference avec les ghost texts (0.03-0.05) : le replacement hero EST visible, c'est son rôle

### ⚠ WATERMARK SHAPE EDGE DEFINITION (ITER-LI6)

**LEÇON ITÉRATION LI-6** : les éléments watermark (opacity ≤ 0.10) à grande échelle
(>400px) perdent leur identité de forme quand boxShadow/glow diffuse les bords.
Un cercle iris devient un blob rouge, un slit-eye devient un gradient vague.

**Règle** : tout watermark de grande taille doit GARDER des bords reconnaissables :
- Ajouter un `border` (1-2px solid, opacity 0.12-0.18) pour définir le contour
- OU utiliser un gradient radial avec un edge plus net (pas de glow seul)
- OU augmenter l'opacity du stroke/outline à 0.15 même si le fill reste à 0.08
- Les boxShadow glow NE remplacent PAS la définition de forme — ils la dissolvent

### ⚠ KEYWORD SCALE vs BACKDROP SIZE (ITER-LI6)

**LEÇON ITÉRATION LI-6** : quand un élément backdrop occupe >40% du frame
(iris zoom géant, glow plein écran), le keyword à taille standard (72-80px) se
perd visuellement — il semble flotter sans impact.

**Règle** : adapter la fontSize du keyword à l'échelle du backdrop :
- Backdrop >40% frame : keyword fontSize ≥ 100px
- Backdrop >60% frame : keyword fontSize ≥ 120px
- Alternative : rapprocher le keyword du centre du backdrop pour créer un lien visuel

### ⚠ SVG SILHOUETTES — QUALITÉ MINIMUM (CRITIQUE)

**LEÇON ITÉRATION 4** : même avec 20+ control points, les silhouettes SVG hand-coded
ressemblent systématiquement à des poteaux. Le problème N'EST PAS le nombre de points
mais la FORME ANATOMIQUE. Un développeur qui code un SVG path produit toujours des formes
trop symétriques, trop étroites, et sans volume.

**SOLUTION DÉFINITIVE** : Pour les templates qui nécessitent des silhouettes humaines
(golden-hustle, velvet-throne, etc.) :

1. **TOUJOURS préférer une image AI** pour les silhouettes humaines
   - Prompt : "flat vector black silhouette of businessman in suit, [pose], neon gold edge
     highlight outline only, pure black body, dark background, fashion illustration, full body,
     transparent background, high detail"
   - Utiliser AnimatedImage avec entrance="scale-up" ou "parallax-rise"
   - C'est 10x plus réaliste qu'un SVG codé à la main

2. **Si SVG obligatoire** (pas d'image AI possible) :
   - La largeur des épaules doit être ≥ 40% de la hauteur totale
   - Le torse doit être TRAPÉZOÏDAL (épaules larges, taille étroite), PAS rectangulaire
   - Les bras doivent être SÉPARÉS du corps (gap visible de ≥20px)
   - La tête est PETITE (1/8 de la hauteur), les épaules sont LARGES
   - Les jambes sont légèrement écartées (gap de ≥30px entre les pieds)
   - Ajouter des MASSES MUSCULAIRES : les biceps sont des arcs, pas des lignes droites

3. **Test visuel** : exporter le SVG à 540px de large. S'il ressemble à un panneau
   de toilettes → REJETÉ, utiliser une image AI.

### ⚠ SVG PROPS & ELEMENTS — QUALITÉ MINIMUM (CRITIQUE)

**LEÇON ITÉRATION desk-grid 1** : les props SVG codés à la main (stylo, trombone, horloge,
casque) ressemblent systématiquement à des wireframes/icônes, pas à des objets physiques.
Le spectateur compare inconsciemment avec la qualité photo-réaliste des images AI.

**RÈGLE** : tout SVG qui représente un objet physique DOIT avoir :

1. **Gradient fills** — jamais de `fill` solid unique. Minimum 2 stops par surface :
   - Métal : gradient linéaire clair→sombre + reflet blanc (opacity 0.3)
   - Papier/bois : gradient subtle + noise texture overlay
   - Plastique : gradient radial avec highlight décentré

2. **Multi-layer depth** — minimum 3 couches par objet :
   - Layer 1 : forme principale avec gradient
   - Layer 2 : ombre portée (contact shadow) — `filter: drop-shadow(0 4px 8px rgba(0,0,0,0.15))`
   - Layer 3 : détails/reflets (strokes highlights, usure)

3. **Path complexity** — minimum 15 segments de path par objet reconnaissable.
   Un trombone = 1 path courbe continu, PAS un rect+arc.
   Un stylo = 5+ paths (corps, plume, clip, reflet, ombre).

4. **Test visuel** : à 200px de large, l'objet doit être IMMÉDIATEMENT reconnaissable.
   S'il ressemble à une icône Figma → REJETÉ, ajouter des gradients et des détails.

### ⚠ ORGANIC SHADOWS — PAS DE FORMES GÉOMÉTRIQUES

**LEÇON ITÉRATION desk-grid 1** : les ombres de feuilles/organiques rendues comme des
ellipses SVG simples sont immédiatement identifiables comme fake. Elles dominent le frame
et cassent l'illusion de profondeur.

**RÈGLE** : toute ombre organique (feuilles, branches, objets hors-champ) DOIT :

1. **Formes LEAF-SHAPED** — chaque ombre est un `<path>` ALLONGÉ et ASYMÉTRIQUE avec
   12-20 points de contrôle bezier. Forme de feuille : base étroite, corps large, pointe
   effilée. PAS de blob/ellipse. Ajouter une "tige" fine pour connecter hors-champ.

2. **Opacité très basse** — `opacity: 0.03-0.05` maximum. Les ombres sont à peine visibles.

3. **Variation** — chaque ombre a une forme UNIQUE, simulant des feuilles tropicales
   différentes (monstera, ficus, palmier). Directions variées.

4. **Blur fort obligatoire** — `filter: blur(18-30px)`. Plus le blur est fort, plus
   l'ombre est réaliste (diffusion naturelle de la lumière).

5. **Taille modeste** — chaque ombre ne dépasse PAS 180x70px apparent (après blur).
   3-4 ombres max par frame. Trop d'ombres = fond sale.

### ⚠ TORN PAPER / DECKLED EDGES — BEZIER NOISE, PAS SIN()

**LEÇON ITÉRATION desk-grid 1** : les bords déchirés générés avec `Math.sin(i * factor)`
sont trop réguliers et reconnaissables comme synthétiques.

**RÈGLE** : tout bord déchiré DOIT utiliser :
1. `noise2D()` avec seed unique pour CHAQUE bord (top, right, bottom, left)
2. Amplitude variable : `3 + noise2D(seed, i * 0.1, 0) * 6` px (range 3-9px)
3. Fréquence haute : 1 point de contrôle tous les 15-25px le long du bord
4. PAS de pattern répétitif — le bruit doit être apériodique

### ⚠ SVG HERO FALLBACKS — QUALITÉ POUR TEMPLATES AI-IMAGE (CS-ITER1)

Quand un template `ai-image` génère SANS appel API (offline/test), le SVG fallback doit :
1. Être **anatomiquement reconnaissable** (cerveau = sulci+lobes+cerebellum, min 30 control points)
2. Avoir un **dégradé radial** 3D (centre clair, bords foncés) + ambient occlusion fake
3. Avoir **3-5 paths secondaires** pour les détails (veines, fissures, stries)
4. Supporter la **colorisation** via overlay (`mix-blend-mode: screen` sur gradient accent)

### ⚠ GLOW SUR HERO — BLEND MODE OBLIGATOIRE (CS-ITER1)

Le glow doit COLORISER le hero, pas flotter derrière. Pattern :
- Z2-back: glow radial (opacity 0.7, derrière hero) — donne la base
- Z2-mid: hero SVG/image
- Z2-front: glow DUPLICATE (opacity 0.3, mix-blend-mode: screen, AU-DESSUS hero) — colorise

### ⚠ SCENE OVERLAP — CROSSFADE OPACITY (CS-ITER1)

Quand 2 scènes se chevauchent, gérer l'opacité : exitOp fade 6f + enterOp fade 6f.
Sans ça = 2 scènes 100%% visibles = confusion.

### ⚠ EFFECT INTENSITY — ADAPTATIF AU BG (CS-ITER1, desk-grid-3)

**LEÇON ITÉRATION desk-grid 3** : les effets Vignette + EdgeBlur + Grain cumulés transforment
un template CLAIR (fond blanc/crème) en vidéo SOMBRE. Le spectateur ne voit plus le fond clair.

**Templates CLAIRS (bg > #c0c0c0)** — stack ALLÉGÉ obligatoire :
- Grain : `intensity: 0.02-0.03` (pas 0.04)
- Vignette : `intensity: 0.06-0.10, radius: 0.90` (PAS 0.15 qui assombrit trop)
- EdgeBlur : **NE PAS UTILISER** sur templates clairs (ça crée un halo sombre)
- LightLeak : `intensity: 0.04-0.06` max
- Ghost : `opacity: 0.06` max sur typewriter text uniquement
- Bokeh : max 3 particules, très subtil

**Templates SOMBRES (bg < #404040)** — stack NORMAL :
- Grain 0.03-0.05, Vignette 0.15-0.25, EdgeBlur 18-25px, LightLeak 0.08-0.15

**RÈGLE CRITIQUE** : si le design template dit "Not used: EdgeBlur", NE PAS l'ajouter.
Respecter la liste "Not used" du template comme une INTERDICTION.

### ⚠ GRID/PATTERN BACKGROUNDS — VISIBILITÉ OBLIGATOIRE (desk-grid-3)

**LEÇON ITÉRATION desk-grid 3** : quand un template définit un background à pattern
(grid paper, dots, lignes), ce pattern doit être CLAIREMENT VISIBLE dans le rendu final.
Si le pattern disparaît sous les effets (vignette, blur, grain), c'est un échec.

**RÈGLE** :
1. Le pattern background est dessiné en PREMIER, avant tout effet
2. Les grid lines doivent avoir une opacité suffisante : `0.15-0.25` (pas 0.06)
3. Les dot intersections : `opacity: 0.3-0.5`, rayon 2-3px
4. Vérifier que le pattern reste visible APRÈS application de Vignette + Grain
5. Si le template dit "grid paper" → les lignes de grille doivent être visibles sur ≥60% du frame

### ⚠ OVERSIZED BG LETTERS — STRICT OPACITY CAP (desk-grid-3)

**LEÇON ITÉRATION desk-grid 3** : les oversized letters (FAIL, ZERO, BURN) sont LISIBLES
comme des mots. Elles deviennent un élément de lecture concurrent au texte principal.
L'oversized letter est un TEXTURE ELEMENT, pas un deuxième titre.

**RÈGLE** :
1. Opacity MAX absolue : `0.04-0.06` — le texte doit être à peine perceptible
2. Couleur : `#d0d0d0` sur fond clair (PAS `#3a3a3a` qui est trop contrasté)
3. Utiliser la COULEUR DU FOND légèrement assombrie, pas le primary color
4. Taille : 250-400px — la taille ne compense PAS une opacité trop forte
5. Test : plisser les yeux → si la lettre est lisible, l'opacité est TROP FORTE

### ⚠ TYPOGRAPHY SCALE CONTRAST — EXTRÊME (desk-grid-3)

**LEÇON ITÉRATION desk-grid 3** : la référence Pinterest utilise un contraste de taille
EXTRÊME entre les mots-clés (énormes, 80-120px) et les connecteurs (petits, 18-24px).
Nos itérations ont des tailles trop uniformes (tout entre 36-64px).

**RÈGLE pour templates éditoriaux** (desk-grid, rose-mask, etc.) :
1. **Keyword principal** : 80-120px, Inter 900 ou equiv, couleur accent
2. **Connecteur/contexte** : 18-28px, Inter 300 italic ou Playfair italic, couleur muted
3. **Ratio minimum** : keyword doit être ≥3x la taille du connecteur
4. Exemple : "stop **SCROLLING**" → "stop" = 22px muted, "SCROLLING" = 96px accent
5. Le keyword DOMINE visuellement — il est le premier élément lu après le hero

### ⚠ HERO SIZE ENFORCEMENT — MINIMUM 500px (desk-grid-4)

**LEÇON ITÉRATION desk-grid 4** : malgré la règle "hero 600-700px", les heroes SVG codés
par les subagents font systématiquement 300-400px. Le développeur sous-estime la taille
nécessaire pour qu'un SVG domine un frame 1080×1920.

**RÈGLE** :
1. Le SVG hero DOIT avoir `width` et `height` explicites ≥ 500px dans le JSX
2. Le viewBox du SVG doit utiliser ces dimensions réelles (pas viewBox="0 0 100 100" scalé)
3. **Formule** : `heroHeight = Math.max(550, frameHeight * 0.30)` = minimum 576px sur 1920
4. Le hero occupe visuellement ≥25% de la surface du frame
5. **Test** : si le hero tient dans un carré de 400×400px → il est TROP PETIT, agrandir

### ⚠ CHARSTAGGER TIMING — KEYWORD DOIT ÊTRE COMPLET (desk-grid-4)

**LEÇON ITÉRATION desk-grid 4** : les keywords animés par CharStagger se tronquent
("CORTISO" au lieu de "CORTISOL") parce que l'animation démarre trop tard dans la scène
ou que le stagger est trop lent.

**RÈGLE** :
1. Le keyword CharStagger doit COMMENCER au plus tard à `sceneStart + sceneLength * 0.25`
2. Le stagger inter-caractère max = 2 frames (pas 3-4)
3. **Formule** : `totalKeywordDuration = keyword.length * staggerFrames + springDuration`
   → ce total doit être < `sceneLength * 0.60` (keyword visible ≥40% de la scène)
4. Si le keyword a ≥8 caractères, réduire le stagger à 1 frame
5. **JAMAIS** de keyword tronqué — c'est le mot le plus important de la scène

### ⚠ SCENE TRANSITIONS — PAS DE FRAME VIDE (desk-grid-4)

**LEÇON ITÉRATION desk-grid 4** : entre deux scènes, il y a des frames complètement vides
(juste le fond). Le spectateur perd l'attention.

**RÈGLE** :
1. Les scènes doivent se CHEVAUCHER de 4-6 frames (crossfade)
2. La scène sortante reste visible (opacity fade 1→0 sur 6f) PENDANT que la scène
   entrante commence (opacity 0→1 sur 6f)
3. Si pas de crossfade : la scène entrante doit commencer IMMÉDIATEMENT (frame exacte)
   après la sortante — zéro frame de gap
4. Le grid paper / background reste TOUJOURS visible — seul le contenu change

### ⚠ FLOWING CURVES — NOISE2D, PAS SIN() (CS-ITER1)

Courbes décoratives : utiliser noise2D pour les control points, pas sin(x) * amplitude.

### ⚠ HERO VERTICAL CENTERING — PAS COLLÉ EN HAUT (CS-ITER2)

Le hero visuel (brain, objet 3D, image AI) sur un format 1080×1920 doit être centré
autour de Y=450-550 (centre optique haut), PAS à Y=200-300 (collé en haut).
Un hero trop haut laisse 70% du frame vide en bas et écrase les proportions.

**Positions recommandées par layout :**
- Hero seul (title card) : `y = 500` (centre-haut du frame)
- Hero + text (scan detail) : `y = 480` hero, texte à partir de `y = 550`
- Hero + text lower-third : `y = 450` hero, texte à `y = 1350+`

### ⚠ CONCEPT LABEL Z-INDEX — AU-DESSUS DU HERO (CS-ITER2)

Le concept label (ex: "system-1", "without sleep", "hijacks choices") doit être
clairement visible. Si le hero et le label sont au même Y, le label disparaît derrière.

**Règle** : le concept label a TOUJOURS `zIndex > hero zIndex`. Si le layout place
le hero à droite et le label à gauche, vérifier que les X ne se chevauchent pas.
Le label doit avoir au moins 80px d'espace libre entre son bord droit et le hero.

### ⚠ BULLET ">" PREFIX — COULEUR ACCENT VISIBLE (CS-ITER2)

Le prefix ">" des bullet points doit être clairement en couleur accent, avec une
taille suffisante pour être visible. Pattern :
- Prefix ">" : fontSize identique au body, color = ACCENT, fontWeight 700
- Espace de 12px entre ">" et le texte
- Le ">" doit être rendu AVANT le CharStagger du texte (delay -2 frames)

### ⚠ CONCEPT LABEL TIMING — APPARITION AVANT LES BULLETS (CS-ITER3)

Le concept label (ex: "system-1", "without sleep") doit apparaître CLAIREMENT avant les bullets.
Timing obligatoire en scène scan-detail :
- Frame 0-4: camera open, hero slide
- Frame 4-10: concept label appears (SplitReveal, 6 frames)
- Frame 14+: first bullet appears (after label is fully visible)

Si le label et les bullets arrivent en même temps → le label est invisible.
Le label doit avoir 4+ frames de solo display avant le premier bullet.

### ⚠ GLOW FILL INTENSITY — VISIBLE INSIDE DASHED CIRCLE (CS-ITER3)

Le glow inside the dashed circle doit être CLAIREMENT VISIBLE, pas un subtil halo.
La référence Pinterest montre un mint fill opaque (opacity 0.5-0.7) qui remplit
le cercle de manière évidente, pas un gradient transparent à 0.3.

Pattern : le glow derrière le hero doit avoir `opacity: 0.5-0.7` (pas 0.3), et le
glow au-dessus en screen doit avoir `opacity: 0.25-0.35`. L'effet combiné doit être
visible sur le hero.

### ⚠ FLOWING CURVES ÉPAISSEUR — STROKEWIDTH 2-3PX (CS-ITER3)

Les flowing curves à strokeWidth 2px sont à peine visibles. Utiliser 2.5-3px minimum
pour les curves principales. Les curves secondaires peuvent être 1.5-2px.
L'opacité devrait être 0.3-0.45 (pas 0.2).

### ⚠ HERO BREATHING AMPLITUDE — MINIMUM 5PX (CS-ITER4)

Le `Math.sin(frame * 0.06) * 3` est imperceptible à 1080×1920. Minimum **5px** amplitude
pour que le mouvement organique soit visible. Idéal: 5-8px avec fréquence basse (0.04-0.06).

### ⚠ GLOW PULSE OPACITY BASELINE — 0.7 PAS 0.6 (CS-ITER4)

La référence Pinterest utilise opacity 0.7 comme baseline pour le glow pulse, pas 0.6.
Pattern correct : `opacity = 0.7 + Math.sin(frame * 0.13) * 0.15` (range 0.55-0.85).
Avec 0.6 le glow est trop faible et ne colorise pas assez le hero monochrome.

### ⚠ NEON GLOW — DOUBLE DROP-SHADOW OBLIGATOIRE

Un seul drop-shadow est TOUJOURS trop faible. Pattern obligatoire pour tout neon effect :
```
filter: drop-shadow(0 0 12px color) drop-shadow(0 0 24px colorAt30opacity)
```
- Premier shadow : rayon 8-15px, opacity 50-70% → glow immédiat
- Second shadow : rayon 20-30px, opacity 20-35% → halo diffus
- Optionnel : troisième shadow rayon 40-60px, opacity 10-15% → ambiance

Un SEUL drop-shadow = rendu amateur. DEUX minimum = rendu pro.

### ⚠ BLOB/ORGANIC TRANSITIONS — pas de circle() simple

Les transitions organiques (blob wipe, liquid transition) ne doivent JAMAIS utiliser
un simple `clip-path: circle()`. C'est visuellement plat et non-organique.

Pattern obligatoire pour blob transition :
1. Utiliser un SVG `<clipPath>` avec un path de Bézier complexe (8-12 points de contrôle)
2. Animer les points de contrôle via noise2D pour créer un mouvement de lava-lamp
3. Ajouter une couche secondaire (légèrement plus claire, 8px blur offset) pour depth
4. Le blob doit avoir des bords ONDULÉS, jamais un arc parfait

Alternative : utiliser `clip-path: polygon()` avec 16-24 points dont les positions
sont modulées par noise2D pour créer un contour organique animé.

### ⚠ BLURRED BLOB POSITIONING — NEVER center on content (MBLOOP-ITER1)

Un blob avec `filter: blur(15-25px)` crée un halo qui s'étend bien au-delà du path SVG.
Un blob de 600px avec 25px de blur occupe visuellement ~650px et **oblitère tout ce qui est derrière**,
même si le blob est à Z0 et le contenu à Z2.

**Règles obligatoires pour les blobs flous :**
1. Le CENTRE de chaque blob doit être positionné HORS de la safe zone content (x < 100 ou x > 980, ou y < 200 ou y > 1700)
2. Au moins 40% de la surface du blob doit être HORS ÉCRAN (clippé par overflow:hidden)
3. Un blob ne doit JAMAIS être centré sur le frame (x≈540, y≈960) sauf s'il est très petit (<200px)
4. Si un blob sert de "cage" ou "enclosure", utiliser un ring/outline shape, PAS un blob plein
5. Pour les templates monochrome/clair, les blobs foreground (Z4) max 200-350px

```
❌ Blob 600px centré (x=540, y=600) → oblitère tout le contenu derrière
✅ Blob 280px ancré coin top-right (x=900, y=-50) → 45% off-screen
```

### ⚠ CAMERA OPEN BLUR — adaptatif au background (MBLOOP-ITER1, PR-ITER3)

Le blur d'ouverture de caméra doit être proportionnel à la luminosité du fond :
- **Fond sombre** (#000-#333) : blur max 8-12px, scale max 1.08, durée 6-8f
- **Fond clair** (#ccc-#fff) : blur max 3px, scale max 1.02, durée 3-4f
- **Fond moyen** (#555-#bbb) : blur max 5-8px, scale max 1.05, durée 5-6f

**⚠ PR-ITER3** : Sur fond clair, blur+scale+translate combinés rendent le frame 1 illisible ("washed out blanc"). Le premier frame doit être RECONNAISSABLE. Réduire intensité ET durée du open sur fonds clairs.

### ⚠ GHOST TEXT — taille proportionnelle (MBLOOP-ITER1, PR-ITER3)

Le ghost text (Z0) doit être décoratif et NON lisible :
- **Taille max** : 40% de la largeur du frame = 432px pour 1080px
- **Opacité sur fond clair** : 0.04-0.06
- **Opacité sur fond sombre** : 0.10-0.15 (doit être VISIBLE comme texture, pas invisible)
- Position : TOUJOURS partially off-screen

**⚠ PR-ITER3** : À 0.06 sur fond sombre (#000), le ghost text est complètement invisible dans le rendu MP4. Augmenter à 0.10-0.15 pour qu'il serve de texture de fond visible.

### ⚠ TEXTURE GRIDS — opacité minimum visible (MBLOOP-ITER1)

Les grilles de points/lignes doivent être VISIBLES dans le rendu MP4 final :

| Élément | Opacité minimum | Opacité recommandée |
|---------|----------------|-------------------|
| Dot grid (3px dots) | 0.12 | 0.15-0.20 |
| Fine line grid | 0.06 | 0.08-0.12 |
| Background pattern | 0.10 | 0.12-0.18 |

### ⚠ SCENE EXIT TIMING — ne pas couper le contenu (MBLOOP-ITER1)

L'exit animation doit laisser le contenu VISIBLE assez longtemps :
- **Hold time** minimum : 8 frames de contenu visible avant l'exit
- **Exit start** : `END - 8` frames, PAS `END - 12` (trop tôt = contenu coupé)
- **Exit duration** : 6-8 frames max

### ⚠ CHROMATIC ABERRATION — INTENSITÉ ADAPTATIVE (PR-ITER5)

L'effet ChromaticAberration est spectaculaire mais dénaturer la couleur si trop fort :
- **Sur fond sombre** : max intensity 1.0 (le rouge devient rose/magenta au-dessus)
- **Sur fond clair** : max intensity 1.5 (plus tolérant car le texte sombre absorbe le shift)
- **Durée du peak** : 2-3 frames max, puis decay rapide à 0
- L'aberration doit RENFORCER l'impact, pas changer la couleur perçue du mot

### ⚠ SCENE VARIETY — ANTI-REPETITION OBLIGATOIRE (PR-ITER4)

Chaque vidéo doit avoir de la VARIÉTÉ entre ses scènes. Les scènes consécutives DOIVENT différer dans au moins 2 de ces 4 dimensions :
1. **Layout du texte** : position, alignement, style (center-stack vs left-heavy vs dashed-container vs split-two vs single-word)
2. **Direction d'animation** : bottom-up vs left-slide vs scale-in vs fade-through vs split-reveal
3. **Configuration des blobs** : diagonal vs reverse-diagonal vs single-massive vs scattered
4. **Densité** : combien de mots, éléments de décoration, effets

Le template guide le STYLE (palette, typo, blob shapes, effects stack), PAS la structure exacte de chaque scène. Chaque vidéo doit se sentir unique même si elle partage la même identité visuelle.

```
❌ Scene1: center-stack + bottom-stagger + diagonal blobs
   Scene2: center-stack + bottom-stagger + diagonal blobs (COPIE)
   Scene3: center-stack + bottom-stagger + diagonal blobs (COPIE)

✅ Scene1: center-stack + bottom-stagger + diagonal blobs
   Scene2: single-word + scale-in + massive left blob
   Scene3: split-two + left-slide + scattered blobs
```

### ⚠ REVEAL-CASCADE — positions aléatoires pour dynamisme (PR-ITER6)

Le layout `reveal-cascade` place chaque mot à une position différente sur l'écran (pas en stack vertical). Chaque mot fade-in individuellement à sa position avec un stagger de 4-5f. Cela crée une lecture non-linéaire qui force l'oeil à scanner l'écran — très efficace pour les scènes d'argumentation sur fond sombre. Rules :
- Chaque mot a son propre `{ x, y }` absolu
- Les mots MUTÉS (connectors) sont plus petits et en gris
- Les mots IMPORTANTS sont plus gros et en blanc
- Le mot ACCENT est le dernier, le plus bas, le plus grand, en rouge
- Espacement vertical : 80-150px entre chaque mot (pas régulier — organique)
- PAS d'animation de mouvement, seulement de l'opacité (fade-through)

### ⚠ GHOST TEXT — RESPECTER LE TEMPLATE (MBLOOP-ITER2)

Le Ghost text est puissant MAIS les templates peuvent le neutraliser.
Sur fond clair (#f2f2f2 ou similaire) :
- **Taille max Ghost** : 180px (pas 260px) — un ghost de 260px à 0.035 est LISIBLE
- **Opacité max** : 0.025 sur fond clair
- **Position** : 60%+ hors-écran, JAMAIS centré sur le frame
- **Alternative** : sur fond clair, préférer grilles (dot/line) plutôt qu'un ghost géant

### ⚠ SVG INSIDE CONTAINERS — TAILLE MINIMUM (MBLOOP-ITER2)

Les SVG dans un conteneur (DashedBox, card) sont invisibles si trop petites :
1. L'illustration DOIT remplir **70%+ de la surface** du conteneur
2. Contraste : paths avec strokeWidth >= 3px pour les détails
3. Si animée (scale 0→1), le delay doit être AVANT la mi-scène
4. Le conteneur au CENTRE OPTIQUE (y≈750-900 pour 1920px)

### ⚠ VERTICAL CONTENT DISTRIBUTION — REMPLIR LE FRAME (MBLOOP-ITER2)

Sur 1080×1920, le contenu ne doit PAS se concentrer dans les 40% supérieurs.

**Layout minimum par type de scène :**
- **Text-only** : texte centré y=700-900, grille/curve au-dessus ET en-dessous
- **Illustration + text** : illustration y=300-800, texte y=1100-1500
- **Dashed box** : box centrée y=500-900, texte complémentaire y=1100+
- **Jamais** 60%+ de vide en bas (sauf transition rapide)

**Vérification** : si aucun élément n'a Y > 1200, il y a un problème.

### ⚠ TEMPLATE EFFECTS OVERRIDE (MBLOOP-ITER2)

Les templates peuvent INTERDIRE certains effets. "No LightLeak, no ChromaticAberration,
no ScanLineFlash" = ces effets ne sont PAS ajoutés, même si la BIBLE les liste.

**Priorité** : Template effect override > BIBLE default effects.

Alternatives neutres :
- LightLeak coloré → rien (ou subtle opacity pulse blanc)
- ChromaticAberration globale → UNIQUEMENT sur keywords ciblés
- ScanLineFlash → rien

### ⚠ SCENE COMPOSITION VARIETY — PAS DE PATTERN RÉPÉTITIF (MBLOOP-ITER2)

Un template définit le STYLE (palette, typo, animations), pas la STRUCTURE exacte.
Si le template montre "text→text→illustration→text", c'est un EXEMPLE, pas un ordre fixe.

**Règles de variété obligatoires :**
1. **Jamais 2 scènes consécutives avec le même layout** (ex: 2 text-only d'affilée)
2. **Mixer les entrées** : si S1 entre par le haut, S2 entre par la gauche ou scale-in
3. **Alterner les positions** : si S1 a le texte en haut, S2 le met en bas ou au centre
4. **Varier les éléments décoratifs** : S1 avec curve, S2 avec dot-grid, S3 avec dashed-box
5. **Le thread element évolue** mais les AUTRES éléments changent de rôle entre scènes

### ⚠ CONTENT DENSITY — MINIMUM 4 MOTS PAR SCÈNE (MBLOOP-ITER2)

Chaque scène doit contenir assez de contenu pour ne pas paraître vide :
- **Minimum 4 mots visibles** par scène (hors watermark/ghost)
- **2-3 tailles de texte** par scène pour créer de la hiérarchie
- Si illustration présente, texte réduit à 2-3 mots mais illustration compense visuellement

### ⚠ GHOST TEXT SUR FOND CLAIR — SKIP OU MICRO (MBLOOP-ITER3)

Même à 160px / 0.02, un ghost text est LISIBLE sur fond #f2f2f2.

**Règle** : sur fond clair (luminosité > #ccc) :
- **Option 1** (recommandée) : PAS de ghost text. Les grilles dot/line suffisent.
- **Option 2** : ghost à 120px max, opacity 0.015, 70%+ hors-écran.

### ⚠ SVG HERO SCALE — VISUALLY DOMINANT (MBLOOP-ITER3)

Sur 1080px de large, un objet de 110px est minuscule (10% du frame).

**Taille minimum par type :**
- Objet simple (coins, clock, phone) : **MIN 300px** de large
- Objet complexe (person, brain, graph) : **MIN 400px** de large
- Test : si on ne peut pas reconnaître l'objet à distance d'un bras → trop petit

### ⚠ SCENE OVERLAP — PAS DE FRAME VIDE (MBLOOP-ITER3)

L'overlap de 4 frames entre scènes crée parfois un "frame vide".

**Règle** : les entrées commencent AVANT les sorties :
- Scene N exit : `END - 8`
- Scene N+1 entry : `START` (= `END - 4` de N)
- L'entrée immédiate (spring snappy, delay max 2f sur le premier élément)

### ⚠ SCATTERED SVG — CLUSTER TIGHT (MBLOOP-ITER3)

Les éléments scattered se dispersent trop — la plupart sortent du frame.

**Règle** : bounding box serré :
- Max spread X : ±150px du centre
- Max spread Y : ±200px du centre
- 80%+ des éléments VISIBLES dans le frame

### ⚠ ACCENT ILLUSTRATION — TAILLE MIN 200PX RENDU (MBLOOP-ITER4)

Les illustrations "accent" (pillow, étoiles, petits objets décoratifs) placées en
complément du texte principal sont systématiquement trop petites dans le rendu.
Un SVG de 300px viewBox mais positionné en bas de frame apparaît comme 100px.

**Règle** : toute illustration accent doit être **reconnaissable à 100%** dans le rendu :
- Taille minimum **apparente** : 200px de large dans le rendu final
- Position : ne pas isoler en coin — placer dans la zone de lecture (x: 250-830)
- Si l'accent est trop petit, il vaut mieux l'agrandir ou le supprimer

### ⚠ TEXT-ILLUSTRATION GAP — MAX 300PX (MBLOOP-ITER4)

Quand une scène a du texte en haut et une illustration en bas (ou inversement),
le GAP vide entre les deux ne doit pas dépasser 300px.

**Règle** : combler le gap avec un élément décoratif :
- Bezier curve comme séparateur
- DotGrid ou LineGrid entre les deux zones
- Ou rapprocher texte et illustration (réduire le gap à < 200px)

### ⚠ DASHED BOX BELOW TEXT — REMPLIR EN BAS (MBLOOP-ITER5)

Quand une DashedBox est le dernier élément visible en bas de frame, les 500+ pixels
sous la box sont vides. Ça crée un déséquilibre visuel.

**Règle** : toujours ajouter un élément SOUS la DashedBox quand elle est dans la moitié basse :
- Curve bezier horizontale (z1, délai 2f après la box)
- DotGrid partielle (derrière la box ou juste en dessous)
- Blob accent en bas d'écran
- Ou déplacer la box PLUS HAUT pour centrer le bloc total

### ⚠ SCENE LAYOUT VARIETY CHECK (MBLOOP-ITER5)

Avant de finaliser une vidéo, vérifier la VARIÉTÉ des layouts :

**Checklist :**
1. Lister le layout de chaque scène (ex: S1=box-center, S2=split-left, S3=full-text, S4=hero-center)
2. Aucun layout ne doit se répéter consécutivement
3. Les directions d'entrée (top/left/right/bottom/scale) doivent varier
4. Au moins 2 scènes sur 4 doivent avoir une illustration SVG
5. Au moins 1 scène doit avoir une DashedBox
6. Le thread element doit évoluer visuellement (pas juste repositionné)

### ⚠ SVG ILLUSTRATION — TAILLE MINIMUM OBLIGATOIRE (VT-ITER1)

Les illustrations vectorielles (SVG codés) pour les templates `vector` sont systématiquement
trop PETITES par rapport à la référence. Le problème : le développeur crée un SVG de 450px
dans un cadre de 1920px de haut — ça couvre 23% du viewport.

**Règle obligatoire :**
- L'illustration hero SVG principale doit couvrir **MIN 50% du viewport height** = 960px minimum
- Avec son piédestal/support : **MIN 60% du viewport height** = 1150px
- Le SVG `viewBox` doit être dimensionné pour remplir ce minimum
- Position : centré verticalement dans le cadre (center optique à ~y=45%)

**Vérification :** `height_illustration / 1920 >= 0.50` → sinon REJETÉ.

### ⚠ SVG ILLUSTRATIONS — VOLUME ET PROFONDEUR 3D (VT-ITER1)

Les SVG hand-coded sortent systématiquement PLATS quand on ne force pas du volume.
La référence Pinterest montre des illustrations avec de la PROFONDEUR isométrique.

**Checklist volume obligatoire pour tout SVG hero :**
1. **Minimum 3 layers de teintes** : ombre (30% plus sombre que fill), fill base, highlight (30% plus clair)
2. **Surfaces 3D** : les objets (chaises, bureaux, piédestaux) ont des faces
   latérales visibles, pas juste une face avant plate
3. **Gradients directionnels** : chaque surface a un gradient subtle (clair en haut-gauche,
   sombre en bas-droite) pour simuler un éclairage directionnel
4. **Edge highlights** : contours fins (1-2px) en couleur highlight du template sur les arêtes
   qui captent la lumière
5. **Piédestal/support en isométrique** : les marches, plates-formes, etc. sont en vue 3/4
   (pas de barres plates horizontales), avec des risers visibles et des ombres portées
6. **Proportions anatomiques** : les silhouettes humaines suivent la règle BIBLE existante
   (épaules 40% hauteur, torse trapézoïdal, etc.)
7. **Minimum 40-60 SVG control points** par figure complexe (pas 15-20 points qui donnent des blobs)
8. **Ombres portées** : ellipse d'ombre au sol, plus un gradient subtil sous les objets en surplomb

**Test visuel :** L'illustration doit avoir un look "flat design illustration" style Notion/Linear,
PAS un look "icône SVG simplifiée". Si on peut la confondre avec un pictogramme → REJETÉE.

### ⚠ SVG HUMAN FIGURES — BODY PART SEPARATION (VT-ITER2)

Le problème #1 des silhouettes SVG : le body est un SEUL path blob.

**Règle — chaque partie du corps est un path SÉPARÉ :**
1. **Tête** : ellipse distincte
2. **Torse** : path trapézoïdal, SÉPARÉ des bras (gap ≥15px)
3. **Bras** : 2 paths séparés, visiblement détachés du torse
4. **Jambes** : 2 paths séparés, strokeWidth ≥ 20 ou shapes distinctes
5. **Props** : paths séparés derrière/devant la figure

**Anti-pattern :** un seul `<path>` pour tout le corps = blob illisible → REJETÉ.

**Contraste silhouette/fond sombre :**
- Fill `#0d0d1a` sur bg `#0d0520` = invisible. Utiliser 2 niveaux :
  `SIL_DARK` (base) + `SIL_MID` (30% plus clair, faces éclairées, opacity 0.2)
- Edge highlights : opacity **0.4-0.6** minimum

### ⚠ FIGURE-TO-FRAME RATIO (VT-ITER2)

Le hero + support doit descendre jusqu'à 82-88% du viewport.
- Bas de l'illustration : `y ≥ 1580px` (82%)
- Haut (tête) : `y ≤ 500px` (26%)
- **Vérification :** `top_position + svg_height ≥ 1580` sinon REJETÉ

### ⚠ BACKGROUND ELEMENTS — TAILLE RELATIVE AU HERO (VT-ITER1)

Les éléments de fond (horloge, graphiques, motifs) sont souvent trop petits et trop transparents.

**Règles :**
- Background elements : **MIN 60% du viewport width** (650px minimum sur 1080)
- Opacity : **0.3-0.5** (pas 0.1-0.2 qui rend invisible)
- Position : **derrière le hero**, centré sur lui, créant un halo visuel
- L'élément doit être clairement lisible même à 50% de la taille d'affichage

### ⚠ SCENARIO → CODE POSITION FIDELITY (ITER-OH1)

**LEÇON ITÉRATION outreach-hud 1** : le scénario JSON spécifie `"position": {"y": 1420}`
mais le code place le texte à `top: 790`. Le scénario est ignoré pendant l'implémentation.

**Règle obligatoire** : les positions Y du scénario DOIVENT être respectées dans le code TSX.
- Si le scénario dit `y: 1420`, le code DOIT utiliser `top: 1420` (±50px max pour ajustements visuels)
- Le scénario utilise les zones BIBLE : HAUTE (200-700), MÉDIANE (700-1200), BASSE (1200-1800)
- Le code ne peut PAS déplacer un élément BASSE vers MÉDIANE — c'est une violation de staging

**Pattern de vérification** : après avoir codé, comparer chaque `position.y` du JSON
avec chaque `top:` du TSX. Écart > 200px = erreur.

### ⚠ SCENE OVERLAP CROSSFADE — IMPLÉMENTATION OBLIGATOIRE (ITER-OH1)

**LEÇON ITÉRATION outreach-hud 1** : malgré la règle CS-ITER1 sur le crossfade, les scènes
se chevauchent encore à 100% opacity. La règle n'est pas implémentée dans le code.

**Implémentation obligatoire** : chaque scène DOIT avoir un opacity wrapper sur les frames
d'overlap. Pattern :

```tsx
// Au DÉBUT de la scène (overlap avec scène précédente)
const enterOp = interpolate(fl, [0, 6], [0, 1], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
// À la FIN de la scène (overlap avec scène suivante)
const exitOp = interpolate(fl, [END - START - 6, END - START], [1, 0], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
// Wrapper de la scène
<AbsoluteFill style={{ opacity: enterOp * exitOp, ... }}>
```

Sans ce pattern, 2 scènes à 100% opacity = confusion visuelle totale.
Le blur d'exit SEUL ne suffit pas — il faut aussi le fade d'opacité.

### ⚠ VECTOR ELEMENT MINIMUM SIZE — ICONS/CURSORS (ITER-OH1)

**LEÇON ITÉRATION outreach-hud 1** : les cursor SVGs de 36px sont invisibles sur un frame 1080px.

**Règle** : tout élément SVG décoratif (icône, cursor, symbol) doit avoir une taille minimum :
- **Sur frame 1080px** : min 60px de large (5.5% du frame)
- Si le template spécifie un range (ex: "60-120px"), utiliser le MILIEU du range (90px), pas le bas
- Les éléments ≤ 40px sont INVISIBLES au render MP4 → REJETÉS

### ⚠ HUD/OVERLAY STROKE MINIMUM — VISIBILITÉ RENDER (ITER-OH1)

**LEÇON ITÉRATION outreach-hud 1** : les strokes SVG de 1-2px à 10% opacity sur fond noir
sont invisibles dans le render MP4. L'encodage H.264 les compresse à néant.

**Règle pour éléments HUD/overlay décoratifs** :
- **Stroke minimum** : 2px pour fond sombre, 1.5px pour fond clair
- **Opacity minimum** : 0.15 sur fond sombre (pas 0.10), 0.12 sur fond clair
- **Corner brackets** : stroke ≥ 3px, angles droits disparaissent plus vite que les courbes
- **Alternative** : doubler le stroke + glow `filter: drop-shadow(0 0 3px rgba(color, 0.3))`

### ⚠ CHROMATIC ABERRATION — MAX 1.0 INTENSITY (ITER-OH1)

**LEÇON ITÉRATION outreach-hud 1** : ChromaticAberration à intensity 1.5 crée un split
rouge/bleu de 6px qui ressemble à un bug de rendu, pas à un effet cinéma.

**Règle affinée** :
- **Range safe** : intensity 0.5-1.0 (= 2-4px de split RGB)
- **Max absolu** : 1.0 (= 4px). Au-delà, l'effet est perçu comme une erreur
- **Durée** : 3-5 frames max. Plus long = fatiguant pour l'œil
- **Pattern** : ramp up 0→0.8 sur 3f, hold 2f, ramp down 0.8→0 sur 3f
- L'ancienne règle "≥ 1.0" est RETIRÉE — c'était trop agressif

---

## Les 7 principes fondamentaux

### 1. ANTICIPATION
Avant chaque mouvement majeur, un micro-mouvement inverse prépare l'œil.
- Avant un scale-up → léger shrink (0.4 → 0.95 → 1.0)
- Avant un slide-right → léger recul à gauche (-20px → +300px → 0)
- Spring config : `{ stiffness: 300, damping: 8, mass: 0.4 }` (elastic)
- **Quand** : mot accent, icône hero, CTA final

### 2. FOLLOW-THROUGH & OVERLAPPING ACTION
Les éléments ne s'arrêtent jamais pile — ils dépassent puis reviennent.
Les éléments secondaires bougent APRÈS le principal (pas en même temps).
- Texte principal arrive → 3-4 frames plus tard → underline glisse
- Mot accent atterrit → 2 frames → particules burst
- Spring config : `{ stiffness: 180, damping: 6, mass: 0.5 }` (wobbly)
- **Quand** : TOUJOURS. Chaque élément doit avoir un délai par rapport au précédent.

### 3. STAGING (MISE EN SCÈNE)
Un seul élément doit capter l'attention à la fois. Tout le reste est secondaire.
- L'œil suit : MOUVEMENT > CONTRASTE > TAILLE
- Un seul mot en accent rouge par scène
- Le reste en subtle/white — jamais 2 éléments qui bougent en même temps
- **Quand** : toujours structurer la hiérarchie visuelle

### 4. SLOW IN / SLOW OUT (EASING)
Jamais de mouvement linéaire. Toujours accélérer ou décélérer.
- Entrées : ease-out (rapide au début, lent à la fin) → `Easing.bezier(0.16, 1, 0.3, 1)`
- Sorties : ease-in (lent au début, rapide à la fin) → `Easing.bezier(0.4, 0, 1, 1)`
- Impacts : sharp ease-out avec overshoot → `Easing.bezier(0.34, 1.56, 0.64, 1)`
- **Quand** : chaque interpolate() doit avoir un easing

### 5. ARC MOTION
Les objets naturels ne bougent jamais en ligne droite — ils suivent des arcs.
- Entrée d'icône : pas translateX seul, mais translateX + translateY en parabole
- ArcEntrance component : `curvature: 0.5` minimum
- **Quand** : entrées d'icônes, éléments décoratifs, transitions caméra

### 6. SECONDARY ACTION
Des animations subtiles qui renforcent l'action principale sans la voler.
- Particules qui flottent pendant que le texte entre
- Grid qui pulse doucement derrière
- Ghost text en arrière-plan qui dérive
- Bokeh foreground en parallax inverse
- **Quand** : chaque Z-layer (Z0, Z1, Z4) doit avoir du mouvement subtil

### 7. EXAGGERATION
En motion design, la réalité est ennuyeuse. Exagère — mais de manière contrôlée.
- Un "90%" ne slide pas — il EXPLOSE (scale: 2.2 → 1, blur: 12 → 0, spring overshoot fait le reste)
- Un screenShake n'est pas subtil — intensity 4-8, decay rapide (8-10 frames)
- Les chiffres ne fade-in pas — ils ROULENT (CounterRoll)
- **Mais** : scale max 2.5→1 (pas 4→1), translate open max 120px (pas 500px)
- Le spring overshoot non-clampé MULTIPLIE l'exagération — un scale 2.2→1 overshoot à ~2.8 naturellement
- **Quand** : mot accent, statistiques, mots-clés émotionnels

---

## Quand utiliser quelle technique

### Text Reveals — choix par ÉMOTION

| Émotion | Technique | Exemple |
|---------|-----------|---------|
| **Choc / impact** | `scale-explode` | "90%", "ERREUR", prix |
| **Mystère / révélation** | `TextScramble` | Mots-clés décodés, solutions |
| **Urgence / rapidité** | `CharStagger` from="bottom" | Hook rapide, chiffres |
| **Élégance / premium** | `SplitReveal` | Noms de marque, CTA |
| **Données / stats** | `CounterRoll` | Pourcentages, montants |
| **Narration / story** | `Typewriter` | Explications, sous-textes |
| **Puissance / force** | `slide-rotate` + motionBlur | Mots-clés d'action |
| **Progression / reveal** | `clip-reveal` | Texte qui se dévoile |

### Effects — choix par CONTEXTE

| Contexte | Effect | Pourquoi |
|----------|--------|----------|
| **Erreur / danger** | `GlitchSlice` | Instabilité visuelle |
| **Premium / produit** | `PerspectiveTilt` | Profondeur 3D |
| **Reveal dramatique** | `MaskExpand` circle | Focus progressif |
| **Chaos / destruction** | `WaveDistort` | Turbulence |
| **Entrée cinématique** | `ArcEntrance` | Trajectoire naturelle |
| **Impact physique** | `screenShake` | Sensation de poids |
| **Highlight accent** | `chromaticAberration` | Énergie visuelle |
| **Onde de choc** | `expandingRing` | Propagation d'impact |

### Transitions entre scènes — choix par FLOW

| De → Vers | Transition sortie | Transition entrée | Feeling |
|-----------|-------------------|-------------------|---------|
| Hook → Problem | `motion-blur-wipe` | `zoom-in` | Accélération |
| Problem → Solution | `zoom-punch` | `zoom-out` (de loin) | Recul majestueux |
| N'importe → Calm | `fade` | `gentle open` | Respiration |
| Calm → Impact | `cut` | `scale-explode` | Surprise |

---

## VISUAL-FIRST — La vidéo raconte par les visuels

La vidéo motion design n'est PAS un karaoké de sous-titres. Le visuel est le véhicule principal.

### Ratio visuel obligatoire par scène
- **60-70% de l'écran** = visuels (images AI OU SVG complexes, icônes, data-viz, shapes, particules)
- **30-40% de l'écran** = texte
- **Maximum 3 blocs de texte** par scène (setup + accent + support)
- **Maximum 8 mots** de texte visible à un instant T
- **Minimum 3-5 visuels hero** dans l'animation totale (images AI OU SVG selon le template)

### Le spectateur comprend par le VISUEL
| ❌ Text-first (amateur) | ✅ Visual-first (pro) |
|-------------------------|----------------------|
| Grand titre "INFINI" | Galaxie 3D (AI) ou constellation SVG hero + petit "infini" |
| Grand "90%" scale-explode seul | ProgressRing qui se remplit + visuel hero + "90%" |
| "CERVEAU" en TextScramble | Cerveau 3D (AI) ou cerveau SVG animé hero + petit texte |
| Plein de sous-titres | 1 visuel hero + 1 mot accent + effets visuels |

### Images AI vs Vectoriel — quand utiliser quoi

| Besoin | Image AI (AnimatedImage) | Vectoriel (SVG codé) |
|--------|-------------------------|---------------------|
| Objet 3D réaliste | ✅ "3D rendered brain, glossy..." | ❌ Trop complexe en SVG |
| Photo d'ambiance | ✅ "Moody photo of desk..." | ❌ Impossible en code |
| Personnage/silhouette | ✅ Illustration flat ou ❌ SVG simple | Selon la complexité |
| Icône simple (check, warning) | ❌ Overkill | ✅ SVG de `visuals.tsx` |
| Globe, mascotte, formes 3D | Possible AI | ✅ CSS gradients + SVG (crypto-narrator) |
| Graphiques data-viz | ❌ Pas animable | ✅ SVG de `visuals.tsx` |
| Formes organiques (blobs) | ❌ Pas nécessaire | ✅ SVG path (mono-blob) |
| Pattern/texture | ✅ Si complexe | ✅ Si simple (grid, dots) |

**Le template décide** : lis la section "Elements & Assets" du template `.md` pour savoir si les visuels sont des images AI (avec prompts) ou du vectoriel (avec descriptions SVG/CSS).

### ⚠ VALIDATION SCÉNARIO — Checklist avant de coder

Le scénario JSON est le CONTRAT. Si le scénario est text-only, le code sera text-only.
**Valider le scénario AVANT de créer le TSX :**

1. **Chaque scène a ≥1 visuel hero listé** dans le JSON (champ `ai_image` ou `svg_visual`)
   - Si une scène n'a que du texte → REJETÉ, ajouter un visuel
   - Le visuel doit être décrit avec placement (position, taille, z-layer)
2. **Le texte occupe max 40% de la surface** — si 3+ lignes de texte remplissent la moitié haute, le visuel doit remplir l'autre moitié
3. **Les visuels interagissent spatialement avec le texte** — texte et image ne doivent pas être dans des zones séparées, ils doivent se chevaucher, se répondre
4. **Compter les visuels totaux** : minimum 3 visuels hero pour 6s, minimum 5 pour 30s
5. **Les éléments décoratifs du template (grid, star-burst, etc.) ne comptent PAS comme visuels hero** — ce sont des accents, pas du contenu

### ⚠ EFFETS ADAPTATIFS — Intensité selon le template

Les effets BIBLE sont TOUJOURS présents mais leur INTENSITÉ s'adapte au mood du template :

| Template mood | Vignette | EdgeBlur | Grain | Bokeh |
|--------------|----------|----------|-------|-------|
| **Dark/cinematic** (glass-shatter, golden-hustle) | 0.5-0.7 | 35-45 | 0.04-0.06 | opacity 0.05 |
| **Light/editorial** (grid-burst, desk-grid) | 0.15-0.25 | 15-25 | 0.03-0.04 | opacity 0.02 |
| **Neon/vibrant** (crypto-narrator) | 0.4-0.6 | 30-40 | 0.04 | opacity 0.04 |
| **Minimal/clean** (mono-blob) | 0.1-0.2 | 10-20 | 0.02-0.03 | opacity 0.02 |

**Règle** : sur un fond blanc/clair, une Vignette à 0.5+ et un EdgeBlur à 35+ créent un rendu sale et sombre qui contredit le design. Réduire drastiquement.

### Safe zone — texte jamais au bord
```
┌──────────────────────────┐
│ 80px ┌────────────┐ 80px │
│      │            │      │
│120px │  SAFE ZONE │      │
│      │            │      │
│      └────────────┘      │
│               120px      │
└──────────────────────────┘
```
Tout texte : `left ≥ 80`, `right ≥ 80`, `top ≥ 120`, `bottom ≥ 120`.

---

## ⚠ BUG CRITIQUE : AnimatedImage utilise le FRAME GLOBAL

`AnimatedImage` (dans `visuals.tsx`) utilise `useCurrentFrame()` qui retourne le **frame global**
de la composition, PAS le frame relatif à la scène. C'est aussi le cas pour tous les Icon
components de `visuals.tsx` (`IconWarning`, `IconCheck`, etc.) qui utilisent `useExit()`.

### Conséquence

Si Scene 2 commence au frame 76, et tu passes `delay={3}` à `AnimatedImage`, l'image
commence son animation au frame **global 3** — soit 73 frames AVANT que Scene 2 ne commence !
Quand Scene 2 s'affiche, l'animation d'entrée est déjà terminée, et si `exitFrame={70}`,
l'image est déjà EN EXIT (invisible).

### Règle obligatoire

Pour `AnimatedImage`, `IconWarning`, `IconCheck`, et tout composant de `visuals.tsx` :
- `delay` = **START + N** (frame global de début de l'animation)
- `exitFrame` = **END - N** (frame global de début de l'exit)

```tsx
// Scene 2: START=76, END=156
// ❌ FAUX — l'image est invisible (delay et exit déjà passés au frame global)
<AnimatedImage delay={3} exitFrame={70} ... />

// ✅ CORRECT — l'image s'anime au bon moment
<AnimatedImage delay={START + 3} exitFrame={END - 10} ... />
//                    = 79              = 146
```

**ATTENTION** : les springs manuels avec `sp(fl, delay, fps, config)` utilisent `fl` (frame
local = `frame - START`), donc leur delay est bien local. C'est uniquement les composants
de `visuals.tsx` qui ont ce piège car ils appellent `useCurrentFrame()` en interne.

---

## Cadence et rythme

### Structure d'une scène de 36 frames (1.5s @ 24fps)

```
Frame 0-3   : Camera open (blur → sharp, zoom/translate)
Frame 2-4   : Z0/Z1 décor commence (grid, ghost, glow)
Frame 3-6   : Image AI hero commence (entrée visuelle)
Frame 6-10  : Premier texte (petit, subtle, setup)
Frame 10-18 : MOT ACCENT (gros, impact, shake) — SEUL
Frame 18-20 : Secondary actions (underline, particles, ring)
Frame 22-26 : Texte complémentaire (moyen)
Frame 28-36 : Camera exit (blur, translate, scale)
```

### Règles de timing
- **2-4 frames** entre chaque élément de texte (overlapping action)
- **Jamais** 2 textes qui arrivent en même temps
- Le mot accent arrive **seul** — rien d'autre ne bouge pendant 4-6 frames
- Le shake/impact dure **8-12 frames** de decay
- Les particules burst **2 frames APRÈS** l'impact (follow-through)

---

## Camera — principes

### Chaque scène = une personnalité de caméra

| Type de scène | Camera enter | During | Camera exit |
|---------------|-------------|--------|-------------|
| **Hook (dark)** | Zoom-out reveal (1.6→1) + blur | Micro-wander + breathe | Wipe rapide (direction variée) |
| **Problem (light)** | Swing-in latéral (-500→0) | Wander + léger zoom-in | Punch-out (scale + accel) |
| **Solution (dark)** | Drop-in vertical (top→center) | Slow zoom-in majestueux | Fade doux |

### Wander organique (TOUJOURS)
```
noise2D("seed", frame * 0.012, 0) * 10  // X: ±10px
noise2D("seed", frame * 0.01, 0.5) * 7  // Y: ±7px
noise2D("seed", frame * 0.008, 0.2) * 0.35  // Rotation: ±0.35°
1 + Math.sin(frame * 0.05) * 0.003  // Zoom: ±0.3%
```

### ⚠ Camera open translate — LIMITES CRITIQUES

Le translate d'ouverture de caméra doit être **petit** (40-120px max). Un translate
trop grand (>150px) pousse tout le contenu hors du viewport car les Z-layers sans
parallax (Z3 = texte) reçoivent le plein offset de la caméra.

```
❌ openX = interpolate(openP, [0, 1], [500, 0])   // Texte sort de l'écran !
❌ openX = interpolate(openP, [0, 1], [-300, 0])   // Tout décalé
✅ openX = interpolate(openP, [0, 1], [80, 0])     // Subtil et safe
✅ openX = interpolate(openP, [0, 1], [-60, 0])    // Léger
✅ openScale = interpolate(openP, [0, 1], [1.15, 1]) // Le zoom fait le gros du travail
```

**Règle** : le ZOOM (openScale 1.08-1.2) donne 80% de l'impact d'entrée, le translate
(40-120px) donne 20%. Ne jamais compter uniquement sur un gros translate.

### ⚠ Accent scale — LIMITES CRITIQUES

Le scale-explode du mot accent doit être **max 2.5→1** (pas 4→1). Avec un spring non-clampé,
un scale de 4 overshoot jusqu'à 5-6x pendant la résolution, ce qui pousse le texte
complètement hors écran, surtout si le texte n'est pas centré.

```
❌ acScale = interpolate(acP, [0, 1], [4, 1])    // Overshoot → texte à 6x, hors écran
✅ acScale = interpolate(acP, [0, 1], [2.2, 1])  // Impact fort + reste visible
✅ acScale = interpolate(acP, [0, 1], [1.8, 1])  // Subtil mais efficace
```

**Le transformOrigin doit TOUJOURS être `"center center"`** — jamais `"left center"` ou
`"right center"` sinon le scale pousse le texte encore plus loin du bord.

### Centrage vertical du contenu

Le contenu d'une scène (hero visuel + texte) doit être centré verticalement dans le
cadre 1080×1920. Le centre optique est à ~45% de la hauteur (y=864).

### ⚠ transformOrigin — ABSOLUTE RULE

```
✅ transformOrigin: "center center"     — TOUJOURS pour le texte accent
❌ transformOrigin: "left center"       — INTERDIT, scale pousse texte hors écran à gauche  
❌ transformOrigin: "right center"      — INTERDIT
❌ transformOrigin: "0% 50%"            — INTERDIT
```

Si le texte est aligné à gauche (textAlign: "left"), utilise QUAND MÊME `"center center"`.
Le texte sera légèrement décalé pendant l'animation mais ne sortira JAMAIS de l'écran.

### ⚠ Remplissage vertical — pas de bottom 30% vide

Le contenu doit couvrir Y=120 à Y=1700 minimum. Si le hero est en haut (y=200-800)
et le texte en bas (y=1300-1500), il faut des éléments décoratifs entre les deux :
- Body filler text (serif 10px, decorative)
- Ligne décorative horizontale
- Icône secondaire
- Shape animée

```
MAUVAIS (bottom 30% vide) :
  Hero y=200-800
  Texte y=1000-1200
  rien y=1200-1920 ← 37% de la frame perdu !

BON (remplissage complet) :
  Hero y=200-800
  Éléments secondaires y=850-1050
  Texte y=1100-1400
  Body filler y=1450-1600
  Éléments décoratifs y=1600-1800
```

### ⚠ Positionnement des éléments — centré horizontalement par défaut

Les éléments qui ne sont pas explicitement dans un layout asymétrique doivent être
centrés horizontalement. Le centre est x=540.

```
✅ left: 540 - width/2       — centré
✅ left: 80, right: 80       — marges symétriques
❌ left: 0                   — collé au bord
❌ left: 140                 — trop à gauche pour un élément large (800px card à x=140 = overflow droit)
```

Pour un élément de largeur W centré : `left = 540 - W/2`.
Pour un élément de largeur W avec marge gauche : `left = max(80, 540 - W/2)`.

### ⚠⚠⚠ DISTRIBUTION VERTICALE — La règle #1 la plus violée

Le cadre fait 1920px de haut. Il y a 3 BANDES qui DOIVENT être remplies :

| Bande | Y range | Contenu |
|-------|---------|---------|
| **HAUTE** | 120–700 | Visuel hero principal (cerveau, silhouette haut du corps, image AI) |
| **MÉDIANE** | 700–1200 | Visuel secondaire OU extension du hero (jambes, graphique, cartes data) |
| **BASSE** | 1200–1800 | Texte lower-third (setup + accent + support) + éléments décoratifs |

**⚠ Si la bande MÉDIANE (700-1200) est vide, la scène est RATÉE.**

Techniques pour remplir la bande médiane :
- Silhouettes : la silhouette doit aller de y=200 à y=1300 (1100px = 57% du cadre)
- Images AI : placer le hero plus bas (y=300-900 pas y=200-600)
- Bar charts / graphs : étendre jusqu'à y=1000
- Data cards : les empiler à partir de y=700
- Éléments décoratifs : lignes, particules, shapes dans la bande médiane
- Extension du hero : si le hero est en haut, ajouter un reflet, une ombre portée, ou un glow qui descend dans la bande médiane

**FORMULE DE VÉRIFICATION :** Pour chaque scène, lister les Y de tous les éléments.
Si aucun élément ne touche y=700-1200 → la scène est REJETÉE.

### ⚠ Accent text — position par DÉFAUT lower-third, SAUF override template

Par DÉFAUT, le texte d'accent est dans le tiers inférieur (y ≥ 1300) :
- Setup text : `top: 1300`
- Accent word : `top: 1350-1420`
- Support text : `top: 1560-1620`

**⚠ EXCEPTION — Template text position override :**
Certains templates définissent explicitement une position de texte différente (ex: `velvet-throne`
met le texte en TOP-QUARTER à y≈250-400). Quand le template `.md` a une section **Typography**
avec un champ `position` explicite (ex: "top quarter, left-aligned"), cette position PRIME
sur le défaut lower-third de la BIBLE.

**Règle de décision :**
1. Le template `.md` a un `position` explicite dans Typography → **utiliser la position du template**
2. Le template n'a pas de `position` → **utiliser lower-third par défaut**
3. En cas de doute → **vérifier la vidéo Pinterest de référence**

JAMAIS de texte accent au milieu (y=800-900) — ça laisse le bottom 60% vide (sauf si
l'illustration est dans le tiers supérieur et le texte est intentionnellement au centre).

### ⚠ Silhouettes sur fond sombre — CONTRASTE MINIMUM

Les silhouettes SVG sur fond sombre (crypto-narrator, dark templates) sont souvent
INVISIBLES car le fill (#1a2a45) est trop proche du background (#0a0e1a).

Règles pour les silhouettes sur fond sombre :
1. **Fill** : utiliser une couleur 30-40% plus claire que le bg → `#1a2a50` minimum sur `#0a0e1a`
2. **Edge glow** : OBLIGATOIRE, stroke 2px + double drop-shadow (BIBLE existante)
3. **Opacity minimum** : 0.9 sur le body fill, jamais 0.6-0.7
4. **Taille** : la silhouette doit occuper au minimum 35-45% de la hauteur du frame
5. **Eyes/details** : sur fond sombre, les yeux/détails lumineux sont ESSENTIELS pour
   distinguer la silhouette du fond. Brightness ≥ 0.7.

### ⚠ Camera open blur — MAX 6px au frame 0

**LEÇON ITÉRATION CN1** : Un `openBlur` de 10px rend le frame 0 entièrement noir/illisible.
Le spectateur ne voit rien pendant la première demi-seconde. C'est 0.5s de perdue sur une
vidéo de 6s = 8% du contenu invisible.

Règle :
- **Blur max au frame 0** : 6px (pas 8, pas 10, pas 12)
- **Blur duration** : la résolution du blur doit prendre max 6-8 frames (0.25-0.33s)
- Le content DOIT être reconnaissable dès le frame 2-3, même flou
- Si le blur est trop fort, les éléments principaux (silhouette, globe) ne se voient pas
  à travers le flou → le spectateur swipe

```
❌ openBlur = interpolate(openP, [0, 1], [10, 0])  // Frame 0 = écran noir
❌ openBlur = interpolate(openP, [0, 1], [12, 0])  // Pire
✅ openBlur = interpolate(openP, [0, 1], [6, 0])   // Content visible dès frame 1
✅ openBlur = interpolate(openP, [0, 1], [4, 0])   // Subtil, pro
```

### ⚠ Vectoriel hero — TAILLE PROPORTIONNELLE À LA RÉFÉRENCE

**LEÇON ITÉRATION CN1** : Les visuels vectoriels (silhouette, globe, mascot) sont
systématiquement TROP PETITS par rapport à la référence Pinterest.

La référence montre que les éléments vectoriels hero doivent **dominer le frame** :

| Élément | Taille minimum | % du frame |
|---------|---------------|------------|
| Silhouette (opener) | height ≥ 900px, width ≥ 500px | ≥ 47% de la hauteur |
| Globe (opener) | diameter ≥ 600px | ≥ 55% de la largeur |
| Mascot (character scene) | head ≥ 150px, total ≥ 300px | Centré, proéminent |
| Coin stacks | height ≥ 200px chacun | Clairement lisibles |

**Quand la référence montre un élément qui occupe 50% du frame, coder un élément
qui occupe 25% est TOUJOURS faux.** Mesurer la proportion dans la ref, la reproduire.

### ⚠ Statement scene — JAMAIS de texte seul sur fond vide

**LEÇON ITÉRATION CN1** : Les scènes "bold statement" (texte plein écran) ne doivent
JAMAIS être du texte sur un fond noir/vide. Même sans visuel hero, il faut :

1. **Glow atmosphérique** : un gradient radial 400-600px derrière le texte (opacity 0.08-0.15)
2. **Light rain/streaks** : toujours actif en background
3. **Ghost text** : mot en arrière-plan (300px, opacity 0.03-0.05)
4. **Thread element** : le fil rouge de l'animation doit être visible même en statement
5. **Dots/Bokeh** : particules flottantes pour la profondeur

Un statement scene avec SEULEMENT du texte = une diapositive PowerPoint = REJETÉ.

### ⚠ Emphasis text — RATIO DE CONTRASTE TYPOGRAPHIQUE

**LEÇON ITÉRATION CN1** : Le ratio de taille entre texte emphasis et texte normal est
trop faible (52px vs 40px = 1.3x). Dans la référence Pinterest, c'est ~1.5-1.8x.

Règles :
- **Emphasis font-size** : ≥ 1.5x la taille du texte normal (ex: 60px si normal=40px)
- **Emphasis font-weight** : 700-900 vs 300 pour le normal (jamais 700 vs 400)
- **Emphasis color** : blanc pur (#fff) vs muted (#8899aa) — JAMAIS les deux en blanc
- Le texte muted doit RESTER muted plus longtemps (transition gray→white sur 1s, pas 0.3s)

### ⚠ Hero element delay — VISIBLE DÈS FRAME 2-3

**LEÇON CN2** : Même avec blur=6px, si le hero a delay=3-6f, frame 0-5 est noir.
Règle : hero delay=1, texte delay=3-4. Le hero doit être visible (flou mais là) dès frame 2.

### ⚠ Card + Counter — ZONES VERTICALES EXCLUSIVES

**LEÇON CN2** : CounterRoll à y=260 et WordByWord à y=140 se chevauchent.
Règle : word-by-word y=130-250, counter y=280-380 (gap ≥30px), card y=420+.

### ⚠ Scene variety — VARIER L'ENCHAÎNEMENT

**LEÇON CN2** : Le pattern opener→card→statement se répète entre itérations.
Chaque nouvelle animation d'un même template doit changer ≥2 scene types sur 3.

### ⚠ Counter/Number formatting

Les grands nombres doivent TOUJOURS être formatés avec des séparateurs :
- `$1,000,000` pas `$1000000`
- `90%` pas `90 %`
- `$12.5B` pas `$12500000000`
Utiliser `toLocaleString()` dans le CounterRoll ou formater manuellement.

### ⚠ Card components — taille et position

Les cards (chart, news, data) doivent :
- Occuper 75-90% de la largeur du frame (810-970px sur 1080)
- Être centrés horizontalement
- Avoir un reflection en dessous (scaleY(-1), opacity 0.15-0.25, mask gradient)
- Être positionnées avec le centre vertical de la carte au centre optique (~45% height)
- Ne JAMAIS laisser plus de 400px de vide en dessous de la carte

### ⚠ Scene 1 hero — LUMINANCE ÉLEVÉE obligatoire

**LEÇON CN3** : Même avec blur=6px et hero delay=1, si le hero Scene 1 est un
élément SOMBRE (mascot #050a15 sur fond #0a0e1a), frame 0-3 reste illisible.
Le spectateur ne distingue rien. La référence Pinterest ouvre sur un globe bleu
lumineux (#40b0ff) immédiatement reconnaissable même flou.

Règle pour Scene 1 :
- Le hero DOIT avoir un **contraste de luminance élevé** avec le bg
- Templates sombres : hero avec glow/luminescence (globe, neon, etc.) en Scene 1
- Templates clairs : hero avec couleur saturée contrastante
- **Mauvais** : mascot sombre sur fond sombre en Scene 1
- **Bon** : globe lumineux, silhouette+glow, élément bright en Scene 1
- Un hero sombre peut être en Scene 2+ mais JAMAIS en Scene 1

### ⚠ Black breath — DURÉE ADAPTÉE À LA VIDÉO

**LEÇON CN3** : Un black breath de 24f (1s) dans une vidéo de 6s = 17% du contenu
invisible. C'est acceptable dans une vidéo de 30s (3%) mais pas en short-form.

Règle :
- Vidéo ≤ 8s : black breath = 8-12f max (0.33-0.5s)
- Vidéo 8-15s : black breath = 12-18f (0.5-0.75s)
- Vidéo 15-30s : black breath = 18-24f (0.75-1s)
- Le black breath ne doit JAMAIS dépasser 10% de la durée totale

### ⚠ Card/data-viz scenes — LOWER FRAME FILLER OBLIGATOIRE

**LEÇON CN4** : Un chart-card à y=420 avec hauteur 440px laisse le bottom 1000px du
frame complètement vide (noir). Le spectateur voit un "trou" sous la carte.

Règle pour les scènes card/data-viz :
- La carte occupe y=350-850 environ → la zone y=900-1700 DOIT avoir du contenu
- **Minimum requis** : card reflection (scaleY(-1), opacity 0.2) + au moins UN de :
  - Light rain/streaks en background
  - Floating bokeh particles (4-8 dots, opacity 0.05-0.12)
  - Subtle radial glow sous la carte (500px, opacity 0.08)
  - Secondary info label ou pill tag
- Le scénario JSON DOIT spécifier `lowerFill: true` sur chaque scene card/data-viz
- Le TSX DOIT coder ces éléments de remplissage, pas seulement la carte

### ⚠ SVG silhouette — MINIMUM DE DÉTAIL STRUCTUREL

**LEÇON CN4** : Les silhouettes SVG générées sont des blobs lisses sans structure.
La référence Pinterest montre des silhouettes avec épaules définies, col en V,
tête proportionnée (pas un ovale parfait).

Minimum pour une silhouette SVG :
- **Épaules** : angle net à ~45° depuis le cou (pas arrondi progressif)
- **Col/vêtement** : au moins une indication de col (V-neck ou straight collar)
- **Tête** : slightly wider at temples, narrower at jaw (pas un cercle parfait)
- **Proportions** : tête = 15-18% de la hauteur totale, épaules = 45-55% de la largeur
- **Points de contrôle** : minimum 20 points dans le path SVG pour des formes organiques
- Un path avec < 15 points produit une silhouette "bonhomme bâton" = REJETÉ

### ⚠ Data-viz element entrance — VISIBLE DÈS FRAME 2-3 DE LA SCÈNE

**LEÇON CN5** : Les barres de comparaison avec un spring `heavy` (stiffness:60)
sont invisibles pendant les 15-20 premiers frames de la scène. Le spectateur voit
un frame quasi-vide, identique au problème "hero invisible" des itérations précédentes.

Règle pour les éléments data-viz (bars, charts, counters) :
- Le spring d'entrée DOIT être `snappy` ou `elastic` (stiffness ≥ 150) pour les
  éléments principaux de la scène — PAS `heavy`
- L'élément doit être visible à ≥ 30% de sa taille finale dès frame 3 de la scène
- Si un spring lent est souhaité pour l'overshoot, utiliser une hauteur initiale non-nulle
  (ex: `startHeight: 50px`) plutôt que partir de 0
- Alternative : stagger delay mais avec un spring rapide — bar1 à frame 0 (fast), bar2 à frame 4 (fast)
- Le pattern `heavy spring from 0` est INTERDIT sur le premier élément visible d'une scène

### ⚠ Word-reveal startFrame — MAX 2 frames dans chaque scène

**LEÇON CN6** : Avec `startFrame=3`, le texte word-by-word est invisible pendant les
premiers frames de la scène. Le premier mot visible à frame 7 (3 + 4 stagger) = trop tard.

Règle :
- `startFrame` du word-reveal = **0, 1, ou 2 max** dans chaque scène
- Le premier mot doit être visible (opacity > 0.5) dès frame 3-4 de la scène

### ⚠ Statement text — CENTRE OPTIQUE à 45%

**LEÇON CN6** : Le texte statement positionné à y=720 (37.5%) laisse trop de vide
en haut ET en bas. Le centre optique est à ~45% = y≈864.

Règle :
- Texte statement principal : **y = 800-900** (centre optique)
- Ghost text behind : y = statement_y - 80 à -120
- Le texte statement ne doit JAMAIS être dans le premier tiers (y < 640)

### ⚠ SVG curve/line strokes — ÉPAISSEUR MINIMUM POUR LISIBILITÉ

**LEÇON CN7** : Les courbes SVG dans les chart-cards (exponential, crash) avec
`strokeWidth: 2.5` sont trop fines sur fond bleu gradient. Sur mobile, la courbe
est quasi-invisible.

Règle :
- **strokeWidth minimum** : 3px pour les courbes principales dans les cards
- Ajouter un glow derrière la courbe : `filter: drop-shadow(0 0 4px color)`
- La zone sous la courbe (fill gradient) doit avoir `opacity ≥ 0.3` pour être lisible
- Les courbes de CRASH (descendantes) utilisent RED (#e04040), les courbes de
  GROWTH (montantes) utilisent WHITE ou GOLD
### ⚠ Color flash doit PERSISTER après impact

Le pattern `cFlash < 1 ? colorA : colorB` est FAUX si colorA est le default et colorB est le highlight.
Après le flash, la couleur doit RESTER sur le highlight (neon/accent).
Pattern correct : `fl >= flashFrame ? NEON : TX` (une fois allumé, reste allumé).

### ⚠ Headline text — safe zone renforcée

Le texte headline (72px+) est GRAND et dépasse facilement le cadre quand la caméra
se déplace de -50px. Solution : `left: 100` minimum pour les headlines (pas 80).

### ⚠ Headline text — TAILLE D'IMPACT

Le titre principal de chaque scène doit être VISUELLEMENT DOMINANT. Dans un format
1080×1920, les headlines doivent être :
- **Hook headline** : 90-130px minimum, occupant 25-35% de la largeur du frame
- **Accent word** : 72-100px
- **Secondary text** : 36-52px

Un headline de 42-52px dans un cadre 1920px de haut est INVISIBLE. C'est une légende,
pas un titre. Le spectateur doit pouvoir lire le titre EN SCROLLANT sur son téléphone
à toute vitesse.

**Règle** : si le texte le plus gros de la scène fait moins de 72px → la scène
n'a pas de hiérarchie visuelle → REJETÉE.

### ⚠ Texte repeated-word pattern (editorial)

Dans les templates éditoriaux, un mot-clé peut être répété 2-3 fois à différentes
positions et scales pour créer un pattern de texture typographique :
- Exemple : "Look" écrit 3 fois — une fois gros au centre, une fois petit à gauche,
  une fois moyen à droite, chacun avec un angle légèrement différent
- Ce pattern renforce le mot-clé visuellement sans nécessiter d'illustration
- Chaque instance a un delay de 2-3 frames pour un stagger visuel

### ⚠ Shatter/Explosion fragments — TAILLE et DISPERSION

Les fragments d'une explosion doivent :
- **Taille** : 15-50px chacun (PAS 8-25px). Les plus gros fragments = 50px, les plus petits = 12px
- **Dispersion** : `speed: 400-1200px` (PAS 200-600). Les fragments doivent SORTIR du frame
- **Persistance** : ≥ 30 frames (BIBLE existante) mais les fragments les plus rapides
  disparaissent en 20f, les plus lents en 40f → effet de traînée
- **Gravity** : 300-500 (PAS 200). Les fragments doivent TOMBER visiblement
- **Count** : 40-60 fragments. En dessous de 40 = explosion maigre

### ⚠ Green/Accent shapes — TEXT ON SHAPE

Quand un template utilise des formes colorées (green band, triangle, diagonal beam),
le texte accent doit être POSITIONNÉ SUR la forme, pas en dessous :
- Le texte clé est écrit SUR la forme colorée, avec les coordonnées Y qui tombent DANS la forme
- Le texte sur la forme est en blanc ou en la couleur highlight du template
- Cela crée une intégration texte-forme qui est la marque du style éditorial

**Calcul de position** : si la forme commence à `top: 780` et fait `height: 200`,
le texte doit être à `top: 820-880` (centré verticalement DANS la forme).
PAS à `top: 1000` (en dessous de la forme).

### ⚠ Template qui requiert des photos/illustrations — ne pas ignorer

Quand un template est typé `ai-image` ou `mixed` et que le scénario demande des visuels :
1. Si le pipeline d'images AI est disponible → GÉNÉRER les images (AnimatedImage)
2. Si le pipeline n'est PAS disponible → créer un PLACEHOLDER visuel (grande forme
   SVG complexe, gradient, pattern) qui occupe la zone prévue pour l'image
3. NE JAMAIS laisser la zone visuelle VIDE. Un cadre 1920px avec seulement du texte
   et des formes géométriques simples quand le template demande des photos = REJETÉ

Le placeholder doit être visuellement dense : combinaison de formes, gradients,
patterns de points, lignes — pour occuper l'espace en attendant la vraie image.

### ⚠ Image hero minimum si pas d'autre visuel majeur

Si une scène n'a PAS de silhouette 1200px, PAS de globe 480px, PAS de blob 700px,
alors l'image AI hero DOIT être ≥ 500px de côté. Une image 300-400px dans un
cadre 1920px est TROP PETITE pour porter une scène seule.

### ⚠ Effets de transition : durée de persistence

Les shatter/explosion/dispersion doivent persister ≥ 30 frames (pas 20).
Si les fragments disparaissent en 20 frames (0.8s) c'est trop rapide — le spectateur
n'a pas le temps de voir l'effet. Diviser le shP par 30, pas par 20.

```
❌ Image top: 200, text top: 400  // Tout en haut, 60% du bas vide
✅ Image top: 460-560              // Juste au-dessus du centre optique
✅ Text top:  900-1100             // Juste en-dessous du centre
```

**Règle** : le bloc hero+texte combiné doit être centré autour de y=750-1000. Le haut
(0-400) et le bas (1400-1920) sont pour les éléments décoratifs (Ghost, Zigzag, Bokeh).

### ⚠ Taille des visuels — PROPORTIONNEL à la référence, pas arbitraire

Quand le template dit "silhouette fills 60-80% of frame height", c'est `1150-1540px`.
Quand il dit "cards 270×270px", c'est 270×270px. **Lis la référence, respecte les tailles.**

```
Erreur critique fréquente : créer un SVG 300-500px dans un cadre 1920px → MINUSCULE
  
Minimums :
  Personnage plein pied : height ≥ 1920 × 0.55 = 1056px
  Card / shape centré   : width  ≥ 1080 × 0.55 = 594px
  Numbered cards        : 180-270px chacune (PAS 100px)
  DataCard              : width  ≥ 1080 × 0.7  = 756px
  Globe / circle hero   : diameter ≥ 400px
  Photo hero plein cadre: couvre 40-80% de la frame
```

### ⚠ Éléments signature du template — JAMAIS les ignorer

Chaque template a des patterns visuels qui le rendent reconnaissable. Si l'analyse de
référence les mentionne, ils DOIVENT être présents :

1. **Editorial body filler** (glass-shatter, halftone-editorial) : 2-3 blocs de texte
   serif 9-10px, couleur subtle, `lineHeight 1.4`, visuellement ESSENTIELS pour le look
   magazine même s'ils sont illisibles.
2. **Mirror reflection** (crypto-narrator, desk-grid) : `scaleY(-1)`, opacity 0.2-0.3,
   mask gradient to transparent. Sous les cards/éléments hero.
3. **Drop-cap first letter** (glass-shatter) : première lettre d'un mot-clé en couleur
   différente du reste. Implémenter avec `<span>` séparé.
4. **Neon rim-light double shadow** (golden-hustle, outreach-hud) :
   `filter: drop-shadow(0 0 12px color) drop-shadow(0 0 24px color30)`.
   Un SEUL drop-shadow est fade — toujours DEUX.
5. **Card glow pulse** (golden-hustle, crypto) : `boxShadow` qui pulse via sine.
6. **Registration marks** (glass-shatter) : petits cercles de 5px aux coins + traits
   verticaux fins. Donnent le look "imprimerie/éditorial".
7. **Light streaks / rain** (crypto-narrator) : fines lignes blanches descendantes,
   opacity 0.06-0.15, donnent profondeur au fond sombre.

---

## Transitions entre scènes — OVERLAP obligatoire

Les scènes ne font JAMAIS de coupe sèche. Elles se chevauchent toujours :

```
Scene1: frame 0 ────────── 36
Scene2:              frame 32 ────────── 68
                     ↑ overlap 4 frames
```

- L'exit de Scene1 (accelerate blur + translate) s'anime pendant frames 28-36
- L'open de Scene2 (spring zoom-in) commence à frame 32
- Le résultat : transition fluide, pas de "cut" visible
- Minimum 4 frames d'overlap, idéal 6

### Pattern dans le code
```tsx
// Scene1
const START = 0; const END = 36;
// Scene2
const START = 32; const END = 68; // commence 4 frames AVANT la fin de Scene1
```

---

## spring() — overshoot et clamping

### Règle : laisse l'overshoot libre sur les transforms
```tsx
// ✅ Scale avec rebond naturel (spring dépasse 1.0 puis revient)
const s = interpolate(p, [0, 1], [0.3, 1]); // PAS de clamp → bounce visible

// ❌ Bounce tué par le clamp
const s = interpolate(p, [0, 1], [0.3, 1], { extrapolateRight: "clamp" });
```

### Quand clamp, quand ne pas clamp

| Propriété | Clamp ? | Pourquoi |
|-----------|---------|----------|
| **opacity** | ✅ Oui | Valeurs > 1 invalides en CSS |
| **draw-on** (strokeDashoffset) | ✅ Oui | > 1 redessinerait en arrière |
| **blur** | ✅ Oui | Valeurs négatives invalides |
| **scale** | ❌ Non | L'overshoot crée le rebond |
| **translateX/Y** | ❌ Non | L'overshoot crée le dépassement |
| **rotation** | ❌ Non | L'overshoot crée le balancement |

### Spring configs et leur overshoot

| Config | Overshoot | Usage |
|--------|-----------|-------|
| `stiffness: 200, damping: 20` | Très faible (~1.02) | Entrées subtiles |
| `stiffness: 300, damping: 10` | Fort (~1.15) | Impact / accent |
| `stiffness: 180, damping: 6` | Très fort (~1.3) | Wobbly / fun |
| `stiffness: 60, damping: 14` | Modéré (~1.08) | Heavy / dramatique |

---

## Z-layers — pourquoi 5 couches

La profondeur vient du PARALLAX. Sans parallax = flat = amateur.

```
Z0 (deep bg)    : Ghost text 500px, glow radial     | Bouge 0.15x camera | blur(4px)
Z1 (grid/deco)  : Grid lines, arcs SVG, lignes      | Bouge 0.3x camera  | blur(1px)
Z2 (mid)        : Icônes, particles, shapes SVG      | Bouge 0.55x camera | sharp
Z3 (text)       : TOUT le texte principal             | Ancré (0x)         | sharp
Z4 (foreground) : Bokeh circles, light particles      | Bouge -0.3x camera | blur(3px)
```

Le texte (Z3) est FIXE. C'est le monde qui bouge autour, pas le texte.
Le foreground (Z4) bouge en INVERSE — ça crée l'illusion de profondeur.

---

## Cohérence + Créativité — Le système de direction artistique

### Le template guide, il ne dicte pas

Un design template (`.md` dans `src/designs/`) définit :
- ✅ La **palette** de couleurs
- ✅ La **typographie** (fonts, poids, tailles)
- ✅ Le **style visuel** des éléments ("glossy 3D", "flat vector neon-edge", "grayscale editorial photo")
- ✅ Les **effets post-process** et leur intensité
- ✅ Les **patterns de composition** (band + photo + text, diagonal beam + objet, circle badge, etc.)
- ✅ Les **types de transitions** (blob wipe, hard cut + scanline, shatter)
- ✅ Les **techniques d'animation** par type d'élément (entrée de texte, entrée d'image, idle)
- ❌ PAS les **sujets concrets** des éléments (le sablier, la perceuse, le mégaphone sont des exemples du SCÉNARIO de la vidéo de référence, pas du template)
- ❌ PAS les **textes** (c'est le scénario qui décide "STOP WASTING" vs "ARE YOU STRUGGLING")
- ❌ PAS les **prompts AI mot-à-mot** (le template donne le STYLE du prompt, le scénario donne le SUJET)

### ⚠⚠⚠ SÉPARATION TEMPLATE vs SCÉNARIO — RÈGLE CRITIQUE

Le template est un **guide de style**, pas un **layout figé à remplir**.

| Vient du TEMPLATE | Vient du SCÉNARIO |
|---|---|
| "Flat-vector neon-edge silhouette style" | "Businessman en pose de thinker" |
| "Green band + photo grayscale layout" | "Photo de mégaphone halftone" |
| "Dark blue + luminous globe ambiance" | "Globe montrant l'Europe, avec silhouette mystérieuse" |
| "Gold neon glow on outlines, double drop-shadow" | "Sablier avec sable doré" |
| "Blob organic transition between sections" | "Label '1st Mistake' pendant le blob" |
| "Cards 270×270 with neon border" | "5 cartes numérotées pour listicle" |

**Quand le workflow lit un template** : il extrait le STYLE (palette, typo, type de formes, effets).
**Quand le workflow crée un scénario** : il invente le CONTENU (sujet, objets, texte, métaphores).
**L'animation combine les deux** : le style du template + le contenu du scénario.

Un template qui dit "megaphone pointing left" est FAUX — c'est un détail du scénario
de la vidéo de référence qui a servi à créer le template. Le template devrait dire
"halftone-style object illustration, black and white, high contrast, vintage print texture".

### Quand tu fais PLUSIEURS animations pour la même vidéo / série

Exemple : 3 parties d'une même vidéo sur "l'investissement immobilier"

#### CE QUI RESTE IDENTIQUE (cohérence visuelle)
| Élément | Pourquoi |
|---------|----------|
| Palette de couleurs | Unité de marque, on reconnaît la série |
| Fonts + poids typo | Cohérence typographique |
| Style d'image AI | Toutes "glossy 3D" OU toutes "flat vector" — jamais un mix |
| Grain + Vignette | Même traitement photo global |
| Format 1080×1920 @ 24fps | Technique |

#### CE QUI DOIT ÊTRE UNIQUE À CHAQUE ANIMATION (créativité)
| Élément | Comment varier | Exemple |
|---------|---------------|---------|
| **Layout / composition** | Chaque scène a un layout différent | centré-hero → split-diagonal → data-grid |
| **Camera enter** | Jamais la même entrée de caméra 2x de suite | zoom-out → swing-in → drop-in |
| **Text reveals** | Aucune technique en double sur l'ensemble | CharStagger → TextScramble → SplitReveal |
| **Image AI : SUJET** | Même style MAIS sujet/objet complètement différent | 3D house → 3D wallet → 3D graph |
| **Image AI : entrance** | Varier l'animation d'apparition | scale-rotate → parallax-rise → mask-diamond |
| **Image AI : composition** | Position, taille, recadrage différents | plein écran → petit coin → centré avec texte autour |
| **Éléments SVG** | Composants visuels différents à chaque scène | ProgressRing → LineGraph → BarChart |
| **Timing / rythme** | Le tempo interne de chaque scène varie | rapide-impact → lent-tension → modéré-résolution |
| **Fond / ambiance** | Alterner dark/light + nuances | noir pur → gris chaud → bleu nuit |
| **Émotion camera** | L'intention émotionnelle diffère | agressif → contemplatif → triomphal |

### Matrice de divergence : checklist pour N animations

Avant de créer l'animation N+1, vérifie ce qui a déjà été utilisé :

```
Animation 1 :
  Layout: centered-hero | Camera: zoom-out | Reveals: [CharStagger, scale-explode]
  Images: [3D house (scale-rotate), moody-city (ken-burns)]
  SVG: [ProgressRing, IconWarning] | Mood: agressif-urgent

Animation 2 : ← TOUT doit diverger
  Layout: split-diagonal | Camera: swing-in | Reveals: [TextScramble, slide-rotate]
  Images: [3D wallet (arc-entrance), flat-businessman (parallax-rise)]
  SVG: [LineGraph, IconCross] | Mood: sombre-analytique

Animation 3 : ← TOUT doit encore diverger
  Layout: data-grid | Camera: drop-in | Reveals: [SplitReveal, CounterRoll]
  Images: [3D calculator (mask-diamond), moody-desk (ken-burns panX inversé)]
  SVG: [BarChart, IconCheck] | Mood: lumineux-résolution
```

### Adapter un prompt AI du template

Le template dit :
> "3D rendered bullseye target icon, glossy plastic material, vibrant red and white rings..."

Tu NE copies PAS ce prompt. Tu prends le **style** et tu l'adaptes au **sujet** :
- Sujet "cashflow" → "3D rendered calculator icon, glossy plastic material, vibrant green and white keys..."
- Sujet "erreur" → "3D rendered broken piggy bank, glossy plastic material, cracks with red glow..."
- Sujet "succès" → "3D rendered golden trophy, glossy plastic material, warm studio lighting..."

Le motif est : `[style du template] + [sujet spécifique de cette scène]`

---

## Éléments visuels — PAS QUE DU TEXTE

### Règle d'or : chaque scène doit avoir AU MINIMUM 2 éléments visuels non-textuels

Le texte seul = amateur. Les vidéos premium combinent texte + éléments visuels riches.

### Catalogue d'éléments visuels par Z-layer

#### Z0 — Deep background
- **PulsingOrb** : glow radial avec couleur accent, pulse lent
- **Ghost** : mot énorme flou en arrière-plan (déjà présent)
- **Gradient mesh** : dégradé radial/linéaire animé

#### Z1 — Grille & décoratif
- **GridPattern** : grille de lignes fines qui se dessinent (draw-on)
- **DiagonalLines** : lignes obliques décoratives (accent, stroke 1-2px)
- **Arcs SVG** : quarts de cercle décoratifs aux coins
- **StarBurst** : étoile décorative dans les coins (40% hors écran)
- **FloatingShape** : formes géométriques flottantes (triangle, diamond, hexagon)

#### Z2 — Mid (éléments visuels principaux)
- **Icônes animées** : `IconWarning`, `IconCheck`, `IconCross`, `IconArrowTrend`, `IconLock`, `IconHeart`, `IconTarget`, `IconFlame`, `IconClock`, `IconMoney`
- **Data viz** : `ProgressRing`, `BarChart`, `LineGraph`, `StatBadge`
- **ExpandingRing** : onde de choc post-impact
- **Dots/Particles** : particules flottantes (déjà présent)
- **SVG custom** : tout élément dessiné manuellement (maison, voiture, graphe, etc.)

#### Z3 — Texte (pas d'éléments visuels ici, SEULEMENT du texte)

#### Z4 — Foreground
- **Bokeh** : cercles flous en avant-plan (déjà présent)
- **FloatingShape** : petites formes géométriques floues en inverse parallax

### Quand utiliser quel élément visuel — par SUJET

| Sujet | Éléments visuels recommandés |
|-------|------------------------------|
| **Erreur / danger** | `IconWarning`, `IconCross`, `LineGraph` descendant, `ExpandingRing` rouge |
| **Finance / argent** | `IconMoney`, `BarChart`, `ProgressRing`, `LineGraph`, calculatrice SVG |
| **Santé / corps** | `IconHeart`, `IconFlame`, `ProgressRing` (fréquence cardiaque) |
| **Temps / urgence** | `IconClock`, `ProgressRing` (countdown), `StarBurst` |
| **Succès / solution** | `IconCheck`, `IconTarget`, `BarChart` ascendant, `LineGraph` montant |
| **Sécurité / protection** | `IconLock`, `IconCheck`, formes de bouclier SVG |
| **Croissance / tendance** | `IconArrowTrend` up, `BarChart` croissant, `LineGraph` montant |
| **Data / stats** | `ProgressRing`, `BarChart`, `StatBadge`, `LineGraph` |
| **Intelligence / réflexion** | `IconBrain`, `IconTarget`, `IconCalculator` |
| **Calcul / chiffres** | `IconCalculator`, `CounterRoll`, `ProgressRing` |

### Règle anti-monotonie : VARIER les éléments entre scènes

| Scène 1 (Hook) | Scène 2 (Problem) | Scène 3 (Solution) |
|---|---|---|
| ProgressRing + IconWarning | LineGraph + BarChart | IconCheck + IconTarget |
| BarChart + ExpandingRing | IconCross + IconArrowTrend↓ | ProgressRing + IconMoney |
| IconFlame + StarBurst | LineGraph↓ + FloatingShape | IconCheck + BarChart↑ |

**Jamais** le même élément visuel principal dans 2 scènes consécutives.

---

## Images générées — Pipeline AI

### 6 catégories d'images AI

| Catégorie | Quand | Prompt type | Entrance | objectFit | Layer |
|-----------|-------|-------------|----------|-----------|-------|
| **3D Icon** | Objet concret à illustrer (cerveau, cible, cadenas) | "3D rendered [objet], glossy plastic, isolated transparent bg, 512x512" | `scale-rotate`, `arc-entrance` | `contain` | Z2 |
| **Photo moody** | Background cinématique, ambiance | "Dark moody photograph, [sujet], cinematic lighting, shallow DOF, 1080x720" | `ken-burns` | `cover` | Z0 |
| **Flat illustration** | Personnages, scènes humaines, concepts | "Flat vector illustration, [sujet], minimal geometric, [palette], transparent bg" | `parallax-rise`, `fade-float` | `contain` | Z2 |
| **Product** | Objet réaliste, studio shot | "Product photography, [objet], studio lighting, transparent bg, 512x512" | `scale-rotate`, `arc-entrance` | `contain` | Z2 |
| **Texture** | Fond matière, ambiance tactile | "Seamless [matière] texture, [mood], 1080x1080" | `ken-burns` (lent) | `cover` | Z0 |
| **Scène narrative** | Illustration complète d'une situation | "Flat vector [scène], [palette du design], clean edges, transparent bg, 1024x768" | `parallax-rise`, `mask-circle` | `contain` | Z2 |

### Quand utiliser des images AI vs des composants SVG

| Besoin | Solution | Pourquoi |
|--------|----------|----------|
| Icône simple (check, warning, flèche) | SVG de `visuals.tsx` | Animable finement, léger |
| **Icône 3D réaliste** (cerveau glossy, cible 3D) | **Image AI** (`3d-icon`) | Impossible en SVG, richesse visuelle |
| **Personnages / silhouettes** | **Image AI** (`flat-illustration`) | Trop complexe en SVG |
| **Photo d'ambiance / fond** | **Image AI** (`photo-moody`) | Ken-burns cinématique, profondeur |
| **Produit / objet réaliste** | **Image AI** (`product`) | Détail photo impossible en code |
| **Texture de fond** | **Image AI** (`texture`) | Richesse matière |
| Graphe / data-viz animé | SVG de `visuals.tsx` | Doit être animé frame par frame |
| Pattern géométrique simple | CSS/SVG en code | Plus net, vectoriel |

### Pipeline de génération — AUTOMATIQUE

```
1. /motion-scenario  →  JSON contient "imageAssets" avec prompts AI
2. /motion-animate   →  Génère les images AUTOMATIQUEMENT (HF API)
                         npx ts-node scripts/generate-assets.ts scenario.json --backend huggingface
                         → public/generated/*.png
3. TSX utilise        →  <AnimatedImage src="generated/brain.png" entrance="scale-rotate" />
4. Remotion sert      →  staticFile("generated/brain.png")
```

La génération d'images est **intégrée au pipeline create-animation** — pas un step séparé.

### 3 backends disponibles

| Backend | Commande | Quand |
|---------|----------|-------|
| **HuggingFace API** | `--backend huggingface` | **Défaut** — rapide, fiable, token dans .env |
| **Local** (FLUX Schnell, RTX 4070) | `--backend local` | Si modèle téléchargé (~12GB VRAM) |
| **fal.ai** (cloud) | `--backend fal` | Si clé API fal.ai configurée |

### AnimatedImage — 13 entrances pour tous les styles

```tsx
// 3D Icon (Z2) — scale avec rotation et blur
<AnimatedImage src="generated/brain-3d.png" entrance="scale-rotate"
  width={300} height={300} delay={4} shadow />

// Photo moody background (Z0) — ken-burns cinématique
<AnimatedImage src="generated/moody-desk.jpg" entrance="ken-burns"
  width={1080} height={1920} objectFit="cover" tint="rgba(0,0,0,0.3)"
  kenBurns={{ zoomFrom: 1.0, zoomTo: 1.15, panX: 30, panY: -20 }} />

// Flat illustration (Z2) — rise avec parallax
<AnimatedImage src="generated/businessman.png" entrance="parallax-rise"
  width={400} height={600} delay={6} />

// Product (Z2) — arc dynamique
<AnimatedImage src="generated/calculator.png" entrance="arc-entrance"
  width={250} height={250} delay={8} shadow borderRadius="16px" />

// Portrait (Z2) — reveal circulaire
<AnimatedImage src="generated/avatar.png" entrance="mask-circle"
  width={200} height={200} borderRadius="50%" />

// Tech/crypto (Z2) — glitch
<AnimatedImage src="generated/crypto-chart.png" entrance="glitch-in"
  width={350} height={250} delay={4} />

// Grayscale → color transition
<AnimatedImage src="generated/success.png" entrance="scale-up"
  width={300} height={300} colorize delay={6} />
```

| Entrance | Quand | Effet |
|----------|-------|-------|
| `scale-rotate` | 3D icons, produits | Scale + rotation + blur |
| `scale-up` | Logos, badges | Scale 0→1 overshoot |
| `slide-up` | Illustrations informatives | Glissement vertical |
| `mask-circle` | Portraits, hero circulaires | Reveal circulaire |
| `mask-diamond` | Éléments luxe, graphiques | Reveal en losange |
| `mask-hexagon` | Tech, data, sci-fi | Reveal hexagonal |
| `mask-horizontal` | Bannières, panoramas | Reveal horizontal |
| `ken-burns` | **Photos moody, backgrounds** | Zoom cinématique lent |
| `parallax-rise` | **Illustrations, personnages** | Rise + blur profondeur |
| `fade-float` | Textures, ambiance légère | Fade + float organique |
| `arc-entrance` | Produits, éléments dynamiques | Arc de cercle |
| `glitch-in` | Crypto, tech, edgy | Glitch frames |
| `split-doors` | Reveals dramatiques | Split vertical |

### Fond transparent vs fond plein — AUTOMATIQUE

Le pipeline gère ça automatiquement via `rembg` (U2Net) :

| Catégorie | Fond | Format final | Détection auto |
|-----------|------|-------------|----------------|
| **3D Icon** | ✅ Transparent (RGBA) | PNG | prompt contient "transparent", "isolated", "3d render", "icon", "glossy" |
| **Flat illustration** | ✅ Transparent (RGBA) | PNG | prompt contient "illustration", "vector", "transparent" |
| **Product** | ✅ Transparent (RGBA) | PNG | prompt contient "product photography", "studio lighting" |
| **Photo moody** | ❌ Fond conservé (RGB) | JPEG | prompt contient "photograph", "moody", "cinematic" |
| **Texture** | ❌ Fond conservé (RGB) | JPEG | prompt contient "texture", "seamless" |
| **Scène narrative** | ✅ Transparent (RGBA) | PNG | prompt contient "illustration", "transparent" |

**Comment ça marche :**
1. Le modèle AI (FLUX Schnell) génère toujours en RGB (pas de canal alpha natif)
2. Si l'image a besoin de transparence → `rembg` supprime le fond automatiquement → PNG RGBA
3. Si l'image est une photo/texture → pas de traitement → JPEG RGB conservé

**Forcer le comportement :**
```json
// Dans le scénario JSON, ajouter "removeBackground" dans imageAssets :
{ "id": "x", "prompt": "...", "filename": "x.png", "removeBackground": true }   // forcer la transparence
{ "id": "y", "prompt": "...", "filename": "y.jpg", "removeBackground": false }   // forcer le fond plein
// Sans "removeBackground" → détection auto par le prompt et le nom de fichier
```

### Bonnes pratiques pour les prompts

- **3D Icons** : "glossy plastic material" + "isolated on transparent background" + "512x512, PNG" → fond auto-retiré
- **Photos moody** : "cinematic lighting" + "shallow depth of field" + "film grain" + "1080x720" → fond conservé
- **Flat illustrations** : "minimal geometric style" + "clean edges" + "transparent background, PNG" → fond auto-retiré
- **Products** : "studio lighting" + "soft shadows" + "transparent background" → fond auto-retiré
- **Textures** : "seamless [matière] texture" + "1080x1080" → fond conservé (c'est le fond lui-même)
- **JAMAIS de texte dans les prompts** — les modèles génèrent mal le texte, utilise les composants texte
- **Style cohérent par vidéo** — si le design est "glossy 3D", TOUTES les images sont glossy 3D
- **Si design template** — prends le STYLE du template, adapte le SUJET à ta scène

---

## Effets post-process — API

### Grain (animé par frame)
```tsx
<Grain />           // opacité par défaut 0.05
<Grain opacity={0.08} />  // plus visible
```
Le grain change de seed à chaque frame — PAS statique.

### Vignette
```tsx
<Vignette i={0.7} />  // fond sombre → intensité 0.6-0.8
<Vignette i={0.15} /> // fond clair → intensité 0.1-0.2
```

### EdgeBlur (box-shadow, pas backdropFilter)
```tsx
<EdgeBlur />  // défaut : rgba(0,0,0,0.6), 40px
<EdgeBlur intensity={50} color="rgba(240,236,230,0.6)" />  // pour fonds clairs
```
⚠ Utilise `box-shadow` inset au lieu de `backdropFilter` → rendu fiable dans Remotion.

### Ghost (fontFamily configurable)
```tsx
<Ghost t="MOT" f={fl} s="g1" fs={400} />  // défaut : Inter, blanc 0.06
<Ghost t="MOT" f={fl} s="g1" fontFamily={oswald} c="rgba(0,0,0,0.05)" />  // custom
```
⚠ Passe TOUJOURS `fontFamily` si tu utilises un design template custom.

### Dots et Bokeh (couleur configurable)
```tsx
<Dots f={fl} n={15} c={WHITE} sd="s1d" />    // fond sombre
<Dots f={fl} n={12} c={TX_DARK} sd="s2d" />  // fond clair
<Bokeh f={fl} n={6} c={SUBTLE} sd="bk2" />
```
⚠ Passe TOUJOURS un `sd` UNIQUE par composant/scène (seed). Même seed = mêmes positions.

### Icons — Taille et exits
```tsx
// Taille par défaut = 200px. Ajuste TOUJOURS explicitement.
<IconWarning size={300} delay={2} color={ACCENT} exitFrame={28} exitDuration={8} />
// size={300-400} = hero, size={120-200} = secondaire, size={60-100} = décoratif

// exitFrame déclenche un fade+shrink+blur automatique
// Utilise exitFrame = END_SCENE - 8 à -10 pour que l'icône sorte avant le cut
```

### AnimatedImage — exits et fallback
```tsx
<AnimatedImage src="generated/brain.png" entrance="scale-rotate"
  width={300} height={300} delay={4}
  exitFrame={28} exitDuration={8} />
```
exitFrame est optionnel — si absent, l'image reste visible.

---

## Composants disponibles — Catalogue complet

### visuals.tsx (import depuis `../lib/visuals`)
**Icônes SVG animées :**
`IconWarning`, `IconCheck`, `IconCross`, `IconArrowTrend`, `IconLock`,
`IconHeart`, `IconTarget`, `IconFlame`, `IconClock`, `IconMoney`,
`IconBrain`, `IconCalculator`

**Data Viz :**
`ProgressRing`, `BarChart`, `LineGraph`, `StatBadge`

**Shapes décoratives :**
`FloatingShape`, `PulsingOrb`, `ExpandingRing`, `StarBurst`

**Images :**
`AnimatedImage` (13 entrances : scale-rotate, scale-up, slide-up, mask-circle,
mask-diamond, mask-hexagon, mask-horizontal, ken-burns, parallax-rise,
fade-float, arc-entrance, glitch-in, split-doors)

### toolkit.tsx (import depuis `../lib/toolkit`)
**Text Reveals :**
`CharStagger`, `TextScramble`, `Typewriter`, `SplitReveal`, `KineticLine`, `CounterRoll`

**Motion Paths :**
`PathFollower`, `ArcEntrance`, `OrbitMotion`

**Effects :**
`GlitchSlice`, `PerspectiveTilt`, `StaggerGrid`, `MaskExpand`, `WaveDistort`

### effects.tsx (import depuis `../lib/effects`)
`Grain`, `Vignette`, `EdgeBlur`, `Ghost`, `Dots`, `Bokeh`,
`LightLeak`, `ChromaticAberration`, `ScanLineFlash`

### design.ts (import depuis `../lib/design`)
**Palette :** `DARK`, `LIGHT`, `ACCENT`, `WHITE`, `TX_DARK`, `SUBTLE`
**Fonts :** `inter`, `playfairIt`
**Scales :** `FONT` (xs→xxl), `SPACE` (xs→xxl)
**Easings :** `eOut`, `eOutBack`, `eAccel`
**Spring :** `sp(frame, delay, fps, config)` — source unique de vérité
**Type :** `SpringConfig`

---

## ⚠ Règles ajoutées — Iteration Loop Glass-Shatter

### ⚠ SVG Placeholder complexity minimum (quand pas d'images AI)

Quand le pipeline AI n'est pas disponible et qu'on utilise des SVG en placeholder :
1. **Minimum 15 paths/shapes** par personnage SVG — en dessous = silhouette "panneau toilettes"
2. **Ajouter du DÉTAIL** : boutons, plis, accessoires, ombres portées, textures (halftone dots)
3. **Proportions anatomiques** : épaules ≥ 40% de la hauteur, torse trapézoïdal, bras séparés du corps
4. **Taille minimum** : le SVG hero doit occuper ≥ 500px de hauteur dans le frame 1920px
5. **Grayscale filter** : TOUJOURS appliquer `filter: grayscale(100%) contrast(1.1)` sur les SVG placeholder
6. **Ne jamais laisser un SVG placeholder SEUL** : ajouter body filler, shapes, pendulum lines autour

### ⚠ Scene overlap — collision prevention

Quand deux scènes se chevauchent (overlap 4-6 frames) :
1. **Le shape dominant de la scène sortante** doit exit opacity → 0 AVANT le shape de la scène suivante
2. **Shapes volumineuses** (diagonal beam, full-width band) commencent exit 2 frames AVANT la fin
3. **Test visuel** : au frame d'overlap, UNE seule shape accent dominante visible

### ⚠ Diagonal beam — max coverage 40%

- `width: max 600px`, `height: max 1200px`
- Le hero visual DEVANT le beam (z-index supérieur)
- Le beam est un FOND, pas un personnage principal
- **Opacity max 0.85** — beam à opacity 1.0 écrase la composition. Utiliser 0.7-0.85 pour laisser le fond transparaître.
- Si le beam porte une rotation, sa bbox projetée ne doit PAS dépasser 40% du frame area (1080×1920 = 2 073 600px²)

### ⚠ Shatter fragments — HARD CLEANUP avant scène suivante (CRITIQUE — 3x échec consécutif)

Les fragments de l'explosion shatter doivent être TOTALEMENT invisibles avant le début de S5.

**CODE PATTERN OBLIGATOIRE — copier-coller dans chaque implémentation :**
```tsx
// In the shatter/fragment rendering loop:
const S5_START = 120; // adjust per scenario

// HARD KILL — if S5 has started, fragments DON'T RENDER
if (fl >= S5_START) return null;

// Fade-out in the 6 frames before S5:
const CLEANUP_FRAME = S5_START - 6;
const fragOp = fl >= CLEANUP_FRAME
  ? Math.max(0, 1 - (fl - CLEANUP_FRAME) / 6)
  : baseFragOpacity;
```

**ALSO — ALL S4 props (magnifying glasses, circle, S4 text) must exit before S5:**
```tsx
// Apply to EVERY S4-only element:
const s4Visible = fl < S5_START;
if (!s4Visible) return null; // Hard kill, not just opacity
```

**ALSO — Scene text from previous scenes must NOT linger into the next scene:**
```tsx
// Each scene's text/shape wrapper:
const sceneNVisible = fl >= SCENE_N_START && fl < SCENE_N_END + 2;
if (!sceneNVisible) return null;
```

**Test** : au frame S5_START, la seule chose visible = fond radial + effets (Grain/Vignette) + S5 text. RIEN d'autre.

### ⚠ Drop-cap text — TOUS les mots doivent être rendus

Quand le scenario contient N mots pour une scène, le TSX DOIT rendre les N mots :
1. **Vérifier** que chaque mot du script a un élément `<div>` ou `<span>` correspondant
2. **Drop-cap** (première lettre colorée différemment) : la première lettre ET le reste du mot doivent être dans le même conteneur, pas séparés en deux éléments disconnectés
3. **Test** : compter les mots dans le scenario JSON, compter les éléments texte dans le TSX — ils doivent correspondre

---

## LEÇONS ITÉRATION AB1 (agency-bold)

### ⚠ Accent text — DEUX MODES selon la scène

**Mode A — VISUAL-HERO (default)** : texte lower-third y≥1300.
**Mode B — TEXT-DOMINANT** : texte center-frame y=700-1100 (statement, CTA, brand reveal, data-viz dominant). Visuel = accent inline 80-150px, PAS hero au-dessus.
JAMAIS Mode B + hero visual au-dessus → bottom 60% vide.

### ⚠ TEXT-VISUAL INTEGRATION — inline layout

Séparer visuels (haut) et texte (bas) avec gap = slideshow amateur.
Patterns pro : Icon LEFT + Text RIGHT même Y | Chart avec labels SUR barres |
Container shape autour du texte | Icon 60-100px au-dessus, gap ≤16px.

### ⚠ BACKGROUND CONSISTENCY — même fond ≥60% des scènes

Fond principal : 60-80% scènes même bg. Fond accent : 1-2 scènes max (climax/CTA).
Variation par gradient shift subtil, pas changement complet couleur.

### ⚠ ICON WEIGHT — accent vs hero

Hero 300-500px centré (visuel = sujet) | Accent 60-150px inline (accompagne texte) | Deco 20-50px Z1/Z4.
Template dit "icon" sans rôle → accent par défaut.

### ⚠ DATA VIZ MINIMUM SIZE

Bar/Line chart min 50% hauteur (960px), 80% largeur (864px). Counter font-size min 96px.
Progress ring diameter min 300px. Labels INTÉGRÉS dans le chart.

### ⚠ CONTAINER SHAPES — wrappers décoratifs

Types : rounded rect (24-40px) | pill (999px) | underline accent (3-4px draw) | vertical bar (3px gauche) | circle badge.
Usage : CTA, brand reveal, service listing, texte sans hero.

---

## LEÇONS ITÉRATION RM1 (rose-mask)

### ⚠ SVG PLACEHOLDER pour sujets 3D — QUALITÉ MINIMUM (CRITIQUE)

Quand le template est `mixed` ou `ai-image` et que les images AI ne sont PAS disponibles,
les SVG placeholders pour des sujets 3D (masques, sculptures, objets réalistes) sont
TOUJOURS trop plats et amateurs.

**Le problème** : un SVG avec `<path>` + `linearGradient` ne peut JAMAIS reproduire
l'éclairage 3D, le subsurface scattering, les ombres volumétriques d'une image AI.

**SOLUTION — SVG VOLUMÉTRIQUE obligatoire pour les placeholders 3D :**

1. **Minimum 3 couches de gradient** superposées :
   - Couche base (fill principal avec radialGradient)
   - Couche highlight (ellipse blanche, opacity 0.1-0.2, blur 15px)
   - Couche shadow (ellipse noire, opacity 0.15-0.25, blur 20px)
2. **Rim-light obligatoire** : stroke 2-3px, opacity 0.3-0.5,
   `filter: drop-shadow(0 0 8px color) drop-shadow(0 0 20px color30)`
3. **Subsurface glow** : `<feGaussianBlur>` 15-25px, couleur warm, opacity 0.1-0.15
4. **Volume par overlapping shapes** : au moins 2 shapes décalées 2-5px
5. **Taille** : au moins 500px hero, 300px secondaire

### ⚠ TEXTE-VISUEL INTÉGRATION — pas de séparation en bandes

Dans les templates sculptural/3D (rose-mask, glass-shatter), texte et visuels hero
se CHEVAUCHENT verticalement. Le texte est DERRIÈRE le visuel (z-order) ou le visuel
est positionné PAR-DESSUS le texte.

**Composition intégrée pour templates sculptural/3D :**
1. **Texte DERRIÈRE le visuel** possible (zIndex < visuel) : texte y=300-600, visuel en overlay
2. **Visuel traverse les bandes** : masque 800px commence en HAUTE, descend en MÉDIANE
3. **Composition wrap** : texte à CÔTÉ du visuel (60/40 split), pas en dessous

**QUAND** : templates `mixed`/`ai-image` avec visuels sculptural/3D dominants.
**EXCEPTION** : templates typographiques (golden-hustle) = lower-third maintenu.

### ⚠ FOND ARGENT/MÉTALLIQUE — GAMME plus foncée

Fonds argentés (#d0d0d0-#e0e0e0) = trop clairs, fade. Référence = #a0a0a0-#c0c0c0.

- **Top** : max #c8c8c8 (pas #e0e0e0)
- **Bottom** : #808080-#a0a0a0 (pas #c0c0c0)
- **Vignette** : au moins 0.4 sur fonds clairs
- **Per-scene darkening** : progression S1 vers S3 de plus en plus sombre

### ⚠ TRANSITION ZOOM-BLUR — Lisibilité obligatoire

- **Blur max** : 8px (pas 12+)
- **Scale max** : 3x (pas 4+)
- **Duration** : 6-8 frames max
- **ChromaticAberration** : max offset=2

### ⚠ DEBRIS/FRAGMENTS — Taille et volume minimum

- **Taille** : 15-50px (pas 5-15px)
- **Volume** : chaque fragment a radialGradient ou 2 couleurs (face claire + sombre)
- **Dispersion** : 400-600px du point d'origine
- **Double drop-shadow** obligatoire
- **Opacity** : 0.4-0.8 (pas 0.1-0.3)
- **Count** : 15-25 (partiel) ou 40-60 (total)

## LEÇONS ITÉRATION AB2 (agency-bold)

### ⚠ SCENE TRANSITION MORPH — les éléments se transforment entre scènes

**LEÇON AB2** : Les éléments d'une scène sortante ne doivent PAS simplement disparaître pendant que les éléments de la scène suivante apparaissent. C'est un CROSS-FADE = amateur.

Pattern obligatoire pour overlap entre scènes :
1. L'élément principal de S(n) doit MORPHER vers l'élément de S(n+1) pendant les 4-6 frames d'overlap
2. Si les éléments sont trop différents pour morpher : faire un EXIT RAPIDE (scale 1→0.3, 4 frames) du S(n) hero PUIS un ENTER du S(n+1) hero — jamais les deux visibles en même temps
3. Le fond NE CHANGE PAS pendant l'overlap (bg consistency from AB1)

Exemples de morph :
- House icon → se compresse en barre de chart (shape morph via borderRadius/width animation)
- Shield → server (scale down shield to 0, scale up server from 0, stagger 3 frames)
- Globe → key (position swap with arc motion)

### ⚠ Mode B text positioning — TOUTES les lignes visibles

**LEÇON AB2** : En Mode B (center-frame text), vérifier que TOUTES les lignes de texte sont dans la safe zone ET visibles. Quand un icon inline est placé LEFT, le texte doit être décalé RIGHT suffisamment.

Checklist Mode B :
- `left: max(320, iconRight + 20)` pour le texte quand icon LEFT
- Le texte accent ET le texte setup doivent être TOUS LES DEUX visibles
- Test : au frame peak (delay + 20), vérifier visuellement que les 2-3 lignes sont lisibles

### ⚠ Lower zone en Mode B — ne pas laisser vide

**LEÇON AB2** : Mode B place le texte au centre (y=700-1100), ce qui laisse la bande BASSE (y=1200-1800) vide. Obligatoire d'ajouter des éléments dans la bande basse :
- Counter/stat row (y≈1200)
- Decorative line horizontale (y≈1400)
- Small tags/badges (y≈1500)
- Dots/particles (y≈1600-1800)

### ⚠ Ghost text opacity — minimum 0.04

**LEÇON AB2** : Ghost text à opacity 0.03 est invisible sur les rendus MP4 (compression artefacts). Minimum 0.04 pour les fond sombres, 0.05 pour les fonds moyens.

---

## LEÇONS ITÉRATION RM2 (rose-mask)

### ⚠ SVG FACE MASKS — ANATOMIE MINIMUM (CRITIQUE)

**LEÇON RM2** : Un SVG path de masque facial en ellipse lisse ressemble à un oeuf,
pas à un visage. Le masque DOIT avoir des repères anatomiques visibles.

**Features anatomiques obligatoires dans un SVG masque :**
1. **Front** : légère bosse au-dessus des yeux
2. **Tempes** : indent vers l'intérieur au niveau des yeux
3. **Pommettes** : saillie latérale sous les yeux (point le plus large)
4. **Arête du nez** : ligne médiane descendante avec léger relief
5. **Narines** : deux petites ombres en bas du nez
6. **Philtrum** : léger creux entre nez et lèvre supérieure
7. **Lèvres** : courbe en arc de Cupidon (haut) + lèvre inférieure
8. **Menton** : point en V léger, pas arrondi
9. **Mâchoire** : ligne angulaire des oreilles au menton

**Minimum 12-15 points de contrôle** sur le contour du masque (pas 6-8).

### ⚠ TEXT-BEHIND-VISUAL — Lisibilité minimum 60%

Quand le texte est DERRIÈRE un visuel hero :
- Au moins **60% de la surface de chaque mot** doit être VISIBLE (non couvert)
- Si le visuel couvre plus de 40% du texte, **décaler le texte** de 100-200px
  vers la gauche ou le haut
- Alternative : placer le texte à CÔTÉ du visuel (left 60% / right 40%)
  plutôt que derrière

### ⚠ SCENE DARKENING — Progression per-scene

Chaque scène DOIT avoir son propre overlay de darkening progressif :
- **Scene 1** : aucun overlay (le plus clair)
- **Scene 2** : `rgba(0,0,0,0.04)` overlay
- **Scene 3** : `rgba(0,0,0,0.08)` overlay
- **Scene N** : darkening croissant

Cela crée une **progression dramatique** naturelle, comme un assombrissement
cinématique qui guide l'oeil vers le climax.

---

## LEÇONS ITÉRATION RM3 — Sculptural/3D templates

### 1. SVG Mask Minimum Anatomical Features
The "15+ control points" rule from RM2 is not enough. SVG face masks MUST include:
- **Forehead ridge** (convex arc at top)
- **Eye sockets** (two concave depressions with shadow gradients)
- **Nose bridge + nostrils** (protruding centerline with nostril shadow)
- **Cheekbones** (two lateral convex bumps)
- **Lips** (distinct upper/lower lip with cupid's bow)
- **Chin** (rounded bottom termination)
- **Jaw line** (angular transition from cheek to chin)

Use a SINGLE complex `<path>` for the outline, then OVERLAY features with additional gradient-filled paths.
The mask should be recognizable as a FACE from 2 meters away, not an abstract oval.

### 2. Visual Element Size — Fill the Frame
3D hero elements (masks, sculptures, eyes) must fill **40-60% of the frame height**.
- Mask hero: minimum `height: 750px` (was 400-500px, too small)
- Eye sculpture: minimum `height: 400px`
- The visual is the STAR of the scene — if it's small, the scene looks empty

### 3. Text EVERY Scene — No Exceptions
Every single scene MUST have visible text, even transition/fragment scenes.
- Fragment scenes: show the NEXT line of text entering while fragments disperse
- Pure visual scenes don't exist in this format — text+visual are ALWAYS paired
- If a scene has no text, it feels like dead air

### 4. Rim-Light Intensity for SVG 3D Pop
Double drop-shadow rim-light must be STRONG enough to create visible edge separation:
```tsx
// ❌ Too subtle — looks flat
filter: drop-shadow(0 0 8px rgba(184,80,112,0.3)) drop-shadow(0 0 16px rgba(184,80,112,0.15))

// ✅ Visible 3D pop
filter: drop-shadow(0 0 12px rgba(184,80,112,0.6)) drop-shadow(0 0 30px rgba(184,80,112,0.3))
```
The rim-light should be visible even on a bright silver background.

### 5. Diagonal Light Streaks — Minimum Opacity
Light streaks/rays must be at `opacity: 0.12-0.20` (not 0.06-0.08).
On silver backgrounds, subtle streaks vanish. They need to be clearly visible to add depth.
Width: 150-250px, height: full frame diagonal, rotation: 25-40°.

### 6. Word-Level Text Wrapping
NEVER split words across lines. Text components must:
- Use `word-break: keep-all` or manual line breaks
- Test that no word gets orphaned or split
- If using CharStagger, ensure the input text has explicit `\n` line breaks at word boundaries
- Maximum 3-4 words per line for keyword text (Playfair Display 80-120px)

### ⚠ SVG PATH COMPLEXITY — MINIMUM DATA LENGTH (VT-ITER3)

Les silhouettes SVG sortent comme des stick-figures quand les paths sont trop simples.
Un path `d` de 50 caractères = stick figure. Un path `d` de 300+ caractères = forme reconnaissable.

**Règle obligatoire :**
- Chaque `<path>` de body part : minimum **150 caractères** dans l'attribut `d`
- Un path de torso/jambe réaliste utilise des courbes Bézier (`C`, `S`, `Q`), pas que des lignes (`L`, `M`)
- **Anti-pattern** : `M 100,200 L 100,400 L 120,400 L 120,200 Z` = bâton → REJETÉ
- **Pattern correct** : utiliser `C` (cubic bezier) pour donner des COURBES aux épaules, hanches, mollets
- Un torse réaliste a des courbes aux épaules, un creux à la taille, un évasement aux hanches
- Des jambes réalistes ont des courbes aux genoux et chevilles, pas des rectangles

**Test :** Si la silhouette ressemble à un bonhomme allumette → REJETÉ.

### ⚠ COMPOSITION VARIETY — JAMAIS LE MÊME LAYOUT 3× (VT-ITER3)

Chaque scène d'une vidéo 3 scènes doit avoir un layout DIFFÉRENT.
Répéter "texte en haut + figure centrée" 3 fois = monotone → REJETÉ.

**Pool de compositions (choisir 3 DIFFÉRENTES par vidéo) :**
1. **Centré monumental** : figure au centre, texte au-dessus, props symétriques
2. **Tiers gauche** : figure décalée à gauche (x: 15-35%), texte à droite ou au-dessus droit
3. **Tiers droit** : figure décalée à droite (x: 65-85%), texte à gauche
4. **Figure + objet derrière** : objet-support massif en Z1 (horloge, globe, graphique), figure devant
5. **Vue plongeante** : figure vue légèrement de haut, piédestal/plateforme visible
6. **Interaction** : figure assise SUR un objet (chaise, marche, globe) — pas juste debout à côté

**Règle :** les 3 scènes d'une vidéo DOIVENT utiliser 3 compositions différentes de ce pool.
Le scénario JSON doit spécifier le type de composition par scène.

### ⚠ CONTEXTUAL PROPS — OBJET-SUPPORT MAJEUR PAR SCÈNE (VT-ITER3)

La référence Pinterest montre un objet-contexte massif dans chaque scène (trône, ampoule, bureau+horloge).
Nos rendus n'ont que la figure isolée sur fond vide → manque de richesse visuelle.

**Règle obligatoire :**
- Chaque scène a UN objet-support majeur en plus de la figure
- L'objet-support occupe **MIN 40% du viewport height** (768px minimum)
- L'objet doit être thématiquement lié au message (pas décoratif générique)
- L'objet est en Z1-Z2, la figure en Z3 — interaction spatiale entre les deux
- Exemples : trône, ampoule, horloge, balance, escalier, graphique, porte, coffre, chaîne

**Anti-pattern :** figure seule debout sur fond gradient sans objet = REJETÉ.

---

## Iteration Learnings — Agency-Bold AB3-AB5

### AB3: Hook Scene Text Timing
In hook scenes (S1), headline text MUST start animating at frame 0-2, NOT frame 4+. A delay of 4 frames = ~0.17s of dead air where only ghost text is visible. The viewer's eye needs content immediately. Rule: **hook scene headline delay ≤ 2 frames**. Sub-headlines can still have delay 6-10.

### AB3: Scene Overlap Text Collision
When scenes overlap (S1 ends at 48, S2 starts at 44 = 4-frame overlap), both scenes' text can be visible simultaneously, creating visual noise. The exiting scene's text should fade to 0 opacity within the first 2 frames of overlap. Rule: **exit text opacity must reach 0 before entering scene text reaches 0.5 opacity**.

### AB4: Feature Tag Minimum Size
Small decorative tags ("REAL-TIME", "AI-POWERED", "SCALABLE") in the lower zone must be **minimum 22px font size** (not 18px). At 18px on a 1080px wide frame rendered to mobile, they become illegible after MP4 compression. Also: **opacity minimum 0.5** for tags that carry meaningful content.

### AB4: Dashboard Pattern (Reusable)
The pie chart + metric cards + sparkline dashboard layout from AB4 is an effective pattern for data-heavy scenes. Template: large donut/pie (300px diameter) upper, 2 metric cards (bordered containers) middle, trend sparkline lower. This fills 50%+ frame height naturally. Add to "recommended data viz layouts" for agency-bold.

### AB5: Pill Container > Rounded Rect for CTA
Pill containers (`borderRadius: 999`) look more polished than rounded rects (`borderRadius: 24`) for CTA keywords. The continuous curve reads as more intentional and professional. Rule for agency-bold: **CTA words use pill container, service labels use rounded rect**.

### AB5: Funnel Visualization Works Well
The 4-stage funnel (decreasing width bars) with labels ON each stage is an effective agency visualization. Each stage animates independently with staggered spring. Good for conversion/process narratives.

### Cross-Iteration: SVG Icons Should Be Outline-Only
Reference Pinterest video uses thin stroke line-art icons (lightbulb, pencil) NOT filled SVGs. Our iterations use mixed fill/stroke which creates heavier visual weight. Rule for agency-bold: **icons use stroke-only style (strokeWidth: 2-3, fill: "none")** for accent-sized icons (≤150px). Hero-sized icons may use subtle fills for mass.

### Cross-Iteration: Arc/Curve Decorators
Reference uses curved arc strokes as text decorators (half-circle wrapping text). Our workflow only has straight-line decorators (underline, vertical bar). Add **ArcDecorator** to design vocabulary: a thin stroke arc (180° or 270°) that frames one side of text, animating with PathFollower draw-on.

### AB6: Camera Open vs Headline Delay Conflict
Setting headline `delay=0` is necessary but NOT sufficient — the camera open blur (6px) still hides content at frames 0-2. To truly make frame 1 readable: **headline must have its own opacity ramp independent of camera blur**. Pattern: headline starts at `opacity: 0.7` at frame 0 and springs to 1.0, ignoring the camera wrapper's blur. The blur affects the visual background but the headline cuts through. Implementation: headline sits OUTSIDE the camera blur wrapper (in a separate `AbsoluteFill` with only position transforms, not blur).

### AB6: Mode B Lower Zone Fill — Aggressive
Counter + label ending at y~700 leaves 50%+ of frame empty. For Mode B CTA scenes, after the counter: add **at minimum 2 additional elements** in the y=800-1800 zone. Options: (a) 3 feature tags in horizontal row, (b) decorative horizontal line + bottom tagline, (c) secondary stat or social proof, (d) repeating dot pattern. The bottom half must NEVER be pure empty gradient.

### AB7: Hook Headline — Use Interpolate, Not Spring
SplitReveal with spring at delay=0 still takes 3+ frames to produce visible text displacement. For hook scenes where frame-1 readability is critical: **use direct `interpolate(fl, [0, 6], [30, 0])` translateY + `interpolate(fl, [0, 3], [0, 1])` opacity** instead of spring-based SplitReveal. Reserve SplitReveal for sub-headlines (delay 6+) where the spring delay is acceptable.

### AB7: Vertical Spacing Between Lower Zone Elements
In Mode B CTA scenes, elements stacked vertically (counter label → tags → tagline) need **minimum 120px gap** between each group. Without this, text overlaps at render resolution. Pattern: counter at y=1150, tags at y=1300 (not y=1250), line at y=1420, tagline at y=1500.

### ⚠ PALETTE INVERSION — TEXT COLOR MUST TRACK BG (ITER-OH2)

**LEÇON ITÉRATION outreach-hud 2** : quand le bg interpolate de dark→light, le texte passe en
dark (#1a1a1a) AVANT que le bg ait changé. Résultat : texte noir sur fond noir = invisible
pendant 8-12 frames.

**Règle** : lors d'une palette inversion (bg change dark↔light), la couleur du texte DOIT être
synchronisée avec le bg via `interpolateColors` sur le MÊME inputRange. Pattern :

```tsx
const bgColor = interpolateColors(fl, [INV_START, INV_START + 12],
  ["#0a0a0f", "#f4f0ea"]);
const textColor = interpolateColors(fl, [INV_START, INV_START + 12],
  ["#f4f0ea", "#1a1a1a"]);
```

Alternative : utiliser une couleur ACCENT (ex: `#e04428`) pendant la transition pour que le
texte reste lisible quelle que soit la phase du bg.

### ⚠ SCENE EXIT MUST PRESERVE TEXT READABILITY (ITER-OH2)

**LEÇON ITÉRATION outreach-hud 2** : la dernière scène exit avec un dimming (opacity→0) mais
le texte dark (#1a1a1a) sur le bg qui redevient sombre = illisible sur les 6 dernières frames.

**Règle** : pendant les frames d'exit d'une scène (exitOp < 0.5), le texte doit :
- Option A : rester en couleur CLAIRE si le bg est/devient sombre
- Option B : exit plus vite que le bg (texte opacity→0 en 4 frames, bg en 8 frames)
- Option C : utiliser une couleur accent contrastante pendant le fade
Ne JAMAIS avoir du texte sombre sur un bg sombre, même pendant 3 frames.

### ⚠ ANIMATION VARIETY — TEMPLATE ELEMENTS ARE A TOOLKIT (ITER-OH2)

**LEÇON ITÉRATIONS outreach-hud 1+2** : les deux vidéos ont la même structure S1=cursors+hook,
S2=swoosh+statement, S3=inversion+mask. Le template décrit des OUTILS disponibles, pas un
ordre fixe.

**Règle pour le scénario** : quand un template a N éléments signature (ex: cursors, swoosh,
circle mask, chat bubbles, HUD overlay, bokeh dots), le scénario DOIT :
1. Choisir 3-4 éléments parmi N (pas tous à chaque fois)
2. Les placer dans des scènes DIFFÉRENTES à chaque itération
3. Varier l'animation d'entrée du texte (pas toujours CharStagger, alterner avec SplitReveal,
   TextScramble, KineticLine, etc.)
4. Varier la position du texte dans le frame (pas toujours BASSE — alterner HAUTE, MÉDIANE)
5. Un même template ne produit JAMAIS deux vidéos avec la même chorégraphie

---

## LEÇONS ITÉRATION RM4 — Variety & Camera Timing

### 1. Camera Entry Must Resolve by Frame 3
The opening camera animation (zoom-in, drop-in, swing) MUST reach ≥80% of its final state
by frame 3 (0.125s). If the viewer sees a blurry/empty screen for the first 0.5s, the hook fails.
- Use `stiffness: 120+` for entry springs (not 60)
- Entry blur should start at max 4px (not 8px)
- Entry scale should start at max 1.08 (not 1.15)
- The visual element entrance can be slower (elastic bounce is fine), but the CAMERA must settle fast

### 2. Profile Mask Sizing — 40% Rule
When using a profile variant mask on one side, it must:
- Fill max 40% of frame WIDTH (not center, not 100%)
- Be positioned with clear negative space for text on the opposite side
- `width: max 420px` for a 1080px frame

### 3. Light Streak Width — Narrower for Elegance
Light streaks should be 80-120px wide (not 150-250px).
The original Pinterest uses very thin, barely-there streaks. At 200px they become dominant visual bars.
- Width: 80-120px
- Opacity: 0.10-0.15 (keep current)
- Count: 2-3 streaks maximum

### 4. Variety Mandate — Layout Divergence Matrix
Before creating any new animation from a template, the creator MUST declare:
- Scene 1 layout: (e.g., "visual-center, text-top" vs "visual-right, text-left")
- Scene 2 layout: different from scene 1
- Scene 3 layout: different from scenes 1 and 2
- Text reveal per scene: NO repeats within the same animation
- Camera entrance per scene: NO repeats within the same animation
- Visual element: at least ONE non-mask element (sphere, abstract shape, sculpture variant)
This prevents cookie-cutter animations where every scene has text-left + visual-right.

### ⚠ HOOK SCENE FRAME 0 — PARTIAL CONTENT VISIBLE (ITER-OH3)

**LEÇON ITÉRATIONS outreach-hud 1+2+3** : les 3 premières vidéos ont un frame 0 quasi-noir
(juste un compteur thread). La camera open (blur 4-8px + scale 1.5→1) cache tout le contenu.

**Règle** : le frame 0 DOIT montrer du contenu partiel :
- Le thread element counter est visible à 100% dès frame 0
- Au moins 1 élément décoratif (ghost text, bokeh dot, swoosh début) visible à ≥30% opacity
- Camera open blur MAX = 3px pour le hook (pas 4-8px). Le contenu doit être DEVINABLE dès f0.
- Start les éléments Z0-Z1 à opacity 0.4 avant le spring. Le spring monte à 1.0.
- La camera open scale max = 1.15 pour le hook (pas 1.5). Scale 1.5 = trop de zoom = rien visible.

### ⚠ KINETIC LINE / SLIDE ANIMATIONS — SAFE ZONE COMPLIANCE (ITER-OH3)

**LEÇON ITÉRATION outreach-hud 3** : `KineticLine` avec direction="left" sur du texte centré
fait déborder le texte à gauche pendant le slide d'entrée. "you." visible hors safe zone.

**Règle** : toute animation avec slide latéral (KineticLine, SplitReveal direction) doit :
- Vérifier que la position finale + la distance de slide restent dans la safe zone
- Pour texte centré : utiliser direction="left" seulement si safe zone gauche ≥ 180px
- Pour texte left-aligned : NE JAMAIS utiliser direction="left" (slide vers l'extérieur)
- En cas de doute : utiliser direction="right" ou pas de direction (défaut safe)

### ⚠ LAST FRAME — MINIMUM RESIDUAL CONTENT (ITER-OH3)

**LEÇON ITÉRATIONS outreach-hud 1+2+3** : le dernier frame est toujours quasi-noir car
exitOp → 0 + Vignette + EdgeBlur = frame morte. Mauvais pour les thumbnails et la fin.

**Règle** : la DERNIÈRE scène d'une composition doit :
- Garder exitOp ≥ 0.15 (pas fade complet à 0). Pattern : `Math.max(exitOp, 0.15)`
- OU : ne pas avoir d'exit du tout (la vidéo finit sur le contenu de la dernière scène)
- Le thread element doit rester visible jusqu'au tout dernier frame
- Les effets globaux (Grain, Vignette) continuent normalement — seul le contenu garde un minimum

---

## LEÇONS ITÉRATION VT-ITER4 — Grounding, Text Readability, Figure Width

### ⚠ GROUND PLANE OBLIGATOIRE — Pas de figure flottante (VT-ITER4)

Chaque scène doit avoir un PLAN AU SOL qui ancre visuellement la composition.
Une figure ou un objet flottant au milieu d'un gradient vide = amateurish.

**Options de grounding (au moins 1 par scène) :**
1. **Ombre elliptique** : `ellipse` sombre (`rgba(0,0,0,0.4)`) sous le hero, `width: 50-60%`, `y: 85-90%`
2. **Ligne d'horizon** : trait horizontal subtil (`opacity: 0.1-0.2`) séparant sol/fond
3. **Surface reflective** : reflet inversé de l'objet à basse opacity (`0.05-0.1`)
4. **Plateforme/socle** : piédestal, marche, surface définie sous l'objet

**Le bas 20% du viewport (y > 1536) ne doit JAMAIS être un gradient vide.**

### ⚠ TEXT REVEAL — LISIBILITÉ IMMÉDIATE (VT-ITER4)

`CharStagger` avec `charGap ≥ 1` rend le texte ILLISIBLE pendant les premières frames :
les lettres apparaissent une par une = scramble illisible.

**Règle pour les captions courtes (< 30 chars) :**
- Utiliser `charGap: 0` (toutes les lettres apparaissent simultanément)
- OU un simple `interpolate` opacity `0 → 1` sur 6-8 frames
- `CharStagger` avec `charGap ≥ 1` est RÉSERVÉ aux titres longs (> 40 chars) ou aux effets dramatiques

**Règle pour la frame 1 :**
- Le hook (S1) doit avoir du texte **lisible à 100%** avant la frame 8 (0.33s)
- Pas de reveal lettre-par-lettre sur le hook caption

### ⚠ SVG FIGURE — ÉPAISSEUR MINIMUM DES MEMBRES (VT-ITER4)

Les figures SVG sortent comme des bâtons même avec des Bézier curves parce que
les membres sont trop FINS. Problème : un bras de 15px de large est invisible.

**Épaisseurs minimum à 1080×1920 :**
- **Tête** : `rx ≥ 35px, ry ≥ 40px` (pas de micro-cercles)
- **Torse largeur** : `≥ 100px` au niveau des épaules, `≥ 70px` à la taille
- **Bras** : `≥ 30px` de large au bicep, `≥ 20px` à l'avant-bras
- **Jambes** : `≥ 35px` à la cuisse, `≥ 25px` au mollet
- **Main/pied** : élément visible, pas juste la fin du path

**Test :** réduire le SVG à 25% — les membres doivent RESTER visibles et distincts.

### ⚠ FIRST SCENE — enterOp STARTS AT 1.0 (ITER-OH4)

**LEÇON ITÉRATIONS outreach-hud 1-4** : les 4 vidéos ont un frame 0 noir malgré les fixes
sur camera open. La cause racine : Scene 1 a `enterOp = interpolate(fl, [0,6], [0,1])` qui
crossfade depuis rien. Il n'y a PAS de scène précédente, donc enterOp DOIT être 1.0 dès f0.

**Règle** : la PREMIÈRE scène d'une composition ne doit PAS avoir de enterOp fade-in.
- `enterOp = 1` (constante) pour Scene 1
- Le fade-in visuel vient UNIQUEMENT de la camera open (blur+scale)
- Seules les scènes 2+ ont `enterOp = interpolate(fl, [0,6], [0,1])`

### ⚠ LAST SCENE — PARENT BG MUST MATCH FINAL PHASE (ITER-OH4)

**LEÇON ITÉRATION outreach-hud 4** : exitOp clampé à 0.15 révèle le parent `BG_DARK` derrière
la scène light. Résultat : dark text sur dark bg malgré le fix.

**Règle** : quand la dernière scène utilise une palette inversion (bg light), le container
principal DOIT aussi transitionner sa backgroundColor en sync :

```tsx
// Dans le composant principal, PAS dans la scène
const mainBg = frame >= INV_START
  ? interpolateColors(frame, [INV_START, INV_START+12], [BG_DARK, BG_LIGHT])
  : BG_DARK;
<AbsoluteFill style={{ backgroundColor: mainBg }}>
```

Alternative : la dernière scène n'a PAS d'exitOp du tout (elle reste visible jusqu'à la fin).

---

## LEÇONS ITÉRATION RM5 — Composition Patterns & Frame 0

### 1. Frame 0 Is Always a Spring Start — This Is Fine
Don't optimize for frame 0 appearance. The first visible frame is frame 2-3 (0.08-0.12s).
With stiffness ≥ 120, the camera settles by frame 3. This is fast enough.
Extract comparison frames at frame 3+ for meaningful analysis, not frame 0.

### 2. Full-Bleed Visual as Background Pattern
A valid composition pattern: the 3D visual fills 80-100% of the frame as a BACKGROUND element,
with text overlaid in the CENTER at higher zIndex. This creates impact through scale.
- Visual at zIndex 1, large (800-1000px)
- Text at zIndex 3, centered, with textShadow for readability
- Works best for fragment/debris scenes where the visual is partially transparent

### 3. Diagonal Composition Pattern
Placing the visual top-left and text bottom-right (or vice-versa) creates a diagonal reading line.
This adds dynamism vs centered/split compositions.
- Visual: 40% of frame, positioned in one corner
- Text: opposite corner, right-aligned if visual is left, left-aligned if visual is right
- The eye follows the diagonal naturally

### 4. Light Streaks Final Spec
After RM3 (too wide at 200px) and RM4 correction (100px), the sweet spot is:
- Width: 80-120px
- Count: 2 (not 3)
- Opacity: 0.10-0.15
- These should be BARELY visible — they add texture, not structure

---

## LEÇONS ITÉRATION VT-ITER5 — Silhouette Contrast & Gradient Depth

### ⚠ SILHOUETTE CONTRAST — BACKLIGHT GLOW OBLIGATOIRE (VT-ITER5)

Sur un fond sombre (#0d0520), une silhouette sombre (#0d0d1a) est INVISIBLE.
La référence Pinterest résout ce problème avec un **halo de gradient clair DERRIÈRE la figure**.

**Règle obligatoire pour templates dark-on-dark :**
- Placer un `radialGradient` elliptique CENTRÉ sur la figure (pas sur le viewport)
- Couleur : la `bgGradientMid` du template (ex: `#4a1a6b` pour velvet-throne)
- Rayon : 120-150% de la taille de la figure
- Opacity : 0.6-0.8 — assez pour que la silhouette DÉCOUPE nettement contre le halo
- Ce halo est en Z0.5 (entre background et Z1), PAS au-dessus de la figure

**Test :** si on plisse les yeux et que la figure disparaît dans le fond → REJETÉ.

### ⚠ GRADIENT DEPTH — COUCHES MULTIPLES (VT-ITER5)

Un seul `radial-gradient` en background donne un résultat plat.
La référence Pinterest montre 2-3 couches de gradient empilées.

**Pattern recommandé pour templates dark :**
- Z0a: radial-gradient base glow (bgGradientLight, transparent 60%)
- Z0b: radial-gradient figure backlight (bgGradientMid centered on figure, transparent 40%)
- Z0c: linear-gradient bottom darkening (transparent top, rgba(0,0,0,0.3) bottom)

Empiler ces 3 gradients crée de la PROFONDEUR atmosphérique.

### ⚠ HEADLINE FONT SIZE vs FRAME WIDTH — OVERFLOW CHECK (ITER-OH5)

**LEÇON ITÉRATION outreach-hud 5** : "CHARGE MORE." à fontSize 155 sur un frame 1080px
dépasse le frame à droite. Le texte est coupé ("CHARGE MOR").

**Règle** : avant d'assigner un fontSize à un headline, vérifier que la largeur estimée
ne dépasse pas `frameWidth - 2 * safeZone` (1080 - 2*100 = 880px utile).

Estimation rapide : `estimatedWidth ≈ fontSize * 0.6 * charCount`
- "CHARGE MORE." = 12 chars × 155 × 0.6 = 1116px → DÉPASSE 880px → réduire à 130px max
- Formule inverse : `maxFontSize = 880 / (charCount * 0.6)`

Pour les headlines très longues (>8 chars), préférer fontSize ≤ 130px ou utiliser
`transform: scale()` pour fit-to-width dynamiquement.

---

## LEÇONS ITÉRATION RM6 — Final Refinements

### 1. GlitchSlice for Impact Words
GlitchSlice works as a 0.5s accent on impact keywords (not continuous). Use:
- `intensity`: ramp 0 → 0.6 → 0 over 16 frames
- Apply only during the keyword's reveal window
- Best for single powerful words ("WRIST", "CRASH", "BREAK")

### 2. Horizontal Split Composition
Profile mask TOP + text BOTTOM creates a clear spatial division.
- Profile mask: centered, max 420px wide (RM4 rule), occupies top 50%
- Text: centered below the 960px line, full-width
- Creates a "reading down" flow that works for editorial content

### 3. Bottom-Left + Right-Center Pattern
Mask BOTTOM-LEFT + text RIGHT-CENTER creates an unusual diagonal tension:
- Mask: positioned at left: -40, bottom: 200
- Text: right-aligned, vertically centered (y=550-850)
- The viewer looks at text first (right-center), then discovers the mask (bottom-left)

### 4. Final Variety Checklist — COMPLETE
Over 6 iterations, these composition patterns were validated:
| Pattern | Used In | Description |
|---------|---------|-------------|
| Text-left, visual-right | RM1-3 | Classic 60/40 split |
| Visual-center, text-top | RM4 S1 | Hero mask centered, text overlay above |
| Text-right, visual-left | RM4 S2 | Reversed classic split |
| Sphere center, text bottom | RM4 S3 | Abstract element + bottom text |
| Visual top-right diagonal, text bottom | RM5 S1 | Tilted mask + full-width bottom text |
| Full-bleed visual bg, text center | RM5 S2 | Large fragment mask as background |
| Sphere top-left, text bottom-right | RM5 S3 | Diagonal reading line |
| Visual bottom-left, text right-center | RM6 S1 | Unusual diagonal tension |
| Horizontal split (visual top / text bottom) | RM6 S2 | Clear spatial division |
| Eye center-right, text left | RM6 S3 | Reversed eye+text |

Each new animation should pick 3 DIFFERENT patterns from this table for its 3 scenes.
