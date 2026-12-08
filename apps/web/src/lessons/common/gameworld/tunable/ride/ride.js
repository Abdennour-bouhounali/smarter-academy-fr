/**
 * THE SCENE KIND `ride` — ITS PURE PART (tested by `ride.test.js`). Picture C of
 * `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`, « Zéro dans la figure »: the GROUND of the scene IS
 * the curve of a real situation (a bike ride, a hike, a day in May…), its two axes are the world's rulers, and Zéro
 * RIDES it on his scooter — where he stands is the number, his height is its image. The curves and every reading are
 * the atelier's own (`lessonlab/workbench/curveStudio.js`: `curveOf`, `levelHits`, `levelVocab` — never rewritten here).
 *
 * A place of kind `ride` (`place.scene`, the lesson's data):
 *   { kind: 'ride',
 *     curve: { name, sit?: an atelier situation id ('bike', 'day'…) | f + tex?: a formula,
 *              x: { lo, hi, tick, step }, y: { lo, hi, tick, step }, xUnit, yUnit, xAxis, yAxis, clock?, at },
 *     land?: 'strip' | 'mountain' | 'thermo' — the PLACE the ground is drawn as (`landscapes.jsx`): a recorder's paper
 *            strip (a speed, a temperature: a recording Zéro rides), a mountain path (a height a body stands on),
 *     ground?: 'curve' (default) | 'posts' — the TABLE: only the columns `posts` exist, Zéro hops from post to post,
 *     posts?: [x, …], known?: [x, …] (the posts standing when the place opens; the others are to compute),
 *     calc?: (x) => TeX of the calculation of f(x) (the formula line of a post),
 *     molette?: { lo, hi, step, start, label, unit } — a handle that CHANGES THE SITUATION: the whole ground is lifted
 *               by d (another day, warmer or colder); it deforms under Zéro's wheels in the same frame,
 *     goals: [GOAL, …] }   played in order; the last one usually seals the key
 * A GOAL — `items` the asks of the goal, `spare` more of them for the misses, `need` how many must be served:
 *   { kind: 'image', items: [x, …] }   someone asks the height at x; he sets HIS MARK on the vertical ruler (the
 *        announcement); Zéro rides to x: his mark and Zéro's height together → served; apart → a beat, both shown.
 *   { kind: 'post', items: [x, …] }    (ground 'posts') the post at x is empty: he sets its height (computed from the
 *        expression); the post rises to the real height, Zéro hops onto it.
 *   { kind: 'flags', items: [y, …] }   someone asks WHEN the height is y; he plants as many FLAGS as he thinks there are
 *        places at that height (the count is his); Zéro rides the whole ground; only HIS flags are judged.
 *   { kind: 'tune', items: [{ x, y }, …] }   someone says what he measured (« à 10 h, il faisait 18 °C »): he turns the
 *        MOLETTE until his day agrees; Zéro rides to x and meets the person's reading.
 *   + `once: true` — a ONE-LAUNCH goal: battery of one, a miss deals a NEW ask from `items` (never the same twice in a
 *        row); `evidence(item) → build(values)` (a claim builder) may count on the first try.
 *   + `battery` (1–8, not for `once`), `ask(item)` the person's sentence, `intro`, `again`.
 * `checkRide(spec)` THROWS on data the scene cannot play (a reading that is not exact, an antecedent between two flag
 * positions, a one-launch goal that could be guessed…).
 */
import { curveOf as studioCurve, levelHits, levelVocab, situationById } from '../../../lessonlab/workbench/curveStudio';
import { frTex } from '../../numberGallery/rules';
import { unguessable } from '../rules';

const NB = ' ';
const round = (n, p = 6) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < 1e-7;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** A value moved to the grid of `step` inside [lo, hi]. */
export const snapTo = (v, lo, hi, step) => Math.max(lo, Math.min(hi, round(lo + Math.round((v - lo) / step) * step)));

// ───────────────────────── the ground ─────────────────────────

