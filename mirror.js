// 입속 거울 시험판. 카메라는 입술을, 소리는 혀 자리와 첫소리를 맡는다. 영상과 소리는 이 기기 안에서만 다루고 저장하거나 보내지 않는다(남는 것은 본보기 입술의 너비·높이뿐, localStorage).
import * as E from "./ear.js"; import M from "./ear-model.js"; import { mouth, REST } from "./mouth.js"; import { film, CHAP, DUR } from "./why.js"; import { mn, two } from "./mn.js";
const $ = (i) => document.getElementById(i), z = (ms) => new Promise((r) => setTimeout(r, ms)), mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], clip = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), B = document.body, video = $("video"), g = $("cv").getContext("2d"), now = () => performance.now();

// ── 소리 표: 자음과 모음마다 무엇이 맞아야 하는지. 소리를 더하려면 여기와 tools/train.mjs 에 더한다
const CON = { "": { ch: "ㅇ", i: 11 }, m: { ch: "ㅁ", i: 6, name: "콧소리" }, b: { ch: "ㅂ", i: 7, name: "약한 숨" }, p: { ch: "ㅍ", i: 17, name: "센 숨" }, pp: { ch: "ㅃ", i: 8, name: "숨 없음" } };
// r = 입술 너비 ÷ 다문 입 너비, h = 벌어진 높이 ÷ 다문 입 너비. 오·어는 가상 얼굴 둘로 잰 값, 나머지는 짐작값이라 저장한 본보기가 있으면 그것을 쓴다
const VOW = { i: { j: 20, r: 1.08, h: .08 }, eu: { j: 18, r: 1.04, h: .07 }, u: { j: 13, r: .78, h: .05, round: 1 }, e: { j: 5, r: 1.04, h: .14, min: .06 }, eo: { j: 4, r: .96, h: .18, min: .06 }, o: { j: 8, r: .8, h: .05, round: 1 }, a: { j: 0, r: 1, h: .32, min: .13 } };
const letter = (c, v) => String.fromCharCode(0xAC00 + (CON[c].i * 21 + VOW[v].j) * 28), SR = .1, SH = .09;
let own = {}; try { own = JSON.parse(localStorage.lipOwn) ?? {}; } catch {}
const lipOf = (v) => ({ ...VOW[v], ...own[v] }), lipGap = (m, v) => { const t = lipOf(v); return Math.hypot((m.r - t.r) / SR, (m.h - t.h) / SH); };
const quote = (t) => `“${t}”`;

// ── 왜 헷갈릴까요
const KO = { 이: [353, 2442], 에: [603, 2205], 아: [871, 1475], 어: [619, 1023], 오: [413, 752], 우: [377, 822], 으: [435, 1514] }, MN = { и: [278, 2524], э: [387, 2300], а: [903, 1483], о: [602, 1044], ө: [388, 867], у: [377, 981], ү: [305, 694] };   // F1, F2 (Hz) 남녀 합친 평균, 이중진 2010 표 3
const WHY = [
  { t: "몽골어 о와 한국어 어는 거의 같은 소리예요", p: "혀의 높이와 앞뒤를 재 보면 두 소리가 겹쳐요. 그래서 한국어 ‘오’를 о처럼 읽으면 ‘어’로 들리기 쉬워요. 몽골인 학습자가 ‘오’를 이 소리로 바꿔 말한다는 연구도 있어요.", w: [2750, 590, 245, 1040], on: "이에아어으иэао" },
  { t: "‘오’와 ‘우’ 둘레에는 몽골어 소리가 셋이나 있어요", p: "ө, у, ү가 모두 가까이 모여 있어요. 한국어 ‘오’와 똑같은 자리는 없어서, 어느 소리로 내야 할지 새로 익혀야 해요.", w: [1090, 610, 272, 470], on: "오우өуү" }];
