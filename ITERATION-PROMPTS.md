# Boucles d'Itération — Amélioration du Workflow Motion Design

## Objectif

Chaque design template passe par **5 itérations**. Chaque itération :
1. Génère une vidéo avec une transcription **unique** (jamais la même)
2. Analyse la vidéo générée **frame par frame** (20+ frames extraites)
3. Compare avec la **vidéo de référence** du design
4. Propose des améliorations au **WORKFLOW** (prompts, BIBLE, skills, templates) — **jamais au fichier généré**

---

## Règles Absolues — NE PAS FAIRE

- **NE PAS** réutiliser la même transcription entre deux itérations
- **NE PAS** modifier/écraser un fichier TSX ou JSON généré lors d'une itération précédente
- **NE PAS** améliorer le fichier vidéo généré — améliorer les PROMPTS/WORKFLOW uniquement
- **NE PAS** lancer plusieurs itérations en parallèle — une à la fois, séquentiellement
- **NE PAS** reproduire les mêmes patterns visuels entre designs (pas d'oeil partout, pas de cerveau partout — le STYLE de l'image, pas le SUJET)
- **NE PAS** garder le même ordre d'apparition des éléments — varier la séquence à chaque itération
- **NE PAS** copier la structure scène-par-scène du template comme un plan fixe — le template donne un STYLE, pas un STORYBOARD
- **NE PAS** faire de commit pendant les itérations — uniquement à la fin si des améliorations workflow sont validées

---

## Pool de Transcriptions (85 uniques)

Chaque itération utilise une transcription différente de ~10 secondes. Elles sont volontairement variées en ton, longueur et sujet pour tester la flexibilité du workflow.

### Groupe A (itérations 1)
1. « Le sommeil profond restructure ta mémoire. Chaque nuit, ton cerveau rejoue les moments clés de ta journée pour les ancrer. »
2. « Les algorithmes de recommandation te montrent ce que tu veux voir. Pas ce dont tu as besoin. C'est une cage dorée. »
3. « En trois ans, cette boîte est passée de zéro à quarante millions. Le secret ? Ils ont ignoré le marché et écouté leurs utilisateurs. »
4. « Le café stimule ta dopamine pendant 45 minutes. Ensuite, le crash arrive. Et tu en reprends un autre. Boucle infinie. »
5. « Le design n'est pas de la décoration. C'est un système de décision visuelle. Chaque pixel a une intention. »
6. « Ta posture change ta biochimie. Deux minutes debout, épaules ouvertes, et ton cortisol baisse de vingt pourcent. »
7. « L'eau représente soixante pourcent de ton corps. Mais tu n'en bois jamais assez. C'est le nutriment le plus négligé. »
8. « Les meilleurs vendeurs ne vendent pas. Ils posent des questions. Et ils écoutent la réponse. Vraiment. »
9. « La lumière bleue de ton écran trompe ton horloge interne. Ton corps pense qu'il fait jour à minuit. »
10. « Chaque entreprise qui domine son marché a un point commun : elle a créé une catégorie, pas un produit. »
11. « Le stress chronique rétrécit ton hippocampe. Littéralement. Ton cerveau perd du volume quand tu ne gères pas ta charge mentale. »
12. « Trois règles pour pitcher : un problème clair, une solution simple, un chiffre qui frappe. Le reste, c'est du bruit. »
13. « Le jeûne intermittent active l'autophagie. Tes cellules recyclent leurs déchets. C'est le nettoyage interne de ton corps. »
14. « Un bon logo fonctionne en noir et blanc, à 16 pixels, et retourné. Si ça marche encore, c'est un bon logo. »
15. « La procrastination n'est pas de la paresse. C'est une stratégie d'évitement émotionnel. Tu fuis l'inconfort, pas la tâche. »
16. « Le bitcoin n'est pas une monnaie. C'est un protocole de consensus distribué. La monnaie, c'est juste l'application la plus visible. »
17. « Ta voix change quand tu mens. Le micro-tremblement augmente. L'IA le détecte maintenant avec 94% de précision. »

### Groupe B (itérations 2)
1. « Les abeilles communiquent par la danse. Huit en boucle pour indiquer la direction du pollen. C'est un GPS biologique. »
2. « Un pixel sur ton écran contient trois sous-pixels : rouge, vert, bleu. Ton oeil fusionne les trois. La couleur n'existe pas. »
3. « Le copywriting tue le bruit. Une phrase claire bat dix slides. Si tu ne peux pas le dire en huit mots, tu ne le comprends pas. »
4. « L'inflation n'est pas la hausse des prix. C'est la baisse de la valeur de ta monnaie. Nuance fondamentale. »
5. « Ton intestin produit 95% de ta sérotonine. Le bonheur commence dans ton ventre. Pas dans ta tête. »
6. « Les startups qui pivotent survivent. Celles qui s'entêtent meurent. La flexibilité bat la vision à chaque fois. »
7. « Le noir absolu n'existe pas dans la nature. Même l'espace a un fond de rayonnement cosmique. Tout émet de la lumière. »
8. « Quatre secondes. C'est le temps que tu as pour capter l'attention. Après, le scroll continue. Sans toi. »
9. « La musique à 432 hertz synchronise tes ondes cérébrales. Mozart le savait. La science le confirme maintenant. »
10. « Chaque notification déclenche un micro-pic de cortisol. Cinquante notifications par jour, c'est cinquante mini-stress. »
11. « Le papier a été inventé en Chine il y a 2000 ans. Mais l'imprimerie de Gutenberg a changé le monde 1400 ans plus tard. Le timing est tout. »
12. « Un développeur senior écrit moins de code qu'un junior. Il supprime plus. La qualité, c'est ce que tu enlèves. »
13. « L'acier est plus résistant que le diamant en flexion. La dureté et la résistance sont deux choses différentes. »
14. « Le marché de l'attention est saturé. La seule monnaie qui reste, c'est la confiance. Et elle se construit lentement. »
15. « Tes pupilles se dilatent quand tu regardes quelqu'un que tu aimes. C'est involontaire. Le corps ne ment jamais. »
16. « L'hydrogène est l'élément le plus abondant de l'univers. Et c'est aussi le plus simple. Un proton, un électron. C'est tout. »
17. « Le syndrome de l'imposteur touche 70% des gens performants. Plus tu es compétent, plus tu doutes. Paradoxe cruel. »

