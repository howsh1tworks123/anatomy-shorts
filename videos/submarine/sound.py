"""Sound under the voice: room tones that follow the shots, effects on the words, quiet music. Everything is worked out from the same numbers
as the picture, so it stays in step. cd voice; uv run python ../videos/submarine/sound.py out.wav STORY=AUDIO_DIR:cues ...
Each part: story file (story-s01.js), its audio folder, the key of its cue list in cues.json."""
import sys, os, json, subprocess as sp, re, zlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; db = lambda x: 10 ** (x / 20)
def load(k, _c={}):
    if k not in _c: raw = sp.run(['ffmpeg', '-v', 'error', '-i', f'{H}/sfx/{k}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; _c[k] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return _c[k]
def filt(x, lp=0, hp=0):
    if lp: x = sosfilt(butter(4, lp, 'low', fs=SR, output='sos'), x, axis=0)
    if hp: x = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), x, axis=0)
    return x
def lufs(x):
    p = '/tmp/_l.wav'; sf.write(p, x, SR, subtype='FLOAT'); e = sp.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
def level(x, target):  # rms level in dB of the loud half of the sound
    e = np.sqrt((x ** 2).mean(1)); n = SR // 20; r = np.sqrt(np.maximum(1e-12, np.add.reduceat(e ** 2, np.arange(0, len(e), n)) / n)); m = np.sort(r)[len(r) // 2:].mean(); return x * db(target) / max(m, 1e-6)
