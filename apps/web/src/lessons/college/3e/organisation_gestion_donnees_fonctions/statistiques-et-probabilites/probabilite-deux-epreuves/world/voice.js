/**
 * The VOICE of `probabilite-deux-epreuves` (« La nouvelle sonnerie »): what Zéro SAYS (`say`, the maths written as it is
 * read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a field's word: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/school-chime/voice/probabilite-deux-epreuves [--count]
 * Readings (design « The voice »): « $\dfrac{6}{36}$ » « 6 sur 36 », « (do ; mi) » « do, puis mi », « (rouge 2 ; bleu 5) »
 * « 2 au dé rouge, 5 au dé bleu », « $p(A)$ » « la probabilité de A », « $3 \times 5$ » « 3 fois 5 », « = » « est égal à »;
 * « do aigu » is said so.
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** The ordinal words of the edges (« 1re note », « 2e note », « 2de »), never inside a longer word. PURE. */
const ordinals = (t) =>
  t
    .replace(/(^|[^\p{L}\d])1re(?!\p{L})/gu, '$1première')
    .replace(/(^|[^\p{L}\d])2de(?!\p{L})/gu, '$1seconde')
    .replace(/(^|[^\p{L}\d])2e(?!\p{L})/gu, '$1deuxième');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« 6 sur 36 », « 1 moins 9 sur 16 »). PURE. */
export function spoken(text) {
  const math = (f) => {
    const inner = f
      // p(…) is « la probabilité de … », before the brackets are read
      .replace(/p\(([^()]*)\)/g, ' la probabilité de $1 ')
      .replace(/\\(?:d|t)?frac\{\\ldots\}\{\\ldots\}/g, ' combien sur combien ')
      .replace(/\\(?:d|t)?frac\{\\text\{([^}]*)\}\}\{\\text\{([^}]*)\}\}/g, ' $1 sur $2 ')
      .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ');
    return bracketsSpoken(inner)
      .replace(/\{,\}/g, ',')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\ldots/g, ' combien ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\^2|²/g, ' au carré ')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  };
  const prose = (t) =>
    ordinals(t)
      // « 1) … 2) … » of a statement
      .replace(/(^|\s)([1-4])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois', 'Quatre'][d - 1]} : `)
      // (rouge 2 ; bleu 5) — the two dice
      .replace(/\(\s*(?:dé\s+)?rouge\s+(\d)\s*;\s*(?:dé\s+)?bleu\s+(\d)\s*\)/g, '$1 au dé rouge, $2 au dé bleu')
      // (do ; mi), (la ; la), (3 ; 4) — an ordered pair: the first, then the second
      .replace(/\(\s*([\p{L}\d][\p{L}\d ]*?)\s*;\s*([\p{L}\d][\p{L}\d ]*?)\s*\)/gu, '$1, puis $2');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : prose(part)))
    .join('')
    .replace(/(^|[^\p{L}])Mme(?!\p{L})/gu, '$1Madame')
    .replace(/(^|[^\p{L}])M\. (?=\p{Lu})/gu, '$1Monsieur ')
    .replace(/(^|[^\p{L}])CPE(?!\p{L})/gu, '$1C.P.E.')
    .replace(/(^|[^\p{L}])(AUCUNE|AUCUN|AVANT|UNE|UN SEUL)(?!\p{L})/gu, (m, sp, w) => `${sp}${w.toLowerCase()}`)
    .replace(/−/g, ' moins ')
    .replace(/×/g, ' fois ')
    .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶⌨]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/\s*;\s*/g, ', ')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*([.?!:;])/g, '$1')
    .replace(/:\s*,/g, ':')
    .replace(/(\d): (?=\d)/g, '$1, ')
    .trim()
    .replace(/,$/, '');
}
/** Lines of a page read one after the other, each closed by its stop. PURE. */
export const spokenLines = (list) =>
  list
    .map(spoken)
    .map((l, i) => (i < list.length - 1 && !/[.!?:…]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { carillon: 'ca', menuet: 'me', loge: 'lo', all: 'al' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word. */
const SHOWN = /(Q0?|How|Small|Btn|Field)$|^goal/;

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
    lines[`win-${key}-method`] = line(spokenLines(w.method));
    lines[`win-${key}-trap`] = line(spoken(`Le piège. ${w.trap}`));
    lines[`win-${key}-exam`] = line(spokenLines(w.exam.answer));
  }
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text && !SHOWN.test(id)) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'probabilite-deux-epreuves',
    lines,
  };
}