### Groupe C (itérations 3)
1. « La gravité n'est pas une force. C'est une courbure de l'espace-temps. Einstein l'a prouvé. Newton avait tort, mais utile. »
2. « Les couleurs chaudes avancent, les froides reculent. C'est la base de toute composition visuelle qui fonctionne. »
3. « Un client satisfait en parle à trois personnes. Un client mécontent en parle à onze. L'asymétrie du bouche-à-oreille. »
4. « Le magnésium régule 300 réactions enzymatiques dans ton corps. Et 80% de la population en manque. »
5. « Les données ne mentent pas. Mais elles peuvent être présentées pour dire n'importe quoi. La statistique est un outil politique. »
6. « Ton empreinte digitale est unique parmi 8 milliards d'humains. Mais ton iris l'est encore plus. 266 points d'identification. »
7. « Le storytelling active cinq zones du cerveau. Les faits en activent deux. Raconte une histoire si tu veux qu'on retienne. »
8. « La blockchain n'a pas besoin de crypto. C'est un registre immuable. Elle peut tracer du fret, des diplômes, des votes. »
9. « Tes muscles ont une mémoire. Même après dix ans d'arrêt, les noyaux cellulaires restent. La reprise sera toujours plus rapide. »
10. « Un bon UX designer est invisible. Si tu remarques l'interface, c'est qu'elle a échoué. »
11. « Le silence entre les notes fait la musique. Miles Davis jouait moins de notes que les autres. C'était le plus expressif. »
12. « La vitamine D n'est pas une vitamine. C'est une hormone. Et le soleil est ton meilleur fournisseur. »
13. « Le marché du luxe ne vend pas des objets. Il vend de l'exclusion. Ce que tu achètes, c'est ce que les autres n'ont pas. »
14. « Les fractales sont partout : poumons, brocolis, côtes. La nature optimise avec un seul pattern répété à l'infini. »
15. « Un meeting de plus de 30 minutes perd 50% de l'attention des participants. Coupe. Tranche. Va à l'essentiel. »
16. « Le graphène est 200 fois plus résistant que l'acier et pèse presque rien. Un matériau d'un seul atome d'épaisseur. »
17. « Le perfectionnisme n'est pas un avantage. C'est une forme de peur. La peur d'être jugé imparfait. »

### Groupe D (itérations 4)
1. « Le microbiome intestinal pèse deux kilos. C'est plus que ton cerveau. Et il influence tes décisions alimentaires. »
2. « Le ratio 60-30-10 en design : couleur dominante 60%, secondaire 30%, accent 10%. Ça marche pour les intérieurs, les sites, les vidéos. »
3. « Les négociateurs du FBI utilisent le mirroring. Répéter les trois derniers mots de l'autre. Simple. Désarmant. Efficace. »
4. « L'oxygène que tu respires a été produit par des cyanobactéries il y a 2.4 milliards d'années. Tu respires un héritage ancien. »
5. « La dette technique est comme le cholestérol. Un peu, c'est normal. Trop, ça tue le projet. Le refactoring est ton cardiologue. »
6. « Ton cerveau consomme 20% de ton énergie totale. Pour 2% de ta masse corporelle. C'est l'organe le plus gourmand. »
7. « Les marques qui durent n'ont pas de logo tendance. Elles ont un symbole intemporel. La pomme. Le swoosh. Les arches dorées. »
8. « La température de couleur de ta lumière change ta productivité. 5000K le matin, 2700K le soir. Ton corps suit la lumière. »
9. « L'effet Dunning-Kruger : les incompétents se surestiment, les experts se sous-estiment. La connaissance engendre le doute. »
10. « Chaque photo que tu prends avec ton téléphone contient des métadonnées GPS. Ta localisation exacte, horodatée, partageable. »
11. « Le béton est le matériau le plus utilisé sur Terre après l'eau. Et sa production génère 8% des émissions de CO2 mondiales. »
12. « Trois couleurs suffisent pour un brand. Plus de cinq et tu dilues ton identité. La contrainte force la cohérence. »
13. « Les astronautes grandissent de 5 centimètres dans l'espace. Sans gravité, les disques vertébraux se dilatent. Sur Terre, tu te comprimes. »
14. « Le cold email a un taux d'ouverture de 24%. L'objet fait tout le travail. Huit mots max. Une promesse claire. »
15. « Le sel renforce les saveurs sans en être une. Le design fonctionne pareil : les détails invisibles portent l'ensemble. »
16. « La fibre optique transporte des données à la vitesse de la lumière. Un câble sous-marin relie New York à Londres en 60 millisecondes. »
17. « Le biais de confirmation te fait chercher ce qui te donne raison. Tu ne cherches pas la vérité. Tu cherches la validation. »

### Groupe E (itérations 5)
1. « L'ADN humain mesure deux mètres de long. Replié dans un noyau de six micromètres. C'est l'origami le plus dense de l'univers. »
2. « Le whitespace n'est pas du vide. C'est de la respiration visuelle. Les meilleurs designs ont plus de blanc que de contenu. »
3. « La règle des 10 000 heures est un mythe mal interprété. C'est 10 000 heures de pratique DÉLIBÉRÉE. Pas de répétition passive. »
4. « Ton foie se régénère en 300 jours. Ton squelette en 10 ans. Ton corps est un chantier permanent qui ne s'arrête jamais. »
5. « Le product-market fit se ressent avant de se mesurer. Quand les utilisateurs se plaignent que le produit est down, tu l'as trouvé. »
6. « La sueur est inodore. Ce sont les bactéries sur ta peau qui produisent l'odeur en digérant les protéines. »
7. « Un plan financier sans scénario catastrophe n'est pas un plan. C'est un espoir. Le stress-test sépare les amateurs des pros. »
8. « Le feng shui est de l'UX design pour l'espace physique. Flux de circulation, hiérarchie visuelle, points focaux. Même logique. »
9. « Tes os sont plus solides que le béton en compression. Cinq fois plus résistants, pour un cinquième du poids. »
10. « La typographie porte 95% du design web. Et pourtant, c'est la compétence la plus négligée chez les designers juniors. »
11. « L'empire romain avait du béton qui durait 2000 ans. Le nôtre craque en 50. Ils utilisaient des cendres volcaniques. On a oublié. »
12. « Le cerveau traite les images 60 000 fois plus vite que le texte. Montre, ne dis pas. C'est neurologique, pas stylistique. »
13. « Un pixel mort sur ton écran est un transistor grillé. Il y en a 8 millions sur un écran 4K. Un seul meurt, tu ne vois que lui. »
14. « Les champignons communiquent par impulsions électriques souterraines. Un réseau mycélien sous la forêt, comme un internet biologique. »
15. « Le taux de rebond moyen d'un site web est de 47%. La moitié de tes visiteurs partent sans rien faire. L'above-the-fold est roi. »
16. « La soie d'araignée est cinq fois plus résistante que l'acier à poids égal. Et elle est biodégradable. L'ingénierie naturelle bat tout. »
17. « La première impression se forme en 50 millisecondes. Pas secondes. Millisecondes. Ton design doit parler avant le texte. »

---

## Mapping Design → Référence

| # | Design Template | Vidéo Référence | Analyse JSON |
|---|---|---|---|
| 1 | `clinical-scan` | `references/pinterest/clean-brain-modes.mp4` | `clinical-brain-scan.json` |
| 2 | `halftone-editorial` | `references/pinterest/brand-editorial-halftone.mp4` | `brand-editorial-halftone.json` |
| 3 | `crypto-narrator` | `references/pinterest/dark-crypto-narrator.mp4` | `dark-crypto-narrator.json` |
| 4 | `glass-shatter` | `references/pinterest/editorial-shatter.mp4` | `editorial-shatter.json` |
| 5 | `desk-grid` | `references/pinterest/grid-desk-promo.mp4` | `grid-desk-promo.json` |
| 6 | `agency-bold` | `references/pinterest/agency-promo-bold.mp4` | `agency-promo-bold.json` |
| 7 | `pitch-reel` | `references/pinterest/bold-pitch-reel.mp4` | `bold-pitch-reel.json` |
| 8 | `olive-network` | `references/pinterest/olive-agency-promo.mp4` | `olive-agency-promo.json` |
| 9 | `mono-blob` | `references/pinterest/mono-blob-explainer.mp4` | `mono-blob-explainer.json` |
| 10 | `rose-mask` | `references/pinterest/rose-mask-branding.mp4` | `rose-mask-branding.json` |
| 11 | `grid-burst` | `references/pinterest/editorial-grid-burst.mp4` | `editorial-grid-burst.json` |
| 12 | `golden-hustle` | `references/pinterest/golden-hustle-cards.mp4` | `golden-hustle-cards.json` |
| 13 | `velvet-throne` | `references/pinterest/velvet-throne.mp4` | `velvet-throne.json` |
| 14 | `white-gallery` | `references/pinterest/white-gallery-loop.mp4` | `white-gallery-loop.json` |
| 15 | `minimal-brain` | `references/pinterest/clean-brain-modes.mp4` | `clean-brain-modes.json` |
| 16 | `outreach-hud` | `references/pinterest/dark-outreach-hud.mp4` | `dark-outreach-hud.json` |
| 17 | `leather-iris` | `references/pinterest/dark-leather-iris.mp4` | `dark-leather-iris.json` |

