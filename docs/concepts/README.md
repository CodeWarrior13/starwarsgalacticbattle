# Concept pictures for the Suggestions page

Real-looking versions of good ideas, drawn with the game's own cards, shop and fonts. Concepts only: nothing here is loaded by the game.

- `units.js`: concept cards (art, kit, bio). Add one to `N` and it works in the real card screen.
- `cards.js`: photographs each concept card in the real card screen (`big_<id>.png`, and `big_<id>_holo.png` for ids ending in `:holo`).
- `scr.js`: feature screens as HTML in the game's style (`SCR`), with `SCSS`.
- `shots.js [name...]`: photographs those screens at phone width (`s_<name>.png`).
- `backs-moving.js` + `.css`: the five future card backs, animated (class `bk`, plus `go` to play).
- `base.js`: opens the game offline from `http://localhost:8745` (run `python3 -m http.server 8745` in the repo root). Firebase is blocked.

Run from this folder, then save as webp: screens 720 px wide, cards 600 px wide, quality about 85. Look at every picture before using it.
Rules: only real Star Wars characters and ships, reuse art the game already has, no player names, no secrets.
