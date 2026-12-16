# SOUND — one system for effects, music and Zéro's voice

**Authority** for every sound the French platform plays, inside and outside the lessons (founder, 2026-12-10: « make
sound ONE system »). Code: `apps/web/src/sound/`. The audit behind it, with every candidate and why it was kept or
rejected: `docs/reports/sound-audit/index.html` (untracked).

## 1. The founder's rules

1. **Real sounds only.** Every effect and every piece of music is a real recording by a person, from an open library
   whose licence allows commercial use with no attribution problem (Freesound / Openverse CC0 first). Nothing
   AI-generated. A synthesised tone is allowed only as a *safety net* while a file decodes, or as a *meter* that follows a
   number (§6) — never as a designed sound.
2. **Every file has its source**: one `SOURCES.md` per folder of `apps/web/public/sounds/` — file, use, page, author,
   licence, date taken, what was changed. `src/sound/sources.test.js` fails on a file without its line.
3. **One music**, « Quiet Study Groove » (`music/lesson.mp3`), everywhere: the student's space (softer), every lesson,
   « Espace jeux »'s games (founder, 2026-12-10: « yes use Quiet Study Groove », « 8- Quiet Study Groove », and on
   Ligne Express's title screen « use the music used here, not the one i am hearing now in the welcome page » — the
   ukulele loop first chosen for the hub was removed the same day).
4. **Three switches, his**: « Effets », « Musique », « Voix », kept for his account on this device; every key of the
   platform reads and writes the same three values.
5. **No sound before his first gesture**; the first click starts what should play.
6. **Never cut the voice**; the music lowers under it. Only his gesture cuts a sentence (leaving the page is one).
7. **The voice reads feedback and instructions, never options**; every spoken sentence is on screen, so nothing
   depends on hearing; sound off = silence.
8. **No sound file in the entry bundle** (212 KB gzip): files live in `public/sounds/` and are fetched.
9. **Private data**: no name or account detail is ever sent to the speech service or to a sound library.

## 2. The service (`src/sound/service.js`)

