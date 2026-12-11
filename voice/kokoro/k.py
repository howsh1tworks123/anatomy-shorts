import os; os.environ.setdefault("HF_HUB_DISABLE_XET","1")
import numpy as np, soundfile as sf
from kokoro import KPipeline
TEXT=("Every time you flush, you start a siphon. Press the handle, and a rubber flapper lifts. "
      "Water rushes into the bowl faster than it can drain, the curved pipe behind it fills to the top, "
      "and gravity pulls everything through in one go. No pump. No motor. Just a bent tube.")
for lang,voices in [("a",["am_michael","am_fenrir","am_puck","am_onyx","am_adam"]),("b",["bm_george","bm_fable","bm_lewis"])]:
    p=KPipeline(lang_code=lang,repo_id="hexgrad/Kokoro-82M")
    for v in voices:
        a=np.concatenate([r.audio.numpy() for r in p(TEXT,voice=v,speed=1.1)])
        sf.write(f"../samples/k-{v}.wav",a,24000); print("done",v,flush=True)
