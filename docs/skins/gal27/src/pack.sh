R=/home/user/turn-based-star-wars-card-game; O=$R/art/gal27; cd "$(dirname "$0")"
s(){ ffmpeg -loglevel error -y -i $1.png -vf "scale=$2:-1:flags=lanczos" -c:v libwebp -quality ${3:-82} -compression_level 6 $O/$1.webp; }
s sky_w 1920 74; s sky_t 1080 74; s meridian 900 80; s pelican 460 84; s sparrow 340 86; s longwing 460 84; s rootwhale 620 82; s lumo 360 86; s lumogold 420 88
for f in snd/*.wav; do n=$(basename $f .wav); b=64k; ffmpeg -loglevel error -y -i $f -ac 1 -c:a libmp3lame -b:a $b $R/audio/gal27/$n.mp3 & done; wait; ls -la $O $R/audio/gal27 | awk '{print $5,$9}' | tr '\n' ' '
