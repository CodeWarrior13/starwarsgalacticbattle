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
