/**
 * The VOICE of `frequence-et-probabilite` (« Le fablab du collège »): what Zéro SAYS (`say`, the maths written as it is
 * read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a button: `SHOWN`). The spreadsheet's formula is never read sign by sign
 * (« la formule tire un nombre entre 1 et 16 »). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/school-fablab/voice/frequence-et-probabilite [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: fractions « 13 sur 25 », signs said, units in words, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(f)
      .replace(/\{,\}/g, ',')
      .replace(/\\d?frac\{1\}\{6\}/g, ' un sixième ')
      .replace(/\\d?frac\{1\}\{8\}/g, ' un huitième ')
      .replace(/\\d?frac\{1\}\{4\}/g, ' un quart ')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\leqslant/g, ' inférieur ou égal à ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\times/g, ' multiplié par ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\%/g, ' pour cent ')
      .replace(/\\,|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/(\d)\s*-\s*(\d)/g, '$1 moins $2')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      // the spreadsheet's formula is said, never spelled
      .replace(/=ALEA\.ENTRE\.BORNES\((\d+);(\d+)\)/g, 'la formule qui tire un nombre entre $1 et $2')
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme(?!\p{L})/gu, 'Madame')
      .replace(/\bM\. Lemaire(?!\p{L})/gu, 'Monsieur Lemaire')
      .replace(/\b3e ?([AB])(?!\p{L})/gu, 'troisième $1')
      .replace(/\b3e(?!\p{L})/gu, 'troisième')
      .replace(/\b5e(?!\p{L})/gu, 'cinquième')
      .replace(/\bF9(?![\p{L}\d])/gu, 'F 9')
      .replace(/[\s  ]*%/g, ' pour cent')
      .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
      .replace(/−/g, ' moins ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶…]/g, ' ')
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
const SHORT = { tableur: 'ta', sac: 'sa', des: 'de' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button. */
const SHOWN = /(Q0?|Q2|How|Small|Btn)$|^goal/;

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'frequence-et-probabilite', lines };
}