/**
 * The ground of a place: its curve (the atelier's `curveOf`, a formula or measures joined smoothly) lifted by `d` (the
 * molette): { name, f, lo, hi, x, y, exactAt, base }. `base` is the curve before the molette.
 */
export function groundOf(spec, d = 0) {
  const c = spec.curve;
  const sit = c.sit ? situationById(c.sit) : { kind: 'formula', f: c.f, x: c.x };
  const x = c.x ?? sit.x;
  const curve = studioCurve(sit, null, { x });
  const base = (v) => round(curve.f(v), 9);
  const f = d ? (v) => round(base(v) + d, 9) : base;
  return {
    name: c.name,
    f,
    base,
    lo: x.lo,
    hi: x.hi,
    x: { step: 1, ...sit.x, ...c.x },
    y: { step: 1, ...sit.y, ...c.y },
    exactAt: curve.exactAt,
    table: curve.table,
  };
}
/** The posts of a table ground, in order. */
export const postsOf = (spec) => [...(spec.posts ?? [])].sort((a, b) => a - b);

/** Every antecedent of y: on the curve (the atelier's `levelHits`), or on the posts only (a table knows nothing else). */
export function hitsOf(spec, y, d = 0) {
  const G = groundOf(spec, d);
  if (spec.ground === 'posts') return postsOf(spec).filter((x) => same(G.f(x), y));
  return levelHits({ f: G.f, lo: G.lo, hi: G.hi, exactAt: G.exactAt, table: G.table }, y).map((h) =>
    h.from !== undefined ? NaN : round(h.x, 6),
  );
}

/**
 * HIS FLAGS, judged by the ground under each: { on: [x], off: [{ x, h }], count (the antecedents), served }. Only his
 * flags are judged; whether some places are missing is a count, never a place.
 */
export function judgeFlags(spec, y, flags, d = 0) {
  const G = groundOf(spec, d);
  const xs = [...flags].sort((a, b) => a - b);
  const on = xs.filter((x) => same(G.f(x), y));
  const off = xs.filter((x) => !same(G.f(x), y)).map((x) => ({ x, h: round(G.f(x), 2) }));
  const count = hitsOf(spec, y, d).length;
  return { on, off, count, served: off.length === 0 && on.length === count };
}

// ───────────────────────── the words of the world (what each showed, never a verdict) ─────────────────────────

const val = (v) => `$${frTex(round(v, 2))}$`;
/** A height with its unit: « $21$ °C », « $20$ km/h ». */
const yWords = (curve, v) => `${val(v)}${curve.yUnit ? `${NB}${curve.yUnit}` : ''}`;
/** A place on the ground with its unit: « $14$ h », « $3$ min ». */
const xWords = (curve, v) => `${val(v)}${curve.xUnit ? `${NB}${curve.xUnit}` : ''}`;
/** « au bout de $3$ min », « à $14$ h » — the situation's own way to say where (`curve.at`, `{x}`). */
const atWords = (curve, v) => (curve.at ?? 'pour {x}').replace('{x}', xWords(curve, v));

/** His mark and Zéro at x. */
export const imageWords = (curve, x, his, real) =>
  same(his, real)
    ? `${cap(atWords(curve, x))}, Zéro est à ${yWords(curve, real)}${NB}: ta marque et Zéro sont à la même hauteur.`
    : `Ta marque annonçait ${yWords(curve, his)}. ${cap(atWords(curve, x))}, Zéro est à ${yWords(curve, real)}.`;
/** His post and the post the calculation raises. */
export const postWords = (curve, x, his, real) =>
  same(his, real)
    ? `Le poteau de ${xWords(curve, x)} monte à ${yWords(curve, real)}${NB}: juste à ta marque.`
    : `Ta marque annonçait ${yWords(curve, his)}. Le poteau de ${xWords(curve, x)} monte à ${yWords(curve, real)}.`;
