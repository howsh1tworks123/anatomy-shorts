import os, subprocess, soundfile as sf, numpy as np, torch
os.environ.setdefault("HF_HUB_DISABLE_XET","1")
from qwen_tts import Qwen3TTSModel
from master import master
torch.set_num_threads(4)
LINES=["Look closely at a zipper. Every tooth has a bump on top and a hollow underneath.",
       "Inside the slider, two angled channels squeeze the rows together as you pull it up, pushing each bump into the hollow of the tooth above it.",
       "Pull it down, and a wedge in the middle pries the teeth apart again."]
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.float32)
p=m.create_voice_clone_prompt(ref_audio="voices/anatomy-male-a.wav",ref_text=open("voices/anatomy-male-a.txt").read().strip(),x_vector_only_mode=False)
parts=[]
for t in LINES:
    w,sr=m.generate_voice_clone(text=t,language="English",voice_clone_prompt=p)
    parts+= [np.asarray(w[0],dtype=np.float32), np.zeros(int(sr*0.45),dtype=np.float32)]
    print("line done",flush=True)
sf.write("samples/clone-raw.wav",np.concatenate(parts),sr)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","samples/clone-raw.wav","-af","atempo=1.08","samples/clone-test.wav"],check=True)
print(master(__import__("pathlib").Path("samples/clone-test.wav"),sr))
