"""Frame QA for a rendered Short: flags frames that differ sharply from both neighbours,
and compares several renders frame by frame. usage: python qa.py a.mp4 [b.mp4 c.mp4]"""
import sys, subprocess, numpy as np
def frames(f, w=270, h=480):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
A = frames(sys.argv[1]); print(sys.argv[1], len(A), "frames")
d = np.abs(np.diff(A, axis=0)).mean(axis=(1, 2))           # change between consecutive frames
med = np.median(d)
spikes = [i for i in range(1, len(A) - 1) if d[i - 1] > max(6 * med, 3) and d[i] > max(6 * med, 3)]
print(f"median change {med:.2f}, max {d.max():.2f} at frame {d.argmax()+1}; isolated spikes: {spikes}")
blank = [i for i, a in enumerate(A) if a.std() < 5]; print("blank frames:", blank)
for other in sys.argv[2:]:
    B = frames(other); n = min(len(A), len(B))
    dd = np.abs(A[:n] - B[:n]).mean(axis=(1, 2)); print(f"{other}: {len(B)} frames, max diff vs first {dd.max():.3f} at {dd.argmax()}, frames over 1.0: {int((dd > 1).sum())}")
