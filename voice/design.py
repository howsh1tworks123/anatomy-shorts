import os, sys, soundfile as sf, numpy as np, torch
os.environ.setdefault("HF_HUB_DISABLE_XET","1")
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
TEXT=("Every time you flush, you start a siphon. Press the handle, and a rubber flapper lifts. "
      "Water rushes into the bowl faster than it can drain, the curved pipe behind it fills to the top, "
      "and gravity pulls everything through in one go. No pump. No motor. Just a bent tube.")
VOICES={
 "q1-documentary":"A calm, warm male narrator in his forties with a deep, resonant baritone. Clear American accent, measured pace, curious and confident, like a premium science documentary.",
 "q2-energetic":"A friendly, energetic American man in his late twenties, bright clear voice, slightly fast pace, genuinely enthusiastic, like a popular science YouTuber showing you something cool.",
 "q3-british":"A thoughtful middle-aged British man with a crisp, clear English accent, mid-low pitch, precise and gently amused, like a museum curator explaining a beautiful machine.",
 "q4-radio":"A low, slightly gravelly American man in his fifties, relaxed and confident, close to the microphone, intimate and smooth, like a late-night radio host.",
}
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",device_map="cpu",dtype=torch.float32)
for name,desc in VOICES.items():
    wavs,sr=m.generate_voice_design(text=TEXT,instruct=desc,language="English")
    sf.write(f"samples/{name}.wav",np.asarray(wavs[0],dtype=np.float32),sr); print("done",name,flush=True)
del m
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",device_map="cpu",dtype=torch.float32)
print("speakers",m.get_supported_speakers(),flush=True)
for spk in [s for s in m.get_supported_speakers() if s.lower() in ("ryan","aiden","dylan","eric","uncle_fu")][:3]:
    wavs,sr=m.generate_custom_voice(text=TEXT,speaker=spk,language="English")
    sf.write(f"samples/qc-{spk.lower()}.wav",np.asarray(wavs[0],dtype=np.float32),sr); print("done",spk,flush=True)
