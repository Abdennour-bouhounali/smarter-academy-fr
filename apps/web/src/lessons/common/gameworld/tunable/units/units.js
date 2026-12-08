/**
 * THE SCENE KIND `units` — ITS PURE PART (tested by `units.test.js`). « Le thermographe »: the unknown is THE MEANING
 * of a reading — which of its two numbers is read on which ruler, with which unit (GAME_WORLD.md « The kinds
 * `stakes`, `level` and `units` »). A recorder's paper carries the curve; a NEEDLE goes where HIS sentence says.
 *
 * A place of kind `units` (`place.scene`):
 *   { kind: 'units',
 *     curve: the ride's curve ({ name, sit | f, x: { lo, hi, tick, step }, y: { lo, hi, tick, step }, xUnit, yUnit }),
 *     sentence: 'À {x} h, il faisait {y} °C.'   the situation's sentence, its two numbers as `{x}` and `{y}`,
 *     rulers: { x: { what: 'une heure', where: 'sur la bande des heures' }, y: { what, where } },
 *     goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'tag', xs: [x, …], battery, intro }     the recorder pins a point and writes « t(10) = 15 »: he lays the
 *       two UNIT tags on its two numbers. The sentence his tags make is read, and the needle goes to ITS hour.
 *   { kind: 'write', xs: [x, …], battery, intro, ask? }   someone SAYS the sentence; he carries its two numbers into
 *       the holes of « t(☐) = ☐ ». The needle goes where his line says.
 *   { kind: 'tell', items: [{ x } | { y }, …], spare, need, battery, intro, ask(item) }   a question of the
 *       situation: he TYPES the number read and chooses its unit ({ x }: the image is asked; { y }: the antecedent).
 *   { kind: 'once', pool: [{ x } | { y }, …], intro, ask(item), evidence?(item) }   the same in ONE launch.
 * `checkUnits(spec)` THROWS on data the scene cannot play.
 */
import { frTex } from '../../numberGallery/rules';
import { groundOf, hitsOf } from '../ride/ride';

const NB = ' ';
const round = (n, p = 6) => Math.round(n * 10 ** p) / 10 ** p;
export const same = (a, b) => Math.abs(a - b) < 1e-7;

/** The place's function and its two rulers: { name, f, x: { lo, hi, tick, step, unit }, y: { … } }. */
export function sheetOf(spec) {
  const G = groundOf(spec);
  return {
    name: G.name,
    f: G.f,
    x: { ...G.x, unit: spec.curve.xUnit },
    y: { ...G.y, unit: spec.curve.yUnit },
  };
}

/**
 * What HIS two slots say of the reading (X ; Y): the number that goes with the horizontal ruler and the one that
 * goes with the vertical one — `holes.in` and `holes.out` each hold 'x' or 'y' (a unit tag laid on a number of the
 * line, or a number carried into a hole of the line). Null while a slot is empty.
 */
export function meaningOf(holes, X, Y) {
  if (!holes.in || !holes.out || holes.in === holes.out) return null;
  return holes.in === 'x' ? { at: X, value: Y } : { at: Y, value: X };
}

/** The needle sent where his sentence says: is that place on the paper, what the paper shows there, do they agree. */
export function readOf(sheet, at, value) {
  const on = at >= sheet.x.lo - 1e-9 && at <= sheet.x.hi + 1e-9;
  const real = on ? round(sheet.f(at), 1) : null;
  return { on, real, ok: on && same(real, value) };
}

/** The situation's sentence with its two numbers: « à $10$ h, il faisait $15$ °C ». */
export const sentenceOf = (spec, at, value) =>
  spec.sentence.replace('{x}', `$${frTex(at)}$`).replace('{y}', `$${frTex(value)}$`);

/** What the world says of a sentence the paper does not show: HIS sentence, and where the needle went. */
export function missSentence(spec, sheet, at, value) {
  const r = readOf(sheet, at, value);
  const his = `Tu dis${NB}: «${NB}${sentenceOf(spec, at, value)}${NB}»`;
  if (!r.on) return `${his} Mais $${frTex(at)}$${NB}${sheet.x.unit} n’est pas sur la bande.`;
  return `${his} À $${frTex(at)}$${NB}${sheet.x.unit}, l’aiguille n’est pas à $${frTex(value)}$${NB}${sheet.y.unit}.`;
}

