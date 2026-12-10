/**
 * THE REVISION DECK — the student's « Révision » (owner, 2026-12-09: ONE mode, slides; 2026-12-10: « mix of A and B » —
 * the round of stops of « La tournée » with the cards of « Les cartes »; REVISION_PAGE.md §4). PURE.
 *
 * A deck is a ROAD of stops, one idea of the lesson each; a stop is a small pile of cards in a fixed rhythm:
 *   `rule`    front: a question to remember · back: the rule, its formula on one line
 *   `brevet`  front: a situation and its questions, as on the brevet · back: the copy (justify, calculate, conclude)
 *   `trap`    front: a tempting mistake · back: why it is wrong
 *   `type`    « À toi »: a number he TYPES · `pick`: a choice among options dealt anew at each display
 * A card he turns himself (`rule`, `brevet`, `trap`) he then sorts: « Je sais » or « À revoir ». A card he answers
 * (`type`, `pick`) turns only when he is right; a wrong answer gets ITS reason and never the right answer.
 *
 * A lesson writes its own deck in `deck.js` beside its pack (`export const DECK = { stops }`, found by its folder's
 * name — no list names a lesson); a lesson without one gets a deck READ from its revision page (`deckFromRevision`).
 */

const OWN = import.meta.glob('../../lessons/college/*/*/*/*/deck.js');
const ownLoader = (lessonId) => {
  const key = Object.keys(OWN).find((path) => path.endsWith(`/${lessonId}/deck.js`));
  return key ? OWN[key] : null;
};
/** Has this lesson a deck of its own (`deck.js` in its folder)? */
export const hasOwnDeck = (lessonId) => Boolean(ownLoader(lessonId));
/** @returns {Promise<object|null>} the lesson's own deck, or null. */
export const loadOwnDeck = (lessonId) => {
  const load = ownLoader(lessonId);
  return load ? load().then((m) => m.DECK ?? null) : Promise.resolve(null);
};

/** The cards a student TURNS himself, then sorts; the others he answers. */
export const isTurned = (card) => card.kind === 'rule' || card.kind === 'brevet' || card.kind === 'trap';

