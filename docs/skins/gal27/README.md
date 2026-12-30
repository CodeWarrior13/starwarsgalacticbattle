# The new galaxy map (js/galaxy27.js)
Waiting for the owner's yes. It runs in the test game only: index.html does not load it.
Our own ships and creatures: Meridian (carrier), Pelican Nine (cargo), Sparrowhawk (fighter), Longwing (solar yacht), Rootwhale, Lumo and Golden Lumo (1 visit in 500).
`src/render.js` draws the ships from 3D models, `src/sky.js` the sky, `src/snd.js` every sound (made from maths, no recordings), `src/pack.sh` turns them into the game's files.
To switch it on: add `<script src="js/galaxy27.js"></script>` after js/ui.js in index.html and set `window.__gal27 = 1`.

Golden pram (approved by the owner Dec 29, with its badge): built in js/galaxy27.js from the game's own Hover Pram card art, cast in gold.
