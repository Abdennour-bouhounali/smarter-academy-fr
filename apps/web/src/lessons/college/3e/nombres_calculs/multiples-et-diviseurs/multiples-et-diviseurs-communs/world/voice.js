/**
 * The VOICE of `multiples-et-diviseurs-communs` (« Le musée des automates »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a button, a field's label, the rule plate: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/automata-museum/voice/multiples-et-diviseurs-communs [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/**
 * « PGCD(a ; b) », in a formula or in a sentence, as a teacher says it: « le PGCD de a et b ». Inside a formula it is
 * first a token (`§P a §E b`): the letters' and the brackets' readers would spell « le » and « de ». PURE.
 */
const pgcdToken = (t) =>
  t.replace(/(?:\\(?:text|mathrm)\{PGCD\}|PGCD)\s*\(\s*([^;()]+?)\s*;\s*([^()]+?)\s*\)/g, ' §P $1 §E $2 ');
const pgcdSpoken = (t) => pgcdToken(t).replace(/§P/g, 'le PGCD de').replace(/§E/g, 'et');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the powers said, no emoji. PURE. */
export function spoken(text) {
  // « PGCD(a ; b) » first (its brackets are not a product); then the brackets as a teacher reads them
  // (kit2d/spokenMath.js; founder, 2026-12-11); then this lesson's own: a power is « au carré », « au cube »,
  // « puissance 4 »; « = » is « est égal à »; « ÷ » is « divisé par »
  const math = (f) =>
    pgcdSpoken(bracketsSpoken(lettersSpoken(pgcdToken(f))))
      .replace(/\{,\}/g, ',')
      .replace(/(\d)\\,(\d)/g, '$1$2')
      .replace(/\^\{?2\}?/g, ' au carré ')
      .replace(/\^\{?3\}?/g, ' au cube ')
      .replace(/\^\{?(\d+)\}?/g, ' puissance $1 ')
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
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(pgcdSpoken(part))))
      .join('')
      .replace(/\bM\.\s/g, 'Monsieur ')
      .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
      .replace(/(\d)[\s  ]+(\d{3})\b/g, '$1$2')
      .replace(/−/g, ' moins ')
      .replace(/÷/g, ' divisé par ')
      // a colon between two numbers is a PAUSE, never a ratio (« 12 : 6 » would be heard « 12 sur 6 »)
      .replace(/(\d)\s*:\s*(?=\d)/g, '$1. ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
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
const SHORT = { musique: 'mu', toile: 'to', roues: 'ro', calendrier: 'ca' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, a label, the rule plate. */
const SHOWN = /(Q0?|How|Small|Btn|Label)$|^goal|^rule$/;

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
    lines[`win-${key}-method`] = line(spoken(w.method.join(' ')));
    lines[`win-${key}-trap`] = line(spoken(`Le piège. ${w.trap}`));
    // each line of the answer ends before the next one begins (« … = 15 », then « 15 sachets… »: never « 15 15 »)
    lines[`win-${key}-exam`] = line(w.exam.answer.map((a) => spoken(a).replace(/([^.!?])$/, '$1.')).join(' '));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'multiples-et-diviseurs-communs',
    lines,
  };
}
