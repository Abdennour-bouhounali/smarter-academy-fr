/**
 * The VOICE of `representations-des-solides` (« La maquette du parc »): what Zéro SAYS (`say`, the maths written as it
 * is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/park-model/voice/representations-des-solides [--count]
 * The lesson's own readings live HERE (kit2d/spokenMath.js is shared): « 1/50 » « au cinquantième », « k = 0,5 »
 * « k égale zéro virgule cinq », « 45° » « 45 degrés », « 6-5-5 » « six, cinq, cinq », « cm » « centimètres ».
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

const DIGIT = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
/** The units after a number, in words (singular under 2). */
const UNIT = { cm: ['centimètre', 'centimètres'], m: ['mètre', 'mètres'], '°': ['degré', 'degrés'] };
const plural = (v) => Number(v.replace(/\s/g, '').replace(',', '.')) >= 2;

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the units in words. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(lettersSpoken(f))
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\^\\circ/g, '°')
      .replace(/\\text\{\s*([^}]*?)\s*\}/g, ' $1 ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' est environ égal à ')
      .replace(/\\cdot/g, ', ')
      .replace(/\\pi/g, ' pi ')
      .replace(/\\;|\\ |\\qquad|\\quad/g, ', ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')
      .replace(/(?<![a-zA-Z])k\s*=/g, 'k égale ')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      // « 1/50 » is a scale: « au cinquantième »
      .replace(/(?:au )?1\/50(?!\d)/g, 'au cinquantième')
      // « 6-5-5 », « 2-3-1 »: digits apart
      .replace(/(?<![\d,])(\d)(?:-(\d)){2,}(?![\d,])/gu, (m) =>
        m
          .split('-')
          .map((d) => DIGIT[Number(d)])
          .join(', '),
      )
      .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
      .replace(/(\d+(?:,\d+)?)\s*(cm|m|°)(?![\p{L}\d²³])/gu, (m, v, u) => `${v} ${UNIT[u][plural(v) ? 1 : 0]}`)
      .replace(/(?<!\p{L})(UNE|AVANT|UN)(?!\p{L})/gu, (m) => m.toLowerCase())
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/≈/g, ' est environ égal à ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⤓↻]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/(?<!\p{L})Mme(?!\p{L})/gu, 'Madame')
      .replace(/(?<!\p{L})M\. /gu, 'Monsieur ')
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
const SHORT = { blocs: 'bl', patrons: 'pa', affiche: 'af' };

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
    dir: 'representations-des-solides',
    lines,
  };
}
