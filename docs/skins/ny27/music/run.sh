# run.sh cue...: render in 4 lanes
export OPENBLAS_NUM_THREADS=1; for i in 0 1 2 3; do L[$i]=""; done; i=0; for c in "$@"; do L[$((i%4))]+=" $c"; i=$((i+1)); done
for i in 0 1 2 3; do [ -n "${L[$i]}" ] && (timeout 112 /usr/local/bin/python3.13 cues.py ${L[$i]} > lane$i.txt 2>&1) & done; wait; cat lane?.txt
