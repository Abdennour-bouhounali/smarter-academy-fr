/**
 * The VOICE of `calculer-un-angle` (« La base nautique »): what Zéro SAYS (`say`, the maths written as it is read aloud)
 * and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening question,
 * the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built on his own
 * numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a question, its
 * how-to, a goal, a button's word: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/sailing-base/voice/calculer-un-angle [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken, lettersSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A unit is plural from 2 on (« 1,5 mètre », « 2 mètres »). */
const one = (v) => (Number(v.replace(',', '.')) < 2 ? '' : 's');
const FN = { sin: 'sinus', cos: 'cosinus', tan: 'tangente' };
/** The points' names of the lesson, read letter by letter (« Q P H »). */
const POINTS = /(?<![\p{L}])([OHBQP]{2,3})(?![\p{L}])/gu;

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« arc sinus de 0,5 », « l’angle Q P H »). PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(
      lettersSpoken(
        f
          .replace(/\\left|\\right/g, '')
          // an arc key on its bracket: « arc sinus de … » (the bracket is the key's, not a product)
          .replace(
            /\\(sin|cos|tan)\^\{-1\}\s*\(((?:[^()]|\([^()]*\))*)\)/g,
            (m, f1, x) => `\\text{ arc ${FN[f1]} de }${x} `,
          ),
      ),
    )
      .replace(/\{,\}/g, ',')
      .replace(
        /\\(sin|cos|tan)\s*\\widehat\{([A-Z]+)\}/g,
        (m, f1, p) => ` ${FN[f1]} de l’angle ${p.split('').join(' ')} `,
      )
      .replace(/\\widehat\{([A-Z]+)\}/g, (m, p) => ` l’angle ${p.split('').join(' ')} `)
      // a key named alone, not applied: « la touche arc sinus »
      .replace(/\\(sin|cos|tan)\^\{-1\}/g, (m, f1) => ` arc ${FN[f1]} `)
      .replace(/\\(sin|cos|tan)\b/g, (m, f1) => ` ${FN[f1]} `)
      .replace(/\\alpha_(\d)/g, (m, d) => ` alpha ${['zéro', 'un', 'deux'][d]} `)
      .replace(/\\alpha/g, ' alpha ')
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 sur $2 ')
      .replace(/\^\\circ/g, ' degrés ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\leqslant/g, ' inférieur ou égal à ')
      .replace(/\\ldots/g, ' ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\[([A-Z]{2})\]/g, (m, s) => ` ${s.split('').join(' ')} `)
      .replace(/[A-Z]{2,}/g, (m) => m.split('').join(' '))
      .replace(/>/g, ' supérieur à ')
      .replace(/</g, ' inférieur à ')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', est égal à ' : ' est égal à '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(POINTS, (m, p) => p.split('').join(' '))
      .replace(/\bMme\b/g, 'Madame')
      // the keys' small names: « arcsin » read « arc sin » (the ear heard « arcs 1 »)
      .replace(/(?<!\p{L})arc(sin|cos|tan)(?!\p{L})/gu, (m, f1) => `arc ${f1}`)
      .replace(/\b(MUR)\b/g, (m) => m.toLowerCase())
      .replace(/(\d+(?:,\d+)?)\s?°/g, (m, v) => `${v} degré${one(v)}`)
      .replace(/(\d+(?:,\d+)?) km(?!\p{L})/gu, (m, v) => `${v} kilomètre${one(v)}`)
      .replace(/(\d+(?:,\d+)?) cm(?!\p{L})/gu, (m, v) => `${v} centimètre${one(v)}`)
      // (never \b after a unit: in JavaScript « è » ends a word, and « 4 mètres » would read « 4 mètresètres »)
      .replace(/(\d+(?:,\d+)?) m(?![\p{L}\d²])/gu, (m, v) => `${v} mètre${one(v)}`)
      .replace(/−/g, ' moins ')
      .replace(/(\d)\s*;\s*(?=\d)/g, '$1, ')
      .replace(/\s;\s/g, ', ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶↑]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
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
const SHORT = { cerfvolant: 'cv', passerelle: 'pa', cap: 'cap' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a button's word. */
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
    for (const [id, text] of Object.entries(talk)) {
      if (SHOWN.test(id)) continue;
      if (typeof text === 'string' && text) lines[`${SHORT[place] ?? place}-${id}`] = said(text);
      // a list of fixed sentences (one per case): each its own line
      if (Array.isArray(text))
        text.forEach((t, i) => {
          if (typeof t === 'string' && t) lines[`${SHORT[place] ?? place}-${id}-${i + 1}`] = said(t);
        });
    }
  return {
    model: 'cloud-tts',
    voice: 'fr-FR-Chirp3-HD-Puck',
    style: '',
    dir: 'calculer-un-angle',
    lines,
  };
}
