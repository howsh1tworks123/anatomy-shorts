"""Word timings for captions: whisper finds when each word is spoken, the script supplies the spelling.
usage: python words.py narration.wav timing.json words.json"""
import sys, json, re, difflib, soundfile as sf, librosa
from faster_whisper import WhisperModel
wav, timing, out = sys.argv[1:4]
a, sr = sf.read(wav, dtype="float32")
if a.ndim > 1: a = a.mean(1)
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), language="en", word_timestamps=True)
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
lines = json.load(open(timing))
script = [(tok, li["i"]) for li in lines for tok in li["text"].split()]
norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
sm = difflib.SequenceMatcher(a=[norm(h[0]) for h in heard], b=[norm(t) for t, _ in script], autojunk=False)
times = [None] * len(script)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag in ("equal", "replace") and i2 - i1 == j2 - j1:
        for k in range(j2 - j1): times[j1 + k] = heard[i1 + k][1:]
    elif tag == "replace":   # different counts: spread the heard span over the script words
        t0, t1 = heard[i1][1], heard[i2 - 1][2]
        for k in range(j2 - j1): times[j1 + k] = (t0 + (t1 - t0) * k / (j2 - j1), t0 + (t1 - t0) * (k + 1) / (j2 - j1))
# fill gaps from the line timing
for j, (tok, li) in enumerate(script):
    if times[j] is None:
        L = lines[li]; idx = [k for k, s in enumerate(script) if s[1] == li]; n = idx.index(j)
        d = (L["end"] - L["start"]) / len(idx); times[j] = (L["start"] + n * d, L["start"] + (n + 1) * d)
res = [{"w": tok, "line": li, "start": round(t[0], 3), "end": round(t[1], 3)} for (tok, li), t in zip(script, times)]
json.dump(res, open(out, "w"), indent=0)
print(len(res), "words;", sum(1 for t in times if t), "timed; heard:", " ".join(h[0] for h in heard))
