# Contributing

## Branches

| Branch        | Who    | Purpose                                                     |
| ------------- | ------ | ----------------------------------------------------------- |
| `main`        | intern | Milestone work; only changes through reviewed pull requests |
| `demo`        | lead   | Fast build of the plan; `main` is merged in each milestone  |
| `feat/<name>` | anyone | Short-lived branch for one change, PR into `main` or `demo` |

Each milestone on `demo` ends with a pull request into `main`. Review it, run it locally,
and answer that milestone's questions in `next.txt` before it is merged.

## Before you open a pull request

```bash
npm run lint        # ESLint (Nuxt rules)
npm run typecheck   # vue-tsc via nuxi
npm test            # Vitest
npm run build       # must finish with 0 errors
```

CI runs the same steps on every pull request. A red check blocks the merge.

Formatting: Prettier settings are in `.prettierrc.json`. Format the files you change
(`npx prettier --write <files>` or format-on-save in your editor). We are not reformatting the
whole repo yet, to avoid merge conflicts.

## Commit messages

Short summary line in the imperative, optional body explaining **why**:

```
fix: keep site running when Supabase keys are missing

The module created its client on every render, so every page returned 500.
```

Prefixes: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `ci`.

## Pull request checklist

- [ ] Works in light and dark mode, on mobile and desktop
- [ ] View Page Source shows full HTML, `<title>` and meta tags
- [ ] No secrets committed (`.env` stays local)
- [ ] Tests added or updated for new logic
- [ ] PLAN.md or an ADR updated if a decision changed
