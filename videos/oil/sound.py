"""Sound under the voice: room tones that follow the shots, effects on the words, quiet music. Everything is worked out from the same numbers
as the picture, so it stays in step. cd voice; uv run python ../videos/oil/sound.py out.wav STORY=AUDIO_DIR:cues ...
Each part: story file (story-01.js), its audio folder, the key of its cue list in cues.json (made by cues.py). "all" stands for the 17 chapters.
Parts are made one after the other and written to one long file, so a whole video fits in memory; the music of a part rings on into the next.
CHECK=1 only looks up every cue and prints when it sounds."""
import sys, os, json, subprocess as sp, re, zlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; db = lambda x: 10 ** (x / 20)
def load(k, _c={}):
    if k not in _c: raw = sp.run(['ffmpeg', '-v', 'error', '-i', f'{H}/../submarine/sfx/{k}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; _c[k] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return _c[k]
def filt(x, lp=0, hp=0):
    if lp: x = sosfilt(butter(4, lp, 'low', fs=SR, output='sos'), x, axis=0)
    if hp: x = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), x, axis=0)
    return x
def lufs(x):
    p = '/tmp/_l.wav'; sf.write(p, x, SR, subtype='FLOAT'); e = sp.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
def level(x, target):  # rms level in dB of the loud half of the sound
    e = np.sqrt((x ** 2).mean(1)); n = SR // 20; r = np.sqrt(np.maximum(1e-12, np.add.reduceat(e ** 2, np.arange(0, len(e), n)) / n)); m = np.sort(r)[len(r) // 2:].mean(); return x * db(target) / max(m, 1e-6)
def tame(x, top):  # sharp cracks and clicks are held down to a peak of top dB; the rest of the sound stays as it is
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    p = np.abs(x).max(1); t = db(top)
    if len(x) < 800 or p.max() <= t: return x
    k = uniform_filter1d(minimum_filter1d(np.minimum(1, t / np.maximum(1e-9, p)), 385), 385); return x * k[:, None]
def env(n, fi, fo): e = np.ones(n); a, b = min(n, int(fi * SR)), min(n, int(fo * SR)); e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2 if a else 1; e[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2 if b else 1; return e[:, None]
def pan(x, p): m = np.asarray(p, float) * np.pi / 4 + np.pi / 4; return np.stack([x[:, 0] * np.cos(m) * 1.414, x[:, 1] * np.sin(m) * 1.414], 1)
def loop(x, n, xf=1.0):  # a long, seamless stretch: copies laid over each other with a soft crossing
    f = int(min(xf * SR, len(x) // 3)); out = np.zeros((n + len(x), 2)); w = env(len(x), f / SR, f / SR); i = 0
    while i < n: out[i:i + len(x)] += x * (w if i else env(len(x), 0.01, f / SR)); i += len(x) - f
    return out[:n]
def verb(x, sec=2.6, wet=0.35, seed=1, lp=5000):
    r = np.random.default_rng(seed); n = int(sec * SR); ir = r.normal(size=(n, 2)) * np.exp(-6.5 * np.arange(n) / n)[:, None]; ir = filt(ir, lp, 160); ir /= np.sqrt((ir ** 2).sum(0)); return x * (1 - wet) + np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * wet
def thump(n=int(0.42 * SR), seed=0): t = np.arange(n) / SR; r = np.random.default_rng(seed); b = np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 22)))) * np.exp(-t * 13); w = sosfilt(butter(3, [90, 420], 'band', fs=SR, output='sos'), r.normal(size=n)) * np.exp(-t * 17) * 2.2; q = sosfilt(butter(2, [420, 1500], 'band', fs=SR, output='sos'), r.normal(size=n)) * np.exp(-t * 11) * np.minimum(1, t * 30) * 0.8; x = (b + w + q) * np.minimum(1, t * 220); return np.stack([x, x], 1)  # low knock, rumble, and a swish that a phone speaker can play
MOOD = {  # chords as (bass, notes) in midi numbers; pl: how often a small plucked note falls; bars: how long a chord stays
    'curious': dict(ch=[(38, [57, 60, 65, 64, 69]), (34, [58, 62, 65, 69, 72]), (41, [57, 60, 64, 67, 69]), (36, [55, 60, 64, 67, 74])], bpm=76, pl=(0.62, 0.34), bars=2),
    'drive': dict(ch=[(40, [55, 59, 62, 66, 71]), (36, [55, 59, 64, 67, 71]), (33, [55, 60, 64, 67, 71]), (35, [54, 57, 62, 66, 69])], bpm=88, pl=(0.8, 0.5), bars=2, pulse=0.05),
    'deep': dict(ch=[(36, [55, 58, 62, 63, 67]), (32, [55, 60, 63, 67, 70]), (41, [56, 60, 63, 67, 68]), (31, [55, 60, 62, 65, 70])], bpm=68, pl=(0.4, 0.18), bars=2, pulse=0.03),
    'warm': dict(ch=[(43, [59, 62, 66, 69, 74]), (40, [59, 62, 67, 71, 74]), (36, [59, 64, 67, 71, 74]), (38, [57, 62, 64, 69, 71])], bpm=80, pl=(0.6, 0.3), bars=2),
    'cold': dict(ch=[(45, [64, 67, 71, 72, 76]), (41, [64, 67, 69, 71, 76]), (40, [64, 67, 71, 74, 79]), (43, [62, 67, 69, 71, 78])], bpm=66, pl=(0.45, 0.25), bars=2, up=0.8),
    'grave': dict(ch=[(38, [57, 62, 65, 69]), (34, [58, 62, 65, 70]), (31, [58, 62, 67, 70]), (33, [57, 62, 64, 69])], bpm=60, pl=(0.0, 0.0), bars=2)}
