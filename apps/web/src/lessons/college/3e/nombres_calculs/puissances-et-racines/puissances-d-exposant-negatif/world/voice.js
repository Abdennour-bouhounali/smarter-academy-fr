/**
 * The VOICE of `puissances-d-exposant-negatif` (« Le moulin à papier »): what Zéro SAYS (`say`, the maths written as it is
 * read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a button's word: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/paper-mill/voice/puissances-d-exposant-negatif [--count]
 * A power is read « 10 puissance moins 3 », a fraction « 1 sur 10 puissance 3 », (10²)³ « 10 puissance 2, le tout
 * puissance 3 », 4 − (−2) « 4 moins, moins 2 » (kit2d/spokenMath.js reads the products' brackets).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A unit is plural from 2 on (« 1,5 mètre », « 2 mètres »). */
const one = (v) => (Number(v.replace(',', '.')) < 2 ? '' : 's');

/** A formula (without its $) as it is said. PURE. */
function math(f) {
  let t = lettersSpoken(f)
    .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, '')
    .replace(/\{,\}/g, ',')
    // (a^{m})^{n}: « a puissance m, le tout puissance n »
    .replace(/\(([^()]*)\^\{([^{}]*)\}\)\^\{([^{}]*)\}/g, ' $1 puissance $2, le tout puissance $3, ')
    // a bracket that holds a signed number is that number, after a pause: 4 − (−2) « 4 moins, moins 2 »
    .replace(/\(\s*-\s*(\d+)\s*\)/g, ', moins $1')
    .replace(/\^\{([^{}]*)\}/g, ' puissance $1 ')
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
    .replace(/\\text\{([^}]*)\}/g, ' $1 ')
    .replace(/\\times/g, ' fois ')
    .replace(/\\div/g, ' divisé par ')
    .replace(/\\geq|\\geqslant/g, ' supérieur ou égal à ')
    .replace(/\\ldots|\\cdots/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '');
  t = t
    .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', égale ' : ' égale '))
    .replace(/\+/g, ' plus ')
    .replace(/[-−]/g, ' moins ')
    .replace(/>/g, ' supérieur à ')
    .replace(/</g, ' inférieur à ');
  return t;
}

/** The units' names, singular and plural. */
const UNIT = {
  'm²': ['mètre carré', 'mètres carrés'],
  km: ['kilomètre', 'kilomètres'],
  cm: ['centimètre', 'centimètres'],
  mm: ['millimètre', 'millimètres'],
  m: ['mètre', 'mètres'],
};
/** Is the value a formula ends on under 2 (a fraction of 1, a negative exponent, « 0,… », 1)? Its unit is singular. */
const underTwo = (f) => {
  const tail = f.split('=').pop().trim();
  return /^\\d?frac\{1\}/.test(tail) || /\^\{-/.test(tail) || /^[01](\{,\}|$)/.test(tail);
};

/** A sentence of the screen as it is SPOKEN. PURE. */
export function spoken(text) {
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      // a unit after a formula: its name now, singular under 2
      .replace(/\$([^$]*)\$ (m²|km|cm|mm|m)(?![\p{L}\d])/gu, (all, f, u) => `$${f}$ ${UNIT[u][underTwo(f) ? 0 : 1]}`)
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/(\d+(?:,\d+)?)\s*m²/g, (m, v) => `${v} mètre${one(v)} carré${one(v)}`)
      .replace(/(\d+(?:,\d+)?) km(?![\p{L}\d])/gu, (m, v) => `${v} kilomètre${one(v)}`)
      .replace(/(\d+(?:,\d+)?) cm(?![\p{L}\d])/gu, (m, v) => `${v} centimètre${one(v)}`)
      .replace(/(\d+(?:,\d+)?) mm(?![\p{L}\d])/gu, (m, v) => `${v} millimètre${one(v)}`)
      // (not \b: in JavaScript « è » ends a word, and « 4 mètres » would read « 4 mètresètres »)
      .replace(/(\d+(?:,\d+)?) m(?![\p{L}\d²])/gu, (m, v) => `${v} mètre${one(v)}`)
      .replace(/\bA(\d)\b/g, 'A $1')
      .replace(/−/g, ' moins ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶✂◢◫]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/;/g, ',')
      .trim()
      .replace(/^,\s*/, '')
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
const SHORT = { pliage: 'pl', coupe: 'co', formats: 'fo', expedition: 'ex' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button's word. */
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
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'puissances-d-exposant-negatif',
    lines,
  };
}
