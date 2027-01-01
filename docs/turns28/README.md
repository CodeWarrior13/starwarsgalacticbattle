# Raids and challenges take turns, guild call, calm battles, leaderboard links

All off in the live game (no script tags; `FROM = 0` in js/guild28.js, `ON = false` in js/calm28.js).

- **Turns** (js/guild28.js): one week raid, the next week guild challenge. Raid Rush weeks run both.
- **Ranked Showdown**: guild points for ranked wins. Bronze 1 up to 15 at the top, because higher battles are harder and longer.
- **Guild call**: four picture cards (ground raid, fleet raid, challenge or event, ranked).
- **Leaderboard links** (`HN.lb28`): on Ranked, Live Duels, Leagues and after a ranked battle. They show your place, open the right board and lead back.
- **Calm battles** (js/calm28.js): in HoloNet battles the scenery is a still picture (an ultimate or hazard wakes it), loops outside the
  fight are off, and guild, chat, friend and leaderboard news waits until the battle is over. Duel moves are never held.
  Measured at 4x slowed CPU: PC 32 to 50 frames a second, slow frames 25 to 5 in 7 seconds; phone about 25% less work.

## Round 3 (Dec 31)
Two raids a day instead of three (`run2()` in js/holonet.js), with bosses at two thirds health. The calendar has its own square on the
HoloNet (`ct28` in js/guild28.js).

## Round 4 (Jan 1)
Raid bosses keep their **full health**; only the attacks a day drop to two (the owner: "keep the raid bosses the same health"). Raids and guild
challenges pay half again: community raid 750 Beskar, guild raid 750 Beskar and 75 guild points, challenges 1.5x (`pay28` in js/guild27.js).
Calendar cards flip, the season clock is live, and Rank and File week has its own look (js/file28.js).

Rank and File strip on the galaxy map: phones show it under the Continue button. Anything wider than 560px gets its own row above the map, so it never covers the progress box or a planet's name.
