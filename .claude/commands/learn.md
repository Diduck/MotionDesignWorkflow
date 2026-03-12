---
description: "Extraire les patterns réutilisables de la session en cours"
---

# Learn

Analyse la session en cours et extrait les patterns réutilisables.

## Process

1. Regarde les fichiers modifiés dans la session (`git diff`)
2. Identifie les patterns qui pourraient être :
   - Un nouveau composant toolkit
   - Un nouvel effect
   - Une technique d'animation documentable
   - Un design pattern réutilisable

3. Pour chaque pattern trouvé, propose :
   - **Extraction vers toolkit.tsx** si c'est un text reveal ou motion path
   - **Extraction vers effects.tsx** si c'est un effet visuel
   - **Documentation dans BIBLE.md** si c'est un nouveau principe
   - **Nouveau skill** si c'est un workflow complet

4. Demande confirmation avant d'extraire

## Output

```
Patterns détectés dans cette session :

1. 🔧 [Extractable] Composant "WavyText" dans CashflowV7.tsx
   → Proposé : ajouter à toolkit.tsx comme composant réutilisable

2. 📖 [Documentable] Pattern de camera shake asymétrique
   → Proposé : ajouter section dans BIBLE.md

3. ⏭️ [Trop spécifique] Layout en Z avec overlay gradient
   → Pas d'extraction (usage unique)
```
