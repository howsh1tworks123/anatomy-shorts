"""Broadcast polish for the narration: light EQ, gentle compression and loudness to a fixed target.

Kokoro's raw output sits around -22 to -26 LUFS. YouTube plays everything at about -14 LUFS and
never turns a quiet video up, so unmastered narration sounds quieter and thinner than other
channels. This brings it to TARGET_LUFS with ffmpeg (two-pass loudnorm, linear, so the voice is not
pumped), without changing timing (the file is written at 48 kHz, same duration): timings.json stays valid.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

TARGET_LUFS = -15.0
TRUE_PEAK = -1.5
LRA = 9.0

# Fuller, clearer voice (owner's pick, Dec 2026): resample to 48 kHz, cut rumble, a little warmth,
# less boxiness, more presence, then an exciter that rebuilds the top end Kokoro's 24 kHz output
# lacks (the "muffled" sound), tame the "s" sounds, and even out loud and soft words (3:1, slow).
OUT_SR = 48000
CHAIN = ",".join([
    f"aresample={OUT_SR}",
    "highpass=f=80",
    "equalizer=f=180:t=q:w=1:g=1.5",
    "equalizer=f=320:t=q:w=1.2:g=-3",
    "equalizer=f=3000:t=q:w=1.4:g=2",
    "aexciter=amount=2:drive=6:freq=6000:ceil=16000:blend=0",
    "deesser=i=0.35",
    "acompressor=threshold=-22dB:ratio=3:attack=6:release=100:makeup=2",
])


def _loudnorm(extra: str = "") -> str:
    return f"loudnorm=I={TARGET_LUFS}:TP={TRUE_PEAK}:LRA={LRA}{extra}"


def master(wav: Path, sr: int) -> dict:
    """Masters `wav` in place. Returns the measured loudness before and after."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg not found")
    measure = subprocess.run(
        [ffmpeg, "-hide_banner", "-nostats", "-i", str(wav), "-af", f"{CHAIN},{_loudnorm(':print_format=json')}", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    ).stderr
    m = json.loads(re.findall(r"\{[^{}]*\}", measure)[-1])
    apply = _loudnorm(
        f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    )
    tmp = wav.with_suffix(".mastering.wav")
    subprocess.run(
        [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(wav), "-af", f"{CHAIN},{apply}",
         "-ar", str(OUT_SR), "-ac", "1", "-c:a", "pcm_s16le", str(tmp)],
        check=True,
    )
    tmp.replace(wav)
    return {"before_lufs": float(m["input_i"]), "target_lufs": TARGET_LUFS}
