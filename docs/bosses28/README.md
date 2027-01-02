# Rank-up bosses (js/boss28.js rules, js/boss28-fx.js entrances and attacks)

Off in the live game. The win that would cross into a new league stops one point short and makes the next battle the rank-up battle.
Win and you rank up. Lose and you drop 15 rating, then win back to the line to try again. A beaten boss stays beaten for the season.
Placement battles straight into a league skip the bosses below it.

| To | Boss | Rule |
|---|---|---|
| Silver | Jango Fett | see `RB` in js/boss28.js |
| Gold | Savage Opress | |
| Kyber | General Grievous | |
| Legend | Darth Revan | Light side: half damage and heals. Dark side: hits harder, takes more |
| Grand Master | Yoda | |
| Chosen One | Darth Vader, then Anakin | Holds a card in the Force; the mask breaks and Anakin fights on |

Music and sounds: `docs/bosses28/music` (made here, original), files in `audio/boss28`.
Auto-battle win rates in the simulation: Jango 58%, Savage 57%, Grievous 51%, Revan 52%, Yoda 39%, Vader 38%.

## Round 2 line-up (waiting for approval)

Jango Fett (Silver), Ninth Sister (Gold), Pong Krell (Kyber), Darth Malak (Legend), Yaddle (Grand Master), Darth Plagueis (Chosen One). Only Jango is also a card; his cards can't be picked against him. Each has a crew of two and a battle place, drawn in js/boss28-art.js. The round 1 cast (Savage, Grievous, Revan, Yoda, Vader) was replaced because bosses should not be cards already in the game.

## Round 3 (Dec 31)
- Bosses move up one league every season from Season 6 (`who()` in js/boss28.js). Strength belongs to the league, not the boss.
- Jango's art is approved as his normal card: js/jango28.js, made by docs/next28/mkj.js. At launch load it after js/art27b.js and set ON.
- `next28/rec.js` records an entrance, `next28/pl3.js` draws the art and places for the page.

## Round 4 (Jan 1)
- First season: Jango Silver, Ninth Sister Gold, **Darth Malak Kyber, Pong Krell Legend**, Yaddle Grand Master, Plagueis Chosen One. Then the same one-league-up turn each season.
- Malak's whole hand turns with his saber. Ninth Sister: new horns, hand round the grip. Purge Trooper: new weapon. Plagueis: blade lined up with the hilt, and his ultimate is a giant hand that lifts your cards and squeezes.
- Viper Probe Droid, Scan: 0.4x damage and Defense Down for 2 turns on one card. It never heals.
- `audio/boss28/malak2.mp3` is Malak's battle theme (owner's pick, Jan 2). `malak.mp3` lost and is unused.

## Round 5 (Jan 2)
- Approved: Malak, Plagueis, Star Forge Trooper, Captive Jedi, 11-4D, Sun Guard. Ninth Sister and Purge Trooper: hands redrawn to close round the handle like Thrawn's crew; waiting for the owner.
