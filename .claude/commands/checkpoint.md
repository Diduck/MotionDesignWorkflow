---
description: "Sauvegarder l'état de la session pour pouvoir reprendre plus tard"
---

# Checkpoint

Sauvegarde l'état actuel du travail.

## Process

1. `git status` — liste les fichiers modifiés
2. `git stash` avec un message descriptif si demandé
3. Ou `git add` + `git commit` avec un message WIP

## Output

```
Checkpoint créé :
- Fichiers modifiés : 3
- Fichiers non trackés : 1
- Action : commit WIP "wip: [description]"
- Pour reprendre : les fichiers sont dans le dernier commit
```
