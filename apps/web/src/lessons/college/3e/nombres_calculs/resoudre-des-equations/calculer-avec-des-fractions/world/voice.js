/**
 * The VOICE of `calculer-avec-des-fractions` (« Une journée sur l’île »): what Zéro SAYS (`say`, the maths written as it
 * is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a button, a field's label: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/island-day/voice/calculer-avec-des-fractions [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 *
 * A FRACTION IS READ AS A FRENCH PUPIL SAYS IT (design, « The voice »): « cinq sixièmes », « moins sept quarts », « un
 * demi », « trois vingtièmes »; past the denominator 20 « 42 sur 56 ». The design wanted this reader in
 * `kit2d/spokenMath.js` (`fractionsSpoken`); kit2d belongs to another job, so it lives here (`fractionsSpoken` below),
 * with its test in `story.test.js`.
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

const ORDINAL = {
  3: 'tiers',
  4: 'quart',
  5: 'cinquième',
  6: 'sixième',
  7: 'septième',
  8: 'huitième',
  9: 'neuvième',
  10: 'dixième',
  11: 'onzième',
  12: 'douzième',
  13: 'treizième',
  14: 'quatorzième',
  15: 'quinzième',
  16: 'seizième',
  17: 'dix-septième',
  18: 'dix-huitième',
  19: 'dix-neuvième',
  20: 'vingtième',
};
/** « n/d » said as a pupil says it: « un demi », « trois quarts », « onze douzièmes »; past 20 « n sur d ». PURE. */
export function fractionSaid(n, d) {
  if (d === 1) return String(n);
  if (d === 2) return n === 1 ? 'un demi' : `${n} demis`;
  if (d > 20 || !ORDINAL[d]) return `${n} sur ${d}`;
  const word = ORDINAL[d];
  if (n === 1) return `un ${word}`;
  return `${n} ${word === 'tiers' ? 'tiers' : `${word}s`}`;
}
/** Every `\frac`, `\tfrac`, `\dfrac` of a formula (and a slash « 3/4 » of a sentence) said as a pupil says it. PURE. */
export const fractionsSpoken = (f) =>
  f
    .replace(/\\[dt]?frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/g, (m, n, d) => ` ${fractionSaid(Number(n), Number(d))} `)
    .replace(/\\[dt]?frac\s*(\d)(\d)/g, (m, n, d) => ` ${fractionSaid(Number(n), Number(d))} `)
    .replace(/\b(\d+)\s*\/\s*(\d+)\b/g, (m, n, d) => fractionSaid(Number(n), Number(d)));

/** A sentence of the screen as it is SPOKEN: the fractions and brackets read aloud, no sign, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(fractionsSpoken(f.replace(/\\left|\\right/g, '')))
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\ldots/g, ', ..., ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/>/g, ' est supérieur à ')
      .replace(/</g, ' est inférieur à ')
      .replace(/=/g, ' est égal à ')
      .replace(/\+/g, ' plus ')
      .replace(/[-−]/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bM\.\s/g, 'Monsieur ')
      .replace(/\bMme\s/g, 'Madame ')
      .replace(/\b(AVANT|DE BAGUETTE|DU|DE|TOUT|NOMBRE|SOUS|CE QUI RESTE|CE QUI RESTAIT)\b/g, (m) => m.toLowerCase())
      // a unit after a fraction said in words: « moins un tiers de mètre », never « un tiers m »
      .replace(/(tiers|quarts?|demis?|ièmes?)\s+m²/g, '$1 de mètre carré')
      .replace(/(tiers|quarts?|demis?|ièmes?)\s+m(?![a-zà-ÿ²])/g, '$1 de mètre')
      .replace(/(tiers|quarts?|demis?|ièmes?)\s+h(?![a-zà-ÿ])/g, '$1 d’heure')
      .replace(/(tiers|quarts?|demis?|ièmes?)\s+kg\b/g, '$1 de kilo')
      .replace(/\bun demi (de|d’) ?(mètre|heure|kilo)/g, 'un demi-$2')
      .replace(/\bun demi-heure/g, 'une demi-heure')
      // « les … de » is said « les quelque chose de » (read « les de », it was heard « les deux »)
      .replace(/([Ll])es\s+…\s*de\b/g, '$1es quelque chose de')
      .replace(/(\d)\s+m²/g, '$1 mètres carrés')
      .replace(/(\d)\s+m(?![a-zà-ÿ²])/g, '$1 mètres')
      .replace(/(\d+)\s+h\s+(\d+)\s+min/g, '$1 heures $2')
      .replace(/(\d+)\s+h\s+(\d+)\b/g, '$1 heures $2')
      .replace(/(\d+)\s+h(?![a-zà-ÿ])/g, '$1 heures')
      .replace(/−/g, ' moins ')
      .replace(/÷/g, ' divisé par ')
      .replace(/×/g, ' fois ')
      .replace(/(\d)\s*:\s*(?=\d)/g, '$1. ')
      .replace(/\s;\s/g, ', ')
      .replace(/…/g, '')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶⇕]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .trim()
      .replace(/,$/, '')
  );
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { planche: 'pl', pont: 'po', chaussee: 'ch' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, a label. */
const SHOWN = /(Q0?|How|Small|Btn|Label)$|^goal/;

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
  for (const [id, text] of Object.entries(X.typing ?? {})) lines[`typing-${id}`] = said(text);
  X.check.questions.forEach((q, i) => {
    lines[`check-q${i + 1}`] = line(spoken(q.q), q.q);
  });
  X.rush.questions.forEach((q, i) => {
    lines[`rush-q${i + 1}`] = line(spoken(q.q), q.q);
  });
  for (const [key, w] of Object.entries(X.windows)) {
    lines[`win-${key}-idea`] = line(spoken(w.idea), w.idea);
    lines[`win-${key}-method`] = line(spoken(w.method.join(' ')), w.method.join(' '));
    lines[`win-${key}-trap`] = line(spoken(`Le piège. ${w.trap}`), w.trap);
    lines[`win-${key}-exam`] = line(
      w.exam.answer.map((a) => spoken(a).replace(/([^.!?])$/, '$1.')).join(' '),
      w.exam.answer.join(' '),
    );
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'calculer-avec-des-fractions',
    lines,
  };
}
