/**
 * THE SCENE KIND `level` — ITS PURE PART (tested by `level.test.js`). « Le sentier »: the unknown is THE ANTECEDENTS
 * of a number — how many, and where (GAME_WORLD.md « The kinds `stakes`, `level` and `units` »). The method is his
 * gesture: he stretches a ROPE at the height asked, then hangs a pennant wherever the rope meets the ground.
 *
 * A place of kind `level` (`place.scene`):
 *   { kind: 'level', fn: { name, f(x) },
 *     x: { lo, hi, step, unit }, y: { lo, hi, tick, step, unit },
 *     posts: [x, …] the columns of the table (the stakes that stand when the ground is a table),
 *     goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'find', ground: 'posts' | 'path', items: [y, …], spare: [y, …], need, battery, intro, ask(y, i) }
 *       `posts`: the TABLE — only the stakes exist, a pennant hangs over a stake; `path`: the CURVE — a pennant
 *       hangs anywhere on the ground's grid. He sets the rope's height and as many pennants as he thinks.
 *   { kind: 'once', ground, pool: [y, …], intro, ask(y), evidence?(y) }   the same in ONE launch.
 * A miss says what HIS rope and HIS pennants gave: the height of his rope, the ground's height under a pennant, a
 * count of the meetings he missed — never where they are.
 * `checkLevel(spec)` THROWS on data the scene cannot play.
 */
import { frTex } from '../../numberGallery/rules';

const NB = ' ';
const round = (n, p = 6) => Math.round(n * 10 ** p) / 10 ** p;
export const same = (a, b) => Math.abs(a - b) < 1e-7;
const NUM = ['zéro', 'une', 'deux', 'trois', 'quatre'];

/** The places a pennant may hang: the stakes of a table, or every mark of the ground's grid. */
export function gridOf(S, ground) {
  if (ground === 'posts') return [...S.posts].sort((a, b) => a - b);
  const out = [];
  for (let v = S.x.lo; v <= S.x.hi + 1e-9; v = round(v + S.x.step)) out.push(round(v));
  return out;
}
/** A place along the ground moved to the nearest place a pennant may hang. */
export const snapPeg = (S, ground, x) =>
  gridOf(S, ground).reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
/** Where the ground is at the height y (the antecedents of y): on a table only its columns count. */
export const hitsOf = (S, y, ground) => gridOf(S, ground).filter((x) => same(S.fn.f(x), y));

/**
 * HIS rope and HIS pennants against the height asked: `ropeOk`, the pennants that hang where the ground meets the
 * rope (`on`), those that do not with the ground's height under them (`off`), how many meetings there are (`count`).
 */
export function judge(S, y, ground, rope, pegs) {
  const hits = hitsOf(S, y, ground);
  const mine = [...pegs].sort((a, b) => a - b);
  const on = mine.filter((x) => same(S.fn.f(x), rope));
  const off = mine.filter((x) => !same(S.fn.f(x), rope)).map((x) => ({ x, h: round(S.fn.f(x)) }));
  const ropeOk = same(rope, y);
  return { ropeOk, on, off, count: hits.length, ok: ropeOk && off.length === 0 && on.length === hits.length };
}

const list = (xs, unit) =>
  xs.length === 1
    ? `$${frTex(xs[0])}$${NB}${unit}`
    : `${xs
        .slice(0, -1)
        .map((x) => `$${frTex(x)}$${NB}${unit}`)
        .join(', ')} et $${frTex(xs.at(-1))}$${NB}${unit}`;

