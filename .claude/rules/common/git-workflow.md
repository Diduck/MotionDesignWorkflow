---
paths:
  - "**/*"
---

# Git Workflow

## Conventional Commits

```
feat: add new video component HormoneV1
fix: correct Z-layer parallax in CashflowErreurV6
refactor: extract camera shake into toolkit
chore: update remotion to 4.0.435
docs: add arc motion examples to BIBLE.md
```

## Règles

- Un commit = un changement logique
- Message en anglais, impératif présent
- Jamais de commit avec des erreurs TypeScript
- Jamais de commit de fichiers sensibles (.env, credentials)
- Jamais de force push sur master