/** His day and the person's thermometer. */
export const tuneWords = (curve, { x, y }, real, who = 'le thermomètre') =>
  same(y, real)
    ? `${cap(atWords(curve, x))}, ta journée passe à ${yWords(curve, real)}, comme ${who}.`
    : `${cap(who)} dit ${yWords(curve, y)} ${atWords(curve, x)}. Ta journée y passe à ${yWords(curve, real)}.`;
const NUM = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'];
/** His flags after the ride: the words of the level (his own readings) or what each flag showed, and a count only
 * (`table`: the ground is a table's posts). */
export function flagWords(curve, y, judged, table = false) {
  const { on, off, count, served } = judged;
  if (served)
    return levelVocab(
      { fn: curve.name },
      y,
      on.map((x) => ({ x, exact: true })),
    );
  const parts = off.map((o) => `Ton drapeau de ${xWords(curve, o.x)}${NB}: Zéro y passe à ${yWords(curve, o.h)}.`);
  if (on.length && on.length < count)
    parts.push(
      `${on.length === 1 ? 'Ton drapeau' : `Tes $${on.length}$ drapeaux`} ${on.length === 1 ? 'est' : 'sont'} à ${yWords(curve, y)}. ${table ? 'Le tableau a cette valeur' : 'La courbe passe à cette hauteur'} plus ${on.length === 1 ? 'd’une fois' : `de ${NUM[on.length] ?? `$${on.length}$`} fois`}.`,
    );
  if (!on.length && !off.length) parts.push('Aucun drapeau planté.');
  return parts.join(' ');
}

/** The formula line: « v(3) \overset{?}{=} 21 » before the launch, « v(3) = 20 » after. */
export function readLine(name, x, { his = null, real = null, calc = null } = {}) {
  const head = `${name}(${frTex(round(x, 2))})`;
  const mid = calc ? ` = ${calc}` : '';
  if (real != null) return `$${head}${mid} = ${frTex(round(real, 2))}$`;
  if (his != null) return `$${head}${mid} \\overset{?}{=} ${frTex(round(his, 2))}$`;
  return `$${head}${mid}$`;
}
/** The formula line of the flags: « T(x) = 24 » — the level he looks for. */
export const levelLine = (name, y, n = null) =>
  `$${name}(x) = ${frTex(round(y, 2))}$${n == null ? '' : `${NB}: ${n} drapeau${n > 1 ? 'x' : ''}`}`;

// ───────────────────────── the check of a place's data ─────────────────────────

const GOALS = ['image', 'post', 'flags', 'tune'];
const LANDS = ['strip', 'mountain', 'thermo'];
const onGrid = (v, lo, step) => same(round((v - lo) / step, 6), Math.round((v - lo) / step));

