Higher leagues (waiting for the owner's yes): Legend I-III, Grand Master I-III, Chosen One. ladder.js draws them; badges.json holds the emblems already in the game. The live demo is docs/skins/ny27/page18.js.

- extra32.js: league frames (Everflame, Orrery, Balance: approved) and five banners. The owner asked for the banners to be reset because they did not look Star Wars enough: they are now cut from the game's own battle scenes (banners/frame.js). The earlier ones are in old/.
- ../../../js/rankup27.js: the six rank-up shows. mkart.js builds js/league27-art.js for them.

## Later idea from the owner: rank-up bosses (noted Dec 29, do NOT build or ask yet)
Not before the New Year event is done; the new ranks themselves probably come out after it too.
- The top step of every league (Bronze III, Silver III, Gold III, Kyber III, Legend III, Grand Master III) ends in a boss.
- You climb that step with normal battles against players. The win that would take you over the line does not rank you up.
  Example: Grand Master III to Chosen One at 3,500. You are on 3,490 and win: you are now ready, and your NEXT battle is the rank-up battle.
- Beat the boss and you rank up. The steps inside a league (I to II, II to III) have no boss.
- Still to design together later: who each boss is, boss audio, custom attacks, what happens when you lose, how the fight starts.

## Titles and rank-up shows (owner, Dec 29)
- Titles: Living Legend, Grand Master, Balance Keeper. Names approved.
- When a season ends, every league title goes back in the box. You keep the memory of owning it (it still shows as unlocked), but you can't wear it until you reach that league again THIS season.
  Example: Balance Keeper last season, only Legend III this season: it stays greyed out until you hit Chosen One again.
- Emblems fill up through the season and go back to empty when placement battles start.
- Moving into a new LEAGUE (Kyber III to Legend I) plays its own full-screen show. Steps inside a league (Kyber I to II) only get a small one.
- It plays after the battle that did it, once you have claimed and left the results. Everything behind it is paused so it stays perfectly smooth. It says what you unlocked.

## Banners, December 29 (waiting for his yes)
He hated the battle-scene banners. The five are now flat drawn moving places in the style of the ones he already approved:
Cloud City (Gold III), Temple of Ilum (Kyber III), Geonosis Arena (Legend I), Jedi Temple (Grand Master I), The Throne Room (Chosen One).
Drawn in banners/places.js. The rejected battle scenes are in old/scenes and old/extra32-battle-scenes.js.

## Rank-up shows, December 29 (waiting for his yes)
Rebuilt in js/rankup27.js: longer, everything centred on the medallion, the game behind fully stopped, Kyber and Legend from scratch, Grand Master's galaxy grown.
Each move starts at its own moment so the processor stays free. Game CSS sets max-width:100% on pictures: any picture in a zero-width box needs max-width:none.

## Round of December 30 (waiting for his yes on the approval page)
- Approved ("I love these"): the shows for Silver to Chosen One, the wish-list page, the fireworks section, the map.
- js/league27.js: the Leagues screen in the game. Seven tiles, each opens full screen with its own animation and sound. It holds the one table of what every rank pays (R) and pays it.
  First time, all of it: 550,000 credits, 20,000 Beskar, 600 Kyber, 38 aurodium (cut on December 30 at the owner's request; Bronze to Kyber Beskar is what the game already pays). Ranks a save already claimed are never paid again.
  Saves start with bronze1 ticked off, so a new pilot's Bronze I is paid when placement ends. The Legendary puck at Grand Master II and III was my suggestion.
- js/seal27.js: season numbers on frames. Reach a league and its frame and every lower one earn that season's number; the player picks which one shows. Stands alone, so it can go live before the rest. Seasons played before it is live can't be added.
- Bronze has a show; `from: 'none'` starts any show from a blank emblem (after placement battles).
- Banners: Jedi Temple on a terrace, slower ships at Cloud City, Geonosis moves.
- Neither file has a script tag in index.html yet. To turn on: after js/holonet-boot.js add js/seal27.js, js/league27.js (and js/rankup27.js loads itself).
- Speed, measured with the processor slowed 30 times: league openings 31 to 57 frames a second, shows 57 to 60 frames drawn a second.

## December 30, afternoon
- The banners are approved. Everything about ranks waits for the update after New Year: none of it is in the New Year release or its notes.
- Season numbers can be picked in Edit profile and in Collection, then Frames (js/cosm25.js calls HN.markRow27 on a frame you own).
- To build before it goes live: harder opponents at the higher ranks.
