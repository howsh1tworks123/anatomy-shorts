# Car engine, long-form YouTube video (16:9, 1920x1080)

Progress note, so work can resume in a new session. Tick items as they finish and commit.

Truth model: inline-4 gasoline, 2.0 L class, bore 86 mm, stroke 86 mm, rod 145 mm, CR 10:1,
DOHC 16 valves, firing order 1-3-4-2, cams at half crank speed, toothed belt at the front, flywheel at the back.

Steps
- [x] Script: scripts/car-engine.md (chapters CH0-CH8, ~1170 words, ~7.5 min)
- [x] Narration: voice/narrate.py -> videos/car-engine/audio (line-NN.wav, narration.wav, timing.json). Re-running reuses finished lines.
- [x] Word timings: voice/words.py audio/narration.wav audio/timing.json audio/words.json
- [x] Figure: videos/car-engine/engine.js (half-section inline-4, iso, blueprint palette)
- [x] Scenes: videos/car-engine/story.js (beats per line: camera, crank speed, lit parts, labels, panels)
- [x] Renderer: videos/car-engine/render.js (1920x1080, captions, chapter stamp, RPM readout)
- [x] Stills checked for every chapter
- [x] Full render x3 + qa.py, transitions and text checked
- [x] Sent to user. The mp4 (200 MB) is kept out of git: over the GitHub 100 MB limit.
- [x] TikTok/Shorts trailer: trailer.sh -> car-engine-tiktok.mp4 (69.8 s), caption in tiktok-caption.txt

Resume: run `git pull`, read this file, carry on from the first unticked step.

Notes: test stills with placeholder timing: AUDIO_DIR=<dir with fake timing.json/words.json> node render.js --stills ...
Render speed ~12 fps at 1920x1080; full video ~8 min.
