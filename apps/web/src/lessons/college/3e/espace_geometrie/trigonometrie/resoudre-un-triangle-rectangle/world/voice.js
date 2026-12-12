/**
 * The VOICE of `resoudre-un-triangle-rectangle` (« Le chantier du préau »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console
 * only SHOWS (a question, its how-to, a goal, a field's word: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/preau-site/voice/resoudre-un-triangle-rectangle [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** « mètre », « degré » are plural from 2 on (« 1,4 mètre », « 2,8 mètres »). */
const pl = (v) => (Number(String(v).replace(',', '.')) < 2 ? '' : 's');
/** A name of points (« ASH », « AC ») read letter by letter. */
const letters = (s) => s.split('').join(' ');
const TRIG = { cos: 'cosinus', sin: 'sinus', tan: 'tangente' };

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« sinus de 25 degrés », « A C au carré »). PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(f)
      .replace(/\{,\}/g, ',')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\sqrt\{([^{}]*)\}/g, ' racine carrée de $1 ')
      .replace(/\\(cos|sin|tan)\s*/g, (m, t) => ` ${TRIG[t]} de `)
      .replace(/\\widehat\{([A-Z]+)\}/g, (m, p) => ` l’angle ${letters(p)} `)
      .replace(/([\d,]+)\s*\^\\circ/g, (m, v) => ` ${v} degré${pl(v)} `)
      .replace(/\^\\circ/g, ' degrés ')
      .replace(/\[([A-Z]{2})\]/g, ' $1 ')
      .replace(/\^2|²/g, ' au carré ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\to/g, ' donne ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\b[A-Z]{2,4}\b/g, letters)
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bM\. /g, 'Monsieur ')
      .replace(/\bAVANT\b/g, 'avant')
      .replace(/(\d+(?:,\d+)?)\s?°/g, (m, v) => `${v} degré${pl(v)}`)
      .replace(/(\d+(?:,\d+)?) cm(?![\p{L}\d])/gu, (m, v) => `${v} centimètre${pl(v)}`)
      // (not \b: in JavaScript « è » ends a word, and « 2 mètres » would read « 2 mètresètres »)
      .replace(/(\d+(?:,\d+)?) m(?![\p{L}\d²])/gu, (m, v) => `${v} mètre${pl(v)}`)
      .replace(/ de m(?![\p{L}\d])/gu, ' de mètre')
      .replace(/ au cm(?![\p{L}\d])/gu, ' au centimètre')
      .replace(/−/g, ' moins ')
      .replace(/\s;\s/g, ', ')
      .replace(/;/g, ',')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»[\]]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/(\d): (?=\d)/g, '$1, ')
      .trim()
      .replace(/,$/, '')
  );
}
/** Lines of a page read one after the other, each closed by its stop. PURE. */
export const spokenLines = (list) =>
  list
    .map(spoken)
    .map((l, i) => (i < list.length - 1 && !/[.!?:…]$/.test(l) ? `${l}.` : l))
    .join(' ');
const said = (screen) => line(spoken(screen), screen);

/** The places' short names in the line ids. */
const SHORT = { gabarits: 'ga', decoupe: 'de', ferme: 'fe' };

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
    dir: 'resoudre-un-triangle-rectangle',
    lines,
  };
}
