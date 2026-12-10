/**
 * The VOICE of `pourcentage-d-evolution` (« Les affiches du vernissage »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers is not voiced (his card shows it). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/affiches-du-vernissage/voice/pourcentage-d-evolution [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, ' $1 sur $2 ')
      .replace(/\\,\\%/g, ' pour cent ')
      .replace(/\\%/g, ' pour cent ')
      .replace(/\{,\}/g, ',')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\mapsto/g, ' donne ')
      .replace(/\\Longleftrightarrow/g, ' revient à ')
      .replace(/\\text\{([^}]*)\}/g, ' $1 ')
      .replace(/\\left|\\right/g, '')
      .replace(/\\[,;:!]|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/(\d),(\d+)x\b/g, '$1,$2 x')
      .replace(/\s*=\s*\?/g, ' égale combien ')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/-/g, ' moins ')
      .replace(/\?/g, ' ');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
    .join('')
    .replace(/(\d)[\s  ]cm\b/g, '$1 centimètres')
    .replace(/(\d)[\s  ]€/g, '$1 euros')
    .replace(/€/g, 'euros')
    .replace(/\b2e\b/g, 'deuxième')
    .replace(/\b([3-6])e\b/g, '$1ème')
    .replace(/Mme/g, 'Madame')
    .replace(/[←→↘↖↗↙≈✓✗▶]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/:\s*([,.:])/g, '$1')
    .trim();
}
const said = (screen) => line(spoken(screen), screen);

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
  const short = { repro: 're', papeterie: 'pa', traceur: 'tr' };
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (
        typeof text === 'string' &&
        text &&
        !/^(goal|launch|how|overlayHow|pct2Pick|pay$|up$|down$)/.test(id) &&
        !/(Small|Q)$/.test(id)
      )
        lines[`${short[place] ?? place}-${id}`] = said(text);
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'pourcentage-d-evolution', lines };
}
