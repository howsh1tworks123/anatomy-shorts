# Anatomy Shorts

A YouTube channel of Shorts that explain how things work, illustrated with the `/anatomy` skill's isometric machine drawings.

## What's here

- `research/`: topic research from 11 Dec 2026. `shorts_topics_ranked.csv` ranks 73 objects by search demand (YouTube autocomplete and Google Trends), how well they draw and how well they fit a Short, with a hook for each. `research/README.md` explains the scoring.
- `voice/voices/anatomy-male-a.wav` and `.txt`: the channel's narrator ("Energetic", chosen 11 Dec 2026). It was designed once with Qwen3-TTS VoiceDesign, and every line is cloned from this clip with `Qwen/Qwen3-TTS-12Hz-1.7B-Base`, so the voice never drifts. The `.txt` must match the clip word for word.
- `voice/samples/`: the 14 candidate voices and `zipper-test-energetic.mp3`, a test of the chosen voice on new lines (sped up 1.08× and mastered to −15 LUFS).
- `voice/`: the scripts that made them. `master.py` is copied from Atlas of Power. Run with `uv run python <script>` from `voice/`, with `HF_HUB_DISABLE_XET=1` set.
- `scripts/`: narration drafts.

## Open questions

- The cloned voice reads at about 223 words a minute with the 1.08× speed-up; Shorts usually sit around 180–200. Drop the speed-up if it sounds rushed.
- The video pipeline (anatomy figure → vertical 9:16 video with narration and captions, likely Remotion as in Atlas of Power) is not built yet.
