/**
 * The VOICE of `sections-planes` (« Le totem au trempé »): what Zéro SAYS (`say`, the maths read aloud: « r au carré
 * égale R au carré moins O H au carré », « le segment M N », « S H prime ») and what his card SHOWS (`screen`), per line
 * id — every FIXED sentence of the story. A sentence built on his own numbers (a function of `talk`) is not voiced: his
 * card shows it; nor is what the console only SHOWS (a question, its how-to, a goal, a button's word: `SHOWN`).
 * Generated offline:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/dip-dye/voice/sections-planes [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** « 1 centimètre », « 2 centimètres », « 0,5 centimètre » — the plural from 2 on. */
const many = (v) => Number(v.replace(/\s/g, '').replace(',', '.')) >= 2;
const NUM = '(\\d[\\d  ]*(?:,\\d+)?)';
/** The units read after a number, longest first (never `\b`: in JavaScript « è » ends a word). */
const UNITS = [
  ['cm²', 'centimètre carré', 'centimètres carrés'],
  ['cm', 'centimètre', 'centimètres'],
];

/** The units of a sentence read aloud. PURE. */
export function unitsSpoken(text) {
  let t = text;
  for (const [u, one, more] of UNITS)
    t = t.replace(
      new RegExp(`${NUM}\\s*${u}(?![\\p{L}\\d²³])`, 'gu'),
      (m, v) => `${v.trim()} ${many(v.trim()) ? more : one}`,
    );
  return t;
}

/**
 * The names of points read letter by letter: « OHM » is « O H M », « [MN] » « le segment M N », « M’ » « M prime ».
 * Only the letters of this lesson's figures (A to H, M, N, O, S), so a word written in capitals (« AVANT », « TA »,
 * « CARRÉE ») is left alone. PURE.
 */
export function pointsSpoken(text) {
  return text
    .replace(/\[([A-HMNOS][’']?[A-HMNOS][’']?)\]/gu, (m, p) => `le segment ${p}`)
    .replace(/\(([A-HMNOS][’']?[A-HMNOS][’']?)\)/gu, (m, p) => `la droite ${p}`)
    .replace(/(?<![\p{L}])([A-HMNOS](?:[A-HMNOS]|[’'](?![\p{L}]{2}))*)(?![\p{L}])/gu, (m) =>
      m
        .replace(/[’']/g, ' prime')
        .split(/(?= prime)|(?=[A-Z])/)
        .map((x) => x.trim())
        .join(' '),
    );
}

/** A sentence of the screen as it is SPOKEN: the formulas read aloud. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\{,\}/g, ',')
      .replace(/(\d)\\,(?=\d)/g, '$1')
      .replace(/\\sqrt\{([^{}]*)\}/g, ' racine de $1 ')
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\parallel/g, ' parallèle à ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\^2/g, ' au carré ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\qquad|\\quad|\\,|\\;|\\ /g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return pointsSpoken(
    unitsSpoken(
      text
        .split(/(\$[^$]*\$)/)
        .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
        .join(''),
    ),
  )
    .replace(/(\d)[  ](?=\d{3}(?!\d))/g, '$1')
    .replace(/(^|[\s«])(CARRÉE|AVANT|TA|DESSINÉS)(?![\p{L}])/gu, (m, sp, w) => `${sp}${w.toLowerCase()}`)
    .replace(/−/g, ' moins ')
    .replace(/[×]/g, ' fois ')
    .replace(/\s;\s/g, ', ')
    .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶…]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»“”]/g, '')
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
    .map((l, i) => (i < list.length - 1 && !/[.!?:]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORTNAME = { bac: 'ba', email: 'em', pointes: 'po', totem: 'to' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button's word. */
export const SHOWN = /(Q0?|How|Small|Btn)$|^goal/;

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
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORTNAME[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'sections-planes',
    lines,
  };
}
