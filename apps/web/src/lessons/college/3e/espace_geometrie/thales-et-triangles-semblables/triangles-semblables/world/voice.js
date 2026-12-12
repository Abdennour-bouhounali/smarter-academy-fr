/**
 * The VOICE of `triangles-semblables` (« Le jeu géant »): what Zéro SAYS (`say`, the maths written as it is read aloud)
 * and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening question,
 * the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built on his own
 * numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a question, its
 * how-to, a goal, a button, a field's label: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/giant-game/voice/triangles-semblables [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A name of points read letter by letter, « JRB » → « J R B ». */
const spell = (s) => s.split('').join(' ');

/** A formula read aloud. Segments and angles first (their brackets are not products), then the kit's brackets. PURE. */
const math = (f) =>
  bracketsSpoken(
    lettersSpoken(
      f
        .replace(/\\lbrack\s*([A-Z]{2})\s*\\rbrack/g, ' §S$1 ')
        .replace(/\[([A-Z]{2})\]/g, ' §S$1 ')
        .replace(/\\widehat\{([A-Z])\}/g, ' §A$1 ')
        .replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, ' $1 §O $2 ')
        .replace(/\^\\circ/g, ' §D '),
    ),
  )
    .replace(/§S([A-Z]{2})/g, (m, s) => `le segment ${spell(s)}`)
    .replace(/§A([A-Z])/g, 'l’angle $1')
    .replace(/§O/g, ' sur ')
    .replace(/§D/g, ' degrés ')
    .replace(/\{,\}/g, ',')
    .replace(/\\approx/g, ' environ ')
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
    .replace(/;/g, ',')
    // a name of three or two capitals (JRB, MNP, ABC) is spelled
    .replace(/\b([A-Z]{2,3})\b/g, (m) => spell(m));

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, no emoji. PURE. */
export function spoken(text) {
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bM\.\s/g, 'Monsieur ')
      .replace(/\bMme\s/g, 'Madame ')
      .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
      .replace(/\b(JRB|MNP|ABC|DEF|KLM|RB|JB|JR)\b/g, (m) => spell(m))
      .replace(/(\d)[\s  ]+(\d{3})\b/g, '$1$2')
      .replace(/(\d)°/g, '$1 degrés')
      .replace(/−/g, ' moins ')
      .replace(/÷/g, ' divisé par ')
      .replace(/×/g, ' fois ')
      .replace(/↔/g, ' va avec ')
      .replace(/≈/g, ' environ ')
      // a colon between two numbers is a PAUSE, never a ratio
      .replace(/(\d)\s*:\s*(?=\d)/g, '$1. ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
      .replace(/[←→↘↖↗↙↩✓✗▲▼▸▶⇕⟳]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/\bde le\b/g, 'du')
      .replace(/(^|\s)à le\b/g, '$1au')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .trim()
      .replace(/,$/, '')
  );
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
export const SHORT = { table: 'ta', decoupe: 'de', cassee: 'ca' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button, a label. */
export const SHOWN = /(Q0?|How|Small|Btn|Label|Yes|No|One|Two|Longer|Shorter)$|^goal|^rule$/;

export function voiceOf(X) {
  const lines = {
    ...feedbackLines(X, spoken),
    hello: said(X.hello),
    // the question alone: its answers are buttons, never read (owner, 2026-12-09)
    hook: line(spoken(X.hook.ask), X.hook.ask),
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
    lines[`win-${key}-exam`] = line(w.exam.answer.map((a) => spoken(a).replace(/([^.!?])$/, '$1.')).join(' '));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'triangles-semblables',
    lines,
  };
}