let frame = [...WHY[0].w], anim = 0;
function chart(w, on) {
  const X = (f) => 34 + Math.log(w[0] / f) / Math.log(w[0] / w[1]) * 332, Y = (f) => 30 + Math.log(f / w[2]) / Math.log(w[3] / w[2]) * 262, off = { 어: [-38, 4], о: [36, 14], 오: [0, 42], 우: [-4, -18], ө: [14, 40], у: [0, -17], ү: [0, -17], 이: [28, 4], и: [0, -15], 에: [-2, 40], э: [6, 36], 아: [-26, 8], а: [25, 24], 으: [0, 38] };
  const dot = (k, [a, b], c) => { const x = X(b), y = Y(a), far = !on.includes(k), q = off[k]; return x < 0 || x > 400 || y < 0 || y > 320 ? "" : `<circle class="${c}d${far ? " far" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/>` + (far ? "" : `<text class="${c === "k" ? "ko" : "mn"}" x="${(x + q[0]).toFixed(1)}" y="${(y + q[1]).toFixed(1)}">${k}</text>`); };
  $("map").innerHTML = [["혀가 위", 200, 12, 0], ["혀가 아래", 200, 318, 0], ["혀가 앞", 16, 165, -90], ["혀가 뒤", 388, 165, 90]].map(([k, x, y, a]) => `<text class="ax" x="${x}" y="${y}" transform="rotate(${a} ${x} ${y})">${k}<tspan dx="6" lang="mn">${mn(k)}</tspan></text>`).join("") + Object.entries(MN).map(([k, v]) => dot(k, v, "m")).join("") + Object.entries(KO).map(([k, v]) => dot(k, v, "k")).join("") + (on.includes("о") ? `<circle class="pair" cx="${X(1033).toFixed(1)}" cy="${Y(610).toFixed(1)}" r="21"/>` : "");
}
function why(n) {
  const q = WHY[n]; $("whyT").innerHTML = two(q.t); $("whyP").innerHTML = two(q.p); $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === n)); cancelAnimationFrame(anim);
  const from = [...frame], t0 = now(), still = matchMedia("(prefers-reduced-motion: reduce)").matches, step = () => { const t = still ? 1 : clip((now() - t0) / 700), e = t * t * (3 - 2 * t); frame = from.map((v, i) => v * (q.w[i] / v) ** e); chart(frame, q.on); if (t < 1) anim = requestAnimationFrame(step); }; step();
}

// 움직이는 설명: 소리의 시계를 따라 그린다. 화면을 누르면 멈추고, 아래 네 칸으로 건너뛴다
const reel = film($("reel")), voice = new Audio(), loaded = fetch("media/why.mp3").then((r) => r.blob()).then((b) => { voice.src = URL.createObjectURL(b); }); let seen = false;   // 통째로 받아 둔다: 구간 요청을 모르는 서버에서도 건너뛸 수 있다
$("chap").innerHTML = CHAP.map(([n, t]) => `<button data-at="${t}">${two(n)}</button>`).join("");
function tick() { const t = voice.currentTime; reel.at(t, !seen); $("chap").childNodes.forEach((b, i) => { const a = CHAP[i][1], z = CHAP[i + 1]?.[1] ?? DUR, p = clip((t - a) / (z - a)); b.style.setProperty("--p", p.toFixed(3)); b.setAttribute("aria-current", seen && t >= a && t < z); }); if (!voice.paused) requestAnimationFrame(tick); }
const play = async (t) => { await loaded; if (t !== undefined) voice.currentTime = t; seen = true; voice.play().catch(() => {}); };
voice.onplay = voice.onpause = voice.onseeked = () => { const on = !voice.paused; $("playB").classList.toggle("on", on); $("playB").setAttribute("aria-label", on ? "멈춤" : "설명 재생"); tick(); };
$("playB").onclick = () => { if (!voice.paused) voice.pause(); else play(voice.ended ? 0 : undefined); }; $("chap").onclick = (e) => { const b = e.target.closest("button"); if (b) play(+b.dataset.at + .05); };

