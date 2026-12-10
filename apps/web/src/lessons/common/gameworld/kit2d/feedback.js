/**
 * KIT2D — THE FEEDBACK ZÉRO SAYS ALOUD (owner, 2026-12-09: « across all lessons : the feedback must be read »). A card
 * is voiced when its text is a line's `screen` (`frame.js` › `V.byScreen`), so every FIXED feedback sentence is named
 * here once: the kit's own (`KIT_SAY`, used by world2d / testRun / place / copy, so the screen and the line never
 * drift apart) and the lesson's — every `why` of its story and every wrong answer's reason `[text, why]`. A copy's
 * verdict on wrong holes (« 2 cases ne vont pas : relis la ligne 3 et la ligne 5 ») is said in pieces (`copyVoice`).
 * A sentence built on his own numbers (a function) has no line and stays text. PURE: the voice generator bundles it.
 */
export const KIT_SAY = {
  ok: 'Bonne réponse ! On repart.',
  rebound: 'Rebond ! Bien repris.',
  found: 'Trouvé ! On repart.',
  end: 'Bravo, tu as fini la leçon !',
  hookAfter: 'Noté ! On verra à la fin si tu avais raison.',
  runHint: 'Les colis roulent avec toi : prends ton temps. Place-toi dessous et saute pour attraper ta réponse !',
  typeNumber: 'Tape un nombre : le clavier écrit dans la case.',
  numberOff: 'Ce nombre ne colle pas. Regarde la scène, puis corrige ta case.',
  copyEmpty: 'Complète toute la copie avant de la vérifier : chaque case compte au brevet.',
  copyOk: 'Copie parfaite : c’est exactement ce qu’un correcteur attend.',
};

/** The most holes, and the highest line number, a copy's verdict has a spoken piece for. */
const MAX = 12;

/** The sentence when some holes are wrong (`rows`: the line numbers, from 1). PURE. */
export const wrongSentence = (n, rows) =>
  `${n === 1 ? 'Une case ne va pas' : `${n} cases ne vont pas`} : relis la ligne ${rows.join(' et la ligne ')}. Un correcteur ne lui donnerait pas les points.`;

/** The line ids that SAY `wrongSentence(n, rows)` one after the other. PURE. */
export const copyVoice = (n, rows) =>
  n > MAX || rows.some((r) => r > MAX)
    ? []
    : [`copy-bad-${n}`, ...rows.map((r, i) => (i ? `copy-and-${r}` : `copy-row-${r}`)), 'copy-fault'];

/** Every fixed feedback text of a story: its `why`s and its wrong answers' reasons, each once, in order. PURE. */
export function feedbackTexts(X) {
  const seen = new Set();
  const add = (t) => typeof t === 'string' && t.trim() && seen.add(t);
  const walk = (v, depth) => {
    if (!v || typeof v !== 'object' || depth > 12) return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
    add(v.why);
    if (Array.isArray(v.wrong)) v.wrong.forEach((p) => Array.isArray(p) && add(p[1]));
    Object.values(v).forEach((x) => walk(x, depth + 1));
  };
  walk(X, 0);
  return [...seen];
}

/**
 * THE FEEDBACK LINES of a story, `{ id: { say, screen? } }`: the kit's sentences, the story's reasons, the pieces of a
 * copy's verdict — `spoken` is the lesson's own reader (its formulas read aloud). PURE.
 */
export function feedbackLines(X, spoken) {
  const lines = {};
  // a sign left outside a formula in a reason (« le + 4 ») is said too
  const aloud = (t) =>
    spoken(t)
      .replace(/\+/g, ' plus ')
      .replace(/[−-](?=\s*\d)/g, ' moins ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/=/g, ' égale ')
      .replace(/\s+/g, ' ')
      .replace(/ ([,.:?!])/g, '$1')
      .trim();
  const said = (t) => ({ say: aloud(t), screen: t });
  for (const [k, t] of Object.entries(KIT_SAY)) lines[`kit-${k}`] = said(t);
  if (X.hook?.after) delete lines['kit-hookAfter']; // the lesson's own sentence, voiced by the lesson
  feedbackTexts(X).forEach((t, i) => {
    lines[`why-${i + 1}`] = said(t);
  });
  for (let n = 1; n <= MAX; n += 1) {
    // each piece's `screen` is the part of the card it reads (never a whole card: played by name only); no piece
    // is a bare number (a one-word clip comes out nearly empty)
    const bad = n === 1 ? 'Une case ne va pas' : `${n} cases ne vont pas`;
    lines[`copy-bad-${n}`] = { say: `${bad}.`, screen: bad };
    lines[`copy-row-${n}`] = { say: `Relis la ligne ${n}`, screen: `relis la ligne ${n}` };
    lines[`copy-and-${n}`] = { say: `et la ligne ${n}`, screen: `et la ligne ${n}` };
  }
  lines['copy-fault'] = {
    say: 'Un correcteur ne lui donnerait pas les points.',
    screen: 'Un correcteur ne lui donnerait pas les points.',
  };
  return lines;
}
