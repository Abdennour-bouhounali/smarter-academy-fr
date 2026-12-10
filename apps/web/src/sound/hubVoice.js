/**
 * ZÉRO SPEAKS OUTSIDE THE LESSONS (founder, 2026-12-10; docs/architecture/SOUND.md « Speech outside lessons »): a
 * sentence ASSEMBLED from whole recorded parts (`public/sounds/hub/voice`, made by `scripts/voice/hub-voice.mjs` with
 * Chirp 3 HD « Puck »). Every part is a text the screen shows; the student's name is never one.
 * Only « Aujourd'hui » speaks by default (`place: 'today'`); every other place waits for its own key.
 */
import { say, soundUrl, stopVoice, whenGesture } from './service';

const DIR = 'hub/voice';
let manifest = null;
/** The clips that exist (a lesson made available after the last generation has no title clip: it is skipped). */
const clips = () =>
  (manifest ??= fetch(soundUrl(`${DIR}/manifest`).replace(/\.mp3$/, '.json'))
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((m) => new Set(Object.keys(m ?? {}))));

/**
 * The parts of « Aujourd'hui »'s sentence, as ids — PURE: « Salut ! Ta leçon en cours : <titre>. On reprend où on en
 * était ? », or « … Ta prochaine leçon : <titre>. Une leçon t'attend. Tu viens ? », or « Salut ! Les leçons de ta classe
 * arrivent bientôt. »
 */
export function todayParts({ lessonId = null, started = false } = {}) {
  if (!lessonId) return ['hello', 'zeroNone'];
  return ['hello', started ? 'current' : 'next', `l-${lessonId}`, started ? 'zeroBack' : 'zeroNew'];
}

const said = new Set();
/**
 * Says « Aujourd'hui »'s sentence once per visit of the app for the same facts, at once if he has already touched the
 * page, else at his first gesture. Returns a cancel (the page leaves: the sentence stops — his gesture cut it).
 */
export function sayToday(facts) {
  const parts = todayParts(facts);
  const key = parts.join('|');
  if (said.has(key)) return () => {};
  let live = true;
  let cancel = () => {};
  // a short wait: the page's facts (his progress) settle before Zéro speaks, so a sentence is never cut by a newer one
  const timer = setTimeout(() => {
    cancel = whenGesture(() => {
      clips().then((have) => {
        if (!live || said.has(key)) return;
        said.add(key);
        // no title clip: the poster's tag is not said either (« Ta leçon en cours : » would hang)
        const title = parts.find((id) => id.startsWith('l-'));
        const kept = title && !have.has(title) ? parts.filter((id) => id !== 'current' && id !== 'next') : parts;
        say(
          kept.filter((id) => have.has(id)).map((id) => soundUrl(`${DIR}/${id}`)),
          { place: 'today' },
        );
      });
    });
  }, 700);
  return () => {
    live = false;
    clearTimeout(timer);
    cancel();
    stopVoice();
  };
}
