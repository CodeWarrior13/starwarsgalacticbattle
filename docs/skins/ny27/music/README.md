# Galactic New Year music and sound effects
Everything here is original and made by script. Instruments: VSCO 2 Community Edition recordings (CC0, github.com/sgossner/VSCO-2-CE);
choir, celesta and vibraphone: MuseScore_General soundfont (MIT). Needs numpy, scipy, fluidsynth and ffmpeg.
`run.sh <cue...>` renders music (cues.py), `sfx.py <name...>` renders effects, then ffmpeg makes mp3s (128k music, 96k effects).
Looping cues: the loop starts 0.5 s in and is `len` seconds long (out/<cue>.json). Waiting on the owner's votes before it goes in the game.

## December 30
sfx5.py makes clank, coin, seal, pop and card. cues.py has `news`, the update log's own music. After changing any of them run mktable.py.
`peek` in cues.py is the sneak peek's own music (audio/ny27/sfx_peek.mp3, faded out by 12.6 s). js/rankup27.js plays it from the first frame, so its times and the picture's times must change together.
