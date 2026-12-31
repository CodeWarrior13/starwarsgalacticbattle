# Speed notes (what fixed the HoloNet guild freeze, Dec 22)

Stress test: a copy of the real guild data in the private test build, phone at 6x CPU slowdown,
hundreds of taps, tab switches, redraw and data bursts for minutes at a time.

What was slow, and the fix (js/holonet.js unless noted):

1. Redraw bursts. Many things ask the HoloNet screen to redraw (chat lines, names, data updates).
   Each request redrew the whole screen right away, so a burst of 30 took 10 to 25 seconds on a slow
   phone. Now the first request draws at once and any more in the next 40 ms share one redraw
   (`rerender` / `rerenderNow`).
2. `S()` (the HoloNet save slot) rebuilt a full default object on every call, thousands of times a
   screen. Now it hands back the same slot once it has every field (`sDone`).
3. `prof('me')` rebuilt your own profile (and encoded your whole collection) on every call. Now it is
   built once per moment and dropped on any save (`meProf`).
4. js/guild27.js: the guild chat page was parsed into a scratch box twice (ranks, then @mentions).
   The mention pass now reuses the first one (`chatBox27`).

Results (phone, 6x slowdown): worst stall 7.6 s -> 1.9 s; 139 -> 719 actions in 2.5 minutes;
opening the guild 1.6 s -> 0.6 s. PC at 4x: worst stall 25 s -> 1.5 s.

Never bring back: the perf.js `document.getAnimations()` batch, and `content-visibility` on
leaderboard rows (both froze the owner's HoloNet in c42ff59).

## Dec 31: stepGlows (js/perf.js)
Glows are looked up once per kind instead of once per element. Shared with the live game, so check Galaxy, Collection, Black Market and HoloNet when it ships.
