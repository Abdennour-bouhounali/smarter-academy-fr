/**
 * ZÉRO SPEAKS OUTSIDE THE LESSONS (founder, 2026-12-10; docs/architecture/SOUND.md « Speech outside lessons »): a
 * sentence ASSEMBLED from whole recorded parts (`public/sounds/hub/voice`, made by `scripts/voice/hub-voice.mjs` with
 * Chirp 3 HD « Puck »). Every part is a text the screen shows; the student's name is never one.
 * Only « Aujourd'hui » speaks by default (`place: 'today'`); every other place waits for its own key.
 * On the days the home opens on the plan's board he says « Salut ! » and nothing more (founder, 2026-12-15: « just the
 * salut … no name »).
 */
import { hasGesture, holdMusic, prepareVoice, say, soundFile, soundUrl, stopVoice, whenGesture } from './service';

const DIR = 'hub/voice';
let manifest = null;
/** The clips that exist (a lesson made available after the last generation has no title clip: it is skipped). */
const clips = () =>
  (manifest ??= fetch(soundFile(`${DIR}/manifest.json`))
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((m) => new Set(Object.keys(m ?? {}))));

/**
 * The parts of « Aujourd'hui »'s sentence, as ids — PURE: « Salut ! Ta leçon en cours : <titre>. On reprend où on en
 * était ? », or « … Ta prochaine leçon : <titre>. Une leçon t'attend. Tu viens ? », or « Salut ! Les leçons de ta classe
 * arrivent bientôt. »
 */
export function todayParts({ lessonId = null, started = false, board = false } = {}) {
  if (board) return ['hello'];
  if (!lessonId) return ['hello', 'zeroNone'];
  return ['hello', started ? 'current' : 'next', `l-${lessonId}`, started ? 'zeroBack' : 'zeroNew'];
}

/** Runs `fn` once the opening film has left the screen (scripts/brand/boot-screen.js); returns a cancel. */
function afterOpening(fn) {
  const booting = () => typeof document !== 'undefined' && document.documentElement.classList.contains('sa-booting');
  if (!booting()) {
    fn();
    return () => {};
  }
  const timer = setInterval(() => {
    if (booting()) return;
    clearInterval(timer);
    fn();
  }, 150);
  return () => clearInterval(timer);
}

const said = new Set();
/**
 * Says « Aujourd'hui »'s sentence once per visit of the app for the same facts, at once if he has already touched the
 * page, else at his first gesture — never under the opening film. A play the browser refused was not said: it waits for
 * his next gesture. Returns a cancel (the page leaves: the sentence stops — his gesture cut it).
 */
export function sayToday(facts) {
  const parts = todayParts(facts);
  const key = parts.join('|');
  if (said.has(key)) return () => {};
  let live = true;
  let cancel = () => {};
  const sentence = clips().then((have) => {
    // no title clip: the poster's tag is not said either (« Ta leçon en cours : » would hang)
    const title = parts.find((id) => id.startsWith('l-'));
    const kept = title && !have.has(title) ? parts.filter((id) => id !== 'current' && id !== 'next') : parts;
    return kept.filter((id) => have.has(id)).map((id) => soundUrl(`${DIR}/${id}`));
  });
  // downloaded while the opening film plays and he has not touched the page yet, all its clips together
  const musicMayLoad = holdMusic();
  sentence.then((urls) => (live ? prepareVoice(urls, { place: 'today' }) : null)).then(musicMayLoad);
  const speak = async () => {
    const urls = await sentence;
    if (!live || said.has(key)) return;
    said.add(key);
    const played = await say(urls, { place: 'today' });
    if (played || !urls.length) return;
    said.delete(key);
    if (live && !hasGesture()) cancel = whenGesture(speak);
  };
  // a short wait: the page's facts (his progress) settle before Zéro speaks, so a sentence is never cut by a newer one
  const timer = setTimeout(() => {
    cancel = afterOpening(() => {
      cancel = whenGesture(speak);
    });
  }, 700);
  return () => {
    live = false;
    musicMayLoad();
    clearTimeout(timer);
    cancel();
    stopVoice();
  };
}
