# hub — Zéro's voice outside the lessons only

No recording lives here: the student's space plays the shared `music/lesson.mp3` and `fx/` files
(docs/architecture/SOUND.md).

`voice/`: Zéro's sentences on « Aujourd'hui », assembled at play time from whole parts (a greeting, the poster's tag, each
available lesson's catalogue title, Zéro's bubble) — not a recording: Google Cloud Text-to-Speech, voice
`fr-FR-Chirp3-HD-Puck` (the owner's choice, 2026-12-07), made offline on 2026-12-10 by
`scripts/voice/generate-voice.mjs --script scripts/voice/hub-voice.mjs` (113 lines, 3,242 characters). Each clip is
listed in `voice/manifest.json`. The student's name is never a part and is never sent. Audio made by the service belongs
to the customer under Google Cloud's terms; no attribution is required.
