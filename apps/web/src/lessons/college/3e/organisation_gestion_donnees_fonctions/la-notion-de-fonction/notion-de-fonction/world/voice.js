/**
 * The VOICE of `notion-de-fonction` (« Le food-truck de Léa »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence
 * built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS
 * (a question, its how-to, a goal: `SHOWN`). Generated offline, never in the
 * browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/food-truck/voice/notion-de-fonction [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/([a-z])\s*:\s*([^\\]+?)\s*\\(?:long)?mapsto/g, ' $1 associe à $2 le nombre ')
      .replace(/\\longrightarrow/g, ' donne ')
      .replace(/\\ldots/g, ' quelque chose ')
      .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 , divisé par $2 , ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/([a-z])\(([^()]*)\)/g, ' $1 de $2 ')
      .replace(/x\^2/g, ' x au carré ')
      .replace(/\{,\}/g, ',')
      .replace(/\\,/g, ' ')
      .replace(/\((-?\d+)\s*;\s*(-?\d+)\)/g, ' le point $1 , $2 ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\square/g, ' case ')
      .replace(/\\qquad|\\quad|\\ /g, ' , ')
      .replace(/_(\d)/g, ' $1 ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d)\s*x\b/g, '$1 x')
      // a number times a letter is said apart: « 6d » was read « Cydé » (2026-12-10)
      .replace(/(\d)([a-wyz])\b/g, '$1 $2')
      .replace(/\bax\b/g, 'a x')
      .replace(/\s*=\s*\?/g, ' égale combien ')
      .replace(/\bUN SEUL\b/g, 'un seul')
      .replace(/=/g, ' égale ')
      .replace(/</g, ' inférieur à ')
      .replace(/>/g, ' supérieur à ')
      .replace(/\+/g, ' plus ')
      .replace(/(^|[^\w)])-\s*(?=[\dxa-z])/g, '$1 moins ')
      .replace(/-/g, ' moins ')
      .replace(/:/g, ',');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
    .join('')
    .replace(/points\s+le point/g, 'points')
    .replace(/(\d)[\s\u00a0]*€/g, '$1 euros')
    .replace(/−/g, 'moins ')
    .replace(/[←→↘↖↗↙≈✓✗▲▼▸]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*\./g, '.')
    .trim();
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { comptoir: 'co', ecran: 'ec', ticket: 'ti' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal. */
const SHOWN = /(Q0?|How|Small|Watch)$|^goal/;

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
  // shown by the console, and ALSO Zéro's feedback after a wrong writing (`foodTruck/places/ecran.js`): spoken there
  // (founder, 2026-12-10: every sentence on his card is spoken)
  if (X.talk?.ecran?.writeQ) lines['ec-writeQ'] = said(X.talk.ecran.writeQ);
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'notion-de-fonction', lines };
}
