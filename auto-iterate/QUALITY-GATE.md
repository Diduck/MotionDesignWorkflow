# Quality Gate — Auto-Iterate Workflow Protection

## Principe
Avant toute modification du workflow (prompts, orchestrator, scorer, etc.),
Claude Code doit :

1. **Lire les rapports** dans `auto-iterate/reports/`
2. **Identifier le pattern d'échec** (pas juste le symptôme)
3. **Proposer un changement** clair et ciblé
4. **Backup** les fichiers modifiés via git commit
5. **Appliquer** le changement
6. **Relancer** et vérifier que ça améliore

## Fichiers protégés (toujours commiter avant modification)
- `auto-iterate/orchestrator.py`
- `auto-iterate/api_context.py`
- `auto-iterate/scorer.py`
- `auto-iterate/server.py`
- `src/lib/toolkit.tsx`
- `src/lib/effects.tsx`

## Comment déclencher
L'utilisateur dit : "analyse les rapports et améliore le workflow"
Claude Code :
1. Lit `auto-iterate/reports/{design}-summary.md`
2. Lit les rapports d'échec individuels
3. Identifie les causes racines récurrentes
4. Modifie le code/prompts en conséquence
5. Commit les changements avec `fix: <description>`
