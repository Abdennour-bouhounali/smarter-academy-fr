/**
 * The VOICE of `frises-pavages-rosaces` (« Les carreaux de ciment »): what Zéro SAYS (`say`, the maths and the units
 * written as they are read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story:
 * the title, the opening question, the check-up's and the last round's questions, the windows' blocks, the places'
 * sentences. A sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what
 * the console only SHOWS (a question, its how-to, a goal, an estimate's answer, a button's word: `SHOWN`). The readings
 * of this lesson's signs are here: ↻ / ↺ (the two sens), $F_1$ (« F 1 »), $[AA']$ (« A A prime »), $\\alpha$,
 * $360^\\circ \\div n$ (« 360 degrés divisé par n »). Generated offline:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/tile-workshop/voice/frises-pavages-rosaces [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** « 1 mètre », « 2 mètres », « 0,5 mètre » — the plural from 2 on. */
const many = (v) => (v === undefined ? true : Number(v.replace(/\s/g, '').replace(',', '.')) >= 2);
const NUM = '(\\d[\\d ]*(?:,\\d+)?)';
/** The units, longest first: [written, said singular, said plural]. */
const UNITS = [['cm²', 'centimètre carré', 'centimètres carrés']];
/** Units read only after a number (alone, « m » is a letter of a word). */
const SHORT = [
  ['cm', 'centimètre', 'centimètres'],
  ['°', 'degré', 'degrés'],
];
const esc = (u) => u.replace(/[/.]/g, (c) => `\\${c}`);

/** The units of a sentence read aloud (never `\b`: in JavaScript « è » ends a word). PURE. */
export function unitsSpoken(text) {
  let t = text;
  for (const [u, one, more] of UNITS)
    t = t.replace(
      new RegExp(`(?:${NUM}\\s*)?(?<![\\p{L}/])${esc(u)}(?![\\p{L}\\d²³/])`, 'gu'),
      (m, v) => `${v ? `${v.trim()} ` : ''}${many(v?.trim()) ? more : one}`,
    );
  for (const [u, one, more] of SHORT)
    t = t.replace(
      new RegExp(`${NUM}\\s*${esc(u)}(?![\\p{L}\\d²³/'’])`, 'gu'),
      (m, v) => `${v.trim()} ${many(v.trim()) ? more : one}`,
    );
  return t;
}

/** The two sens, said in words: after « … montre », the arrow only repeats it. */
const SENS = {
  '↻': 'dans le sens des aiguilles d’une montre',
  '↺': 'dans le sens inverse des aiguilles d’une montre',
};
/** Capital letters of a figure, read one by one: « MOM' » → « M O M prime ». */
const letters = (s) =>
  s
    .replace(/([A-Z])_\{?(\d)\}?/g, '$1 $2 ')
    .replace(/([A-Z])'/g, '$1 prime ')
    .replace(/([A-Z])(?=[A-Z])/g, '$1 ');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« O M prime égale O M »). PURE. */
export function spoken(text) {
  const math = (f) =>
    letters(
      f
        .replace(/\\widehat\{([^{}]*)\}/g, ' l’angle $1 ')
        .replace(/\\cdot/g, ' , ')
        .replace(/\^\\circ/g, '°')
        .replace(/\\alpha/g, ' alpha ')
        .replace(/\{,\}/g, ',')
        .replace(/(\d)\\,(?=\d)/g, '$1')
        .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
        .replace(/\\text\{([^}]*)\}/g, ' $1 ')
        .replace(/\\times/g, ' fois ')
        .replace(/\\div/g, ' divisé par ')
        .replace(/\\qquad|\\quad|\\,|\\;|\\ /g, ' ')
        .replace(/\\[a-zA-Z]+/g, ' ')
        .replace(/[{}]/g, '')
        .replace(/=/g, ' égale ')
        .replace(/\+/g, ' plus ')
        .replace(/-/g, ' moins '),
    );
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return unitsSpoken(
    text
      .replace(/montre\s*[↻↺]/g, 'montre')
      .replace(/\s*([↻↺])/g, (m, a) => ` ${SENS[a]}`)
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join(''),
  )
    .replace(/(\d)[  ](?=\d{3}(?!\d))/g, '$1')
    .replace(/−/g, ' moins ')
    .replace(/[×]/g, ' fois ')
    .replace(/[÷]/g, ' divisé par ')
    .replace(/\(\s*/g, ' ')
    .replace(/\s*\)/g, ' ')
    .replace(/\[|\]/g, ' ')
    .replace(/\s;\s/g, ', ')
    .replace(/≈/g, ' environ ')
    .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⟳⤒]/g, ' ')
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
const SHORTNAME = { mur: 'mu', rosace: 'ro', sol: 'so' };

/** What the console SHOWS and Zéro does not say: a question, its how-to, a goal, an estimate's answer, a button. */
const SHOWN = /(Q0?|How|Small|Btn)$|^goal|^est[A-Z]/;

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
    dir: 'frises-pavages-rosaces',
    lines,
  };
}