CHAP = dict(zip([f'{i:02d}' for i in range(17)], [('drive', 0), ('curious', 0), ('deep', 0), ('drive', -2), ('curious', 3), ('deep', 2), ('cold', 0), ('curious', -2), ('cold', 2), ('warm', 0), ('warm', -2), ('deep', -1), ('deep', 3), ('drive', 1), ('grave', 0), ('cold', -3), ('curious', 2), ('warm', 0)]))
RING = 4 * SR
def music(n, mood='curious', key=0, seed=7):
    """slow chords, a soft bass and small plucked notes; every chapter has its own mood and key. Gives n samples and the 4 seconds that ring on after"""
    M = MOOD[mood]; T = n / SR; bar = 4 * 60 / M['bpm']; H2 = M['bars'] * bar; out = np.zeros((n + RING + 8 * SR, 2), np.float32); r = np.random.default_rng(seed); hz = lambda m: 440 * 2 ** ((m + key - 69) / 12); pe, po = M['pl']
    def add(x, at, p=0.0): i = int(at * SR); m = min(len(x), len(out) - i); out[i:i + m] += pan(np.stack([x, x], 1), p)[:m] if m > 0 else 0
    k = 0
    while k * H2 < T - 1.5:
        t0, (root, ch) = k * H2, M['ch'][k % len(M['ch'])]; L = min(H2, T - t0) + 2.2; t = np.arange(int(L * SR)) / SR; e = np.minimum(1, t / 2.0) * np.minimum(1, (L - t) / 2.2)
        for j, m in enumerate(ch):
            for d in (-0.05, 0.05): f = hz(m) * 2 ** (d / 12); x = sum(np.sin(2 * np.pi * f * h * t + r.random() * 6.28) * a for h, a in ((1, 1), (2, 0.28), (3, 0.09))); add(x * e * 0.05 * M.get('up', 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t + j)), t0, (-1 if d < 0 else 1) * (0.25 + 0.12 * j))
        x = (np.sin(2 * np.pi * hz(root) * t) + 0.35 * np.sin(4 * np.pi * hz(root) * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (L - t) / 2.2); add(x * 0.10, t0)
        full = k % 8 < 6  # now and then the small notes rest for two chords
        for q in range(8 * M['bars']):
            at = t0 + q * bar / 8 * (2 if M['bars'] * 8 < 16 else 1)
            if at > T - 0.5: break
            if M.get('pulse') and q % 2 == 0: b = np.arange(int(0.5 * SR)) / SR; add(np.sin(2 * np.pi * hz(root + 12) * b) * np.exp(-b * 9) * np.minimum(1, b * 90) * M['pulse'], at)
            if r.random() < (pe if q % 2 == 0 else po) * (1 if full else 0.15): m = ch[int(r.integers(len(ch)))] + 12; b = np.arange(int(1.6 * SR)) / SR; f = hz(m); y = (np.sin(2 * np.pi * f * b) + 0.4 * np.sin(4 * np.pi * f * b) * np.exp(-b * 7)) * np.exp(-b * 4.2) * np.minimum(1, b * 160); add(y * 0.055 * (0.6 + 0.4 * r.random()), at, r.random() * 1.2 - 0.6)
        k += 1
    x = verb(filt(out, 6500, 35), 3.2, 0.42, 3); return x[:n + RING] * env(n + RING, 1.0, 2.0)
AMB = json.load(open(H + '/cues.json'))
def part(story, adir, key):
    tm, wd = json.load(open(f'{adir}/timing.json')), json.load(open(f'{adir}/words.json')); B = json.loads(sp.run(['node', 'render.js', '--beats'], cwd=H, env=dict(os.environ, STORY=story, AUDIO_DIR=os.path.abspath(adir), VIVID='1', FULL='1', TAIL={'00': '0.4', '16': '6'}.get(key, os.environ.get('TAIL', '0.85'))), capture_output=True, text=True).stdout.strip().split('\n')[-1])
    v, sr = sf.read(f'{adir}/narration.wav') if not os.environ.get('CHECK') else (np.zeros(9), SR); v = v if v.ndim == 1 else v.mean(1); v = resample_poly(v, SR, sr) if sr != SR else v; n = round(int(B['dur'] * 30 + 0.5) / 30 * SR); voice = np.zeros(n); m = min(n, len(v)); voice[:m] = v[:m]; bed, fx = np.zeros((n, 2)), np.zeros((n, 2))
    def at(s):
        if isinstance(s, (int, float)): return float(s)
        if s == 'end': return n / SR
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
        o = c[3] if len(c) > 3 else {}
        if os.environ.get('CHECK'):
            try: [at(x) for x in (c[0], o.get('to', 0)) if not str(x).startswith('ev:')]
            except StopIteration: print('  NO SUCH WORD', key, c[0], o.get('to', '')); continue
        times = [at(c[0])] if not str(c[0]).startswith('ev:') else [x + o.get('shift', 0) for x in B['ev'][c[0][3:]]]
        if 'to' in o: o = {**o, 'dur': max(0.3, at(o['to']) - times[0])}
        if os.environ.get('CHECK'): print(f"  {key} {times[0]:7.2f} {c[1]:9} {c[2]} dB  {o.get('dur', '')}"); continue
        for j, t0 in enumerate(times):
            x = thump(seed=zlib.crc32(b'%d' % j)) if c[1] == 'thump' else load(c[1]); x = x[int(o.get('from', 0) * SR):]; q = o.get('slow'); x = x.astype(np.float64) if not q else np.stack([np.interp(np.arange(int(len(x) * q)) / q, np.arange(len(x)), x[:, z]) for z in (0, 1)], 1); d = o.get('dur'); x = loop(x, int(d * SR), 0.3) if d and d * SR > len(x) else x[:int(d * SR)] if d else x; x = tame(level(filt(x, o.get('lp', 0), o.get('hp', 0)), c[2]), c[2] + 13)
            if 'down' in o: u = np.arange(len(x)) / len(x); pos = np.cumsum(1 - o['down'] * u); pos = pos[pos < len(x) - 1]; x = np.stack([np.interp(pos, np.arange(len(x)), x[:, z]) for z in (0, 1)], 1)
            x = x * env(len(x), o.get('fi', 0.01), o.get('fo', 0.25)); p = o.get('pan', 0); x = pan(x, np.linspace(p[0], p[1], len(x)) if isinstance(p, list) else p); x = verb(np.concatenate([x, np.zeros((int(o.get('wash', 0) and 2 * SR), 2))]), 2.4, o['wash'], 5) if o.get('wash') else x
            i = int(t0 * SR); s = max(0, -i); i = max(0, i); m = min(len(x) - s, n - i); fx[i:i + m] += x[s:s + m] if m > 0 else 0
    print(story, 'length', round(n / SR, 3), 'shots', len(B['beats']), 'cues', len(AMB['cues'].get(key, []))); return voice, bed, fx
if __name__ == '__main__':
    A = sum([[f'story-{i:02d}.js={H}/audio/{i:02d}:{i:02d}' for i in range(17)] if a == 'all' else [a] for a in sys.argv[2:]], []); out, P = sys.argv[1], [re.match(r'(.*)=(.*):(.*)', a).groups() for a in A]; lv = AMB['levels']; F = {}; ring = np.zeros((RING, 2)); band = lambda x, m: np.sqrt((filt(x, 4000, 300)[m] ** 2).mean())
    for story, adir, key in P:
        voice, bed, fx = part(story, adir, key); n = len(voice); load.__defaults__[0].clear()
        if os.environ.get('CHECK'): continue
        mus = music(n, *CHAP.get(key, ('curious', 0)), seed=7 + zlib.crc32(key.encode()) % 1000); mus *= db(lv['music'] - lufs(mus[:n])); m = min(n, RING); mus[:m] += ring[:m]; ring = mus[n:].copy(); mus = mus[:n]
        V = np.stack([voice, voice], 1); V *= db(lv['voice'] - lufs(V)); bed *= db(lv['tone']); fx *= db(lv['fx'])
        # the background steps back while he speaks: 60 ms down, 350 ms up
        a = np.abs(V[:, 0]); w = SR // 100; e = np.sqrt(np.add.reduceat(a ** 2, np.arange(0, n, w)) / w); g = np.zeros(len(e)); x = 0.0
        for i, q in enumerate(e): y = min(1.0, max(0.0, (20 * np.log10(q + 1e-9) + 42) / 14)); x += (y - x) * (0.16 if y > x else 0.028); g[i] = x
        duck = np.interp(np.arange(n), np.arange(len(g)) * w, g)[:, None]; bg = mus * db(-lv['duck_music'] * duck) + bed * db(-lv['duck_tone'] * duck) + fx * db(-lv['duck_fx'] * duck); note = ''
        # and where a loud effect still comes within 7 dB of the words, everything behind the voice goes down until it doesn't
        from scipy.ndimage import uniform_filter1d, gaussian_filter1d, minimum_filter1d
        h = SR // 20; ed = np.arange(0, n, h); en = lambda x: uniform_filter1d(np.add.reduceat((filt(x, 4000, 300) ** 2).mean(1), ed) / h, 21) + 1e-12; dq = 10 * np.log10(en(V) / en(bg)); talk = uniform_filter1d(np.add.reduceat(duck[:, 0], ed) / h, 9); cut = np.clip(dq - 7, -9, 0) * np.clip(talk * 1.6 - 0.3, 0, 1); bg = bg * db(1) ** np.interp(np.arange(n), ed + h / 2, gaussian_filter1d(minimum_filter1d(cut, 7), 4))[:, None]; mix = V + bg
        lim = db(-1.3)
        if np.abs(mix).max() > lim: k = np.minimum(1, lim / np.maximum(1e-9, np.abs(mix).max(1))); k = uniform_filter1d(minimum_filter1d(k, 480), 480); mix *= k[:, None]; note = f'limiter at most {20 * np.log10(k.min()):.1f} dB'
        for k, x in (('', mix), ('-voice', V), ('-bg', bg), ('-music', mus), ('-fx', fx), ('-tone', bed)):
            if k not in F: F[k] = sf.SoundFile(out.replace('.wav', k + '.wav'), 'w', SR, 2, 'PCM_24' if not k else 'PCM_16', format='RF64' if not k else 'WAV')
            F[k].write(x)
        # how far the voice stands above the rest while he speaks: over the whole part, and the worst three seconds
        sp_ = duck[:, 0] > 0.8; vf, bf = filt(V, 4000, 300) ** 2, filt(bg, 4000, 300) ** 2; q = 3 * SR; D = [(10 * np.log10(vf[i:i + q][sp_[i:i + q]].mean() / bf[i:i + q][sp_[i:i + q]].mean()), i / SR) for i in range(0, n - q, SR) if sp_[i:i + q].mean() > 0.5]
        print(f'  mix {lufs(mix):.1f} LUFS, background {lufs(bg):.1f}, voice above background {10 * np.log10(vf[sp_].mean() / bf[sp_].mean()):.1f} dB, least {", ".join(f"{a:.1f} at {b:.0f}s" for a, b in sorted(D)[:3])}, peak {20 * np.log10(np.abs(mix).max()):.1f} {note}', flush=True)
    [f.close() for f in F.values()]
