"""Record many script files at once with the cloned voice, several lines per batch (about twice as fast as narrate.py).
usage: python batch.py BATCH script.md=outdir ...   Lines are keyed as in narrate.py; finished takes are kept.
Every take is checked: pitch 142-198 Hz, pace 2.2-4.5 words a second (the average must stay near 3.4), no long hole inside. A miss gets up to 3 more tries; the best is kept."""
import os, sys, re, json, time, pathlib, hashlib, numpy as np, soundfile as sf, torch, librosa
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); SAY = re.compile(r"\{([^|}]*)\|([^}]*)\}"); BS = int(sys.argv[1]); here = pathlib.Path(__file__).parent
jobs = []
for a in sys.argv[2:]:
    src, out = map(pathlib.Path, a.split("=")); out.mkdir(parents=True, exist_ok=True)
    for l in src.read_text().splitlines():
        if not l.strip() or l.startswith("#"): continue
        for s in (x.strip() for x in re.split(r"(?<=[.!?])\s+", l) if x.strip()):
            f = out/f"l-{hashlib.sha1(s.encode()).hexdigest()[:12]}.wav"
            if not f.exists() and all(j["f"] != f for j in jobs): jobs.append({"f": f, "say": SAY.sub(r"\2", s), "n": 0, "best": None, "ch": out.name})
print(len(jobs), "lines", sum(len(j["say"].split()) for j in jobs), "words", flush=True)
total = len(jobs)
if not jobs: sys.exit()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
p = m.create_voice_clone_prompt(ref_audio=str(here/"voices/anatomy-male-a.wav"), ref_text=(here/"voices/anatomy-male-a.txt").read_text().strip(), x_vector_only_mode=False)
def check(w, sr, say):
    y = librosa.resample(w, orig_sr=sr, target_sr=16000); hop = 160; e = np.sqrt(np.convolve(y**2, np.ones(hop)/hop, "same"))[::hop]; v = np.nonzero(e > 0.03*e.max())[0]
    dur = (v[-1]-v[0])/100 if len(v) else 9; f0 = librosa.yin(y, fmin=70, fmax=400, sr=16000, frame_length=1024, hop_length=256); en = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0][:len(f0)]
    med = float(np.median(f0[:len(en)][en > 0.3*en.max()])); wps = len(say.split())/max(dur, .1); hole = int(np.max(np.diff(v))) / 100 if len(v) > 1 else 0
    lo, hi = (1.6, 5.0) if len(say.split()) < 7 else (2.2, 4.5)
    bad = max(0, 142-med)/20 + max(0, med-198)/20 + max(0, lo-wps)*2 + max(0, wps-hi)*2 + max(0, hole-0.6)*2
    return bad, f"{med:.0f}Hz {wps:.2f}w/s {hole:.2f}"
done, t0, sec, chs = 0, time.time(), 0.0, list(dict.fromkeys(j["ch"] for j in jobs))
while jobs:  # one chapter at a time, retries included
    todo = [j for j in jobs if j["ch"] == chs[0]]
    if not todo: chs.pop(0); continue
    todo.sort(key=lambda j: len(j["say"])); nxt = []
    for k in range(0, len(todo), BS):
        B = todo[k:k+BS]; ws, sr = m.generate_voice_clone(text=[j["say"] for j in B], language=["English"]*len(B), voice_clone_prompt=p, max_new_tokens=int(12.5*(3+0.75*max(len(j["say"].split()) for j in B))))  # 12.5 tokens a second; a take that never ends is cut and retried
        for j, w in zip(B, ws):
            w = np.asarray(w, dtype=np.float32); bad, note = check(w, sr, j["say"]); j["n"] += 1; sec += len(w)/sr
            if j["best"] is None or bad < j["best"][0]: j["best"] = (bad, w, note)
            if j["best"][0] == 0 or j["n"] >= 4: sf.write(j["f"], j["best"][1], sr); done += 1; print(f"{'ok ' if j['best'][0] == 0 else 'BAD'} {j['ch']} {j['n']} {j['best'][2]} | {j['say']}", flush=True)
            else: nxt.append(j)
        print(f"-- {done}/{total}  {time.time()-t0:.0f}s for {sec:.0f}s of sound", flush=True)
    jobs = nxt + [j for j in jobs if j["ch"] != chs[0]]
