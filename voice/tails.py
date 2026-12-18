# Report each kept take: quiet before and after the voice, and the level at the last word (high = cut mid-word).
# usage: uv run python tails.py <audio dir>
import json,sys,hashlib,pathlib,numpy as np,soundfile as sf
A=pathlib.Path(sys.argv[1]); T=json.load(open(A/'timing.json'))
for i,l in enumerate(T):
    a,sr=sf.read(A/f"l-{hashlib.sha1(l['text'].encode()).hexdigest()[:12]}.wav"); a=a if a.ndim==1 else a.mean(1)
    w=int(.01*sr); e=np.sqrt(np.convolve(a**2,np.ones(w)/w,'same'))[::w]; thr=0.06*e.max(); v=np.nonzero(e>thr)[0]
    lead=v[0]*0.01; tail=(len(e)-1-v[-1])*0.01
    # the last 120 ms of voice: does it decay, or stop at full level?
    last=e[max(0,v[-1]-12):v[-1]+1]; decay=last[-1]/max(last.max(),1e-9)
    print(f"{i:2d} lead {lead:.2f} tail {tail:.2f} lastlvl {decay:.2f} | {l['text'][-38:]}")
