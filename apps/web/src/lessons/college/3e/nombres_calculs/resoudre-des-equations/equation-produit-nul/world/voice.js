/**
 * The VOICE of `equation-produit-nul` (« La place aux jets d’eau »): what Zéro SAYS (`say`, the maths written as it is read
 * aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a button: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/water-jets/voice/equation-produit-nul [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs said, no emoji. PURE. */
export function spoken(text) {
  // the brackets first, read as a teacher says them (kit2d/spokenMath.js; founder, 2026-12-11): « a plus b, le tout
  // multiplié par c plus d » — and a product of letters letter by letter, « a c plus a d »
  // a formula that opens on « = » goes on the calculation before it: a pause, « …, est égal à … »
  const math = (f) =>
    (/^\s*=/.test(f) ? ', ' : '') +
    bracketsSpoken(lettersSpoken(f))
      .replace(/\{,\}/g, ',')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\mathbf\{([^}]*)\}/g, ' $1 ')
      .replace(/\\neq/g, ' différent de ')
      .replace(/\\text\{ si et seulement si \}/g, ' si et seulement si ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\square/g, ' un nombre ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\^2|²/g, ' au carré ')
      // the x of a term is the letter « ixe »; « = » is « est égal à » (his sentence, 2026-12-11)
      .replace(/(\d)?x\b/g, (m, d) => `${d ?? ''} ixe `)
      // a second « = » of one calculation takes a pause: « A est égal à B, est égal à C »
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only: « (−2) » in a formula stays a number
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b(VIDE|PART|ET|AVANT)\b/g, (m) => m.toLowerCase())
      .replace(/(\d)?x²/g, (m, d) => `${d ?? ''} ixe au carré`)
      .replace(/−/g, ' moins ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/\( /g, '(')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      // « avec x = 1 », « essaie x = 1 » : « avec ixe égal à 1 »; a calculation that goes on after a full stop goes on
      .replace(/\b([Aa]vec|[Pp]our|[Ee]ssaie) (ixe|[a-z]) est égal à /g, '$1 $2 égal à ')
      .replace(/\.,? est égal à /g, ', est égal à ')
      // « x = 0 : 2 × 3 = 6 » — a colon between two numbers is heard as a ratio (« 0 sur 2 »): a pause instead
      .replace(/(\d): (?=\d)/g, '$1, ')
      .trim()
      .replace(/,$/, '')
  );
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { tapis: 'ta', arche: 'ar', grandjet: 'gj' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button. */
const SHOWN = /(Q0?|How|Small|Btn)$|^goal/;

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
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'equation-produit-nul', lines };
}
