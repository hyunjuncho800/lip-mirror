"""설명 영상의 소리를 한 줄로 잇는다 → media/why.mp3, why-time.js (문장마다 시작·끝 초). 사용: python why_mix.py"""
import json, pathlib, subprocess, numpy as np
T = pathlib.Path(__file__).parent; R = T/"raw/why"; X = T/"../../lecture-batchim-l/assets/sfx"; SR = 44100
TAKE = {"c2": 2}                                   # 둘째 녹음을 쓸 문장: {"a1": 2}
def load(p, gain=1): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32) * gain
# (이름, 앞 쉼). O·E 는 연습 화면의 본보기 "오"·"어"와 같은 소리
SEQ = [("a1", .7), ("a2", .55), ("a3", .45), ("b1", .8), ("O1", .35), ("b2", .3), ("E1", .55), ("b3", .3), ("c1", .9), ("c2", .35), ("c3", .55), ("d1", .8), ("d2", .4), ("d3", .25), ("O2", .35), ("d5", .5), ("d6", .7)]
t, at, clips = 0, {}, []
for k, gap in SEQ:
    p = R/f"{k}_{TAKE.get(k, 1)}.wav" if k[0] not in "OE" else T/"../media/snd"/("o.mp3" if k[0] == "O" else "eo.mp3")
    a = load(p); a = a * (.11 / max(1e-4, np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)))); t += gap; at[k] = [round(t, 3), round(t + len(a)/SR, 3)]; clips.append((t, a)); t += len(a)/SR
dur = round(t + 1.4, 2); mix = np.zeros(int(dur*SR) + SR, np.float32)
def put(s, a): i = int(s*SR); mix[i:i+len(a)] += a[:len(mix)-i]
for s, a in clips: put(s, a)
turn = at["a2"][0] + 1.45                   # "거기"라고 말하기 직전: ㅗ가 ㅓ로 돈다
w, p, c = load(X/"whoosh-short.mp3", .16), load(X/"pop.mp3", .3), load(X/"chime.mp3", .35)
for s in (turn - .1, at["c3"][0] + 2.2, at["d5"][0] - .45): put(s, w)
for s in (at["O1"][0] - .05, at["E1"][0] - .05, at["c2"][0] + 2.25): put(s, p)
put(at["d5"][1] - .1, c)
pad = load(X/"pad-a.wav"); f = int(2*SR); loop = pad.copy(); loop[:f] = loop[:f]*np.linspace(0, 1, f) + loop[-f:]*np.linspace(1, 0, f); loop = loop[:-f]   # 이음매 없이 되풀이
bed = np.tile(loop, int(np.ceil(len(mix)/len(loop))))[:len(mix)] * .13; n = int(dur*SR); e = np.ones(len(mix)); e[:SR] = np.linspace(0, 1, SR); e[n-int(1.3*SR):n] = np.linspace(1, 0, int(1.3*SR)); e[n:] = 0
mix = (mix + bed * e)[:n]; mix *= .89 / max(.89, np.abs(mix).max())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-b:a", "112k", T/"../media/why.mp3"], input=mix.astype(np.float32).tobytes(), check=True)
(T/"../why-time.js").write_text("// tools/why_mix.py 가 만든 파일\nexport const AT = " + json.dumps(at) + ", TURN = " + str(round(turn, 3)) + ", DUR = " + str(dur) + ";\n"); print(dur, at)
