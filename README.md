# Neurobehavioral Response Tracker V2

A browser-based tool for OT, PT and SLP clinicians to log neurobehavioral responses (stimulus trials, command following, vitals and separately administered CRS-R scores) and see whether a patient's responses change from session to session.

> **Test build: demo data only.** Patients get generated codes (e.g. `DEMO-7F3K`); there are no name or initials fields. Everything is stored in the tester's own browser (IndexedDB). Nothing is sent anywhere. The app is descriptive, not diagnostic, and is not a CRS-R substitute.

## For testers

- **Export:** Settings & Data → *Export all (JSON)*, or *Export CSV + data dictionary (.zip)*. Each patient page also has *Export patient*.
- **Import:** Settings & Data → *Import*. Files are fully validated before anything is written, with a preview first.
- **Clear:** Settings & Data → *Clear my local data*. This removes only this app's data; the V1 prototype and other sites are untouched.
- **Try it quickly:** *Load sample patient* adds a fictional patient with 8 sessions so you can see the Trends view.
- **Keyboard:** press `?` anywhere for shortcuts. In the trial composer, use Tab between groups, the arrow keys within a group, and Enter to save.

Some hospital computers erase browser data at log-off. Export before you finish.

## Development

```bash
npm install
npm run dev          # http://localhost:5173/Neurobehavioral-Tracker-V2/
npm test             # unit tests (Vitest)
npm run build        # type-check + production build to dist/
npm run test:e2e     # browser tests (Playwright) against the built app
```

## Architecture

Every layer is separate, so a change to one screen or word list doesn't ripple through the app.

```
src/
  domain/vocab/      Word lists: stimuli, sites, responses, commands, confounders, vitals, CRS-R.
                     Edit these to change clinical vocabulary; no UI changes needed.
  domain/schemas/    Zod schemas, one file per entity. The single source of truth for validation,
                     import checks and the data dictionary.
  domain/            Derived fields (derive.ts) and session metrics (metrics.ts).
  db/                Dexie (IndexedDB) database, repository with audit trail, query hooks.
  lib/data-io/       Export JSON/CSV, import, clear, V1 migration, sample data, data dictionary.
  lib/               Preferences, storage checks, formatting.
  components/        Shared app components (ChoiceGroup, ErrorSummary, ConfirmDialog…).
  components/ui/     shadcn/ui components (React Aria base), owned by this repo.
  features/<area>/   One folder per screen area, each split into small components:
                     patients, sessions, stimuli, commands, vitals, crsr, trends, summary, settings.
  app/               Shell, routes (hash routing for GitHub Pages), layout.
```

Key rules:

- All writes go through `db/repo.ts`, which validates against the schema and writes an `AuditEvent` in the same transaction. Deletes are soft (undoable).
- Storage is namespaced (`nbrt-v2` database, `nbrt-v2:` localStorage keys) because every GitHub Pages project on the account shares one origin. Never call `localStorage.clear()`.
- Response definitions and the stimulus → site map are **draft wording pending clinical review**. They live in `src/domain/vocab/responses.ts` and `sites.ts`.

## Deploying to GitHub Pages

1. Create the GitHub repository `Neurobehavioral-Tracker-V2` and push this folder to `main`.
2. In the repository, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Every push to `main` runs type-check, lint, unit tests, a build and browser tests in Chromium, Firefox and WebKit, then deploys. A failing test blocks the deploy.

The site is served at `https://wmaitre1.github.io/Neurobehavioral-Tracker-V2/`. (V1 lives on a different account, so the in-app "Import V1 demo data" option won't appear there; it only works when V1 and V2 share an origin.) If the repository has a different name, the workflow sets the base path from it automatically.
