import glob, soundfile as sf, numpy as np, sys
from faster_whisper import WhisperModel
w=WhisperModel("small.en",device="cpu",compute_type="int8")
for f in sorted(glob.glob(sys.argv[1])):
    a,sr=sf.read(f); dur=len(a)/sr
    import librosa; segs,_=w.transcribe(librosa.resample(a.astype("float32"),orig_sr=sr,target_sr=16000),language="en")
    t=" ".join(s.text.strip() for s in segs)
    words=len(t.split())
    print(f"{f.split('/')[-1]:22s} {dur:5.1f}s {words/dur*60:4.0f} wpm | {t}")
