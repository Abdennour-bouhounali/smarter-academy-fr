/**
 * « Le pont des nombres » — une énigme (pure) : un VIDE de longueur `target` et 4 à 6 PLANCHES ; exactement UN choix
 * de `k` planches (2 ou 3, selon le palier) le comble pile. Une planche négative est une COUPE : elle retire sa
 * longueur. Toutes les planches ont des valeurs différentes, et la longueur du vide est toujours positive.
 *
 * Toujours la même énigme pour la même graine, le même rang, le même palier.
 */
import { createRng } from '../engine/rng';
import { keyOf, plain, rat } from '../sniper/cards';
import { bridgeLevelAt, drawerOf } from './levels';

const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sumOf = (planks) => planks.reduce((s, p) => add(s, p.value), rat(0));
/** La valeur d'une planche en nombre ordinaire (le dessin à l'échelle). */
export const sizeOf = (v) => v.n / v.d;

/** Tous les choix de `k` rangs parmi `n`. */
function subsets(n, k) {
  const out = [];
  const walk = (from, picked) => {
    if (picked.length === k) { out.push(picked); return; }
    for (let j = from; j < n; j += 1) walk(j + 1, [...picked, j]);
  };
  walk(0, []);
  return out;
}

/** Les choix de `k` planches qui comblent le vide (il n'y en a qu'un dans une énigme). */
export const fits = (planks, k, target) => subsets(planks.length, k).filter((idx) => keyOf(sumOf(idx.map((j) => planks[j]))) === keyOf(target));

const countFor = (k, sub) => (k === 2 ? [4, 5, 5] : [5, 6, 6])[sub - 1];

export function makePuzzle(seed, i, { level = 1, sub = 1 } = {}) {
  const meta = bridgeLevelAt(level);
  const rng = createRng((seed ^ Math.imul(i + 7, 0x27d4eb2d) ^ Math.imul(meta.n * 3 + sub, 0x85ebca6b)) >>> 0);
  const n = countFor(meta.k, sub);
  for (let attempt = 0; attempt < 600; attempt += 1) {
    const draw = drawerOf(meta, rng, sub);
    const planks = meta.solve ? meta.solve(rng, sub) : Array.from({ length: meta.k }, draw);
    const solution = [...planks];
    for (let guard = 0; planks.length < n && guard < 80; guard += 1) planks.push(draw());
    const distinct = new Set(planks.map((p) => keyOf(p.value))).size === planks.length;
    const target = sumOf(solution);
    if (planks.length < n || !distinct || target.n <= 0) continue;
    if (planks.some((p) => p.value.n === 0) || (meta.ok && !meta.ok(solution))) continue;
    // Le vide se voit : jamais plus de quatre fois plus court que la plus longue planche (le dessin est à l'échelle).
    if (sizeOf(target) * 4 < Math.max(...planks.map((p) => Math.abs(sizeOf(p.value))))) continue;
    if (fits(planks, meta.k, target).length !== 1) continue;
    // Le quai est mélangé : la solution n'est jamais « les premières planches ».
    for (let j = planks.length - 1; j > 0; j -= 1) {
      const k = Math.floor(rng.next() * (j + 1));
      [planks[j], planks[k]] = [planks[k], planks[j]];
    }
    return {
      i,
      level: meta.n,
      sub,
      levelId: meta.id,
      domain: meta.domain,
      k: meta.k,
      target,
      planks: planks.map((p, j) => ({ id: `${i}:${j}`, tokens: p.tokens, value: p.value, text: plain(p.tokens), cut: p.value.n < 0 })),
      solution: fits(planks, meta.k, target)[0],
    };
  }
  throw new Error(`pont des nombres : pas d'énigme au palier ${meta.n}/${sub} (graine ${seed}, rang ${i})`);
}
