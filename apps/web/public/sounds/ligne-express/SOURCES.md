# Recorded sounds of « Ligne Express » (and the 2D kit's ride sounds, read from here by every kit2d world)

All CC0 1.0, found through Openverse, hosted on Freesound; each licence checked on its page on 2026-12-07. Changed:
trimmed, faded, mono 64 kb/s mp3 (2026-12-07); levelled again 2026-12-10 to the shared target (mean −20 dB, peak ≤ −1 dB).
Its music is now the shared `music/lesson.mp3` (« Quiet Study Groove »); its wrong-answer sound the shared `fx/wrong.mp3`
— « Wrong Answer Buzzer » (-Andreas, 650842) was removed on 2026-12-10: its page does not say how it was made.

| file | used for | page | author | licence | taken | what was changed |
|---|---|---|---|---|---|---|
| tap.mp3 | a button in Ligne Express | https://freesound.org/people/benzix2/sounds/467951 | benzix2 (« UI Button Click », a click made with the mouth) | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| bolt.mp3 | a ⚡ caught | https://freesound.org/people/Davidsraba/sounds/347172 | Davidsraba (« Coin Pickup Sound ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| good.mp3 | a right answer in Ligne Express: two kalimba notes, sol then do | https://freesound.org/people/dvdfu/sounds/536550 | dvdfu (« Kalimba C2 ») | CC0 1.0 | 2026-12-07 | ONE real note re-pitched and laid out as two notes with ffmpeg (arranged here, not played), levelled |
| great.mp3 | a place, a test or the evening done in Ligne Express: do mi sol do | https://freesound.org/people/dvdfu/sounds/536550 | dvdfu (« Kalimba C2 ») | CC0 1.0 | 2026-12-07 | the same note re-pitched as a rising chord with three soft echoes (arranged here), levelled |
| bump.mp3 | a cone or a grignoteur bumped (every kit2d ride) | https://freesound.org/people/Faulkin/sounds/336495 | Faulkin (« LowHit_01 ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| whoosh.mp3 | a start (every kit2d ride) | https://freesound.org/people/qubodup/sounds/60007 | qubodup (« Swipe Whoosh ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| jump.mp3 | a jump (every kit2d ride) | https://freesound.org/people/Jofae/sounds/362328 | Jofae (« Platform Jump ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| stomp.mp3 | a grignoteur stomped | https://freesound.org/people/Hemplock/sounds/618961 | Hemplock (« Cute Bounce Jump ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| bell.mp3 | the bike's bell, a ride starts | https://freesound.org/people/gis_sweden/sounds/536554 | gis_sweden (« Bicycle Bell C6 ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| freewheel.mp3 | the road rolling under Zéro while a lesson loads (`src/sound/loadingRide.js`, founder 2026-12-10) | https://freesound.org/people/yurkobb/sounds/274481 | yurkobb (« bike-wheel-free-looped »: a bicycle wheel's freewheel, recorded and cut to loop) | CC0 1.0 | 2026-12-10 | mono 64 kb/s, levelled to its peak (mean −21.6 dB, peak −1.9 dB: more would clip the ticks) |
| page.mp3 | the fiche opened (every kit2d world) | https://freesound.org/people/MATRIXXX_/sounds/397549 | MATRIXXX_ (« Page Turn 02 ») | CC0 1.0 | 2026-12-07 | trimmed, levelled |
| pour.mp3 | flour poured at the crêperie (« not water, flour », owner 2026-12-08) | https://freesound.org/people/lmbubec/sounds/119797 | lmbubec (« Sugar Into Sugar Bowl »: granulated sugar poured into a bowl — dry grains) | CC0 1.0 | 2026-12-10 | cut to 0.5 s, levelled; replaced a synthesised puff |
| boom.mp3 | a firework of the evening's end | https://freesound.org/people/morganpurkis/sounds/394174 | morganpurkis (« Single Firework », distant, from his own field recording) | CC0 1.0 | 2026-12-10 | cut to 1.3 s, levelled; replaced a synthesised rumble |

## The voice

`voice/<lesson>/`: Zéro's voice, not a recording — made with **Google Cloud Text-to-Speech**, voice
**`fr-FR-Chirp3-HD-Puck`**, on the owner's Google Cloud account (owner, 2026-12-07: « use Puck from google text to
speech »). Audio made by the service belongs to the customer under Google Cloud's terms; no attribution is required.
Made by `scripts/voice/generate-voice.mjs` (2026-12-07); its `manifest.json` lists each line's hash, length and whether
the transcription check heard it right. (Earlier the same day: 47 lines with Gemini's `gemini-3.8-flash-tts` Puck, then
all 150 with Piper `fr_FR-siwis-medium`, CC-BY 4.0 — the owner found Piper « sounds a robot ». Neither is shipped any
more, so the SIWIS credit is no longer owed; both sets are kept outside the repository, `~/.local/share/smarter-academy/voice-backup/`.)
