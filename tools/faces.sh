#!/bin/bash
# 시험용 가상 얼굴: 같은 씨앗으로 입 모양만 바꾼다
cd "$(dirname "$0")"
mk() { [ -s raw/$1.png ] && return; mflux-generate-z-image-turbo --model $HOME/models/z-image-turbo-q8 --steps 9 --low-ram --width 640 --height 640 --seed $2 --output raw/$1.png --prompt "Webcam photo, front view head and shoulders of $3, looking straight at the camera, $4, plain light wall, soft daylight, realistic skin." >/dev/null 2>&1; echo $1 $(date +%T); }
N="mouth closed, relaxed neutral lips"; O="saying the vowel 'oh', lips tightly rounded and pushed forward into a small circle"; E="saying 'uh', jaw dropped, mouth relaxed and half open, lips not rounded"
W="a Korean woman in her thirties with tied back hair, grey sweater"; M="a Mongolian man in his twenties with short hair, navy t-shirt"
mk w-n 21 "$W" "$N"; mk w-o 21 "$W" "$O"; mk w-eo 21 "$W" "$E"; mk m-n 22 "$M" "$N"; mk m-o 22 "$M" "$O"; mk m-eo 22 "$M" "$E"; echo 끝
