# Donations (js/gifts28.js, off until the next update AND its Firebase rules are published: `__giftNet28`)
Owner's rules: credits only. Up to 3 donations a day, 5,000,000 a day in total, whichever comes first. Giver level 30+. Both saved accounts. No take-backs. Not collected in 7 days: it goes home.
No limit on what a new player can receive.

Where: "Donate credits" on any pilot's profile, "Donations" on the HoloNet home (Waiting, Received, Sent), and a small note when something arrives on a quiet screen.

Server: `dons/{id}` (from, to, amt, t, st open/got/back, e) and `donl/{uid}` (today's count and total). Nobody but the two pilots can read a donation, and it can never be changed or deleted, so it is the history.
Save: `don28` keeps which records were already counted. `tests/gifts28.test.js` plays 6,000 random turns with 1 in 4 connections dropped: no credit is made or lost.

What could go wrong, and what happens
- Several donations while away: each waits with its own 7 days; "Collect all".
- Vault nearly full: a donation that doesn't fit can't be collected yet (it says how much room there is). It never spills over into Aurodium or Kyber. Coming home works the same way: it waits until there is room.
- Game closed or connection lost halfway: the save remembers, asks the server later, and finishes or refunds.
- Account restored from a backup or reset: collected donations from the last 30 days are paid again, given ones are taken again (never below 10,000), once.
- Same account on two devices: the server lets a donation be collected once.
- Changed save or hacked game: the server checks amount, level, count, and both accounts. It cannot see the balance inside a save, so the most a cheater could send is 5M a day.
- Extra accounts to pass credits along: each needs level 30 and gets the same daily limit.
- Giver deletes the account: the donation can still be collected. Receiver deletes it: it goes home after 7 days.
- No message can be typed, so there is nothing to moderate.
- A pilot without a saved account (HoloNet pilots too) shows "hasn't saved an account yet". Needs the public `sv` mark, sent by `HN.pub27`.
