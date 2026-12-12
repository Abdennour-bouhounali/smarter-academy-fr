/**
 * The VOICE of `cosinus-sinus-tangente` (« Le club d’agility »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a field's word: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/agility-club/voice/cosinus-sinus-tangente [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** « mètre » is plural from 2 on (« 1,3 mètre », « 2 mètres »). */
const one = (v) => (Number(v.replace(',', '.')) < 2 ? '' : 's');
const FN = { sin: 'sinus', cos: 'cosinus', tan: 'tangente' };
/** Capital letters side by side, one by one: « BC » is « B C ». */
const caps = (t) => t.replace(/\b([A-Z]{2,3})\b/g, (m) => m.split('').join(' '));

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« sinus de 20 degrés », « B C sur A C »). PURE. */
export function spoken(text) {
  const math = (f) =>
    caps(
      bracketsSpoken(lettersSpoken(f))
        .replace(/\{,\}/g, ',')
        .replace(/\\widehat\{([A-Z]+)\}/g, ' l’angle $1 ')
        .replace(/\\text\{([^}]*)\}/g, ' $1 ')
        .replace(/\badj\.\s*/g, 'adjacent ')
        .replace(/\bhyp\.\s*/g, 'hypoténuse ')
        .replace(/\bopp\.\s*/g, 'opposé ')
        .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
        .replace(/\\(sin|cos|tan)\s*([\d,]+)\s*\^\\circ/g, (m, fn, n) => ` ${FN[fn]} de ${n} degrés `)
        .replace(/\\(sin|cos|tan)\b/g, (m, fn) => ` ${FN[fn]} de `)
        .replace(/\^\\circ/g, ' degrés ')
        .replace(/\\approx/g, ' environ ')
        .replace(/\\Rightarrow/g, ' donc ')
        .replace(/\\longrightarrow/g, ' donne ')
        .replace(/\\times/g, ' fois ')
        .replace(/\\div/g, ' divisé par ')
        .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
        .replace(/\\[a-zA-Z]+/g, ' ')
        .replace(/[{}]/g, '')
        .replace(/\^2|²/g, ' au carré ')
        .replace(/\[([A-Z]{2})\]/g, ' $1 ')
        // the letter x is « ixe »
        .replace(/\bx\b/g, ' ixe ')
        .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
        .replace(/\+/g, ' plus ')
        .replace(/-/g, ' moins ')
        .replace(/;/g, ','),
    )
      // « de l’angle » after « sinus de »: « sinus de l’angle B A C »
      .replace(/ de\s+l’angle/g, ' de l’angle');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : caps(numbered(part))))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
      .replace(/(\d+(?:,\d+)?) cm(?![\p{L}\d])/gu, '$1 centimètres')
      // (not \b: in JavaScript « è » ends a word, and « 4 mètres » would read « 4 mètresètres »)
      .replace(/(\d+(?:,\d+)?) m(?![\p{L}\d²])/gu, (m, v) => `${v} mètre${one(v)}`)
      .replace(/(\d+(?:,\d+)?)\s*°/g, '$1 degrés')
      .replace(/÷/g, ' divisé par ')
      .replace(/×/g, ' fois ')
      .replace(/−/g, ' moins ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶⤾⤒]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/\s;\s?/g, ', ')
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
const SHORT = { atelier: 'at', palissade: 'pa', escalier: 'es', passerelle: 'ps' };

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
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'cosinus-sinus-tangente',
    lines,
  };
}
