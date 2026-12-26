#!/bin/bash
set -e
N=/tmp/claude-0/-home-user-turn-based-star-wars-card-game/8698ac1f-d356-58d7-bc4c-9599b67b6846/scratchpad
R=/home/user/turn-based-star-wars-card-game
cd $N/ny; node game/build.js $N/ny $R/js; node --check $R/js/newyear27.js; cp $R/js/newyear27*.js $N/tb/out/js/
