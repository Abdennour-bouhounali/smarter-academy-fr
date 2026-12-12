/**
 * The VOICE of `probabilite-une-epreuve` (« Le samedi des jeux »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story. A sentence built on his own
 * numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a question, its
 * how-to, a goal, a button, the rule plate: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/games-saturday/voice/probabilite-une-epreuve [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: a fraction « a sur b », p(A) « p de A », the units in words, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\{,\}/g, ',')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/p\(\\text\{non \}\s*([A-Z])\)/g, ' p de non $1 ')
      .replace(/\\text\{non \}\s*([A-Z])/g, ' non $1 ')
      .replace(/p\(\\text\{([^}]*)\}\)/g, ' p de $1 ')
      .replace(/p\(([A-Z])\)/g, ' p de $1 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\leqslant/g, ' est inférieur ou égal à ')
      .replace(/\\geqslant/g, ' est supérieur ou égal à ')
      .replace(/</g, ' est inférieur à ')
      .replace(/>/g, ' est supérieur à ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\%/g, ' pour cent ')
      .replace(/\\,|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}()]/g, ' ')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) =>
    t.replace(/(^|\s)([1234])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois', 'Quatre'][d - 1]} : `);
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
    .join('')
    .replace(/\bMme\b/g, 'Madame')
    .replace(/\bMEDIATHEQUE\b/g, 'médiathèque')
    .replace(/\b3e\b/g, 'troisième')
    .replace(/\b4e\b/g, 'quatrième')
    .replace(/(\d)[\s  ]*cm²/g, '$1 centimètres carrés')
    .replace(/(\d)[\s  ]*cm(?!\p{L})/gu, '$1 centimètres')
    .replace(/(\d)\s*°/g, '$1 degrés')
    .replace(/[\s  ]*%/g, ' pour cent')
    .replace(/\b(AVANT|TOUTES|FAVORABLES|POSSIBLES)\b/g, (m) => m.toLowerCase())
    .replace(/·/g, ',')
    .replace(/−/g, ' moins ')
    .replace(/\s;\s/g, ', ')
    .replace(/[←→↘↖↗↙↩↻≈✓✗▲▼▸▶]/g, ' ')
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
const SHORT = { atelier: 'at', mots: 'mo', aventure: 'av' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, the rule plate. */
const SHOWN = /(Q0?|How|Small|Btn)$|^goal|^rule$/;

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'probabilite-une-epreuve', lines };
}
