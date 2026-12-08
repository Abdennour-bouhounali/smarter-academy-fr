/**
 * THE SCENE KIND `park` — ITS PURE PART (tested by `park.test.js`). « Le parking »: the unknown is the INPUT
 * (GAME_WORLD.md « The kind `park` »; the council of 2026-12-06). The price is known, the hours are looked for — on
 * the car park's own things: parked cars whose disc says their hours, a lost ticket, the exit terminal that counts.
 *
 * A place of kind `park` (`place.scene`):
 *   { kind: 'park', sign?, machine: { name, mods, unitX, unitX1?, unitY }, goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'match', cars: [h, …] (3 to 5 parked cars, their hours), tickets: [y, …] (lost tickets, each the price of
 *     ONE parked car), battery, intro }
 *       he carries a ticket to the car he thinks paid it; that car drives to the terminal, which counts ITS price:
 *       the same → the barrier lifts; another → it comes back, its own price now known.
 *   { kind: 'words', xs: [x, …], battery, intro }   a receipt « p(x) = y »: he lays the tags « l’image » and « un
 *       antécédent » on its two numbers; his sentence is run (the car of the hours HE named as antecedent drives in).
 *   { kind: 'ask', items: [{ word: 'image', xs: [x, …] } | { word: 'antecedent', ys: [y, …] }], battery, intro, ask }
 *       a driver speaks with one of the two words; he TYPES the number (a price, or the hours), launches.
 *   { kind: 'once', pool: [y, …], intro, ask, evidence?(y) }   an antecedent in ONE launch; a new ticket after a miss.
 * `checkPark(spec)` THROWS on data the scene cannot play.
 */
import { modTex, runMods } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { machineOf } from '../flow/flow';

const same = (a, b) => Math.abs(a - b) < 1e-7;

/** What the terminal writes while it counts x: one TeX line per module (« 4 \times 2 = 8 », « 8 + 1 = 9 »). */
export const countLines = (mods, x) => {
  const path = runMods(mods, x);
  return mods.map((m, i) => `${frTex(path[i])} ${modTex(m)} = ${frTex(path[i + 1])}`);
};
/** The tags laid on a receipt f(x) = y: `{ image: 'x' | 'y', antecedent: 'x' | 'y' }` — right when image is on y. */
export const tagsRight = (tags) => tags.image === 'y' && tags.antecedent === 'x';
/** The number of the receipt a tag lies on. */
export const tagged = (tags, word, x, y) => (tags[word] === 'x' ? x : tags[word] === 'y' ? y : null);
/** Is `his` the answer of an item? An image: f(x); an antecedent: any x with f(x) = y. */
export const answers = (f, item, his) => (item.word === 'image' ? same(his, f(item.x)) : same(f(his), item.y));

export function checkPark(spec) {
  const machine = machineOf(spec.machine);
  if (!spec.goals?.length) throw new Error('park: no goal');
  spec.goals.forEach((G) => {
    if (G.kind === 'match') {
      if (!(G.cars?.length >= 3 && G.cars.length <= 5)) throw new Error('park: 3 to 5 parked cars');
      if (new Set(G.cars).size !== G.cars.length) throw new Error('park: two cars with the same hours');
      if (!G.tickets?.length) throw new Error('park: no lost ticket');
      G.tickets.forEach((y) => {
        if (G.cars.filter((h) => same(machine.f(h), y)).length !== 1)
          throw new Error(`park: the ticket ${y} is not the price of exactly one parked car`);
      });
    } else if (G.kind === 'words') {
      if (!G.xs?.length) throw new Error('park: no receipt');
      if (G.xs.some((x) => same(machine.f(x), x))) throw new Error('park: a receipt whose two numbers are equal');
    } else if (G.kind === 'ask') {
      if (!G.items?.length) throw new Error('park: nothing asked');
      G.items.forEach((it) => {
        if (it.word === 'image' ? !it.xs?.length : it.word === 'antecedent' ? !it.ys?.length : true)
          throw new Error('park: an asked item needs its word and its numbers');
      });
    } else if (G.kind === 'once') {
      if (!G.pool?.length) throw new Error('park: an empty pool');
    } else throw new Error(`park: unknown goal « ${G.kind} »`);
    if (G.kind !== 'once' && !(G.battery >= 1 && G.battery <= 8)) throw new Error('park: a battery of 1 to 8 launches');
  });
  return { ...spec, machine };
}