// ── 카메라: 얼굴 점 → 고개 기울기를 바로잡은 입술 너비와 벌어진 높이(두 눈 사이 거리 = 1)
let model, base, view, face = null, lips = [], last = -1;
export function measure(P, W, H) {
  const at = (i) => [P[i].x * W, P[i].y * H], [ax, ay] = at(33), [bx, by] = at(263), eye = Math.hypot(bx - ax, by - ay), [lx, ly] = at(61), [rx, ry] = at(291), nose = at(1)[0], turn = Math.max((nose - ax) / (bx - nose), (bx - nose) / (nose - ax));
  return { E: eye, cx: (lx + rx) / 2, cy: (ly + ry) / 2, w: Math.hypot(rx - lx, ry - ly) / eye, o: Math.hypot(at(13)[0] - at(14)[0], at(13)[1] - at(14)[1]) / eye, turn: turn > 0 ? turn : 9 };
}
function look() {
  const W = video.videoWidth, H = video.videoHeight, N = 420; if (!model || video.readyState < 2 || video.currentTime === last || !W) return; last = video.currentTime;
  const f = model.detectForVideo(video, now()).faceLandmarks[0], m = f && measure(f, W, H); face = m && m.turn < 1.7 ? { ...m, t: now(), r: base ? m.w / base.w : 1, h: m.o / (base ? base.w : m.w) } : null;
  if (face) { lips.push(face); while (lips[0].t < now() - 2500) lips.shift(); } const goal = m ? [m.cx, m.cy, m.E * 1.15] : view ?? [W / 2, H / 2, Math.min(W, H)]; view = view ? view.map((v, i) => v + (goal[i] - v) * .25) : goal;
  const q = N / view[2]; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#8fa79b"; g.fillRect(0, 0, N, N); g.setTransform(-q, 0, 0, q, N / 2 + view[0] * q, N / 2 - view[1] * q); g.drawImage(video, 0, 0);
}
const far = (a) => { const s = [...a].sort((x, y) => Math.hypot((y.r - 1) / SR, y.h / SH) - Math.hypot((x.r - 1) / SR, x.h / SH)).slice(0, Math.ceil(a.length / 2)); return s.length ? { r: mid(s.map((m) => m.r)), h: mid(s.map((m) => m.h)) } : null; };   // 다문 입에서 가장 멀리 움직인 쪽 절반의 가운데 값

// ── 마이크: 50ms 조각을 계속 듣고, 말이 시작되면 한 번의 발화(talk)로 묶는다
let ctx, near, wide, me = null, hush = .004, talk = null, quietAt = 0, mute = 0, heard = null, onTalk = null, lastEar = 0;
const pull = (an, ms) => { const a = new Float32Array(an.fftSize); an.getFloatTimeDomainData(a); return E.down(a.subarray(Math.max(0, a.length - Math.ceil(ms * ctx.sampleRate / 1000) - 8)), ctx.sampleRate, E.FS); };
function listen() {
  if (!near || now() - lastEar < 15) return; lastEar = now(); if (now() < mute) { talk = null; return; }
  const q = { ...E.hear(pull(near, 50).subarray(0, 800)), t: now() }, loud = q.rms > hush, ring = loud && q.v > .5; heard = q;
  if (loud) quietAt = q.t;
  if (!talk) { if (ring && q.v > .6) talk = { t: q.t, a: [], n: 0 }; else return; }
  if (ring) talk.a.push(q); talk.top = Math.max(talk.top ?? 0, q.rms);
  if (!talk.first && q.t - talk.t > 450 && me) { talk.first = E.first(pull(wide, 680), me) ?? "?"; if (talk.first.tail && (con || !talk.v)) { talk.all = talk.first.tail; talk.v = E.vowel(E.mean(talk.all), me, M.vowel); talk.set = con; } }
  // 끝 10조각만 보면 말끝에 힘이 빠진 소리로 판정이 뒤집힌다: 짧은 말은 통째로, 길게 끌면 마지막 0.6초쯤을 본다
  const b = talk.a.filter((k) => k.t > talk.t + 70 && k.rms > talk.top * .25); if (b.length > 2 && me && !talk.set) { talk.v = E.vowel(E.mean(b.slice(-40)), me, M.vowel); talk.all = b; }
  const done = q.t - quietAt > 260 && q.t - talk.t > 500; if (me && (talk.v || done)) onTalk?.(talk, done); if (done) talk = null;
}

