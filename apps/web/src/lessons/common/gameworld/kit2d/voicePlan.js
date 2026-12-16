/**
 * KIT2D — WHAT ZÉRO MAY SAY IN A STAGE (SOUND.md §10). The clips of a stage are downloaded when it opens, or during the
 * ride that leads to it, so he never waits for the network to speak. Nothing is declared per lesson: a stage's lines
 * are those whose `screen` is a text of its part of the story — its sentences, its questions, every wrong answer's
 * reason —, plus the lines the kit plays by name. A line missed here is only loaded when it is said. PURE.
 */
const KIT_RUN = ['kit-ok', 'kit-rebound', 'kit-found', 'kit-runHint'];
const KIT_PLACE = ['kit-typeNumber', 'kit-numberOff', 'kit-copyEmpty', 'kit-copyOk'];
/** A copy's verdict, in pieces (`feedback.js` › `copyVoice`): the usual ones. */
const COPY = [
  ...[1, 2, 3].map((n) => `copy-bad-${n}`),
  ...[1, 2, 3, 4].map((n) => `copy-row-${n}`),
  ...[2, 3, 4].map((n) => `copy-and-${n}`),
  'copy-fault',
];

/** The ids of the lines the stage `id` may play, the first ones he says first, each once. */
export function stageLines(X, id, lines) {
  const byScreen = new Map();
  for (const [k, l] of Object.entries(lines)) if (l.screen) byScreen.set(l.screen, k);
  const out = new Set();
  const named = (...ids) => ids.forEach((k) => lines[k] && out.add(k));
  const startingWith = (head) => named(...Object.keys(lines).filter((k) => k.startsWith(head)));
  const said = (v, depth = 0) => {
    if (typeof v === 'string') {
      if (byScreen.has(v)) out.add(byScreen.get(v));
    } else if (v && typeof v === 'object' && depth < 14) Object.values(v).forEach((x) => said(x, depth + 1));
  };
  const place = X.places?.find((p) => p.id === id);
  if (id === 'intro') named('hello', 'hook', 'hook-after', 'kit-hookAfter');
  else if (id === 'hook') {
    named('hook', 'hook-after', 'kit-hookAfter');
    named('check-intro', 'check-q1'); // what follows at once
  } else if (id === 'check' || id === 'rush') {
    if (id === 'check') named('check-intro');
    named(`${id}-q1`, ...KIT_RUN);
    startingWith(`${id}-q`);
    said(X[id]);
    if (id === 'rush') {
      named('rush-copy', 'kit-end', ...KIT_PLACE);
      said(X.hook?.problem);
      named(...COPY);
    }
  } else if (place) {
    said(X.talk?.[id]);
    said(place);
    if (place.key) startingWith(`win-${place.key}-`);
    named(...KIT_PLACE, ...COPY);
  }
  return [...out];
}
