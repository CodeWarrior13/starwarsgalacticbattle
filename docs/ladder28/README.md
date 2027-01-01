# Ground and Fleet ranks (js/ladder28.js, off until approved)

- `HN.lad28(kind, fn)` runs `fn` with `HN.S()` pointing at that ladder. Fleet's own fields live in `h.fl` (rating, best, streak, place, rb28, recentOpp, oppSeen, lb, season totals). Everything else is shared.
- Fleet season marks go in `h.soc.srf`. From Season 6, a league reached on both ladders in one season gives the gold mark (`seal27.js` `gold`).
- Season pay: Ground in full, Fleet half. Rank-up bosses are on Ground only.
- `Net.publish` always runs on Ground. Showing a fleet rating or a gold mark to other players needs new Firebase fields and rules first.

## Round 3 (Dec 31)
"Ground Kyber I" and "Fleet Gold I" everywhere for your own rank, golden wings for Fleet, gold season lettering for both, one combined
standing (halfway), two favourite cards. The Brayden joke is `JOKE` in js/placement.js, Season 6 only.
Still to do once the rules are in: publish `flr`, `fls`, `fav`, `fvf` to other players, build the Fleet leaderboard and set `HN.fleetBoard28` (until then Fleet screens show no place, and the season report must not either).

## Round 4 (Jan 1)
- Fleet leaderboard: Ground/Fleet switch on the Season tab, opens on your higher rank (a tie goes to the one you play more: `fleet28.main()`).
  Test game only until the rules are in: then set `HN.fleetBoard28` and `HN.fleetNet28`.
- Your place is exact up to 500, then "500+".