// ── 그림
const fig = mouth($("mouth")); let pose = { ...REST }, aim = { ...REST }, demo = 0;
const target = (v) => ({ low: E.SPOT[v][0], back: E.SPOT[v][1], round: VOW[v].round ?? 0, open: clip(VOW[v].h / .32), nose: 0 });
function paint() {
  if (now() > demo) { if (base && face) { aim.round = clip((.98 - face.r) / .17); aim.open = clip(face.h / .32); } else if (talk?.v) { aim.round = talk.v.p.o + talk.v.p.u; aim.open = clip(talk.v.low * .9 + .1); } else if (!talk && now() - quietAt > 900) aim.round = aim.open = 0;
    if (talk?.v) { aim.low = talk.v.low; aim.back = talk.v.back; aim.nose = 0; } else if (now() - quietAt > 1500) Object.assign(aim, { low: REST.low, back: REST.back, nose: REST.nose }); }
  for (const k in pose) pose[k] += (aim[k] - pose[k]) * .22; fig.pose(pose);
}
function loop() { if (!$("play").hidden) { look(); listen(); paint(); } requestAnimationFrame(loop); }

// ── 화면 글
let con = "", vow = "o", mode = "off", held = "", since = 0;
const say = (t, s) => { if ($("say").textContent !== t) { $("say").textContent = t; $("sayMn").textContent = mn(t); } if (s !== undefined) $("sub").innerHTML = two(s); };
const read = (a) => { $("read").innerHTML = a.map(([k, t, ok]) => `<div class="${ok ? "y" : ""}">${k} <span lang="mn">${mn(k)}</span><b>${t}</b><span lang="mn">${mn(t) || "&nbsp;"}</span></div>`).join(""); };
const blank = () => read(mode === "off" ? [] : [...(model ? [["입술", "–"]] : []), ...(con ? [["첫소리", "–"]] : []), ["혀", "–"]]);
function pick(c, v, play) {
  con = c; vow = v; B.classList.remove("ok"); held = ""; $("big").textContent = letter(c, v); fig.goal(target(v)); blank();
  $("cons").innerHTML = Object.entries(CON).map(([k, q]) => `<button data-c="${k}" aria-pressed="${k === c}">${q.ch}</button>`).join(""); $("vow").innerHTML = ["i", "eu", "u", "e", "eo", "o", "앞", "a", "뒤"].map((k) => (VOW[k] ? `<button data-v="${k}" aria-pressed="${k === v}">${letter(c, k)}</button>` : `<i>${two(`혀 ${k}쪽`)}</i>`)).join("");
  $("save").hidden = !(mode === "free" && base && !c); $("reset").hidden = !(mode === "free" && own[v]);
  if (play) show(c, v); if (mode === "off") say(HINT[v], c ? { m: "ㅁ은 입술을 붙인 채 코로 먼저 울려요.", b: "ㅂ은 입술을 붙였다가 낮고 약하게 터뜨려요.", p: "ㅍ은 입술을 붙였다가 높게, 숨을 세게 내보내요.", pp: "ㅃ은 입술을 꼭 붙였다가 숨 없이 단단하게 내요." }[c] : "점선이 혀가 가야 할 자리예요."); else if (mode === "free") say(`${quote(letter(c, v))} 하고 말해 보세요`, "");
}
const HINT = { i: "혀를 앞쪽 위로 올려요", eu: "혀를 가운데 위로 올려요", u: "혀를 뒤쪽 위로, 입술은 둥글게", e: "혀를 앞쪽 가운데에 둬요", eo: "혀를 조금 내리고 입술 힘을 빼요", o: "혀를 뒤쪽 위로, 입술은 둥글게", a: "혀와 턱을 아래로 내려요" };
const snd = new Audio();
function show(c, v) {   // 본보기: 소리를 들려주며 그림 속 입이 먼저 움직인다
  const T = target(v); snd.src = `media/snd/${c + v}.mp3`; mute = now() + 1100; demo = now() + 1100; quietAt = now(); if (c) { Object.assign(aim, { ...T, open: 0, round: T.round * .4, nose: c === "m" ? 1 : 0 }); setTimeout(() => Object.assign(aim, T), 260); } else Object.assign(aim, T); setTimeout(() => snd.play().catch(() => {}), c ? 140 : 60);
}