const NB = ' ';
const lineOf = (item) => item.p ?? item.concl ?? item.formula ?? (item.list ?? item.steps ?? []).join(' ; ');
const short = (text, max = 26) => {
  const plain = String(text)
    .replace(/\$[^$]*\$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length <= max ? plain : `${plain.slice(0, max - 1).trimEnd()}…`;
};

/**
 * A deck READ from a revision page (`{ steps, quiz }`, REVISION_PAGE.md §2): one stop per rule of its step « La leçon »,
 * with the example that follows it, one trap of its step « Les pièges » and the quiz questions dealt in turn.
 */
export function deckFromRevision(data) {
  const blocks = (id) => data?.steps?.find((s) => s.id === id)?.blocks ?? [];
  const lesson = blocks('lesson');
  const traps = blocks('traps').filter((b) => b.kind === 'trap');
  const quiz = data?.quiz ?? [];
  const rules = lesson.map((b, i) => ({ b, i })).filter(({ b }) => b.kind === 'rule');
  const stops = rules.map(({ b: rule, i }, j) => {
    const formula = rule.body.find((x) => x.formula)?.formula ?? null;
    const cards = [
      {
        kind: 'rule',
        ask: `Que dit la règle « ${rule.tag} »${NB}?`,
        body: rule.body.filter((x) => !x.formula).map(lineOf),
        formula,
      },
    ];
    const example = lesson[i + 1]?.kind === 'example' ? lesson[i + 1] : null;
    if (example) {
      const lines = example.body.map(lineOf);
      cards.push({
        kind: 'brevet',
        tag: example.tag ?? 'Exemple',
        ask: [lines[0]],
        lines: lines.slice(1).length ? lines.slice(1) : lines,
      });
    }
    const trap = traps[j];
    if (trap) {
      const lines = trap.body.map(lineOf);
      cards.push({ kind: 'trap', ask: lines[0], why: lines.slice(1).length ? lines.slice(1) : lines });
    }
    quiz.forEach((q, k) => {
      if (k % rules.length !== j) return;
      cards.push({ kind: 'pick', ask: q.q, options: q.options, correct: q.correct, ok: q.why });
    });
    return { id: `r${j + 1}`, name: short(rule.tag), title: rule.tag, cards };
  });
  return { stops };
}

/** A deck ready to play: every card knows its stop and has an id (`<stop>:<n>`). */
export function prepareDeck(deck) {
  const stops = (deck?.stops ?? []).map((stop, s) => ({
    ...stop,
    index: s,
    cards: stop.cards.map((card, k) => ({ ...card, id: `${stop.id}:${k}`, stop: s, n: k })),
  }));
  return { stops, cards: stops.flatMap((stop) => stop.cards) };
}

/** A number as a student types it in French: « 7,5 », « − 3 », « 1 200 ». NaN when it is not one. */
export function readNumber(text) {
  const clean = String(text ?? '')
    .replace(/[\s  ]/g, '')
    .replace(/[−–]/g, '-')
    .replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

const MISS = 'Pas encore. Relis la carte de la règle de cet arrêt, puis essaie encore.';
/**
 * Judges an answer: `{ ok, why, empty }`. `value` is the text typed (`type`) or the index of the option picked (`pick`,
 * the index in the card's own list, not on the screen). A wrong answer's `why` is the reason of THAT answer when the
 * card wrote one (`wrong`), else the card's `miss`: never the right answer.
 */
export function judge(card, value) {
  if (card.kind === 'type') {
    const v = readNumber(value);
    if (Number.isNaN(v)) return { ok: false, empty: true, why: 'Tape un nombre, avec le clavier.' };
    if (Math.abs(v - card.answer) < 1e-9) return { ok: true, why: card.ok ?? 'C’est juste.' };
    const own = (card.wrong ?? []).find((w) => Math.abs(w.is - v) < 1e-9);
    return { ok: false, why: own?.why ?? card.miss ?? MISS };
  }
  if (card.kind === 'pick') {
    if (value === card.correct) return { ok: true, why: card.ok ?? 'C’est juste.' };
    return { ok: false, why: card.wrong?.[value] ?? card.miss ?? MISS };
  }
  return { ok: true, why: '' };
}

/** The options of a `pick` card dealt in a new order: `[{ text, index }]`. `random` is injected by the tests. */
export function deal(card, random = Math.random) {
  const order = card.options.map((text, index) => ({ text, index }));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/* ---------- where he is: kept in HIS browser, nothing is sent (REVISION_PAGE.md §3) ---------- */
const storageKey = (lessonId) => `sa:revision:${lessonId}:deck`;
const EMPTY = { known: [], again: [] };
export function readDeck(lessonId) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(lessonId)));
    return saved && Array.isArray(saved.known) && Array.isArray(saved.again) ? saved : EMPTY;
  } catch {
    return EMPTY;
  }
}
export function writeDeck(lessonId, state) {
  try {
    localStorage.setItem(storageKey(lessonId), JSON.stringify({ known: state.known, again: state.again }));
  } catch {
    /* a private window: the piles last as long as the page */
  }
}
/** A card sorted: it leaves the other pile. */
export function sortCard(state, id, pile) {
  const other = pile === 'known' ? 'again' : 'known';
  return {
    ...state,
    [pile]: state[pile].includes(id) ? state[pile] : [...state[pile], id],
    [other]: state[other].filter((x) => x !== id),
  };
}
/** What a door says of a deck: the cards of TODAY's deck he knows, those to see again, the total. */
export function deckProgress(prepared, state) {
  const ids = new Set(prepared.cards.map((c) => c.id));
  return {
    total: ids.size,
    known: state.known.filter((id) => ids.has(id)).length,
    again: state.again.filter((id) => ids.has(id)).length,
  };
}
