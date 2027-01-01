# The squad screen (js/squad28.js)

One board for picking cards before every battle: campaign, bosses, tower, events and secret battles (`UI.Screens.squad`),
ranked and raid squads (`pickSquad` in js/holonet.js) and live duels (`buildSquad`, with its timer and bans).

- **Off in the live game.** `ON = false` in the file and no script tag in index.html. The test game loads it and sets `__squad28`.
- Left (top on phones): the place you'll fight as one still picture, their squad, one strength bar with a plain word, your squad, bonuses behind one button.
- Right (below on phones): search + Advanced, role buttons, Traits. 24 cards are drawn at a time.
- Bottom: My squads (favourites and battle plans), Best squad, Fight.
- Nothing runs while you pick: the backdrop is painted once and stopped.
- Kept from the old screen: secret battle price, card pairs that can't fight together, locked places, two revivers in raids, live enemy line-ups, duel bans and timer.

## Round 4 (Jan 1)
Blast-door Fight button, clashing sabers, trait bar, light original sounds, no long banners. Drawings are shared pictures (`HN.flat28`), and opening
draws 8 cards on phones and 12 on computers before the rest.
