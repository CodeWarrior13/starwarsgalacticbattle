Galactic New Year source art and code (round 10, Dec 25, 2026).

- `build.js` builds `js/newyear27.js` (from `src.js`, the engine in `fwsim.js`/`show6.json`, the map in `map.js`) and `js/newyear27-art.js` (all pictures and styles). Run: `node docs/skins/ny27/build.js docs/skins/ny27 js`
- `city6.txt` is the show's city on its own; it is also inside `show6.json`.
- `scenes.js` holds the lantern-to-rocket scenes and the nightly star. `page10.js` makes the approval page (it borrows styles from `page7.js`); `nye.js` is the midnight countdown and the transmission.
- Test game only: `js/newyear27.js`, `js/newyear27-art.js`, `js/jarjar27.js`, `js/drop27.js` and `js/dropfx27.js` (enemy attack scenes) are not in index.html until they're approved to go live.
