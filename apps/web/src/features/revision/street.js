/**
 * « LA RUE DU CHAPITRE » — the student's chapter summary (owner, 2026-12-10: proposition C, « the title of the lesson is
 * more important » than its story name; REVISION_PAGE.md §5). PURE: what the street shows and what its games deal,
 * tested by street.test.js. The screen is `ChapterStreet.jsx`.
 *
 * The street is the chapter's quay (« Le port », 2026-12-17): ONE HOUSE PER LESSON in the chapter's order, its sign the
 * lesson's title, in its shop window the lesson's ideas (its knowledge sheets, `memo.rule` items), each plate marked by
 * what HIS deck's trays say of that idea. A lesson he may not open, or not written yet, is a shop with its shutter down: its title, no idea.
 */

/** The stage the quay is drawn on (`hub/PortStage`), and the houses' own frame on it. */
const STAGE_W = 1258;
const SIDE = 36;
const GAP = 12;
const TOP = 104; // the highest roof, under the head
const GROUND = 574; // the quay's floor (`hub/portArt.js › QUAY_Y`): the houses stand on it
const LIGHT = 1060; // the lighthouse stands right of it, when the chapter leaves it room (three lessons or fewer)
/**
 * A house, from its roof down: its sign (the lesson's title), its window under the awning (`pane`), its door and what is
 * written beside it.
 */
export const SHOP = {
  height: GROUND - TOP,
  roof: 34,
  sign: { top: 41, height: 56 },
  pane: { top: 104, bottom: 408 },
  awning: 27,
  door: 62,
};

/**
 * Where the houses of a chapter stand, for lessons holding `counts[i]` ideas each: every house's left edge and width, and
 * the plates of its window (in the house's own frame). ONE plate a row, the window's whole width, so a formula holds on
 * one line; `narrow` (five houses or more): a formula that no longer holds leaves its place to the idea's name.
 * @returns {{ shops: { x:number, w:number, narrow:boolean, windows: { x:number, y:number, w:number, h:number }[] }[],
 *   light: boolean }}
 */
export function streetLayout(counts) {
  const n = Math.max(1, counts.length);
  const light = n <= 3;
  const right = light ? LIGHT : STAGE_W - SIDE;
  const w = Math.min(330, Math.floor((right - SIDE - (n - 1) * GAP) / n));
  const left = Math.round((SIDE + right - (n * w + (n - 1) * GAP)) / 2);
  const room = { top: SHOP.pane.top + SHOP.awning, bottom: SHOP.pane.bottom - 8 };
  const shops = counts.map((count, i) => {
    const rows = Math.max(1, count);
    const h = Math.min(98, Math.floor((room.bottom - room.top - (rows - 1) * 8) / rows));
    const free = room.bottom - room.top - rows * h - (rows - 1) * 8;
    const windows = Array.from({ length: count }, (_, k) => ({
      x: 18,
      y: Math.round(room.top + free / 2 + k * (h + 8)),
      w: w - 36,
      h,
    }));
    return { x: left + i * (w + GAP), w, narrow: w < 260, windows };
  });
  return { shops, light, top: TOP, ground: GROUND, height: SHOP.height };
}

/**
 * What a lesson's shop is: `open` (its windows show), `soon` (not written yet: no world or no sheets), `hidden` (his
 * teacher hid it, or it is closed to him).
 */
export function shopKind({ written, open, hidden }) {
  if (!written) return 'soon';
  if (hidden) return 'hidden';
  return open ? 'open' : 'soon';
}

/**
 * What HIS deck says of each idea of a lesson: `k` « Je sais » (every card of its stop in « Je sais »), `a` « À revoir »
 * (a card of its stop in « À revoir »), `u` not yet (the rest). A stop is the idea's when it names it (`stop.idea`, an
 * own deck may), else by its place, when the deck has one stop per idea (a deck read from the revision page always does).
 * @param {string[]} ideaIds  the ids of the lesson's ideas, in order
 * @param {{ stops: { idea?: string, cards: { id: string }[] }[] }|null} deck  the deck ready to play (`prepareDeck`)
 * @param {{ known: string[], again: string[] }} piles  his trays (`readDeck`)
 * @returns {('k'|'a'|'u')[]}
 */
