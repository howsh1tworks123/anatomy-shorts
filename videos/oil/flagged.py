"""Look closer at the frames where the three renders of a chapter disagree: python3 flagged.py NN [SHEET.png]
Draws each such frame and its neighbours afresh, puts the same light bloom on, and compares with the encoded frame. A letter smoothed a little
differently disappears in the compression noise; a wrong picture stands out in some 40 px block. Keeps the chapter (parts/NN.mp4) when no frame does."""
import os, sys, subprocess, numpy as np
from PIL import Image, ImageDraw
n = sys.argv[1]; os.chdir(os.path.dirname(os.path.abspath(__file__))); D = f'parts/flag-{n}'; os.makedirs(D, exist_ok=True)
H = [dict(l.split() for l in open(f'parts/{n}-{i}.sha')) for i in (1, 2, 3)]; F = [int(k) for k in H[0] if len({h.get(k) for h in H}) > 1]; N = len(H[0])
if len({len(h) for h in H}) > 1 or len(F) > 40: sys.exit(f'{n} TOO DIFFERENT: {len(F)} frames')
env = dict(os.environ, VIVID='1', FULL='1', CAPS='0', STORY=f'story-{n}.js', AUDIO_DIR=f'audio/{n}', TAIL={'00': '0.4', '17': '6'}.get(n, '0.85'))
want = sorted({min(N - 1, max(0, f + d)) for f in F for d in (-2, -1, 0, 1, 2)}); G = subprocess.run(['node', 'render.js', '--glow'], env=env, capture_output=True, text=True).stdout.strip()
def grab(cmd): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error'] + cmd + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, stdin=subprocess.DEVNULL).stdout, np.uint8).reshape(-1, 1080, 1920, 3)
old = grab(['-i', f'parts/{n}-1.mp4', '-vf', "select='" + '+'.join(f'eq(n\\,{f})' for f in want) + "'", '-fps_mode', 'vfr']); B = {}; pics = {}
for k, f in enumerate(want):
    subprocess.run(['node', 'render.js', '--stills', f'{f / 30:.5f}', '--stilldir', f'{D}/{f}'], env=env, capture_output=True); p = f'{D}/{f}/' + os.listdir(f'{D}/{f}')[0]; new = grab(['-i', p, '-vf', G])[0]
    d = np.abs(new.astype(int) - old[k].astype(int)).max(2); B[f] = d.reshape(27, 40, 48, 40).mean((1, 3)); pics[f] = old[k]; os.remove(p)
bad = 0; sheet = Image.new('RGB', (640 * 4, 360 * ((len(F) + 3) // 4)))
for i, f in enumerate(F):
    near = np.max([B[g] for g in want if g not in F and abs(g - f) < 5] or [np.full((27, 48), 8.0)], 0); over = float((B[f] - near).max()); ok = over < 4; bad += not ok; print(n, 'frame', f, f'{f / 30:.2f} s', 'worst block above its neighbours', round(over, 2), 'fine' if ok else 'LOOK')
    im = Image.fromarray(pics[f]).resize((640, 360)); ImageDraw.Draw(im).text((300, 4), f'{n} {f}', fill=(255, 255, 0)); sheet.paste(im, (640 * (i % 4), 360 * (i // 4)))
if len(sys.argv) > 2: sheet.save(sys.argv[2])
if not bad: os.rename(f'parts/{n}-1.mp4', f'parts/{n}.mp4'); print(n, 'KEPT:', len(F), 'frames differ by letter edges only')
else: print(n, 'NOT KEPT')
