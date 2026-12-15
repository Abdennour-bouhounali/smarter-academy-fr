/**
 * The VOICE of `demontrer-en-geometrie` (« Le jour du déménagement »): what Zéro SAYS (`say`, the maths written as it
 * is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/moving-day/voice/demontrer-en-geometrie [--count]
 * The readings of this lesson (design « The voice »): « $(CD)$ » « la droite C D », « $\perp$ » « est perpendiculaire
 * à », « $\parallel$ » « est parallèle à », « $[PC]$ » « le segment P C », « $\widehat{ABD}$ » « l'angle A B D »,
 * « $\dfrac{RD}{RF}$ » « R D sur R F », « $90^\circ$ » « 90 degrés », « ⊾ » « un angle droit ». They live HERE
 * (kit2d/spokenMath.js is shared). A unit word is never followed by `\b`: `(?!\p{L})` with the `u` flag.
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** The units, singular and plural, read in words. */
const UNIT = { cm: ['centimètre', 'centimètres'], m: ['mètre', 'mètres'], kg: ['kilo', 'kilos'] };
/** A number then a unit: « 47 cm », « 6,5 m » (singular under 2) — never the letters that begin a word. */
const NUM_UNIT = /(\d+(?:,\d+)?)\s*(cm|kg|m)(?![\p{L}\d’'])/gu;
const plural = (v) => Number(v.replace(/\s/g, '').replace(',', '.')) >= 2;
/** Capital letters read one by one: « RD » → « R D ». */
const spell = (s) => s.replace(/([A-Z])(?=[A-Z])/g, '$1 ');

/** The lesson's own signs, read as words before the signs of the formula. PURE. */
const words = (f) =>
  f
    .replace(/\\widehat\{([A-Z]+)\}/g, (m, a) => ` l’angle ${spell(a)} `)
    .replace(/\\dfrac\{([A-Z]+)\}\{([A-Z]+)\}/g, (m, a, b) => ` ${spell(a)} sur ${spell(b)} `)
    .replace(/\\in\s*\[([A-Z]{2})\]/g, (m, a) => ` appartient au segment ${spell(a)} `)
    .replace(/\(\\Delta\)/g, ' la droite delta ')
    .replace(/\(d_(\d)\)/g, ' la droite d $1 ')
    .replace(/\(([A-Z]{2})\)/g, (m, a) => ` la droite ${spell(a)} `)
    .replace(/\[([A-Z]{2})\]/g, (m, a) => ` le segment ${spell(a)} `)
    .replace(/\\perp/g, ' est perpendiculaire à ')
    .replace(/\\parallel/g, ' est parallèle à ')
    .replace(/\\in/g, ' appartient à ')
    .replace(/(\d+)\^2/g, ' $1 au carré ')
    .replace(/([A-Z]{2})\^2/g, (m, a) => ` ${spell(a)} au carré `)
    .replace(/\^\\circ/g, ' degrés ')
    .replace(/\\leftarrow/g, ', vient de, ')
    .replace(/\\to/g, ', puis, ')
    .replace(/([A-Z])'/g, ' $1 prime ')
    .replace(/([A-Z])(?=[A-Z])/g, '$1 ');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(words(f))
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\text\{([^{}]*)\}/g, ' $1 ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}_]/g, ' ')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/</g, ' est inférieur à ')
      .replace(/>/g, ' est supérieur à ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/\?/g, ' la question ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
    .join('')
    .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
    .replace(NUM_UNIT, (m, v, u) => `${v} ${UNIT[u][plural(v) ? 1 : 0]}`)
    .replace(/(\d+(?:,\d+)?)\s*°/g, (m, v) => `${v} ${plural(v) ? 'degrés' : 'degré'}`)
    .replace(/(degrés?)\s+degrés/g, '$1')
    .replace(/⊾/g, ' un angle droit ')
    .replace(/⊙/g, ' ')
    .replace(/∥/g, ' ')
    .replace(/(^|[\s(])OA(?![\p{L}])/gu, '$1O A')
    .replace(/−/g, ' moins ')
    .replace(/×/g, ' fois ')
    .replace(/÷/g, ' divisé par ')
    .replace(/≈/g, ' est environ égal à ')
    .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓⤒↻↔]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/…/g, '.')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .replace(/:\s*,/g, ':')
    .replace(/;/g, ',')
    .replace(/\.\s*\./g, '.')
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

/** The places' short names in the line ids. */
const SHORT = { magasin: 'ma', rampe: 'ra', combles: 'co' };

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'demontrer-en-geometrie', lines };
}