export function ideaStates(ideaIds, deck, piles) {
  const stops = deck?.stops ?? [];
  const byPlace = stops.length === ideaIds.length;
  return ideaIds.map((id, k) => {
    const stop = stops.find((s) => s.idea === id) ?? (byPlace ? stops[k] : null);
    const ids = stop?.cards.map((c) => c.id) ?? [];
    if (!ids.length) return 'u';
    if (ids.some((c) => piles.again.includes(c))) return 'a';
    return ids.every((c) => piles.known.includes(c)) ? 'k' : 'u';
  });
}

/** The stop of the deck an idea opens on (`?arret=`, 1-based), or null when the deck does not say. */
export function stopOfIdea(ideaIds, deck, k) {
  const stops = deck?.stops ?? [];
  const named = stops.findIndex((s) => s.idea === ideaIds[k]);
  if (named >= 0) return named + 1;
  return stops.length === ideaIds.length ? k + 1 : null;
}

/** A formula's plain text, to compare two windows (« f(x) = ax + b » in two lessons is not a clue to find an intruder). */
const bare = (tex) =>
  String(tex ?? '')
    .replace(/\\textcolor\{[^}]*\}/g, '')
    .replace(/[\s{}]/g, '');

/**
 * « Trouve les intrus » — in every open shop of two ideas or more, one window is replaced by an idea of ANOTHER such
 * shop, dealt anew at each game. The shops are taken in a ring (a new order each game): each one's intruder is the
 * idea the next one LOSES, so no idea is ever shown twice (a twin would be a clue that is not mathematics). An idea
 * whose formula is one its host already shows is never its intruder there. Needs two such shops; {} when no deal holds.
 * @param {{ id: string, ideas: { id: string, chip: string }[] }[]} shops  the OPEN shops, in the street's order
 * @returns {{ [shopId: string]: { at: number, from: string, idea: object } }}
 */
export function dealIntruders(shops, random = Math.random) {
  const hosts = shops.filter((s) => s.ideas.length >= 2);
  if (hosts.length < 2) return {};
  const own = new Map(hosts.map((h) => [h.id, new Set(h.ideas.map((idea) => bare(idea.chip)))]));
  for (let attempt = 0; attempt < 60; attempt++) {
    const ring = shuffled(hosts, random).map((o) => o.item);
    const slots = ring.map((h) => Math.floor(random() * h.ideas.length));
    const deal = {};
    const holds = ring.every((host, j) => {
      const k = (j + 1) % ring.length;
      const idea = ring[k].ideas[slots[k]];
      deal[host.id] = { at: slots[j], from: ring[k].id, idea };
      return !own.get(host.id).has(bare(idea.chip));
    });
    if (holds) return deal;
  }
  return {};
}

/**
 * The steps of an idea's method, cut from the sentence the lesson writes for the brevet (`memo.exam`) at its commas
 * and its « puis » — never inside a quotation « … » or a formula $…$. It is a game only when every piece is a step he
 * does (« je … », « j’… »: « au numérateur ou au dénominateur » completes a step, it is not one) and there are three
 * at least (two would be a coin toss); else null, and the sentence is shown whole.
 */
