# The shared interface effects — one gesture sounds the same everywhere (docs/architecture/SOUND.md)

Real recordings made by people, found through Openverse (https://openverse.org), hosted on Freesound. Each page was
opened on 2026-12-10: the licence is the page's own link to CC0 1.0 (public domain: commercial use, no credit owed);
the description and tags were read, and nothing is marked synthesised, generated or made with a software instrument.
Candidates heard against these and rejected: `docs/reports/sound-audit/index.html`.
Source: the page's high-quality preview (128 kb/s mp3; the original file needs a Freesound account). Changed, every effect: the silence before the sound removed, cut to the length given, a short fade at the end, mono 44.1 kHz, 64 kb/s mp3, levelled to a mean of −20 dB over the sound unless its peak would pass −1 dB (then the peak decides: a click, a cork or dice is quieter on average than a held note). Script: the audit's `level.py`, ffmpeg `volumedetect`.

| file | used for | page | author | licence | taken | what was changed |
|---|---|---|---|---|---|---|
| press.mp3 | a key, a tab, a choice pressed | https://freesound.org/people/BenjaminNelan/sounds/321083 | BenjaminNelan | CC0 1.0 | 2026-12-10 | cut to 0.15 s, levelled |
| place.mp3 | a card sorted, a piece set down | https://freesound.org/people/el_boss/sounds/546119 | el_boss (a chess piece on a wood board, recorded by its authors) | CC0 1.0 | 2026-12-10 | cut to 0.18 s, levelled |
| open.mp3 | a window, a door, a page beside the bar opens | https://freesound.org/people/ahill86/sounds/206152 | ahill86 (a wine cork) | CC0 1.0 | 2026-12-10 | cut to 0.45 s, levelled |
| close.mp3 | it closes | https://freesound.org/people/assrel/sounds/123819 | assrel (a book closed) | CC0 1.0 | 2026-12-10 | cut to 0.40 s, levelled |
| card.mp3 | a card of the deck turned | https://freesound.org/people/Splashdust/sounds/84322 | Splashdust (a card flipped on a table) | CC0 1.0 | 2026-12-10 | cut to 0.45 s, levelled |
| right.mp3 | a right answer | https://freesound.org/people/joseph.larralde/sounds/352493 | joseph.larralde (one glockenspiel note, A) | CC0 1.0 | 2026-12-10 | cut to 1.2 s with a 0.6 s fade, levelled (+18 dB; quietest 30 ms after: −78 dB, no hiss raised) |
| wrong.mp3 | a wrong answer — soft, never a buzzer | https://freesound.org/people/Faulkin/sounds/336494 | Faulkin (« LowThump_01 », a soft hollow thump) | CC0 1.0 | 2026-12-10 | cut to 0.55 s, levelled |
| level.mp3 | a level, a round, a stage passed | https://freesound.org/people/AntumDeluge/sounds/188040 | AntumDeluge (a hand swiping across a toy xylophone) | CC0 1.0 | 2026-12-10 | cut to 1.3 s, levelled |
| reward.mp3 | a reward: bolts, a golden gear, a bonus | https://freesound.org/people/kermite607/sounds/368203 | kermite607 (one coin dropped on other coins) | CC0 1.0 | 2026-12-10 | cut to 0.40 s, levelled |
| medal.mp3 | a medal, a badge | https://freesound.org/people/cabled_mess/sounds/349503 | cabled_mess (a triangle struck with a wooden mallet) | CC0 1.0 | 2026-12-10 | cut to 1.6 s with a 0.9 s fade, levelled |
