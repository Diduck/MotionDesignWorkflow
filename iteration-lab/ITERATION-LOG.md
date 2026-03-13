# Iteration Lab — Workflow Quality Improvement Log

## Templates sélectionnés
1. **golden-hustle** ↔ `golden-hustle-cards.mp4`
2. **glass-shatter** ↔ `editorial-shatter.mp4`
3. **crypto-narrator** ↔ `dark-crypto-narrator.mp4`

---

## Boucle 1 — golden-hustle #1
### Écarts identifiés
- SVG silhouettes trop primitives (bonhomme allumette vs fashion illustration)
- Blob transition = simple circle() au lieu d'organic bezier blob
- Neon glow trop faible (1 drop-shadow au lieu de 2)
- Lower third (1600-1920) vide
- Cards manquent de polish (pas de fond dark, glow trop faible)

### Modifications workflow
- **BIBLE** : ajout règle "SVG SILHOUETTES — QUALITÉ MINIMUM" (15-25 points, détails vestimentaires)
- **BIBLE** : ajout règle "NEON GLOW — DOUBLE DROP-SHADOW OBLIGATOIRE"
- **BIBLE** : ajout règle "BLOB/ORGANIC TRANSITIONS — pas de circle() simple"
- **golden-hustle.md** : silhouette size 60-80% frame height, prefer AI image, double shadow filter

## Boucle 2 — glass-shatter #1
### Écarts identifiés
- Headlines trop petits (72px vs 90-130px dans la référence)
- Pas de repeated-word pattern ("Look" x3 positions)
- Businessman trop centré (ref = 3 personnages asymétriques)
- Green diagonal beam trop large (couvre tout le frame)
- Shatter fragments trop petits et regroupés au centre
- Texte séparé des green shapes au lieu d'être SUR les shapes

### Modifications workflow
- **BIBLE** : ajout "Headline text — TAILLE D'IMPACT" (90-130px min pour hooks)
- **BIBLE** : ajout "Texte repeated-word pattern" (éditorial)
- **BIBLE** : ajout "Shatter fragments — TAILLE et DISPERSION" (15-50px, speed 400-1200)
- **BIBLE** : ajout "Green/Accent shapes — TEXT ON SHAPE"
- **glass-shatter.md** : headline sizes augmentées 90-130px, repeated-word pattern documenté

## Boucle 3 — crypto-narrator #1
### Écarts identifiés
- Silhouette invisible sur fond sombre (fill trop proche du bg)
- Globe continents trop simples
- Coin stacks plats (pas de texture 3D)
- Bande médiane vide en S1
- Counter non formaté ($1000000 vs $1,000,000)
- Chart card pas assez grand

### Modifications workflow
- **BIBLE** : ajout "Silhouettes sur fond sombre — CONTRASTE MINIMUM"
- **BIBLE** : ajout "Counter/Number formatting" (toLocaleString)
- **BIBLE** : ajout "Card components — taille et position"
- **toolkit.tsx** : CounterRoll formaté avec toLocaleString()

---

## Boucle 4 — golden-hustle #2
### Améliorations vs Boucle 1
- ✅ Cards scene bien meilleure (5 cartes, dark fill, glow, hourglass)
- ✅ Lower decoration présente
- ✅ Organic blob transition fonctionnelle
- ✅ Rule counter visible

### Problèmes persistants
- SVG silhouettes TOUJOURS trop primitives malgré 20+ points → body trop étroit, pas de volume
- Neon glow meilleure mais silhouette se fond dans le bg
- Bande médiane vide

### Modifications workflow
- **BIBLE** : RÉÉCRITURE section "SVG SILHOUETTES" → TOUJOURS préférer image AI pour humains
- **golden-hustle.md** : approche AI image rendue MANDATORY pour silhouettes humaines
- **LEÇON CLÉ** : les SVG hand-coded pour les formes humaines sont un dead-end. Le workflow DOIT utiliser des images AI pour les personnages.

## Inter-boucle — Refactoring TEMPLATE vs SCÉNARIO (entre boucle 4 et 5)
### Problème identifié
Les templates contenaient des ÉLÉMENTS CONCRETS de la vidéo de référence (megaphone, magnifying glass, hourglass, drill, "ARE YOU", etc.). Ça transformait le template en layout figé à remplir au lieu d'un guide de style.

### Principe appliqué
**Le template = STYLE** (palette, typo, type de formes, effets, patterns de composition)
**Le scénario = CONTENU** (sujet, objets, texte, métaphores)

### Modifications
- **BIBLE** : RÉÉCRITURE section "Le template guide" avec tableau TEMPLATE vs SCÉNARIO
- **BIBLE** : ajout "SÉPARATION TEMPLATE vs SCÉNARIO — RÈGLE CRITIQUE"
- **golden-hustle.md** : Elements refactorisés en "styles" (pas "hourglass/drill"), Scene Structure en patterns (pas texte hardcodé)
- **glass-shatter.md** : Elements refactorisés en "shape vocabulary + photo style templates", pas "megaphone/magnifying glass"
- **crypto-narrator.md** : Elements refactorisés en "style descriptions + component types", Camera en "scene types" pas hardcodé

## Boucle 5 — glass-shatter #2
### Améliorations vs Boucle 2
- ✅ Headlines 130px — dominent le frame comme la référence
- ✅ Repeated-word "Look" pattern fonctionnel
- ✅ Body filler visible et bien placé
- ✅ Green circle avec texte directement dedans
- ✅ Registration marks aux coins
- ✅ Triangle speech shape proportionné

### Problèmes restants
- Pas de photo/personnage (template `ai-image` mais pas de pipeline dispo)
- Bottom half S1 encore un peu vide après le band
- Texte "Says" devrait être DANS le triangle, pas en dessous

### Modifications workflow
- **BIBLE** : précision "TEXT ON SHAPE" avec calcul de position Y
- **BIBLE** : ajout "Template qui requiert des photos — ne pas ignorer" (placeholder si pas d'AI)

---

## Résumé des améliorations cumulées (boucles 1-5)

### BIBLE ajouts
1. SVG Silhouettes qualité → préférer AI images (boucle 1+4)
2. Double drop-shadow neon glow obligatoire (boucle 1)
3. Blob transitions organiques, pas circle() (boucle 1)
4. Headlines 90-130px minimum (boucle 2)
5. Repeated-word pattern éditorial (boucle 2)
6. Shatter fragments 15-50px, speed 400-1200 (boucle 2)
7. Text ON accent shapes (boucle 2+5)
8. Silhouettes fond sombre contraste minimum (boucle 3)
9. Number formatting toLocaleString (boucle 3)
10. Card components taille 75-90% width (boucle 3)
11. Séparation TEMPLATE vs SCÉNARIO (inter-boucle)
12. Placeholder visuel si pas d'AI images (boucle 5)

### Templates refactorisés
- golden-hustle, glass-shatter, crypto-narrator : éléments concrets → styles abstraits

### toolkit.tsx
- CounterRoll : toLocaleString() pour formatting

## Boucle 6 — crypto-narrator #2 (NEXT)