export function methodSteps(exam) {
  const kept = [];
  const hidden = String(exam ?? '').replace(/«[^»]*»|\$[^$]*\$/g, (run) => `\uE000${kept.push(run) - 1}\uE000`);
  const steps = hidden
    // a comma followed by a quotation or a formula lists them: it cuts no step
    .split(/,\s*(?:puis\s+)?(?!\s*\uE000)|\s+puis\s+/)
    .map((s) => s.replace(/\uE000(\d+)\uE000/g, (_, k) => kept[Number(k)]).trim())
    .filter(Boolean);
  if (steps.length < 3 || !steps.every((s) => /^j(?:e\s|[’'])/i.test(s))) return null;
  return steps.map((s) => s[0].toUpperCase() + s.slice(1));
}

/** Things dealt in a new order (choices, the steps of a method): `[{ item, index }]`. */
export function shuffled(list, random = Math.random) {
  const order = list.map((item, index) => ({ item, index }));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // a « mixed » order that is the right one is no game: turn it once more
  if (order.length > 1 && order.every((o, k) => o.index === k)) order.push(order.shift());
  return order;
}

/**
 * The chapter « Je m'entraîne » opens: among the chapters of his class that have a summary, the one of the lesson he
 * played last; else the first one of the year. `units`: his class's chapters in the year's order, each with
 * `{ unit, summary, last }` — `last` the most recent visit of any of its lessons (0: never).
 */
export function chapterToRevise(units) {
  const withSummary = units.filter((u) => u.summary);
  if (!withSummary.length) return null;
  const recent = withSummary.filter((u) => u.last > 0).sort((a, b) => b.last - a.last)[0];
  return (recent ?? withSummary[0]).unit;
}

// ---------------------------------------------------------------------------------------------------------------
// « Le défi du chapitre » — the lab's programme problem(s) of THIS chapter, a stall on the street's pavement
// (THINKING_LAB.md §8quater, integration phase 5). Shown only when the lab is on and its home lists such a problem.

/** The programme problems of the chapter (`unitCode` is the curriculum unit's code, the street's `unit.id`). */
export function chapterChallenges(programme, unit) {
  const code = unit?.code ?? unit?.id;
  if (!code || !Array.isArray(programme)) return [];
  return programme.filter((p) => p && p.id != null && p.unitCode === code);
}

const STALL_ORDER = { trying: 0, postponed: 1, open: 2, locked: 3, solved: 4, learned: 5 };

/**
 * The one problem the stall shows: the one he is on, else one put aside, else one to solve, else the first; `others`:
 * how many more the chapter has (they are in the lab's « Les défis du programme »). null when the chapter has none.
 */
export function stallChallenge(challenges) {
  if (!challenges?.length) return null;
  const rank = (p) => STALL_ORDER[p.status] ?? STALL_ORDER.open;
  const challenge = challenges.reduce((best, p) => (rank(p) < rank(best) ? p : best), challenges[0]);
  return { challenge, others: challenges.length - 1 };
}

/** The stall's raft on the water (stage 1258 × 712), on the line of Zéro's boat and of his words. */
export const STALL = { w: 284, h: 72, top: 630, edge: 18 };
export const BUBBLE_W = 480;
const HULL = 66; // half of Zéro's boat

/**
 * Where Zéro's words and the stall float when his boat is at `x` (its middle): the three share the water and never meet.
 * His words are on his right when they hold there, else on his left; the stall takes the end of the water that stays
 * clear of both, the words moved to his other side only when neither end is.
 * @returns {{ bubble: number, stall: 'left'|'right'|null }}
 */
export function pavement(x, withStall) {
  const right = x + HULL + 12;
  const left = x - HULL - 12 - BUBBLE_W;
  const holds = (bubble) => bubble >= STALL.edge && bubble + BUBBLE_W <= STAGE_W - STALL.edge;
  const usual = holds(right) ? right : Math.max(STALL.edge, left);
  if (!withStall) return { bubble: usual, stall: null };
  const stallLeftEnd = STALL.edge + STALL.w + 12; // the left stall's right edge, and a gap
  const stallRightStart = STAGE_W - STALL.edge - STALL.w - 12;
  for (const bubble of [usual, usual === right ? left : right]) {
    if (!holds(bubble)) continue;
    const from = Math.min(bubble, x - HULL);
    const to = Math.max(bubble + BUBBLE_W, x + HULL);
    if (to <= stallRightStart) return { bubble, stall: 'right' };
    if (from >= stallLeftEnd) return { bubble, stall: 'left' };
  }
  return { bubble: usual, stall: 'right' };
}
