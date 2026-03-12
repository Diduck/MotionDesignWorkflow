---
paths:
  - "**/*"
---

# Development Workflow

## Ordre des opérations

1. **Research** — Lis les fichiers pertinents avant de coder
2. **Plan** — Structure l'approche (scènes, composants, timing)
3. **Implement** — Code en suivant le framework BIBLE.md (CashflowErreurV6.tsx comme référence structurelle)
4. **Verify** — `npx tsc --noEmit` + vérification BIBLE compliance
5. **Commit** — Conventional commits (`feat:`, `fix:`, `refactor:`)

## Règles

- Ne jamais coder sans avoir lu BIBLE.md pour les vidéos
- Ne jamais modifier toolkit.tsx ou effects.tsx sans vérifier les usages existants
- Toujours vérifier Root.tsx après création d'une nouvelle vidéo
- Un commit par changement logique
