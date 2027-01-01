// 소리에서 혀 자리와 입술 자음의 단서를 읽는다. 화면과 상관없는 계산만 있어서 배우기(tools/train.mjs)와 시험도 이 파일을 그대로 쓴다.
export const FS = 16000, V = ["i", "e", "a", "eo", "o", "u", "eu"];
const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
// 혀가 있어야 할 자리 [아래로 내려간 정도, 뒤로 간 정도]. 이 = 0, 아 = 1 로 두었을 때의 한국인 60명 평균(문승재 2007, F1·F2 로 셈)
export const SPOT = { i: [0, 0], e: [.6, .28], a: [1, 1], eo: [.65, 1.55], o: [.22, 2.1], u: [.06, 2], eu: [.22, .96] };

// 낮은 표본율로 줄이기: 창 씌운 sinc
export function down(x, fs, to) {
  if (to >= fs) return x; const q = fs / to, n = Math.floor(x.length / q), y = new Float32Array(n), R = Math.ceil(8 * q);
  for (let i = 0; i < n; i++) { const c = i * q; let s = 0, w = 0; for (let j = Math.max(0, Math.ceil(c - R)); j <= Math.min(x.length - 1, c + R); j++) { const t = (j - c) / q, k = (t ? Math.sin(Math.PI * t) / (Math.PI * t) : 1) * (.5 + .5 * Math.cos(Math.PI * (j - c) / (R + 1))); s += x[j] * k; w += k; } y[i] = s / w; }
  return y;
}
// 목소리 높이와 울림(0~1): 자기상관. 한 옥타브 아래로 잘못 잡지 않게 첫 봉우리를 쓴다
export function pitch(x, fs) {
  const lo = Math.floor(fs / 420), hi = Math.min(Math.ceil(fs / 70), x.length >> 1), n = x.length - hi; let e0 = 0, best = 0, at = 0; for (let i = 0; i < n; i++) e0 += x[i] * x[i]; if (e0 < 1e-9) return { f0: 0, v: 0 };
  const r = new Float32Array(hi + 1); for (let k = lo; k <= hi; k++) { let s = 0, e = 0; for (let i = 0; i < n; i++) { s += x[i] * x[i + k]; e += x[i + k] * x[i + k]; } r[k] = s / Math.sqrt(e0 * e + 1e-12); if (r[k] > best) best = r[k]; }
  for (let k = lo + 1; k < hi; k++) if (r[k] > best * .9 && r[k] >= r[k - 1] && r[k] >= r[k + 1]) { at = k; break; }
  return { f0: at ? fs / at : 0, v: at ? best : 0 };
}
// 소리의 결: 50ms 조각 → 멜 띠 24개 → 켑스트럼 12개. warp 는 배울 때 목 길이가 다른 사람을 흉내 내는 데만 쓴다
const N = 1024, LEN = 800, BANDS = 24, HANN = Float32Array.from({ length: LEN }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / LEN)), banks = {};
const bank = (w) => banks[w] ??= (() => { const m = (f) => Math.log(1 + f / 700), lo = m(150), hi = m(4500), p = Array.from({ length: BANDS + 2 }, (_, i) => 700 * (Math.exp(lo + (hi - lo) * i / (BANDS + 1)) - 1) * w * N / FS); return Array.from({ length: BANDS }, (_, b) => { const o = []; for (let k = Math.ceil(p[b]); k < p[b + 2]; k++) o.push([k, k < p[b + 1] ? (k - p[b]) / (p[b + 1] - p[b]) : (p[b + 2] - k) / (p[b + 2] - p[b + 1])]); return o; }); })();
function power(x) {   // 길이 1024 FFT
  const a = new Float64Array(N), b = new Float64Array(N); for (let i = 0, j = 0; i < N; i++) { if (i < x.length) a[j] = x[i] * HANN[i]; let k = N >> 1; while (j & k) { j ^= k; k >>= 1; } j |= k; }
  for (let s = 2; s <= N; s *= 2) for (let k = 0, h = s / 2; k < h; k++) { const c = Math.cos(2 * Math.PI * k / s), d = -Math.sin(2 * Math.PI * k / s); for (let i = k; i < N; i += s) { const u = a[i + h] * c - b[i + h] * d, v = a[i + h] * d + b[i + h] * c; a[i + h] = a[i] - u; b[i + h] = b[i] - v; a[i] += u; b[i] += v; } }
  return a.map((v, i) => v * v + b[i] * b[i]);
}
export function grain(x, warp = 1) {
  const P = power(x), S = bank(warp).map((o) => { let s = 1e-7; for (const [k, w] of o) s += P[k] * w; return Math.log(s); });
  return Array.from({ length: 12 }, (_, k) => { let s = 0; for (let j = 0; j < BANDS; j++) s += S[j] * Math.cos(Math.PI * (k + 1) * (j + .5) / BANDS); return s / 12; });
}
const LOW = 8000;
export function hear(x, warp) { let s = 0; for (const v of x) s += v * v; return { rms: Math.sqrt(s / x.length), ...pitch(down(x, FS, LOW), LOW), c: grain(x, warp) }; }   // x: 16 kHz, 50ms
export const mean = (a) => a[0].c.map((_, k) => a.reduce((s, q) => s + q.c[k], 0) / a.length);
export const sum = (a) => ({ c: mean(a), f0: mid(a.map((q) => q.f0)) });
// 내 "이"와 "아"의 한가운데를 기준점으로 빼서 사람과 마이크 차이를 지운 뒤, 배운 무게를 곱한다
export const rel = (c, me) => [...c.map((v, k) => v - (me.i.c[k] + me.a.c[k]) / 2), 1];
const soft = (f, W) => { const z = W.map((w) => w.reduce((s, v, k) => s + v * f[k], 0)), m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), t = e.reduce((a, b) => a + b); return e.map((v) => v / t); };
export function vowel(c, me, W) {
  const q = soft(rel(c, me), W), p = Object.fromEntries(V.map((k, i) => [k, q[i]])), at = (d) => V.reduce((s, k) => s + p[k] * SPOT[k][d], 0);
  return { p, best: V[q.indexOf(Math.max(...q))], low: at(0), back: at(1) };
}

