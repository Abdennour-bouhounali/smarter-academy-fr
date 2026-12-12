/**
 * The VOICE of `se-reperer-sur-une-sphere` (« Le globe des correspondants »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/pen-pal-globe/voice/se-reperer-sur-une-sphere [--count]
 * A coordinate is read in words: « 21° S » « 21 degrés sud », « 55° E » « 55 degrés est », « O » « ouest »; « 0° »
 * « 0 degré ». The readings live HERE (kit2d/spokenMath.js is shared and not this lesson's to change).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

const SIDE = { N: 'nord', S: 'sud', E: 'est', O: 'ouest' };
const degrees = (v) => (Math.abs(Number(v.replace(',', '.'))) >= 2 ? 'degrés' : 'degré');
/** « 21° S », « 166° E », « 90° N », « 0° » in words; a lone letter after « ° » only (never inside a word). PURE. */
export const coordSpoken = (t) =>
  t
    .replace(/(\d+(?:,\d+)?)\s*°\s*([NSEO])(?!\p{L})/gu, (m, v, s) => `${v} ${degrees(v)} ${SIDE[s]}`)
    .replace(/(\d+(?:,\d+)?)\s*°/g, (m, v) => `${v} ${degrees(v)}`)
    .replace(
      /(\d+(?:,\d+)?)\s*cm(?!\p{L})/gu,
      (m, v) => `${v} ${Math.abs(Number(v.replace(',', '.'))) >= 2 ? 'centimètres' : 'centimètre'}`,
    );

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the coordinates in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    // a pair of coordinates « (21° S ; 55° E) » is said as two readings, never as a bracket
    bracketsSpoken(lettersSpoken(f.replace(/\(([^()]*;[^()]*)\)/g, ' $1 ')))
      .replace(/\^\\circ/g, '°')
      .replace(/\\text\{\s*([^}]*?)\s*\}/g, ' $1 ')
      .replace(/\\cap/g, ' croisé avec ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d)\s*°\s+([NSEO])(?!\p{L})/gu, '$1° $2')
      .replace(/=/g, ' est égal à ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    coordSpoken(
      text
        .split(/(\$[^$]*\$)/)
        .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
        .join(''),
    )
      // a side's letter said alone is its word: « N ou S » « nord ou sud », « l’autre O » « l’autre ouest », « (N) » unsaid
      .replace(/ \(([NSEO])\)/g, '')
      .replace(/(?<![\p{L}’'])([NSEO]) (ou|et) ([NSEO])(?![\p{L}’'])/gu, (m, a, w, b) => `${SIDE[a]} ${w} ${SIDE[b]}`)
      .replace(/(?<![\p{L}’'])(est|l’autre) ([EO])(?![\p{L}’'])/gu, (m, w, l) => `${w} ${SIDE[l]}`)
      .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
      .replace(/\b(AVANT|UN|UNE)\b/g, (m) => m.toLowerCase())
      .replace(/\bMme(?!\p{L})/gu, 'Madame')
      // the voice says the Tahitian town as it is said there (it read « Papis »)
      .replace(/\bPapeete(?!\p{L})/gu, 'Papéété')
      .replace(/\bM\. (?=\p{Lu})/gu, 'Monsieur ')
      .replace(/−/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓↻]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»()]/g, '')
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

/** The places' short names in the line ids. */
const SHORT = { fil: 'fi', laiton: 'la', expo: 'ex' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word, a button. */
const SHOWN = /(Q0?|How|Small|Btn|Field|Go)$|^goal/;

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
    dir: 'se-reperer-sur-une-sphere',
    lines,
  };
}
