# Guild rank rework (waiting for the owner's yes)

Not in the live game. `ranks.patch` applies on top of main (`git apply docs/ranks27/ranks.patch`), and `cond27.js.txt` becomes `js/cond27.js`.
What it adds: several ranks per person, picking what shows in chat, 42 earning conditions, custom durations, what happens afterwards, time outs, early removal, and auto-promote with any condition.
No new database rules are needed. When it ships, it goes into the update notes.
