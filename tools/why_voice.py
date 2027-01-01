"""설명 영상의 목소리: 본보기 소리와 같은 한국어 목소리(jiyoung) 하나로 문장마다 따로 만든다."""
import json, os, pathlib, subprocess, urllib.request
from concurrent.futures import ThreadPoolExecutor
R = pathlib.Path(__file__).parent/"raw/why"; R.mkdir(exist_ok=True, parents=True)
L = {"a1": "고기 주세요.", "a2": "이렇게 말했는데, 거기 주세요, 로 들릴 때가 있어요.", "a3": "왜 그럴까요?",
     "b1": "오와 어는, 혀의 자리가 달라요.", "b2": "혀가 뒤쪽 위로 올라가요.", "b3": "혀가 조금 내려와요.",
     "c1": "몽골어에도, 오와 비슷해 보이는 글자가 있어요.", "c2": "그런데 소리는, 오가 아니라, 어에 가까워요.", "c3": "그래서 이 글자처럼 읽으면, 어로 들리기 쉬워요.",
     "d1": "이렇게 고쳐 보세요.", "d2": "입술을 동그랗게 내밀고,", "d3": "혀를 뒤로, 더 위로 올리세요.", "d5": "고기 주세요.", "d6": "이제 거울을 보면서, 직접 해 보세요."}
def one(a):
    k, s = a; out = R/f"{k}_{s}.mp3"
    if not out.exists():
        b = {"text": L[k], "model_id": "eleven_v4_turbo", "language_code": "ko", "seed": s, "voice_settings": {"stability": .6, "similarity_boost": .8, "speed": .92}}
        q = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/AW5wrnG1jVizOYY7R1Oo?output_format=mp3_44100_128", json.dumps(b).encode(), {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
        out.write_bytes(urllib.request.urlopen(q, timeout=60).read())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-ac", "1", "-ar", "44100", "-af", "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,loudnorm=I=-18:TP=-2", "-ar", "44100", out.with_suffix(".wav")], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(one, [(k, s) for k in L for s in (1, 2)]))
