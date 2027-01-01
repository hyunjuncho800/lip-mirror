"""본보기·시험 소리: 한국어 목소리 네 개로 모음 7개와 입술 자음 음절을 만든다. 결과는 raw/<목소리>_<음절>_<씨앗>.wav (16 kHz)."""
import json, os, pathlib, subprocess, urllib.request
from concurrent.futures import ThreadPoolExecutor
R = pathlib.Path(__file__).parent/"raw"
V = {"jin": "Tj0qZXxb7mncl9FbsePr", "jiyoung": "AW5wrnG1jVizOYY7R1Oo", "yul": "jTWJtSzo8PO1JSTOR5CP", "bomi": "7oLyBHyhxAjrctX6ZQlw"}
S = {"i": "이—.", "e": "에—.", "a": "아—.", "u": "우—.", "eu": "으—.", "o": "오—.", "eo": "어—.", "mo": "모.", "meo": "머.", "bo": "보.", "beo": "버.", "po": "포.", "peo": "퍼.", "ppo": "뽀.", "ppeo": "뻐."}
S |= {c+n: chr(0xAC00 + (k*21 + j)*28) + "." for c, k in (("m", 6), ("b", 7), ("p", 17), ("pp", 8)) for n, j in (("i", 20), ("e", 5), ("a", 0), ("u", 13), ("eu", 18))}
TWO = ("i", "e", "a", "u", "eu", "o", "eo")   # 씨앗 둘을 만드는 것: 홀모음과 오·어 음절
def one(a):
    v, n, s = a; out = R/f"{v}_{n}_{s}.mp3"
    if not out.exists():
        b = {"text": S[n], "model_id": "eleven_v4_turbo", "language_code": "ko", "seed": s, "voice_settings": {"stability": .7, "similarity_boost": .8, "speed": .8}}
        q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_128", json.dumps(b).encode(), {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
        out.write_bytes(urllib.request.urlopen(q, timeout=60).read())
    w = out.with_suffix(".wav")
    if not w.exists(): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-ac", "1", "-ar", "16000", w], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(one, [(v, n, s) for v in V for n in S for s in ((1, 2) if n in TWO or n.endswith(("o", "eo")) else (1,))]))
