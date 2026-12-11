import os, soundfile as sf, numpy as np, torch
os.environ.setdefault("HF_HUB_DISABLE_XET","1")
from qwen_tts import Qwen3TTSModel
from design_text import TEXT
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",device_map="cpu",dtype=torch.float32)
for spk in ["ryan","aiden"]:
    wavs,sr=m.generate_custom_voice(text=TEXT,speaker=spk,language="English")
    sf.write(f"samples/qc-{spk}.wav",np.asarray(wavs[0],dtype=np.float32),sr); print("done",spk,flush=True)