| Part | What it does |
|---|---|
| the audio context | ONE `AudioContext` (`audioContext()`), an effects bus (`fxBus()`) and a voice bus (`voiceBus()`). Every engine (kit2d, Ligne Express, the 3D worlds' `engine/audio.js`, the lab's `LabSound`, the launch kit, the slab yard, the games) plays into it and never closes it. |
| recordings | `preload(paths)`, `bufferOf(path)`, `playSound(path, { gain, rate, spread, fallback, out, when })` — returns false and plays nothing while « Effets » is off. `fx(name)` plays one of the shared interface effects (§4). The shared effects' bytes are fetched when the app starts (no sound, no context) and decoded at the first gesture. |
| music | `claimMusic(owner, { track, place, level, base })` → `{ level(v), release() }`. The LAST claim plays; releasing brings back what was under it, where it was (players are paused, never rewound). `base: true` sits under every other claim (the shell's — React mounts the page first). `track: null` = silence (the brevet blanc sitting). `duck(on)` lowers it under the voice (×`DUCK` 0.25). |
| voice outside lessons | `say(urls, { place })` plays clips one after the other, ducks the music, only where `voiceIn(prefs, place)` and after the first gesture; `stopVoice()`, `speaking()`. |
| first gesture | `installGesture()` (at import): the first `pointerdown` / `keydown` resumes the context, preloads the effects, starts the music; `whenGesture(fn)` waits for it. |
| the switches | `soundPrefs()`, `setSoundPrefs(patch)`, `subscribeSound(fn)`; React: `useSoundPrefs()` and `useMusic(owner, opts)` in `src/sound/useSound.js`. |
| walks | in development `window.__sound.report()` (claims, top claim, players, voice) and `window.__soundLog` (every recording played). |

## 3. The switches (`src/sound/prefs.js`, pure)

`{ fx, music, voice, voiceAt: { place: bool }, musicAt: { place: bool } }`, stored as `sa_sound` in the account-scoped
storage (`u_<id>_`). Defaults: effects ON, music ON, voice ON (founder, 2026-12-10, answer 7: « exactly »).

- **Places**: outside the lessons Zéro speaks only on « Aujourd'hui » (`VOICE_PLACES.today: true`); any other place
  speaks only when he turns it on THERE (`voiceAt.<place>`), never globally (answer 6). `musicAt.<place>` keeps his music
  choice for one place; NO place waits for his word today (`MUSIC_PLACES` is empty): the one that did, « Vers le
  brevet » (answer 5, §8), was deleted with its lesson kind by the founder on 2026-12-10.
- **Migration**, once, on first read: `smarter_world_sound '0'` → effects and music off; `madar.muted '1'` → effects and
  music off; `sa:revision:sound '0'`, `vb-sound 'off'` (the deleted « Vers le brevet »'s key, still migrated),
  `smarter_effects_enabled '0'` → effects off. Anyone who had
  turned a sound off keeps it off.
- **Mirror** written on each save, for a world host not yet moved to the service: the scoped `smarter_world_sound`.
- **Where he sets them**: the nav bar's key (`src/sound/SoundKey.jsx`, in the student rail's tools: three switches),
  the 🔊 / 🎵 / 🗣 keys of a lesson world (kit2d, Ligne Express, the tunable world, the slab yard, the lab, the launch
  kit), the games' mute key (effects + music), the deck's sound key, « Mon compte »'s sound line
  (`useEffectsPreference`).

## 4. The shared interface effects (`public/sounds/fx/`)

`press` (a key, a stop of the rail), `place`, `open` / `close` (a page slides in / goes — `SideFrame`), `card` (a card
turned), `right`, `wrong` (a soft fail, never a buzzer), `level` (a level passed), `reward`, `medal`. All levelled to the
same loudness (mean −20 dB, peak ≤ −1 dB, mono 64 kb/s); the gain heard is `FX` in the service. `lab/` holds the lab's
material sounds (snip, pencil, drawer, shut, dice). Who maps what:

| Caller | Mapping |
|---|---|
| kit2d `world2d.js` | tap→press, good→right, great→level, bad→wrong, bonus→reward; jump / whoosh / page / bump / bolt / stomp / bell / lane / turbo from `ligne-express/` |
| Ligne Express `engine.js` | the same, plus pour, boom, stamp from `ligne-express/` |
| 3D worlds `engine/audio.js` | success→right, fail→wrong, gate→open, key→level, finale→medal, crystal / star→reward, ui→press |
| « Espace jeux » `features/madar/engine/audio.js` | tap→press, good→right, great→level, bad→wrong, record→medal, sector→reward, the rest from `ligne-express/` and `world/` |
| pages outside the worlds `lessons/common/utils/playEffect.js` | pop→open, correct→right, wrong / over / notyet→wrong, tick / tooth / stepTick→press, step / spark→reward, flag→level, win→medal, slide→close |
| the deck `features/revision/deckSound.js` | flip→card, tick→press, known / ok→right, again / no→wrong, ride→place, win→level |
| medals `features/practice/medals/medalSound.js` | medal (slower for silver and bronze) |

## 5. Music, place by place

| Where | Claim | Level |
|---|---|---|
| the student's space (hub, « Aujourd'hui », chapter, lesson home, deck, lab, « Espace jeux »'s room, practice…) | `StudentLayout`: `useMusic('hub', { track: 'lesson', level: 0.5, base: true })` | 0.43 |
| a kit2d world, Ligne Express | the world's claim; its own levels: road 0.48, place 0.2, under a window 0.1, while Zéro speaks 0.05 | × 0.85 |
| a 3D world (`engine/audio.js`), the tunable world, the launch kit | their claims, 0.3–0.4 | × 0.85 |
| a game of « Espace jeux » | `claimMusic('games')` while a game runs, 0.5 | × 0.85 |
| the brevet blanc sitting | `useMusic('sitting', { track: null })`: silence | — |

All the claims are the same track, so going from the hub into a lesson changes the volume of ONE player: the music never
restarts.

**The ride of a loading lesson** (founder, 2026-12-10: « a separate sound effect when loading the lesson, the vélo is
moving with the robot, the music goes to the background and returns after the load »; `src/sound/loadingRide.js`): from
the hub's launch card (`useLaunch`) to the world's first screen (`gameworld/WorldLoading`) the bike's bell rings once
(`ligne-express/bell`), his wheel's freewheel turns under Zéro (`ligne-express/freewheel`, a recorded bicycle wheel —
yurkobb, Freesound 274481, CC0 — looped at 0.22, 0.9 of its speed), and the music steps
back to 0.3 of its level (`lowerMusic`, applied over WHATEVER claim is on top, so a lesson that claims its music before its
world is built is lowered too). When the world is there: a whoosh (`ligne-express/whoosh`), the road stops, the music
comes back through the fader. The ride is counted across the loading screens a lesson crosses; a release waits 450 ms, so a
hand-over never rings twice. Effects off: no ride, the music is lowered all the same. Not heard by the founder.

