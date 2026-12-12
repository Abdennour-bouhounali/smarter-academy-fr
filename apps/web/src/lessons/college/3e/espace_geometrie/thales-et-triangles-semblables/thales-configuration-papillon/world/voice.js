/**
 * The VOICE of `thales-configuration-papillon` (« La course d'orientation »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (`SHOWN`).
 * Geometry is read as a teacher reads it: « OA » « O A », « A′ » « A prime », « [EF] » « le segment E F », « (AE) » « la
 * droite A E », « ∥ » « est parallèle à », a fraction « O A sur O E ». Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/orienteering-race/voice/thales-configuration-papillon [--count]
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** Capital letters side by side are read one by one, a prime as « prime ». PURE. */
const letters = (f) =>
  f
    .replace(/([A-Z])′/g, '$1 prime ')
    .replace(/([A-Z])'/g, '$1 prime ')
    .replace(/\b[A-Z]{2,}\b/g, (m) => m.split('').join(' '));

/** One formula (its LaTeX, without the `$`) read aloud. PURE. */
function mathSpoken(f) {
  let out = f
    .replace(/\[([A-Z′']+)\]/g, ' le segment $1 ')
    .replace(/\(([A-Z′']{2,4})\)/g, ' la droite $1 ')
    .replace(/\\ldots/g, ' points ')
    .replace(/\\parallel/g, ' est parallèle à ');
  for (let i = 0; i < 3; i += 1)
    out = out.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) =>
      /\\times|[+-]/.test(`${a}`) ? ` ${a}, le tout sur ${b} ` : ` ${a} sur ${b} `,
    );
  return letters(out)
    .replace(/\{,\}/g, ',')
    .replace(/\\times/g, ' fois ')
    .replace(/\\div/g, ' divisé par ')
    .replace(/\\approx/g, ' environ ')
    .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/=/g, ' est égal à ')
    .replace(/\+/g, ' plus ')
    .replace(/-/g, ' moins ');
}

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, no emoji. PURE. */
export function spoken(text) {
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? mathSpoken(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b3e\b/g, 'troisième')
      .replace(/\b4e\b/g, 'quatrième')
      .replace(/\b6e\b/g, 'sixième')
      .replace(/\bAVANT\b/g, 'avant')
      .replace(/(\d) m\b/g, '$1 mètres')
      .replace(/−/g, ' moins ')
      .replace(/(\d)\s*:\s*(?=\d)/g, '$1. ')
      .replace(/\s*;\s*/g, '. ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶↻]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      // French as it is said: « le chemin [EF] » is « le chemin E F », « parallèle à [AB] » « parallèle au segment »
      .replace(/\b(chemin|allée|noisetiers) le segment /g, '$1 ')
      .replace(/\b(allées|droites) la droite (\S+ \S+) et la droite /g, '$1 $2 et ')
      .replace(/ à le /g, ' au ')
      .replace(/ de le /g, ' du ')
      .replace(/\bdes (sixième|quatrième|troisième)\b/g, 'des $1s')
      .trim()
      .replace(/,$/, '')
  );
}
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { kiosque: 'ki', chene: 'ch', prairie: 'pr' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button. */
export const SHOWN = /(Q0?|How|Small|Btn)$|^goal|^rule$/;

export function voiceOf(X) {
  const lines = {
    ...feedbackLines(X, spoken),
    hello: said(X.hello),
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
    lines[`win-${key}-exam`] = line(spoken(w.exam.answer.join(' ')));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'thales-configuration-papillon',
    lines,
  };
}
