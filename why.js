// "왜 헷갈릴까요" 움직이는 설명. film(svg) → at(초): 그 순간의 그림 하나를 그린다. 화면에서는 소리의 시계로, 영상 파일을 뽑을 때(tools/why_film.mjs)는 한 장씩 부른다.
import { AT, TURN, DUR } from "./why-time.js"; import { mouth } from "./mouth.js";
const clip = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t), s = (k) => AT[k][0], e = (k) => AT[k][1];
const ease = (t, a, d = .7) => soft(clip((t - a) / d)), keys = (t, v, ...k) => { for (const [a, d, to] of k) v = mix(v, to, ease(t, a, d)); return v; };   // 값이 a초부터 d초 동안 to 로 바뀐다
const show = (t, a, b, d = .35) => Math.min(ease(t, a, d), 1 - ease(t, b - d, d)), bump = (t, a, d = .5) => { const x = clip((t - a) / d); return Math.sin(x * Math.PI); };
export const CHAP = [["들리는 소리", 0], ["혀 자리", s("b1") - .45], ["몽골어 о", s("c1") - .45], ["고치기", s("d1") - .45]]; export { DUR };
const O = { low: .1, back: 1.3, round: 1, open: .2, nose: 0 }, EO = { low: .64, back: 1, round: 0, open: .55, nose: 0 }, between = (k) => Object.fromEntries(Object.keys(O).map((n) => [n, mix(O[n], EO[n], k)])), peak = (q) => [172 + 40 * q.back, 156 + 62 * q.low];
// [대목, 한국어, 몽골어]. 몽골어는 초안: 몽골어가 모국어인 사람의 확인을 아직 받지 않았다
export const CAP = [["a1", "", "Мах өгнө үү"], ["a2", "‘거기 주세요’로|들릴 때가 있어요", "Заримдаа «거기» (тэнд) гэж|сонсогдох нь бий"], ["a3", "왜 그럴까요?", "Яагаад тэгдэг вэ?"], ["b1", "‘오’와 ‘어’는|혀의 자리가 달라요", "«오», «어» хоёрыг хэлэхэд|хэлний байрлал өөр байдаг"], ["b2", "‘오’는 혀가|뒤쪽 위로 올라가요", "«오» гэхэд хэл|хойшоо, дээшээ өргөгдөнө"], ["b3", "‘어’는 혀가|조금 내려와요", "«어» гэхэд хэл|бага зэрэг доошилно"], ["c1", "몽골어에도 ‘오’와 비슷해|보이는 글자가 있어요", "Монгол хэлэнд ч «오»-той|төстэй харагддаг үсэг бий"], ["c2", "그런데 소리는 ‘오’가 아니라|‘어’에 가까워요", "Гэхдээ дуудлага нь «오» биш,|«어»-д ойрхон"], ["c3", "그래서 о처럼 읽으면|‘어’로 들리기 쉬워요", "Тиймээс «о» гэж уншвал|«어» мэт сонсогдох нь амархан"], ["d1", "이렇게 고쳐 보세요", "Ингэж засаарай"], ["d2", "입술을|동그랗게 내밀고", "Уруулаа дугуйлан|урагш цорвойлгоод"], ["d3", "혀를 뒤로,|더 위로 올리세요", "Хэлээ хойш татаж,|улам дээш өргөөрэй"], ["d5", "", "Мах өгнө үү"], ["d6", "이제 거울을 보면서|직접 해 보세요", "Одоо толинд харж|өөрөө хэлж үзээрэй"]];
const IDLE = ["", "‘고기’가 왜|‘거기’로 들릴까요?", "Яагаад «고기» нь|«거기» гэж сонсогддог вэ?"], HIDE = { a2: s("a3") - .1, b2: s("E1") - .55, c2: s("c3") - .3, d3: s("d5") - .35 };

