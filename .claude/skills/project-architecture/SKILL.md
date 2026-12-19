---
name: project-architecture
description: >-
  Entry point of the project skill tree. Describes the code architecture of the project — how the
  codebase is physically structured and wired (entrypoints, layers, main flows, shared packages, data
  layer) — and indexes every other project-* skill. Use to understand how the app is built, trace where
  a request flows, locate which layer/file owns a concern, or find the skill for a subsystem. Triggers on
  "architecture", "how is the code structured", "where does X live", "layers", "request flow", "startup
  sequence", "which skill".
---

# project — Code Architecture

Root of the project skill tree. The app targets **Legendary: A DC Deck Building Game** (Upper Deck,
2026) — not the Marvel game; the first version used Marvel data and was switched to DC. Where a subsystem has its own detailed skill, this links to it;
otherwise it points at the code. To add or fix skills, follow [[project-skill-maintenance]].

Stack: **client-only PWA** — React 19 + TypeScript + Vite, tests with Vitest. No backend, no network
calls: card data is bundled as TS modules, state persists in `localStorage`. Installable on a phone
("Add to home screen") via `public/manifest.webmanifest` + `public/sw.js`. Build output in `dist/` is
static (Vite `base: './'`), so it can be hosted anywhere (e.g. GitHub Pages).

---

## Process layout

| Path | Layer |
|---|---|
| `index.html`, `src/main.tsx` | Entrypoint: mounts `<App/>`, registers the service worker in prod builds only. |
| `src/data/` | Card catalogue (sets, masterminds, schemes…) + types → [[project-card-data]] |
| `src/generator/` | Pure setup-drawing engine, player-count rules, RNG, tests → [[project-setup-generator]] |
| `src/ui/` | React screens (`App.tsx`, `HomeScreen.tsx`, `RunScreen.tsx`, `HistoryScreen.tsx`, `SetupView.tsx`), navigation/history/backup (`nav.ts`, `history.ts`, `backup.ts`, `persist.ts`) → [[project-history]], `storage.ts` (localStorage), `styles.css`; card look (`art.ts`, `Emblem.tsx`, `customArt.ts`) → [[project-ui-cards]] |
| `public/` | PWA manifest, SVG icon, minimal network-first service worker |
| `.github/workflows/deploy-pages.yml` | CI/CD: on push to `main` (or manual run) → `npm ci`, `npm test`, `npm run build`, publish `dist/` to GitHub Pages |

Dependency direction: `ui → generator → data`. The generator never imports UI or browser APIs.

---

## Main flows

0. **Screens**: hash-routed home menu → New Run (`#run`) / History (`#history`); `App` holds the state
   → [[project-history]].
1. **Draw**: `App` → `generateSetup({players, setIds, catalogue: ALL_SETS})` → `Setup` rendered by
   `SetupView`.
2. **Reroll one element**: tap ↻ → `reroll(setup, target, ALL_SETS)` → re-runs `generateSetup` with
   every other non-required pick "kept" and the target excluded. Picks with `requiredBy` show no ↻.
3. **Persistence**: `ui/storage.ts` saves settings + the setup's ids (`Keep`) on every change; on load,
   the setup is rebuilt by calling `generateSetup` with everything kept (`toKeep` / `rebuildSetup`).
4. **History & backup**: log a game's result → `ui/history.ts`; export/import JSON with history +
   card pictures → `ui/backup.ts` → [[project-history]].

---

## Conventions

- **All in-app text is English** (labels, notes, error messages), using the official card terms
  (Mastermind, Scheme, Scheme Twists, Bystanders, Master Strikes…). The user is French-speaking:
  talk to them in French, but never ship French strings in the UI. (Earlier versions were French.)
- Starting deck shown as "8 Pawns + 4 Knights" (Checkmate Pawns/Knights).
- Card ids are kebab-case and must be unique across all sets (enforced by a test).
- Recoverable draw failures throw `SetupError` (English message shown to the user); anything else is a bug.
- Commands: `npm run dev`, `npm test`, `npm run build` (runs `tsc -b` then `vite build`).
- **Deploy:** GitHub Pages via the workflow above; URL `https://<owner>.github.io/legendary-randomizer/`
  (works under that sub-path because Vite `base: './'` and the manifest/SW use relative paths).
  Requires repo Settings → Pages → Source "GitHub Actions"; the repo is public (Pages on a private
  repo would need a paid GitHub plan). The cloud session's GitHub proxy can't call the
  Pages API, so that setting is done by the user.
- **Analytics:** GoatCounter script in `index.html` (account `neohzu`, dashboard
  `https://neohzu.goatcounter.com`). Cookieless, no personal data → no consent banner. Counts one
  pageview per app load (hash routes are not tracked), unique visitors are approximate (per day,
  per browser), offline loads aren't counted, localhost is ignored. `public/sw.js` skips cross-origin
  requests so the SW never caches/answers GoatCounter calls. No other telemetry anywhere.
  Reading stats from a cloud session: the `legendary-randomizer` cloud environment holds a read-only
  GoatCounter token for `neohzu.goatcounter.com` (proxy-injected; never in code), e.g.
  `curl "https://neohzu.goatcounter.com/api/v0/stats/total?start=YYYY-MM-DD&end=YYYY-MM-DD"`, and
  `/stats/{hits,browsers,systems,sizes,locations,toprefs}`. `end` is exclusive (pass tomorrow to
  include today); counts are visitors, and `hits[].stats[].daily` gives the per-day split. A one-off
  HTML "Not found" page can come back: retry before assuming the endpoint is wrong. Ad/tracker blockers block `gc.zgo.at`.
  GitHub "Insights → Traffic" only covers the *repo* (github.com pages, clones; 14 days), never the
  Pages site, and clones are inflated by CI checkouts and Claude sessions: useless for app users.
- Run/screenshot: `npm run build && npx vite preview`, then drive it with Playwright (phone emulation).

---

## Sub-skill tree

Keep this index in sync with `.claude/skills/`. One line per skill: name, then what it owns.

```
project-architecture            ← this skill: code-architecture entry point + the index
├── project-skill-maintenance   ← how to add/fix skills
├── project-card-data           ← card catalogue: data model, sets, how to add an expansion
├── project-setup-generator     ← draw/reroll algorithm, player-count table, scheme modifiers
├── project-ui-cards            ← result screen: comic card look, colours/emblems, user card photos
└── project-history             ← home menu + hash routing, game history, backup export/import, persistent storage
```
