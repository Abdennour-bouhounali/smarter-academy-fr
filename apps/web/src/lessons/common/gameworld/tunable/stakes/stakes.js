/**
 * THE SCENE KIND `stakes` — ITS PURE PART (tested by `stakes.test.js`). « Les poteaux »: the unknown is THE POINT — a
 * function known by its expression becomes a TABLE he fills, and each column of the table becomes a point he plants
 * himself (GAME_WORLD.md « The kinds `stakes`, `level` and `units` »).
 *
 * A place of kind `stakes` (`place.scene`):
 *   { kind: 'stakes', sign?,
 *     fn: { name, tex, f(x), calc(x) → TeX of the calculation of f(x) },
 *     x: { lo, hi, step, unit }, y: { lo, hi, tick, step, unit },
 *     xs: [x, …] the columns of the table, known: [x, …] the columns written (and planted) when the place opens,
 *     goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'fill', xs: [x, …], battery, intro, ask(x, i) }   an empty column: he TYPES its image, computed from the
 *       expression. A number that is not the image leaves the column empty (the world never writes it for him).
 *   { kind: 'plant', battery, intro }   every column he filled is a stake to plant: he carries it to ITS point of the
 *       field — its place along the ground, its height on the pole. A stake planted elsewhere stays where HE put it,
 *       and the world reads that place aloud.
 *   { kind: 'once', pool: [x, …], intro, ask(x), evidence?(x) }   one more column in ONE launch; then the world writes
 *       the rest of the table and plants its stakes.
 *   { kind: 'read', xs: [x, …], spare: [x, …], need, battery, intro, ask(x, i) }   the finished table is READ: he
 *       points at the column that answers.
 * `checkStakes(spec)` THROWS on data the scene cannot play.
 */
import { frTex } from '../../numberGallery/rules';

const NB = ' ';
const round = (n, p = 6) => Math.round(n * 10 ** p) / 10 ** p;
export const same = (a, b) => Math.abs(a - b) < 1e-7;
const onGrid = (v, { lo, hi, step }) =>
  v >= lo - 1e-9 && v <= hi + 1e-9 && same(Math.round((v - lo) / step), (v - lo) / step);

/** A value moved to the grid of an axis, inside it. */
export const snapAxis = (v, { lo, hi, step }) =>
  Math.max(lo, Math.min(hi, round(lo + Math.round((v - lo) / step) * step)));
/** A place of the field moved to the nearest crossing of the two grids. */
export const snapPoint = (S, x, y) => ({ x: snapAxis(x, S.x), y: snapAxis(y, S.y) });

/** A stake planted at `at` for the column x: is it the column's point, and which of its two numbers is off. */
export function judgePlant(S, x, at) {
  const xOk = same(at.x, x);
  const yOk = same(at.y, S.fn.f(x));
  return { ok: xOk && yOk, xOk, yOk };
}

/** The point of a column, as TeX: (3 ; 210). */
export const pointTex = (x, y) => `(${frTex(x)}\\,;\\,${frTex(y)})`;

/** What the world says of a number typed in a column that is not the image: his number, never the right one. */
export const fillWords = (S, x, his) =>
  `Avec $x = ${frTex(x)}$, le calcul $${S.fn.calc(x)}$ ne donne pas $${frTex(his)}$. La colonne reste vide${NB}: refais le calcul, étape par étape.`;

/** What the world reads of a stake planted elsewhere than its column's point: where HIS stake stands. */
export function plantWords(S, x, at) {
  const j = judgePlant(S, x, at);
  if (!j.xOk)
    return `Ton poteau est planté à $${frTex(at.x)}$${NB}${S.x.unit} du départ${NB}: cette colonne est celle de $x = ${frTex(x)}$.`;
  return `À $${frTex(x)}$${NB}${S.x.unit}, ton poteau monte à $${frTex(at.y)}$${NB}${S.y.unit}${NB}: sa colonne dit $${frTex(S.fn.f(x))}$. Relis les graduations du mât.`;
}

/** What the world says of a column pointed at that is not the one asked: what HE reads there. */
export const readWords = (S, x, pick) =>
  `Tu montres la colonne de $${frTex(pick)}$${NB}: ce que tu lis là, c’est $${S.fn.name}(${frTex(pick)})$, pas $${S.fn.name}(${frTex(x)})$.`;

export function checkStakes(spec) {
  const { fn, x, y, xs, known = [] } = spec;
  if (typeof fn?.f !== 'function' || typeof fn?.calc !== 'function' || !fn.name) throw new Error('stakes: no function');
  if (!(x?.step > 0) || !(y?.step > 0) || !(y.tick > 0)) throw new Error('stakes: an axis without a step');
  if (!xs?.length || new Set(xs).size !== xs.length) throw new Error('stakes: no column, or the same column twice');
  xs.forEach((v) => {
    if (!onGrid(v, x)) throw new Error(`stakes: the column ${v} is off the ground's grid`);
    const img = fn.f(v);
    if (!onGrid(img, y)) throw new Error(`stakes: the image of ${v} (${img}) is off the pole's marks`);
    if (!Number.isInteger(img) || img < 0 || img > 999) throw new Error(`stakes: the image of ${v} cannot be typed`);
  });
  if (known.some((v) => !xs.includes(v))) throw new Error('stakes: a known column that is not a column');
  if (!spec.goals?.length) throw new Error('stakes: no goal');
  const filled = new Set(known);
  let planted = true;
  let complete = false;
  const seen = [];
  spec.goals.forEach((G) => {
    if (G.kind === 'fill') {
      if (!G.xs?.length) throw new Error('stakes: nothing to fill');
      G.xs.forEach((v) => {
        if (!xs.includes(v) || filled.has(v)) throw new Error(`stakes: the column ${v} cannot be filled`);
        filled.add(v);
        seen.push(fn.f(v));
      });
      planted = false;
    } else if (G.kind === 'plant') {
      if (planted) throw new Error('stakes: no stake to plant');
      planted = true;
    } else if (G.kind === 'once') {
      if (!planted) throw new Error('stakes: the one launch comes after the stakes are planted');
      if (!G.pool?.length) throw new Error('stakes: an empty pool');
      G.pool.forEach((v) => {
        if (!xs.includes(v) || filled.has(v)) throw new Error('stakes: the one launch asks a column already written');
        if (seen.some((s) => same(s, fn.f(v)))) throw new Error('stakes: a one launch whose answer was already seen');
      });
      complete = true;
    } else if (G.kind === 'read') {
      if (!complete) throw new Error('stakes: the table is read once it is whole (after the one launch)');
      const all = [...(G.xs ?? []), ...(G.spare ?? [])];
      if (!G.xs?.length || !(G.need >= 1) || all.length < G.need) throw new Error('stakes: nothing to read');
      if (all.some((v) => !xs.includes(v))) throw new Error('stakes: a reading that is not a column');
    } else throw new Error(`stakes: unknown goal « ${G.kind} »`);
    if (G.kind !== 'once' && !(G.battery >= 1 && G.battery <= 8))
      throw new Error('stakes: a battery of 1 to 8 launches');
  });
  if (!planted) throw new Error('stakes: columns filled and never planted');
  return spec;
}
