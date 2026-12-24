"""Record chosen sentences again, many at once, and keep the best take of each. usage: python again.py LIST ROUNDS
LIST: one sentence per line as 'NN|the sentence as spoken' (NN: chapter). A take has to have every word right (heard back with Whisper), a pitch of
145-196 Hz, a calm pace, a clean fade at the end and no hole or squeak inside. The old take stays when nothing better comes."""
import os, sys, re, glob, hashlib, difflib, numpy as np, soundfile as sf, torch, librosa
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
torch.set_num_threads(4); SAY = re.compile(r"\{([^|}]*)\|([^}]*)\}"); V = os.environ.get('VIDEO', 'submarine'); D = f'../videos/{V}/audio/'; NUM = set("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand and a".split())
want = [l.strip().split('|', 1) for l in open(sys.argv[1]) if '|' in l]; J = []; OK = float(os.environ.get('OK', 0.05)) # good enough: not taken again
slow = lambda s: re.sub(r'^(And then|And|But|So|Then|Because) (?=\w)', r'\1, ', s) # even rounds: a comma after the first word, when a line keeps coming out too fast
for n, say in want:
    S = [s.strip() for l in open(glob.glob(f'../scripts/{V}/say/{n}-*.md')[0]) if l.strip() and l[0] != '#' for s in re.split(r"(?<=[.!?])\s+", l) if s.strip()]; raw = [s for s in S if SAY.sub(r"\2", s) == say]
    if not raw: print('NOT IN THE SCRIPT', n, say); continue
    J.append(dict(n=n, say=say, f=f'{D}{n}/l-{hashlib.sha1(raw[0].encode()).hexdigest()[:12]}.wav'))
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace('-', ' ').replace('metres', 'meters').replace('tonnes', 'tons').replace('metre', 'meter').replace('tonne', 'ton')).split()
w = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
def judge(a, sr, say):
    y = librosa.resample(a, orig_sr=sr, target_sr=16000); seg, _ = w.transcribe(y, language="en"); heard = " ".join(s.text.strip() for s in seg); A, B = norm(say), norm(heard)
    diff = [(A[i:j], B[k:l]) for o, i, j, k, l in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if o != 'equal' and not (all(x in NUM for x in A[i:j]) and all(x in NUM or x[0].isdigit() for x in B[k:l]) or ''.join(A[i:j]) == ''.join(B[k:l]))]
    e = np.sqrt(np.convolve(y**2, np.ones(160) / 160, 'same'))[::160]; v = np.nonzero(e > 0.03 * e.max())[0]; dur = (v[-1] - v[0]) / 100; wps = len(say.split()) / max(dur, .1); hole = int(np.max(np.diff(v))) / 100; v6 = np.nonzero(e > 0.06 * e.max())[0]; last = e[max(0, v6[-1] - 12):v6[-1] + 1]; end = last[-1] / last.max(); tail = (len(e) - 1 - v6[-1]) / 100
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=450, sr=16000, frame_length=1024); g = f0[~np.isnan(f0)]; med = float(np.median(g)) if len(g) else 0; spike = float(np.sum(g > max(1.45 * med, 250))) * 512 / 16000; short = len(say.split()) < 7; lo, hi = (1.8, 4.9) if short else (2.4, 4.4)
    bad = 5 * len(diff) + max(0, 145 - med) / 10 + max(0, med - 196) / 10 + 2.5 * max(0, lo - wps) + 2.5 * max(0, wps - hi) + 3 * max(0, hole - 0.55) + 8 * max(0, spike - 0.06) + (2 if end > 0.45 else 0) + (1 if tail < 0.05 else 0)
    return bad, f"{med:.0f}Hz {wps:.2f}w/s hole {hole:.2f} end {end:.2f} {diff or ''}"
for j in J:
    if not os.path.exists(j['f']): j['best'] = (99, 'no take yet', None); continue
    a, sr = sf.read(j['f'], dtype='float32'); j['best'] = (*judge(a, sr, j['say']), None); print('old', j['n'], round(j['best'][0], 2), j['best'][1], '|', j['say'], flush=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16); p = m.create_voice_clone_prompt(ref_audio="voices/anatomy-male-a.wav", ref_text=open("voices/anatomy-male-a.txt").read().strip(), x_vector_only_mode=False)
for r in range(int(sys.argv[2])):
    todo = sorted([j for j in J if j['best'][0] > OK], key=lambda j: len(j['say'])); print(f'== round {r + 1}: {len(todo)} sentences left', flush=True)
    for k in range(0, len(todo), 10):
        B = todo[k:k + 10]; ws, sr = m.generate_voice_clone(text=[slow(j['say']) if r % 2 and 'w/s' in j['best'][1] and float(re.search(r'([\d.]+)w/s', j['best'][1])[1]) > 4.8 else j['say'] for j in B], language=["English"] * len(B), voice_clone_prompt=p, max_new_tokens=int(12.5 * (3 + 0.75 * max(len(j['say'].split()) for j in B))))
        for j, a in zip(B, ws):
            a = np.asarray(a, dtype=np.float32); bad, note = judge(a, sr, j['say'])
            if bad < j['best'][0]: j['best'] = (bad, note, a); sf.write(j['f'], a, sr); print('new', j['n'], round(bad, 2), note, '|', j['say'], flush=True)
print('LEFT', [(j['n'], round(j['best'][0], 2), j['best'][1], j['say']) for j in J if j['best'][0] > 0.4]); print('AGAINDONE')