/** The answer of a question: its number and the ruler it is read on ('x' | 'y'). */
export function answerOf(spec, item) {
  if (item.x != null) return { n: round(sheetOf(spec).f(item.x), 6), unit: 'y' };
  return { n: hitsOf(spec, item.y)[0], unit: 'x' };
}

/** What the world says of an answer that is not the reading: his number with HIS unit, never the reading. */
export function missAnswer(spec, sheet, item, his, unit) {
  const want = answerOf(spec, item).unit;
  const mine = `$${frTex(his)}$${NB}${sheet[unit].unit}`;
  if (unit !== want)
    return `Tu réponds ${mine}${NB}: on te demande ${spec.rulers[want].what}, elle se lit ${spec.rulers[want].where}, en ${sheet[want].unit}.`;
  if (item.x != null)
    return `Tu réponds ${mine}. À $${frTex(item.x)}$${NB}${sheet.x.unit}, l’aiguille n’est pas à cette hauteur.`;
  const r = readOf(sheet, his, item.y);
  return r.on
    ? `Tu réponds ${mine}. À $${frTex(his)}$${NB}${sheet.x.unit}, l’aiguille n’est pas à $${frTex(item.y)}$${NB}${sheet.y.unit}.`
    : `Tu réponds ${mine}${NB}: ce n’est pas sur la bande.`;
}

export function checkUnits(spec) {
  if (!spec.curve) throw new Error('units: no curve');
  const sheet = sheetOf(spec);
  if (!spec.curve.xUnit || !spec.curve.yUnit || spec.curve.xUnit === spec.curve.yUnit)
    throw new Error('units: two rulers with two different units');
  if (!/\{x\}/.test(spec.sentence ?? '') || !/\{y\}/.test(spec.sentence ?? ''))
    throw new Error('units: a sentence with its two numbers {x} and {y}');
  for (const r of ['x', 'y'])
    if (!spec.rulers?.[r]?.what || !spec.rulers[r].where) throw new Error('units: the words of the two rulers');
  if (!spec.goals?.length) throw new Error('units: no goal');
  const typed = (n) => Number.isInteger(n) && n >= 0 && n <= 999;
  const item = (it) => {
    if ((it.x == null) === (it.y == null)) throw new Error('units: a question asks an image or an antecedent');
    if (it.x != null && !typed(round(sheet.f(it.x), 6))) throw new Error(`units: the reading at ${it.x} is not exact`);
    if (it.y != null) {
      const hits = hitsOf(spec, it.y);
      if (hits.length !== 1 || !typed(hits[0])) throw new Error(`units: ${it.y} has not exactly one antecedent`);
    }
  };
  spec.goals.forEach((G) => {
    if (G.kind === 'tag' || G.kind === 'write') {
      if (!G.xs?.length) throw new Error('units: no reading');
      G.xs.forEach((x) => {
        const y = round(sheet.f(x), 6);
        if (!typed(y) || !typed(x)) throw new Error(`units: the reading at ${x} is not exact`);
        if (same(x, y)) throw new Error('units: a reading whose two numbers are equal');
      });
    } else if (G.kind === 'tell') {
      const all = [...(G.items ?? []), ...(G.spare ?? [])];
      if (!G.items?.length || !(G.need >= 1) || all.length < G.need) throw new Error('units: nothing asked');
      all.forEach(item);
      // a unit that would always be the same is no choice
      if (!G.items.some((it) => it.x != null) || !G.items.some((it) => it.y != null))
        throw new Error('units: the questions ask both an image and an antecedent');
    } else if (G.kind === 'once') {
      if (!G.pool?.length) throw new Error('units: an empty pool');
      G.pool.forEach(item);
    } else throw new Error(`units: unknown goal « ${G.kind} »`);
    if (G.kind !== 'once' && !(G.battery >= 1 && G.battery <= 8))
      throw new Error('units: a battery of 1 to 8 launches');
  });
  return spec;
}