---

## Prompt d'Itération — Template Générique

Le prompt ci-dessous est le template. Dans chaque bloc par design (section suivante), les variables `{DESIGN}`, `{ITER}`, `{TRANSCRIPT}`, `{VIDEO_REF}`, `{ANALYSIS_JSON}` sont déjà remplies.

```
Tu vas exécuter l'ITÉRATION {ITER}/5 pour le design "{DESIGN}".

## CONTEXTE
- Design template : src/designs/{DESIGN}.md
- Vidéo de référence : {VIDEO_REF}
- Analyse de référence : references/pinterest/analyses/{ANALYSIS_JSON}
- Itération : {ITER} sur 5

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec cette transcription EXACTE (ne la modifie pas) :
- Design : {DESIGN}
- Transcription : « {TRANSCRIPT} »
- Nom du fichier : {DESIGN}-iter{ITER} (PAS le même nom qu'une itération précédente)

IMPORTANT :
- Crée un NOUVEAU fichier (pas de modification d'un fichier existant)
- Le nom de la composition Remotion doit être unique : {DESIGN}-iter{ITER}
- Utilise un sujet d'image AI DIFFÉRENT de toutes les autres itérations et des autres designs
  → Le template décrit un STYLE visuel, pas un SUJET. Adapte le sujet à la transcription.
- VARIE l'ordre des éléments : si le template liste fond rouge en scène 2, mets-le en scène 4 ou ne le mets pas du tout
- VARIE les layouts : si l'itération précédente avait du texte centré, mets-le à gauche ou en diagonal
- VARIE les entrées : si l'itération précédente utilisait slideInLeft, utilise scaleUp ou fadeIn+rotate

## ÉTAPE 2 — Analyser la vidéo générée (frame par frame)

Après le render, analyse la vidéo générée `out/{DESIGN}-iter{ITER}/v1.mp4` :
1. Extrais au minimum 20 frames réparties sur toute la durée (1 frame toutes les 12 frames environ)
2. Pour CHAQUE frame extraite, note :
   - Composition (placement des éléments, équilibre visuel, respiration)
   - Mouvement (qu'est-ce qui bouge entre cette frame et la suivante)
   - Lisibilité (texte lisible ? contraste suffisant ? safe zones respectées ?)
   - Richesse visuelle (layers visibles, effets post-process, grain, bokeh, parallax)
   - Timing (les éléments apparaissent-ils au bon moment par rapport au texte ?)
3. Note les PATTERNS qui se répètent d'une scène à l'autre (c'est un problème si tout se ressemble)
4. Note les moments "morts" (frames sans mouvement ni changement)

## ÉTAPE 3 — Comparer avec la vidéo de référence

Analyse la vidéo de référence `{VIDEO_REF}` :
1. Extrais 20 frames de la référence aussi
2. Compare point par point :
   - Densité visuelle (combien d'éléments actifs par frame)
   - Dynamisme (variété des mouvements, rythme des transitions)
   - Sophistication des effets (grain, lumière, profondeur de champ)
   - Diversité entre scènes (chaque scène a-t-elle sa propre identité ?)
   - Timing et rythme (les beats visuels tombent-ils aux mêmes moments ?)
3. Identifie les 3 PLUS GRANDS ÉCARTS entre la vidéo générée et la référence
4. Identifie ce que la vidéo générée fait MIEUX que la référence (s'il y en a)

## ÉTAPE 4 — Proposer des améliorations WORKFLOW

ATTENTION : Tu ne modifies PAS le fichier TSX/JSON généré. Tu proposes des changements aux PROMPTS et au WORKFLOW.

Génère un rapport structuré `out/{DESIGN}-iter{ITER}/iteration-report.md` contenant :

### 4.1 — Diagnostic
- Score global /10 (comparé à la référence)
- Top 3 des forces
- Top 3 des faiblesses

### 4.2 — Améliorations proposées (classées par impact)

Pour chaque amélioration, précise EXACTEMENT quel fichier modifier et comment :
- `src/lib/BIBLE.md` — nouvelles règles ou règles à renforcer
- `src/designs/{DESIGN}.md` — ajustements au template
- `.claude/skills/motion-scenario/SKILL.md` — changements au prompt de scénario
- `.claude/skills/motion-animate/SKILL.md` — changements au prompt d'animation
- `src/lib/toolkit.tsx` — nouveaux composants nécessaires
- `src/lib/effects.tsx` — nouveaux effets nécessaires

Format par amélioration :
```
#### Amélioration N : [titre court]
- **Fichier cible** : [chemin]
- **Section** : [section exacte du fichier]
- **Changement** : [description précise — pas vague, pas "améliorer X", mais "ajouter la règle Y qui dit Z"]
- **Pourquoi** : [quel écart avec la référence ça corrige]
- **Impact estimé** : Haut / Moyen / Bas
```

### 4.3 — Anti-patterns détectés
Liste les patterns répétitifs observés qui devraient être cassés :
- Même type d'entrée sur tous les éléments
- Même layout entre les scènes
- Même sujet d'image AI
- Même position du texte
- Même rythme monotone
- etc.

### 4.4 — Résumé en une phrase
Une seule phrase qui capture l'amélioration principale à faire pour la prochaine itération.

## RÈGLES DE CETTE ITÉRATION

1. **UN fichier nouveau** — ne modifie aucun fichier existant des itérations précédentes
2. **UN sujet d'image différent** — adapté à la transcription, pas au template
3. **UN layout différent** — varie par rapport aux itérations précédentes
4. **ZÉRO pattern copié** — si le template dit "scène 1 = titre + fond", tu peux faire "scène 1 = image plein écran"
5. **ZÉRO amélioration appliquée** — tu PROPOSES, tu n'appliques pas
6. **20+ frames analysées** minimum par vidéo
7. **Rapport écrit** dans out/{DESIGN}-iter{ITER}/iteration-report.md
```

---

## Prompts par Design (copier-coller)

Exécute les 5 itérations **une par une**, dans l'ordre. Attends que chaque itération soit terminée avant de lancer la suivante.

---

### 1. CLINICAL-SCAN

