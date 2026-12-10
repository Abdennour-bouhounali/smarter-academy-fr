/**
 * The VOICE of `antecedent-par-le-calcul` (« Une semaine à la neige »): what Zéro SAYS (`say`, the maths written as it
 * is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only
 * SHOWS (a question, its how-to, a goal: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/snow-week/voice/antecedent-par-le-calcul [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs and units said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\{,\}/g, ',')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      // a function's name before its parenthesis: f(x), g(4) — « f de x »
      .replace(/\b([fghd])\(([^()]*)\)/g, ' $1 de $2 ')
      // a product: x(…), 0,5(…), (…)(…) — « fois »
      .replace(/([\dx])\s*\(/g, '$1 fois (')
      .replace(/\)\s*\(/g, ') fois (')
      .replace(/\(/g, ' parenthèse ')
      .replace(/\)/g, ' , ')
      .replace(/(\d)x\b/g, '$1 x')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\iff/g, ' , donc ')
      .replace(/\\checkmark/g, ' ')
      .replace(/\\,|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/:/g, ',');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
    .join('')
    .replace(/\bTOUS\b/g, 'tous')
    .replace(/\bUN\b/g, 'un')
    .replace(/\bDEUX\b/g, 'deux')
    .replace(/\bLU\b/g, 'lu')
    .replace(/\bDONNE\b/g, 'donne')
    .replace(/\bAVANT\b/g, 'avant')
    .replace(/(\d)[\s  ]*cm(?![\wÀ-ÿ’'])/g, '$1 centimètres')
    .replace(/\b1[\s  ]*h(?![\wÀ-ÿ’'])/g, '1 heure')
    .replace(/(\d)[\s  ]*h(?![\wÀ-ÿ’'])/g, '$1 heures')
    .replace(/\b1[\s  ]*m(?![\wÀ-ÿ’'])/g, '1 mètre')
    .replace(/(\d)[\s  ]*m(?![\wÀ-ÿ’'])/g, '$1 mètres')
    .replace(/(\d)[\s  ]*€/g, '$1 euros')
    .replace(/−/g, 'moins ')
    .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .trim()
    .replace(/,$/, '');
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { location: 'lo', catapulte: 'ca', chalet: 'ch' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button. */
const SHOWN = /(Q0?|How|Small)$|^goal|^back$|^done$/;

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
    lines[`win-${key}-exam`] = line(spoken(w.exam.answer.join(' ')));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'antecedent-par-le-calcul', lines };
}
