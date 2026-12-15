/**
 * The VOICE of `decomposer-en-facteurs-premiers` (« La récolte du rucher »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a button, the rule plate: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/honey-harvest/voice/decomposer-en-facteurs-premiers [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the powers said, no emoji. PURE. */
export function spoken(text) {
  // the brackets first, read as a teacher says them (kit2d/spokenMath.js; founder, 2026-12-11); then this lesson's own:
  // a power is « au carré », « au cube », « puissance 4 »; the first « = » of a formula is « est égal à », the next ones
  // « , soit » (never two verbs in a row)
  const math = (f) =>
    bracketsSpoken(lettersSpoken(f))
      .replace(/\{,\}/g, ',')
      .replace(/(\d)\\,(\d)/g, '$1 $2')
      .replace(/\^\{?2\}?/g, ' au carré ')
      .replace(/\^\{?3\}?/g, ' au cube ')
      .replace(/\^\{?(\d+)\}?/g, ' puissance $1 ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/>/g, ' est supérieur à ')
      .replace(/</g, ' est inférieur à ')
      .replace(/=/, ' est égal à ')
      .replace(/=/g, ', soit ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
    .join('')
    .replace(/\bMme\b/g, 'Madame')
    .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
    .replace(/(\d)[\s  ]+(\d{3})\b/g, '$1$2')
    .replace(/−/g, ' moins ')
    .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
    .replace(/\s;\s/g, ', ')
    .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .trim()
    .replace(/,$/, '');
}
/** Lines of a page read one after the other, each closed by its stop: « …× 5 » then « 360 = … » is never « 5360 ». PURE. */
export const spokenLines = (list) =>
  list
    .map(spoken)
    .map((l, i) => (i < list.length - 1 && !/[.!?:…]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { atelier: 'at', etiquettes: 'et', etal: 'ea', bureau: 'bu' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, the rule plate. */
const SHOWN = /(Q0?|How|Small|Btn)$|^goal|^rule$/;

export function voiceOf(X) {
  const lines = {
    ...feedbackLines(X, spoken),
    hello: said(X.hello),
    // the question alone: its answers are buttons, never read (owner, 2026-12-09)
    hook: line(spoken(X.hook.say ?? X.hook.ask), X.hook.ask),
    'hook-after': said(X.hook.after),
    'check-intro': said(X.check.intro),
    'rush-copy': said(X.hook.closeSay),
  };
  X.check.questions.forEach((q, i) => {
    lines[`check-q${i + 1}`] = line(spoken(q.q));
  });
  X.rush.questions.forEach((q, i) => {
    lines[`rush-q${i + 1}`] = line(spoken(q.q));
  });
  for (const [key, w] of Object.entries(X.windows)) {
    lines[`win-${key}-idea`] = line(spoken(w.idea));
    lines[`win-${key}-method`] = line(spokenLines(w.method));
    lines[`win-${key}-trap`] = line(spoken(`Le piège. ${w.trap}`));
    lines[`win-${key}-exam`] = line(spokenLines(w.exam.answer));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'decomposer-en-facteurs-premiers',
    lines,
  };
}
