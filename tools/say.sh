#!/bin/zsh
# 시험용: 맥에 든 한국어 목소리 9개로 같은 음절을 만든다
cd "$(dirname "$0")/raw/say"
typeset -A S; S=(i 이 e 에 a 아 u 우 eu 으 o 오 eo 어 mo 모 meo 머 bo 보 beo 버 po 포 peo 퍼 ppo 뽀 ppeo 뻐 mi 미 me 메 ma 마 mu 무 meu 므 bi 비 be 베 ba 바 bu 부 beu 브 pi 피 pe 페 pa 파 pu 푸 peu 프 ppi 삐 ppe 뻬 ppa 빠 ppu 뿌 ppeu 쁘 ni 니 ne 네 na 나 nu 누 neu 느 di 디 de 데 da 다 du 두 deu 드 no 노 neo 너 do 도 deo 더)
for v in Yuna Eddy Flo Grandma Grandpa Reed Rocko Sandy Shelley; do ( for n t in ${(kv)S}; do [[ -s ${v}_$n.wav ]] || say -v "$v (한국어(한국))" -r 90 --data-format=LEI16@16000 -o ${v}_$n.wav "$t" 2>/dev/null || say -v "$v" -r 90 --data-format=LEI16@16000 -o ${v}_$n.wav "$t"; done ) & done; wait
