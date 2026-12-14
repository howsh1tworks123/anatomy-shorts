"""Narrate a script line by line with the cloned channel voice.
usage: python narrate.py script.md outdir  -> outdir/l-<texthash>.wav, narration.wav, timing.json"""
import os, sys, json, re, pathlib, subprocess, hashlib, soundfile as sf, numpy as np, torch
os.environ.setdefault("HF_HUB_DISABLE_XET","1")
from qwen_tts import Qwen3TTSModel
from master import master
torch.set_num_threads(4)
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
# CHGAP=1: a longer breath before the first line after a "# CH" chapter marker
lines, chstart, mark = [], set(), False
for l in src.read_text().splitlines():
    if l.startswith("# CH"): mark = True
    if not l.strip() or l.startswith("#"): continue
    for k, s in enumerate(x.strip() for x in re.split(r"(?<=[.!?])\s+", l) if x.strip()):
        if mark and k == 0 and lines: chstart.add(len(lines))
        lines.append(s)
    mark = False
if os.environ.get("CHGAP") != "1": chstart = set()
here = pathlib.Path(__file__).parent
m = p = None
def load():   # the model is loaded only when a line has to be recorded
    global m, p
    if m is not None: return
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    p = m.create_voice_clone_prompt(ref_audio=str(here/"voices/anatomy-male-a.wav"),
      ref_text=(here/"voices/anatomy-male-a.txt").read_text().strip(), x_vector_only_mode=False)
gap = {"short":0.25, "long":0.55}
parts, timing, t = [], [], 0.0
for i, line in enumerate(lines):
    f = out/f"l-{hashlib.sha1(line.encode()).hexdigest()[:12]}.wav"   # keyed by text: edits elsewhere keep finished lines
    if not f.exists() and (out/f"line-{i:02d}.wav").exists(): f = out/f"line-{i:02d}.wav"
    if f.exists(): w, sr = sf.read(f, dtype="float32")
    else:
        load(); ws, sr = m.generate_voice_clone(text=line, language="English", voice_clone_prompt=p)
        w = np.asarray(ws[0], dtype=np.float32); sf.write(f, w, sr)
    d = len(w)/sr
    pause = gap["long"] if i+1 in chstart or len(line.split()) <= 2 or i+1 < len(lines) and len(lines[i+1].split()) <= 2 else gap["short"]
    timing.append({"i":i, "text":line, "start":round(t,3), "end":round(t+d,3)})
    parts += [w, np.zeros(int(sr*pause), dtype=np.float32)]; t += d + pause
    print(f"{i:02d} {d:5.2f}s {line}", flush=True)
sf.write(out/"narration.wav", np.concatenate(parts), sr)
(out/"timing.json").write_text(json.dumps(timing, indent=1))
print(master(out/"narration.wav", sr), "total", round(t,2))
