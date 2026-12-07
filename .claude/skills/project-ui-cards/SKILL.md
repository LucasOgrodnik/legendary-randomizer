---
name: project-ui-cards
description: >-
  Documents how the drawn setup is rendered as comic-style game cards: SetupView layout, the GameCard
  component, per-card colours + original SVG emblems (art.ts / Emblem.tsx), and user photos of their
  own cards stored on the device (customArt.ts). Use when restyling the result screen, giving a new
  card/expansion its look, or touching card pictures. Triggers on "card art", "emblem", "colours",
  "artFor", "GameCard", "photo", "picture", "custom art", "styles.css", "comic", "looks", "jolie",
  "design", "new hero has no colour".
---

# project — UI cards (result screen look)

Part of the [[project-architecture]] skill tree.

## Files

| File | Role |
|---|---|
| `src/ui/SetupView.tsx` | Result screen. Mastermind + Scheme as two big cards side by side, then `Section`s (comic caption header) holding a `CardGrid` of `GameCard`s: Villain Groups, side deck (if any), Henchmen, Heroes; then a "Setup" section with stat tiles + notes. |
| `src/ui/art.ts` | `artFor(id, kind)` → `{ c1, c2, emblem }`. Hand-written table keyed by card id; unknown ids fall back to a per-kind default. All schemes share one look (hazard emblem). |
| `src/ui/Emblem.tsx` | Original simple SVG shapes (64×64, `currentColor`), one per `EmblemName`. No official logos/art. |
| `src/ui/customArt.ts` | Optional user picture per card id: picked with the camera button on a card, downscaled to 480px JPEG and kept in `localStorage` key `legendary-randomizer:custom-art`. `useCustomArt(id)` (via `useSyncExternalStore`) so every card showing that id updates. Tapping the button again offers to remove it. |
| `src/ui/styles.css` | Comic styling: display font `--display` = **Bangers** (npm `@fontsource/bangers`, SIL OFL 1.1, latin subset imported in `src/main.tsx`, bundled by Vite so it works offline and on Android, which has no Impact), ink borders + hard shadows, sunburst (`repeating-conic-gradient`) + halftone dots on the card art, coloured via CSS vars `--c1/--c2` set inline per card and `--frame` per kind. |

## GameCard behaviour

- Shows the photo if one is set, else the emblem on the gradient.
- `requiredBy` → yellow ribbon at the top, no ↻ button (can't be rerolled); the emblem shrinks/moves
  down via `.game-card:has(.ribbon)`.
- `extra` line under the name: scheme twist count, "+ Transformed" for heroes with `transformed`.
- Big cards (`size="big"`) put the camera/↻ buttons at the bottom so the kind label fits at the top.

## Adding an expansion's look

Add entries to `ART` in `src/ui/art.ts` for each new mastermind/villain group/henchman/hero id
(reuse an `EmblemName` or add a shape in `Emblem.tsx`). Missing entries still render (kind default).

## Policy

Official card illustrations are not bundled: the build is published on GitHub Pages, so bundling them
would redistribute copyrighted art. Users who want real pictures add their own photos on the device.