// 글자를 획으로 그린다. m = 0 이면 ㅗ, 1 이면 ㅓ: 같은 획을 옆으로 눕힌 것이라 돌리기만 하면 된다
const line = (d, c = "ink") => `<path class="${c}" d="${d}"/>`, P = (a, b, m) => a.map((v, i) => mix(v, b[i], m).toFixed(1));
function syl(c, m, tone = "ink") {
  const v = `<g transform="translate(${mix(50, 82, m).toFixed(1)} ${mix(85, 50, m).toFixed(1)}) rotate(${(-90 * m).toFixed(1)})">${line(`M-46 0H46M0 0V${mix(-27, -25, m).toFixed(1)}`, tone)}</g>`;
  if (c === "ㅇ") return `<circle class="ring" cx="${mix(50, 28, m)}" cy="${mix(30, 50, m)}" r="${mix(23, 22, m)}"/>` + v;
  const [a, b, x, y, p, q] = P([14, 12, 84, 12, 80, 50], [2, 16, 46, 16, 12, 86], m); return line(`M${a} ${b}H${x}L${p} ${q}`) + v;
}
const GI = line("M8 16H56L22 86") + line("M88 2V98"), put = (x, y, k, g, o = 1) => o <= .004 ? "" : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" opacity="${o.toFixed(3)}">${g}</g>`;
const word = (m) => syl("ㄱ", m) + `<g transform="translate(112 0)">${GI}</g>`;
function lip(r) {   // 앞에서 본 입술. r = 1 이면 둥글게 모은 입
  const x = mix(78, 47, r), y = mix(46, 46, r), f = (v) => v.toFixed(1); return `<path class="lips" d="M${f(-x)} 0C${f(-x * .6)} ${f(-y)} ${f(-x * .22)} ${f(-y * 1.06)} 0 ${f(-y * .86)}C${f(x * .22)} ${f(-y * 1.06)} ${f(x * .6)} ${f(-y)} ${f(x)} 0C${f(x * .6)} ${f(y * 1.1)} ${f(-x * .6)} ${f(y * 1.1)} ${f(-x)} 0Z"/><ellipse class="hole" rx="${f(mix(46, 15, r))}" ry="${f(mix(20, 16, r))}"/>`;
}

