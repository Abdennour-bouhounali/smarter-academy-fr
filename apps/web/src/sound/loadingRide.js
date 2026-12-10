/**
 * THE RIDE OF A LOADING LESSON (founder, 2026-12-10: « add a separate sound effect when loading the lesson, the vélo is
 * moving with the robot, the music goes to the background and returns after the load »; SOUND.md §4bis).
 *
 * From the hub's launch card to the world's first screen Zéro pedals his cargo bike: the bike's bell rings once, his
 * wheel's freewheel turns under him (a recorded bicycle wheel, looped low), the music steps back (`lowerMusic`).
 * When the world is there a last whoosh says « C'est parti ! », the road stops and the music comes back.
 *
 * A lesson crosses several boundaries that each mount the loading screen, one after the other: the ride is COUNTED, and
 * a release waits a moment before stopping (`GAP_MS`) — a screen handing over to the next never rings the bell twice.
 * Real recordings only (ligne-express/bell, ligne-express/freewheel, ligne-express/whoosh — their SOURCES.md). Silent with the effects
 * switched off, before his first gesture, and without a browser; the music is lowered all the same.
 */
import { audioContext, bufferOf, fxBus, lowerMusic, playSound, preload, soundPrefs } from './service';

export const RIDE = { bell: 'ligne-express/bell', road: 'ligne-express/freewheel', go: 'ligne-express/whoosh' };
export const GAP_MS = 450;
const ROAD_GAIN = 0.22;
/** The mp3's own padding at each end is left out of the loop, so the wheel turns without a click. */
const LOOP_EDGE = 0.03;

let riders = 0;
let stopTimer = null;
let road = null; // { src, gain }

function rollRoad() {
  if (road || !soundPrefs().fx) return;
  const a = audioContext();
  const buf = bufferOf(RIDE.road);
  const out = fxBus();
  if (!a || !buf || !out) return;
  try {
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = LOOP_EDGE;
    src.loopEnd = Math.max(LOOP_EDGE * 2, buf.duration - LOOP_EDGE);
    // a little slower than recorded: a cargo bike, loaded
    src.playbackRate.value = 0.9;
    const tone = a.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 5000;
    const gain = a.createGain();
    gain.gain.setValueAtTime(0, a.currentTime);
    gain.gain.linearRampToValueAtTime(ROAD_GAIN, a.currentTime + 0.6);
    src.connect(tone).connect(gain).connect(out);
    src.start(0, LOOP_EDGE);
    road = { src, gain, a };
  } catch {
    road = null;
  }
}

function stopRoad() {
  if (!road) return;
  const { src, gain, a } = road;
  road = null;
  try {
    gain.gain.cancelScheduledValues(a.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, a.currentTime);
    gain.gain.linearRampToValueAtTime(0, a.currentTime + 0.35);
    src.stop(a.currentTime + 0.4);
  } catch {
    /* already stopped */
  }
}

function end() {
  stopTimer = null;
  if (riders > 0) return;
  playSound(RIDE.go, { gain: 0.4 });
  stopRoad();
  lowerMusic(false);
}

/** Zéro starts (or goes on) riding; returns what ends this rider's part of the ride. */
export function startRide() {
  riders += 1;
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  } else if (riders === 1) {
    preload([RIDE.bell, RIDE.road, RIDE.go]);
    lowerMusic(true);
    playSound(RIDE.bell, { gain: 0.38 });
  }
  rollRoad();
  // the road's recording may still be on its way: it joins as soon as it is decoded
  const retry = road ? null : setInterval(() => (road || riders === 0 ? clearInterval(retry) : rollRoad()), 200);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (retry) clearInterval(retry);
    riders -= 1;
    if (riders === 0) stopTimer = setTimeout(end, GAP_MS);
  };
}