**Itération 1 :**
```
Tu vas exécuter l'ITÉRATION 1/5 pour le design "clinical-scan".

## CONTEXTE
- Design template : src/designs/clinical-scan.md
- Vidéo de référence : references/pinterest/clean-brain-modes.mp4
- Analyse de référence : references/pinterest/analyses/clinical-brain-scan.json
- Itération : 1 sur 5

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec :
- Design : clinical-scan
- Transcription : « Le sommeil profond restructure ta mémoire. Chaque nuit, ton cerveau rejoue les moments clés de ta journée pour les ancrer. »
- Nom : clinical-scan-iter1

RÈGLES : nouveau fichier, sujet d'image adapté à la transcription (sommeil/mémoire — PAS un cerveau clinique comme le template), varier l'ordre des scènes et les layouts par rapport au template.

## ÉTAPE 2 — Analyser la vidéo générée frame par frame (20+ frames de out/clinical-scan-iter1/v1.mp4)
## ÉTAPE 3 — Comparer avec references/pinterest/clean-brain-modes.mp4 (20+ frames aussi)
## ÉTAPE 4 — Rapport dans out/clinical-scan-iter1/iteration-report.md (diagnostic, améliorations workflow, anti-patterns, résumé)

Suis le template d'itération complet décrit dans ITERATION-PROMPTS.md.
```

**Itération 2 :**
```
Tu vas exécuter l'ITÉRATION 2/5 pour le design "clinical-scan".

## CONTEXTE
- Design template : src/designs/clinical-scan.md
- Vidéo de référence : references/pinterest/clean-brain-modes.mp4
- Analyse de référence : references/pinterest/analyses/clinical-brain-scan.json
- Rapport itération précédente : out/clinical-scan-iter1/iteration-report.md (LIS-LE D'ABORD)
- Itération : 2 sur 5

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec :
- Design : clinical-scan
- Transcription : « Les abeilles communiquent par la danse. Huit en boucle pour indiquer la direction du pollen. C'est un GPS biologique. »
- Nom : clinical-scan-iter2

RÈGLES : nouveau fichier, sujet d'image = abeilles/danse/nature (PAS le même sujet que iter1), layout différent de iter1.

## ÉTAPES 2-3-4 — Comme le template. Rapport dans out/clinical-scan-iter2/iteration-report.md.
Intègre les apprentissages de iter1 dans ton analyse (qu'est-ce qui s'est amélioré ou non).
```

**Itération 3 :**
```
Tu vas exécuter l'ITÉRATION 3/5 pour le design "clinical-scan".

## CONTEXTE
- Design template : src/designs/clinical-scan.md
- Vidéo de référence : references/pinterest/clean-brain-modes.mp4
- Analyse de référence : references/pinterest/analyses/clinical-brain-scan.json
- Rapports précédents : out/clinical-scan-iter1/iteration-report.md ET out/clinical-scan-iter2/iteration-report.md (LIS LES DEUX)
- Itération : 3 sur 5

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec :
- Design : clinical-scan
- Transcription : « La gravité n'est pas une force. C'est une courbure de l'espace-temps. Einstein l'a prouvé. Newton avait tort, mais utile. »
- Nom : clinical-scan-iter3

RÈGLES : nouveau fichier, sujet d'image = espace/physique/courbure, layout et rythme différents des iter1 et iter2.

## ÉTAPES 2-3-4 — Rapport dans out/clinical-scan-iter3/iteration-report.md. Analyse l'évolution sur 3 itérations.
```

**Itération 4 :**
```
Tu vas exécuter l'ITÉRATION 4/5 pour le design "clinical-scan".

## CONTEXTE
- Design template : src/designs/clinical-scan.md
- Vidéo de référence : references/pinterest/clean-brain-modes.mp4
- Rapports précédents : out/clinical-scan-iter{1,2,3}/iteration-report.md (LIS LES TROIS)
- Itération : 4 sur 5

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec :
- Design : clinical-scan
- Transcription : « Le microbiome intestinal pèse deux kilos. C'est plus que ton cerveau. Et il influence tes décisions alimentaires. »
- Nom : clinical-scan-iter4

RÈGLES : sujet d'image = microbiome/intestin/biologie microscopique. Varier.

## ÉTAPES 2-3-4 — Rapport dans out/clinical-scan-iter4/iteration-report.md. Synthèse des 4 itérations.
```

**Itération 5 :**
```
Tu vas exécuter l'ITÉRATION 5/5 pour le design "clinical-scan".

## CONTEXTE
- Design template : src/designs/clinical-scan.md
- Vidéo de référence : references/pinterest/clean-brain-modes.mp4
- Rapports précédents : out/clinical-scan-iter{1,2,3,4}/iteration-report.md (LIS LES QUATRE)
- Itération : 5 sur 5 — ITÉRATION FINALE

## ÉTAPE 1 — Générer la vidéo

Utilise /motion-from-transcript avec :
- Design : clinical-scan
- Transcription : « L'ADN humain mesure deux mètres de long. Replié dans un noyau de six micromètres. C'est l'origami le plus dense de l'univers. »
- Nom : clinical-scan-iter5

## ÉTAPE FINALE — Synthèse complète

En plus du rapport standard, génère une **SYNTHÈSE FINALE** dans `out/clinical-scan-iter5/final-synthesis.md` :
1. Évolution du score sur 5 itérations
2. Les 5 améliorations workflow les plus impactantes identifiées
3. Les anti-patterns systémiques à corriger dans le pipeline
4. Propositions concrètes de modification des fichiers workflow (avec diff exact si possible)
```

---

### 2. HALFTONE-EDITORIAL

**Itération 1 :**
```
Tu vas exécuter l'ITÉRATION 1/5 pour le design "halftone-editorial".

## CONTEXTE
- Design template : src/designs/halftone-editorial.md
- Vidéo de référence : references/pinterest/brand-editorial-halftone.mp4
- Analyse de référence : references/pinterest/analyses/brand-editorial-halftone.json
- Itération : 1 sur 5

## ÉTAPE 1 — Générer la vidéo
Utilise /motion-from-transcript avec :
- Design : halftone-editorial
- Transcription : « Les algorithmes de recommandation te montrent ce que tu veux voir. Pas ce dont tu as besoin. C'est une cage dorée. »
- Nom : halftone-editorial-iter1

RÈGLES : sujet d'image = algorithmes/cage/surveillance (PAS un magazine halftone classique), varier l'ordre et layouts.

## ÉTAPES 2-3-4 — Suis le template complet. Rapport dans out/halftone-editorial-iter1/iteration-report.md.
```

**Itération 2 :**
```
Itération 2/5 — halftone-editorial
- Transcription : « Un pixel sur ton écran contient trois sous-pixels : rouge, vert, bleu. Ton oeil fusionne les trois. La couleur n'existe pas. »
- Nom : halftone-editorial-iter2
- Sujet d'image : pixels/lumière/couleur
- Rapport précédent : out/halftone-editorial-iter1/iteration-report.md
- Référence : references/pinterest/brand-editorial-halftone.mp4
- Rapport dans out/halftone-editorial-iter2/iteration-report.md
Suis le template complet de ITERATION-PROMPTS.md.
```

**Itération 3 :**
```
Itération 3/5 — halftone-editorial
- Transcription : « Les couleurs chaudes avancent, les froides reculent. C'est la base de toute composition visuelle qui fonctionne. »
- Nom : halftone-editorial-iter3
- Sujet d'image : température de couleur/profondeur
- Rapports précédents : iter1 + iter2
- Rapport dans out/halftone-editorial-iter3/iteration-report.md
```

**Itération 4 :**
```
Itération 4/5 — halftone-editorial
- Transcription : « Le ratio 60-30-10 en design : couleur dominante 60%, secondaire 30%, accent 10%. Ça marche pour les intérieurs, les sites, les vidéos. »
- Nom : halftone-editorial-iter4
- Sujet d'image : proportions/balance/composition
- Rapports précédents : iter1 + iter2 + iter3
- Rapport dans out/halftone-editorial-iter4/iteration-report.md
```