/** THROWS on data the scene cannot play; returns the spec. */
export function checkRide(spec) {
  const fail = (why) => {
    throw new Error(`tunable/ride: ${why}`);
  };
  if (!spec?.curve?.name) fail('a ride place has a curve with a name');
  if (!spec.curve.sit && typeof spec.curve.f !== 'function') fail('a curve is an atelier situation or a formula');
  if (spec.land != null && !LANDS.includes(spec.land)) fail(`unknown land « ${spec.land} »`);
  const G = groundOf(spec);
  const posts = spec.ground === 'posts';
  if (posts && !(spec.posts?.length >= 3)) fail('a table ground has three posts at least');
  if (posts && !(spec.known ?? []).every((x) => spec.posts.includes(x))) fail('a known post is a post');
  const M = spec.molette;
  if (M && !(M.lo < 0 && M.hi > 0 && M.step > 0 && M.start >= M.lo && M.start <= M.hi)) fail('a molette around 0');
  if (!Array.isArray(spec.goals) || !spec.goals.length) fail('a ride place has goals');
  const seen = [];
  spec.goals.forEach((g, i) => {
    const at = `goal ${i} (${g.kind})`;
    if (!GOALS.includes(g.kind)) fail(`${at}: unknown kind`);
    if (!g.once && !(Number.isInteger(g.battery) && g.battery >= 1 && g.battery <= 8))
      fail(`${at}: a battery of 1 to 8 launches`);
    const all = [...(g.items ?? []), ...(g.spare ?? [])];
    if (!g.items?.length) fail(`${at}: asks`);
    if (!g.once && !(g.need >= 1 && g.need <= g.items.length)) fail(`${at}: as many asks as it needs`);
    if (g.once && g.items.length < 2) fail(`${at}: a one-launch goal deals a new ask after a miss`);
    if (g.kind === 'post' && !posts) fail(`${at}: a post is built on a table ground`);
    if (g.kind === 'tune' && !M) fail(`${at}: a tune goal turns a molette`);
    all.forEach((it) => {
      if (g.kind === 'image' || g.kind === 'post') {
        if (!(it >= G.lo && it <= G.hi) || !G.exactAt(it)) fail(`${at}: ${it} is read exactly on the ground`);
        if (posts && !spec.posts.includes(it)) fail(`${at}: ${it} is a post`);
        // an image READ on a table comes after its posts are built (a `post` goal before it)
        if (posts && g.kind === 'image' && !spec.goals.slice(0, i).some((p) => p.kind === 'post' && p.once))
          fail(`${at}: a table is read once its posts are built`);
        if (!onGrid(G.f(it), G.y.lo, G.y.step)) fail(`${at}: ${G.name}(${it}) = ${G.f(it)} is a mark of the ruler`);
      }
      if (g.kind === 'flags') {
        const hits = hitsOf(spec, it);
        if (!hits.length || hits.some((x) => !Number.isFinite(x) || !onGrid(x, G.lo, G.x.step)))
          fail(`${at}: every antecedent of ${it} is a place a flag can stand`);
        if (hits.length > 3) fail(`${at}: ${it} has three antecedents at most`);
      }
      if (g.kind === 'tune') {
        const d = round(it.y - G.base(it.x), 6);
        if (!G.exactAt(it.x)) fail(`${at}: ${it.x} is a measure of the day`);
        if (!(d >= M.lo && d <= M.hi) || !onGrid(d, M.lo, M.step))
          fail(`${at}: (${it.x} ; ${it.y}) is a turn of the molette`);
        if (same(d, M.start)) fail(`${at}: (${it.x} ; ${it.y}) needs a turn of the molette`);
      }
    });
    if (g.once) {
      const min = g.min ?? 12;
      g.items.forEach((it) => {
        // counted in marks of the pole (a pole marked every 10 m: 210 m is its 21st mark)
        const marks = (v) => round(v / G.y.step, 6);
        const was = { min, seen: seen.map(marks) };
        if (g.kind === 'image' || g.kind === 'post') {
          if (!unguessable(marks(G.f(it)), was)) fail(`${at}: ${G.name}(${it}) = ${G.f(it)} could be guessed`);
        } else if (g.kind === 'tune') {
          if (!unguessable(marks(it.y), was)) fail(`${at}: ${it.y} could be guessed`);
        } else {
          if (hitsOf(spec, it).length < 2) fail(`${at}: the level ${it} seals a key only with two antecedents or more`);
          if (seen.some((s) => same(s, it))) fail(`${at}: the level ${it} was already played here`);
        }
      });
    }
    all.forEach((it) => {
      if (g.kind === 'flags') seen.push(it);
      else if (g.kind === 'tune') seen.push(it.y);
      else seen.push(G.f(it));
    });
  });
  return spec;
}

/** The next ask of a goal: its items first (then its spare ones), never one already dealt (null when none is left). */
export const dealNext = (list, used) =>
  list.find((v) => !used.some((u) => JSON.stringify(u) === JSON.stringify(v))) ?? null;

/** A one-launch goal deals a NEW ask after a miss: the next one of its list, round and round. */
export const dealOnce = (items, last) => {
  const i = items.findIndex((v) => JSON.stringify(v) === JSON.stringify(last));
  return items[(i + 1) % items.length];
};
