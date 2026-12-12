/**
 * The VOICE of `programmer-des-blocs-personnalises` (« Le robot traceur »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/marking-robot/voice/programmer-des-blocs-personnalises [--count]
 * A block is read by its words (« avancer de 3,5 »), a call « carré (1,5) » as « carré de 1,5 », « 90° » as « 90 degrés »,
 * « m » after a number as « mètres » (singular under 2), « Mme » « Madame », « 19–24 » « 19 à 24 »; a unit word is
 * never matched inside another word (`(?!\p{L})`, flag `u`).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });
const plural = (v) => Number(String(v).replace(/\s/g, '').replace(',', '.')) >= 2;

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(lettersSpoken(f))
      .replace(/\\text\{\s*([^}]*?)\s*\}/g, ' $1 ')
      .replace(/\^\\circ/g, '°')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, ' est égal à ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      // a call « carré (1,5) » is « carré de 1,5 »; « (côté) » after a name stays a word
      .replace(/(\p{L}+) \((\d+(?:,\d+)?(?: ; \d+(?:,\d+)?)*)\)/gu, (m, n, a) => `${n} de ${a.replace(/ ; /g, ' et ')}`)
      .replace(/(\p{L}+) \(☐\)/gu, '$1')
      .replace(/(\d)\s*–\s*(\d)/g, '$1 à $2')
      .replace(/(\d+(?:,\d+)?)\s*°/g, (m, v) => `${v} ${plural(v) ? 'degrés' : 'degré'}`)
      .replace(/(\d+(?:,\d+)?)\s*m²(?!\p{L})/gu, (m, v) => `${v} ${plural(v) ? 'mètres carrés' : 'mètre carré'}`)
      .replace(/\bm²(?!\p{L})/gu, 'mètres carrés')
      .replace(/(\d+(?:,\d+)?)\s*cm(?!\p{L})/gu, (m, v) => `${v} ${plural(v) ? 'centimètres' : 'centimètre'}`)
      .replace(/(\d+(?:,\d+)?)\s*m(?!\p{L}|²)/gu, (m, v) => `${v} ${plural(v) ? 'mètres' : 'mètre'}`)
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\bM\. (?=\p{Lu})/gu, 'Monsieur ')
      .replace(/n° /g, 'numéro ')
      .replace(/\b(UNE|AVANT|UN|ET)\b/g, (m) => m.toLowerCase())
      .replace(/−/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/≈/g, ' est environ égal à ')
      .replace(/☐/g, ' ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓↻↺]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»[\]]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/;/g, ',')
      .trim()
      .replace(/,$/, '')
  );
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
    dir: 'programmer-des-blocs-personnalises',
    lines,
  };
}