export function film(svg) {
  const NS = "http://www.w3.org/2000/svg", el = (n, a = {}, to = svg) => { const q = document.createElementNS(NS, n); for (const k in a) q.setAttribute(k, a[k]); to.append(q); return q; };
  el("rect", { width: 360, height: 580, class: "sheet" }); const defs = el("defs"); el("rect", { x: -3000, y: -60, width: 6000, height: 452 }, el("clipPath", { id: "cut" }, defs));
  const box = el("g", { "clip-path": "url(#cut)" }), side = el("g", { transform: "translate(-44.5 -22) scale(1.06)" }, box), _wide = el("rect", { class: "head", x: 419, y: -60, width: 3000, height: 520 }, side), M = mouth(side), marks = el("g", {}, side), meat = el("image", { href: "media/meat.webp", width: 234, height: 156 }), hand = el("image", { href: "media/hand.webp", width: 226, height: 155 }), top = el("g"), cap = el("text", { class: "cap" }), sub = el("text", { class: "sub", lang: "mn" }), note = el("text", { class: "note" }); note.innerHTML = `<tspan x="180" y="549">몽골인 60명과 한국인 60명의 소리를 잰 평균</tspan><tspan x="180" y="567" lang="mn">60 монгол, 60 солонгос хүний дуудлагын дундаж</tspan>`;
  const fade = (n, o) => { n.style.display = o < .004 ? "none" : ""; n.setAttribute("opacity", o.toFixed(3)); };
  return { at(t, idle) {
    const inB = show(t, s("b1") - .5, s("c1") - .2), inC = show(t, s("c2") - .15, s("c3") - .15), inD = show(t, s("d1") - .4, s("d5") - .2), body = Math.max(inB, inC, inD);
    // 혀: 0 = 오 자리, 1 = 어 자리
    const k = keys(t, .5, [s("O1") - .5, .6, 0], [s("E1") - .5, .7, 1], [s("c2") - .6, .2, 0], [s("c2") + 1.4, 1, 1], [s("d3") + .1, 1.5, 0]), q = between(k); q.round = keys(t, .3, [s("O1") - .5, .6, 1], [s("E1") - .5, .7, 0], [s("c2") - .6, .2, 1], [s("d1") - .5, .2, 0], [s("d2") + .1, 1, 1]); if (t < s("O1") - .5) q.open = .15;
    fade(side, body); let g = "";
    if (body > .004) { M.pose(q); M.goal(t > s("d1") - .4 && t < s("O2") ? O : null);
      const level = (at, y, txt, o, c = "") => o < .004 ? "" : `<g opacity="${o.toFixed(3)}"><path class="level ${c}" d="M${at} ${y}H334"/><text class="tag ${c}" x="356" y="${y + 9}">${txt}</text></g>`, [ox, oy] = peak(O), [ex, ey] = peak(EO);
      const shownO = Math.max(ease(t, s("O1"), .3) * inB, inC, inD), shownE = Math.max(ease(t, s("E1"), .3) * inB, inC * ease(t, s("c2") + 2.2, .4), inD * (1 - ease(t, s("d3"), .5)));
      marks.innerHTML = level(ox, oy, "오", shownO) + level(ex, ey, "어", shownE); } else marks.innerHTML = "";
    // 낱말: 고기 ↔ 거기
    const A = show(t, -1, s("b1") - .35), C3 = show(t, s("c3") - .1, s("d1") - .3), D5 = show(t, s("d5") - .3, s("d6") - .15), turned = ease(t, TURN, .5), t3 = ease(t, s("c3") + 2.25, .5);
    const pulse = 1 + .05 * (bump(t, s("a1"), .9) + bump(t, s("d5"), .9)); g += put(180 - 143 * pulse, 30 - 5 * (pulse - 1) * 20, 1.34 * pulse, word(D5 > 0 ? 0 : turned), Math.max(A, D5)); g += Math.max(A, D5) > .004 ? `<text class="rest" x="180" y="222" opacity="${Math.max(A, D5).toFixed(3)}">주세요</text>` : "";
    fade(meat, Math.max(A * (1 - ease(t, TURN, .4)), D5)); meat.setAttribute("transform", `translate(${(63 + 90 * (D5 > 0 ? 0 : ease(t, TURN, .5))).toFixed(1)} ${idle ? 240 : 240 - 4 * bump(t, s("a1"), .9)})`);
    fade(hand, A * ease(t, TURN + .1, .2)); hand.setAttribute("transform", `translate(${(-300 + 367 * keys(t, 0, [TURN + .1, .6, 1]) + 7 * bump(t, TURN + .8, .5)).toFixed(1)} 243)`);
    g += put(36, 128, 1.36, word(t3), C3);
    // 오 와 о: 닮은 두 글자, 그리고 о 가 어 자리로 날아간다
    const C1 = show(t, s("c1") - .2, s("c2") - .05), fly = ease(t, s("c2") + 1.3, 1), [ex, ey] = peak(EO), ro = show(t, s("c1") + 1.5, s("c3") - .1); g += put(34, 112, 1.2, syl("ㅇ", 0), C1) + (C1 > .004 ? `<g opacity="${C1.toFixed(3)}"><text class="lab" x="94" y="278">한국어<tspan x="94" y="300" lang="mn">солонгос</tspan></text><text class="lab mn" x="262" y="278" opacity="${ease(t, s("c1") + 1.5, .4).toFixed(2)}">몽골어<tspan x="262" y="300" lang="mn">монгол</tspan></text></g>` : "");
    if (ro > .004) { const r = mix(40, 12, fly), pop = 1 + .25 * bump(t, s("c2") + 2.25, .4); g += `<circle class="mring" cx="${mix(262, ex * 1.06 - 44.5, fly).toFixed(1)}" cy="${(mix(172, ey * 1.06 - 22, fly) - 46 * Math.sin(fly * Math.PI)).toFixed(1)}" r="${(r * pop).toFixed(1)}" stroke-width="${mix(20, 7, fly).toFixed(1)}" opacity="${ro.toFixed(3)}"/>`; }
    // 오른쪽 위 글자
    const big = (m, x, o) => put(268 - 7 * x, 14 - 7 * x, .74 * (1 + .18 * x), syl("ㅇ", m), o); g += big(0, bump(t, s("O1"), .6), inB * (1 - ease(t, s("E1") - .5, .3)) * ease(t, s("O1") - .5, .4)) + big(1, bump(t, s("E1"), .5), inB * ease(t, s("E1") - .3, .3)) + big(1 - ease(t, s("d3") + .3, 1.2), bump(t, s("O2"), .6), inD);
    // 앞에서 본 입술, 그리고 마지막 거울
    const near = inD * ease(t, s("d2") - .2, .4), glass = show(t, s("d6") - .1, DUR + 1); if (near > .004) g += put(66, 322, .58, `<circle class="glass" r="98"/>` + lip(q.round), near); if (glass > .004) { const r = .5 - .5 * Math.cos(Math.max(0, t - s("d6")) * 2.3); g += put(180, 206, 1.5, `<circle class="glass" r="98"/>` + lip(Math.min(1, r * 1.3)), glass); }
    top.innerHTML = g; fade(note, inC * ease(t, s("c2") + 2.2, .4));
    let n = -1; CAP.forEach(([w], i) => { if (t >= s(w) - .12) n = i; }); const end = n < 0 ? 0 : HIDE[CAP[n][0]] ?? (n + 1 < CAP.length ? s(CAP[n + 1][0]) - .12 : 1e9), C = idle ? IDLE : n < 0 || t > end ? ["", "", ""] : CAP[n], key = C.join(); if (cap.dataset.k !== key) { cap.dataset.k = key;
      const [ko, mn] = [C[1], C[2]].map((x) => x ? x.split("|") : []), rows = (L, y, d) => L.map((l, i) => `<tspan x="180" y="${y + i * d}">${l}</tspan>`).join(""), y = ko.length > 1 ? 432 : 448;
      cap.innerHTML = rows(ko, y, 32); sub.innerHTML = rows(mn, ko.length ? y + 32 * ko.length + 3 : 452, 24); }
  } };
}
