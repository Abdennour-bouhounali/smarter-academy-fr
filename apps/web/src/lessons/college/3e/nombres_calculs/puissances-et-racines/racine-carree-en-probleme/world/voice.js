/**
 * The VOICE of `racine-carree-en-probleme` (« Le stand du club sciences »): what Zéro SAYS (`say`, the maths written
 * as it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title,
 * the opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers is not voiced (his card shows it). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/science-stand/voice/racine-carree-en-probleme [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\\sqrt\{([^}]*)\}/g, ' racine de $1 ')
      .replace(/\^\{?2\}?/g, ' au carré ')
      .replace(/\{,\}/g, ',')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\Rightarrow/g, ' donc ')
      .replace(/\\ldots|\\dots/g, ' ')
      .replace(/\\[,;:!]|\\quad/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\[([A-Z])([A-Z])\]/g, ' le segment $1 $2 ')
      .replace(/\b([A-Z])([A-Z])\b/g, ' $1 $2 ')
      .replace(/\b([A-Z])([A-Z])([A-Z])\b/g, ' $1 $2 $3 ')
      .replace(/\s*=\s*\?/g, ' égale combien ')
      .replace(/=/g, ' égale ')
      .replace(/</g, ' inférieur à ')
      .replace(/>/g, ' supérieur à ')
      .replace(/\+/g, ' plus ')
      .replace(/(\d)\s*-\s*(\d)/g, '$1 moins $2')
      .replace(/ - /g, ' moins ');
  return (
    text
      .split(/(\$[^$]*\$)/)
      .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
      .join('')
      // « cm² » before « m² », and « m » only when no letter follows: « 196 m² » was
      // said « 196 mètresètres carrés » (the m of « mètres carrés » taken again).
      .replace(/cm²/g, 'centimètres carrés')
      .replace(/m²/g, 'mètres carrés')
      .replace(/(\d) m(?!\p{L})/gu, '$1 mètres')
      .replace(/(\d) cm\b/g, '$1 centimètres')
      .replace(/[←→↘↖↗↙≈✓✗]/g, ' ')
      .replace(/\p{Extended_Pictographic}️?/gu, ' ')
      .replace(/[«»]/g, '')
      .replace(/[\s  ]+/g, ' ')
      .replace(/ ([,.:;?!])/g, '$1')
      .trim()
  );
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
  const short = { panneau: 'pa', hauban: 'ha', decoupe: 'de' };
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text) lines[`${short[place] ?? place}-${id}`] = said(text);
  for (const p of X.places)
    (p.set?.orders ?? []).forEach((o, k) => {
      if (o.say) lines[`${short[p.id]}-order${k + 1}`] = said(o.say);
      if (o.thanks) lines[`${short[p.id]}-thanks${k + 1}`] = said(o.thanks);
    });
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'racine-carree-en-probleme', lines };
}
