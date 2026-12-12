/**
 * The VOICE of `volume-boule-et-assemblages` (« La chocolaterie »): what Zéro SAYS (`say`, the maths written as it is
 * read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the opening
 * question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A sentence built
 * on his own numbers (a function of `talk`) is not voiced: his card shows it; nor is what the console only SHOWS (a
 * question, its how-to, a goal, a field's word, a button: `SHOWN`). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/chocolate-workshop/voice/volume-boule-et-assemblages [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';
import { bracketsSpoken } from '../../../../../../common/gameworld/kit2d/spokenMath';

const line = (say, screen = say) => ({ say, screen });

/** A fraction read aloud: « quatre tiers », « deux tiers », « un demi »; otherwise « a sur b ». PURE. */
const FRACTIONS = { '4/3': 'quatre tiers', '2/3': 'deux tiers', '1/3': 'un tiers', '1/2': 'un demi' };
const fracSpoken = (a, b) => FRACTIONS[`${a.trim()}/${b.trim()}`] ?? `${a} sur ${b}`;
/** A unit is plural from 2 on (« 1,5 centimètre », « 3 centimètres »). */
const many = (v) => (Number(v.replace(/\s/g, '').replace(',', '.')) < 2 ? '' : 's');

/** A sentence of the screen as it is SPOKEN: the formulas read aloud (« quatre tiers de pi fois r au cube »). PURE. */
export function spoken(text) {
  const math = (f) =>
    bracketsSpoken(f)
      .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, b) => ` ${fracSpoken(a, b)} `)
      .replace(/V_\{\\text\{([^}]*)\}\}/g, ' le volume du $1 ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\,(?=\d)/g, '')
      .replace(/\{,\}/g, ',')
      .replace(/\\ldots/g, ' ')
      .replace(/(\d)\s*\\pi/g, '$1 pi')
      .replace(/\\pi/g, ' pi ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\,|\\;|\\ |\\qquad|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\^3|³/g, ' au cube ')
      .replace(/\^2|²/g, ' au carré ')
      .replace(/=/g, (m, at, all) => (all.slice(0, at).includes('=') ? ', égale ' : ' égale '))
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/\bV\b/g, ' V ')
      .replace(/;/g, ',');
  // « 1) … 2) … » of a statement, outside the formulas only
  const numbered = (t) => t.replace(/(^|\s)([123])\)\s*/g, (m, sp, d) => `${sp}${['Un', 'Deux', 'Trois'][d - 1]} : `);
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : numbered(part)))
      .join('')
      .replace(/\bMme\b/g, 'Madame')
      .replace(/\b(AVANT)\b/g, (m) => m.toLowerCase())
      // units: once each (not \b — in JavaScript « è » ends a word)
      .replace(/(\d+(?:[ ,]\d+)*) cm³|(\d+(?:[ ,]\d+)*)\s*pi cm³/g, (m, a, b) =>
        a ? `${a} centimètre${many(a)} cube${many(a)}` : `${b} pi centimètres cubes`,
      )
      .replace(/cm³/g, 'centimètres cubes')
      .replace(/(\d+(?:,\d+)?) cm(?![\p{L}\d²³])/gu, (m, v) => `${v} centimètre${many(v)}`)
      .replace(/(\d+(?:,\d+)?) mL(?![\p{L}\d])/gu, (m, v) => `${v} millilitre${many(v)}`)
      .replace(/−/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/[←→↘↖↗↙↩≈✓✗▲▼▸▶…]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.?!:;])/g, '$1')
      .replace(/:\s*,/g, ':')
      .replace(/(\d): (?=\d)/g, '$1, ')
      .replace(/;/g, ',')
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
const SHORT = { moules: 'mo', temperage: 'te', guitare: 'gu', vitrine: 'vi' };

/** What the console SHOWS and Zéro does not say: a question's text, its how-to, a goal, a field's word, a button. */
const SHOWN = /(Q0?|How|Small|Btn|Field|Go)$|^goal/;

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
    dir: 'volume-boule-et-assemblages',
    lines,
  };
}
