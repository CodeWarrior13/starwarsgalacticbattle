# Watching battles (js/watch28.js, off until approved)

A working screen on pretend duels (`root.__watch28`). Nothing is sent or read. Back a side, six cheers, live lead bar, viewer count, winner card. It never changes a rating.

For the real one: replay the duel's own moves for viewers, no duel chat for viewers, a setting to turn watching off, a cap on viewers. It needs Firebase rules published first.

## Round 3 (Dec 31)
- Doors in, the watched player's intro, the battle, the MVP, doors out. Leave is always there. The watched player is blue, the other red.
- Twelve cheers, you carry six. Free: Chewbacca, Yoda, R2-D2, Han, Vader, Ackbar. The rest need that card. Mute in battle or Settings.
- Rules are in firestore.rules (`duels/{id}/watch/{uid}`), tested. Real duels stay off until `__watchNet28` is set, after the owner
  has published the rules. `recw.js` records the video on the approval page.

## Round 4 (Jan 1)
- Who can watch: ranked, placement, friendly, raid and guild raid battles and live duels. Never the campaign. Top 100 pilots' ranked battles are open to
  everyone; the rest only to friends and guildmates. Settings has a switch to turn it off.
- Live now shows up to 4. The top one is Featured (top of the galaxy, gold card), then friends, then guild. The guild tab shows only that guild's battles.
- Reactions slide in from the sides like Clash Royale, with a little confetti. Mute either player, the sounds, or everyone. "Good game" is only for the two duelists.
- Network code is behind `__watchNet28`; needs `shows/{uid}` in firestore.rules, published by the owner first. Moves are sent only while someone watches.
