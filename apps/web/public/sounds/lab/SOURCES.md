# The materials of « Mon labo » and of the worlds that use its instrument (docs/architecture/SOUND.md)

The lab's NOTES — a number has a pitch, « nothing is left » has one chord — stay played by the browser: they are the
instrument of the maths, not effects (owner, 2026-12-10: « fix it » on the audit's question 4). Its material noises are
these recordings. Found through Openverse, hosted on Freesound, each page opened on 2026-12-10, CC0 1.0.
Source: the page's high-quality preview (128 kb/s mp3; the original file needs a Freesound account). Changed, every effect: the silence before the sound removed, cut to the length given, a short fade at the end, mono 44.1 kHz, 64 kb/s mp3, levelled to a mean of −20 dB over the sound unless its peak would pass −1 dB (then the peak decides: a click, a cork or dice is quieter on average than a held note). Script: the audit's `level.py`, ffmpeg `volumedetect`.

| file | used for | page | author | licence | taken | what was changed |
|---|---|---|---|---|---|---|
| snip.mp3 | the scissors cut | https://freesound.org/people/Dreadwolf910/sounds/615993 | Dreadwolf910 (listed as jayroo9 on Openverse; recorded with a Zoom H5 and an AT2035) | CC0 1.0 | 2026-12-10 | the first snip, cut to 0.35 s, levelled |
| pencil.mp3 | the pencil writes | https://freesound.org/people/ani_music/sounds/632478 | ani_music (three strokes on paper, take B) | CC0 1.0 | 2026-12-10 | cut to 0.6 s, levelled |
| drawer.mp3 | a drawer of the bench opens | https://freesound.org/people/mitchanary/sounds/506147 | mitchanary | CC0 1.0 | 2026-12-10 | cut to 0.6 s, levelled |
| shut.mp3 | a drawer shuts | https://freesound.org/people/RutgerMuller/sounds/50733 | RutgerMuller (a kitchen drawer; Sony TCD-D10 Pro II, Sennheiser MD21U) | CC0 1.0 | 2026-12-10 | cut to 0.4 s, levelled |
| dice.mp3 | dice rolled | https://freesound.org/people/Christopherderp/sounds/342202 | Christopherderp (a die on a wood surface) | CC0 1.0 | 2026-12-10 | cut to 0.9 s, levelled |
