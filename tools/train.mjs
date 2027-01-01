// 모음 판정 배우기와 시험: node tools/train.mjs (먼저 tools/voices.py, tools/say.sh). 합성 음성 12명이다. 사람 녹음이 아니다.
// 점수는 모두 "그 사람을 빼고 배운 뒤 그 사람으로 시험"한 값. 끝나면 모두로 다시 배워 ear-model.js 를 쓴다
import fs from "fs"; import * as E from "../ear.js"; const R = import.meta.dirname + "/raw/", { V } = E;
const wav = (f) => { const b = fs.readFileSync(f); let p = 12; while (b.toString("ascii", p, p + 4) !== "data") p += 8 + b.readUInt32LE(p + 4); const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1; return Float32Array.from({ length: n + 4800 }, (_, i) => (Math.sin(i * i) * .0005) + (i >= 3200 && i < n + 3200 ? b.readInt16LE(p + 8 + 2 * (i - 3200)) / 32768 : 0)); };
const EL = ["jin", "yul", "jiyoung", "bomi"], ALL = [...EL, "Yuna", "Eddy", "Flo", "Grandma", "Reed", "Rocko", "Sandy", "Shelley"], CO = ["", "m", "b", "p", "pp", "n", "d"], WARP = [.93, 1, 1.07];
const files = (v, n) => (EL.includes(v) ? [1, 2].map((s) => `${R}${v}_${n}_${s}.wav`) : [`${R}say/${v}_${n}.wav`]).filter((f) => fs.existsSync(f));
function cut(x, w, a, b) { const q = []; for (let i = 0; i + 800 <= x.length; i += 320) q.push(E.hear(x.subarray(i, i + 800), w)); const t = Math.max(...q.map((k) => k.rms)), on = q.findIndex((k) => k.rms > t * .25 && k.v > .6), g = q.slice(on + a, on + b).filter((k) => k.rms > t * .25 && k.v > .5); return g.length ? g : [q[on + 2]]; }
const D = [], ME = {}, wavs = {};
for (const v of ALL) for (const w of WARP) { const me = ME[v + w] = Object.fromEntries(["i", "a"].map((n) => [n, E.sum(files(v, n).flatMap((f) => cut(wavs[f] ??= wav(f), w, 4, 25)))])); for (const c of CO) for (const n of V) for (const f of files(v, c + n)) { const g = cut(wavs[f] ??= wav(f), w, 3, c ? 12 : 25); D.push({ v, w, c, n, f, me, x: E.rel(E.mean(g), me), one: [0, .5, .99].map((k) => E.rel(g[g.length * k | 0].c, me)) }); } }
const LIP = E.FIRST, F = D.filter((r) => LIP.includes(r.c) && r.w === 1).map((r) => ({ v: r.v, c: r.c, n: r.n, o: E.first(wavs[r.f], r.me) })), none = F.filter((r) => !r.o).length;
function soft(X, Y, U, C, l2, its) {   // 소프트맥스 회귀
  const d = X[0].length, n = X.length, A = new Float64Array(n * d), W = new Float64Array(C * d), M = new Float64Array(C * d), S = new Float64Array(C * d), G = new Float64Array(C * d), z = new Float64Array(C), T = U.reduce((a, b) => a + b); X.forEach((x, i) => A.set(x, i * d));
  for (let it = 1; it <= its; it++) { G.fill(0); for (let i = 0; i < n; i++) { let m = -1e9, t = 0; for (let c = 0; c < C; c++) { let s = 0; for (let k = 0; k < d; k++) s += W[c * d + k] * A[i * d + k]; z[c] = s; if (s > m) m = s; } for (let c = 0; c < C; c++) t += z[c] = Math.exp(z[c] - m); for (let c = 0; c < C; c++) { const g = (z[c] / t - (c === Y[i] ? 1 : 0)) * U[i] / T; for (let k = 0; k < d; k++) G[c * d + k] += g * A[i * d + k]; } }
    for (let k = 0; k < C * d; k++) { const g = G[k] + l2 * W[k]; M[k] = .9 * M[k] + .1 * g; S[k] = .99 * S[k] + .01 * g * g; W[k] -= .08 * (M[k] / (1 - .9 ** it)) / (Math.sqrt(S[k] / (1 - .99 ** it)) + 1e-8); } }
  return Array.from({ length: C }, (_, c) => [...W.subarray(c * d, c * d + d)].map((q) => +q.toFixed(3)));
}
function learn(ok) {
  const X = [], Y = [], U = []; for (const r of D) if (ok(r)) for (const x of [r.x, ...r.one]) { X.push(x); Y.push(V.indexOf(r.n)); U.push((EL.includes(r.v) ? 2 : 1) * (r.c ? 1 : 2)); } const g = F.filter((r) => ok(r) && r.o);
  return { vowel: soft(X, Y, U, 7, 2e-4, 200), first: soft(g.map((r) => r.o.f), g.map((r) => LIP.indexOf(r.c)), g.map((r) => (EL.includes(r.v) ? 2 : 1)), 4, 1e-2, 400) };
}
const part = process.argv[2]?.split(",") ?? [], out = [];
if (part.length) { for (const v of part) { const W = learn((r) => r.v !== v); for (const r of D) if (r.v === v && r.w === 1) { const q = E.vowel(r.x.slice(0, 12).map((z, k) => z + (r.me.i.c[k] + r.me.a.c[k]) / 2), r.me, W.vowel); out.push({ v, c: r.c, n: r.n, g: q.best, oe: q.p.o > q.p.eo ? "o" : "eo" }); } for (const r of F) if (r.v === v) out.push({ v, c: r.c, lip: r.o ? E.lipSound(r.o, W.first) : "못 잼" }); } console.log(JSON.stringify(out)); process.exit(); }
// 나눠서 한꺼번에 시험한다
import { execFile } from "child_process"; const res = (await Promise.all([0, 1, 2, 3].map((i) => new Promise((ok, no) => execFile("node", [process.argv[1], ALL.filter((_, k) => k % 4 === i).join()], { maxBuffer: 1e8 }, (e, s) => (e ? no(e) : ok(JSON.parse(s)))))))).flat();
const pc = (a, f) => { const k = a.filter(f).length; return `${k}/${a.length} (${Math.round(k / a.length * 100)}%)`; };
for (const [name, set] of [["자연스러운 목소리 4", EL], ["맥 목소리 8", ALL.slice(4)]]) { const a = res.filter((q) => set.includes(q.v)), r = a.filter((q) => q.n), lip = a.filter((q) => q.lip); console.log(`${name}\n  모음 일곱 가운데 하나: 홀로 ${pc(r.filter((q) => !q.c), (q) => q.g === q.n)}, 자음 뒤 ${pc(r.filter((q) => q.c), (q) => q.g === q.n)}\n  오·어 둘 가운데: ${pc(r.filter((q) => /^e?o$/.test(q.n)), (q) => q.oe === q.n)}\n  첫소리 ${pc(lip, (q) => q.lip === q.c)}: ${LIP.map((c) => `${c} ${pc(lip.filter((q) => q.c === c), (q) => q.lip === c)}`).join(", ")}`); }
console.log("모음 헷갈림(줄 = 낸 소리)\n      " + V.map((k) => k.padStart(4)).join("")); for (const a of V) console.log(a.padStart(5), V.map((b) => String(res.filter((q) => q.n === a && q.g === b).length).padStart(4)).join(""));
fs.writeFileSync(import.meta.dirname + "/../ear-model.js", `// tools/train.mjs 가 쓴 무게. vowel 줄 = ${V.join(", ")}\nexport default ${JSON.stringify(learn(() => true))};\n`);
