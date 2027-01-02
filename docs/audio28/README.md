# Sound for the next update (round 5, waiting on the owner's marks)
Owner: "design audio for literally everything… from button clicks for specific interactions to ambient audio… needs to be fadeable" and "needs to know when to queue and not to queue. 100% all the time."
- `sfxui.py` makes every sound (original: noise and sine waves only). `ORCH=<docs/skins/ny27/music or the music folder> python3.13 sfxui.py [names]` writes audio/aud28/*.mp3. Then refresh the table in js/aud28.js (name, volume, version = first 6 of the file's sha1).
- js/aud28.js plays them. Off unless `__aud28` is set (test game only). Needs js/cue27.js first.
- Presses: one sound per press. The game's own click is quiet only when the new sound is loaded; otherwise the old click answers. Never late: a sound that isn't ready is skipped.
- Rooms: calendar, squad hangar, placement, donations follow the screen by themselves; the arena crowd is asked for by js/watch28.js. They fade in 1.4 s, out 0.7–1.1 s, stop when the phone is put down or a battle starts, and obey the sound switch.
- Files load only when a screen that needs them is open.
- Checked with a log of what the sound card really started: no doubles on calendar, leaderboard rewards, squad, Fight to hyperspace, battle keys, knock-outs, donations, watching.
