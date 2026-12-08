/**
 * THE SCENE KIND `warmup` of « Le monde réglable » — « L’ÉCHAUFFEMENT », the prerequisite test played as a ride
 * (owner, 2026-12-03): Zéro rolls on a road of THREE LANES (top, middle, bottom), the question is on top, three answers
 * come to him, one per lane; he rides through one. PURE rules, tested by `warmup.test.js`; the drawing is
 * `WarmupScene.jsx`. It is NEVER evidence: it only tells the student what to revise, with the lesson that teaches it.
 *
 *   spec = { kind: 'warmup', items: [ITEM, …], skills: { <id>: SKILL } }
 *   ITEM  = { skill, q, o: [3 answers], a (index of the right one), why, no?: [what is wrong with each answer] }
 *   SKILL = { name, recall, ex?, more: [ITEM without skill, …], lesson?: { title, path } }
 *
 * One question per item. A lane that is not the right one: the world says what is wrong with HIS choice (`no[i]`, or
 * the skill's reminder), never the right answer; the skill is marked « à revoir » and ONE other question of the same
 * skill comes (`more`), whatever he answers to it.
 */

export function checkWarmup(spec) {
  const fail = (why) => {
    throw new Error(`tunable warmup: ${why}`);
  };
  if (!Array.isArray(spec?.items) || spec.items.length < 2) fail('at least two questions');
  const item = (it, where) => {
    if (typeof it.q !== 'string' || !it.q) fail(`${where}: a question`);
    if (!Array.isArray(it.o) || it.o.length !== 3 || new Set(it.o).size !== 3)
      fail(`${where}: three different answers`);
    if (![0, 1, 2].includes(it.a)) fail(`${where}: the index of the right answer`);
  };
  spec.items.forEach((it, i) => {
    item(it, `question ${i + 1}`);
    const s = spec.skills?.[it.skill];
    if (!s?.name || !s.recall) fail(`question ${i + 1}: its skill « ${it.skill} » has a name and a reminder`);
    if (!Array.isArray(s.more) || !s.more.length) fail(`skill « ${it.skill} »: another question for a second try`);
    s.more.forEach((m, j) => item(m, `skill « ${it.skill} », other question ${j + 1}`));
    if (s.lesson && (!s.lesson.title || !/^\//.test(s.lesson.path ?? '')))
      fail(`skill « ${it.skill} »: its lesson's link`);
  });
  return spec;
}

/** The three lanes of a question, dealt anew (`random`): → { q, lanes: [{ t, src }], right } — `src` its index in `o`. */
export function deal(item, random = Math.random) {
  const order = [0, 1, 2];
  for (let i = 2; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { q: item.q, lanes: order.map((src) => ({ t: item.o[src], src })), right: order.indexOf(item.a) };
}

/** A run of the warm-up: where he is, what he missed. */
export const start = (spec) => ({
  i: 0,
  second: false,
  weak: [],
  miss: 0,
  used: {},
  over: false,
  count: spec.items.length,
});

/** The question in play (an item of the list, or the skill's other question on a second try). */
export function current(spec, run) {
  const base = spec.items[run.i];
  if (!run.second) return base;
  const more = spec.skills[base.skill].more;
  return { ...more[(run.used[base.skill] ?? 0) % more.length], skill: base.skill };
}

/**
 * He rode through the lane whose answer is `src` (its index in the item's `o`). → { run, ok, say } — `say` what the
 * world tells him: why it is right, or what is wrong with HIS choice (never the right answer).
 */
export function answer(spec, run, src) {
  const it = current(spec, run);
  const skill = spec.skills[it.skill];
  const ok = src === it.a;
  const next = { ...run, used: { ...run.used } };
  let say;
  if (ok) say = it.why ?? 'C’est ça.';
  else {
    say = it.no?.[src] ?? skill.recall;
    next.miss += 1;
    if (!next.weak.includes(it.skill)) next.weak = [...next.weak, it.skill];
  }
  if (!ok && !run.second) {
    next.second = true;
    next.used[it.skill] = (next.used[it.skill] ?? -1) + 1;
  } else {
    next.second = false;
    next.i += 1;
    next.over = next.i >= spec.items.length;
  }
  return { run: next, ok, say };
}

/** The end card's lines, one per skill asked, in the order met: acquired or to revise, its reminder, its lesson. */
export function report(spec, run) {
  const seen = [];
  spec.items.forEach((it) => seen.includes(it.skill) || seen.push(it.skill));
  return seen.map((id) => {
    const s = spec.skills[id];
    return {
      id,
      name: s.name,
      ok: !run.weak.includes(id),
      recall: s.recall,
      ex: s.ex ?? null,
      lesson: s.lesson ?? null,
    };
  });
}
