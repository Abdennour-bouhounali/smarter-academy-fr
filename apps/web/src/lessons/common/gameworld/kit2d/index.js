/**
 * KIT2D — THE SHARED MACHINERY OF THE FLAT WORLDS (GAME_WORLD.md §0 part B, « kit2d »; 2026-12-08).
 *
 * THE RULE: kit2d draws nothing of a lesson's STORY — its places, their objects, its people and its words are the
 * world's. ONE exception, the owner's (2026-12-08: « it must be exactly like the prototype, only the questions differ »):
 * the RIDE between the stages, the STAGE START (arrival sign, iris) and the PARCEL RUN of the check-up and the last round
 * are Ligne Express's, drawn by kit2d as every world's default — the city, the road, Zéro on the cargo bike, the parcels
 * on balloons, the sounds (`rideArt.js`, `city.js`, `city.css`, `city2d.js`). A world passes no ride or run art.
 * Every class / hook a module writes is `<prefix>-…` / `data-<prefix>-…` (Ligne Express keeps `lx`; a new world uses
 * `k2`); the ride's city keeps its `lx-` classes in both. It names no lesson. A lesson never imports a scene, a gesture
 * or a drawing of another lesson's PLACES (§0 part C).
 *
 * MODULES (each file's head comment is its reference):
 *   dom.js       el(html), createLife() → { later, on, alive, dispose }
 *   num.js       fr, typed, shuffle, pick, de, gatesOf, checkReport, reachable — PURE
 *   learning.js  what he knows: skills by FORM, three levels, mistake families, stars, outings, advice — PURE (A18)
 *   audio.js     createAudio({ folder, recorded, music, levels, on, musicOn, silent }) → tone, powder, play (recorded
 *                with a synth fallback), music (road / place / duck / talking, fades), gesture, close (A13)
 *   voice.js     createVoice({ lines, clipUrl, timingsUrl, audio, root, later, prefix, able, held, onPaint }) →
 *                voice (play / then / pause / again / stop, `heard`), afterVoice(fn, min) — a step waits for the END
 *                of the sentence —, the cut guard (`cuts`), the words lit as said (`follow`, `timeline` PURE), touch()
 *   feedback.js  KIT_SAY, feedbackLines(X, spoken) — every fixed feedback sentence voiced (owner, 2026-12-09) — PURE
 *   frame.js     headerHtml (brand, title, centre slot, ⚡ slot, 📘 Fiche, 🧪 Labo, ⛶ 🔊 🎵 🗣 ✕), sayHtml +
 *                createZeroCard (say, ⏸ ▶ 🔁, docks in the place's slot: never covers a control), createModal (the
 *                world held while a window is open), pauseCard (« Reprendre », « Tests sans obstacles », « Quitter la
 *                leçon »), createToast, fitFrame (768 tall, ≥ 1366 wide, fills the width) (A2, A11, A16, A17)
 *   copy.js      createCopy → brevetCopy(spec, done): `[[48]]` typed, `[[a|b|c]]` picked (dealt anew), « Vérifier ma
 *                copie », a wrong hole red KEEPING HIS VALUE; copyOver (centred over the veiled place);
 *                parseCopyLine / holeRight / holesOf PURE (A8, A15)
 *   console.js   createConsole → field (typed, caret, « ⌨ tape le nombre »), button, draggable; reasonsBox (choices
 *                dealt anew, a wrong one refused with what is wrong with IT); estimate; placeShell (the place's
 *                layout: scene left, side column right — goals, the console `.<prefix>-dock`, Zéro's slot) (A11, A12)
 *   fiche.js     openFiche(modal, o): the lesson's windows { icon, title, idea, formula, method[], trap, exam, short,
 *                lab? } — the text and its voice on the left, the world's BENCH over the larger half (A7, A16)
 *   bench.js     bench(box, spec, kit): the live lab of a window — a scene he drags and presses, typed numbers, cases,
 *                challenges; gripSvg, textSvg; fieldValue / fieldRule PURE. Proof: src/test/benchProof.js
 *   resume.js    createTape(o): a stage is recorded and played back, so he comes back exactly where he left (A16)
 *   map.js       openMap(modal, o): « 🗺️ Le plan » — teacher: every stop; student: the stops reached; all once
 *                finished; the save unchanged; stopStates / spotsFor PURE (A16)
 *   place.js     placeKit({ prefix, w, h }): a place's scene + layers, THE CARRY (magnetic, copies), askNumber /
 *                askChoice / askEstimate / showGesture — the hand and the console of every new world (2026-12-09)
 *   snap.js      magnets for every drag (owner, 2026-12-08: « no fine motor skill is ever the obstacle »): snapRotate
 *                (a clamped turn that locks within its tolerance), dropSnap (the nearest slot in reach: fits / springs
 *                back / missed), glide (an ease-out into place)
 *   graph.js     graph (axes — ORTHONORMAL: one `unit` for both axes, one `step`; it throws on two scales; choose the
 *                numbers so the frame is near-square; `waiver` for Ligne Express only, owed), nowPoint (ring +
 *                coordinates + two guides), stepMark (« + 1 », « ? » until found), ghost, lineToAxis, originMark —
 *                SVG strings, PURE (A9, A10, A19)
 *   ride.js      LANES, BOOSTS, createRoad (lanes, speed, → / ←), createFx (bursts, shake, iris), rideScene(K, to,
 *                then) — the ride between two stages, PURE PLAY (no question: owner, 2026-12-08) —, stageStart(o,
 *                target, then) — the arrival sign and the iris (A14, A20)
 *   rideCss.js   rideCss(P) / injectRideCss(P): the ride's and the parcel run's styles, for any prefix
 *   tracks.js    the rides' formations (row, hop, zig, gate, ramp, wave…), trackOf(script, len, stops, rand)
 *   city2d.js    cityHtml(P), riderHtml(P), hourAt(i, n), createCity({ P, root, frame, FW, look, landmarkOf }) → the
 *                evening city behind the ride and the run, Zéro's cargo bike (paintBike(cargo)), the hour (`eve`)
 *   rideArt.js   the ride's drawings (skyline, pavement, Zéro on his bike, from behind, BIKE_COLORS, HELMETS) and
 *                `graph` with Ligne Express's prefix; city.js the evening (EVENING, street, ROAD_ART, CAR_TINTS,
 *                landmark, firework); city.css their styles (`lx-` classes) — Ligne Express's, every world's default
 *   testRun.js   createParcelRun(env, o): the check-up / last round as PLAY — Ligne Express's parcels on balloons
 *                he jumps to catch, ← → and jump, a wrong one drops away, no clock, no speed control, foes that
 *                grade nothing (runFoes), only the first try scored; stretchPlan / createAnswerBook PURE (A14)
 *   world2d.js   mountWorld2d(host, lesson, opts, spec): the journey of a world scaffolded by `npm run world2d:new`
 *                — title, opening question, stage start, check-up (parcel run), rides (pure play), the world's
 *                places, the last round in three parts, the end card; storyErrors(story) PURE
 *   kit2d.css    the neutral `k2-` styles (a world dresses them in its own material)
 */
export * from './audio';
export * from './console';
export * from './copy';
export * from './dom';
export * from './fiche';
export * from './frame';
export * as graph from './graph';
export * as snap from './snap';
export * as learning from './learning';
export * as ride from './ride';
export * as tracks from './tracks';
export * as city from './city2d';
export * from './map';
export * from './num';
export * from './place';
export * from './testRun';
export * from './voice';
export * from './world2d';
