/**
 * The VOICE of `grandeurs-composees` (« Les jeunes sapeurs-pompiers »): what Zéro SAYS (`say`, the maths written as it
 * is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/fire-cadets/voice/grandeurs-composees [--count]
 * A compound unit is read with « par » (« m/s » « mètres par seconde », « L²/min » « litres au carré par minute »,
 * « 1/min » « par minute »): the readings live HERE (kit2d/spokenMath.js is shared and not this lesson's to change).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** The units, singular and plural, read in words. */
const UNIT = {
  m: ['mètre', 'mètres'],
  s: ['seconde', 'secondes'],
  min: ['minute', 'minutes'],
  h: ['heure', 'heures'],
  L: ['litre', 'litres'],
  kg: ['kilogramme', 'kilogrammes'],
  km: ['kilomètre', 'kilomètres'],
  cm: ['centimètre', 'centimètres'],
  dm: ['décimètre', 'décimètres'],
};
const POWER = { '²': ' carré', '³': ' cube' };
/** A unit written (« m/s », « L²/min », « 1/min », « cm³ ») in words; `many`: the top is plural. PURE. */
export function unitSpoken(u, many = true) {
  const [top, bot] = u.split('/');
  const word = (part, plural) => {
    const m = part.match(/^(m|s|min|h|L|kg|km|cm|dm)(²|³)?$/);
    if (!m) return part;
    const name = UNIT[m[1]][plural ? 1 : 0];
    if (!m[2]) return name;
    // a length squared or cubed is « mètres carrés »; anything else « litres au carré »
    return ['m', 'cm', 'dm', 'km'].includes(m[1])
      ? `${name}${POWER[m[2]]}${plural ? 's' : ''}`
      : `${name} au${POWER[m[2]]}`;
  };
  if (bot === undefined) return word(top, many);
  const up =
    top === '1'
      ? ''
      : top
          .split('·')
          .map((p) => word(p, many))
          .join(' ');
  return `${up} par ${word(bot, false)}`.trim();
}
const UNITS =
  'L²/min|m²/min|kg²/L|1/min|m/min|m/s|L/min|kg/L|min/L|s/m|L/kg|L·min|kg·L|cm³|cm²|dm³|m²|L²|kg|km|min|cm|dm|m|s|h|L';
/** A number then a unit: « 1,5 m/s », « 2 100 L », « 1 h » (singular under 2). */
const NUM_UNIT = new RegExp(`(\\d+(?:,\\d+)?)\\s*(${UNITS})(?![\\p{L}\\d/²³·’'])`, 'gu');
/** A unit alone, as a word of the sentence (« un L en haut », « L/min ») — never a letter inside a word. */
const UNIT_ALONE = new RegExp(`(?<![\\p{L}\\d’'])(${UNITS})(?![\\p{L}\\d/²³·’'])`, 'gu');
const plural = (v) => Number(v.replace(/\s/g, '').replace(',', '.')) >= 2;

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(lettersSpoken(f))
      // a fraction of units (\dfrac{\text{L}}{\text{min}}) is « litres par minute »
      .replace(/\\d?frac\{\\text\{\s*([^{}]*?)\s*\}\}\{\\text\{\s*([^{}]*?)\s*\}\}/g, ' $1/$2 ')
      .replace(/\\text\{\s*([^}]*?)\s*\}(\^2)?/g, (m, u, sq) => ` ${u}${sq ? '²' : ''} `)
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1, divisé par $2 ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\cdot/g, ' ')
      .replace(/\\rho/g, ' rô ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      // the formula's letters: v, D, V, t, m, d alone are the quantities' letters, read as letters
      .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
      .replace(NUM_UNIT, (m, v, u) => `${v} ${unitSpoken(u, plural(v))}`)
      .replace(UNIT_ALONE, (m, u, at, all) => unitSpoken(u, /\b[Dd]es\s$/.test(all.slice(Math.max(0, at - 4), at))))
      .replace(/\b(UNE|AVANT|UN)\b/g, (m) => m.toLowerCase())
      .replace(/−/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/≈/g, ' est environ égal à ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓↻]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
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
const SHORT = { echelle: 'ec', citerne: 'ci', tableau: 'ta' };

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
    dir: 'grandeurs-composees',
    lines,
  };
}
