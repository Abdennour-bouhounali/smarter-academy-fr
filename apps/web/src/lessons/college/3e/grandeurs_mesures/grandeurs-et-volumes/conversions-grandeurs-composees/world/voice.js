/**
 * The VOICE of `conversions-grandeurs-composees` (« Le service des eaux »): what Zéro SAYS (`say`, the maths and the
 * units written as they are read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the
 * story: the title, the opening question, the check-up's and the last round's questions, the windows' blocks, the
 * places' sentences. A sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor
 * is what the console only SHOWS (a question, its how-to, a goal, a field's word: `SHOWN`). Generated offline:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/water-service/voice/conversions-grandeurs-composees [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

const DIGITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
/** « 1 mètre », « 2 mètres », « 0,5 mètre » — the plural from 2 on. */
const many = (v) => (v === undefined ? true : Number(v.replace(/\s/g, '').replace(',', '.')) >= 2);
const NUM = '(\\d[\\d ]*(?:,\\d+)?)';
/** The units, longest first: [written, said singular, said plural]. */
const UNITS = [
  ['km/h', 'kilomètre par heure', 'kilomètres par heure'],
  ['m³/h', 'mètre cube par heure', 'mètres cubes par heure'],
  ['m³/min', 'mètre cube par minute', 'mètres cubes par minute'],
  ['min/km', 'minute par kilomètre', 'minutes par kilomètre'],
  ['m/min', 'mètre par minute', 'mètres par minute'],
  ['m/s', 'mètre par seconde', 'mètres par seconde'],
  ['L/min', 'litre par minute', 'litres par minute'],
  ['L/s', 'litre par seconde', 'litres par seconde'],
  ['L/h', 'litre par heure', 'litres par heure'],
  ['cm³', 'centimètre cube', 'centimètres cubes'],
  ['dm³', 'décimètre cube', 'décimètres cubes'],
  ['mm³', 'millimètre cube', 'millimètres cubes'],
  ['m³', 'mètre cube', 'mètres cubes'],
  ['km²', 'kilomètre carré', 'kilomètres carrés'],
  ['cm²', 'centimètre carré', 'centimètres carrés'],
  ['dm²', 'décimètre carré', 'décimètres carrés'],
  ['m²', 'mètre carré', 'mètres carrés'],
];
/** Units read only after a number (alone, « m » or « s » are letters of words). */
const SHORT = [
  ['km', 'kilomètre', 'kilomètres'],
  ['dm', 'décimètre', 'décimètres'],
  ['cm', 'centimètre', 'centimètres'],
  ['mm', 'millimètre', 'millimètres'],
  ['min', 'minute', 'minutes'],
  ['m', 'mètre', 'mètres'],
  ['L', 'litre', 'litres'],
  ['s', 'seconde', 'secondes'],
  ['h', 'heure', 'heures'],
];
const esc = (u) => u.replace(/[/.]/g, (c) => `\\${c}`);

/** The units of a sentence read aloud (never `\b`: in JavaScript « è » ends a word). PURE. */
export function unitsSpoken(text) {
  let t = text;
  for (const [u, one, more] of UNITS) {
    t = t.replace(
      new RegExp(`(?:${NUM}\\s*)?(?<![\\p{L}/])${esc(u)}(?![\\p{L}\\d²³/])`, 'gu'),
      (m, v) => `${v ? `${v.trim()} ` : ''}${many(v?.trim()) ? more : one}`,
    );
  }
  for (const [u, one, more] of SHORT)
    t = t.replace(
      new RegExp(`${NUM}\\s*${esc(u)}(?![\\p{L}\\d²³/'’])`, 'gu'),
      (m, v) => `${v.trim()} ${many(v.trim()) ? more : one}`,
    );
  // after « dix puissance six », a unit is plural: « dix puissance six centimètres cubes »
  for (const [u, , more] of SHORT)
    t = t.replace(new RegExp(`(puissance \\p{L}+) ${esc(u)}(?![\\p{L}\\d²³/'’])`, 'gu'), `$1 ${more}`);
  return t;
}

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« 43,2 divisé par 1 000 »). PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\\text\{\s*([^}]*)\}\^3/g, ' $1³ ')
      .replace(/\\text\{\s*([^}]*)\}\^2/g, ' $1² ')
      .replace(/\{,\}/g, ',')
      .replace(/(\d)\\,(?=\d)/g, '$1')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/10\^\{?(\d)\}?/g, (m, d) => ` dix puissance ${DIGITS[d]} `)
      .replace(/10\^([a-z])/g, ' dix puissance $1 ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\qquad|\\quad|\\,|\\;|\\ /g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/>/g, ' supérieur à ')
      .replace(/</g, ' inférieur à ')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return unitsSpoken(
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join(''),
  )
    .replace(/(\d)[  ](?=\d{3}(?!\d))/g, '$1')
    .replace(/\bn°\s*/g, 'numéro ')
    .replace(/(^|[\s«])(CARRÉ|AVANT|UN|IS)(?![\p{L}])/gu, (m, sp, w) => `${sp}${w.toLowerCase()}`)
    .replace(/−/g, ' moins ')
    .replace(/[×]/g, ' fois ')
    .replace(/[÷]/g, ' divisé par ')
    .replace(/\s;\s/g, ', ')
    .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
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

/** The places' short names in the line ids. */
const SHORTNAME = { piste: 'pi', pompes: 'po', reserve: 're' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word. */
const SHOWN = /(Q0?|How|Small|Btn|Field|Piece|Run)$|^goal/;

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
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORTNAME[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'conversions-grandeurs-composees',
    lines,
  };
}
