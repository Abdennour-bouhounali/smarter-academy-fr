/**
 * The VOICE of `notation-scientifique-en-probleme` (« Les coulisses de l’aquarium »): what Zéro SAYS (`say`, the maths
 * written as it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the
 * title, the opening question, the check-up's and the last round's questions, the windows' blocks, the places'
 * sentences. A sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what
 * the console only SHOWS (a question, its how-to, a goal, a field's word: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/aquarium-backstage/voice/notation-scientifique-en-probleme [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 * The powers of ten are read here (« 10 puissance moins 3 »): kit2d/spokenMath.js reads only squares and brackets.
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A unit is plural from 2 on (« 1,1 mètre », « 2,4 mètres »). */
const one = (v) => (Number(v.replace(/\s/g, '').replace(',', '.')) < 2 ? '' : 's');

/** The zeros right after a decimal comma, said one by one: « 0,000 25 » → « 0 virgule zéro zéro zéro 25 ». PURE. */
export const decimalSpoken = (t) =>
  t.replace(/(\d),(0+)(\d+)/g, (m, d, zeros, rest) => `${d} virgule ${'zéro '.repeat(zeros.length)}${rest}`);

/** A formula's powers of ten as they are read: `10^{-3}` → « 10 puissance moins 3 ». PURE. */
export const powersSpoken = (f) =>
  f
    .replace(/\{,\}/g, ',')
    .replace(/(\d)\\,(?=\d)/g, '$1')
    .replace(/\^\{\s*(-?[\da-z]+)\s*\}|\^(-?[\da-z])/g, (m, a, b) => {
      const n = a ?? b;
      return ` puissance ${n.startsWith('-') ? `moins ${n.slice(1)}` : n} `;
    });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(powersSpoken(f))
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1, le tout divisé par $2 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return decimalSpoken(
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b(AVANT|UN)\b/g, (m) => m.toLowerCase())
      .replace(/(^|\s)3e(?!\p{L})/gu, '$1troisième')
      .replace(/(\d)\s+L\/min(?![\p{L}\d])/gu, '$1 litres par minute')
      .replace(/(\d)\s+L(?![\p{L}\d/])/gu, '$1 litres')
      // (not \b: in JavaScript « è » ends a word, and « 4 mètres » would read « 4 mètresètres »)
      .replace(/(\d+(?:,\d+)?)\s+m(?![\p{L}\d²])/gu, (m, v) => `${v} mètre${one(v)}`)
      .replace(/(\d+(?:,\d+)?)\s+g(?![\p{L}\d])/gu, (m, v) => `${v} gramme${one(v)}`)
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/−/g, ' moins ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
      .replace(/[←→↘↖↗↙↩↕≈✓✗▲▼▸▶◀]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/(\d): (?=\d)/g, '$1, ')
      .trim()
      .replace(/,$/, ''),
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
const SHORT = { panneaux: 'pa', cuisine: 'cu', pompes: 'po' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word. */
const SHOWN = /(Q0?|How|Small|Btn|Field)$|^goal/;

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
  // the sentences a place says from its data (a case's own words, its verdict)
  for (const p of X.places)
    for (const [k, v] of Object.entries(p.set ?? {}))
      [].concat(v).forEach((c, i) => {
        if (c && typeof c === 'object' && !Array.isArray(c))
          for (const f of ['say', 'ok'])
            if (typeof c[f] === 'string' && c[f]) lines[`${SHORT[p.id]}-${k}${i}-${f}`] = said(c[f]);
      });
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'notation-scientifique-en-probleme',
    lines,
  };
}