**Itération 5 :**
```
Itération 5/5 FINALE — halftone-editorial
- Transcription : « Le whitespace n'est pas du vide. C'est de la respiration visuelle. Les meilleurs designs ont plus de blanc que de contenu. »
- Nom : halftone-editorial-iter5
- Sujet d'image : espace négatif/minimalisme
- Rapports précédents : iter1-4
- Rapport + SYNTHÈSE FINALE dans out/halftone-editorial-iter5/
```

---

### 3. CRYPTO-NARRATOR

**Itération 1 :**
```
Itération 1/5 — crypto-narrator
- Transcription : « En trois ans, cette boîte est passée de zéro à quarante millions. Le secret ? Ils ont ignoré le marché et écouté leurs utilisateurs. »
- Nom : crypto-narrator-iter1
- Sujet d'image : croissance/startup/ascension (PAS crypto/blockchain)
- Référence : references/pinterest/dark-crypto-narrator.mp4
- Analyse : references/pinterest/analyses/dark-crypto-narrator.json
- Rapport dans out/crypto-narrator-iter1/iteration-report.md
```

**Itération 2 :**
```
Itération 2/5 — crypto-narrator
- Transcription : « Le copywriting tue le bruit. Une phrase claire bat dix slides. Si tu ne peux pas le dire en huit mots, tu ne le comprends pas. »
- Nom : crypto-narrator-iter2
- Sujet d'image : mots/clarté/communication
- Rapport dans out/crypto-narrator-iter2/iteration-report.md
```

**Itération 3 :**
```
Itération 3/5 — crypto-narrator
- Transcription : « Un client satisfait en parle à trois personnes. Un client mécontent en parle à onze. L'asymétrie du bouche-à-oreille. »
- Nom : crypto-narrator-iter3
- Sujet d'image : réseau social/propagation/amplification
- Rapport dans out/crypto-narrator-iter3/iteration-report.md
```

**Itération 4 :**
```
Itération 4/5 — crypto-narrator
- Transcription : « Les négociateurs du FBI utilisent le mirroring. Répéter les trois derniers mots de l'autre. Simple. Désarmant. Efficace. »
- Nom : crypto-narrator-iter4
- Sujet d'image : miroir/psychologie/influence
- Rapport dans out/crypto-narrator-iter4/iteration-report.md
```

**Itération 5 :**
```
Itération 5/5 FINALE — crypto-narrator
- Transcription : « La règle des 10 000 heures est un mythe mal interprété. C'est 10 000 heures de pratique DÉLIBÉRÉE. Pas de répétition passive. »
- Nom : crypto-narrator-iter5
- Sujet d'image : discipline/maîtrise/artisanat
- Rapport + SYNTHÈSE FINALE dans out/crypto-narrator-iter5/
```

---

### 4. GLASS-SHATTER

**Itération 1 :**
```
Itération 1/5 — glass-shatter
- Transcription : « Le café stimule ta dopamine pendant 45 minutes. Ensuite, le crash arrive. Et tu en reprends un autre. Boucle infinie. »
- Nom : glass-shatter-iter1
- Sujet d'image : cycle/boucle/énergie (PAS du verre brisé)
- Référence : references/pinterest/editorial-shatter.mp4
- Analyse : references/pinterest/analyses/editorial-shatter.json
- Rapport dans out/glass-shatter-iter1/iteration-report.md
```

**Itération 2 :**
```
Itération 2/5 — glass-shatter
- Transcription : « L'inflation n'est pas la hausse des prix. C'est la baisse de la valeur de ta monnaie. Nuance fondamentale. »
- Nom : glass-shatter-iter2
- Sujet d'image : monnaie/valeur/érosion
```

**Itération 3 :**
```
Itération 3/5 — glass-shatter
- Transcription : « Le storytelling active cinq zones du cerveau. Les faits en activent deux. Raconte une histoire si tu veux qu'on retienne. »
- Nom : glass-shatter-iter3
- Sujet d'image : narration/connexion neuronale/immersion
```

**Itération 4 :**
```
Itération 4/5 — glass-shatter
- Transcription : « L'oxygène que tu respires a été produit par des cyanobactéries il y a 2.4 milliards d'années. Tu respires un héritage ancien. »
- Nom : glass-shatter-iter4
- Sujet d'image : origines/microscopique/ancien
```

**Itération 5 :**
```
Itération 5/5 FINALE — glass-shatter
- Transcription : « Ton foie se régénère en 300 jours. Ton squelette en 10 ans. Ton corps est un chantier permanent qui ne s'arrête jamais. »
- Nom : glass-shatter-iter5
- Sujet d'image : régénération/construction/corps
- Rapport + SYNTHÈSE FINALE dans out/glass-shatter-iter5/
```

---

### 5. DESK-GRID

**Itération 1 :**
```
Itération 1/5 — desk-grid
- Transcription : « Le design n'est pas de la décoration. C'est un système de décision visuelle. Chaque pixel a une intention. »
- Nom : desk-grid-iter1
- Sujet d'image : système/grille/intention (PAS un bureau/desk littéral)
- Référence : references/pinterest/grid-desk-promo.mp4
- Analyse : references/pinterest/analyses/grid-desk-promo.json
```

**Itération 2 :**
```
Itération 2/5 — desk-grid
- Transcription : « Ton intestin produit 95% de ta sérotonine. Le bonheur commence dans ton ventre. Pas dans ta tête. »
- Nom : desk-grid-iter2
- Sujet d'image : biologie/chimie du bonheur
```

**Itération 3 :**
```
Itération 3/5 — desk-grid
- Transcription : « La blockchain n'a pas besoin de crypto. C'est un registre immuable. Elle peut tracer du fret, des diplômes, des votes. »
- Nom : desk-grid-iter3
- Sujet d'image : traçabilité/chaîne/registre
```

**Itération 4 :**
```
Itération 4/5 — desk-grid
- Transcription : « Ton cerveau consomme 20% de ton énergie totale. Pour 2% de ta masse corporelle. C'est l'organe le plus gourmand. »
- Nom : desk-grid-iter4
- Sujet d'image : énergie/consommation/métabolisme
```

**Itération 5 :**
```
Itération 5/5 FINALE — desk-grid
- Transcription : « Le product-market fit se ressent avant de se mesurer. Quand les utilisateurs se plaignent que le produit est down, tu l'as trouvé. »
- Nom : desk-grid-iter5
- Sujet d'image : adéquation/marché/signal
- Rapport + SYNTHÈSE FINALE dans out/desk-grid-iter5/
```

---

### 6. AGENCY-BOLD

**Itération 1 :**
```
Itération 1/5 — agency-bold
- Transcription : « Ta posture change ta biochimie. Deux minutes debout, épaules ouvertes, et ton cortisol baisse de vingt pourcent. »
- Nom : agency-bold-iter1
- Sujet d'image : posture/corps/puissance (PAS un branding agency)
- Référence : references/pinterest/agency-promo-bold.mp4
- Analyse : references/pinterest/analyses/agency-promo-bold.json
```

**Itération 2 :**
```
Itération 2/5 — agency-bold
- Transcription : « Les startups qui pivotent survivent. Celles qui s'entêtent meurent. La flexibilité bat la vision à chaque fois. »
- Nom : agency-bold-iter2
- Sujet d'image : pivot/adaptation/survie
```

