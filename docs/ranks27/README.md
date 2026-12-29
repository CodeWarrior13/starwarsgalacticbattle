# Guild rank rework (waiting for the owner's yes)

Not in the live game. `ranks.patch` applies on top of main (`git apply docs/ranks27/ranks.patch`), and `cond27.js.txt` becomes `js/cond27.js`.
What it adds: several ranks per person, picking what shows in chat, 42 earning conditions, custom durations, what happens afterwards, time outs, early removal, and auto-promote with any condition.
No new database rules are needed. When it ships, it goes into the update notes.

Dec 28, round 2 (after the owner's review; the seven parts were marked yes, these changes wait for a look):
- One rank shows, never a letter beside it. Names keep the Leader, Co-leader or Elder colour.
- Ranks and roles on a profile are for guildmates only.
- New power `show`: pick what someone else shows (jt._s). Needs the new firestore.rules line in ranks.patch published BEFORE this ships.
- Time out: never for the leader or co-leader, no powers, Elder steps down in the same save.
- Earned ranks go to everyone who qualifies at once, straight after saving.
- `un:'c'`: through the next guild challenge. Carry preset.
- Auto-promote: up to 8 rules (aup.X); extra rules into a rank with powers need the leader's or co-leader's signature (jt._ax).
