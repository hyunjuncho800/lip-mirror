#!/bin/bash
# 설명 영상의 오려 낸 그림 둘: 고기 한 접시, 저기를 가리키는 손
cd "$(dirname "$0")/raw/why"
mk() { [ -s $1.png ] && return; mflux-generate-z-image-turbo --model $HOME/models/z-image-turbo-q8 --steps 9 --low-ram --width 768 --height 768 --seed $2 --output $1.png --prompt "$3" >/dev/null 2>&1; echo $1 $(date +%T); }
mk meat 5 "Studio product photo of a round white ceramic plate with neatly fanned slices of grilled Korean pork belly with golden seared edges, three quarter view from above, isolated on a plain pure white background, soft even light, whole plate in frame, no text."
mk hand 8 "Studio photo of one human hand with a plain grey sweater sleeve pointing to the right with the index finger extended, other fingers folded, side view, isolated on a plain pure white background, soft even light, whole hand in frame, no text."
echo 끝
