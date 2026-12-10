/**
 * The VOICE of `lire-une-fonction` (« Le club fusée »): what Zéro SAYS (`say`, the maths written as it is read aloud)
 * and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening question,
 * the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built on his own
 * numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a question, its
 * how-to, a goal: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/rocket-club/voice/lire-une-fonction [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs and units said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\\begin\{array\}.*?\\end\{array\}/g, ' le tableau ')
      .replace(/\\underbrace\{([^{}]*)\}_\{\\text\{([^}]*)\}\}/g, ' $1 , en $2 , ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      // a letter before a parenthesis that holds a difference is a PRODUCT: t(6 − t) « t fois 6 moins t »
      .replace(/(\d*)([a-z])\(([^()]*-[^()]*)\)/g, ' $1 $2 fois, parenthèse $3 , ')
      .replace(/([a-z])\(([^()]*)\)/g, ' $1 de $2 ')
      .replace(/x\^2/g, ' x au carré ')
      .replace(/\{,\}/g, ',')
      .replace(/([A-Z])\((-?[\d,]+)\s*\\,;\\,\s*(-?[\d,]+)\)/g, ' $1 de coordonnées $2 et $3 ')
      .replace(/\((-?[\d,]+)\s*\\,;\\,\s*(-?[\d,]+)\)/g, ' le point $1 , $2 ')
      .replace(/\\,/g, ' ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\uparrow/g, ' on monte ')
      .replace(/\\rightarrow|\\longrightarrow/g, ' donne ')
      .replace(/\\qquad|\\quad|\\ /g, ' , ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d)\s*x\b/g, '$1 x')
      .replace(/\s*=\s*\?/g, ' égale combien ')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/(^|[^\w)])-\s*(?=[\dxa-z])/g, '$1 moins ')
      .replace(/-/g, ' moins ')
      .replace(/:/g, ',');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
    .join('')
    .replace(/\bTOUS\b/g, 'tous')
    .replace(/\bTOUTES\b/g, 'toutes')
    .replace(/\b1[\s ]*s(?![\wÀ-ÿ’'])/g, '1 seconde')
    .replace(/(\d)[\s ]*s(?![\wÀ-ÿ’'])/g, '$1 secondes')
    .replace(/\b1[\s ]*m(?![\wÀ-ÿ’'])/g, '1 mètre')
    .replace(/(\d)[\s ]*m(?![\wÀ-ÿ’'])/g, '$1 mètres')
    .replace(/(\d)[\s ]*min(?![\wÀ-ÿ’'])/g, '$1 minutes')
    .replace(/(\d)[\s ]*L(?![\wÀ-ÿ’'])/g, '$1 litres')
    .replace(/−/g, 'moins ')
    .replace(/[←→↘↖↗↙≈✓✗▲▼▸]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .trim()
    .replace(/,$/, '');
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { carnet: 'ca', video: 'vi', balcon: 'ba' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button. */
const SHOWN = /(Q0?|How|Small)$|^goal|^launch$|^done(Window)?$/;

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'lire-une-fonction', lines };
}