**Itération 3 :**
```
Itération 3/5 — agency-bold
- Transcription : « Tes muscles ont une mémoire. Même après dix ans d'arrêt, les noyaux cellulaires restent. La reprise sera toujours plus rapide. »
- Nom : agency-bold-iter3
- Sujet d'image : mémoire musculaire/cellules/persistance
```

**Itération 4 :**
```
Itération 4/5 — agency-bold
- Transcription : « Les marques qui durent n'ont pas de logo tendance. Elles ont un symbole intemporel. La pomme. Le swoosh. Les arches dorées. »
- Nom : agency-bold-iter4
- Sujet d'image : icônes/symboles/permanence
```

**Itération 5 :**
```
Itération 5/5 FINALE — agency-bold
- Transcription : « La sueur est inodore. Ce sont les bactéries sur ta peau qui produisent l'odeur en digérant les protéines. »
- Nom : agency-bold-iter5
- Sujet d'image : bactéries/microscopique/biologie
- Rapport + SYNTHÈSE FINALE dans out/agency-bold-iter5/
```

---

### 7. PITCH-REEL

**Itération 1 :**
```
Itération 1/5 — pitch-reel
- Transcription : « L'eau représente soixante pourcent de ton corps. Mais tu n'en bois jamais assez. C'est le nutriment le plus négligé. »
- Nom : pitch-reel-iter1
- Sujet d'image : eau/hydratation/fluide (PAS un pitch deck)
- Référence : references/pinterest/bold-pitch-reel.mp4
- Analyse : references/pinterest/analyses/bold-pitch-reel.json
```

**Itération 2 :**
```
Itération 2/5 — pitch-reel
- Transcription : « Le noir absolu n'existe pas dans la nature. Même l'espace a un fond de rayonnement cosmique. Tout émet de la lumière. »
- Nom : pitch-reel-iter2
- Sujet d'image : lumière/obscurité/cosmos
```

**Itération 3 :**
```
Itération 3/5 — pitch-reel
- Transcription : « Ton empreinte digitale est unique parmi 8 milliards d'humains. Mais ton iris l'est encore plus. 266 points d'identification. »
- Nom : pitch-reel-iter3
- Sujet d'image : identité/biométrie/unicité
```

**Itération 4 :**
```
Itération 4/5 — pitch-reel
- Transcription : « La température de couleur de ta lumière change ta productivité. 5000K le matin, 2700K le soir. Ton corps suit la lumière. »
- Nom : pitch-reel-iter4
- Sujet d'image : lumière artificielle/circadien/productivité
```

**Itération 5 :**
```
Itération 5/5 FINALE — pitch-reel
- Transcription : « Un plan financier sans scénario catastrophe n'est pas un plan. C'est un espoir. Le stress-test sépare les amateurs des pros. »
- Nom : pitch-reel-iter5
- Sujet d'image : risque/stress/planification
- Rapport + SYNTHÈSE FINALE dans out/pitch-reel-iter5/
```

---

### 8. OLIVE-NETWORK

**Itération 1 :**
```
Itération 1/5 — olive-network
- Transcription : « Les meilleurs vendeurs ne vendent pas. Ils posent des questions. Et ils écoutent la réponse. Vraiment. »
- Nom : olive-network-iter1
- Sujet d'image : écoute/conversation/connexion humaine (PAS un réseau olive)
- Référence : references/pinterest/olive-agency-promo.mp4
- Analyse : references/pinterest/analyses/olive-agency-promo.json
```

**Itération 2 :**
```
Itération 2/5 — olive-network
- Transcription : « Quatre secondes. C'est le temps que tu as pour capter l'attention. Après, le scroll continue. Sans toi. »
- Nom : olive-network-iter2
- Sujet d'image : attention/temps/urgence
```

**Itération 3 :**
```
Itération 3/5 — olive-network
- Transcription : « Les données ne mentent pas. Mais elles peuvent être présentées pour dire n'importe quoi. La statistique est un outil politique. »
- Nom : olive-network-iter3
- Sujet d'image : données/manipulation/vérité
```

**Itération 4 :**
```
Itération 4/5 — olive-network
- Transcription : « L'effet Dunning-Kruger : les incompétents se surestiment, les experts se sous-estiment. La connaissance engendre le doute. »
- Nom : olive-network-iter4
- Sujet d'image : confiance/compétence/paradoxe
```

**Itération 5 :**
```
Itération 5/5 FINALE — olive-network
- Transcription : « Le feng shui est de l'UX design pour l'espace physique. Flux de circulation, hiérarchie visuelle, points focaux. Même logique. »
- Nom : olive-network-iter5
- Sujet d'image : espace/flux/organisation
- Rapport + SYNTHÈSE FINALE dans out/olive-network-iter5/
```

---

### 9. MONO-BLOB

**Itération 1 :**
```
Itération 1/5 — mono-blob
- Transcription : « La lumière bleue de ton écran trompe ton horloge interne. Ton corps pense qu'il fait jour à minuit. »
- Nom : mono-blob-iter1
- Sujet d'image : lumière/nuit/horloge biologique (PAS un blob)
- Référence : references/pinterest/mono-blob-explainer.mp4
- Analyse : references/pinterest/analyses/mono-blob-explainer.json
```

**Itération 2 :**
```
Itération 2/5 — mono-blob
- Transcription : « La musique à 432 hertz synchronise tes ondes cérébrales. Mozart le savait. La science le confirme maintenant. »
- Nom : mono-blob-iter2
- Sujet d'image : fréquence/ondes/musique
```

**Itération 3 :**
```
Itération 3/5 — mono-blob
- Transcription : « Un bon UX designer est invisible. Si tu remarques l'interface, c'est qu'elle a échoué. »
- Nom : mono-blob-iter3
- Sujet d'image : invisibilité/interface/transparence
```

**Itération 4 :**
```
Itération 4/5 — mono-blob
- Transcription : « Chaque photo que tu prends avec ton téléphone contient des métadonnées GPS. Ta localisation exacte, horodatée, partageable. »
- Nom : mono-blob-iter4
- Sujet d'image : localisation/données cachées/surveillance
```

**Itération 5 :**
```
Itération 5/5 FINALE — mono-blob
- Transcription : « Tes os sont plus solides que le béton en compression. Cinq fois plus résistants, pour un cinquième du poids. »
- Nom : mono-blob-iter5
- Sujet d'image : os/structure/résistance
- Rapport + SYNTHÈSE FINALE dans out/mono-blob-iter5/
```

---

### 10. ROSE-MASK

**Itération 1 :**
```
Itération 1/5 — rose-mask
- Transcription : « Chaque entreprise qui domine son marché a un point commun : elle a créé une catégorie, pas un produit. »
- Nom : rose-mask-iter1
- Sujet d'image : catégorie/domination/innovation (PAS un masque rose)
- Référence : references/pinterest/rose-mask-branding.mp4
- Analyse : references/pinterest/analyses/rose-mask-branding.json
```

**Itération 2 :**
```
Itération 2/5 — rose-mask
- Transcription : « Chaque notification déclenche un micro-pic de cortisol. Cinquante notifications par jour, c'est cinquante mini-stress. »
- Nom : rose-mask-iter2
- Sujet d'image : notifications/stress/technologie
```

**Itération 3 :**
```
Itération 3/5 — rose-mask
- Transcription : « Le silence entre les notes fait la musique. Miles Davis jouait moins de notes que les autres. C'était le plus expressif. »
- Nom : rose-mask-iter3
- Sujet d'image : silence/musique/minimalisme
```

