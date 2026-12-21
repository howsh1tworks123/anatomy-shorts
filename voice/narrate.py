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
# GAP / GAPLONG: the pause between lines (default 0.25 s, 0.55 s after a chapter or around a two-word line).
# TAILMAX: trim each take's own trailing silence to this many seconds, so every sentence end is followed by the same
# pause (only silence is removed, never the s or f at the end of a word; the last 10 ms fade out). 0 = keep as made.
gap = {"short": float(os.environ.get("GAP", gap["short"])), "long": float(os.environ.get("GAPLONG", gap["long"]))}
TMAX = float(os.environ.get("TAILMAX", "0"))
# PAUSEMAX=0.12: silent runs inside a line (comma pauses the voice drags out) are cut down to this many seconds; only
# silence is removed, with 10 ms crossfades, so the speech itself is never stretched. Long ones sound like drop-outs.
PMAX = float(os.environ.get("PAUSEMAX", "0"))
LMAX = float(os.environ.get("LEADMAX", "0"))
def tighten(w, sr):
    if PMAX <= 0: return w
    hop = int(0.01*sr); e = np.sqrt(np.convolve(w**2, np.ones(hop)/hop, "same"))[::hop]
    W = np.fft.rfft(w); W[np.fft.rfftfreq(len(w), 1/sr) < 2500] = 0; h = np.fft.irfft(W, len(w))   # hiss band: s, f, sh
    eh = np.sqrt(np.convolve(h**2, np.ones(hop)/hop, "same"))[::hop]
    quiet = (e < 0.03*e.max()) & (eh < 0.04*eh.max())   # quiet only if the hiss band is quiet too: never cut into an s or f
    v = np.nonzero(~quiet)[0]
    if len(v) == 0: return w
    keep, k, out, last, xf = int(PMAX/0.01), v[0], [], 0, int(0.01*sr)
    while k <= v[-1]:
        if quiet[k]:
            j = k
            while j <= v[-1] and quiet[j]: j += 1
            if j - k > keep:                        # keep half the allowed pause each side of the cut
                a0, a1 = (k + keep//2)*hop, (j - keep//2)*hop
                seg = w[last:a0].copy(); nxt = w[a1:a1+xf].copy()
                r = np.linspace(0, 1, min(xf, len(nxt), len(seg)), dtype=np.float32)
                if len(r): seg[-len(r):] = seg[-len(r):]*(1-r) + nxt[:len(r)]*r; a1 += len(r)
                out.append(seg); last = a1
            k = j
        else: k += 1
    out.append(w[last:]); return np.concatenate(out)
# {shown|spoken}: captions get the shown words, the voice reads the spoken ones (names it says wrong); the take is keyed
# by the raw line, so a line without braces keeps its old take
SAY = re.compile(r"\{([^|}]*)\|([^}]*)\}")
parts, timing, t = [], [], 0.0
for i, raw in enumerate(lines):
    line, spoken = SAY.sub(r"\1", raw), SAY.sub(r"\2", raw)
    f = out/f"l-{hashlib.sha1(raw.encode()).hexdigest()[:12]}.wav"   # keyed by text: edits elsewhere keep finished lines
    if not f.exists() and (out/f"line-{i:02d}.wav").exists(): f = out/f"line-{i:02d}.wav"
    if f.exists(): w, sr = sf.read(f, dtype="float32")
    else:
        load(); ws, sr = m.generate_voice_clone(text=spoken, language="English", voice_clone_prompt=p)
        w = np.asarray(ws[0], dtype=np.float32); sf.write(f, w, sr)
    w = tighten(w, sr)
    if LMAX > 0:                                     # LEADMAX: trim each take's own lead silence so joins between lines are even
        hop = int(0.01*sr); e = np.sqrt(np.convolve(w**2, np.ones(hop)/hop, "same"))[::hop]; on = int(np.argmax(e > 0.03*e.max()))
        cut = max(0, on - int(LMAX/0.01))*hop
        if cut: w = w[cut:].copy(); r = np.linspace(0, 1, min(int(0.01*sr), len(w)), dtype=np.float32); w[:len(r)] *= r
    if TMAX > 0:                                     # TAILMAX: trim the take's trailing silence (hiss band checked, as in tighten)
        hop = int(0.01*sr); e = np.sqrt(np.convolve(w**2, np.ones(hop)/hop, "same"))[::hop]
        W_ = np.fft.rfft(w); W_[np.fft.rfftfreq(len(w), 1/sr) < 2500] = 0; h = np.fft.irfft(W_, len(w))
        eh = np.sqrt(np.convolve(h**2, np.ones(hop)/hop, "same"))[::hop]
        v = np.nonzero((e >= 0.03*e.max()) | (eh >= 0.04*eh.max()))[0]
        end = (v[-1] + 1 + int(TMAX/0.01))*hop if len(v) else len(w)
        if end < len(w): w = w[:end].copy(); r = np.linspace(1, 0, min(int(0.01*sr), len(w)), dtype=np.float32); w[-len(r):] *= r
    d = len(w)/sr
    pause = gap["long"] if i+1 in chstart or len(line.split()) <= 2 or i+1 < len(lines) and len(lines[i+1].split()) <= 2 else gap["short"]
    timing.append({"i":i, "text":line, **({"raw":raw, "say":spoken} if raw != line else {}), "start":round(t,3), "end":round(t+d,3)})
    parts += [w, np.zeros(int(sr*pause), dtype=np.float32)]; t += d + pause
    print(f"{i:02d} {d:5.2f}s {line}", flush=True)
sf.write(out/"narration.wav", np.concatenate(parts), sr)
(out/"timing.json").write_text(json.dumps(timing, indent=1))
print(master(out/"narration.wav", sr), "total", round(t,2))
