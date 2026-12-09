# Design direction: Trebel Café Tribsees

Design Read: local café website for regulars and holiday-flat guests in Tribsees, warm and handmade in tone, two seasonal palettes. Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

## Identity

- Family business (Familie Wendel-Bigalke), homemade cakes, stews, breakfast buffet, two holiday flats.
- Voice: German, informal "ihr/euch", short sentences, no marketing buzzwords, no em dashes.
- Typography: Playfair Display (headings, craft feel), DM Sans (body, readable), Cormorant Garamond italic (quiet accents and signatures).
- Motif: handwritten-notepad warmth (kraft texture on the dish of the week), seasonal falling elements.

## Seasonal themes

Switched by `data-theme` on `<html>` (see `src/lib/theme.ts`). Same token names in both, so components never branch on season.

- **Autumn** (default): toasted cream, espresso, terracotta, sand, sage. Falling leaves.
- **Winter** (2026-12-01 to 2027-02-28): frost, midnight spruce, cranberry, candle gold. Snow, string lights, snow drift edges.
- **Festive greeting** (until 2027-01-06): hero eyebrow and the greeting card on the home page. The café is closed 21 Dec to 6 Jan, reopening Thursday 7 Jan.
- Preview: `?theme=winter`, `?theme=herbst`, `?theme=auto` (per browser session).

Reasons: frost/navy makes the season readable at a glance. Cranberry marks actions only. Candle gold is the readable warm accent on dark surfaces (cranberry on navy is only 2.5:1).

## Motion

- Ambient motion: falling leaves or snow, string lights, slow Ken Burns on the hero.
- Every ambient loop stops under `prefers-reduced-motion` and through the footer toggle "Animationen pausieren" (`data-motion="off"`).
- No pulse loops on buttons or hints.

## Rules this project follows (antislop)

- No em dashes in text. Contrast at least 4.5:1 for text. Visible focus on every control. Real `<button>` for actions.
- Section rhythm should vary: avoid repeating "centered title + card grid" back to back.
- No invented statistics, testimonials, or claims.
