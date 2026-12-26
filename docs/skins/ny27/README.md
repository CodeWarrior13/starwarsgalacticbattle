Galactic New Year source art and code (round 10, Dec 25, 2026).

- `build.js` builds `js/newyear27.js` (from `src.js`, the engine in `fwsim.js`/`show6.json`, the map in `map.js`) and `js/newyear27-art.js` (all pictures and styles). Run: `node docs/skins/ny27/build.js docs/skins/ny27 js`
- `city6.txt` is the show's city on its own; it is also inside `show6.json`.
- `scenes.js` holds the lantern-to-rocket scenes and the nightly star. `page10.js` makes the approval page (it borrows styles from `page7.js`); `nye.js` is the midnight countdown and the transmission.
- Test game only: `js/newyear27.js`, `js/newyear27-art.js`, `js/jarjar27.js`, `js/drop27.js` and `js/dropfx27.js` (enemy attack scenes) are not in index.html until they're approved to go live.

Round 12: page12.js builds the approval page (uses parts of snd11.js). music/sfx2.py makes the second round of effects, music/mktable.py writes js/ny27-sounds.js, and js/cue27.js plays them on the exact moment. The mp3s go in audio/ny27/ once the sounds are approved.

## Opening it (when the owner says yes)
Add `<script src="js/ny27-gate.js"></script>` just before js/main.js in index.html. js/ny27-gate.js opens the event by itself on December 31 at 12:01 AM
Central, loads nothing before that, and closes it after January 10 (prizes keep working). Then add the notes to js/changelog.js.
The January 7 show: music/score.py pulls every note out of the music, show13.js puts the fireworks on them, mkshow.py puts it in show6.json,
and simshow.js prints what goes up when. tests/ holds the checks: every screen at nine sizes, slow phones, the real opening with a fake clock, auto battle.
