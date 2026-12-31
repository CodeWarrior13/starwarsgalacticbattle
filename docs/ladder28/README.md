# Ground and Fleet ranks (js/ladder28.js, off until approved)

- `HN.lad28(kind, fn)` runs `fn` with `HN.S()` pointing at that ladder. Fleet's own fields live in `h.fl` (rating, best, streak, place, rb28, recentOpp, oppSeen, lb, season totals). Everything else is shared.
- Fleet season marks go in `h.soc.srf`. From Season 6, a league reached on both ladders in one season gives the gold mark (`seal27.js` `gold`).
- Season pay: Ground in full, Fleet half. Rank-up bosses are on Ground only.
- `Net.publish` always runs on Ground. Showing a fleet rating or a gold mark to other players needs new Firebase fields and rules first.