// ── 판정: 입술(카메라) · 첫소리(소리) · 혀(소리)를 따로 보고, 고칠 것 한 가지만 말한다
function check(t) {
  const out = [], tip = [], v = t.v; let rnd = false; const hop = (a, b) => lips.filter((m) => m.t > a && m.t < b);
  if (model && base) {
    const m = far(hop(t.t + 60, now())), shut = con && Math.min(...hop(t.t - 600, t.t + 160).map((q) => q.h)) < .035, T = lipOf(vow), best = m && Object.keys(VOW).sort((a, b) => lipGap(m, a) - lipGap(m, b))[0], round = rnd = !!VOW[best]?.round;
    if (!m) { out.push(["입술", "안 보여요"]); tip.push("얼굴이 보이게 해 주세요"); }
    else if (con && !shut) { out.push(["입술", "안 붙었어요"]); tip.push("입술을 한 번 붙였다 떼세요"); }
    else if (T.round && !round) { out.push(["입술", "덜 둥글어요"]); tip.push("입술을 더 둥글게 모으세요"); }
    else if (!T.round && round) { out.push(["입술", "둥글어요"]); tip.push("입술을 모으지 말고 힘을 빼세요"); }
    else if (m.h < (T.min ?? 0)) { out.push(["입술", "덜 벌어졌어요"]); tip.push("턱을 조금 더 내리세요"); }
    else out.push(["입술", con ? "붙였다 뗐어요" : T.round ? "둥글어요" : "힘을 뺐어요", 1]);
    t.lip = m;
  }
  if (con) { const k = t.first && t.first !== "?" ? E.lipSound(t.first, M.first) : null; out.push(["첫소리", k ? CON[k].name : "못 들었어요", k === con]); if (!k) tip.push("조금 더 크게 말해 보세요"); else if (k !== con) tip.push({ m: "입술을 붙인 채 먼저 ‘음’ 하고 울리세요", b: k === "m" ? "콧소리 없이 입술을 터뜨리세요" : "힘을 빼고 낮게 시작하세요", p: "더 높게, 숨을 세게 내보내세요", pp: k === "p" ? "숨을 내보내지 말고 단단하게 내세요" : "목에 힘을 주고 높게 시작하세요" }[con]); }
  const S = E.SPOT[vow], dl = S[0] - v.low, db = S[1] - v.back, right = E.fits(v, vow, rnd); out.push(["혀", `${letter("", right ? vow : v.best)} 자리`, right]);
  if (!right) tip.push(Math.abs(dl) / .4 > Math.abs(db) / .8 ? (dl > 0 ? "혀를 조금 더 내리세요" : "혀를 조금 더 올리세요") : db > 0 ? "혀를 더 뒤로 당기세요" : "혀를 더 앞으로 미세요");
  return { out, tip: tip[0] ?? `좋아요, ${quote(letter(con, vow))} 맞아요`, ok: !tip.length };
}
function free(t, done) {
  if (mode !== "free" || (con && !t.first)) return; if (!t.v) { if (t.a.length > 1) say("조금 더 크고 길게 말해 보세요", ""); return; } const r = check(t); if (r.tip !== held) { held = r.tip; since = now(); if (!done && !con && !t.shown) return; } if (!done && now() - since < 220) return;   // 글자가 깜빡이지 않게 잠깐 이어질 때만 바꾼다
  t.shown = 1; say(r.tip, ""); read(r.out); B.classList.toggle("ok", r.ok); keep = t.lip ?? keep;
}
let keep = null; onTalk = free;

