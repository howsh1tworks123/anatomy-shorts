# Boeing 737-800, long-form YouTube video (16:9, 1920x1080)

Progress note, so work can resume in a new session. Tick items as they finish and commit.

Story: one flight, gate to gate, reusing the plane series drawings (videos/plane-brakes/plane.js: views A plane, B brake,
C wing slice, D high view, E engine half-section). Facts and sources are in the header of scripts/plane.md.

Steps
- [x] Script: scripts/plane.md (CH0-CH9, 1009 words, 64 lines, about 6.5 min)
- [x] Narration + word timings: videos/plane/audio (narrate.py, words.py)
- [x] New moves in plane.js: rudder, elevators, stabiliser trim, gear retracting, nose-up pitch for rotation and climb
- [x] Scenes: videos/plane/story.js (beats per line)
- [x] Renderer: videos/plane/render.js (1920x1080, captions, chapter stamp, mid-video like/subscribe reminder at the halfway point (CH5 wing-retract shot), end card with subscribe)
- [x] Stills checked for every chapter
- [x] Full render x3 (identical md5), streaming spike/blank check (qa.py runs out of memory at this length), transitions and text checked
- [x] Sent to user (mp4 kept out of git if over 100 MB)

Resume: run `git pull`, read this file, carry on from the first unticked step.
Notes: long videos keep an end card (the loop rule is for Shorts only).
