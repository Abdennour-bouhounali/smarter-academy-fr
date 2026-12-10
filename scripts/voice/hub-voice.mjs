/**
 * ZÉRO'S VOICE OUTSIDE THE LESSONS (founder, 2026-12-10; docs/architecture/SOUND.md « Speech outside lessons »): the
 * sentences of « Aujourd'hui », ASSEMBLED at play time from whole recorded parts — a greeting, the poster's tag, the
 * lesson's title as the catalogue writes it, Zéro's bubble. Every part is a text the screen shows; the student's NAME is
 * never a part and is never sent to the speech service.
 *
 *   node scripts/voice/generate-voice.mjs --script scripts/voice/hub-voice.mjs --out apps/web/public/sounds/hub/voice --count
 *   node scripts/voice/generate-voice.mjs --script scripts/voice/hub-voice.mjs --out apps/web/public/sounds/hub/voice
 *
 * A lesson made available later needs its title clip: run it again (only new or changed lines are sent).
 * The runtime side is `apps/web/src/sound/hubVoice.js`; its ids are the ones below.
 */
import { courseLevels } from '../../packages/core/curriculum/coursesData.js';
import { getFlatAvailableLessons } from '../../packages/core/progress/getNextLesson.js';

/** The fixed parts: the exact texts of HubHome.jsx (`T`). */
const FIXED = {
  hello: 'Salut !',
  current: 'Ta leçon en cours :',
  next: 'Ta prochaine leçon :',
  zeroBack: 'On reprend où on en était ?',
  zeroNew: 'Une leçon t’attend. Tu viens ?',
  zeroNone: 'Les leçons de ta classe arrivent bientôt.',
};

/** A title as it is READ: a dash becomes a pause, the end a full stop. */
const spoken = (title) => `${title.replace(/\s+[—–-]\s+/g, ', ').replace(/[.!?]?\s*$/, '')}.`;

const lines = Object.fromEntries(Object.entries(FIXED).map(([id, text]) => [id, { say: text, screen: text }]));
for (const { lesson } of getFlatAvailableLessons(courseLevels)) {
  lines[`l-${lesson.id}`] = { say: spoken(lesson.title), screen: lesson.title };
}

export const VOICE = { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'hub', lines };
