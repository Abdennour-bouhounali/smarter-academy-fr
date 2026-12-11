/**
 * The VOICE of `fraction-irreductible` (« La fresque du préau »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a button, the rule plate: `SHOWN`). A fraction is read « a sur b », « = » « est égal à »,
 * « PGCD(a ; b) » « le PGCD de a et b », the brackets as a teacher says them (kit2d/spokenMath.js). Generated offline,
 * never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/mural-wall/voice/fraction-irreductible [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** « PGCD(a ; b) » → a token the brackets' and letters' readers leave alone, then « le PGCD de a et b ». PURE. */
const pgcdToken = (t) =>
  t.replace(/(?:\\(?:text|mathrm)\{PGCD\}|PGCD)\s*\(\s*([^;()]+?)\s*;\s*([^()]+?)\s*\)/g, ' §P $1 §E $2 ');
const pgcdSpoken = (t) => pgcdToken(t).replace(/§P/g, 'le PGCD de').replace(/§E/g, 'et');
/**
 * Powers and fractions as tokens the letters' reader leaves alone (« § ») — a struck factor is its number, each fraction
 * « a sur b » (the innermost first) —, then the words (`wordsOf`). PURE.
 */
const fractionsToken = (f) => {
  let out = f
    .replace(/\\cancel\{([^{}]*)\}/g, '$1')
    .replace(/\^\{?2\}?/g, ' §c ')
    .replace(/\^\{?3\}?/g, ' §k ')
    .replace(/\^\{?(\d+)\}?/g, ' §p $1 ');
  // a top or a bottom that is itself a calculation: the bar covers the WHOLE of it, the ear is told so (« §t »)
  const bar = (top, low) => (/\\times|\\div|\S\s*[+-]/.test(`${top} ${low}`) ? '§t' : '§s');
  for (let i = 0; i < 4; i += 1)
    out = out.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, top, low) => ` ${top} ${bar(top, low)} ${low} `);
  return out;
};
const wordsOf = (t) =>
  t
    .replace(/§c/g, 'au carré')
    .replace(/§k/g, 'au cube')
    .replace(/§p/g, 'puissance')
    .replace(/§t/g, ', le tout sur')
    .replace(/§s/g, 'sur');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the powers said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    wordsOf(pgcdSpoken(bracketsSpoken(lettersSpoken(fractionsToken(pgcdToken(f))))))
      .replace(/\{,\}/g, ',')
      .replace(/(\d)\\,(\d)/g, '$1$2')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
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
      // two equalities side by side: a full stop between them, or the ear hears « 7,15 »
      .replace(/(=[^$]*\$)\s*,\s*(?=\$)/g, '$1. ')
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(pgcdSpoken(part))))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b3e([AB])\b/g, 'troisième $1')
      .replace(/\b(AVANT|UNE)\b/g, (m) => m.toLowerCase())
      .replace(/(\d)[\s  ]+(\d{3})\b/g, '$1$2')
      .replace(/−/g, ' moins ')
      .replace(/÷/g, ' divisé par ')
      // a colon between two numbers is a PAUSE, never a ratio
      .replace(/(\d)\s*:\s*(?=\d)/g, '$1. ')
      // a semicolon left here parts two statements (PGCD(a ; b) is read by `pgcdToken`)
      .replace(/\s*;\s*/g, '. ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶]/g, ' ')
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
const SHORT = { pochoir: 'po', tient: 'ti', grand: 'gr', equipes: 'eq' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, the rule plate. */
const SHOWN = /(Q0?|How|Small|Btn)$|^goal|^rule$/;

export function voiceOf(X) {
  const lines = {
    ...feedbackLines(X, spoken),
    hello: said(X.hello),
    // the question alone: its answers are buttons, never read (owner, 2026-12-09)
    ...Object.fromEntries(Object.entries(X.whole).map(([k, t]) => [`whole-${k}`, said(t)])),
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
    lines[`win-${key}-exam`] = line(spoken(w.exam.answer.join(' ')));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'fraction-irreductible',
    lines,
  };
}
