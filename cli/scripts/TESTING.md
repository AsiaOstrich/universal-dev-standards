# UDS CLI Testing

Run these from `cli/`.

| What | Command |
|------|---------|
| Quick check while developing | `npm run test:quick` |
| Unit tests | `npm run test:unit` |
| End-to-end tests | `npm run test:e2e` |
| Everything | `npm test` |
| Lint | `npm run lint` |
| Exports that no code uses | `npm run check:unused-exports` |

After editing `src/core/`, run its tests alone:

```bash
npm test -- tests/unit/core/
```

`git commit` in this repository runs two hooks: `.husky/pre-commit` (lint, unit tests, sync
checks) and `.husky/commit-msg`, which refuses a message that `commitlint` refuses. The second one
needs the repository-root packages: run `npm ci` in the repository root once.
