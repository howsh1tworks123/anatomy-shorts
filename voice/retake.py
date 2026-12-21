# usage (from voice/): uv run python retake.py <audio dir> <line,line,...> <takes per line>
# Record several takes of chosen lines; keep the best one whose transcript matches EVERY word and that ends cleanly
# (a decaying tail of at least 0.1 s: TTS takes sometimes stop mid-word).
import os, sys, json, hashlib, pathlib, re, numpy as np, soundfile as sf, torch, librosa
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
torch.set_num_threads(4)
out = pathlib.Path(sys.argv[1]); idx = [int(x) for x in sys.argv[2].split(',')]; N = int(sys.argv[3])
T = json.load(open(out / 'timing.json')); here = pathlib.Path('.')
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
p = m.create_voice_clone_prompt(ref_audio=str(here/"voices/anatomy-male-a.wav"), ref_text=(here/"voices/anatomy-male-a.txt").read_text().strip(), x_vector_only_mode=False)
w = WhisperModel("small.en", device="cpu", compute_type="int8")

NUM={"one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","fifteen","eighteen","twenty","thirty","fifty","hundred","thousand","and","a"}
DIG={"0":" zero ","1":" one ","2":" two ","3":" three ","4":" four ","5":" five ","6":" six ","7":" seven ","8":" eight ","9":" nine "}
def words(s): s = s.lower(); s = re.sub(r"(?<=[a-z])(\d)$|(?<=[a-z])(\d)(?=\W)", lambda m: DIG[m.group(0)], s); return re.sub(r"[^a-z0-9 ]", " ", s).split()   # "DOT4" -> "dot four"
# single letters read out one by one ("R C D") come back from Whisper as one word ("RCD"): count them if they are in it
def miss(line, heard): return {x for x in set(words(line)) - set(words(heard)) if x not in NUM and not (len(x) == 1 and x in "".join(words(heard)))}
def ending(a, sr):
    win = int(.01*sr); e = np.sqrt(np.convolve(a**2, np.ones(win)/win, 'same'))[::win]; v = np.nonzero(e > 0.06*e.max())[0]
    last = e[max(0, v[-1]-12):v[-1]+1]; return (len(e)-1-v[-1])*0.01, last[-1]/max(last.max(), 1e-9)
for i in idx:
    line = T[i].get('say', T[i]['text']); f = out / f"l-{hashlib.sha1(T[i].get('raw', T[i]['text']).encode()).hexdigest()[:12]}.wav"   # {shown|spoken}: speak the spoken words, key by the raw line
    takes = []
    for k in range(N):
        ws, sr = m.generate_voice_clone(text=line, language="English", voice_clone_prompt=p)
        a = np.asarray(ws[0], dtype=np.float32); d = len(a) / sr
        segs, _ = w.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), language="en")
        heard = " ".join(s.text.strip() for s in segs)
        ok = True
        wpm = len(line.split()) / d * 60
        sf.write(out / f"take-{i:02d}-{k}.wav", a, sr)
        y = librosa.resample(a, orig_sr=sr, target_sr=16000); f0s, _, _ = librosa.pyin(y, fmin=60, fmax=450, sr=16000, frame_length=1024); f0 = float(np.nanmedian(f0s))
        g = f0s[~np.isnan(f0s)]; spike = float(np.sum(g > max(1.45*f0, 250))) * 512/16000   # seconds squeaking: far above the take's own pitch AND above 250 Hz (a relative limit alone flags normal rises in low takes)
        tail, lvl = ending(a, sr)
        ok = len(miss(line, heard)) == 0 and tail >= 0.1 and lvl < 0.4 and spike <= 0.06
        score = abs(wpm - 190) / 12 + abs(f0 - 168) / 10 + (30 if f0 < 145 or f0 > 195 else 0) + (12 if wpm > 215 else 0) if ok else 999
        takes.append((score, k, wpm, heard, a, sr, f0))
        print(f"line {i} take {k}: {wpm:.0f} wpm f0 {f0:.0f} spike {spike:.2f} tail {tail:.2f} end {lvl:.2f} ok={ok} | {heard}", flush=True)
    best = min(takes, key=lambda x: x[0])
    if best[0] >= 999: print(f'line {i}: NO CLEAN TAKE, kept the old one', flush=True); continue
    print(f"line {i}: keep take {best[1]} ({best[2]:.0f} wpm, f0 {best[6]:.0f})", flush=True)
    sf.write(f, best[4], best[5])
print("RETAKEDONE")
