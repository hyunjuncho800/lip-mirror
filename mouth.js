// 입속 옆모습(왼쪽을 보는 얼굴). 자세 = { low: 혀가 내려간 정도, back: 뒤로 간 정도, round: 입술을 내민 정도 0~1, open: 입이 벌어진 정도 0~1, nose: 콧길이 열린 정도 0~1 }
const S = (p, close) => {   // 점들을 지나는 부드러운 선
  const n = p.length, at = (i) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]); let d = `M${p[0].map((v) => v.toFixed(1))}`;
  for (let i = 0; i < (close ? n : n - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map((v) => v.toFixed(1))}`; } return d + (close ? "Z" : "");
};
const mix = (a, b, t) => a + (b - a) * t;
export const REST = { low: .45, back: 1, round: 0, open: 0, nose: .6 };
export function tongue({ low, back, open }) {
  const L = Math.max(-.1, Math.min(1.1, low)), b = Math.max(-.1, Math.min(2.2, back)), J = open * 26, hx = 172 + 40 * b, hy = 156 + 62 * L, front = Math.max(0, 1 - b), tx = 134 + 5 * b, ty = 214 + J * .8 - 10 * front * (1 - L);
  return S([[tx, ty], [mix(tx, hx, .42), mix(ty, hy, .5 + .22 * front) - 2], [hx - 20, hy + 5], [hx + 4, hy], [hx + 30, hy + 9], [Math.max(hx + 44, 282) + 10 * L, mix(hy, 300, .42)], [294 + 8 * L, 292], [286, 342], [236, 322 + J * .3], [176, 272 + J * .8], [142, 240 + J]], true);
}
function face({ round, open, nose }) {
  const J = open * 26, P = round * 13, gap = open * 15, up = 187 - gap * .25, dn = 188 + gap + J * .35;
  return {
    head: `M420 -60L300 -60L206 -10C176 6 150 30 142 58C137 78 128 92 112 112C100 127 84 140 84 150C84 159 96 161 104 163C108 168 103 172 ${99 - P * .5} 175C${86 - P} ${up - 9} ${84 - P} ${up - 1} ${98 - P * .6} ${up}L132 ${up + 1}L132 ${dn - 1}L${100 - P * .6} ${dn}C${87 - P} ${dn + 2} ${88 - P} ${dn + 15} ${103 - P * .3} ${dn + 20}C112 ${dn + 27} 98 ${dn + 36} 95 ${dn + 50}C93 ${dn + 72} 116 ${dn + 88} 150 ${dn + 91}C190 ${dn + 94} 226 ${332 + J * .4} 232 400L420 400Z`,
    lips: `M${104 - P * .4} ${up - 15}C${90 - P} ${up - 14} ${82 - P} ${up - 2} ${97 - P * .6} ${up}C${108 - P * .3} ${up + 1} 118 ${up} 121 ${up - 4}C120 ${up - 11} 114 ${up - 15} ${104 - P * .4} ${up - 15}ZM${99 - P * .6} ${dn}C${84 - P} ${dn + 2} ${86 - P} ${dn + 18} ${105 - P * .3} ${dn + 21}C115 ${dn + 20} 121 ${dn + 12} 121 ${dn + 4}C116 ${dn} 108 ${dn} ${99 - P * .6} ${dn}Z`,
    cavity: `M118 ${up - 2}C124 172 134 156 152 146C176 133 214 128 246 138C272 146 288 160 ${mix(300, 288, nose)} ${mix(178, 196, nose)}L326 190C330 250 326 330 322 400L262 400C262 360 244 336 206 ${306 + J * .5}C170 ${290 + J * .8} 142 ${262 + J} 126 ${226 + J}C121 ${dn + 14} 118 ${dn + 6} 118 ${dn + 2}Z`,
    nose: `M108 150C124 128 150 112 190 106C240 99 296 108 318 132C326 144 327 170 326 192L${mix(304, 300, nose)} ${mix(182, 190, nose)}C300 160 284 138 256 128C220 116 170 120 140 138C128 145 118 154 108 150Z`,
    velum: `M246 133C272 138 292 152 ${mix(308, 294, nose)} ${mix(172, 190, nose)}C${mix(310, 292, nose)} ${mix(180, 200, nose)} ${mix(300, 283, nose)} ${mix(184, 200, nose)} ${mix(296, 281, nose)} ${mix(178, 190, nose)}C284 162 266 148 244 143Z`,
    teeth: `M121 ${up - 14}L131 ${up - 20}L128 ${up + 7}Q124 ${up + 9} 121 ${up + 5}ZM122 ${dn + 20}L134 ${dn + 26}L131 ${dn - 1}Q126 ${dn - 4} 122 ${dn}Z`,
  };
}
export function mouth(svg) {
  const NS = "http://www.w3.org/2000/svg", part = {}; for (const k of ["head", "nose", "cavity", "goal", "tongue", "teeth", "velum", "lips"]) { const p = document.createElementNS(NS, "path"); p.setAttribute("class", k); svg.append(part[k] = p); }
  return { pose(q) { const f = face(q); for (const k in f) part[k].setAttribute("d", f[k]); part.tongue.setAttribute("d", tongue(q)); }, goal(q) { part.goal.setAttribute("d", q ? tongue(q) : ""); } };
}
