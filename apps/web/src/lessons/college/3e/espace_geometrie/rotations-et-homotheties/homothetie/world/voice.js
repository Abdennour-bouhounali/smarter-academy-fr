/**
 * The VOICE of `homothetie` (« Ombres et lumière »): what Zéro SAYS (`say`, the maths written as it is read aloud) and
 * what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening question,
 * the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built on his
 * own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a question,
 * its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/shadow-light/voice/homothetie [--count]
 * The geometry is read the way a teacher says it (design « The voice »): « $[OM)$ » « la demi-droite O M », « $(OM)$ »
 * « la droite O M », « $OM'$ » « O M prime », « $M \in [OM)$ » « M appartient à … ». The readings live HERE
 * (kit2d/spokenMath.js is shared and not this lesson's to change).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** The units, singular and plural, read in words. */
const UNIT = {
  cm: ['centimètre', 'centimètres'],
  mm: ['millimètre', 'millimètres'],
  m: ['mètre', 'mètres'],
};
/** A number then a unit: « 1,5 m », « 98 cm » (singular under 2) — never a letter that begins a word (« m’a »). */
const NUM_UNIT = /(\d+(?:,\d+)?)\s*(cm|mm|m)(?![\p{L}\d’'])/gu;
const plural = (v) => Number(v.replace(/\s/g, '').replace(',', '.')) >= 2;

/** The points of a formula read as letters: « OA' » « O A prime », « [OM) » « la demi-droite O M ». PURE. */
const geometry = (f) =>
  f
    .replace(/\[\s*([A-Z]'?)\s*([A-Z]'?)\s*\)/g, ' §dd $1$2 ')
    .replace(/\[\s*([A-Z]'?)\s*([A-Z]'?)\s*\]/g, ' §sg $1$2 ')
    .replace(/\(\s*([A-Z]'?)\s*([A-Z]'?)\s*\)/g, ' §dr $1$2 ')
    .replace(/\\parallel/g, ' §pa ')
    .replace(/\\in\b/g, ' §in ')
    .replace(/([A-Z])'/g, ' $1 prime ')
    .replace(/([A-Z])(?=[A-Z])/g, '$1 ');

/** The words a formula's geometry stands for (kept as tokens while its signs are read). */
const WORDS = { dd: 'la demi-droite', sg: 'le segment', dr: 'la droite', pa: 'parallèle à', in: 'appartient à' };

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(geometry(lettersSpoken(f)))
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1, divisé par $2 ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/</g, ' est inférieur à ')
      .replace(/>/g, ' est supérieur à ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/§(dd|sg|dr|pa|in)/g, (m, k) => WORDS[k])
      .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
      .replace(NUM_UNIT, (m, v, u) => `${v} ${UNIT[u][plural(v) ? 1 : 0]}`)
      .replace(/\b(UNE|AVANT|UN)\b/g, (m) => m.toLowerCase())
      .replace(/−/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/≈/g, ' est environ égal à ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓⤒↻]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      // « la demi-droite $[OM)$ »: the formula already says « la demi-droite »
      .replace(/(demi-droite|droite|segment)\s+(?:la demi-droite|la droite|le segment)\s/g, '$1 ')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\bM\. (?=[A-Z])/g, 'Monsieur ')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      // « les droites $(AA')$ et $(BB')$ »: « les droites A A prime et B B prime »
      .replace(/\bdroites la droite (.+?) et la droite /g, 'droites $1 et ')
      // a point M closing a sentence is read « Monsieur » by the voice: « le point M »
      .replace(/\bpar M\./g, 'par le point M.')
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
const SHORT = { table: 'ta', labo: 'la', spectacle: 'sp' };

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'homothetie', lines };
}