def env(n, fi, fo): e = np.ones(n); a, b = min(n, int(fi * SR)), min(n, int(fo * SR)); e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2 if a else 1; e[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2 if b else 1; return e[:, None]
def pan(x, p): m = np.asarray(p, float) * np.pi / 4 + np.pi / 4; return np.stack([x[:, 0] * np.cos(m) * 1.414, x[:, 1] * np.sin(m) * 1.414], 1)
def loop(x, n, xf=1.0):  # a long, seamless stretch: copies laid over each other with a soft crossing
    f = int(min(xf * SR, len(x) // 3)); out = np.zeros((n + len(x), 2)); w = env(len(x), f / SR, f / SR); i = 0
    while i < n: out[i:i + len(x)] += x * (w if i else env(len(x), 0.01, f / SR)); i += len(x) - f
    return out[:n]
def verb(x, sec=2.6, wet=0.35, seed=1, lp=5000):
    r = np.random.default_rng(seed); n = int(sec * SR); ir = r.normal(size=(n, 2)) * np.exp(-6.5 * np.arange(n) / n)[:, None]; ir = filt(ir, lp, 160); ir /= np.sqrt((ir ** 2).sum(0)); return x * (1 - wet) + np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * wet
def thump(n=int(0.42 * SR), seed=0): t = np.arange(n) / SR; r = np.random.default_rng(seed); b = np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 22)))) * np.exp(-t * 13); w = sosfilt(butter(3, [90, 420], 'band', fs=SR, output='sos'), r.normal(size=n)) * np.exp(-t * 17) * 2.2; q = sosfilt(butter(2, [420, 1500], 'band', fs=SR, output='sos'), r.normal(size=n)) * np.exp(-t * 11) * np.minimum(1, t * 30) * 0.8; x = (b + w + q) * np.minimum(1, t * 220); return np.stack([x, x], 1)  # low knock, rumble, and a swish that a phone speaker can play
def music(n):
    """slow chords, a soft bass and small plucked notes, 76 beats a minute. Dm9, Bbmaj9, Fmaj9, C6/9: calm and a bit curious"""
    T = n / SR; bar = 4 * 60 / 76; out = np.zeros((n + 8 * SR, 2)); r = np.random.default_rng(7); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    C = [(38, [57, 60, 65, 64, 69]), (34, [58, 62, 65, 69, 72]), (41, [57, 60, 64, 67, 69]), (36, [55, 60, 64, 67, 74])]
    def add(x, at, p=0.0): i = int(at * SR); m = min(len(x), len(out) - i); out[i:i + m] += pan(np.stack([x, x], 1), p)[:m]
    k = 0
    while k * 2 * bar < T:
        t0, (root, ch) = k * 2 * bar, C[k % 4]; L = 2 * bar + 2.2; t = np.arange(int(L * SR)) / SR; e = np.minimum(1, t / 2.0) * np.minimum(1, (L - t) / 2.2)
        for j, m in enumerate(ch):
            for d in (-0.05, 0.05): f = hz(m) * 2 ** (d / 12); x = sum(np.sin(2 * np.pi * f * h * t + r.random() * 6.28) * a for h, a in ((1, 1), (2, 0.28), (3, 0.09))); add(x * e * 0.05 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t + j)), t0, (-1 if d < 0 else 1) * (0.25 + 0.12 * j))
        x = (np.sin(2 * np.pi * hz(root) * t) + 0.35 * np.sin(4 * np.pi * hz(root) * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (L - t) / 2.2); add(x * 0.10, t0)
        for s in range(16):
            if r.random() < (0.62 if s % 2 == 0 else 0.34): m = ch[int(r.integers(len(ch)))] + 12; q = np.arange(int(1.6 * SR)) / SR; f = hz(m); y = (np.sin(2 * np.pi * f * q) + 0.4 * np.sin(4 * np.pi * f * q) * np.exp(-q * 7)) * np.exp(-q * 4.2) * np.minimum(1, q * 160); add(y * 0.055 * (0.6 + 0.4 * r.random()), t0 + s * bar / 8, r.random() * 1.2 - 0.6)
        k += 1
    x = verb(filt(out, 6500, 35), 3.2, 0.42, 3); return x[:n] * env(n, 1.2, 2.2)
AMB = json.load(open(H + '/cues.json'))
def part(story, adir, key):
    tm, wd = json.load(open(f'{adir}/timing.json')), json.load(open(f'{adir}/words.json')); B = json.loads(sp.run(['node', 'render.js', '--beats'], cwd=H, env=dict(os.environ, STORY=story, AUDIO_DIR=os.path.abspath(adir), VIVID='1', FULL='1'), capture_output=True, text=True).stdout.strip().split('\n')[-1])
    v, sr = sf.read(f'{adir}/narration.wav'); v = v if v.ndim == 1 else v.mean(1); v = resample_poly(v, SR, sr) if sr != SR else v; n = round(round(B['dur'] * 30) / 30 * SR); voice = np.zeros(n); m = min(n, len(v)); voice[:m] = v[:m]; bed, fx = np.zeros((n, 2)), np.zeros((n, 2))
    def at(s):
        if isinstance(s, (int, float)): return float(s)
        s, d = (s.split('+') + ['0'])[:2] if '+' in s else (s.split('~') + ['0'])[:2] if '~' in s else (s, '0'); d = float(d) * (-1 if '~' in str(s) else 1); L, w = (s.split('|') + [None])[:2]
        return (next(q['start'] for q in wd if q['line'] == int(L) and re.sub('[^a-z0-9]', '', q['w'].lower()).startswith(w.lower())) if w else tm[int(L)]['start']) + d
    # room tone per shot, crossing over 0.5 s at each cut; neighbours with the same tone run on
    runs = []
    for b in B['beats']:
        a = AMB['tone'].get(b['view'], AMB['tone']['*']); runs.append([a, b['a'], b['b']]) if not runs or runs[-1][0] != a else runs[-1].__setitem__(2, b['b'])
    for q, (tones, a, b) in enumerate(runs):
        i0, i1 = max(0, int((a - 0.25) * SR)), min(n, int((b + 0.25) * SR))
        for k, g, o in tones: x = level(filt(load(k), o.get('lp', 0), o.get('hp', 0)), g); s = int(o.get('from', 0) * SR); bed[i0:i1] += loop(x[s:], i1 - i0) * env(i1 - i0, 0.5 if q else 0.02, 0.5 if q + 1 < len(runs) else 0.02)
    for c in AMB['cues'].get(key, []):
        o = c[3] if len(c) > 3 else {}; times = [at(c[0])] if not str(c[0]).startswith('ev:') else [x + o.get('shift', 0) for x in B['ev'][c[0][3:]]]
        for j, t0 in enumerate(times):
            x = thump(seed=zlib.crc32(b'%d' % j)) if c[1] == 'thump' else load(c[1]); x = x[int(o.get('from', 0) * SR):]; q = o.get('slow'); x = x if not q else np.stack([np.interp(np.arange(int(len(x) * q)) / q, np.arange(len(x)), x[:, z]) for z in (0, 1)], 1); d = o.get('dur'); x = loop(x, int(d * SR), 0.3) if d and d * SR > len(x) else x[:int(d * SR)] if d else x; x = level(filt(x, o.get('lp', 0), o.get('hp', 0)), c[2])
            if 'down' in o: u = np.arange(len(x)) / len(x); pos = np.cumsum(1 - o['down'] * u); pos = pos[pos < len(x) - 1]; x = np.stack([np.interp(pos, np.arange(len(x)), x[:, z]) for z in (0, 1)], 1)
            x = x * env(len(x), o.get('fi', 0.01), o.get('fo', 0.25)); p = o.get('pan', 0); x = pan(x, np.linspace(p[0], p[1], len(x)) if isinstance(p, list) else p); x = verb(np.concatenate([x, np.zeros((int(o.get('wash', 0) and 2 * SR), 2))]), 2.4, o['wash'], 5) if o.get('wash') else x
            i = int(t0 * SR); s = max(0, -i); i = max(0, i); m = min(len(x) - s, n - i); fx[i:i + m] += x[s:s + m] if m > 0 else 0
    print(story, 'length', round(n / SR, 3), 'shots', len(B['beats']), 'cues', len(AMB['cues'].get(key, []))); return voice, bed, fx
if __name__ == '__main__':
    out, P = sys.argv[1], [re.match(r'(.*)=(.*):(.*)', a).groups() for a in sys.argv[2:]]; R = [part(*p) for p in P]; voice, bed, fx = np.concatenate([r[0] for r in R]), np.concatenate([r[1] for r in R]), np.concatenate([r[2] for r in R]); n = len(voice); mus = music(n)
    lv = AMB['levels']; V = np.stack([voice, voice], 1); V *= db(lv['voice'] - lufs(V)); mus *= db(lv['music'] - lufs(mus)); bed *= db(lv['tone'])  ; fx *= db(lv['fx'])
    # the background steps back while he speaks: 60 ms down, 350 ms up
    a = np.abs(V[:, 0]); w = SR // 100; e = np.sqrt(np.add.reduceat(a ** 2, np.arange(0, n, w)) / w); g = np.zeros(len(e)); x = 0.0
    for i, q in enumerate(e): y = min(1.0, max(0.0, (20 * np.log10(q + 1e-9) + 42) / 14)); x += (y - x) * (0.16 if y > x else 0.028); g[i] = x
    duck = np.interp(np.arange(n), np.arange(len(g)) * w, g)[:, None]; bg = mus * db(-lv['duck_music'] * duck) + bed * db(-lv['duck_tone'] * duck) + fx * db(-lv['duck_fx'] * duck); mix = V + bg
    pk = np.abs(mix).max(); lim = db(-1.3)
    if pk > lim: from scipy.ndimage import minimum_filter1d, uniform_filter1d; k = np.minimum(1, lim / np.maximum(1e-9, np.abs(mix).max(1))); k = uniform_filter1d(minimum_filter1d(k, 480), 480); mix *= k[:, None]; print('limiter: at most', round(20 * np.log10(k.min()), 1), 'dB')
    sf.write(out, mix, SR, subtype='PCM_24'); [sf.write(out.replace('.wav', f'-{k}.wav'), x, SR) for k, x in (('voice', V), ('bg', bg), ('music', mus), ('fx', fx), ('tone', bed))]
    sp_ = duck[:, 0] > 0.8; band = lambda x: np.sqrt((filt(x, 4000, 300)[sp_] ** 2).mean()); print('voice', lufs(V), 'mix', lufs(mix), 'background', lufs(bg), 'LUFS; voice over background while speaking', round(20 * np.log10(band(V) / band(bg)), 1), 'dB, peak', round(20 * np.log10(np.abs(mix).max()), 1))
    q = SR; print('background minus voice, second by second:', ' '.join(str(round(20 * np.log10((np.sqrt((filt(bg, 4000, 300)[i:i + q] ** 2).mean()) + 1e-6) / (np.sqrt((filt(V, 4000, 300)[i:i + q] ** 2).mean()) + 1e-6)))) for i in range(0, n - q, q)))