## 6. Synthesis that remains, and why

- **Safety nets**: a tone answers while a recording decodes (`fallback`), in kit2d, Ligne Express, the slab yard, the lab.
- **Meters that follow a number**: the lab's pitched notes (owner's answer 4: « fix it » — kept, its material noises
  replaced), the worlds' counting notes (sweep, spark, a plank's note), Ligne Express's `tick` / `charge`.
- `launchkit/sound.js`'s `layers()` is still computed (it is tested) but no longer heard: the bed is the lessons' track.

## 7. Zéro's voice

- **In the lessons**: as before (kit2d `voice.js`, Ligne Express): Google Cloud Text-to-Speech, Chirp 3 HD « Puck »,
  clips made offline by `scripts/voice/generate-voice.mjs` into `public/sounds/<world>/voice/<lesson>/`, each listed in
  its `manifest.json`. It now plays into the service's voice bus and obeys « Voix ».
- **Every sentence shown is spoken** (founder, 2026-12-10, on the check-up: « Zéro shows a sentence after each answer …
  and nothing is spoken »). The reasons, the kit's « Bonne réponse ! On repart. » and the copy's verdicts were DECLARED
  on 2026-12-09 (`kit2d/feedback.js › feedbackLines`: a reason is a line `why-N`, found by its exact screen text, one
  clip per distinct sentence) but never GENERATED. It is now part of « done »: `src/sound/lessonVoice.test.js` fails
  when a fixed sentence the kit shows has no line, or a line has no clip made for its text (`clipStale`);
  `generate-voice.mjs --missing [--count --list]` makes only those lines; each kit2d walk prints the cards shown with
  no line (`voice().misses`) — a sentence built on his own numbers may stay text, a fixed one may not.
- On a day the home opens on the plan's board (YEAR_COMPASS.md §10) Zéro says « Salut ! » and nothing more
  (founder, 2026-12-15); the rest of his bubble is text only. « Ma boussole » and « Ton plan » use the recorded effects only (`fx`, the ride's sounds); no voice.
- **Outside the lessons**, « Aujourd'hui » (`src/sound/hubVoice.js`): « Salut ! Ta leçon en cours : <titre>. On reprend où
  on en était ? » — ASSEMBLED from whole clips: the greeting, the poster's tag, the lesson's catalogue title, Zéro's
  bubble (`public/sounds/hub/voice/`, script `scripts/voice/hub-voice.mjs`: 104 clips, 2,875 characters, 2026-12-10).
  Said once per visit for the same facts, 0.7 s after the page settles, at once if he has already touched the app, else
  at his first gesture — after the opening film, and again at his next gesture when the browser refused the play. A lesson whose title clip is missing (made available after the last generation) is skipped with
  its tag: run the script again (only new lines are sent). The name is never a part.
- Ten title clips were marked `heard: WRONG` by the generator's transcription check (short titles: « Aires. »,
  « Nombres entiers. »…); their word timings match the titles. Nobody has listened to them yet.

