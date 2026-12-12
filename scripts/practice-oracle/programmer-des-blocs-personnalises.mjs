// Oracle of the bank « programmer-des-blocs-personnalises » (3e), a COMPILED bank: one function per family
// (helpers.mjs `oracleOf`). Every answer is RECOMPUTED from what the sheet's text says, never from its key: the blocks of
// a main programme are read from its « … » names, the numbers from the statement and the questions in their order
// (`S`, `Q[j]`), and the painting robot is run by hand — a square paints four sides, a step two heights, a crenel its
// four moves and moves two widths. The products and quotients are worked in EXACT rationals (helpers.mjs `q`).
import { R, oracleOf, q } from './helpers.mjs';

/** The answer the student types: an exact rational written as a decimal (the bank's answers are decimals). */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e6) / 1e6;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
/** A count of motifs or turns: an exact whole number, else the sheet is wrong. */
const whole = (Q) => {
  const s = String(Q);
  if (s.includes('/')) throw new Error(`oracle: ${s} is not a whole number of turns`);
  return R(s);
};
const at = (list, i, what) => {
  if (list[i] === undefined) throw new Error(`oracle: no ${what}`);
  return q(list[i]);
};
/** The names « … » of a main programme, in order. */
const calls = (text) => [...String(text).matchAll(/«\s*([^»]+?)\s*»/g)].map((m) => m[1]);
/** The name a question asks about: « Combien de fois le bloc « place » est-il appelé ? » → place. */
const asked = (ask) => calls(ask)[0];

export const ORACLE = oracleOf('programmer-des-blocs-personnalises', {
  // the distinct names, every call, the calls of the name asked
  'Les sous-problèmes d’un programme': ({ text, asks }) => {
    const c = calls(text);
    return [R(new Set(c).size), R(c.length), R(c.filter((x) => x === asked(asks[2])).length)];
  },
  // S = [blocks of the definition, line of one call, calls]: k × line; n + k; n × k
  'Un bloc appelé plusieurs fois': ({ S }) => {
    const n = at(S, 0, 'blocks');
    const line = at(S, 1, 'line');
    const k = at(S, 2, 'calls');
    return [out(k.mul(line)), out(n.add(k)), out(n.mul(k))];
  },
  // S = [4, 90, a, b]: a square paints 4 sides — 4a, then 4a + 4b
  'Un bloc avec une entrée': ({ S }) => {
    const a = at(S, 2, 'first side');
    const b = at(S, 3, 'second side');
    return [out(a.mul(4)), out(a.mul(4).add(b.mul(4)))];
  },
  // Q[0] = [L, l]: twice (L + l); Q[1] = [P, L2]: P ÷ 2 − L2
  'Un bloc à deux entrées': ({ Q }) => {
    const [L, l] = [at(Q[0], 0, 'length'), at(Q[0], 1, 'width')];
    const [P, L2] = [at(Q[1], 0, 'contour'), at(Q[1], 1, 'length')];
    return [out(L.add(l).mul(2)), out(P.div(2).sub(L2))];
  },
  // S = [step, line, L]: L ÷ step turns, turns × line
  'Une frise répétée': ({ S }) => {
    const [s, p, L] = [at(S, 0, 'step'), at(S, 1, 'line'), at(S, 2, 'length')];
    const n = L.div(s);
    return [whole(n), out(n.mul(p))];
  },
  // S = [n, line]: 360 ÷ n; Q[1] = [angle]: 360 ÷ angle; n × line
  'Une rosace': ({ S, Q }) => {
    const n = at(S, 0, 'motifs');
    const p = at(S, 1, 'line');
    return [whole(q(360).div(n)), whole(q(360).div(at(Q[1], 0, 'angle'))), out(n.mul(p))];
  },
  // S = [90, 90, turns, h]: a step paints 2h and climbs h; Q[2] = [H]: H ÷ h
  'Un escalier': ({ S, Q }) => {
    const n = at(S, 2, 'turns');
    const h = at(S, 3, 'height');
    return [out(n.mul(h).mul(2)), out(n.mul(h)), whole(at(Q[2], 0, 'height').div(h))];
  },
  // S = [360, n, c]: 360 ÷ n; n × c; Q[2] = [c2, P]: P ÷ c2
  'Un polygone régulier': ({ S, Q }) => {
    const n = at(S, 1, 'sides');
    const c = at(S, 2, 'side');
    return [whole(q(360).div(n)), out(n.mul(c)), whole(at(Q[2], 1, 'contour').div(at(Q[2], 0, 'side')))];
  },
  // S = [w, 90, h, 90, w, 90, h, 90, L]: moves 2w; L ÷ 2w crenels; each paints 2w + 2h
  'Des créneaux le long d’une bordure': ({ S }) => {
    const w = at(S, 0, 'width');
    const h = at(S, 2, 'height');
    const L = at(S, 8, 'border');
    if (String(at(S, 4, 'width')) !== String(w) || String(at(S, 6, 'height')) !== String(h))
      throw new Error('oracle: a crenel of two widths and two heights expected');
    const n = L.div(w.mul(2));
    return [out(w.mul(2)), whole(n), out(n.mul(w.mul(2).add(h.mul(2))))];
  },
  // S = [L, d, e]: a motif moves d + e; L ÷ (d + e) motifs; motifs × d painted (the stylo is up on e)
  'Une ligne pointillée': ({ S }) => {
    const [L, d, e] = [at(S, 0, 'length'), at(S, 1, 'dash'), at(S, 2, 'gap')];
    const n = L.div(d.add(e));
    return [out(d.add(e)), whole(n), out(n.mul(d))];
  },
});