**Itération 4 :**
```
Itération 4/5 — rose-mask
- Transcription : « Le cold email a un taux d'ouverture de 24%. L'objet fait tout le travail. Huit mots max. Une promesse claire. »
- Nom : rose-mask-iter4
- Sujet d'image : email/communication/impact
```

**Itération 5 :**
```
Itération 5/5 FINALE — rose-mask
- Transcription : « La typographie porte 95% du design web. Et pourtant, c'est la compétence la plus négligée chez les designers juniors. »
- Nom : rose-mask-iter5
- Sujet d'image : typographie/lettres/craft
- Rapport + SYNTHÈSE FINALE dans out/rose-mask-iter5/
```

---

### 11. GRID-BURST

**Itération 1 :**
```
Itération 1/5 — grid-burst
- Transcription : « Le stress chronique rétrécit ton hippocampe. Littéralement. Ton cerveau perd du volume quand tu ne gères pas ta charge mentale. »
- Nom : grid-burst-iter1
- Sujet d'image : stress/rétrécissement/pression (PAS une grille qui éclate)
- Référence : references/pinterest/editorial-grid-burst.mp4
- Analyse : references/pinterest/analyses/editorial-grid-burst.json
```

**Itération 2 :**
```
Itération 2/5 — grid-burst
- Transcription : « Le papier a été inventé en Chine il y a 2000 ans. Mais l'imprimerie de Gutenberg a changé le monde 1400 ans plus tard. Le timing est tout. »
- Nom : grid-burst-iter2
- Sujet d'image : timing/invention/moment décisif
```

**Itération 3 :**
```
Itération 3/5 — grid-burst
- Transcription : « Le magnésium régule 300 réactions enzymatiques dans ton corps. Et 80% de la population en manque. »
- Nom : grid-burst-iter3
- Sujet d'image : minéraux/chimie/carence
```

**Itération 4 :**
```
Itération 4/5 — grid-burst
- Transcription : « Le béton est le matériau le plus utilisé sur Terre après l'eau. Et sa production génère 8% des émissions de CO2 mondiales. »
- Nom : grid-burst-iter4
- Sujet d'image : construction/industrie/impact
```

**Itération 5 :**
```
Itération 5/5 FINALE — grid-burst
- Transcription : « L'empire romain avait du béton qui durait 2000 ans. Le nôtre craque en 50. Ils utilisaient des cendres volcaniques. On a oublié. »
- Nom : grid-burst-iter5
- Sujet d'image : durabilité/ancien vs moderne/sagesse perdue
- Rapport + SYNTHÈSE FINALE dans out/grid-burst-iter5/
```

---

### 12. GOLDEN-HUSTLE

**Itération 1 :**
```
Itération 1/5 — golden-hustle
- Transcription : « Trois règles pour pitcher : un problème clair, une solution simple, un chiffre qui frappe. Le reste, c'est du bruit. »
- Nom : golden-hustle-iter1
- Sujet d'image : présentation/clarté/impact (PAS du gold/hustle littéral)
- Référence : references/pinterest/golden-hustle-cards.mp4
- Analyse : references/pinterest/analyses/golden-hustle-cards.json
```

**Itération 2 :**
```
Itération 2/5 — golden-hustle
- Transcription : « Un développeur senior écrit moins de code qu'un junior. Il supprime plus. La qualité, c'est ce que tu enlèves. »
- Nom : golden-hustle-iter2
- Sujet d'image : soustraction/épuration/expertise
```

**Itération 3 :**
```
Itération 3/5 — golden-hustle
- Transcription : « La vitamine D n'est pas une vitamine. C'est une hormone. Et le soleil est ton meilleur fournisseur. »
- Nom : golden-hustle-iter3
- Sujet d'image : soleil/hormone/santé
```

**Itération 4 :**
```
Itération 4/5 — golden-hustle
- Transcription : « Trois couleurs suffisent pour un brand. Plus de cinq et tu dilues ton identité. La contrainte force la cohérence. »
- Nom : golden-hustle-iter4
- Sujet d'image : contrainte/palette/identité
```

**Itération 5 :**
```
Itération 5/5 FINALE — golden-hustle
- Transcription : « Le cerveau traite les images 60 000 fois plus vite que le texte. Montre, ne dis pas. C'est neurologique, pas stylistique. »
- Nom : golden-hustle-iter5
- Sujet d'image : image vs texte/cognition/vitesse
- Rapport + SYNTHÈSE FINALE dans out/golden-hustle-iter5/
```

---

### 13. VELVET-THRONE

**Itération 1 :**
```
Itération 1/5 — velvet-throne
- Transcription : « Le jeûne intermittent active l'autophagie. Tes cellules recyclent leurs déchets. C'est le nettoyage interne de ton corps. »
- Nom : velvet-throne-iter1
- Sujet d'image : cellules/recyclage/purification (PAS un trône en velours)
- Référence : references/pinterest/velvet-throne.mp4
- Analyse : references/pinterest/analyses/velvet-throne.json
```

**Itération 2 :**
```
Itération 2/5 — velvet-throne
- Transcription : « L'acier est plus résistant que le diamant en flexion. La dureté et la résistance sont deux choses différentes. »
- Nom : velvet-throne-iter2
- Sujet d'image : matériaux/force/flexibilité
```

**Itération 3 :**
```
Itération 3/5 — velvet-throne
- Transcription : « Le marché du luxe ne vend pas des objets. Il vend de l'exclusion. Ce que tu achètes, c'est ce que les autres n'ont pas. »
- Nom : velvet-throne-iter3
- Sujet d'image : exclusivité/rareté/désir
```

**Itération 4 :**
```
Itération 4/5 — velvet-throne
- Transcription : « Le sel renforce les saveurs sans en être une. Le design fonctionne pareil : les détails invisibles portent l'ensemble. »
- Nom : velvet-throne-iter4
- Sujet d'image : subtilité/invisible/exhausteur
```

**Itération 5 :**
```
Itération 5/5 FINALE — velvet-throne
- Transcription : « Un pixel mort sur ton écran est un transistor grillé. Il y en a 8 millions sur un écran 4K. Un seul meurt, tu ne vois que lui. »
- Nom : velvet-throne-iter5
- Sujet d'image : défaut/attention/perfection
- Rapport + SYNTHÈSE FINALE dans out/velvet-throne-iter5/
```

---

### 14. WHITE-GALLERY

**Itération 1 :**
```
Itération 1/5 — white-gallery
- Transcription : « Un bon logo fonctionne en noir et blanc, à 16 pixels, et retourné. Si ça marche encore, c'est un bon logo. »
- Nom : white-gallery-iter1
- Sujet d'image : logo/réduction/essentiel (PAS une galerie blanche)
- Référence : references/pinterest/white-gallery-loop.mp4
- Analyse : references/pinterest/analyses/white-gallery-loop.json
```

**Itération 2 :**
```
Itération 2/5 — white-gallery
- Transcription : « Le marché de l'attention est saturé. La seule monnaie qui reste, c'est la confiance. Et elle se construit lentement. »
- Nom : white-gallery-iter2
- Sujet d'image : confiance/valeur/lenteur
```

**Itération 3 :**
```
Itération 3/5 — white-gallery
- Transcription : « Les fractales sont partout : poumons, brocolis, côtes. La nature optimise avec un seul pattern répété à l'infini. »
- Nom : white-gallery-iter3
- Sujet d'image : fractales/nature/répétition organique
```