// ── 켜기와 맞추기
async function open() {
  $("go").hidden = true; say("준비하고 있어요", "얼굴 찾는 도구를 처음 한 번 받아 와요."); ctx ??= new (window.AudioContext ?? window.webkitAudioContext)(); ctx.resume();
  const ask = (c) => navigator.mediaDevices.getUserMedia(c), cam = { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } }, mic = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }; let s, err;
  try { s = await ask({ video: cam, audio: mic }); } catch (e) { err = e; try { s = await ask({ audio: mic }); } catch {} }   // 카메라가 없으면 소리만으로 한다
  if (!s) { say("마이크를 쓸 수 없어요", err?.name === "NotAllowedError" ? "주소창 옆 단추에서 카메라와 마이크를 허용한 뒤 다시 눌러 주세요." : "다른 앱이 마이크를 쓰고 있는지 확인해 주세요."); $("go").hidden = false; return; }
  const src = ctx.createMediaStreamSource(s); near = ctx.createAnalyser(); near.fftSize = 4096; wide = ctx.createAnalyser(); wide.fftSize = 32768; src.connect(near); src.connect(wide);
  if (s.getVideoTracks().length) try {
    video.srcObject = new MediaStream(s.getVideoTracks()); await video.play(); const { FaceLandmarker, FilesetResolver } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm"), make = async (delegate) => { const m = await FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate }, runningMode: "VIDEO", numFaces: 1 }); m.detectForVideo(video, now()); return m; };   // 그래픽 가속이 없으면 첫 프레임에서야 실패한다
    model = await make("GPU").catch(() => make("CPU")); $("cv").hidden = false;
  } catch { model = null; }
  await fit(); ready();
}
async function fit() {
  mode = "fit"; $("keys").hidden = true; $("read").hidden = true; fig.goal(null); $("big").textContent = ""; me = base = null; B.classList.remove("ok");
  for (;;) { say(model ? "입을 다물고 정면을 보세요" : "잠깐 조용히 있어 주세요", model ? "입 크기와 주변 소리를 재고 있어요." : "주변 소리를 재고 있어요."); lips = []; const n = []; for (let i = 0; i < 28; i++) { await z(50); if (heard) n.push(heard.rms); } hush = clip(mid(n) * 3.5, .003, .05); const a = lips.filter((m) => m.o / m.w < .08); if (!model) break; if (a.length > 5) { base = { w: mid(a.map((m) => m.w)) }; break; } }
  for (let again = 0; ; again++) {
    const got = {}; for (const k of ["a", "i"]) { $("big").textContent = letter("", k); fig.goal(target(k)); say(`${quote(letter("", k))} 하고 길게 말하세요`, again ? "두 소리가 비슷하게 들렸어요. 조금 더 크고 또렷하게 해 주세요." : "내 목소리에 맞추고 있어요. 두 소리는 몽골어에도 있어요."); got[k] = await new Promise((ok) => { const a = [], id = setInterval(() => { if (heard && heard.rms > hush && heard.v > .5 && heard !== a.at(-1)) { a.push(heard); aim = target(k); demo = now() + 200; } if (a.length > 24) { clearInterval(id); ok(E.sum(a.slice(4))); } }, 16); }); say("좋아요", ""); while (now() - quietAt < 350) await z(50); }
    me = got; if (E.vowel(got.a.c, me, M.vowel).best === "a" && E.vowel(got.i.c, me, M.vowel).best === "i") return; me = null;
  }
}
function ready() { mode = "free"; talk = null; onTalk = free; $("keys").hidden = $("read").hidden = false; $("ten").hidden = false; $("go").hidden = false; $("go").innerHTML = two("본보기 소리 듣기"); pick(con, vow); if (!model) $("sub").innerHTML = two("카메라 없이 소리만 들어요."); }