// 목표로 들린 셈 칠까: 오와 우, 우와 으의 경계에 걸린 소리는 맞았다고 한다(사용자 결정). 카메라에 둥근 입술이 보이면 으보다 우를 더 믿는다. 오와 어는 가르치려는 차이라 봐주지 않는다
// ponytail: .3 과 .1 은 합성 음성 12명으로 정한 값. 실제 사람 녹음이 생기면 다시 정한다
const EDGE = { o: ["u"], u: ["o", "eu"] };
export const fits = (v, want, round) => v.best === want || (!!EDGE[want]?.includes(v.best) && v.p[want] >= v.p[v.best] * (round && v.best === "eu" ? .1 : .3));

// 음절 첫머리(16 kHz, 소리가 나기 전 조용한 때부터). hum = 입을 막은 채 어둡게 울린 시간(ㅁ), air = 울림 없이 숨만 나온 시간, up = 내 "아"보다 얼마나 높게 시작했나.
// f = 이 셋 + 세기의 흐름 + 첫머리 소리의 결. 배운 무게를 곱해 ㅁㅂㅍㅃ 을 가른다
export const FIRST = ["m", "b", "p", "pp"];
export function first(x, me) {
  const Q = []; for (let i = 0; i + LEN <= x.length; i += 160) Q.push(hear(x.subarray(i, i + LEN)));
  const top = Math.max(...Q.map((q) => q.rms)), at = (k) => Q[Math.max(0, Math.min(Q.length - 1, k))]; let s = -1;
  for (const v of [.6, .45]) if (s < 0) s = Q.findIndex((q, i) => q.v > v && q.rms > top * .1 && Q[i + 2]?.v > v && Q[i + 4]?.v > v); if (s < 0 || Q.length < s + 14) return null;
  const y = down(x, FS, LOW), W = LOW * .02, T = Q.map((_, i) => { let e = 0, d = 0; for (let j = i * 80 + 1; j < i * 80 + W; j++) { e += y[j] * y[j]; d += (y[j] - y[j - 1]) ** 2; } return [Math.sqrt(e / W), Math.sqrt(d / (e + 1e-12))]; }), low = [...T].map((t) => t[0]).sort((a, b) => a - b)[T.length * .05 | 0], tt = Math.max(...T.map((t) => t[0]));
  const B = mid(T.slice(s + 10, s + 24).map((t) => t[1])); let k = s, hum = 0, air = 0; while (k < s + 16 && T[k]?.[1] < B * .84) { hum += 10; k++; }   // 모음이 자리 잡은 뒤의 밝기와 견준다
  for (let i = s - 1; i >= 0 && T[i][0] > Math.max(low * 2.5, tt * .02); i--) air += 10;
  const f0 = Q.slice(s + 2, s + 10).filter((q) => q.v > .6 && q.f0).map((q) => q.f0), up = f0.length ? mid(f0) / me.a.f0 : 1, c = (i) => rel(at(s + i).c, me).slice(0, 12);
  const tail = Q.slice(s + 6, s + 24).filter((q) => q.v > .5 && q.rms > top * .25);   // 첫소리 바로 뒤의 모음
  return { hum, air, up, tail: tail.length ? tail : [at(s + 4)], f: [hum / 50, Math.min(air, 200) / 50, Math.log(up) * 5, ...[-8, -6, -4, -2, 0, 2, 4, 6].map((i) => Math.log10(at(s + i).rms / top + 1e-3)), ...c(0), ...c(3), ...c(-4), 1] };
}
export const lipSound = (o, W) => { const p = soft(o.f, W); return FIRST[p.indexOf(Math.max(...p))]; };
