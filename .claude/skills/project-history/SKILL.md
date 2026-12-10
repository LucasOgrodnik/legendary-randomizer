---
name: project-history
description: >-
  Documents the app's screens/navigation (home menu, New Run, History, disabled Change Universe), the
  game History (log win/loss, reopen a past setup, stats), the backup file export/import (history +
  card pictures) and the persistent-storage request. Use when touching menus, routing, history,
  backups, or anything about data being kept/lost on the phone. Triggers on "menu", "home screen",
  "navigation", "route", "hash", "back button", "historique", "history", "win rate", "log game",
  "export", "import", "backup", "sauvegarde", "persist", "storage", "localStorage", "Change Universe",
  "univers", "données effacées".
---

# project — Navigation, History & Backup

Part of the [[project-architecture]] skill tree.

## Screens & navigation (`src/ui/nav.ts`, `src/ui/App.tsx`)

Route = URL hash: `''` → `HomeScreen`, `#run` → `RunScreen`, `#history` → `HistoryScreen`.
`useRoute()` listens to `hashchange`, so the phone's back gesture returns to the menu.
`navigate(to)` pushes a hash (`{ replace: true }` swaps the current screen instead); `backToMenu()` (the "‹ Menu" button, `ScreenHeader.tsx`) uses
`history.back()` if the user navigated in-app, else `location.replace('#')` (page opened/reloaded
directly on a screen: going back would leave the app).

`App` owns all state (settings, setup, error, `loggedId`) so the run survives screen changes.
Home menu: **New Run**, **History**, **Change Universe** (disabled placeholder: only Legendary DC
exists; other Legendary boxes come later — that will need a universe concept above `ALL_SETS`).

## History (`src/ui/history.ts`)

- localStorage key `legendary-randomizer:history`: array of `HistoryEntry`
  `{ id, date (ISO), players, setIds, keep: Keep, names: {mastermind, scheme, heroes[]}, result? }`,
  newest first. `names` is a snapshot so the list reads fine even if card data changes; `keep` (from
  `toKeep` in `storage.ts`) lets "Open" rebuild the exact setup via `rebuildSetup` (may throw).
- Logging: under the setup in `RunScreen`, a "Game over" button opens a native `<dialog>` modal
  ("Who won?": Heroes win / Mastermind wins / Cancel; tapping the backdrop closes it). Picking a result
  saves it then goes to History with `navigate('history', { replace: true })`, so back from History
  returns to the menu, not the finished run. First save creates the entry (`entryFromSetup`), later ones
  update it: `App.loggedId` tracks the entry of the setup on screen (a "✓ Saved" line shows its result)
  and is reset on every new draw/reroll (so a rerolled setup is a new game). Not persisted across reload.
- History screen: stats (games, heroes wins, win rate over games with a result), list with result badge
  (tap toggles win/loss), Open (loads into New Run with its players/sets), Delete (confirm).
- Store pattern (same as `customArt.ts`): module-level cache + listeners + `useSyncExternalStore`.

## Backup (`src/ui/backup.ts`, tested in `backup.test.ts`)

File JSON `{ app: 'legendary-randomizer', version: 1, exportedAt, history, customArt }`.
- Export: `navigator.share({files})` when supported (iOS/Android share sheet → Files/Drive), else a
  blob download.
- Import **merges**: `mergeHistory` adds only unknown ids (device copy wins on conflict);
  `importCustomArt` adds/replaces pictures (only `data:image/` URLs). Settings/current run untouched.
- `parseBackup` rejects non-backup files and newer `version`s, drops malformed entries.
  Bump `VERSION` and migrate in `parseBackup` if the format changes.

## Persistent storage (`src/ui/persist.ts`)

`requestPersistentStorage()` (`navigator.storage.persist()`) is called at startup in `src/main.tsx`
and its result is shown in the History backup panel. Chrome grants it to installed apps; Safari decides
itself. Platform facts (as of 2026): iOS home-screen apps have storage separate from Safari tabs and are
not subject to Safari's 7-day eviction; Android Chrome shares storage between tab and installed app.
Data is lost if the site data is cleared / app removed — hence the backup file.
