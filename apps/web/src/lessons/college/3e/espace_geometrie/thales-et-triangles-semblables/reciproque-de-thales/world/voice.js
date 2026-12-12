/**
 * The VOICE of `reciproque-de-thales` (« La course de caisses à savon »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/soapbox-race/voice/reciproque-de-thales [--count]
 * The readings (DESIGN_2D_RECIPROQUE_DE_THALES.md « The voice »): $\dfrac{OM}{OB}$ « O M sur O B », $(MN) \parallel (BC)$
 * « la droite M N est parallèle à la droite B C », $\neq$ « n’est pas égal à », ≈ « environ », $[MB]$ « le segment
 * M B ». A unit after a number is a word (« 60 cm » « 60 centimètres »); a unit word is never followed by `\b` (a
 * letter of « mètres » is not a word boundary in every engine): `(?!\p{L})` with the `u` flag.
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A formula (without its `$`) read aloud. PURE. */
function mathSpoken(f) {
  return (
    f
      // the lines and segments named by two capitals: read BEFORE the brackets are read as products
      .replace(
        /\(([A-Z])([A-Z])\)\s*\\parallel\s*\(([A-Z])([A-Z])\)/g,
        ' la droite $1 $2 est parallèle à la droite $3 $4 ',
      )
      .replace(/\(([A-Z])([A-Z])\)/g, ' la droite $1 $2 ')
      .replace(/\[([A-Z])([A-Z])\]/g, ' le segment $1 $2 ')
      // the decimal comma first: a fraction of decimals (25{,}5 over 30) is read only once its braces are gone
      .replace(/\{,\}/g, ',')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{\s*([^}]*?)\s*\}/g, ' $1 ')
      .replace(/\\parallel/g, ' est parallèle à ')
      .replace(/\\neq/g, ' n’est pas égal à ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/<|\\lt/g, ' est plus petit que ')
      .replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')
      // two capitals side by side are two letters: OM « O M »
      .replace(/(?<![\p{L}])([A-Z])([A-Z])(?![\p{L}])/gu, '$1 $2')
      .replace(/=/g, ' est égal à ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
  );
}
const UNITS = { cm: ['centimètre', 'centimètres'], m: ['mètre', 'mètres'] };

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? bracketsSpoken(mathSpoken(part.slice(1, -1))) : numbered(part)))
    .join('')
    .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d+(?:,\d+)?)\s*(cm|m)(?!\p{L})/gu, (m, v, u) => {
      const n = Number(v.replace(',', '.'));
      return `${v} ${UNITS[u][n >= 2 ? 1 : 0]}`;
    })
    .replace(/\bM\. (?=\p{Lu})/gu, 'Monsieur ')
    .replace(/\bMme (?=\p{Lu})/gu, 'Madame ')
    .replace(/\b(AVANT|SAIT|PART|ET|UN|UNE)\b/g, (m) => m.toLowerCase())
    .replace(/−/g, ' moins ')
    .replace(/×/g, ' fois ')
    .replace(/÷/g, ' divisé par ')
    .replace(/≈/g, ' environ ')
    .replace(/[←→✓✗▸▶]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/…/g, '.')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/;/g, ',')
    .trim()
    .replace(/,$/, '');
}
/** Lines of a page read one after the other, each closed by its stop. PURE. */
export const spokenLines = (list) =>
  list
    .map(spoken)
    .map((l, i) => (i < list.length - 1 && !/[.!?:]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { garage: 'ga', controle: 'co', depart: 'de' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word, a button. */
const SHOWN = /(Q0?|How|Small|Btn|Field|Go)$|^goal|^estimate$/;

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
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'reciproque-de-thales',
    lines,
  };
}