**Itération 4 :**
```
Itération 4/5 — white-gallery
- Transcription : « Les astronautes grandissent de 5 centimètres dans l'espace. Sans gravité, les disques vertébraux se dilatent. Sur Terre, tu te comprimes. »
- Nom : white-gallery-iter4
- Sujet d'image : espace/corps/apesanteur
```

**Itération 5 :**
```
Itération 5/5 FINALE — white-gallery
- Transcription : « Les champignons communiquent par impulsions électriques souterraines. Un réseau mycélien sous la forêt, comme un internet biologique. »
- Nom : white-gallery-iter5
- Sujet d'image : mycélium/réseau/communication souterraine
- Rapport + SYNTHÈSE FINALE dans out/white-gallery-iter5/
```

---

### 15. MINIMAL-BRAIN

**Itération 1 :**
```
Itération 1/5 — minimal-brain
- Transcription : « La procrastination n'est pas de la paresse. C'est une stratégie d'évitement émotionnel. Tu fuis l'inconfort, pas la tâche. »
- Nom : minimal-brain-iter1
- Sujet d'image : évitement/émotion/fuite (PAS un cerveau)
- Référence : references/pinterest/clean-brain-modes.mp4
- Analyse : references/pinterest/analyses/clean-brain-modes.json
```

**Itération 2 :**
```
Itération 2/5 — minimal-brain
- Transcription : « Tes pupilles se dilatent quand tu regardes quelqu'un que tu aimes. C'est involontaire. Le corps ne ment jamais. »
- Nom : minimal-brain-iter2
- Sujet d'image : yeux/dilatation/vérité corporelle
```

**Itération 3 :**
```
Itération 3/5 — minimal-brain
- Transcription : « Un meeting de plus de 30 minutes perd 50% de l'attention des participants. Coupe. Tranche. Va à l'essentiel. »
- Nom : minimal-brain-iter3
- Sujet d'image : temps/attention/coupure
```

**Itération 4 :**
```
Itération 4/5 — minimal-brain
- Transcription : « La fibre optique transporte des données à la vitesse de la lumière. Un câble sous-marin relie New York à Londres en 60 millisecondes. »
- Nom : minimal-brain-iter4
- Sujet d'image : câble/connexion/vitesse
```

**Itération 5 :**
```
Itération 5/5 FINALE — minimal-brain
- Transcription : « Le taux de rebond moyen d'un site web est de 47%. La moitié de tes visiteurs partent sans rien faire. L'above-the-fold est roi. »
- Nom : minimal-brain-iter5
- Sujet d'image : web/abandon/première impression
- Rapport + SYNTHÈSE FINALE dans out/minimal-brain-iter5/
```

---

### 16. OUTREACH-HUD

**Itération 1 :**
```
Itération 1/5 — outreach-hud
- Transcription : « Le bitcoin n'est pas une monnaie. C'est un protocole de consensus distribué. La monnaie, c'est juste l'application la plus visible. »
- Nom : outreach-hud-iter1
- Sujet d'image : protocole/consensus/réseau distribué (PAS un HUD)
- Référence : references/pinterest/dark-outreach-hud.mp4
- Analyse : references/pinterest/analyses/dark-outreach-hud.json
```

**Itération 2 :**
```
Itération 2/5 — outreach-hud
- Transcription : « L'hydrogène est l'élément le plus abondant de l'univers. Et c'est aussi le plus simple. Un proton, un électron. C'est tout. »
- Nom : outreach-hud-iter2
- Sujet d'image : atome/simplicité/abondance
```

**Itération 3 :**
```
Itération 3/5 — outreach-hud
- Transcription : « Le graphène est 200 fois plus résistant que l'acier et pèse presque rien. Un matériau d'un seul atome d'épaisseur. »
- Nom : outreach-hud-iter3
- Sujet d'image : nanotechnologie/matériau/ultra-fin
```

**Itération 4 :**
```
Itération 4/5 — outreach-hud
- Transcription : « La dette technique est comme le cholestérol. Un peu, c'est normal. Trop, ça tue le projet. Le refactoring est ton cardiologue. »
- Nom : outreach-hud-iter4
- Sujet d'image : santé de code/dette/maintenance
```

**Itération 5 :**
```
Itération 5/5 FINALE — outreach-hud
- Transcription : « La soie d'araignée est cinq fois plus résistante que l'acier à poids égal. Et elle est biodégradable. L'ingénierie naturelle bat tout. »
- Nom : outreach-hud-iter5
- Sujet d'image : araignée/soie/ingénierie naturelle
- Rapport + SYNTHÈSE FINALE dans out/outreach-hud-iter5/
```

---

### 17. LEATHER-IRIS

**Itération 1 :**
```
Itération 1/5 — leather-iris
- Transcription : « Ta voix change quand tu mens. Le micro-tremblement augmente. L'IA le détecte maintenant avec 94% de précision. »
- Nom : leather-iris-iter1
- Sujet d'image : voix/vibration/détection (PAS un iris en cuir)
- Référence : references/pinterest/dark-leather-iris.mp4
- Analyse : references/pinterest/analyses/dark-leather-iris.json
```

**Itération 2 :**
```
Itération 2/5 — leather-iris
- Transcription : « Le syndrome de l'imposteur touche 70% des gens performants. Plus tu es compétent, plus tu doutes. Paradoxe cruel. »
- Nom : leather-iris-iter2
- Sujet d'image : doute/masque/performance
```

**Itération 3 :**
```
Itération 3/5 — leather-iris
- Transcription : « Le perfectionnisme n'est pas un avantage. C'est une forme de peur. La peur d'être jugé imparfait. »
- Nom : leather-iris-iter3
- Sujet d'image : perfection/peur/jugement
```

**Itération 4 :**
```
Itération 4/5 — leather-iris
- Transcription : « Le biais de confirmation te fait chercher ce qui te donne raison. Tu ne cherches pas la vérité. Tu cherches la validation. »
- Nom : leather-iris-iter4
- Sujet d'image : biais/bulle/validation
```

**Itération 5 :**
```
Itération 5/5 FINALE — leather-iris
- Transcription : « La première impression se forme en 50 millisecondes. Pas secondes. Millisecondes. Ton design doit parler avant le texte. »
- Nom : leather-iris-iter5
- Sujet d'image : vitesse/perception/instant
- Rapport + SYNTHÈSE FINALE dans out/leather-iris-iter5/
```

---

## Synthèse Globale (après les 17 designs)

Après avoir terminé les 5 itérations des 17 designs, génère une **MÉGA-SYNTHÈSE** dans `out/MEGA-SYNTHESIS.md` :

1. **Score moyen par design** — évolution iter1 → iter5
2. **Top 10 améliorations workflow** les plus fréquemment identifiées
3. **Anti-patterns systémiques** récurrents dans le pipeline
4. **Modifications prioritaires** aux fichiers :
   - `src/lib/BIBLE.md`
   - `.claude/skills/motion-scenario/SKILL.md`
   - `.claude/skills/motion-animate/SKILL.md`
   - `src/lib/toolkit.tsx`
   - `src/lib/effects.tsx`
5. **Nouvelles règles** à ajouter au workflow
6. **Patterns à interdire** explicitement

Cette synthèse est le livrable final. C'est elle qui guide les modifications réelles du pipeline.
