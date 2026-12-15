/**
 * The VOICE of `boucles-et-conditions` (« Le club de tennis »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/tennis-club/voice/boucles-et-conditions [--count]
 * A condition is read in words: « > » « plus grand que », « < » « plus petit que », « ≤ » « inférieur ou égal à », « = »
 * « égal à »; « −2,8 » « moins 2,8 »; « $\dfrac{2}{5}$ » « 2 sur 5 »; « km/h » « kilomètres heure »; « M. » « Monsieur »;
 * a unit word is never matched inside another word (`(?!\p{L})`, flag `u`).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });
const plural = (v) => Number(String(v).replace(/\s/g, '').replace(',', '.')) >= 2;

/** A sentence of the screen as it is SPOKEN: the formulas and the conditions read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(lettersSpoken(f))
      .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{\s*([^}]*?)\s*\}/g, ' $1 ')
      .replace(/\{,\}/g, ',')
      .replace(/\\ldots/g, ' et ainsi de suite ')
      .replace(/\\to/g, ', puis ')
      .replace(/\\cdot/g, ', ')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\leq?\b/g, ' inférieur ou égal à ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/>/g, ' plus grand que ')
      .replace(/</g, ' plus petit que ')
      .replace(/=/g, ' est égal à ')
      .replace(/\+/g, ' plus ')
      .replace(/(^|[\s(])-/g, '$1moins ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
    .join('')
    .replace(/[  ]/g, ' ')
    .replace(
      /« ([=<>≤]) »/g,
      (m, op) => ({ '=': 'égal', '<': 'plus petit que', '>': 'plus grand que', '≤': 'inférieur ou égal' })[op],
    )
    .replace(/(\d+(?:,\d+)?)\s*km\/h/g, '$1 kilomètres heure')
    .replace(/(\d+(?:,\d+)?)\s*m(?!\p{L}|²)/gu, (m, v) => `${v} ${plural(v) ? 'mètres' : 'mètre'}`)
    .replace(/\bM\. (?=\p{Lu})/gu, 'Monsieur ')
    .replace(/n° /g, 'numéro ')
    .replace(/\b(AVANT|APRÈS|TANT QUE|UNE)(?!\p{L})/gu, (m) => m.toLowerCase())
    .replace(/ = /g, ' égal à ')
    .replace(/ ≤ /g, ' inférieur ou égal à ')
    .replace(/ > /g, ' plus grand que ')
    .replace(/ < /g, ' plus petit que ')
    .replace(/−/g, ' moins ')
    .replace(/×/g, ' fois ')
    .replace(/÷/g, ' divisé par ')
    .replace(/≈/g, ' environ ')
    .replace(/☐/g, ' ')
    .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓↻↺⏮⏭]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»[\]]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .replace(/:\s*,/g, ':')
    .replace(/;/g, ',')
    .trim()
    .replace(/,$/, '');
}
/** Lines of a page read one after the other, each closed by its stop. PURE. */
export const spokenLines = (list) =>
  list
    .map(spoken)
    .map((l, i) => (i < list.length - 1 && !/[.!?:…]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word, a button. */
const SHOWN = /(Q0?|How|Small|Btn|Field|Go)$|^goal/;

export function voiceOf(X) {
  const lines = {
    ...feedbackLines(X, spoken),
    hello: said(X.hello),
    // the question alone: its answers are buttons, never read (owner, 2026-12-09)
    hook: line(spoken(X.hook.ask), X.hook.ask),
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
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'boucles-et-conditions',
    lines,
  };
}
