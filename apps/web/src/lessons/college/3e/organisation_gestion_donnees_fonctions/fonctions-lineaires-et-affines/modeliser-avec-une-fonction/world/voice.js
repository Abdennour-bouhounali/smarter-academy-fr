/**
 * The VOICE of `modeliser-avec-une-fonction` (« En route pour la fête »): what Zéro SAYS (`say`, the maths written as
 * it is read aloud) and what his card SHOWS (`screen`), per line id — every FIXED sentence of the story: the title, the
 * opening question, the check-up's and the last round's questions, the windows' blocks, the places' sentences. A
 * sentence built on his own numbers is not voiced (his card shows it). Generated offline, never in the browser:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js \
 *     --out apps/web/public/sounds/party-road/voice/modeliser-avec-une-fonction [--count]
 * (`--count` makes nothing: the lines and the characters it would send — Cloud TTS, free under 1 M a month).
 */
import { feedbackLines } from '../../../../../../common/gameworld/kit2d/feedback';

const line = (say, screen = say) => ({ say, screen });

/** A sentence of the screen as it is SPOKEN: the formulas read aloud, the signs said, no emoji. PURE. */
export function spoken(text) {
  const math = (f) =>
    f
      .replace(/\{,\}/g, ',')
      .replace(/\{\?\}/g, ' combien ')
      .replace(/\\times/g, ' fois ')
      .replace(/\\div/g, ' divisé par ')
      .replace(/\\approx/g, ' environ ')
      .replace(/\\Rightarrow/g, ' donc ')
      .replace(/\\qquad|\\quad|\\[,;:!]/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\b([a-wyzA-Z])\(([^()]+)\)/g, ' $1 de $2 ')
      .replace(/(\d|x)\(([^()]+)\)/g, '$1 fois, entre parenthèses, $2,')
      .replace(/(\d)x\b/g, '$1 x')
      .replace(/\((\d+)\s*;\s*(\d+)\)/g, ' $1 ; $2 ')
      .replace(/\s*=\s*combien/g, ' égale combien')
      .replace(/=/g, ' égale ')
      .replace(/\+/g, ' plus ')
      .replace(/(^|\s)-\s*(\d)/g, '$1moins $2')
      .replace(/-/g, ' moins ');
  return text
    .split(/(\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? math(part.slice(1, -1)) : part))
    .join('')
    .replace(/←\s*→/g, 'Les flèches du clavier')
    .replace(/(\d)[\s  ]?cm²/g, '$1 centimètres carrés')
    .replace(/(\d)[\s  ]?m²/g, '$1 mètres carrés')
    .replace(/(\d|\bx)[\s ]km(?![\wà-ÿ])/g, '$1 kilomètres')
    .replace(/(\d|\bx)[\s ]cm(?![\wà-ÿ])/g, '$1 centimètres')
    .replace(/(\d|\bx)[\s ]m(?![\wà-ÿ])/g, '$1 mètres')
    .replace(/(\d|\bx)[\s ]h(?![\wà-ÿ])/g, '$1 heures')
    .replace(/(\d)[\s ]€/g, '$1 euros')
    .replace(/[←→↘↖↗↙≈✓✗▸]/g, ' ')
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    .replace(/[«»]/g, '')
    .replace(/[\s  ]+/g, ' ')
    .replace(/ ([,.:;?!])/g, '$1')
    .replace(/,([.;:?!])/g, '$1')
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
  const short = { taxi: 'tx', piste: 'pi', invites: 'in', bougies: 'bo' };
  for (const [place, talk] of Object.entries(X.talk ?? {}))
    for (const [id, text] of Object.entries(talk))
      if (typeof text === 'string' && text) lines[`${short[place] ?? place}-${id}`] = said(text);
  for (const p of X.places) {
    const list = p.set?.errands ?? p.set?.wishes ?? [];
    list.forEach((o, k) => {
      if (o.say) lines[`${short[p.id]}-ask${k + 1}`] = said(o.say);
      if (o.thanks) lines[`${short[p.id]}-thanks${k + 1}`] = said(o.thanks);
    });
  }
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'modeliser-avec-une-fonction', lines };
}