**The thinking lab's voices (2026-12-14).** A voiced challenge (`THINKING_LAB.md` §8ter) has two voices, Zéro (Puck) and Sophie (Aoede). Their clips are not public files: each is fetched with the student's token from the gated route and played as a blob through `say` of the service, so the « Voix » switch rules them like every other voice.

**« La méthode », the visitors' Pythagoras scene (2026-12-16).** `public/sounds/pythagore/`: two recordings (`SOURCES.md`)
and fifteen sentences of Zéro (`voice/`). Nothing before the visitor's first touch; its own sound key. VISITOR_SITE.md §3.

## 8. Open — the founder decides

- Answer 5 (« the music dose not play by defeault but the student can tun it on/off ») was read as the **brevet place
  only** — the place of « Vers le brevet », deleted on 2026-12-10, so today it applies nowhere; if he meant the music
  everywhere, the default `music: true` becomes false; whether it should now hold for « Espace brevet » is his question.
- Answer 2 was not given: Ligne Express keeps its arranged kalimba effects; the shared « right » is the played
  glockenspiel.
- The per-lesson 🎵 / 🗣 choices saved by the old worlds are no longer read: a student who had turned a lesson's
  music off there hears it again until he uses a switch.
- The places other than « Aujourd'hui » that may speak (lesson home, chapter, deck, brevet, games): their sentences are
  not written; `VOICE_PLACES` already holds their keys.

## 9. Checks

- `src/sound/prefs.test.js` (switches, migration, places), `service.test.js` (claims, base claim, silence, ducking,
  first gesture, one player from hub to lesson), `hubVoice.test.js` (the sentence's parts, the gesture wait),
  `sources.test.js` (every file has its SOURCES line; every voice clip is in its manifest).
- Walk: `E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/sound.mjs <outDir>` — what the service
  does, read from `window.__sound`; it hears nothing.

## 10. How the sounds reach the student (2026-12-16)

Measured on the live site that day: 0.2–0.3 s per clip on an open connection, 0.6–1.2 s on a new one, and the server
closes an idle connection after about a minute. Every clip was asked for at the moment it was said, and no sound had a
`Cache-Control`. Since then:

- **The voice is downloaded ahead.** kit2d `voicePlan.js › stageLines(story, stage, lines)` lists what Zéro may say in a
  stage (the lines whose `screen` is a text of that part of the story, and the kit's own); `world2d.js` gives it to
  `V.warm(ids)` at the title card, when a stage opens, and during the ride that leads to it. Four clips at a time
  (`WARM_AT_ONCE`), low priority; a new stage drops what the last one had not begun; nothing while « Voix » is off. No lesson declares anything.
  A line the plan misses is loaded when it is said, as before. « Aujourd'hui » does the same with `prepareVoice(urls)`.
- **The browser keeps a sound for a year** (`public/sounds/.htaccess`), because its address carries the version of its
  folder: `sounds/fx/press.mp3?v=…` (`virtual:sound-versions`, `vite-plugin-sound-versions.js`, computed at build from the
  files). **An address is built by `soundUrl` / `soundFile` (`src/sound/soundUrl.js`), never by hand**: one without a
  version would keep an old clip for a year. One clip recorded again renews its whole folder. The dev server has no versions and no cache.
  The deploy sends `sounds/` BEFORE the pages, so a new address never meets an old file.
- **The music leaves the line to the voice**: its file (2 MB) is not asked for while `holdMusic()` holds — the student's
  space opening, a world's first clip —, 2.5 s at most. A music already loaded goes on.

Not covered: the worlds outside kit2d (3D, tunable), the thinking lab's voices (gated route), « La méthode » and the free
chapters, whose clips are still asked for when said (they have the cache).

Checks: `src/sound/soundUrl.test.js`, `kit2d/voiceWarm.test.js`.
