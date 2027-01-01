# Moving guild banners (js/banners28.js, off until the update: `HN.ban28`)
Approved Dec 31. The six moving banners already sold in the Vault (Hoth, Coruscant, lava, kyber, trench, Endor) now move in lists too:
guild list, guild leaderboard and guild page. They hold still in Performance mode. About 1 to 2% work on a phone six times slower.
`HN.flat28` turns still drawings in leaderboard rows into one shared picture each, which halved the board. `gb.js` takes the pictures,
measures speed and records the clip.

## Round 4 (Jan 1)
`HN.flat28` now runs on every HoloNet screen and the squad screen (`render` in js/holonet.js). Pictures are data addresses, at most 900 kept.
The coin counter in js/ui.js no longer measures the page on every screen change; that was most of the script time of opening any screen.
