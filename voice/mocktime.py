"""Made-up timing for a chapter (about 3 words a second), so the drawings can be checked before the voice is recorded.
usage: python mocktime.py script.md outdir"""
import sys, json, re, os, wave
L = [l.strip() for l in open(sys.argv[1]) if l.strip() and l[0] != '#']; out = sys.argv[2]; os.makedirs(out, exist_ok=True)
t, T, W = 0.0, [], []
for i, l in enumerate(L):
    shown = re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', l); w = shown.split(); d = [0.12 + 0.045 * len(x) for x in w]; s = t
    for x, q in zip(w, d): W.append(dict(w=x, line=i, start=round(t, 3), end=round(t + q, 3))); t += q
    T.append(dict(i=i, text=shown, start=round(s, 3), end=round(t, 3))); t += 0.2
json.dump(T, open(f'{out}/timing.json', 'w')); json.dump(W, open(f'{out}/words.json', 'w'))
w = wave.open(f'{out}/narration.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b'\0\0' * int(24000 * (t + 2))); w.close(); print(len(L), 'lines', round(t, 1), 's')