/** What the world says of a launch that is not the answer: what HIS choice gave, never where the meetings are. */
export function missWords(S, y, ground, rope, pegs) {
  const j = judge(S, y, ground, rope, pegs);
  const what = ground === 'posts' ? 'le poteau' : 'le sentier';
  if (!j.ropeOk)
    return `Ta corde est tendue à $${frTex(rope)}$${NB}${S.y.unit}${NB}: ce n’est pas la hauteur demandée. Règle-la sur le mât.`;
  const parts = j.off.map(
    (o) =>
      `Sous ton fanion de $${frTex(o.x)}$${NB}${S.x.unit}, ${what} est à $${frTex(o.h)}$${NB}${S.y.unit}, pas sur la corde.`,
  );
  if (j.on.length && j.on.length < j.count)
    parts.push(
      `${j.on.length === 1 ? 'Ton fanion' : `Tes $${j.on.length}$ fanions`} de ${list(j.on, S.x.unit)} ${j.on.length === 1 ? 'est' : 'sont'} bien sur la corde. Mais elle touche ${ground === 'posts' ? 'un poteau' : 'le sentier'} plus ${j.on.length === 1 ? 'd’une fois' : `de ${NUM[j.on.length] ?? `$${j.on.length}$`} fois`}.`,
    );
  return parts.join(' ');
}

/** What the world says of the answer: the meetings, then the lesson's words. */
export function foundWords(S, y, ground, xs) {
  const where = ground === 'posts' ? 'Dans le tableau' : 'Sur le sentier';
  const how =
    xs.length === 1
      ? `$${frTex(y)}$ a un seul antécédent par $${S.fn.name}$${NB}: $${frTex(xs[0])}$`
      : `les antécédents de $${frTex(y)}$ par $${S.fn.name}$ sont ${xs
          .slice(0, -1)
          .map((x) => `$${frTex(x)}$`)
          .join(', ')} et $${frTex(xs.at(-1))}$`;
  return `${where}, la corde à $${frTex(y)}$${NB}${S.y.unit} touche à ${list(xs, S.x.unit)}${NB}: ${how}.`;
}

export function checkLevel(spec) {
  const { fn, x, y, posts } = spec;
  if (typeof fn?.f !== 'function' || !fn.name) throw new Error('level: no function');
  if (!(x?.step > 0) || !(y?.step > 0) || !(y.tick > 0)) throw new Error('level: an axis without a step');
  if (!posts?.length) throw new Error('level: no stake');
  const grid = gridOf(spec, 'path');
  if (posts.some((p) => !grid.some((v) => same(v, p)))) throw new Error('level: a stake off the ground’s grid');
  if (!spec.goals?.length) throw new Error('level: no goal');
  const onPole = (v) => v >= y.lo && v <= y.hi && same(Math.round((v - y.lo) / y.step), (v - y.lo) / y.step);
  spec.goals.forEach((G) => {
    if (G.kind !== 'find' && G.kind !== 'once') throw new Error(`level: unknown goal « ${G.kind} »`);
    if (G.ground !== 'posts' && G.ground !== 'path') throw new Error('level: a goal on a table or on the path');
    const all = G.kind === 'once' ? (G.pool ?? []) : [...(G.items ?? []), ...(G.spare ?? [])];
    if (!all.length) throw new Error('level: nothing asked');
    if (G.kind === 'find' && (!(G.need >= 1) || all.length < G.need)) throw new Error('level: fewer asks than needed');
    if (G.kind === 'find' && !(G.battery >= 1 && G.battery <= 8))
      throw new Error('level: a battery of 1 to 8 launches');
    all.forEach((v) => {
      if (!onPole(v)) throw new Error(`level: the height ${v} is not a mark of the pole`);
      const hits = hitsOf(spec, v, G.ground);
      if (!hits.length) throw new Error(`level: the ground is never at ${v}`);
      if (hits.length > 4) throw new Error(`level: more meetings at ${v} than a hand can peg`);
      // on the path, the ground must not cross the rope BETWEEN two marks: a pennant could not hang there
      if (G.ground === 'path')
        grid.slice(1).forEach((b, i) => {
          if ((fn.f(grid[i]) - v) * (fn.f(b) - v) < -1e-9)
            throw new Error(`level: the path crosses ${v} between two marks`);
        });
    });
    if (G.kind === 'once' && all.some((v) => hitsOf(spec, v, G.ground).length < 2))
      throw new Error('level: a one launch with a single meeting could be guessed');
  });
  return spec;
}
