# Anatomy Shorts

A YouTube channel of Shorts that explain how things work, illustrated with the `/anatomy` skill's isometric machine drawings.

## What's here

- `research/`: topic research from 11 Dec 2026. `shorts_topics_ranked.csv` ranks 73 objects by search demand (YouTube autocomplete and Google Trends), how well they draw and how well they fit a Short, with a hook for each. `research/README.md` explains the scoring.
- `voice/voices/anatomy-male-a.wav` and `.txt`: the channel's narrator ("Energetic", chosen 11 Dec 2026). It was designed once with Qwen3-TTS VoiceDesign, and every line is cloned from this clip with `Qwen/Qwen3-TTS-12Hz-1.7B-Base`, so the voice never drifts. The `.txt` must match the clip word for word.
- `voice/samples/`: the 14 candidate voices and `zipper-test-energetic.mp3`, a test of the chosen voice on new lines (sped up 1.08× and mastered to −15 LUFS).
- `voice/`: the scripts that made them. `master.py` is copied from Atlas of Power. Run with `uv run python <script>` from `voice/`, with `HF_HUB_DISABLE_XET=1` set.
- `scripts/`: narration drafts. `jet-engine.md` is the first finished Short.
- `voice/narrate.py` reads a script line by line in the channel voice (no speed-up) and writes `narration.wav` plus line timings; `voice/words.py` uses faster-whisper to time every word for captions.
- `publish/`: uploads a finished Short to YouTube on command (`publish/README.md` has the one-time Google setup and the per-upload token steps).
- `videos/jet-engine/`: the first Short, a CFM56-class turbofan in half-section (55.9 s, 1080×1920, 30 fps). `engine.js` is the figure (profiles, blade rows, rotors, airflow, flame), `story.js` says what each narration line shows (camera, lit parts, callouts), and `render.js` draws every frame in headless Chromium and joins them with the narration through ffmpeg (`node render.js`, or `--stills 5,20` for test frames). `qa.py` flags frames that jump and compares repeat renders.

## Platform rules

- **TikTok versions must run longer than 1 minute** (aim for 61-75 s). TikTok's Creator Rewards Program only pays for videos over 1 minute. Write the TikTok cut a little longer than the YouTube Short, for example one extra fact or a slower ending, and check the final duration before sending.
- YouTube Shorts stay under 60 s, so they count as Shorts.
- Uploads happen only on command; the user uploads by hand for now.
- **Every Short loops.** After the last spoken word the picture crossfades (0.35 s pause, then 0.65 s) into an exact copy of the first frame, so when the player restarts there is no visible seam and the narration runs straight back into the opening line. There is no brand end card in Shorts; the like/subscribe ask stays in the last line. To keep the dissolve nearly invisible, end the last beat on the opening shot's camera and view. `videos/plane-reversers/render.js` is the template with the loop built in (`LOOP0`, `LOOPD`); copy it for new Shorts. QA checks that the last frame matches frame 0.
- **Every video asks viewers to like and subscribe.** Long videos: an on-screen like/subscribe pop-up after the first big chapter, and a spoken ask as the last line, with a subscribe button on the end card. Shorts and TikToks: a short spoken or on-screen ask at the end, kept under 2 seconds so it doesn't hurt watch-through.

- **Long videos open on a showcase that doubles as a Short.** The first 30-60 s is a fast, flashy tour of the
  illustrations and themes the video covers (quick cuts and camera moves across the best drawings, parts lighting
  up, the big question on screen), so it can be clipped into a Short with YouTube's own "create Short" tool. That
  tool crops the 16:9 frame to a centred vertical slice, so in the intro every key part, label and line of text sits
  inside the centre 608×1080 of the 1920×1080 frame, and the intro ends on a clean cut, not mid-sentence.
- **Every narration take must end cleanly.** TTS takes sometimes stop mid-word. A kept take must have every word
  heard back by Whisper, at least 0.1 s of quiet after the last word, and a voice level that has decayed (not cut at
  full level). The scratchpad tool `retake3.py` enforces this; check new narrations with `tails.py` before rendering.

## Thumbnails

The illustration is the thumbnail. Draw the machine large (filling at least 60% of the frame), with thick,
high-contrast lines and one accent-coloured part, cropped tight on the most recognisable view. Text is at most
three or four big words and never covers the drawing. Check it at 160×90 px (phone size): the machine must still
read at a glance.

## Open questions

- The jet engine narration has no speed-up and reads at about 170 words a minute. The zipper test used 1.08× (about 223 wpm).
- The video pipeline is plain Chromium + ffmpeg rather than Remotion; each new Short needs its own figure module and `story.js`.

## Branding (blueprint style)

`branding/`: channel art for **How Sh\*t Works** in a blueprint schematic style, which the videos should share. Palette from Wada's book: ground Deep Lyons Blue `#1c4286`, lines Sulpher Yellow `#f5ecc2`, grid and dimension lines Pale King's Blue `#a7d4e4`, accent Golden Yellow `#f3a257` for the one part a drawing explains (combinations #126, #151, #167, #179). Type is Barlow Condensed. Drawings are isometric line art with a light wash, centre lines, callouts and a title block (`blueprint.js`). The channel's figure is a cog: a 24-tooth spur gear driving a 12-tooth pinion with a hand crank (module 4, ratio 2:1), built in the anatomy style (`cog/`: `model.js` for the gear numbers, `iso.js` for the iso kit, `figure.js` for the parts).

- `banner.png`: 2560×1440, with the name inside YouTube's 1546×423 safe area, a plan view of the gears on the left and an iso detail on the right (`banner-mobile-crop.png` shows what phones see).
- `profile-cog.png`: 800×800, the iso cog figure (`preview-small.png` shows it at YouTube's sizes).
- Rebuild with `node build.js && node render.js` from `branding/`.

## Shorts: the first two seconds

People swipe away in the first two seconds, so every Short opens straight on the question:

- Frame 0 already shows the big title question in full ("HOW DOES A / SHOCK ABSORBER / WORK?"), with no fade-in.
  It is also the frame the loop returns to. In everyday-shorts this is `META.q` + `big1` + `big2`.
- The first spoken line is that question, about one second long ("How does a shock absorber work?"), and the
  next line goes straight into the machine. No scene-setting, no "every car has four of these".
- Narration is never time-stretched: a fast line gets a re-recorded take or is split into two sentences.
  Pitch per line stays in one band (about 145 to 195 Hz) so it sounds like one narrator.
