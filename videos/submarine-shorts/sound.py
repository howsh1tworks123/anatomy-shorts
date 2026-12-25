"""Sound for the vertical stories: the maker of the long submarine video, run in this folder, with this folder's cues.json (written by cues.py).
cd voice; uv run python ../videos/submarine-shorts/sound.py out.wav story-01.js=../videos/submarine-shorts/audio/01:01
One change: the last notes of the music ring on over the first second, because a Short starts again when it ends."""
import os
H = os.path.dirname(os.path.abspath(__file__)); s = open(H + '/../submarine/sound.py').read()
def put(a, b):
    global s
    assert s.count(a) == 1, a; s = s.replace(a, b)
put("H = os.path.dirname(os.path.abspath(__file__))", f"H = {H!r}")
put("mus[:m] += ring[:m]; ring = mus[n:].copy()", "ring = mus[n:].copy(); mus[:m] += ring[:m]")
put("{'00': '0.4', '17': '6'}.get(key, os.environ.get('TAIL', '0.85'))", "os.environ.get('TAIL', '0.35')")
i = s.index('RING = 4 * SR'); s = s[:i] + "CHAP = {'01': ('drive', 0), '02': ('curious', 3), '03': ('deep', 0), '04': ('deep', 3)}\n" + s[i:]
exec(compile(s, H + '/sound.py', 'exec'), {'__name__': '__main__', '__file__': H + '/sound.py'})
