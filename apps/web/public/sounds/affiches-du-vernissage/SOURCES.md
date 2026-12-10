# affiches-du-vernissage — Zéro's voice only

No recording lives here: the world's effects are the shared `fx/` and `ligne-express/` files and its music the shared
`music/lesson.mp3` (docs/architecture/SOUND.md).

`voice/<lesson>/`: Zéro's voice — not a recording: Google Cloud Text-to-Speech, voice `fr-FR-Chirp3-HD-Puck` (the owner's
choice, 2026-12-07), made offline by `scripts/voice/generate-voice.mjs`. Each clip is listed in its folder's
`manifest.json` (hash of the text, length, whether the transcription check heard it right). Audio made by the service
belongs to the customer under Google Cloud's terms; no attribution is required.