// ── 열 번 시험: 오와 어를 섞어 말하고, 카메라만·소리만·둘을 합쳐 각각 몇 번 가렸는지 본다
async function ten() {
  mode = "test"; $("keys").hidden = $("read").hidden = $("go").hidden = true; fig.goal(null); B.classList.remove("ok"); const L = ["o", "o", "o", "o", "o", "eo", "eo", "eo", "eo", "eo"]; for (let i = 9; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } const hit = { cam: 0, ear: 0, both: 0 };
  for (let i = 0; i < 10; i++) { $("big").textContent = letter("", L[i]); say(`${quote(letter("", L[i]))} 하고 말하세요`, `열 번 중 ${i + 1}번째`); talk = null; const t = await new Promise((ok) => { onTalk = (t, done) => { if (done && t.v) ok(t); }; }); onTalk = null;
    const e = E.vowel(E.mean(t.all), me, M.vowel).p, a = Math.log((e.o + 1e-4) / (e.eo + 1e-4)), m = model && far(lips.filter((q) => q.t > t.t + 60 && q.t < quietAt)), c = m ? lipGap(m, "eo") - lipGap(m, "o") : 0, ok = (s) => (s > 0) === (L[i] === "o"); hit.ear += ok(a); if (m) hit.cam += ok(c); hit.both += ok(clip(a, -4, 4) + 2 * c); say("입을 다무세요", ""); await z(700); }
  mode = "end"; $("talk").hidden = true; $("end").hidden = false; $("big").textContent = ""; $("endT").innerHTML = two("열 번 가운데 맞힌 횟수"); $("endN").innerHTML = [...(model ? [["카메라만", hit.cam]] : []), ["소리만", hit.ear], ...(model ? [["둘을 합쳐", hit.both]] : [])].map(([k, n]) => `<div><dt>${two(k)}</dt><dd>${n}</dd></div>`).join(""); const n = model ? hit.both : hit.ear; $("endP").innerHTML = two(n >= 9 ? "오와 어가 뚜렷하게 구별돼요." : n >= 7 ? "대체로 구별되지만 헷갈리는 때가 있어요." : "아직 구별이 약해요. 조용한 곳에서 입을 크게 움직여 다시 해 보세요."); $("go").innerHTML = two("연습으로 돌아가기"); $("go").hidden = false;
}

// ── 단추
for (const i of ["toWhy", "toPlay", "try", "go", "save", "reset", "ten"]) $(i).innerHTML = two($(i).textContent); document.querySelectorAll("[data-two]").forEach((n) => { n.innerHTML = two(n.textContent); });
const go = (p) => { if (p) voice.pause(); $("why").hidden = p; $("play").hidden = !p; $("toWhy").setAttribute("aria-pressed", !p); $("toPlay").setAttribute("aria-pressed", p); scrollTo(0, 0); if (p && mode === "off") pick(con, vow); };
$("toWhy").onclick = () => go(false); $("toPlay").onclick = $("try").onclick = () => go(true); $("tabs").onclick = (e) => { const t = e.target.closest("button"); if (t) why(+t.dataset.t); };
$("cons").onclick = (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.c, vow, true); }; $("vow").onclick = (e) => { const b = e.target.closest("button"); if (b) pick(con, b.dataset.v, true); };
$("go").onclick = () => { if (mode === "off") open(); else if (mode === "end") { $("end").hidden = true; $("talk").hidden = false; ready(); } else show(con, vow); }; $("ten").onclick = ten;
$("save").onclick = () => { if (!keep) return say("먼저 한 번 말해 주세요", ""); own[vow] = { r: +keep.r.toFixed(3), h: +keep.h.toFixed(3) }; try { localStorage.lipOwn = JSON.stringify(own); } catch {} pick(con, vow); say("본보기로 저장했어요", "입술 너비와 높이 숫자만 이 기기에 남아요."); };
$("reset").onclick = () => { delete own[vow]; try { localStorage.lipOwn = JSON.stringify(own); } catch {} pick(con, vow); };
why(0); tick(); loop();
